// bridge.js
const express = require("express");
const net = require("net");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// =====================
// Configuración del C++
// =====================
const CPP_SERVER_IP = "172.17.42.189";
const CPP_SERVER_PORT = 9000;

// ===============================
// Función robusta para enviar TCP
// ===============================
function sendToCppServer(message) {
    return new Promise((resolve, reject) => {
        const client = new net.Socket();
        let buffer = "";
        let expectedRows = null;

        const timeout = setTimeout(() => {
            client.destroy();
            reject(new Error("Timeout al esperar respuesta del servidor C++"));
        }, 4000);

        client.connect(CPP_SERVER_PORT, CPP_SERVER_IP, () => {
            console.log("[BRIDGE] Conectado → enviando:", message);
            client.write(message);
        });

        client.on("data", (chunk) => {
            buffer += chunk.toString();

            const lines = buffer.split("\n").filter(l => l.trim() !== "");

            if (lines.length > 0 && lines[0].startsWith("RESULTS|")) {
                const header = lines[0].split("|");

                // header = ["RESULTS", N, "TIME", X.XXX]
                expectedRows = parseInt(header[1]);
            }

            if (expectedRows !== null && lines.length - 1 >= expectedRows) {
                clearTimeout(timeout);
                client.end();
                resolve(buffer);
            }
        });

        client.on("end", () => {
            clearTimeout(timeout);
        });

        client.on("error", (err) => {
            clearTimeout(timeout);
            reject(err);
        });
    });
}

// ===============================
// Endpoint HTTP para React
// ===============================
app.get("/search", async (req, res) => {
    const { type, query } = req.query;

    if (!type || !query) {
        return res.status(400).json({ error: "Missing parameters" });
    }

    const msg = `${type}|${query}`;
    console.log("[BRIDGE] Petición recibida:", msg);

    try {
        const raw = await sendToCppServer(msg);
        const lines = raw.split("\n").filter(l => l.trim() !== "");

        // HEADER: RESULTS|N|TIME|X.XXXX
        const header = lines[0].split("|");

        const count = parseInt(header[1]) || 0;
        const cppTime = parseFloat(header[3]) || 0;

        // PARSEAR LIBROS
        const books = lines.slice(1).map(line => {
            const p = line.split("|");
            if (p.length < 8) return null;

            return {
                isbn: p[0],
                title: p[1],
                author: p[2],
                year: parseInt(p[3]) || 0,
                publisher: p[4],
                imgS: p[5],
                imgM: p[6],
                imgL: p[7],
            };
        }).filter(Boolean);

        // RESPUESTA JSON COMPLETA
        res.json({
            total: count,
            cppTime,   // tiempo real del servidor C++
            books
        });

    } catch (err) {
        console.error("[BRIDGE ERROR]", err);
        res.status(500).json({ error: "Error al conectar con servidor C++" });
    }
});

// ===============================
// Iniciar servidor Bridge
// ===============================
app.listen(3001, "0.0.0.0", () => {
    console.log("====================================");
    console.log(" Bridge Node.js activo en puerto 3001");
    console.log(" Endpoint: http://localhost:3001/search");
    console.log("====================================");
});
