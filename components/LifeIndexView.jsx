'use client';

import { useMemo, useState } from 'react';
import { SECTORS } from '../lib/constants';
import {
  BASE_MARKET_INDEX,
  computeDashboardStats,
  exportSummaryCardPNG,
  formatMarketIndex,
} from '../lib/engine';

export default function LifeIndexView({ state, onGoDaily, onSelectSector, onOpenEmergencyPlan }) {
  const stats = useMemo(() => computeDashboardStats(state), [state]);
  const [selectedView, setSelectedView] = useState('market');

  const chartSeries = stats.dailySeries.slice(-30);
  const chartW = 720;
  const chartH = 230;
  const padX = 56;
  const padY = 20;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const chartData = useMemo(() => {
    if (selectedView === 'market') {
      const base =
        chartSeries.length === 1
          ? [{ label: 'البداية', val: BASE_MARKET_INDEX }, { label: chartSeries[0].date.slice(5), val: chartSeries[0].marketIndex }]
          : chartSeries.map((d) => ({ label: d.date.slice(5), val: d.marketIndex }));

      if (base.length === 0) return { points: [], ticks: [900, 1000, 1100], color: '#3dae8a' };

      const vals = base.map((b) => b.val);
      const rawMin = Math.min(...vals);
      const rawMax = Math.max(...vals);
      const pad = Math.max(20, (rawMax - rawMin) * 0.15);
      const minY = Math.max(0, rawMin - pad);
      const maxY = rawMax + pad;
      const span = maxY - minY || 1;

      const ticks = [0, 1, 2, 3, 4].map((i) => Number((minY + (span * i) / 4).toFixed(0)));
      const points = base.map((item, idx) => ({
        x: base.length === 1 ? chartW / 2 : padX + (idx / (base.length - 1)) * innerW,
        y: padY + innerH - ((item.val - minY) / span) * innerH,
        val: item.val,
        label: item.label,
      }));
      const color = base[base.length - 1].val >= base[0].val ? '#3dae8a' : '#c1583d';
      return { points, ticks, minY, span, color };
    }

    const secColor = SECTORS.find((s) => s.id === selectedView)?.color || '#3dae8a';
    const pts = chartSeries
      .map((item, idx) => {
        const val = item.sectorScores[selectedView];
        if (typeof val !== 'number') return null;
        return {
          x: chartSeries.length === 1 ? chartW / 2 : padX + (idx / (chartSeries.length - 1)) * innerW,
          y: padY + innerH - (val / 100) * innerH,
          val,
          label: item.date.slice(5),
        };
      })
      .filter(Boolean);

    return { points: pts, ticks: [0, 25, 50, 75, 100], minY: 0, span: 100, color: secColor };
  }, [chartSeries, selectedView]);

  const weekMap = useMemo(() => {
    const map = {};
    for (const w of stats.weeklySeries) map[w.week] = w;
    return map;
  }, [stats.weeklySeries]);

  const isUp = stats.marketDelta >= 0;

  return (
    <div className="stack-lg">
      {stats.circuitBreaker.active && (
        <div className="card circuit-banner stack-sm">
          <div className="card-head" style={{ marginBottom: 0 }}>
            <strong className="red">⚡ تفعيل قاطع الدائرة (CIRCUIT BREAKER)</strong>
            <span className="badge down">{stats.circuitBreaker.reasons.join(' • ')}</span>
          </div>
          {stats.circuitBreaker.planText ? (
            <div className="emergency-plan">
              <span className="xs muted">خطة الطوارئ المحفوظة:</span>
              <p className="plan-text">{stats.circuitBreaker.planText}</p>
            </div>
          ) : (
            <button type="button" className="btn btn-danger" onClick={onOpenEmergencyPlan}>
              اكتب خطة الطوارئ الآن (من الإعدادات)
            </button>
          )}
        </div>
      )}

      {/* بطاقات المؤشر التراكمي */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <span className="muted xs">مؤشر الحياة (LIFE-IDX)</span>
          <div className="kpi-row">
            <strong className="mono kpi-val">{formatMarketIndex(stats.marketIndex)}</strong>
            <span className={`badge mono ${isUp ? 'up' : 'down'}`}>
              {isUp ? `+${stats.marketDeltaPct}%` : `${stats.marketDeltaPct}%`}
            </span>
          </div>
          <span className="xs muted mono">
            {isUp ? `+${formatMarketIndex(stats.marketDelta)}` : formatMarketIndex(stats.marketDelta)} نقطة
          </span>
        </div>

        <div className="card kpi-card">
          <span className="muted xs">أعلى قمة تاريخية (ATH)</span>
          <strong className="mono kpi-val green">{formatMarketIndex(stats.marketAth.value)}</strong>
          <span className="xs muted mono">{stats.marketAth.label}</span>
        </div>

        <div className="card kpi-card">
          <span className="muted xs">أقصى هبوط (Max DD)</span>
          <strong className="mono kpi-val red">-{stats.marketMaxDrawdown}%</strong>
          <span className="xs muted">التصحيح الحالي: -{stats.marketCurrentDrawdown}%</span>
        </div>

        <div className="card kpi-card">
          <span className="muted xs">متوسط جودة الجلسات</span>
          <strong className="mono kpi-val">{stats.avg}%</strong>
          <span className="xs muted">{stats.daysCount} جلسة • {stats.weeksCount}/52 أسبوع</span>
        </div>
      </div>

      {/* المنحنى البياني (البورصة أو القطاعات) */}
      <div className="card">
        <div className="card-head">
          <h2>
            {selectedView === 'market' ? 'منحنى المؤشر التراكمي (البورصة)' : 'منحنى القطاع (0–100%)'}
          </h2>
          <div className="chip-row">
            <button
              type="button"
              className={`chip ${selectedView === 'market' ? 'active' : ''}`}
              onClick={() => setSelectedView('market')}
            >
              مؤشر البورصة
            </button>
            {SECTORS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip ${selectedView === s.id ? 'active' : ''}`}
                onClick={() => setSelectedView(s.id)}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {chartData.points.length === 0 ? (
          <div className="empty-box">لا توجد جلسات مسجّلة بعد — المؤشر واقف عند 1,000.00 نقطة في انتظار أول تقييم.</div>
        ) : (
          <div className="chart-wrap">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="chart-svg">
              {chartData.ticks.map((lvl, idx) => {
                const y = padY + innerH - ((lvl - chartData.minY) / chartData.span) * innerH;
                return (
                  <g key={idx}>
                    <line x1={padX} y1={y} x2={chartW - 14} y2={y} className="chart-grid" strokeDasharray="3 3" />
                    <text x={4} y={y + 4} className="mono chart-axis" fontSize="10">
                      {formatMarketIndex(lvl)}
                    </text>
                  </g>
                );
              })}
              {chartData.points.length > 1 && (
                <polyline
                  fill="none"
                  stroke={chartData.color}
                  strokeWidth="2.5"
                  points={chartData.points.map((p) => `${p.x},${p.y}`).join(' ')}
                />
              )}
              {chartData.points.map((p, idx) => (
                <circle key={idx} cx={p.x} cy={p.y} r="4" fill={chartData.color}>
                  <title>{`${p.label}: ${formatMarketIndex(p.val)}`}</title>
                </circle>
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* رادار الدومينو وتصدير البطاقة */}
      <div className="card stack-sm">
        <div className="card-head" style={{ marginBottom: 4 }}>
          <h2>رادار الأنماط — محرك الدومينو</h2>
          <div className="chip-row">
            <button type="button" className="btn btn-primary" onClick={onGoDaily}>
              قيّم يومك الآن
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={stats.daysCount === 0}
              onClick={() => exportSummaryCardPNG(stats, state)}
            >
              بطاقة ملخص (.png)
            </button>
          </div>
        </div>

        {stats.strongest && stats.weakest && (
          <div className="diag-inline xs">
            <span>
              أقوى قطاع: <strong style={{ color: stats.strongest.color }}>{stats.strongest.name} ({stats.strongest.avg}%)</strong>
            </span>
            <span>
              أضعف قطاع: <strong className="red">{stats.weakest.name} ({stats.weakest.avg}%)</strong>
            </span>
          </div>
        )}

        {stats.daysCount < 4 ? (
          <p className="xs muted">
            سجّل {4 - stats.daysCount} أيام إضافية ليكشف محرك الدومينو الارتباطات بين قطاعاتك.
          </p>
        ) : stats.dominoInsights.length === 0 ? (
          <p className="xs muted">لم يُرصد ارتباط شديد (أكبر من 65%) بين قطاعين حتى الآن.</p>
        ) : (
          <div className="stack-sm">
            {stats.dominoInsights.map((ins, i) => (
              <div key={i} className="domino-item xs">
                <span className="badge up mono">{ins.pct}% ارتباط</span>
                <span>
                  أداء <strong>{ins.a.name}</strong> مرتبط مباشرة مع <strong>{ins.b.name}</strong>.
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* بطاقات القطاعات العشرة */}
      <div className="card stack-md">
        <div className="card-head" style={{ marginBottom: 0 }}>
          <h2>القطاعات الـ 10 (اضغط لفتح خطة القطاع)</h2>
        </div>
        <div className="sectors-overview-grid">
          {stats.sectorAverages.map((s) => {
            const radius = 19;
            const circumference = 2 * Math.PI * radius;
            const offset = circumference - (Math.min(100, Math.max(0, s.avg)) / 100) * circumference;
            return (
              <button
                key={s.id}
                type="button"
                className="sector-mini-card ring-card"
                onClick={() => onSelectSector(s.id)}
              >
                <svg viewBox="0 0 48 48" className="ring-svg">
                  <circle cx="24" cy="24" r={radius} className="ring-track" />
                  <circle
                    cx="24"
                    cy="24"
                    r={radius}
                    className="ring-fill"
                    transform="rotate(-90 24 24)"
                    style={{ stroke: s.color, strokeDasharray: circumference, strokeDashoffset: offset }}
                  />
                  <text x="24" y="27" textAnchor="middle" className="ring-text mono" style={{ fill: s.color }}>
                    {Math.round(s.avg)}
                  </text>
                </svg>
                <span className="ring-label xs">{s.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* خريطة الـ 52 أسبوعاً */}
      <div className="card">
        <div className="card-head">
          <h2>خريطة الـ 52 أسبوعاً</h2>
        </div>
        <div className="heatmap-grid">
          {Array.from({ length: 52 }, (_, i) => i + 1).map((wk) => {
            const item = weekMap[wk];
            const val = item?.total ?? null;
            let cls = 'heat-empty';
            if (val !== null) {
              if (val >= 80) cls = 'heat-4';
              else if (val >= 65) cls = 'heat-3';
              else if (val >= 50) cls = 'heat-2';
              else cls = 'heat-1';
            }
            return (
              <div
                key={wk}
                className={`heat-cell ${cls}`}
                title={
                  val !== null
                    ? `الأسبوع #${wk}: جودة ${val}% | إغلاق المؤشر ${formatMarketIndex(item.closeIndex)}`
                    : `الأسبوع #${wk}: غير مسجل`
                }
              >
                <span className="mono">{wk}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
