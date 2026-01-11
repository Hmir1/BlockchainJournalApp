import React, { useState } from 'react';

export default function DocumentEditor({ document, onBack, onSave, isSaving }) {
  const [title, setTitle] = useState(document.title || '');
  const [content, setContent] = useState(document.content || '');

  const handleSave = () => {
    if (!title.trim()) {
      alert('Title is required');
      return;
    }
    onSave({ ...document, title: title.trim(), content });
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="m-0">Edit Document</h2>
        <button className="btn btn-secondary" onClick={onBack} disabled={isSaving}>
          ← Back
        </button>
      </div>

      <div className="mb-3">
        <label className="form-label">Title</label>
        <input
          className="form-control"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Document title"
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Content</label>
        <textarea
          className="form-control"
          rows={12}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your entry..."
        />
      </div>

      <div className="d-flex justify-content-end">
        <button className="btn btn-success" onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving…' : '💾 Save'}
        </button>
      </div>

      <div className="text-muted mt-3" style={{ fontSize: '0.9rem' }}>
        Content is encrypted in the browser. Only the encrypted payload is uploaded.
      </div>
    </div>
  );
}
