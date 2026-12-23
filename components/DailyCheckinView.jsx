'use client';

import { useEffect, useMemo, useState } from 'react';
import { SECTORS } from '../lib/constants';
import {
  computeDailyResult,
  getAllQuestions,
  getDefaultAnswers,
  getTodayKey,
} from '../lib/engine';

export default function DailyCheckinView({ state, onSaveDaily }) {
  const [dateKey, setDateKey] = useState(getTodayKey);
  const allQuestions = useMemo(
    () => getAllQuestions(state.customQuestions),
    [state.customQuestions]
  );

  const [answers, setAnswers] = useState(() => getDefaultAnswers(state.customQuestions));
  const [note, setNote] = useState('');
  const [isRestDay, setIsRestDay] = useState(false);
  const [savedToast, setSavedToast] = useState('');

  useEffect(() => {
    const existing = state.dailyLogs?.[dateKey];
    if (existing) {
      setAnswers({ ...existing.answers });
      setNote(existing.note || '');
      setIsRestDay(Boolean(existing.isRestDay));
    } else {
      setAnswers(getDefaultAnswers(state.customQuestions));
      setNote('');
      setIsRestDay(false);
    }
  }, [dateKey, state.dailyLogs, state.customQuestions]);

  const live = useMemo(
    () => computeDailyResult(answers, state.weights, state.customQuestions),
    [answers, state.weights, state.customQuestions]
  );

  const setVal = (id, val) => setAnswers((prev) => ({ ...prev, [id]: val }));

  const handleSave = (e) => {
    e.preventDefault();
    onSaveDaily(dateKey, {
      answers,
      note: note.trim(),
      isRestDay,
      updatedAt: new Date().toISOString(),
    });
    if (isRestDay) {
      setSavedToast(`تم حفظ يوم ${dateKey} كيوم راحة محايد — مش هيتحسب صعود ولا هبوط على مؤشرك`);
    } else {
      const sign = live.expectedPct >= 0 ? '+' : '';
      setSavedToast(`تم حفظ يوم ${dateKey} • جودة ${live.total}% • حركة المؤشر (${sign}${live.expectedPct}%)`);
    }
    setTimeout(() => setSavedToast(''), 4000);
  };

  return (
    <form className="stack-lg" onSubmit={handleSave}>
      <div className="card checkin-sticky">
        <div className="card-head" style={{ marginBottom: 8 }}>
          <div>
            <h2>التقييم اليومي ({allQuestions.length} سؤال)</h2>
            <span className="xs muted">أعلى من 60% يرفع مؤشر البورصة، وأقل من 60% يخصم منه</span>
          </div>
          <div className="chip-row">
            <div className="live-pill mono">الجودة: {live.total}%</div>
            <span className={`badge mono ${live.expectedPct >= 0 ? 'up' : 'down'}`}>
              {live.expectedPct >= 0 ? `+${live.expectedPct}%` : `${live.expectedPct}%`}
            </span>
          </div>
        </div>

        <div className="close-toolbar">
          <div className="rest-toggle-row">
            <div className="field-inline" style={{ marginBottom: 0 }}>
              <label htmlFor="daily-date" className="xs muted">تاريخ الجلسة:</label>
              <input
                id="daily-date"
                type="date"
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="input mono"
              />
            </div>
            <button
              type="button"
              className={`rest-toggle ${isRestDay ? 'active' : ''}`}
              onClick={() => setIsRestDay((v) => !v)}
            >
              🌿 {isRestDay ? 'يوم راحة' : 'علّم كيوم راحة'}
            </button>
          </div>
          <button type="submit" className="btn btn-primary">
            إغلاق جلسة اليوم
          </button>
        </div>
        {isRestDay && (
          <p className="rest-note">
            اليوم ده هيتسجل كيوم راحة محايد — مش هيتحسب صعود ولا هبوط على مؤشر البورصة، ومش هيكسر سلاسل الإنجاز بتاعتك.
          </p>
        )}
        {savedToast && <div className="alert alert-ok" style={{ marginTop: 10 }}>{savedToast}</div>}
      </div>

      <div className="pillars-form-grid">
        {SECTORS.map((sec) => {
          const qs = allQuestions.filter((q) => q.sectorId === sec.id);
          const secScore = live.sectorScores[sec.id];

          return (
            <div key={sec.id} className="card stack-sm">
              <div className="pillar-head" style={{ borderRightColor: sec.color }}>
                <strong>{sec.name}</strong>
                <span className="mono xs" style={{ color: sec.color }}>
                  {secScore === null ? 'إجازة' : `${secScore}%`}
                </span>
              </div>

              {qs.map((q) => {
                const disabled = q.skipWhen && answers[q.skipWhen.id] === q.skipWhen.value;
                const val = answers[q.id];

                return (
                  <div key={q.id} className={`q-row ${disabled ? 'q-disabled' : ''}`}>
                    <div className="q-label">
                      <span>
                        {q.label}
                        {q.isCustom && <span className="custom-tag">مخصص</span>}
                      </span>
                      {q.unit && <span className="xs muted">{q.unit}</span>}
                    </div>

                    {(q.type === 'bool' || q.type === 'bool_bonus') && (
                      <div className="seg-group">
                        <button
                          type="button"
                          disabled={disabled}
                          className={`seg-btn ${val === true ? 'seg-yes' : ''}`}
                          onClick={() => setVal(q.id, true)}
                        >
                          نعم
                        </button>
                        <button
                          type="button"
                          disabled={disabled}
                          className={`seg-btn ${val === false ? 'seg-no' : ''}`}
                          onClick={() => setVal(q.id, false)}
                        >
                          لأ
                        </button>
                      </div>
                    )}

                    {q.type === 'tri' && (
                      <div className="seg-group">
                        <button
                          type="button"
                          className={`seg-btn ${val === 'yes' ? 'seg-yes' : ''}`}
                          onClick={() => setVal(q.id, 'yes')}
                        >
                          نعم
                        </button>
                        <button
                          type="button"
                          className={`seg-btn ${val === 'no' ? 'seg-no' : ''}`}
                          onClick={() => setVal(q.id, 'no')}
                        >
                          لأ
                        </button>
                        <button
                          type="button"
                          className={`seg-btn ${val === 'na' ? 'seg-na' : ''}`}
                          onClick={() => setVal(q.id, 'na')}
                        >
                          إجازة
                        </button>
                      </div>
                    )}

                    {q.type === 'rating' && (
                      <div className="seg-group">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            className={`seg-btn mono ${Number(val) === n ? 'seg-yes' : ''}`}
                            onClick={() => setVal(q.id, n)}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    )}

                    {(q.type === 'count' || q.type === 'number' || q.type === 'bonus' || q.type === 'sleep' || q.type === 'inverse') && (
                      <div className="stepper">
                        <button
                          type="button"
                          className="step-btn"
                          disabled={disabled}
                          onClick={() => {
                            const curr = val === null || val === undefined || val === '' ? 0 : Number(val);
                            const next = Math.max(0, Number((curr - (q.step || 1)).toFixed(1)));
                            setVal(q.id, next);
                          }}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          step={q.step || 1}
                          min="0"
                          max={q.max || 100}
                          disabled={disabled}
                          placeholder="—"
                          value={val === null || val === undefined ? '' : val}
                          onChange={(e) => {
                            if (e.target.value === '') {
                              setVal(q.id, '');
                              return;
                            }
                            const n = Math.max(0, Math.min(q.max || 100, Number(e.target.value) || 0));
                            setVal(q.id, n);
                          }}
                          className="input mono step-input"
                        />
                        <button
                          type="button"
                          className="step-btn"
                          disabled={disabled}
                          onClick={() => {
                            const curr = val === null || val === undefined || val === '' ? 0 : Number(val);
                            const next = Math.min(q.max || 100, Number((curr + (q.step || 1)).toFixed(1)));
                            setVal(q.id, next);
                          }}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="card stack-md">
        <div className="field">
          <label htmlFor="daily-note">ملاحظة سريعة للجلسة (اختياري)</label>
          <textarea
            id="daily-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="أبرز سبب لصعود أو هبوط مؤشرك اليوم..."
            className="textarea"
          />
        </div>
        <div className="actions-row" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn-primary">
            حفظ وإغلاق جلسة {dateKey}
          </button>
          {savedToast && <span className="xs green">{savedToast}</span>}
        </div>
      </div>
    </form>
  );
}
