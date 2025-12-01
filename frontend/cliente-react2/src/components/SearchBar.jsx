import React from "react";

export default function SearchBar({ type, setType, query, setQuery, buscar }) {

  // Determinar placeholder según el tipo
  const getPlaceholder = () => {
    switch (type) {
      case "SEARCH_TITLE":
        return "Ingrese el título";
      case "SEARCH_AUTHOR":
        return "Ingrese el autor";
      case "SEARCH_YEAR":
        return "Ingrese el año";
      default:
        return "Ingrese su búsqueda";
    }
  };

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
          placeholder={getPlaceholder()}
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
