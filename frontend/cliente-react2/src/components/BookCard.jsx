import React from "react";

export default function BookCard({ book, onClick }) {
  return (
    <div className="book-card" onClick={onClick}>
      <img
        src={book.imgS}
        alt={book.title}
        className="thumb"
      />

      <h3 className="book-title">{book.title}</h3>   {/* ← AQUÍ EL ARREGLO */}

      <p className="author">
        {book.author} • {book.year}
      </p>
    </div>
  );
}
