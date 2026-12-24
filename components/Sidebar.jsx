'use client';

import { useState } from 'react';
import { SECTORS } from '../lib/constants';
import { formatMarketIndex } from '../lib/engine';

export default function Sidebar({
  open,
  onClose,
  view,
  activeSectorId,
  onNavigate,
  stats,
  state,
  questionsCount,
  user,
  syncStatus,
  onOpenAuth,
  theme,
  onToggleTheme,
}) {
  const [sectorsOpen, setSectorsOpen] = useState(true);
  const enabled = state?.enabledModules || {};

  const navItems = [
    { id: 'home', label: 'الرئيسية', badge: '' },
    { id: 'daily', label: 'التقييم اليومي', badge: `${questionsCount}` },
    { id: 'dashboard', label: 'مؤشر البورصة', badge: formatMarketIndex(stats.marketIndex) },
    enabled.projects !== false && {
      id: 'projects',
      label: 'المشاريع',
      badge: `${(state?.projects || []).filter((p) => p.status === 'active').length}`,
    },
    enabled.goals !== false && { id: 'goals', label: 'الأهداف', badge: `${(state?.goals || []).length}` },
    enabled.library !== false && { id: 'library', label: 'القراءة والحفظ', badge: '' },
    { id: 'journal', label: 'اليوميات', badge: '' },
    { id: 'settings', label: 'الإعدادات والأسئلة', badge: '' },
  ].filter(Boolean);

  const handleGo = (nextView, secId = null) => {
    onNavigate(nextView, secId);
    onClose();
  };

  return (
    <>
      {open && <div className="drawer-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-head">
          <div className="brand">
            <span className="dot" />
            <strong>LIFE-IDX</strong>
            <span className="mono xs muted">v5.0</span>
          </div>
          <button type="button" className="btn-link muted mobile-only" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="side-tools-row">
          <button type="button" className="sync-card" style={{ flex: 1 }} onClick={onOpenAuth}>
            <span className="xs">☁ {user ? syncStatus : 'السحابة'}</span>
          </button>
          <button
            type="button"
            className="theme-btn"
            onClick={onToggleTheme}
            title="تبديل الوضع المضيء / الداكن"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>

        <nav className="side-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`side-link ${view === item.id ? 'active' : ''}`}
              onClick={() => handleGo(item.id)}
            >
              <span>{item.label}</span>
              {item.badge && <span className="side-badge mono">{item.badge}</span>}
            </button>
          ))}

          <div className="side-group">
            <button
              type="button"
              className="side-group-head"
              onClick={() => setSectorsOpen((o) => !o)}
            >
              <span>القطاعات الـ 10</span>
              <span className="mono xs">{sectorsOpen ? '▾' : '◂'}</span>
            </button>

            {sectorsOpen && (
              <div className="side-sublist">
                {SECTORS.map((sec) => {
                  const secStat = stats.sectorAverages.find((s) => s.id === sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      className={`side-sublink ${view === 'sector' && activeSectorId === sec.id ? 'active' : ''}`}
                      onClick={() => handleGo('sector', sec.id)}
                    >
                      <span className="sec-dot-wrap">
                        <span className="sec-dot" style={{ background: sec.color }} />
                        <span>{sec.name}</span>
                      </span>
                      <span className="mono xs muted">{secStat?.avg ?? 0}%</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </aside>
    </>
  );
}
