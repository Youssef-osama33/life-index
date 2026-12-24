'use client';

import { useState } from 'react';
import { GOAL_HORIZONS } from '../lib/constants';

export default function GoalsView({ state, onAdd, onUpdate, onDelete }) {
  const [title, setTitle] = useState('');
  const [horizon, setHorizon] = useState('month');
  const [targetDate, setTargetDate] = useState('');
  const goals = state.goals || [];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: `goal_${Date.now()}`,
      title: title.trim(),
      horizon,
      targetDate,
      progress: 0,
      note: '',
    });
    setTitle('');
    setTargetDate('');
  };

  const sorted = [...goals].sort((a, b) => (a.targetDate || '9999').localeCompare(b.targetDate || '9999'));

  return (
    <div className="stack-lg">
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>أهداف طويلة المدى</h2>
          <span className="xs muted">{goals.length} هدف</span>
        </div>
        <form className="stack-sm" onSubmit={handleAdd}>
          <input
            className="input"
            placeholder="هدف جديد (مثال: نشر ورقة بحثية عن تجويد القراءات)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="field-inline">
            <div className="seg-group">
              {GOAL_HORIZONS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`seg-btn ${horizon === h.id ? 'seg-yes' : ''}`}
                  onClick={() => setHorizon(h.id)}
                >
                  {h.label}
                </button>
              ))}
            </div>
            <input
              type="date"
              className="input mono"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">إضافة الهدف</button>
          </div>
        </form>
      </div>

      {sorted.length === 0 ? (
        <div className="empty-box">لسه مفيش أهداف مسجّلة — ضيف أول هدف من فوق.</div>
      ) : (
        <div className="stack-sm">
          {sorted.map((g) => (
            <div key={g.id} className="card stack-sm">
              <div className="card-head" style={{ marginBottom: 4 }}>
                <strong className={g.progress >= 100 ? 'line-through muted' : ''}>{g.title}</strong>
                <div className="chip-row">
                  <span className="xs muted mono">{g.targetDate || 'بدون موعد'}</span>
                  <button type="button" className="btn-link red" onClick={() => onDelete(g.id)}>حذف</button>
                </div>
              </div>
              <div className="field-inline">
                <span className="xs muted">التقدم</span>
                <span className="mono xs gold">{g.progress}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={g.progress}
                onChange={(e) => onUpdate(g.id, { progress: Number(e.target.value) })}
                style={{ width: '100%', accentColor: 'var(--gold)' }}
              />
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${g.progress}%`, background: 'var(--gold)' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
