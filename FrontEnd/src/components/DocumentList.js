import React from 'react';

export default function DocumentList({ documents, onOpen, onNew, onDelete, loading }) {
  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="m-0">Your Documents</h2>
        <button className="btn btn-primary" onClick={onNew} disabled={loading}>
          + New Document
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="alert alert-info">
          No documents yet. Create one to store an encrypted entry on IPFS.
        </div>
      ) : (
        <ul className="list-group">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              <div>
                <div className="fw-semibold">{doc.title}</div>
                {doc.updatedAt ? (
                  <div className="text-muted" style={{ fontSize: '0.9rem' }}>
                    Updated: {new Date(doc.updatedAt).toLocaleString()}
                  </div>
                ) : null}
              </div>
              <div>
                <button
                  className="btn btn-outline-primary btn-sm me-2"
                  onClick={() => onOpen(doc)}
                  disabled={loading}
                >
                  ✏️ Open
                </button>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => onDelete(doc.id)}
                  disabled={loading}
                >
                  🗑️ Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
