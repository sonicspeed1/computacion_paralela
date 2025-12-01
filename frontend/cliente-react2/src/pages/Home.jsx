import React, { useState } from "react";
import axios from "axios";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";
import BookModal from "../components/BookModal";

export default function Home() {
  const [type, setType] = useState("SEARCH_TITLE");
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  // Tiempos ⏱
  const [totalTime, setTotalTime] = useState(null);  // Tiempo React → Node → C++
  const [cppTime, setCppTime] = useState(null);      // Tiempo interno C++

  // ============================
  // 🔥 Buscar usando el BRIDGE
  // ============================
  const buscar = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setBooks([]);
    setTotalTime(null);
    setCppTime(null);

    const start = performance.now();  // tiempo inicial

    try {
      const res = await axios.get("http://172.17.42.189:3001/search", {
        params: { type, query },
      });

      const end = performance.now(); // tiempo final

      // Tiempo total incluyendo red + bridge + C++
      setTotalTime((end - start).toFixed(2));

      // Tiempo del servidor C++
      if (res.data.cppTime !== undefined) {
        setCppTime(res.data.cppTime.toFixed(2));
      }

      setBooks(res.data.books || []);

    } catch (err) {
      console.error("Error con el Bridge:", err);
      alert("No se pudo conectar al servidor.");
    }

    setLoading(false);
  };

  return (
    <div className="container">
      <h1 className="title">📚 Biblioteca Virtual</h1>
      <p className="slogan">Explora un universo de libros sin límites</p>

      <SearchBar
        type={type}
        setType={setType}
        query={query}
        setQuery={setQuery}
        buscar={buscar}
      />

      {/* Mostrar tiempos */}
      {(totalTime || cppTime) && (
        <div style={{ color: "white", textAlign: "center", marginTop: "-10px", marginBottom: "20px" }}>
          {totalTime && (
            <p>
              ⏱ <b>Tiempo total:</b> {totalTime} ms
            </p>
          )}
          {cppTime && (
            <p>
              ⚙️ <b>Tiempo servidor C++:</b> {cppTime} ms
            </p>
          )}
        </div>
      )}

      {loading && <p className="loading">Su búsqueda se está realizando...</p>}

      <div className="grid">
        {books.map((b, i) => (
          <BookCard key={i} book={b} onClick={() => setSelected(b)} />
        ))}
      </div>

      <BookModal book={selected} close={() => setSelected(null)} />
    </div>
  );
}
