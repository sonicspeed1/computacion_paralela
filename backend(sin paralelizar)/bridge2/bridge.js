// bridge_secuencial.js
const express = require("express");
const net = require("net");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ==========================
// CONFIG C++ SECUENCIAL
// ==========================
const CPP_SERVER_IP = "172.17.42.189";
const CPP_SERVER_PORT = 9002;

// ==========================
// FUNCIÓN TCP COMPLETA Y ROBUSTA
// ==========================
function sendToCpp(message) {
    return new Promise((resolve, reject) => {
        const client = new net.Socket();
        let buffer = "";
        let expectedRows = null;

        console.log("[BRIDGE SEC] Conectando con C++...");

        client.connect(CPP_SERVER_PORT, CPP_SERVER_IP, () => {
            console.log("[BRIDGE SEC] Conectado. Enviando:", message);
            client.write(message);
        });

        client.on("data", (chunk) => {
            buffer += chunk.toString();

            // Procesar líneas recibidas
            const lines = buffer.split("\n").filter(l => l.trim() !== "");

            // Leer header solo una vez
            if (expectedRows === null && lines.length > 0) {
                if (lines[0].startsWith("RESULTS|")) {
                    expectedRows = parseInt(lines[0].split("|")[1]);
                }
            }

            // Si ya se recibieron todas las filas esperadas → cerrar
            if (expectedRows !== null && lines.length - 1 >= expectedRows) {
                client.end();
            }
        });

        client.on("end", () => {
            resolve(buffer);
        });

        client.on("error", (err) => {
            console.log("[BRIDGE SEC ERROR]", err);
            reject(err);
        });
    });
}

// ==========================
// ENDPOINT HTTP
// ==========================
app.get("/search", async (req, res) => {
    const { type, query } = req.query;

    if (!type || !query) {
        return res.status(400).json({ error: "Missing parameters" });
    }

    const message = `${type}|${query}`;
    console.log("[BRIDGE SEC] Petición recibida:", message);

    try {
        const raw = await sendToCpp(message);
        const lines = raw.split("\n").filter(l => l.trim() !== "");

        if (lines.length === 0) {
            return res.json({ total: 0, cppTime: 0, books: [] });
        }

        // Leer header: RESULTS|N|TIME|X.XX
        const header = lines[0].split("|");
        const count = parseInt(header[1]) || 0;
        const cppTime = parseFloat(header[3]) || 0;

        const books = lines.slice(1).map(line => {
            const p = line.split("|");
            if (p.length < 8) return null;

            return {
                isbn: p[0],
                title: p[1],
                author: p[2],
                year: parseInt(p[3]),
                publisher: p[4],
                imgS: p[5],
                imgM: p[6],
                imgL: p[7],
            };
        }).filter(Boolean);

        res.json({ total: count, cppTime, books });

    } catch (error) {
        console.error("[BRIDGE SEC ERROR]", error);
        res.status(500).json({ error: "No se pudo conectar al servidor C++ SEC" });
    }
});

// ==========================
// PUERTO 3004
// ==========================
app.listen(3004, "0.0.0.0", () => {
    console.log("====================================");
    console.log(" Bridge SECUENCIAL listo en puerto 3004 ");
    console.log(" Endpoint: http://localhost:3004/search");
    console.log("====================================");
});
