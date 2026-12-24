'use client';

import { useState } from 'react';

export default function QuickCapture({ state, onAdd, onToggle, onDelete }) {
  const [text, setText] = useState('');
  const notes = (state.quickNotes || []).filter((n) => !n.done).slice(0, 6);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd({
      id: `note_${Date.now()}`,
      text: text.trim(),
      done: false,
      createdAt: new Date().toISOString(),
    });
    setText('');
  };

  return (
    <div className="card stack-sm">
      <div className="card-head" style={{ marginBottom: 4 }}>
        <h2>لقطة سريعة ⚡</h2>
        <span className="xs muted">اكتب أي فكرة أو مهمة في ثانية</span>
      </div>
      <form className="field-inline" onSubmit={handleAdd}>
        <input
          className="input"
          style={{ flex: 1 }}
          placeholder="فكرة، مهمة، حاجة متنساش تعملها..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">حفظ</button>
      </form>

      {notes.length > 0 && (
        <div className="stack-sm">
          {notes.map((n) => (
            <div key={n.id} className="task-item">
              <label className="habit-check" style={{ flex: 1 }}>
                <input type="checkbox" checked={n.done} onChange={() => onToggle(n.id)} />
                <span>{n.text}</span>
              </label>
              <button type="button" className="btn-link red" onClick={() => onDelete(n.id)}>حذف</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
