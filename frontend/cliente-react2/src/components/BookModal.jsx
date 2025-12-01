import React from "react";

export default function BookModal({ book, close }) {
  if (!book) return null;

  return (
    <div className="modal-background" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <img src={book.imgL} alt={book.title} className="modal-img" />

        <h2>{book.title}</h2>

        <p><strong>Autor:</strong> {book.author}</p>
        <p><strong>Año:</strong> {book.year}</p>
        <p><strong>Editorial:</strong> {book.publisher}</p>
        <p><strong>ISBN:</strong> {book.isbn}</p>

        <button className="close-btn" onClick={close}>Cerrar</button>
      </div>
    </div>
  );
}
