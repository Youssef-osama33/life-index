'use client';

import { useEffect, useState } from 'react';
import { SECTORS } from '../lib/constants';
import { computeDailyResult } from '../lib/engine';
import { getSavedPin, setSavedPin, validateState } from '../lib/storage';
import {
  getPushStatus,
  sendTestPush,
  subscribeToPush,
  unsubscribeFromPush,
} from '../lib/pushClient';

const Q_TYPE_LABELS = {
  bool: 'نعم / لأ',
  number: 'رقم بهدف يومي',
  rating: 'تقييم من 1 إلى 5',
  inverse: 'مقياس عكسي (الأقل أفضل)',
  bonus: 'بونص إضافي (لا يخصم)',
};

export default function SettingsView({
  state,
  theme,
  onToggleTheme,
  onAddQuestion,
  onDeleteQuestion,
  onUpdateWeights,
  onUpdateEmergencyPlan,
  onToggleModule,
  onDeleteDay,
  onImportState,
  onResetClean,
  onOpenAuth,
}) {
  const [draftWeights, setDraftWeights] = useState({ ...state.weights });
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [pinDraft, setPinDraft] = useState('');
  const [hasPin, setHasPin] = useState(false);
  const [pushState, setPushState] = useState({ supported: true, subscribed: false, busy: false });

  // حقول إضافة سؤال جديد
  const [qLabel, setQLabel] = useState('');
  const [qSector, setQSector] = useState('tech');
  const [qType, setQType] = useState('bool');
  const [qTarget, setQTarget] = useState(1);
  const [qGoodMax, setQGoodMax] = useState(1);
  const [qBadMax, setQBadMax] = useState(4);
  const [qUnit, setQUnit] = useState('');

  useEffect(() => {
    setDraftWeights({ ...state.weights });
  }, [state.weights]);

  useEffect(() => {
    setHasPin(Boolean(getSavedPin()));
    getPushStatus().then((res) => setPushState((prev) => ({ ...prev, ...res })));
  }, []);

  const totalWeight = Object.values(draftWeights).reduce((acc, v) => acc + Number(v || 0), 0);

  const handleAddCustomQuestion = (e) => {
    e.preventDefault();
    if (!qLabel.trim()) return;
    const newQ = {
      id: `cq_${Date.now()}`,
      sectorId: qSector,
      type: qType,
      label: qLabel.trim(),
      target: Number(qTarget) > 0 ? Number(qTarget) : 1,
      goodMax: Number(qGoodMax) >= 0 ? Number(qGoodMax) : 1,
      badMax: Math.max((Number(qGoodMax) || 0) + 1, Number(qBadMax) || 4),
      max: qType === 'number' ? Math.max(100, Number(qTarget) * 5) : 24,
      step: qType === 'number' || qType === 'inverse' ? 0.5 : 1,
      unit: qUnit.trim(),
      isCustom: true,
    };
    onAddQuestion(newQ);
    setQLabel('');
    setQUnit('');
    setStatusMsg({ type: 'ok', text: 'تمت إضافة السؤال بنجاح وسيظهر فوراً في التقييم اليومي.' });
  };

  const handleEnablePush = async () => {
    setPushState((p) => ({ ...p, busy: true }));
    const res = await subscribeToPush();
    if (res.ok) {
      setPushState({ supported: true, subscribed: true, busy: false });
      setStatusMsg({ type: 'ok', text: 'تم تفعيل الإشعارات على هذا الجهاز بنجاح ✓' });
    } else {
      setPushState((p) => ({ ...p, busy: false }));
      setStatusMsg({ type: 'error', text: res.error });
    }
  };

  const handleDisablePush = async () => {
    setPushState((p) => ({ ...p, busy: true }));
    await unsubscribeFromPush();
    setPushState({ supported: true, subscribed: false, busy: false });
    setStatusMsg({ type: 'ok', text: 'تم إيقاف الإشعارات على هذا الجهاز.' });
  };

  const handleTestPush = async () => {
    setPushState((p) => ({ ...p, busy: true }));
    const res = await sendTestPush();
    setPushState((p) => ({ ...p, busy: false }));
    setStatusMsg(
      res.ok
        ? { type: 'ok', text: 'تم إرسال إشعار تجريبي — المفروض يوصلك خلال ثوانٍ.' }
        : { type: 'error', text: res.error }
    );
  };

  const handleSaveWeights = (e) => {
    e.preventDefault();
    if (totalWeight !== 100) {
      setStatusMsg({ type: 'error', text: `مجموع الأوزان حالياً ${totalWeight}% — يجب أن يساوي 100%.` });
      return;
    }
    onUpdateWeights(draftWeights);
    setStatusMsg({ type: 'ok', text: 'تم تحديث أوزان القطاعات الـ 10 وإعادة حساب المؤشر.' });
  };

  const handleSavePin = (e) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinDraft)) {
      setStatusMsg({ type: 'error', text: 'الرمز السري (PIN) يجب أن يتكون من 4 أرقام.' });
      return;
    }
    setSavedPin(pinDraft);
    setHasPin(true);
    setPinDraft('');
    setStatusMsg({ type: 'ok', text: 'تم تفعيل قفل الخصوصية المحلي.' });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-idx-v4-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const check = validateState(JSON.parse(await file.text()));
      if (!check.ok) {
        setStatusMsg({ type: 'error', text: `فشل الاستيراد: ${check.error}` });
        return;
      }
      onImportState(check.data);
      setStatusMsg({ type: 'ok', text: 'تم استيراد البيانات بنجاح.' });
    } catch {
      setStatusMsg({ type: 'error', text: 'ملف JSON غير صالح.' });
    } finally {
      e.target.value = '';
    }
  };

  const customQuestions = state.customQuestions || [];
  const dailyList = Object.entries(state.dailyLogs || {}).sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="stack-lg">
      {statusMsg.text && (
        <div className={`alert ${statusMsg.type === 'error' ? 'alert-err' : 'alert-ok'}`}>
          {statusMsg.text}
        </div>
      )}

      {/* المظهر (الوضع الصباحي / الداكن) */}
      <div className="card">
        <div className="card-head" style={{ marginBottom: 0 }}>
          <div>
            <h2>مظهر الموقع</h2>
            <span className="xs muted">بدّل بين الوضع الليلي والوضع الصباحي المضيء</span>
          </div>
          <button type="button" className="btn btn-primary" onClick={onToggleTheme}>
            {theme === 'dark' ? '☀️ تفعيل الوضع الصباحي' : '🌙 تفعيل الوضع الليلي'}
          </button>
        </div>
      </div>

      {/* خطة الطوارئ (قاطع الدائرة) */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>خطة الطوارئ</h2>
          <span className="xs muted">بتظهر تلقائياً لو حصل هبوط حاد أو متكرر في المؤشر</span>
        </div>
        <textarea
          className="textarea"
          rows={4}
          placeholder="مثال: نام بدري، ارجع للصلاة في وقتها، اقفل مهمة واحدة صغيرة بس، كلّم حد تثق فيه..."
          defaultValue={state.emergencyPlan || ''}
          onBlur={(e) => onUpdateEmergencyPlan(e.target.value)}
        />
      </div>

      {/* تفعيل/تعطيل الموديولات */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>الموديولات المفعّلة</h2>
          <span className="xs muted">تحكّم في اللي يظهر في القائمة الجانبية والصفحة الرئيسية</span>
        </div>
        <div className="habits-row">
          {[
            { id: 'projects', label: 'متتبع المشاريع' },
            { id: 'goals', label: 'الأهداف طويلة المدى' },
            { id: 'library', label: 'القراءة والحفظ' },
          ].map((m) => (
            <label key={m.id} className="habit-check">
              <input
                type="checkbox"
                checked={state.enabledModules?.[m.id] !== false}
                onChange={() => onToggleModule(m.id)}
              />
              <span>{m.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* إضافة أسئلة مخصصة للتقييم اليومي */}
      <div className="card stack-md">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <div>
            <h2>إضافة أسئلة جديدة للتقييم اليومي</h2>
            <span className="xs muted">أي سؤال تضيفه هنا يظهر تلقائياً في صفحة التقييم ويؤثر في المؤشر</span>
          </div>
          <span className="badge up mono">{customQuestions.length} مخصص</span>
        </div>

        <form className="stack-sm" onSubmit={handleAddCustomQuestion}>
          <input
            type="text"
            required
            value={qLabel}
            onChange={(e) => setQLabel(e.target.value)}
            placeholder="نص السؤال (مثلاً: ذاكرت إنجليزي النهارده؟ أو كام صفحة كتاب قرأت؟)"
            className="input"
          />

          <div className="two-col">
            <select
              value={qSector}
              onChange={(e) => setQSector(e.target.value)}
              className="input"
            >
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <select
              value={qType}
              onChange={(e) => setQType(e.target.value)}
              className="input"
            >
              {Object.entries(Q_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>

          {qType === 'number' && (
            <div className="two-col">
              <div className="field">
                <label className="xs muted">الهدف اليومي (للحصول على 100%)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={qTarget}
                  onChange={(e) => setQTarget(e.target.value)}
                  className="input mono"
                />
              </div>
              <div className="field">
                <label className="xs muted">الوحدة (اختياري: صفحة / ساعة / دقيقة)</label>
                <input
                  type="text"
                  value={qUnit}
                  onChange={(e) => setQUnit(e.target.value)}
                  placeholder="مثلاً: صفحة"
                  className="input"
                />
              </div>
            </div>
          )}

          {qType === 'inverse' && (
            <div className="two-col">
              <div className="field">
                <label className="xs muted">الحد المثالي أو أقل (100%)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={qGoodMax}
                  onChange={(e) => setQGoodMax(e.target.value)}
                  className="input mono"
                />
              </div>
              <div className="field">
                <label className="xs muted">الحد الأقصى السيئ (0%)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={qBadMax}
                  onChange={(e) => setQBadMax(e.target.value)}
                  className="input mono"
                />
              </div>
            </div>
          )}

          <div>
            <button type="submit" className="btn btn-primary">
              + إضافة السؤال للتقييم اليومي
            </button>
          </div>
        </form>

        {customQuestions.length > 0 && (
          <div className="stack-sm" style={{ marginTop: 6 }}>
            <span className="xs muted">أسئلتك المخصصة الحالية:</span>
            {customQuestions.map((q) => {
              const sec = SECTORS.find((s) => s.id === q.sectorId);
              return (
                <div key={q.id} className="task-item">
                  <div className="stack-sm" style={{ gap: 2 }}>
                    <strong className="xs">{q.label}</strong>
                    <span className="xs muted">
                      {sec?.name} • {Q_TYPE_LABELS[q.type]}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-link red"
                    onClick={() => onDeleteQuestion(q.id)}
                  >
                    حذف
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* بطاقة الإشعارات المجدولة */}
      <div className="card stack-md">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>الإشعارات اليومية والأذكار (Web Push)</h2>
          <span className={`badge ${pushState.subscribed ? 'up' : 'down'}`}>
            {pushState.subscribed ? 'مفعّلة ✓' : 'غير مفعّلة'}
          </span>
        </div>
        <div className="actions-row" style={{ marginTop: 0 }}>
          {!pushState.subscribed ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={pushState.busy || !pushState.supported}
              onClick={handleEnablePush}
            >
              {pushState.busy ? 'جارٍ التفعيل...' : 'تفعيل الإشعارات على هذا الجهاز'}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary"
                disabled={pushState.busy}
                onClick={handleTestPush}
              >
                إرسال إشعار تجريبي الآن
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={pushState.busy}
                onClick={handleDisablePush}
              >
                إيقاف الإشعارات
              </button>
            </>
          )}
        </div>
      </div>

      {/* أوزان الـ 10 قطاعات */}
      <form className="card stack-md" onSubmit={handleSaveWeights}>
        <div className="card-head">
          <h2>أوزان القطاعات الـ 10</h2>
          <span className={`mono badge ${totalWeight === 100 ? 'up' : 'down'}`}>
            المجموع: {totalWeight}%
          </span>
        </div>

        <div className="pillars-form-grid">
          {SECTORS.map((s) => (
            <div key={s.id} className="field-inline" style={{ marginBottom: 0 }}>
              <label htmlFor={`w-${s.id}`} className="xs">
                <span className="sec-dot" style={{ background: s.color, marginLeft: 6 }} />
                {s.name}
              </label>
              <input
                id={`w-${s.id}`}
                type="number"
                min="0"
                max="100"
                value={draftWeights[s.id] ?? 0}
                onChange={(e) =>
                  setDraftWeights((prev) => ({
                    ...prev,
                    [s.id]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  }))
                }
                className="input mono"
                style={{ width: '74px' }}
              />
            </div>
          ))}
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={totalWeight !== 100}>
            حفظ الأوزان
          </button>
        </div>
      </form>

      <div className="two-col">
        <div className="card stack-md">
          <h2>الخصوصية والمزامنة</h2>
          <button type="button" className="btn btn-ghost" onClick={onOpenAuth}>
            إدارة حساب السحابة (Supabase)
          </button>
          <hr className="divider" />
          {hasPin ? (
            <div className="actions-row" style={{ marginTop: 0 }}>
              <span className="xs green">قفل الـ PIN مفعّل ✓</span>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setSavedPin('');
                  setHasPin(false);
                }}
              >
                إلغاء القفل
              </button>
            </div>
          ) : (
            <form className="actions-row" style={{ marginTop: 0 }} onSubmit={handleSavePin}>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="PIN من 4 أرقام"
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                className="input mono"
                style={{ width: '130px' }}
              />
              <button type="submit" className="btn btn-primary">تفعيل القفل</button>
            </form>
          )}
        </div>

        <div className="card stack-md">
          <h2>النسخ الاحتياطي والتصفير</h2>
          <div className="actions-row" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn-primary" onClick={handleExportJson}>
              تصدير JSON
            </button>
            <label className="btn btn-ghost">
              استيراد JSON
              <input type="file" accept="application/json" onChange={handleImportFile} hidden />
            </label>
          </div>
          <hr className="divider" />
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm('هل أنت متأكد من مسح كل البيانات والبدء من الصفر؟')) {
                onResetClean();
                setStatusMsg({ type: 'ok', text: 'تم تصفير النظام بنجاح.' });
              }
            }}
          >
            بدء نظيف (مسح كل البيانات)
          </button>
        </div>
      </div>

      {/* سجل الجلسات */}
      <div className="card">
        <div className="card-head">
          <h2>سجل الجلسات اليومية ({dailyList.length})</h2>
        </div>
        {dailyList.length === 0 ? (
          <div className="empty-box">لا توجد أيام مسجّلة حتى الآن.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>التاريخ</th>
                  <th>الجودة</th>
                  <th>حركة المؤشر</th>
                  <th>ملاحظة</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                {dailyList.map(([date, log]) => {
                  const res = computeDailyResult(log.answers, state.weights, state.customQuestions);
                  return (
                    <tr key={date}>
                      <td className="mono">{date}</td>
                      <td className="mono"><strong>{res.total}%</strong></td>
                      <td className={`mono ${res.expectedPct >= 0 ? 'green' : 'red'}`}>
                        {res.expectedPct >= 0 ? `+${res.expectedPct}%` : `${res.expectedPct}%`}
                      </td>
                      <td className="xs note-cell">{log.note || '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-link red"
                          onClick={() => onDeleteDay(date)}
                        >
                          حذف
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
