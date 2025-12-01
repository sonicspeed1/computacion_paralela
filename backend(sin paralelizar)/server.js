const express = require("express");
const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const cors = require("cors");

const app = express();
app.use(cors());
const PORT = 3002;

// ---------------------------
//   ESTRUCTURA DEL LIBRO
// ---------------------------
class Book {
    constructor(isbn, title, author, year, publisher, imgS, imgM, imgL) {
        this.isbn = isbn;
        this.title = title;
        this.author = author;
        this.year = year;
        this.publisher = publisher;
        this.imgS = imgS;
        this.imgM = imgM;
        this.imgL = imgL;
    }
}

let books = [];

// ---------------------------
//   LECTURA CSV
// ---------------------------
function loadBooks(filename) {
    console.log("[INFO] Cargando CSV:", filename);

    const data = fs.readFileSync(filename, "utf8");

    const rows = parse(data, {
        delimiter: ";",
        columns: true,
        trim: true,
        skip_empty_lines: true,
        relax_quotes: true,
        escape: '\\'
    });

    books = rows.map(r => new Book(
        r.isbn,
        r.title,
        r.author,
        parseInt(r.year || "0"),
        r.publisher,
        r.imgS,
        r.imgM,
        r.imgL
    ));

    console.log("[INFO] Libros cargados:", books.length);
}

// ---------------------------
//   BÚSQUEDAS (SECUENCIALES)
// ---------------------------
function searchByTitle(q) {
    q = q.toLowerCase().trim();
    return books.filter(b => b.title.toLowerCase().includes(q));
}

function searchByAuthor(q) {
    q = q.toLowerCase().trim();
    return books.filter(b => b.author.toLowerCase().includes(q));
}

function searchByYear(year) {
    return books.filter(b => b.year === year);
}

// ---------------------------
//   FORMATO DE RESPUESTA
//   🔥 AHORA con TIME incluido
// ---------------------------
function formatResults(list, timeMs) {
    let out = `RESULTS|${list.length}|TIME|${timeMs}\n`;

    for (const b of list) {
        out += `${b.isbn}|${b.title}|${b.author}|${b.year}|${b.publisher}|${b.imgS}|${b.imgM}|${b.imgL}\n`;
    }

    return out;
}

// ---------------------------
//   ENDPOINT PRINCIPAL
// ---------------------------
app.get("/api/search", (req, res) => {
    const t1 = performance.now();  // ⏳ inicio

    const cmd = req.query.type;
    const arg = req.query.query || "";

    console.log("[REQ]", cmd, arg);

    let result = [];

    if (cmd === "SEARCH_TITLE") {
        result = searchByTitle(arg);
    } else if (cmd === "SEARCH_AUTHOR") {
        result = searchByAuthor(arg);
    } else if (cmd === "SEARCH_YEAR") {
        result = searchByYear(parseInt(arg));
    }

    const t2 = performance.now();   // ⏳ fin
    const timeMs = (t2 - t1).toFixed(4);

    const response = formatResults(result, timeMs);

    res.type("text/plain").send(response);
});

// ---------------------------
//   INICIO
// ---------------------------
loadBooks(path.join(__dirname, "data", "books.csv"));

app.listen(PORT, () => {
    console.log(`[OK] Servidor Express (NO paralelo) en puerto ${PORT}`);
});
