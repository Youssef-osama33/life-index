'use client';

import { useMemo, useState } from 'react';
import { LIBRARY_STATUSES, LIBRARY_TYPES } from '../lib/constants';
import { computeHifzProgress } from '../lib/engine';

export default function LibraryView({ state, onAdd, onUpdate, onDelete }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('book');
  const items = state.library || [];
  const hifz = useMemo(() => computeHifzProgress(state), [state]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: `lib_${Date.now()}`,
      title: title.trim(),
      type,
      status: 'planned',
      pagesTotal: 0,
      pagesRead: 0,
      note: '',
    });
    setTitle('');
  };

  return (
    <div className="stack-lg">
      {/* ملخص الحفظ والقرآن (مبني من التقييم اليومي تلقائياً) */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>الحفظ والقرآن</h2>
          <span className="xs muted gold">مبني من إجاباتك اليومية مباشرة</span>
        </div>
        <div className="report-grid">
          <div className="report-cell">
            <span className="xs muted">إجمالي الصفحات</span>
            <span className="val mono gold">{hifz.totalPages}</span>
          </div>
          <div className="report-cell">
            <span className="xs muted">نسبة إتمام الورد</span>
            <span className="val mono gold">{hifz.wirdCompletionPct}%</span>
          </div>
          <div className="report-cell">
            <span className="xs muted">أطول سلسلة ورد</span>
            <span className="val mono gold">{hifz.bestWirdStreak}</span>
          </div>
        </div>
      </div>

      {/* الكتب والأبحاث والكورسات */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>الكتب والأبحاث والكورسات</h2>
          <span className="xs muted">{items.length} عنصر</span>
        </div>
        <form className="field-inline" onSubmit={handleAdd}>
          <input
            className="input"
            style={{ flex: 1 }}
            placeholder="عنوان كتاب أو بحث أو كورس..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="seg-group">
            {LIBRARY_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`seg-btn ${type === t.id ? 'seg-yes' : ''}`}
                onClick={() => setType(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button type="submit" className="btn btn-primary">إضافة</button>
        </form>
      </div>

      {items.length === 0 ? (
        <div className="empty-box">مفيش كتب أو أبحاث مسجّلة لسه.</div>
      ) : (
        <div className="stack-sm">
          {items.map((l) => {
            const pct = l.pagesTotal > 0 ? Math.min(100, Math.round((l.pagesRead / l.pagesTotal) * 100)) : 0;
            return (
              <div key={l.id} className="card stack-sm">
                <div className="card-head" style={{ marginBottom: 4 }}>
                  <div className="stack-sm" style={{ gap: 2 }}>
                    <strong>{l.title}</strong>
                    <span className="xs muted">{LIBRARY_TYPES.find((t) => t.id === l.type)?.label}</span>
                  </div>
                  <div className="chip-row">
                    <div className="seg-group">
                      {LIBRARY_STATUSES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className={`seg-btn ${l.status === s.id ? 'seg-yes' : ''}`}
                          onClick={() => onUpdate(l.id, { status: s.id })}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="btn-link red" onClick={() => onDelete(l.id)}>حذف</button>
                  </div>
                </div>

                <div className="field-inline">
                  <label className="xs muted">إجمالي الصفحات</label>
                  <input
                    type="number"
                    min="0"
                    className="input mono step-input"
                    value={l.pagesTotal}
                    onChange={(e) => onUpdate(l.id, { pagesTotal: Math.max(0, Number(e.target.value) || 0) })}
                  />
                  <label className="xs muted">قرأت لحد صفحة</label>
                  <input
                    type="number"
                    min="0"
                    className="input mono step-input"
                    value={l.pagesRead}
                    onChange={(e) => onUpdate(l.id, { pagesRead: Math.max(0, Number(e.target.value) || 0) })}
                  />
                  <span className="mono xs green">{pct}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
