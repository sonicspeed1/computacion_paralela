import React from "react";

export default function SearchBar({ type, setType, query, setQuery, buscar }) {
  return (
    <div className="search-bar">
      <div className="search-container">

        {/* contenedor del select */}
        <div className="select-wrapper">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="SEARCH_TITLE">Título</option>
            <option value="SEARCH_AUTHOR">Autor</option>
            <option value="SEARCH_YEAR">Año</option>
          </select>
        </div>

        {/* input */}
        <input
          type="text"
          placeholder="Buscar..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {/* boton */}
        <button className="search-btn" onClick={buscar}>
          Buscar
        </button>

      </div>
    </div>
  );
}
