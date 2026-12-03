import { SECTORS, DAILY_QUESTIONS, ARBAEEN_PROMPTS, ARBAEEN_PHASES } from './constants';

export const BASE_MARKET_INDEX = 1000;
const NEUTRAL_SCORE = 60;

export function formatMarketIndex(val) {
  const n = Number(val) || 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: n >= 100000 ? 0 : 2,
    maximumFractionDigits: n >= 100000 ? 0 : 2,
  }).format(n);
}

export function calcMarketDeltaRate(dailyScore) {
  const s = Math.min(100, Math.max(0, Number(dailyScore) || 0));
  if (s >= NEUTRAL_SCORE) {
    return ((s - NEUTRAL_SCORE) / (100 - NEUTRAL_SCORE)) * 0.06;
  }
  return ((s - NEUTRAL_SCORE) / NEUTRAL_SCORE) * 0.07;
}

export function getAllQuestions(customQuestions = []) {
  const custom = Array.isArray(customQuestions) ? customQuestions : [];
  return [...DAILY_QUESTIONS, ...custom];
}

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getWeekNumber(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return 1;
  const start = new Date(d.getFullYear(), 0, 1);
  const diffDays = Math.floor((d - start) / 86400000);
  return Math.min(52, Math.max(1, Math.floor(diffDays / 7) + 1));
}

// جميع الحقول تبدأ فارغة أو صفرية — لا نقاط مجانية قبل الإدخال الفعلي
export function getDefaultAnswers(customQuestions = []) {
  const ans = {};
  for (const q of getAllQuestions(customQuestions)) {
    if (q.type === 'count' || q.type === 'number' || q.type === 'bonus') {
      ans[q.id] = 0;
    } else {
      ans[q.id] = null;
    }
  }
  return ans;
}

export function scoreQuestion(q, val, allAnswers = {}) {
  if (q.skipWhen && allAnswers[q.skipWhen.id] === q.skipWhen.value) return null;

  if (q.type === 'bool') return val === true ? 100 : 0;
  if (q.type === 'tri') {
    if (val === 'na') return null;
    return val === 'yes' ? 100 : 0;
  }
  if (q.type === 'rating') {
    if (val === null || val === undefined || val === '') return 0;
    const n = Math.min(5, Math.max(1, Number(val) || 1));
    return Math.round((n / 5) * 100);
  }
  if (q.type === 'count' || q.type === 'number') {
    if (val === null || val === undefined || val === '') return 0;
    const n = Math.max(0, Number(val) || 0);
    const target = Math.max(0.1, Number(q.target) || 1);
    return Math.min(100, Math.round((n / target) * 100));
  }
  if (q.type === 'sleep') {
    if (val === null || val === undefined || val === '') return 0;
    const h = Math.max(0, Number(val) || 0);
    if (h === 0) return 0;
    if (h >= 7 && h <= 8) return 100;
    if (h < 7) return Math.max(0, Math.round(100 - (7 - h) * 25));
    return Math.max(0, Math.round(100 - (h - 8) * 20));
  }
  if (q.type === 'inverse') {
    if (val === null || val === undefined || val === '') return 0;
    const h = Math.max(0, Number(val) || 0);
    const goodMax = Number(q.goodMax) || 1;
    const badMax = Math.max(goodMax + 1, Number(q.badMax) || 4);
    if (h <= goodMax) return 100;
    if (h >= badMax) return 0;
    return Math.round(((badMax - h) / (badMax - goodMax)) * 100);
  }
  return null;
}

export function computeDailyResult(answers = {}, weights = {}, customQuestions = []) {
  const allQuestions = getAllQuestions(customQuestions);
  const sectorScores = {};
  let totalWeight = 0;
  let weightedSum = 0;

  for (const sec of SECTORS) {
    const qs = allQuestions.filter((q) => q.sectorId === sec.id);
    const vals = [];
    let bonusPts = 0;

    for (const q of qs) {
      // حماية الأيام القديمة المحفوظة قبل إضافة الأسئلة الجديدة أو المخصصة
      if (!(q.id in answers)) continue;

      if (q.type === 'bonus') {
        const n = Math.max(0, Number(answers[q.id]) || 0);
        bonusPts += Math.min(15, n * 5);
        continue;
      }
      if (q.type === 'bool_bonus') {
        if (answers[q.id] === true) bonusPts += 15;
        continue;
      }

      const sc = scoreQuestion(q, answers[q.id], answers);
      if (sc !== null) vals.push(sc);
    }

    if (vals.length === 0) {
      sectorScores[sec.id] = null;
      continue;
    }

    const base = vals.reduce((a, b) => a + b, 0) / vals.length;
    const finalSec = Math.min(100, Math.round(base + bonusPts));
    sectorScores[sec.id] = finalSec;

    const w = Number(weights[sec.id] ?? sec.defaultWeight);
    totalWeight += w;
    weightedSum += finalSec * w;
  }

  const total = totalWeight > 0 ? Number((weightedSum / totalWeight).toFixed(1)) : 0;
  const rate = calcMarketDeltaRate(total);
  return {
    total,
    sectorScores,
    expectedPct: Number((rate * 100).toFixed(2)),
  };
}

function pearsonCorrelation(xs, ys) {
  const n = xs.length;
  if (n < 4) return null;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  if (denX === 0 || denY === 0) return null;
  return num / Math.sqrt(denX * denY);
}

export function computeDominoInsights(items) {
  if (items.length < 4) return [];
  const pairs = [];

  for (let i = 0; i < SECTORS.length; i++) {
    for (let j = i + 1; j < SECTORS.length; j++) {
      const a = SECTORS[i];
      const b = SECTORS[j];
      const xs = [];
      const ys = [];
      for (const it of items) {
        const va = it.sectorScores[a.id];
        const vb = it.sectorScores[b.id];
        if (typeof va === 'number' && typeof vb === 'number') {
          xs.push(va);
          ys.push(vb);
        }
      }
      const r = pearsonCorrelation(xs, ys);
      if (r !== null && r >= 0.65) {
        pairs.push({ a, b, r: Number(r.toFixed(2)), pct: Math.round(r * 100) });
      }
    }
  }
  return pairs.sort((p1, p2) => p2.r - p1.r).slice(0, 3);
}

export function computeDashboardStats(state) {
  const weights = state.weights || {};
  const customQuestions = state.customQuestions || [];

  let runningIndex = BASE_MARKET_INDEX;
  const entries = Object.entries(state.dailyLogs || {})
    .sort(([d1], [d2]) => d1.localeCompare(d2))
    .map(([date, log]) => {
      const res = computeDailyResult(log.answers, weights, customQuestions);
      const rate = calcMarketDeltaRate(res.total);
      const prevIndex = runningIndex;
      runningIndex = Math.max(10, Number((prevIndex * (1 + rate)).toFixed(2)));
      return {
        date,
        week: getWeekNumber(date),
        note: log.note || '',
        total: res.total,
        sectorScores: res.sectorScores,
        marketIndex: runningIndex,
        marketDelta: Number((runningIndex - prevIndex).toFixed(2)),
        marketDeltaPct: Number((rate * 100).toFixed(2)),
      };
    });

  const weekBuckets = {};
  for (const day of entries) {
    if (!weekBuckets[day.week]) weekBuckets[day.week] = [];
    weekBuckets[day.week].push(day);
  }

  const weeklySeries = Object.entries(weekBuckets)
    .map(([wk, days]) => {
      const total = Number((days.reduce((a, d) => a + d.total, 0) / days.length).toFixed(1));
      const closeIndex = days[days.length - 1].marketIndex;
      const sectorScores = {};
      for (const s of SECTORS) {
        const valid = days.map((d) => d.sectorScores[s.id]).filter((v) => typeof v === 'number');
        sectorScores[s.id] = valid.length ? Number((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1)) : 0;
      }
      return {
        week: Number(wk),
        daysCount: days.length,
        lastDate: days[days.length - 1].date,
        total,
        closeIndex,
        sectorScores,
      };
    })
    .sort((a, b) => a.week - b.week);

  if (entries.length === 0) {
    return {
      daysCount: 0,
      weeksCount: 0,
      current: 0,
      delta: 0,
      avg: 0,
      marketIndex: BASE_MARKET_INDEX,
      marketDelta: 0,
      marketDeltaPct: 0,
      marketAth: { value: BASE_MARKET_INDEX, label: 'البداية' },
      marketMaxDrawdown: 0,
      marketCurrentDrawdown: 0,
      circuitBreaker: { active: false, reasons: [], planText: state.arbaeen?.['37']?.answer || '' },
      sectorAverages: SECTORS.map((s) => ({ ...s, avg: 0 })),
      strongest: null,
      weakest: null,
      dominoInsights: [],
      dailySeries: [],
      weeklySeries: [],
    };
  }

  const last = entries[entries.length - 1];
  const prev = entries.length > 1 ? entries[entries.length - 2] : last;
  const current = last.total;
  const delta = Number((current - prev.total).toFixed(1));
  const avg = Number((entries.reduce((a, d) => a + d.total, 0) / entries.length).toFixed(1));

  let marketAth = { value: BASE_MARKET_INDEX, label: 'البداية' };
  let runningPeak = BASE_MARKET_INDEX;
  let marketMaxDrawdown = 0;

  for (const d of entries) {
    if (d.marketIndex >= marketAth.value) marketAth = { value: d.marketIndex, label: d.date };
    if (d.marketIndex > runningPeak) runningPeak = d.marketIndex;
    if (runningPeak > 0) {
      const dd = ((runningPeak - d.marketIndex) / runningPeak) * 100;
      if (dd > marketMaxDrawdown) marketMaxDrawdown = dd;
    }
  }

  const marketCurrentDrawdown =
    marketAth.value > 0
      ? Number((((marketAth.value - last.marketIndex) / marketAth.value) * 100).toFixed(1))
      : 0;

  let consecutiveDrops = 0;
  for (let i = entries.length - 1; i >= 0; i--) {
    if (entries[i].marketDelta < 0) consecutiveDrops++;
    else break;
  }

  const reasons = [];
  if (consecutiveDrops >= 3) reasons.push(`هبوط متتالي لـ ${consecutiveDrops} جلسات`);
  if (marketCurrentDrawdown >= 12) reasons.push(`تصحيح ${marketCurrentDrawdown}% عن القمة`);

  const sectorAverages = SECTORS.map((s) => {
    const valid = entries.map((d) => d.sectorScores[s.id]).filter((v) => typeof v === 'number');
    const sAvg = valid.length ? Number((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1)) : 0;
    return { ...s, avg: sAvg };
  });

  const ranked = [...sectorAverages].sort((a, b) => b.avg - a.avg);

  return {
    daysCount: entries.length,
    weeksCount: weeklySeries.length,
    current,
    delta,
    avg,
    marketIndex: last.marketIndex,
    marketDelta: last.marketDelta,
    marketDeltaPct: last.marketDeltaPct,
    marketAth,
    marketMaxDrawdown: Number(marketMaxDrawdown.toFixed(1)),
    marketCurrentDrawdown,
    circuitBreaker: {
      active: reasons.length > 0,
      reasons,
      planText: state.arbaeen?.['37']?.answer?.trim() || '',
    },
    sectorAverages,
    strongest: ranked[0],
    weakest: ranked[ranked.length - 1],
    dominoInsights: computeDominoInsights(entries),
    dailySeries: entries,
    weeklySeries,
  };
}

export function computeSectorHistory(state, sectorId) {
  const weights = state.weights || {};
  const customQuestions = state.customQuestions || [];
  return Object.entries(state.dailyLogs || {})
    .sort(([d1], [d2]) => d1.localeCompare(d2))
    .slice(-30)
    .map(([date, log]) => {
      const res = computeDailyResult(log.answers, weights, customQuestions);
      return { date, score: res.sectorScores[sectorId] };
    })
    .filter((item) => typeof item.score === 'number');
}

export function computeArbaeenStreak(arbaeenMap = {}) {
  let maxStreak = 0;
  let currentStreak = 0;
  for (let d = 1; d <= 40; d++) {
    if (arbaeenMap[String(d)]?.done) {
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }
  return maxStreak;
}

export function generateArbaeenMarkdown(arbaeenMap = {}) {
  const lines = [
    '# وثيقة الأربعين — جرد ومراجعة ذاتية',
    `> تاريخ التصدير: ${getTodayKey()}`,
    '',
  ];
  for (const phase of ARBAEEN_PHASES) {
    lines.push(`## المرحلة ${phase.id}: ${phase.title}`, '');
    for (let day = phase.range[0]; day <= phase.range[1]; day++) {
      const entry = arbaeenMap[String(day)];
      lines.push(`### اليوم ${day} (${entry?.done ? 'مكتمل' : 'غير مكتمل'})`);
      lines.push(`**السؤال:** ${ARBAEEN_PROMPTS[day - 1]}`, '');
      lines.push(entry?.answer?.trim() ? entry.answer.trim() : '_لم تُكتب إجابة بعد._', '', '---', '');
    }
  }
  return lines.join('\n');
}

export function exportSummaryCardPNG(stats, state) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#030303';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = '#0b0f13';
  ctx.strokeStyle = '#1e2630';
  ctx.lineWidth = 2;
  ctx.fillRect(44, 44, 992, 1262);
  ctx.strokeRect(44, 44, 992, 1262);

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(96, 110, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f3f4f6';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(`LIFE-IDX // ${state.year}`, 122, 122);

  const arbaeenDone = Object.values(state.arbaeen || {}).filter((d) => d?.done).length;
  ctx.fillStyle = '#8b95a5';
  ctx.font = '22px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`SESSIONS ${stats.daysCount} | ARBAEEN ${arbaeenDone}/40`, 994, 120);
  ctx.textAlign = 'left';

  const kpis = [
    { label: 'INDEX', value: formatMarketIndex(stats.marketIndex), color: '#f3f4f6' },
    { label: 'ATH', value: formatMarketIndex(stats.marketAth.value), color: '#22c55e' },
    { label: 'AVG QUAL', value: `${stats.avg}%`, color: '#3b82f6' },
    { label: 'MAX DD', value: `-${stats.marketMaxDrawdown}%`, color: '#ef4444' },
  ];

  kpis.forEach((k, idx) => {
    const x = 80 + idx * 236;
    ctx.fillStyle = '#11161c';
    ctx.fillRect(x, 166, 216, 124);
    ctx.strokeStyle = '#1e2630';
    ctx.strokeRect(x, 166, 216, 124);
    ctx.fillStyle = '#8b95a5';
    ctx.font = '600 18px monospace';
    ctx.fillText(k.label, x + 18, 202);
    ctx.fillStyle = k.color;
    ctx.font = 'bold 32px monospace';
    ctx.fillText(k.value, x + 18, 260);
  });

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f3f4f6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('متوسط القطاعات الـ 10', 994, 354);

  stats.sectorAverages.forEach((s, idx) => {
    const y = 406 + idx * 78;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '600 22px sans-serif';
    ctx.fillText(s.name, 994, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = s.color;
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${s.avg}%`, 80, y);
    ctx.fillStyle = '#11161c';
    ctx.fillRect(156, y - 16, 560, 18);
    ctx.fillStyle = s.color;
    ctx.fillRect(156, y - 16, Math.round((s.avg / 100) * 560), 18);
  });

  ctx.fillStyle = '#4b5563';
  ctx.font = '18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`GENERATED BY LIFE-IDX • ${getTodayKey()}`, 540, 1272);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = `life-idx-${getTodayKey()}.png`;
  a.click();
}
