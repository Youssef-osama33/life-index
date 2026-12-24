'use client';

import { useState } from 'react';
import { PROJECT_STATUSES } from '../lib/constants';

export default function ProjectsView({ state, onAdd, onUpdate, onDelete }) {
  const [name, setName] = useState('');
  const projects = state.projects || [];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      id: `proj_${Date.now()}`,
      name: name.trim(),
      status: 'active',
      progress: 0,
      note: '',
      updatedAt: new Date().toISOString(),
    });
    setName('');
  };

  const sorted = [...projects].sort((a, b) => {
    const order = { active: 0, paused: 1, done: 2 };
    return (order[a.status] ?? 3) - (order[b.status] ?? 3);
  });

  return (
    <div className="stack-lg">
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>متتبع المشاريع</h2>
          <span className="xs muted">{projects.length} مشروع</span>
        </div>
        <form className="field-inline" onSubmit={handleAdd}>
          <input
            className="input"
            style={{ flex: 1 }}
            placeholder="اسم مشروع جديد (مثال: تبيان، معمار AI...)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">إضافة</button>
        </form>
      </div>

      {sorted.length === 0 ? (
        <div className="empty-box">مفيش مشاريع مسجّلة لسه — ضيف أول مشروع من فوق.</div>
      ) : (
        <div className="stack-sm">
          {sorted.map((p) => {
            const statusInfo = PROJECT_STATUSES.find((s) => s.id === p.status) || PROJECT_STATUSES[0];
            return (
              <div key={p.id} className="card stack-sm">
                <div className="card-head" style={{ marginBottom: 4 }}>
                  <strong>{p.name}</strong>
                  <div className="chip-row">
                    <div className="seg-group">
                      {PROJECT_STATUSES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className={`seg-btn ${p.status === s.id ? 'seg-yes' : ''}`}
                          onClick={() => onUpdate(p.id, { status: s.id, updatedAt: new Date().toISOString() })}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="btn-link red" onClick={() => onDelete(p.id)}>حذف</button>
                  </div>
                </div>

                <div className="field-inline">
                  <span className="xs muted">التقدم</span>
                  <span className="mono xs" style={{ color: statusInfo.color }}>{p.progress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={p.progress}
                  onChange={(e) => onUpdate(p.id, { progress: Number(e.target.value), updatedAt: new Date().toISOString() })}
                  style={{ width: '100%', accentColor: statusInfo.color }}
                />
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${p.progress}%`, background: statusInfo.color }} />
                </div>

                <textarea
                  className="textarea"
                  rows={2}
                  placeholder="آخر تحديث / ملاحظة سريعة عن المشروع..."
                  value={p.note}
                  onChange={(e) => onUpdate(p.id, { note: e.target.value })}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
