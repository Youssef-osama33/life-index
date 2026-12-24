'use client';

import { useMemo } from 'react';
import QuickCapture from './QuickCapture';
import {
  computeGoalsSummary,
  computeHifzProgress,
  computeLibrarySummary,
  computeProjectsSummary,
  computeStreaks,
  computeWeeklyReport,
  formatMarketIndex,
  getTodayKey,
} from '../lib/engine';

export default function HomeDashboardView({
  state,
  stats,
  onNavigate,
  onAddQuickNote,
  onToggleQuickNote,
  onDeleteQuickNote,
}) {
  const todayKey = getTodayKey();
  const todayLog = state.dailyLogs?.[todayKey];
  const todayLogged = Boolean(todayLog);
  const todayIsRest = Boolean(todayLog?.isRestDay);
  const todayEntry = stats.dailySeries.find((d) => d.date === todayKey);

  const streaks = useMemo(() => computeStreaks(state), [state]);
  const weeklyReport = useMemo(() => computeWeeklyReport(state), [state]);
  const hifz = useMemo(() => computeHifzProgress(state), [state]);
  const projectsSummary = useMemo(() => computeProjectsSummary(state), [state]);
  const goalsSummary = useMemo(() => computeGoalsSummary(state), [state]);
  const librarySummary = useMemo(() => computeLibrarySummary(state), [state]);

  const hour = new Date().getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? { title: 'صباح الخير ☀️', dhikr: 'اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور.' }
      : hour >= 12 && hour < 17
      ? { title: 'نهارك منتج ⚡', dhikr: 'لا حول ولا قوة إلا بالله — ركّز على مهمة واحدة ملموسة تخرج للنور.' }
      : { title: 'مساء الخير 🌙', dhikr: 'اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير.' };

  const weakSector = stats.weakest;
  const weakTasks = weakSector
    ? (state.sectorTasks?.[weakSector.id] || []).filter((t) => !t.done)
    : [];

  // رسم ميني شارت (Sparkline) لآخر 14 جلسة
  const sparkData = useMemo(() => {
    const raw = stats.dailySeries.slice(-14).map((d) => d.marketIndex);
    if (raw.length === 0) return [1000, 1000];
    if (raw.length === 1) return [1000, raw[0]];
    return raw;
  }, [stats.dailySeries]);

  const minS = Math.min(...sparkData);
  const maxS = Math.max(...sparkData);
  const spanS = maxS - minS || 1;
  const sparkPoints = sparkData
    .map((v, i) => {
      const x = (i / (sparkData.length - 1)) * 220;
      const y = 52 - ((v - minS) / spanS) * 44;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const isUp = stats.marketDelta >= 0;

  return (
    <div className="stack-lg">
      {/* لقطة سريعة — أول حاجة تشوفها */}
      <QuickCapture
        state={state}
        onAdd={onAddQuickNote}
        onToggle={onToggleQuickNote}
        onDelete={onDeleteQuickNote}
      />

      {/* بطاقة الترحيب وحالة اليوم */}
      <div className="card hero-card">
        <div className="hero-top">
          <div className="stack-sm">
            <span className="xs muted mono">{todayKey}</span>
            <h1 className="hero-title">{greeting.title}</h1>
            <p className="xs muted">{greeting.dhikr}</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('daily')}>
            {todayLogged ? 'تعديل تقييم اليوم ✓' : 'ابدأ تقييم اليوم الآن'}
          </button>
        </div>

        <div className={`today-strip ${todayIsRest ? 'strip-rest' : todayLogged ? 'strip-ok' : 'strip-wait'}`}>
          {todayLogged && todayIsRest ? (
            <>
              <span>اليوم ده متسجل <strong>يوم راحة محايد</strong> — مؤشرك هيفضل ثابت</span>
              <span className="mono badge neutral">🌿 راحة</span>
            </>
          ) : todayLogged && todayEntry ? (
            <>
              <span>تم إغلاق جلسة اليوم بجودة <strong>{todayEntry.total}/100</strong></span>
              <span className={`mono badge ${todayEntry.marketDelta >= 0 ? 'up' : 'down'}`}>
                {todayEntry.marketDeltaPct >= 0 ? `+${todayEntry.marketDeltaPct}%` : `${todayEntry.marketDeltaPct}%`}
              </span>
            </>
          ) : (
            <>
              <span>جلسة اليوم مفتوحة ولم تُقيّم بعد — موعد الإغلاق 11:30 مساءً</span>
              <span className="xs mono muted">سجّلها قبل ما تنام</span>
            </>
          )}
        </div>
      </div>

      {/* بطاقة مؤشر البورصة التراكمي */}
      <div className="card market-hero-card">
        <div className="market-hero-main">
          <div className="stack-sm">
            <span className="xs muted mono">LIFE-IDX MARKET INDEX</span>
            <div className="market-price-row">
              <strong className="mono market-price">{formatMarketIndex(stats.marketIndex)}</strong>
              <span className="xs muted mono">PTS</span>
            </div>
            <div className="chip-row">
              <span className={`badge mono ${isUp ? 'up' : 'down'}`}>
                {isUp ? '▲' : '▼'} {isUp ? '+' : ''}{stats.marketDeltaPct}% ({isUp ? '+' : ''}{formatMarketIndex(stats.marketDelta)})
              </span>
              <span className="xs muted mono">ATH: {formatMarketIndex(stats.marketAth.value)}</span>
            </div>
          </div>

          <div className="spark-box">
            <svg viewBox="0 0 220 60" className="spark-svg">
              <polyline
                fill="none"
                stroke={isUp ? 'var(--accent)' : 'var(--danger)'}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparkPoints}
              />
            </svg>
            <button type="button" className="btn-link green" onClick={() => onNavigate('dashboard')}>
              فتح شاشة السوق والتحليلات ←
            </button>
          </div>
        </div>
      </div>

      {/* اختصارات كل الموديولات */}
      <div className="quick-grid">
        <button type="button" className="card quick-card" onClick={() => onNavigate('daily')}>
          <span className="quick-icon">📊</span>
          <strong>التقييم اليومي</strong>
          <span className="xs muted">سجّل يومك في دقيقة</span>
        </button>

        <button type="button" className="card quick-card" onClick={() => onNavigate('dashboard')}>
          <span className="quick-icon">📈</span>
          <strong>مؤشر البورصة</strong>
          <span className="xs muted">المنحنى والقطاعات الـ 10</span>
        </button>

        <button type="button" className="card quick-card" onClick={() => onNavigate('projects')}>
          <span className="quick-icon">🗂️</span>
          <strong>المشاريع</strong>
          <span className="xs muted mono">{projectsSummary.activeCount} شغّال عليهم الآن</span>
        </button>

        <button type="button" className="card quick-card" onClick={() => onNavigate('goals')}>
          <span className="quick-icon">🎯</span>
          <strong>الأهداف</strong>
          <span className="xs muted mono">{goalsSummary.total - goalsSummary.doneCount} هدف مفتوح</span>
        </button>

        <button type="button" className="card quick-card" onClick={() => onNavigate('library')}>
          <span className="quick-icon">📚</span>
          <strong>القراءة والحفظ</strong>
          <span className="xs muted mono">{librarySummary.readingCount} جاري قراءته</span>
        </button>

        <button type="button" className="card quick-card" onClick={() => onNavigate('journal')}>
          <span className="quick-icon">✍️</span>
          <strong>اليوميات</strong>
          <span className="xs muted">{(state.journal || []).length} تدوينة محفوظة</span>
        </button>
      </div>

      {/* سلاسل الإنجاز */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>سلاسل الإنجاز</h2>
          <span className="xs muted">أيام الراحة محايدة ومش بتكسر السلسلة</span>
        </div>
        <div className="streak-grid">
          <div className="streak-cell">
            <span className="flame">🔥</span>
            <span className="val mono">{streaks.qualityStreak}</span>
            <span className="label">يوم متتالي بجودة 60%+</span>
          </div>
          <div className="streak-cell">
            <span className="flame">🕌</span>
            <span className="val mono">{streaks.fajrStreak}</span>
            <span className="label">صلاة فجر في وقتها متتالية</span>
          </div>
          <div className="streak-cell">
            <span className="flame">🏆</span>
            <span className="val mono">{streaks.bestQualityStreak}</span>
            <span className="label">أطول سلسلة جودة على الإطلاق</span>
          </div>
        </div>
      </div>

      {/* التقرير الأسبوعي التلقائي */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>تقرير الأسبوع</h2>
          {weeklyReport.trend !== null && (
            <span className={`badge mono ${weeklyReport.trend >= 0 ? 'up' : 'down'}`}>
              {weeklyReport.trend >= 0 ? `+${weeklyReport.trend}` : weeklyReport.trend} عن الأسبوع اللي فات
            </span>
          )}
        </div>
        {weeklyReport.daysLogged > 0 ? (
          <div className="report-grid">
            <div className="report-cell">
              <span className="xs muted">متوسط الجودة</span>
              <span className="val mono">{weeklyReport.avg}%</span>
            </div>
            <div className="report-cell">
              <span className="xs muted">أيام مسجّلة / راحة</span>
              <span className="val mono">{weeklyReport.daysLogged} / {weeklyReport.restDaysThisWeek}</span>
            </div>
            <div className="report-cell">
              <span className="xs muted">أقوى قطاع</span>
              <span className="val" style={{ color: weeklyReport.best?.color }}>
                {weeklyReport.best ? weeklyReport.best.name : '—'}
              </span>
            </div>
          </div>
        ) : (
          <p className="xs muted">لسه مفيش تقييمات كفاية الأسبوع ده عشان نطلّع تقرير.</p>
        )}
      </div>

      {/* تتبع الحفظ والقراءات */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>تتبع الحفظ والقراءات</h2>
          <span className="xs muted gold">مبني من إجاباتك اليومية مباشرة</span>
        </div>
        <div className="report-grid">
          <div className="report-cell">
            <span className="xs muted">إجمالي صفحات القرآن</span>
            <span className="val mono gold">{hifz.totalPages}</span>
          </div>
          <div className="report-cell">
            <span className="xs muted">نسبة إتمام الورد</span>
            <span className="val mono gold">{hifz.wirdCompletionPct}%</span>
          </div>
          <div className="report-cell">
            <span className="xs muted">سلسلة الورد الحالية</span>
            <span className="val mono gold">{hifz.currentWirdStreak}</span>
          </div>
        </div>
      </div>

      {/* كروت التركيز الذكية */}
      <div className="two-col">
        <div className="card stack-sm">
          <div className="card-head" style={{ marginBottom: 4 }}>
            <h2>أولوية التحسين الآن</h2>
            {weakSector && <span className="badge down mono">{weakSector.avg}%</span>}
          </div>
          {weakSector ? (
            <>
              <p className="xs">
                أضعف قطاع حالياً هو <strong style={{ color: weakSector.color }}>{weakSector.name}</strong>.
              </p>
              {weakTasks[0] && (
                <div className="prompt-box" style={{ fontSize: '0.85rem' }}>
                  المهمة المقترحة: {weakTasks[0].text}
                </div>
              )}
              <div>
                <button type="button" className="btn btn-ghost" onClick={() => onNavigate('sector', weakSector.id)}>
                  افتح خطة القطاع
                </button>
              </div>
            </>
          ) : (
            <p className="xs muted">سجّل أول تقييم يومي ليحدّد لك النظام أضعف قطاع يحتاج تركيزك.</p>
          )}
        </div>

        <div className="card stack-sm">
          <div className="card-head" style={{ marginBottom: 4 }}>
            <h2>أقرب هدف مستحق</h2>
            {goalsSummary.nearest && (
              <span className="badge mono neutral">{goalsSummary.nearest.progress}%</span>
            )}
          </div>
          {goalsSummary.nearest ? (
            <>
              <p className="xs">
                <strong>{goalsSummary.nearest.title}</strong>
                {goalsSummary.nearest.targetDate && (
                  <span className="xs muted"> — موعده {goalsSummary.nearest.targetDate}</span>
                )}
              </p>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${goalsSummary.nearest.progress}%`, background: 'var(--gold)' }}
                />
              </div>
              <div>
                <button type="button" className="btn btn-ghost" onClick={() => onNavigate('goals')}>
                  افتح الأهداف
                </button>
              </div>
            </>
          ) : (
            <p className="xs muted">لسه مفيش أهداف مسجّلة — ضيف أول هدف طويل المدى.</p>
          )}
        </div>
      </div>
    </div>
  );
}
