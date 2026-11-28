// ==UserScript==
// @name         Classic YouTube Studio Analytics
// @namespace    classic-studio-analytics
// @version      2.7.0
// @description  Brings back the classic YouTube Studio Analytics pages for your channel and each video.
// @match        https://studio.youtube.com/*
// @run-at       document-idle
// @grant        none
// @homepageURL  https://github.com/bootitup-1/classic-studio-analytics
// @updateURL    https://raw.githubusercontent.com/bootitup-1/classic-studio-analytics/main/classic-studio-analytics.user.js
// @downloadURL  https://raw.githubusercontent.com/bootitup-1/classic-studio-analytics/main/classic-studio-analytics.user.js
// @license      MIT
// ==/UserScript==

/*
 * Classic YouTube Studio Analytics  v2.7
 * Replaces the new "Channel insights" page (studio.youtube.com/.../analytics/hub_overview)
 * with a classic-style Analytics page: Overview / Content / Audience / Revenue tabs,
 * metric tabs over one chart, Realtime card, Latest content, Top content table.
 * All numbers come from the same data service YouTube's own Advanced mode uses,
 * requested with your existing Studio sign-in. Nothing is sent anywhere else.
 */
(function () {
  'use strict';
  if (window.__oraV2) return;
  window.__oraV2 = true;

  // Pages the add-on draws on. Research is left as YouTube's own page (it has its own back arrow).
  const ROUTE_RE = /^\/(channel|video)\/([^/]+)\/analytics\/hub_(overview|content|audience|revenue|reach|engagement)\/?$/;
  const ON_PAGE = () => ROUTE_RE.test(location.pathname);
  const routeTab = () => (location.pathname.match(ROUTE_RE) || [])[3] || 'overview';
  function goTab(tab) {
    const e = entity();
    const url = '/' + e.kind + '/' + e.id + '/analytics/hub_' + tab;
    if (location.pathname === url) return;
    history.pushState({}, '', url);
    window.dispatchEvent(new PopStateEvent('popstate', { state: {} })); // Studio's own router picks this up
  }
  function entity() {
    const m = location.pathname.match(/^\/(channel|video)\/([^/]+)/) || [];
    return m[1] === 'video' ? { kind: 'video', dim: 'VIDEO', id: m[2] } : { kind: 'channel', dim: 'USER', id: m[2] };
  }
  const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  /* ================================================================ styles */
  const CSS = `
  html.ora-on [data-ora-hide2] { display: none !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] { display: block; margin-top: 24px; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] > .ytcpSectionListRendererHeader { display: none !important; }
  /* ---- YouTube's newer cards, restyled to match the classic cards ---- */
  html.ora-on ytcp-section-list-renderer[data-ora-list] { max-width: 1280px; font-family: Roboto, Arial, sans-serif; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] .ytcpAdaptiveCardGridViewModelHost { gap: 24px !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] ytcp-item-section-renderer > .ytcpItemSectionRendererContents > yt-section-header-view-model .ytShelfHeaderLayoutHost { padding: 24px 0 12px !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] ytcp-item-section-renderer > .ytcpItemSectionRendererContents > yt-section-header-view-model h2,
  html.ora-on ytcp-section-list-renderer[data-ora-list] ytcp-item-section-renderer > .ytcpItemSectionRendererContents > yt-section-header-view-model h2 span { font: 700 20px/28px "YouTube Sans", Roboto, Arial, sans-serif !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] .ytSectionHeaderViewModelTrailingActionsContainer a,
  html.ora-on ytcp-section-list-renderer[data-ora-list] .ytSectionHeaderViewModelTrailingActionsContainer button { background: transparent !important; border: none !important; box-shadow: none !important;
    color: #065fd4 !important; font: 500 14px/20px Roboto, Arial, sans-serif !important; text-transform: uppercase; padding: 8px 12px !important; border-radius: 2px !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] .ytSectionHeaderViewModelTrailingActionsContainer a *, html.ora-on ytcp-section-list-renderer[data-ora-list] .ytSectionHeaderViewModelTrailingActionsContainer button * { color: inherit !important; font: inherit !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] .ytSectionHeaderViewModelTrailingActionsContainer a:hover { background: rgba(6,95,212,.08) !important; }
  html[dark].ora-on ytcp-section-list-renderer[data-ora-list] .ytSectionHeaderViewModelTrailingActionsContainer a { color: #3ea6ff !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytCardViewModelCardViewModelInner { border: 1px solid rgba(128,128,128,.3) !important; border-radius: 8px !important;
    background: #fff !important; box-shadow: none !important; overflow: hidden; }
  html[dark].ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytCardViewModelCardViewModelInner { background: #282828 !important; border-color: rgba(255,255,255,.1) !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytShelfHeaderLayoutHost { padding: 16px 20px 4px !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model h2.ytShelfHeaderLayoutTitle, html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model h2.ytShelfHeaderLayoutTitle span { font: 700 18px/24px "YouTube Sans", Roboto, Arial, sans-serif !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytShelfHeaderLayoutSublabel, html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytShelfHeaderLayoutSublabel span { font-size: 12px !important; line-height: 16px !important; color: #606060 !important; }
  html[dark].ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytShelfHeaderLayoutSublabel span { color: #aaa !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytListItemViewModelContainer { padding-left: 20px !important; padding-right: 20px !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model yt-list-item-view-model span[role=text] { font-size: 13px !important; line-height: 18px !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytcpSimpleMetricValue, html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model .ytcpSimpleMetricValue span { font: 700 28px/36px "YouTube Sans", Roboto, Arial, sans-serif !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] yt-card-view-model ytcp-simple-metric-view-model { padding-left: 4px; }
  /* YouTube's purple accent -> the classic blue used in our charts */
  html.ora-on ytcp-section-list-renderer[data-ora-list] path.line-series[stroke="#575bfe"], html.ora-on ytcp-section-list-renderer[data-ora-list] path.line-series[stroke="#575BFE"] { stroke: #2196f3 !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] path.bar[stroke="#575bfe"], html.ora-on ytcp-section-list-renderer[data-ora-list] path.bar[stroke="#575BFE"] { stroke: #2196f3 !important; fill: #2196f3 !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] .ytcpHorizontalBarViewModelSegment[style*="87, 91, 254"] { background-color: #2196f3 !important; }
  html.ora-on ytcp-section-list-renderer[data-ora-list] [style*="color: rgb(87, 91, 254)"] { color: #2196f3 !important; }

  .ora-funnel { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 12px; text-align: center; }
  .ora-funnel .step { background: rgba(33,150,243,.08); border-radius: 6px; padding: 12px 6px; }
  .ora-funnel .big { font: 700 20px/28px "YouTube Sans", Roboto, Arial, sans-serif; }
  .ora-funnel .lab { font-size: 12px; color: #606060; margin-top: 2px; } html[dark] .ora-funnel .lab { color: #aaa; }
  .ora-app { font-family: Roboto, Arial, sans-serif; color: #0d0d0d; padding: 0 0 48px; max-width: 1280px; }
  html[dark] .ora-app { color: #f1f1f1; }
  .ora-app * { box-sizing: border-box; }
  .ora-head { display: flex; align-items: center; justify-content: space-between; padding: 24px 0 0; }
  .ora-title { font: 700 24px/32px "YouTube Sans", Roboto, Arial, sans-serif; margin: 0; }
  .ora-head-actions { display: flex; align-items: center; gap: 12px; }
  .ora-btn { font: 500 14px/20px Roboto, Arial, sans-serif; color: #065fd4; background: none; border: none; cursor: pointer;
    text-transform: uppercase; padding: 8px 12px; border-radius: 2px; }
  .ora-btn:hover { background: rgba(6,95,212,.08); }
  html[dark] .ora-btn { color: #3ea6ff; }
  .ora-tabsrow { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 1px solid rgba(128,128,128,.3); margin-top: 8px; }
  .ora-tabs { display: flex; }
  .ora-tab { font: 500 15px/20px Roboto, Arial, sans-serif; text-transform: uppercase; letter-spacing: .3px; color: #606060;
    padding: 14px 24px 11px; cursor: pointer; border-bottom: 3px solid transparent; background: none; border-top: 0; border-left: 0; border-right: 0; }
  html[dark] .ora-tab { color: #aaa; }
  .ora-tab:hover { color: inherit; }
  .ora-tab.on { color: #065fd4; border-bottom-color: #065fd4; }
  html[dark] .ora-tab.on { color: #3ea6ff; border-bottom-color: #3ea6ff; }
  .ora-range { display: flex; flex-direction: column; align-items: flex-end; padding-bottom: 6px; }
  .ora-range-dates { font-size: 12px; color: #606060; }
  .ora-wide { display: flex; flex-direction: column; gap: 24px; margin-top: 24px; }
  .ora-grid2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; }
  @media (max-width: 1000px) { .ora-grid2 { grid-template-columns: minmax(0, 1fr); } }
  .ora-custom { display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 13px; }
  .ora-custom input[type=date] { font: 400 13px Roboto, Arial, sans-serif; padding: 4px 6px; border: 1px solid rgba(128,128,128,.4); border-radius: 4px; background: transparent; color: inherit; }
  .ora-custom .ora-btn { padding: 4px 10px; }
  .ora-custom-msg { color: #cc0000; font-size: 12px; }
  html[dark] .ora-range-dates { color: #aaa; }
  .ora-range select { font: 500 15px Roboto, Arial, sans-serif; border: none; background: transparent; color: inherit; cursor: pointer; padding: 2px 0; text-align: right; }
  html[dark] .ora-range select option { background: #282828; }
  .ora-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 24px; margin-top: 24px; align-items: start; }
  .ora-col { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
  @media (max-width: 1000px) { .ora-grid { grid-template-columns: minmax(0, 1fr); } }
  .ora-card { border: 1px solid rgba(128,128,128,.3); border-radius: 8px; background: #fff; overflow: hidden; min-width: 0; }
  html[dark] .ora-card { background: #282828; border-color: rgba(255,255,255,.1); }
  .ora-card-pad { padding: 16px 20px 20px; }
  .ora-card-title { font: 700 18px/24px "YouTube Sans", Roboto, Arial, sans-serif; margin: 0; }
  .ora-card-sub { font-size: 12px; color: #606060; margin-top: 2px; }
  html[dark] .ora-card-sub { color: #aaa; }
  .ora-headline { font: 500 24px/32px "YouTube Sans", Roboto, Arial, sans-serif; text-align: center; padding: 28px 16px 24px; }
  .ora-mtabs { display: flex; border-top: 1px solid rgba(128,128,128,.25); }
  .ora-mtab { flex: 1 1 0; min-width: 0; padding: 14px 12px 16px; text-align: center; cursor: pointer; background: rgba(128,128,128,.07);
    border-right: 1px solid rgba(128,128,128,.25); border-top: 3px solid transparent; overflow-wrap: anywhere; }
  .ora-mtab:last-child { border-right: none; }
  .ora-mtab:hover { background: rgba(128,128,128,.13); }
  .ora-mtab.on { background: transparent; border-top-color: #065fd4; cursor: default; }
  html[dark] .ora-mtab.on { border-top-color: #3ea6ff; }
  .ora-mtab-label { font-size: 13px; line-height: 18px; color: #606060; }
  html[dark] .ora-mtab-label { color: #aaa; }
  .ora-mtabs .ora-mtab:nth-last-child(5):first-child ~ .ora-mtab .ora-mtab-value, .ora-mtabs .ora-mtab:nth-last-child(5):first-child .ora-mtab-value { font-size: 24px; }
  .ora-mtab-value { font: 700 28px/36px "YouTube Sans", Roboto, Arial, sans-serif; margin-top: 4px; }
  .ora-mtab-delta { font-size: 12px; line-height: 16px; margin-top: 4px; min-height: 16px; color: #606060; }
  .ora-up { color: #2ba640 !important; } .ora-down { color: #cc0000 !important; }
  html[dark] .ora-down { color: #ff4e45 !important; }
  .ora-chartbox { position: relative; padding: 16px 16px 8px; min-height: 316px; }
  .ora-loading, .ora-empty { padding: 40px 0; text-align: center; color: #909090; font-size: 14px; }
  .ora-chartbox .ora-loading { padding: 130px 0; }
  .ora-svg { display: block; overflow: visible; max-width: 100%; }
  .ora-grid-line { stroke: rgba(128,128,128,.22); stroke-width: 1; }
  .ora-axis { fill: currentColor; opacity: .6; font: 400 11px Roboto, Arial, sans-serif; }
  .ora-line { fill: none; stroke: #2196f3; stroke-width: 2; stroke-linejoin: round; }
  .ora-area { fill: rgba(33,150,243,.08); }
  .ora-cursor { stroke: rgba(128,128,128,.6); stroke-width: 1; }
  .ora-dot { fill: #2196f3; stroke: #fff; stroke-width: 2; }
  .ora-bar { fill: #2196f3; } .ora-bar.hot { fill: #0b6bcb; }
  .ora-tip { display: none; position: absolute; pointer-events: none; z-index: 5; padding: 10px 14px; border-radius: 4px; white-space: nowrap;
    background: #fff; color: #0d0d0d; font-size: 13px; line-height: 18px; box-shadow: 0 4px 16px rgba(0,0,0,.18), 0 0 0 1px rgba(0,0,0,.06); }
  html[dark] .ora-tip { background: #3a3a3a; color: #fff; }
  .ora-tip-date { color: #606060; font-size: 12px; margin-bottom: 4px; }
  html[dark] .ora-tip-date { color: #bbb; }
  .ora-tip-row { display: flex; justify-content: space-between; gap: 24px; } .ora-tip-row b { font-weight: 500; }
  .ora-more { display: block; margin: 4px 0 0 auto; }
  .ora-rt-live { font-size: 12px; color: #606060; display: flex; align-items: center; gap: 6px; margin-top: 2px; }
  html[dark] .ora-rt-live { color: #aaa; }
  .ora-rt-live::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #2ba640; animation: ora-pulse 2s ease-in-out infinite; }
  @keyframes ora-pulse { 50% { opacity: .3; } }
  .ora-rt-block { padding: 14px 20px; border-top: 1px solid rgba(128,128,128,.25); }
  .ora-rt-big { font: 700 28px/36px "YouTube Sans", Roboto, Arial, sans-serif; }
  .ora-rt-label { font-size: 13px; color: #606060; } html[dark] .ora-rt-label { color: #aaa; }
  .ora-rt-chart { position: relative; margin-top: 8px; }
  .ora-list { list-style: none; margin: 8px 0 0; padding: 0; }
  .ora-list li { display: flex; align-items: center; gap: 12px; padding: 6px 0; font-size: 13px; }
  .ora-list .t { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ora-list .n { flex: 0 0 auto; color: #606060; } html[dark] .ora-list .n { color: #aaa; }
  .ora-thumb { flex: 0 0 auto; width: 64px; height: 36px; border-radius: 4px; object-fit: cover; background: rgba(128,128,128,.2); }
  .ora-latest-thumb { width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 6px; background: rgba(128,128,128,.2); display: block; margin-top: 12px; }
  .ora-latest-title { font-size: 14px; line-height: 20px; font-weight: 500; margin: 10px 0 2px; }
  .ora-kv { display: flex; justify-content: space-between; font-size: 13px; padding: 6px 0; border-top: 1px solid rgba(128,128,128,.15); }
  .ora-kv:first-of-type { border-top: none; }
  .ora-kv span:last-child { font-weight: 500; }
  .ora-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
  .ora-table th { text-align: right; font-weight: 400; color: #606060; padding: 8px 6px; border-bottom: 1px solid rgba(128,128,128,.25); }
  html[dark] .ora-table th { color: #aaa; }
  .ora-table th:first-child, .ora-table th:nth-child(2) { text-align: left; }
  .ora-table td { padding: 8px 6px; border-bottom: 1px solid rgba(128,128,128,.12); text-align: right; vertical-align: middle; }
  .ora-table td.rk { text-align: left; width: 28px; color: #606060; }
  .ora-table td.ct { text-align: left; }
  .ora-ct { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .ora-ct span { overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .ora-bars .row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; padding: 6px 0; font-size: 13px; }
  .ora-bars .track { grid-column: 1 / -1; height: 6px; border-radius: 3px; background: rgba(128,128,128,.15); overflow: hidden; }
  .ora-bars .fill { height: 100%; background: #2196f3; border-radius: 3px; }
  .ora-split { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
  .ora-split .big { font: 700 24px/32px "YouTube Sans", Roboto, Arial, sans-serif; }
  .ora-note { font-size: 12px; color: #909090; margin-top: 8px; }
  `;

  function injectCSS() {
    if (document.getElementById('ora-style2')) return;
    const s = document.createElement('style');
    s.id = 'ora-style2';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ================================================================ helpers */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    kids.flat(Infinity).forEach((c) => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }
  const loading = (t) => h('div', { class: 'ora-loading', text: t || 'Loading…' });
  const nf = (v, d) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  function short(v) {
    const a = Math.abs(v);
    if (a >= 1e9) return (v / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
    if (a >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (a >= 1e4) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    if (a >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return nf(v, a < 10 && a % 1 ? 1 : 0);
  }
  const money = (v) => '$' + nf(v, 2);
  const moneyShort = (v) => (Math.abs(v) >= 1000 ? '$' + short(v) : '$' + nf(v, 2));
  function dur(sec) {
    sec = Math.round(sec);
    const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
    return (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0');
  }
  const dateId = (d) => d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  const fromId = (n) => new Date(Date.UTC(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100));
  const addDays = (id, n) => dateId(new Date(fromId(id).getTime() + n * 86400000));
  const fmtDate = (id, opts) => fromId(id).toLocaleDateString('en-US', Object.assign({ month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }, opts || {}));
  function todayPT() {
    const pt = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
    return dateId(new Date(Date.UTC(pt.getFullYear(), pt.getMonth(), pt.getDate())));
  }
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ora.' + k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ora.' + k, v); } catch (e) { /* ignore */ } },
  };

  /* ================================================================ date ranges */
  const RANGES = [
    ['7', 'Last 7 days'], ['28', 'Last 28 days'], ['90', 'Last 90 days'], ['365', 'Last 365 days'], ['life', 'Lifetime'],
    ['y0', null], ['y1', null], ['m0', null], ['m1', null], ['custom', null],
  ];
  const isoOf = (id) => String(id).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3');
  const idOf = (iso) => Number(String(iso).replace(/-/g, ''));
  function customDates() {
    const sx = (typeof state !== 'undefined' && state.kind === 'video') ? '.video' : '';
    const last = addDays(todayPT(), -1);
    let a = Number(store.get('custom.start' + sx, 0)), b = Number(store.get('custom.end' + sx, 0));
    if (!a || !b || a > b) { b = last; a = addDays(last, -27); }
    return { a, b };
  }
  function rangeFor(key) {
    const end = todayPT(); // exclusive, like Studio (today isn't complete yet)
    const t = fromId(end);
    const y = t.getUTCFullYear(), m = t.getUTCMonth();
    if (/^\d+$/.test(key)) { const n = +key; return { key, start: addDays(end, -n), end, days: n, label: 'Last ' + n + ' days', phrase: 'in the last ' + n + ' days' }; }
    if (key === 'life') return { key, start: 20050101, end, days: null, label: 'Lifetime', phrase: 'since you started' };
    if (key === 'custom') {
      const { a, b } = customDates();
      const en = addDays(b, 1), n = Math.round((fromId(en) - fromId(a)) / 864e5);
      return { key, start: a, end: en, days: n, label: 'Custom', phrase: 'from ' + fmtDate(a, { year: Math.floor(a / 10000) !== Math.floor(b / 10000) ? 'numeric' : undefined }) + ' to ' + fmtDate(b) };
    }
    if (key === 'pub') {
      const st = videoMeta && videoMeta.pubId ? videoMeta.pubId : 20050101;
      return { key, start: st, end: Math.max(addDays(todayPT(), 1), addDays(st, 1)), days: null, label: 'Since published', phrase: 'since it was published' };
    }
    if (key === 'y0' || key === 'y1') {
      const yy = key === 'y0' ? y : y - 1;
      const st = yy * 10000 + 101, en = key === 'y0' ? end : (yy + 1) * 10000 + 101;
      return { key, start: st, end: en, days: Math.round((fromId(en) - fromId(st)) / 864e5), label: String(yy), phrase: 'in ' + yy };
    }
    if (key === 'm0' || key === 'm1') {
      const d0 = new Date(Date.UTC(y, m - (key === 'm1' ? 1 : 0), 1));
      const st = dateId(d0), en = key === 'm0' ? end : dateId(new Date(Date.UTC(y, m, 1)));
      const name = d0.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
      return { key, start: st, end: Math.max(en, addDays(st, 1)), days: Math.max(1, Math.round((fromId(en) - fromId(st)) / 864e5)), label: name, phrase: 'in ' + name };
    }
    return rangeFor('28');
  }
  let videoMeta = null; // { id, title, thumb, thumbBig, published, pubId }
  function loadVideoMeta(id) {
    const T = Q(['VIDEO'], ['EXTERNAL_VIEWS'], { start: 20050101, end: addDays(todayPT(), 1) });
    const C = Q(['CREATOR_CONTENT_TYPE'], ['EXTERNAL_VIEWS'], { start: 20050101, end: addDays(todayPT(), 1) });
    const nodes = [{ key: 'T', value: T }, { key: 'C', value: C }, { key: 'V', value: { getCreatorVideos: { mask: { videoId: true, title: true, thumbnailDetails: { all: true }, timePublishedSeconds: true, lengthSeconds: true } } } }];
    const connectors = [{ extractorParams: { resultKey: 'T', resultTableExtractorParams: { dimension: { type: 'VIDEO' } } }, fillerParams: { targetKey: 'V', idFillerParams: {} } }];
    return join(nodes, connectors).then((r) => {
      const v = ((r.V && (r.V.getCreatorVideos || r.V).videos) || []).find((x) => x.videoId === id) || {};
      const th = (v.thumbnailDetails && v.thumbnailDetails.thumbnails) || [];
      const pub = Number(v.timePublishedSeconds || 0);
      let pubId = null;
      if (pub) { const d = new Date(new Date(pub * 1000).toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })); pubId = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
      const ct = table(r.C);
      const short = !!(ct && ct.dims[0] && ct.dims[0].indexOf('SHORTS') >= 0);
      return { id, short, title: v.title || '', thumb: (th[1] || th[0] || {}).url || '', thumbBig: (th[th.length - 1] || {}).url || '', published: pub, pubId };
    });
  }
  const prevRange = (r) => (r.days ? { start: addDays(r.start, -r.days), end: r.start } : null);

  /* ================================================================ data (Studio's own analytics service) */
  const PAGE = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : (typeof window.wrappedJSObject !== 'undefined' ? window.wrappedJSObject : window);
  const pageFetch = (typeof content !== 'undefined' && content && content.fetch) ? content.fetch.bind(content) : fetch.bind(window);
  function cfg(k) { try { return PAGE.ytcfg && PAGE.ytcfg.get(k); } catch (e) { return undefined; } }
  function cookie(n) { const m = document.cookie.match(new RegExp('(?:^|; )' + n.replace(/[$]/g, '\\$') + '=([^;]*)')); return m ? m[1] : null; }
  async function authHeader() {
    const sap = cookie('SAPISID') || cookie('__Secure-3PAPISID');
    if (!sap) return null;
    const ts = Math.floor(Date.now() / 1000);
    const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(ts + ' ' + sap + ' ' + location.origin));
    return 'SAPISIDHASH ' + ts + '_' + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  const channelId = () => entity().id;
  function Q(dims, mets, range, extra) {
    return { query: Object.assign({
      dimensions: dims.map((t) => ({ type: t })),
      metrics: mets.map((t) => (typeof t === 'string' ? { type: t } : t)),
      restricts: [{ dimension: { type: entity().dim }, inValues: [entity().id] }],
      orders: dims[0] === 'DAY' || dims[0] === 'MONTH' || dims[0] === 'HOUR' ? [{ dimension: { type: dims[0] }, direction: 'ANALYTICS_ORDER_DIRECTION_ASC' }] : [],
      timeRange: { dateIdRange: { inclusiveStart: range.start, exclusiveEnd: range.end } },
      currency: 'USD', returnDataInNewFormat: true, limitedToBatchedData: false,
    }, extra || {}) };
  }
  const cache = new Map();
  function join(nodes, connectors) {
    const key = JSON.stringify([nodes, connectors || []]);
    if (cache.has(key)) return cache.get(key);
    const p = (async () => {
      let ctx;
      try { ctx = JSON.parse(JSON.stringify(cfg('INNERTUBE_CONTEXT'))); } catch (e) { ctx = null; }
      if (!ctx || !ctx.client) ctx = { client: { clientName: cfg('INNERTUBE_CLIENT_NAME') || 62, clientVersion: cfg('INNERTUBE_CLIENT_VERSION'), hl: 'en', gl: 'US' } };
      const del = cfg('DELEGATED_SESSION_ID');
      if (del) { ctx.user = ctx.user || {}; ctx.user.onBehalfOfUser = del; }
      const headers = { 'Content-Type': 'application/json', 'X-Origin': location.origin, 'X-Goog-AuthUser': String(cfg('SESSION_INDEX') || 0) };
      const auth = await authHeader();
      if (auth) headers.Authorization = auth;
      const res = await pageFetch(location.origin + '/youtubei/v1/yta_web/join?alt=json&key=' + encodeURIComponent(cfg('INNERTUBE_API_KEY') || ''),
        { method: 'POST', credentials: 'include', headers, body: JSON.stringify({ context: ctx, nodes, connectors: connectors || [] }) });
      if (!res.ok) throw new Error('YouTube returned HTTP ' + res.status);
      const json = await res.json();
      const out = {};
      (json.results || []).forEach((r) => { out[r.key] = r.value; });
      return out;
    })();
    cache.set(key, p);
    p.catch(() => cache.delete(key));
    setTimeout(() => cache.delete(key), 10 * 60 * 1000);
    return p;
  }
  const colVals = (c) => { if (!c) return []; const k = Object.keys(c).find((x) => x !== 'metric' && x !== 'columnAnomalies' && x !== 'dimension'); return k && c[k] && c[k].values ? c[k].values : []; };
  function table(v) {
    const t = v && v.resultTable;
    if (!t) return null;
    const dims = (t.dimensionColumns || []).map(colVals);
    const mets = {}, over90 = new Set();
    (t.anomalyContext || []).forEach((a) => { const v = a.value || {}; if (/UNIQUES_PERIOD_LONGER_THAN_90_DAYS/.test(v.type || '')) (v.columns || []).forEach((c) => over90.add(c.type)); });
    (t.metricColumns || []).forEach((c) => {
      if (!c.metric || c.metric.asPercentagesOfTotal) return;
      const vals = colVals(c).map(Number);
      // Unique-viewer counts aren't available for periods over 90 days; YouTube flags those columns with an anomaly.
      if (over90.has(c.metric.type)) (c.undefinedValueIndices || []).forEach((i) => { vals[i] = NaN; });
      mets[c.metric.type] = vals;
    });
    return { dims, mets, rows: dims.length ? dims[0].length : (Object.values(mets)[0] || []).length };
  }

  /* ================================================================ metric definitions */
  const M = {
    views: { title: 'Views', mets: ['EXTERNAL_VIEWS'], calc: (v) => v.EXTERNAL_VIEWS, big: short, full: (x) => nf(x) },
    eng: { title: 'Engaged views', mets: ['ENGAGED_VIEWS'], calc: (v) => v.ENGAGED_VIEWS, big: short, full: (x) => nf(x) },
    watch: { title: 'Watch time (hours)', mets: ['EXTERNAL_WATCH_TIME'], calc: (v) => v.EXTERNAL_WATCH_TIME / 3.6e6, big: short, full: (x) => nf(x, 1) },
    subs: { title: 'Subscribers', mets: ['SUBSCRIBERS_NET_CHANGE'], calc: (v) => v.SUBSCRIBERS_NET_CHANGE, big: (x) => (x > 0 ? '+' : '') + short(x), full: (x) => (x > 0 ? '+' : '') + nf(x) },
    rev: { title: 'Estimated revenue', mets: ['TOTAL_ESTIMATED_EARNINGS'], calc: (v) => v.TOTAL_ESTIMATED_EARNINGS / 1000, big: moneyShort, full: money, money: true },
    impr: { title: 'Impressions', mets: ['VIDEO_THUMBNAIL_IMPRESSIONS'], calc: (v) => v.VIDEO_THUMBNAIL_IMPRESSIONS, big: short, full: (x) => nf(x) },
    ctr: { title: 'Impressions click-through rate', mets: ['VIDEO_THUMBNAIL_IMPRESSIONS_VTR'], calc: (v) => v.VIDEO_THUMBNAIL_IMPRESSIONS_VTR, big: (x) => nf(x, 1) + '%', full: (x) => nf(x, 2) + '%', ratio: true },
    avd: { title: 'Average view duration', mets: ['AVERAGE_WATCH_TIME'], calc: (v) => v.AVERAGE_WATCH_TIME / 1000, big: dur, full: dur, ratio: true },
    uniq: { title: 'Unique viewers', mets: ['ESTIMATED_UNIQUE_VIEWERS'], calc: (v) => v.ESTIMATED_UNIQUE_VIEWERS, big: short, full: (x) => nf(x), ratio: true },
    ret: { title: 'Returning viewers', mets: ['RETURNING_VIEWERS'], calc: (v) => v.RETURNING_VIEWERS, big: short, full: (x) => nf(x), ratio: true },
    // YouTube's own RPM figure (the same number Studio shows), not recomputed from total views.
    rpm: { title: 'RPM', mets: ['EPM'], calc: (v) => v.EPM / 1000, big: money, full: money, money: true, ratio: true },
  };
  const valsAt = (tb, i) => { const o = {}; for (const k in tb.mets) { const x = tb.mets[k][i]; o[k] = Number.isNaN(x) ? NaN : (x || 0); } return o; };

  /* ================================================================ charts */
  function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 2, 2.5, 4, 5, 8, 10]) if (m * p >= v) return m * p; return 10 * p; }
  function hover(host, svg, onMove, onLeave) {
    if (host.__oraMove) { host.removeEventListener('mousemove', host.__oraMove); host.removeEventListener('mouseleave', host.__oraLeave); }
    host.__oraMove = onMove; host.__oraLeave = onLeave;
    host.addEventListener('mousemove', onMove); host.addEventListener('mouseleave', onLeave);
  }
  // Position of the chart graphic inside its box. Firefox has no offsetLeft/offsetTop on <svg>, so measure with rects.
  function svgOffset(host, svg) {
    const hr = host.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    return { x: sr.left - hr.left - (host.clientLeft || 0), y: sr.top - hr.top - (host.clientTop || 0) };
  }
  function innerWidth(host) { const cs = getComputedStyle(host); return host.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0); }
  function lineChart(host, dates, values, title, fmt, axisFmt) {
    host.textContent = '';
    if (!values.length) { host.append(h('div', { class: 'ora-empty', text: 'No data for this period.' })); return; }
    const W = Math.max(innerWidth(host) || 600, 280), H = 300, pad = { l: 8, r: 56, t: 12, b: 34 };
    const minV = Math.min(0, ...values), lo = minV < 0 ? -niceMax(-minV) : 0, hi = niceMax(Math.max(...values, 0));
    const X = (i) => pad.l + (values.length < 2 ? (W - pad.l - pad.r) / 2 : (i / (values.length - 1)) * (W - pad.l - pad.r));
    const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo || 1)) * (H - pad.t - pad.b);
    const svg = s('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, class: 'ora-svg' });
    for (let k = 0; k <= 4; k++) {
      const v = lo + ((hi - lo) * k) / 4;
      svg.append(s('line', { x1: pad.l, x2: W - pad.r, y1: Y(v), y2: Y(v), class: 'ora-grid-line' }));
      const t = s('text', { x: W - pad.r + 8, y: Y(v) + 4, class: 'ora-axis' }); t.textContent = (axisFmt || short)(v); svg.append(t);
    }
    // Evenly spaced date labels: every day if they fit, otherwise every Nth day counting back from the last one.
    const fit = Math.max(2, Math.floor((W - pad.l - pad.r) / 100));
    const step = Math.max(1, Math.ceil((dates.length - 1) / (fit - 1)));
    const idx = [];
    for (let i = dates.length - 1; i >= 0; i -= step) idx.unshift(i);
    if (idx[0] !== 0 && X(idx[0]) - X(0) >= 90) idx.unshift(0);
    idx.forEach((i, k) => {
      const anchor = idx.length === 1 ? 'middle' : i === 0 ? 'start' : i === dates.length - 1 ? 'end' : 'middle';
      const t = s('text', { x: X(i), y: H - 10, class: 'ora-axis', 'text-anchor': anchor });
      t.textContent = fmtDate(dates[i], dates.length > 400 ? { day: undefined } : {}); svg.append(t);
    });
    const d = values.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
    const base = Y(Math.max(lo, 0));
    svg.append(s('path', { d: d + ' L ' + X(values.length - 1).toFixed(1) + ' ' + base + ' L ' + X(0).toFixed(1) + ' ' + base + ' Z', class: 'ora-area' }));
    svg.append(s('path', { d, class: 'ora-line' }));
    const cur = s('line', { y1: pad.t, y2: H - pad.b, class: 'ora-cursor', visibility: 'hidden' });
    const dot = s('circle', { r: 4, class: 'ora-dot', visibility: 'hidden' });
    svg.append(cur, dot, s('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent', 'pointer-events': 'all' }));
    const tip = h('div', { class: 'ora-tip' });
    host.append(svg, tip);
    hover(host, svg, (ev) => {
      const r = svg.getBoundingClientRect();
      if (ev.clientY < r.top || ev.clientY > r.bottom || ev.clientX < r.left || ev.clientX > r.right) return;
      const i = Math.max(0, Math.min(values.length - 1, Math.round(((ev.clientX - r.left - pad.l) / (W - pad.l - pad.r)) * (values.length - 1))));
      cur.setAttribute('x1', X(i)); cur.setAttribute('x2', X(i)); cur.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', X(i)); dot.setAttribute('cy', Y(values[i])); dot.setAttribute('visibility', 'visible');
      tip.textContent = '';
      tip.append(h('div', { class: 'ora-tip-date', text: fmtDate(dates[i], { weekday: 'short' }) }), h('div', { class: 'ora-tip-row' }, h('span', { text: title }), h('b', { text: fmt(values[i]) })));
      tip.style.display = 'block';
      const tw = tip.offsetWidth || 180;
      const left = X(i) + 16 + tw > W ? X(i) - 16 - tw : X(i) + 16;
      const o = svgOffset(host, svg);
      tip.style.left = Math.max(0, left) + o.x + 'px';
      tip.style.top = Math.max(0, Math.min(Y(values[i]) - 24, H - 70)) + o.y + 'px';
    }, () => { cur.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); tip.style.display = 'none'; });
    host.__oraRedraw = () => lineChart(host, dates, values, title, fmt, axisFmt);
    watchResize(host);
  }
  function barChart(host, labels, values, title) {
    host.textContent = '';
    const W = Math.max(innerWidth(host) || 280, 200), H = 90;
    const hi = Math.max(...values, 1), n = values.length, gap = 1.5, bw = Math.max(1, (W - gap * (n - 1)) / n);
    const svg = s('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, class: 'ora-svg' });
    const bars = values.map((v, i) => { const bh = Math.max(1, (v / hi) * (H - 4)); const b = s('rect', { x: i * (bw + gap), y: H - bh, width: bw, height: bh, class: 'ora-bar' }); svg.append(b); return b; });
    svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent', 'pointer-events': 'all' }));
    const tip = h('div', { class: 'ora-tip' });
    host.append(svg, tip);
    let last = -1;
    hover(host, svg, (ev) => {
      const r = svg.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top - 4 || ev.clientY > r.bottom + 4) return;
      const i = Math.max(0, Math.min(n - 1, Math.floor((ev.clientX - r.left) / (bw + gap))));
      if (last >= 0 && bars[last]) bars[last].setAttribute('class', 'ora-bar');
      bars[i].setAttribute('class', 'ora-bar hot'); last = i;
      tip.textContent = '';
      tip.append(h('div', { class: 'ora-tip-date', text: labels[i] }), h('div', { class: 'ora-tip-row' }, h('span', { text: title }), h('b', { text: nf(values[i]) })));
      tip.style.display = 'block';
      const tw = tip.offsetWidth || 150, x = i * (bw + gap);
      const o = svgOffset(host, svg);
      tip.style.left = Math.max(0, Math.min(W - tw, x - tw / 2)) + o.x + 'px';
      tip.style.top = o.y - 56 + 'px';
    }, () => { if (last >= 0 && bars[last]) bars[last].setAttribute('class', 'ora-bar'); tip.style.display = 'none'; });
    host.__oraRedraw = () => barChart(host, labels, values, title);
    watchResize(host);
  }
  function watchResize(host) {
    if (host.__oraRO || typeof ResizeObserver === 'undefined') return;
    let w = host.clientWidth;
    host.__oraRO = new ResizeObserver(() => { if (Math.abs(host.clientWidth - w) > 8 && host.__oraRedraw && host.isConnected) { w = host.clientWidth; host.__oraRedraw(); } });
    host.__oraRO.observe(host);
  }

  /* ================================================================ metric card (headline + metric tabs + chart) */
  function metricCard(keys, range, headlineFn, cardId) {
    const card = h('div', { class: 'ora-card' });
    const headline = h('div', { class: 'ora-headline', text: ' ' });
    const tabs = h('div', { class: 'ora-mtabs' });
    const chart = h('div', { class: 'ora-chartbox' }, loading());
    card.append(headline, tabs, chart);
    let active = metricMem[cardId] || keys[0];
    if (keys.indexOf(active) < 0) active = keys[0];
    const mets = Array.from(new Set(keys.flatMap((k) => M[k].mets)));
    const pr = prevRange(range);
    const nodes = [
      { key: 'daily', value: Q(['DAY'], mets, range) },
      { key: 'cur', value: Q([], mets.map((t) => ({ type: t, includeTotal: true })), range) },
    ];
    if (pr) nodes.push({ key: 'prev', value: Q([], mets.map((t) => ({ type: t, includeTotal: true })), pr) });
    const tabEls = {};
    keys.forEach((k) => {
      const t = h('div', { class: 'ora-mtab', 'data-k': k, onclick: (e) => { e.stopPropagation(); select(k); } },
        h('div', { class: 'ora-mtab-label', text: M[k].title }), h('div', { class: 'ora-mtab-value', text: '—' }), h('div', { class: 'ora-mtab-delta' }));
      tabEls[k] = t; tabs.append(t);
    });
    let data = null;
    function select(k) {
      active = k; metricMem[cardId] = k;
      keys.forEach((x) => tabEls[x].classList.toggle('on', x === k));
      if (!data) return;
      const tb = data.daily;
      if (!tb || !tb.rows) { chart.textContent = ''; chart.append(h('div', { class: 'ora-empty', text: 'No data for this period.' })); return; }
      const vals = []; for (let i = 0; i < tb.rows; i++) vals.push(M[k].calc(valsAt(tb, i)));
      let dates = tb.dims[0];
      // Revenue for the most recent day(s) isn't final yet and comes back as 0; don't draw it as a drop.
      let n = vals.length;
      if (M[k].money && vals.some((x) => x > 0)) while (n > 1 && vals[n - 1] === 0) n--;
      for (let i = 0; i < n; i++) if (!Number.isFinite(vals[i])) vals[i] = 0;
      lineChart(chart, dates.slice(0, n), vals.slice(0, n), M[k].title, M[k].full, M[k].money ? (v) => '$' + short(v) : M[k] === M.avd ? dur : undefined);
    }
    select(active);
    join(nodes).then((r) => {
      data = { daily: table(r.daily), cur: table(r.cur), prev: table(r.prev) };
      const cv = data.cur ? valsAt(data.cur, 0) : {}, pv = data.prev ? valsAt(data.prev, 0) : null;
      keys.forEach((k) => {
        const c = M[k].calc(cv), el = tabEls[k];
        if (!Number.isFinite(c)) {
          el.children[1].textContent = '—';
          el.title = M[k].title + ': YouTube only reports this for periods of 90 days or less';
          el.children[2].className = 'ora-mtab-delta'; el.children[2].textContent = 'Pick 90 days or less';
          return;
        }
        el.children[1].textContent = M[k].big(c);
        el.title = M[k].title + ': ' + M[k].full(c);
        const dEl = el.children[2];
        if (pv && range.days) {
          const p = M[k].calc(pv);
          if (Number.isFinite(p) && p > 0 || (k === 'subs' && p !== 0)) {
            const pct = ((c - p) / Math.abs(p)) * 100, n = Math.abs(pct);
            const dir = pct >= 0 ? 'up' : 'down';
            dEl.className = 'ora-mtab-delta ora-' + dir;
            dEl.textContent = (dir === 'up' ? '↑ ' : '↓ ') + (n >= 100 ? nf(n) : nf(n, 1).replace(/\.0$/, '')) + '% vs previous ' + range.days + ' days';
            dEl.title = 'Previous ' + range.days + ' days: ' + M[k].full(p);
          } else { dEl.textContent = 'No data for previous ' + range.days + ' days'; }
        }
      });
      headline.textContent = headlineFn(M[keys[0]].calc(cv), cv);
      select(active);
    }).catch((e) => { chart.textContent = ''; chart.append(h('div', { class: 'ora-empty', text: 'Couldn’t load from YouTube (' + e.message + '). Reload to try again.' })); });
    return card;
  }

  /* ================================================================ video table data */
  function videoTable(range, orderMetric) {
    const T = Q(['VIDEO'], ['EXTERNAL_VIEWS', 'ENGAGED_VIEWS', 'AVERAGE_WATCH_TIME', 'VIDEO_THUMBNAIL_IMPRESSIONS', 'VIDEO_THUMBNAIL_IMPRESSIONS_VTR', 'TOTAL_ESTIMATED_EARNINGS', 'EXTERNAL_WATCH_TIME'], range,
      { orders: [{ metric: { type: orderMetric || 'EXTERNAL_VIEWS' }, direction: 'ANALYTICS_ORDER_DIRECTION_DESC' }], limit: { pageSize: 50, pageOffset: 0 } });
    const nodes = [
      { key: 'T', value: T },
      { key: 'V', value: { getCreatorVideos: { mask: { videoId: true, title: true, thumbnailDetails: { all: true }, timePublishedSeconds: true, lengthSeconds: true, privacy: true } } } },
    ];
    const connectors = [{ extractorParams: { resultKey: 'T', resultTableExtractorParams: { dimension: { type: 'VIDEO' } } }, fillerParams: { targetKey: 'V', idFillerParams: {} } }];
    return join(nodes, connectors).then((r) => {
      const tb = table(r.T);
      const vids = ((r.V && (r.V.getCreatorVideos || r.V).videos) || []);
      const byId = {}; vids.forEach((v) => { byId[v.videoId] = v; });
      const rows = [];
      if (tb) for (let i = 0; i < tb.rows; i++) {
        const id = tb.dims[0][i], v = byId[id] || {};
        const th = (v.thumbnailDetails && v.thumbnailDetails.thumbnails) || [];
        rows.push({ id, title: v.title || id, thumb: (th[1] || th[0] || {}).url || ('https://i.ytimg.com/vi/' + id + '/mqdefault.jpg'),
          thumbBig: (th[th.length - 1] || th[1] || th[0] || {}).url || ('https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'),
          published: Number(v.timePublishedSeconds || 0), length: Number(v.lengthSeconds || 0),
          views: tb.mets.EXTERNAL_VIEWS[i] || 0, eng: (tb.mets.ENGAGED_VIEWS || [])[i] || 0, avd: (tb.mets.AVERAGE_WATCH_TIME[i] || 0) / 1000, impr: tb.mets.VIDEO_THUMBNAIL_IMPRESSIONS[i] || 0,
          ctr: tb.mets.VIDEO_THUMBNAIL_IMPRESSIONS_VTR[i] || 0, rev: (tb.mets.TOTAL_ESTIMATED_EARNINGS[i] || 0) / 1000, watch: (tb.mets.EXTERNAL_WATCH_TIME[i] || 0) / 3.6e6 });
      }
      return rows;
    });
  }
  const studioVideo = (id) => '/video/' + id + '/analytics/tab-overview/period-default';

  function topContentCard(range, opts) {
    opts = opts || {};
    const body = h('div', {}, loading());
    const card = h('div', { class: 'ora-card ora-card-pad' }, h('h3', { class: 'ora-card-title', text: opts.title || 'Your top content in this period' }), body);
    videoTable(range, opts.order).then((rows) => {
      body.textContent = '';
      if (!rows.length) { body.append(h('div', { class: 'ora-empty', text: 'No content was watched in this period.' })); return; }
      const cols = opts.cols || [['Average view duration', (r) => dur(r.avd)], ['Engaged views', (r) => nf(r.eng)], ['Views', (r) => nf(r.views)]];
      const tbl = h('table', { class: 'ora-table' }, h('thead', {}, h('tr', {}, h('th', {}), h('th', { text: 'Content' }), cols.map((c) => h('th', { text: c[0] })))));
      const tbody = h('tbody');
      rows.slice(0, opts.limit || 10).forEach((r, i) => {
        tbody.append(h('tr', {}, h('td', { class: 'rk', text: String(i + 1) }),
          h('td', { class: 'ct' }, h('a', { class: 'ora-ct', href: studioVideo(r.id), style: 'color:inherit;text-decoration:none' }, h('img', { class: 'ora-thumb', src: r.thumb, alt: '' }), h('span', { text: r.title }))),
          cols.map((c) => h('td', { text: c[1](r) }))));
      });
      tbl.append(tbody); body.append(tbl);
      body.append(h('button', { class: 'ora-btn ora-more', text: 'See more', onclick: openAdvanced }));
    }).catch((e) => { body.textContent = ''; body.append(h('div', { class: 'ora-empty', text: 'Couldn’t load (' + e.message + ').' })); });
    return card;
  }

  function latestCard(range) {
    const body = h('div', {}, loading());
    const card = h('div', { class: 'ora-card ora-card-pad' }, h('h3', { class: 'ora-card-title', text: 'Latest content' }), body);
    videoTable(rangeFor('90')).then((rows90) => {
      const latest = rows90.slice().sort((a, b) => b.published - a.published)[0];
      if (!latest) { body.textContent = ''; body.append(h('div', { class: 'ora-empty', text: 'No recent uploads.' })); return; }
      const ranked = rows90.slice().sort((a, b) => b.published - a.published).slice(0, 10).sort((a, b) => b.views - a.views);
      const rank = ranked.findIndex((r) => r.id === latest.id) + 1;
      const pub = new Date(latest.published * 1000);
      body.textContent = '';
      body.append(
        h('a', { href: studioVideo(latest.id) }, h('img', { class: 'ora-latest-thumb', src: latest.thumbBig, alt: '' })),
        h('div', { class: 'ora-latest-title', text: latest.title }),
        h('div', { class: 'ora-card-sub', text: 'Published ' + pub.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }),
        h('div', { style: 'margin-top:10px' },
          rank ? h('div', { class: 'ora-kv' }, h('span', { text: 'Ranking by views' }), h('span', { text: rank + ' of ' + ranked.length })) : null,
          h('div', { class: 'ora-kv' }, h('span', { text: 'Views' }), h('span', { text: nf(latest.views) })),
          h('div', { class: 'ora-kv' }, h('span', { text: 'Impressions click-through rate' }), h('span', { text: nf(latest.ctr, 1) + '%' })),
          h('div', { class: 'ora-kv' }, h('span', { text: 'Average view duration' }), h('span', { text: dur(latest.avd) }))),
        h('div', { class: 'ora-note', text: 'Last 90 days. Ranking compares your last 10 uploads.' }),
        h('a', { class: 'ora-btn ora-more', href: studioVideo(latest.id), style: 'text-decoration:none;display:inline-block;margin-top:8px', text: 'Go to video analytics' }));
    }).catch((e) => { body.textContent = ''; body.append(h('div', { class: 'ora-empty', text: 'Couldn’t load (' + e.message + ').' })); });
    return card;
  }

  /* ================================================================ realtime card (live numbers from YouTube's own hidden card) */
  function ytCard(title) {
    return Array.from(document.querySelectorAll('ytcp-section-list-renderer yt-card-view-model')).find((c) => txt(c.querySelector('h2')) === title);
  }
  function realtimeCard() {
    const subsEl = h('div', { class: 'ora-rt-big', text: '—' });
    const viewsEl = h('div', { class: 'ora-rt-big', text: '—' });
    const chartEl = h('div', { class: 'ora-rt-chart' }, h('div', { class: 'ora-note', text: 'Loading…' }));
    const list = h('ul', { class: 'ora-list' });
    const card = h('div', { class: 'ora-card' },
      h('div', { class: 'ora-card-pad', style: 'padding-bottom:12px' }, h('h3', { class: 'ora-card-title', text: 'Realtime' }), h('div', { class: 'ora-rt-live', text: 'Updating live' })),
      h('div', { class: 'ora-rt-block' }, subsEl, h('div', { class: 'ora-rt-label', text: 'Subscribers' })),
      h('div', { class: 'ora-rt-block' }, viewsEl, h('div', { class: 'ora-rt-label', text: 'Views · Last 48 hours' }), chartEl),
      h('div', { class: 'ora-rt-block' }, h('div', { class: 'ora-rt-label', style: 'display:flex;justify-content:space-between' }, h('span', { text: 'Top content' }), h('span', { text: 'Views' })), list,
        h('button', { class: 'ora-btn ora-more', text: 'See more', onclick: openAdvanced })));
    let thumbs = {};
    videoTable(rangeFor('7')).then((rows) => { rows.forEach((r) => { thumbs[r.title] = r.thumb; }); refreshDom(true); }).catch(() => {});
    let lastSig = '';
    function refreshDom(force) {
      const sc = ytCard('Total subscribers'), vc = ytCard('48 hour views'), nc = ytCard('Watched right now');
      subsEl.parentElement.style.display = sc ? '' : 'none';
      list.parentElement.style.display = nc ? '' : 'none';
      if (sc) subsEl.textContent = txt(sc.querySelector('.ytcpSimpleMetricValue')) || subsEl.textContent;
      if (vc) viewsEl.textContent = txt(vc.querySelector('.ytcpSimpleMetricValue')) || viewsEl.textContent;
      if (nc) {
        const items = Array.from(nc.querySelectorAll('yt-list-item-view-model')).map((li) => Array.from(li.querySelectorAll('span[role=text]')).map(txt)).filter((a) => a.length >= 2);
        const sig = JSON.stringify(items);
        if (sig !== lastSig || force) {
          lastSig = sig; list.textContent = '';
          items.slice(0, 5).forEach((a) => list.append(h('li', {}, h('img', { class: 'ora-thumb', src: thumbs[a[0]] || '', alt: '' }), h('span', { class: 't', text: a[0], title: a[0] }), h('span', { class: 'n', text: a[a.length - 1] }))));
        }
      }
    }
    function loadHourly() {
      const end = addDays(todayPT(), 1);
      join([{ key: 'h', value: Q(['HOUR'], ['EXTERNAL_VIEWS'], { start: addDays(end, -3), end }) }]).then((r) => {
        const tb = table(r.h);
        if (!tb || !tb.rows) { chartEl.textContent = ''; return; }
        const cutoff = Date.now() - 48 * 3600 * 1000;
        const ts = tb.dims[0].map(Number), vals = tb.mets.EXTERNAL_VIEWS;
        const idx = ts.map((t, i) => i).filter((i) => ts[i] >= cutoff - 3600 * 1000 && ts[i] <= Date.now());
        const labels = idx.map((i) => new Date(ts[i]).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' }));
        barChart(chartEl, labels, idx.map((i) => vals[i] || 0), 'Views');
      }).catch(() => { chartEl.textContent = ''; });
    }
    refreshDom(); loadHourly();
    const iv1 = setInterval(() => { if (!card.isConnected) return clearInterval(iv1); refreshDom(); }, 2000);
    const iv2 = setInterval(() => { if (!card.isConnected) return clearInterval(iv2); for (const k of Array.from(cache.keys())) if (k.indexOf('"HOUR"') >= 0) cache.delete(k); loadHourly(); }, 60000);
    return card;
  }

  /* ================================================================ breakdown cards */
  function barsCard(title, sub, promise, opts) {
    opts = opts || {};
    const body = h('div', { class: 'ora-bars' }, loading());
    const card = h('div', { class: 'ora-card ora-card-pad' }, h('h3', { class: 'ora-card-title', text: title }), sub ? h('div', { class: 'ora-card-sub', text: sub }) : null, body);
    promise.then((items) => {
      body.textContent = '';
      if (!items.length) { body.append(h('div', { class: 'ora-empty', text: 'Not enough data.' })); return; }
      const max = opts.max || Math.max(...items.map((x) => x.v), 1);
      items.forEach((x) => body.append(h('div', { class: 'row' }, h('span', { text: x.label }), h('span', { text: x.text }), h('div', { class: 'track' }, h('div', { class: 'fill', style: 'width:' + Math.max(0.5, (x.v / max) * 100) + '%' })))));
      if (opts.note) body.append(h('div', { class: 'ora-note', text: opts.note }));
    }).catch((e) => { body.textContent = ''; body.append(h('div', { class: 'ora-empty', text: 'Couldn’t load (' + e.message + ').' })); });
    return card;
  }
  const TRAFFIC = { YT_SEARCH: 'YouTube search', YT_RELATED: 'Suggested videos', SUBSCRIBER: 'Browse features', YT_CHANNEL: 'Channel pages',
    YT_OTHER_PAGE: 'Other YouTube features', UNKNOWN_MOBILE_OR_DIRECT: 'Direct or unknown', EXT_URL: 'External', PLAYLIST: 'Playlists',
    YT_PLAYLIST_PAGE: 'Playlist page', NOTIFICATION: 'Notifications', SHORTS: 'Shorts feed', END_SCREEN: 'End screens', ANNOTATION: 'Cards, annotations',
    ADVERTISING: 'YouTube advertising', HASHTAGS: 'Hashtag pages', NO_LINK_EMBEDDED: 'Embedded players', NO_LINK_OTHER: 'Other', SOUND_PAGE: 'Sound pages',
    LIVE_REDIRECT: 'Live redirects', RELATED_VIDEO: 'Related video', CAMPAIGN_CARD: 'Campaign cards', PRODUCT_PAGE: 'Product pages', VIDEO_REMIXES: 'Video remixes' };
  const nice = (s) => String(s).toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  let regionNames = null;
  try { regionNames = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { /* old browser */ }
  const pctText = (v, tot) => (tot ? nf((v / tot) * 100, 1) + '%' : '—');
  function byDim(dim, metric, range, limit) {
    return join([{ key: 'b', value: Q([dim], [metric], range, { orders: [{ metric: { type: metric }, direction: 'ANALYTICS_ORDER_DIRECTION_DESC' }], limit: { pageSize: limit || 50, pageOffset: 0 } }) }]).then((r) => {
      const tb = table(r.b); if (!tb) return [];
      const out = []; for (let i = 0; i < tb.rows; i++) out.push({ k: tb.dims[0][i], v: tb.mets[metric][i] || 0 });
      return out.sort((a, b) => b.v - a.v);
    });
  }

  /* ================================================================ pages */
  function overview(range) {
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' },
        metricCard(['views', 'eng', 'watch', 'subs', 'rev'], range, (v) => 'Your channel got ' + nf(v) + ' views ' + range.phrase, 'overview'),
        topContentCard(range)),
      h('div', { class: 'ora-col' }, realtimeCard(), latestCard(range)));
  }
  function funnelCard(range) {
    const body = h('div', {}, loading());
    const card = h('div', { class: 'ora-card ora-card-pad' }, h('h3', { class: 'ora-card-title', text: 'Impressions and how they led to watch time' }), h('div', { class: 'ora-card-sub', text: range.label }), body);
    join([{ key: 'f', value: Q([], ['VIDEO_THUMBNAIL_IMPRESSIONS', 'VIDEO_THUMBNAIL_IMPRESSIONS_VTR', 'VIDEO_THUMBNAIL_IMPRESSED_WATCH_TIME', 'AVERAGE_WATCH_TIME_FROM_VIDEO_THUMBNAIL_IMPRESSIONS'], range) }]).then((r) => {
      const tb = table(r.f); body.textContent = '';
      if (!tb) { body.append(h('div', { class: 'ora-empty', text: 'Not enough data.' })); return; }
      const v = valsAt(tb, 0);
      const impr = v.VIDEO_THUMBNAIL_IMPRESSIONS, ctr = v.VIDEO_THUMBNAIL_IMPRESSIONS_VTR;
      const step = (big, lab) => h('div', { class: 'step' }, h('div', { class: 'big', text: big }), h('div', { class: 'lab', text: lab }));
      body.append(h('div', { class: 'ora-funnel' },
        step(short(impr), 'Impressions'),
        step(nf(ctr, 1) + '%', 'Impressions click-through rate'),
        step(short(impr * ctr / 100), 'Views from impressions'),
        step(dur(v.AVERAGE_WATCH_TIME_FROM_VIDEO_THUMBNAIL_IMPRESSIONS / 1000), 'Average view duration')),
        h('div', { class: 'ora-note', text: 'Watch time from impressions: ' + nf(v.VIDEO_THUMBNAIL_IMPRESSED_WATCH_TIME / 3.6e6, 1) + ' hours' }));
    }).catch((e) => { body.textContent = ''; body.append(h('div', { class: 'ora-empty', text: 'Couldn’t load (' + e.message + ').' })); });
    return card;
  }
  function detailCard(title, src, range, labelFn) {
    const p = join([{ key: 'd', value: Q(['TRAFFIC_SOURCE_DETAIL'], ['EXTERNAL_VIEWS'], range, {
      restricts: [{ dimension: { type: entity().dim }, inValues: [entity().id] }, { dimension: { type: 'TRAFFIC_SOURCE_TYPE' }, inValues: [src] }],
      orders: [{ metric: { type: 'EXTERNAL_VIEWS' }, direction: 'ANALYTICS_ORDER_DIRECTION_DESC' }], limit: { pageSize: 10, pageOffset: 0 } }) }]).then((r) => {
      const tb = table(r.d); if (!tb) return [];
      const rows = []; for (let i = 0; i < tb.rows; i++) rows.push({ k: String(tb.dims[0][i]).replace(/^[A-Z_]+\./, ''), v: tb.mets.EXTERNAL_VIEWS[i] || 0 });
      return rows.filter((x) => x.k).slice(0, 8).map((x) => ({ label: labelFn ? labelFn(x.k) : x.k, v: x.v, text: nf(x.v) + ' views' }));
    });
    return barsCard(title, 'Views · ' + range.label, p);
  }
  function contentPage(range) {
    const traffic = byDim('TRAFFIC_SOURCE_TYPE', 'EXTERNAL_VIEWS', range, 50).then((rows) => {
      const tot = rows.reduce((a, b) => a + b.v, 0);
      return rows.slice(0, 8).map((x) => ({ label: TRAFFIC[x.k] || nice(x.k), v: x.v, text: pctText(x.v, tot) }));
    });
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' },
        metricCard(['views', 'impr', 'ctr', 'avd'], range, (v) => 'Your content got ' + nf(v) + ' views ' + range.phrase, 'content'),
        topContentCard(range, { cols: [['Impressions', (r) => nf(r.impr)], ['CTR', (r) => nf(r.ctr, 1) + '%'], ['Avg view duration', (r) => dur(r.avd)], ['Views', (r) => nf(r.views)]] })),
      h('div', { class: 'ora-col' },
        realtimeCard(),
        barsCard('How viewers find your videos', 'Views · ' + range.label, traffic),
        funnelCard(range)));
  }
  function audiencePage(range) {
    const geo = byDim('COUNTRY', 'EXTERNAL_VIEWS', range, 250).then((rows) => {
      const tot = rows.reduce((a, b) => a + b.v, 0);
      return rows.slice(0, 6).map((x) => ({ label: (regionNames && x.k && x.k.length === 2 ? regionNames.of(x.k) : x.k) || 'Unknown', v: x.v, text: pctText(x.v, tot) }));
    });
    const age = join([{ key: 'a', value: Q(['VIEWER_AGE'], ['VIEWER_PROMILLE'], range) }]).then((r) => {
      const tb = table(r.a); if (!tb) return [];
      const rows = []; for (let i = 0; i < tb.rows; i++) rows.push({ k: tb.dims[0][i], v: tb.mets.VIEWER_PROMILLE[i] || 0 });
      return rows.sort((a, b) => (a.k > b.k ? 1 : -1)).map((x) => ({ label: x.k.replace('AGE_', '').replace('_', '–').replace(/–$/, '+'), v: x.v, text: nf(x.v / 10, 1) + '%' }));
    });
    const gender = join([{ key: 'g', value: Q(['VIEWER_GENDER'], ['VIEWER_PROMILLE'], range) }]).then((r) => {
      const tb = table(r.g); if (!tb) return [];
      const L = { FEMALE: 'Female', MALE: 'Male', GENDER_USER_SPECIFIED: 'User-specified' };
      const rows = []; for (let i = 0; i < tb.rows; i++) rows.push({ label: L[tb.dims[0][i]] || nice(tb.dims[0][i]), v: tb.mets.VIEWER_PROMILLE[i] || 0, text: nf((tb.mets.VIEWER_PROMILLE[i] || 0) / 10, 1) + '%' });
      return rows;
    });
    const nr = h('div', {}, loading());
    const nrCard = h('div', { class: 'ora-card ora-card-pad' }, h('h3', { class: 'ora-card-title', text: 'New and returning viewers' }), h('div', { class: 'ora-card-sub', text: range.label }), nr);
    join([{ key: 'n', value: Q([], ['NEW_VIEWERS', 'RETURNING_VIEWERS', 'ESTIMATED_UNIQUE_VIEWERS'], range) }]).then((r) => {
      const tb = table(r.n); nr.textContent = '';
      if (!tb) { nr.append(h('div', { class: 'ora-empty', text: 'Not enough data.' })); return; }
      const v = valsAt(tb, 0);
      nr.append(h('div', { class: 'ora-split' },
        h('div', {}, h('div', { class: 'big', text: short(v.NEW_VIEWERS) }), h('div', { class: 'ora-rt-label', text: 'New viewers' })),
        h('div', {}, h('div', { class: 'big', text: short(v.RETURNING_VIEWERS) }), h('div', { class: 'ora-rt-label', text: 'Returning viewers' }))),
        h('div', { class: 'ora-note', text: 'Unique viewers: ' + nf(v.ESTIMATED_UNIQUE_VIEWERS) }));
    }).catch((e) => { nr.textContent = ''; nr.append(h('div', { class: 'ora-empty', text: 'Couldn’t load (' + e.message + ').' })); });
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' },
        metricCard(['ret', 'uniq', 'subs'], range, (v, cv) => reachedHead(cv, range), state.kind === 'video' ? 'v-audience' : 'audience'),
        barsCard('Age', 'Views · ' + range.label, age, { max: 1000 }),
        barsCard('Gender', 'Views · ' + range.label, gender, { max: 1000 })),
      h('div', { class: 'ora-col' }, realtimeCard(), nrCard, barsCard('Top geographies', 'Views · ' + range.label, geo)));
  }
  function revenuePage(range) {
    const t = fromId(todayPT());
    const monthsStart = dateId(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - 5, 1)));
    const monthly = join([{ key: 'm', value: Q(['MONTH'], ['TOTAL_ESTIMATED_EARNINGS'], { start: monthsStart, end: todayPT() }) }]).then((r) => {
      const tb = table(r.m); if (!tb) return [];
      const rows = []; for (let i = 0; i < tb.rows; i++) rows.push({ label: fromId(tb.dims[0][i]).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }), v: (tb.mets.TOTAL_ESTIMATED_EARNINGS[i] || 0) / 1000 });
      return rows.reverse().map((x, i) => Object.assign(x, { text: money(x.v) + (i === 0 ? ' (in progress)' : '') }));
    });
    const sources = byDim('EARNINGS_SOURCE_GROUPED', 'TOTAL_ESTIMATED_EARNINGS', range, 20).then((rows) => {
      const L = { WATCH_PAGE_ADS: 'Watch Page ads', SHORTS_FEED_ADS: 'Shorts Feed ads', YOUTUBE_PREMIUM: 'YouTube Premium', MEMBERSHIPS: 'Memberships',
        SUPERS: 'Supers', SUPER_CHAT: 'Super Chat', SUPER_STICKERS: 'Super Stickers', SUPER_THANKS: 'Super Thanks', SHOPPING: 'Shopping' };
      const tot = rows.reduce((a, b) => a + b.v, 0);
      return rows.map((x) => ({ label: L[x.k] || nice(x.k), v: x.v / 1000, text: money(x.v / 1000) + ' · ' + pctText(x.v, tot) }));
    });
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' },
        metricCard(['rev', 'rpm', 'eng'], range, (v) => 'Your channel made ' + money(v) + ' ' + range.phrase, 'revenue'),
        topContentCard(range, { title: 'Top-earning content', order: 'TOTAL_ESTIMATED_EARNINGS', limit: 5, cols: [['Engaged views', (r) => nf(r.eng)], ['Views', (r) => nf(r.views)], ['Estimated revenue', (r) => money(r.rev)]] })),
      h('div', { class: 'ora-col' },
        barsCard('Monthly estimated revenue', 'Last 6 months', monthly),
        barsCard('How you make money', 'Estimated revenue · ' + range.label, sources)));
  }
  function videoCard() {
    const m = videoMeta || {};
    return h('div', { class: 'ora-card ora-card-pad' }, h('h3', { class: 'ora-card-title', text: 'Your ' + noun() }),
      m.thumbBig || m.thumb ? h('img', { class: 'ora-latest-thumb', src: m.thumbBig || m.thumb, alt: '' }) : null,
      h('div', { class: 'ora-latest-title', text: m.title || '' }),
      m.published ? h('div', { class: 'ora-card-sub', text: 'Published ' + new Date(m.published * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }) : null);
  }
  const isShort = () => state.kind === 'video' && !!(videoMeta && videoMeta.short);
  const noun = () => (state.kind !== 'video' ? 'channel' : isShort() ? 'Short' : 'video');
  function reachedHead(cv, range) {
    const u = cv.ESTIMATED_UNIQUE_VIEWERS;
    if (!Number.isFinite(u)) return 'YouTube only counts unique viewers for periods of 90 days or less';
    return 'Your ' + noun() + ' reached ' + nf(u || 0) + ' viewers ' + range.phrase;
  }
  const vHead = (word) => (v) => 'Your ' + noun() + ' got ' + nf(v) + ' ' + word + ' ';
  function vOverview(range) {
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' }, metricCard(['views', 'eng', 'watch', 'subs', 'rev'], range, (v) => vHead('views')(v) + range.phrase, 'v-overview')),
      h('div', { class: 'ora-col' }, realtimeCard(), videoCard()));
  }
  function vReach(range) {
    const traffic = byDim('TRAFFIC_SOURCE_TYPE', 'EXTERNAL_VIEWS', range, 50).then((rows) => {
      const tot = rows.reduce((a, b) => a + b.v, 0);
      return rows.slice(0, 8).map((x) => ({ label: TRAFFIC[x.k] || nice(x.k), v: x.v, text: pctText(x.v, tot) }));
    });
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' }, metricCard(['impr', 'ctr', 'views', 'uniq'], range, (v) => 'Your video was shown ' + nf(v) + ' times ' + range.phrase, 'v-reach'), funnelCard(range)),
      h('div', { class: 'ora-col' }, barsCard('How viewers find this video', 'Views · ' + range.label, traffic)));
  }
  function vEngagement(range) {
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' }, metricCard(['watch', 'avd'], range, (v) => 'Viewers watched this video for ' + nf(v, 1) + ' hours ' + range.phrase, 'v-engagement')),
      h('div', { class: 'ora-col' }, realtimeCard()));
  }
  const vAudience = (range) => audiencePage(range);
  const vRevenue2 = (range) => wide(metricCard(['rev', 'rpm', 'eng'], range, (v) => 'Your ' + noun() + ' made ' + money(v) + ' ' + range.phrase, 'v-revenue'));
  function vRevenue(range) {
    const sources = byDim('EARNINGS_SOURCE_GROUPED', 'TOTAL_ESTIMATED_EARNINGS', range, 20).then((rows) => {
      const tot = rows.reduce((a, b) => a + b.v, 0);
      return rows.map((x) => ({ label: nice(x.k).replace('Watch page ads', 'Watch Page ads'), v: x.v / 1000, text: money(x.v / 1000) + ' · ' + pctText(x.v, tot) }));
    });
    return h('div', { class: 'ora-grid' },
      h('div', { class: 'ora-col' }, metricCard(['rev', 'rpm', 'eng'], range, (v) => 'Your video made ' + money(v) + ' ' + range.phrase, 'v-revenue')),
      h('div', { class: 'ora-col' }, barsCard('How you make money', 'Estimated revenue · ' + range.label, sources)));
  }
  const wide = (...kids) => h('div', { class: 'ora-wide' }, kids);
  const cContent = (range) => wide(
    metricCard(['views', 'impr', 'ctr', 'avd'], range, (v) => 'Your content got ' + nf(v) + ' views ' + range.phrase, 'content'),
    h('div', { class: 'ora-grid2' },
      detailCard('Top YouTube search terms', 'YT_SEARCH', range),
      detailCard('Top external sources', 'EXT_URL', range)));
  const cAudience = (range) => wide(metricCard(['ret', 'uniq', 'subs'], range, (v, cv) => reachedHead(cv, range), 'audience'));
  const cRevenue = (range) => wide(metricCard(['rev', 'rpm', 'eng'], range, (v) => 'Your channel made ' + money(v) + ' ' + range.phrase, 'revenue'));
  // Shorts are served in the Shorts feed, not by thumbnail, so thumbnail impressions/CTR mean little for them.
  const vReach2 = (range) => wide(isShort()
    ? metricCard(['views', 'eng', 'uniq'], range, (v) => vHead('views')(v) + range.phrase, 'v-reach-short')
    : metricCard(['impr', 'ctr', 'views', 'uniq'], range, (v) => 'Your video was shown ' + nf(v) + ' times ' + range.phrase, 'v-reach'));
  const vEng2 = (range) => wide(metricCard(isShort() ? ['watch', 'avd', 'eng'] : ['watch', 'avd'], range, (v) => 'Viewers watched this ' + noun() + ' for ' + nf(v, 1) + ' hours ' + range.phrase, 'v-engagement'));
  const vAud2 = (range) => wide(metricCard(['ret', 'uniq', 'subs'], range, (v, cv) => reachedHead(cv, range), 'v-audience'));
  const vRev2 = (range) => wide(metricCard(['rev', 'rpm', 'eng'], range, (v) => 'Your ' + noun() + ' made ' + money(v) + ' ' + range.phrase, 'v-revenue'));
  const CHANNEL_PAGES = { overview: ['Overview', overview], content: ['Content', cContent], audience: ['Audience', cAudience], revenue: ['Revenue', cRevenue], research: ['Research', null] };
  const VIDEO_PAGES = { overview: ['Overview', vOverview], reach: ['Reach', vReach2], engagement: ['Engagement', vEng2], audience: ['Audience', vAud2], revenue: ['Revenue', vRevenue2] };
  let PAGES = CHANNEL_PAGES;

  /* ================================================================ app shell */
  function ytButton(label) {
    return Array.from(document.querySelectorAll('ytcp-section-list-renderer button')).find((b) => txt(b) === label || b.getAttribute('aria-label') === label);
  }
  function openAdvanced() { const b = ytButton('Advanced mode'); if (b) b.click(); }
  function openResearch() { const b = ytButton('Research'); if (b) b.click(); }

  let app = null;
  let state = { tab: 'overview', range: '28', kind: null, id: null, route: null };
  let metricMem = {}; // which metric tab is selected, remembered only while you stay on the same channel/video page
  function syncState() {
    const e = entity();
    state.tab = routeTab(); state.route = location.pathname;
    if (!PAGES[state.tab]) state.tab = 'overview';
    if (state.kind === e.kind && state.id === e.id) return;
    state.kind = e.kind; state.id = e.id;
    PAGES = e.kind === 'video' ? VIDEO_PAGES : CHANNEL_PAGES;
    const sfx = e.kind === 'video' ? '.video' : '';
    metricMem = {};
    state.range = store.get('range' + sfx, e.kind === 'video' ? 'pub' : '28');
  }
  const sfx = () => (state.kind === 'video' ? '.video' : '');

  function buildApp() {
    const root = h('div', { class: 'ora-app', id: 'ora-app' });
    ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach((ev) => root.addEventListener(ev, (e) => e.stopPropagation()));
    const r = rangeFor(state.range);
    const sel = h('select', { 'aria-label': 'Date range', onchange: (e) => { state.range = e.target.value; store.set('range' + sfx(), state.range); render(); } });
    (entity().kind === 'video' ? [['pub']].concat(RANGES.filter(([k]) => k !== 'life')) : RANGES).forEach(([k]) => { const rr = rangeFor(k); const o = h('option', { value: k, text: rr.label }); if (k === state.range) o.selected = true; sel.append(o); });
    const tabs = h('div', { class: 'ora-tabs' });
    Object.keys(PAGES).forEach((k) => tabs.append(h('button', { class: 'ora-tab' + (k === state.tab ? ' on' : ''), text: PAGES[k][0], onclick: () => goTab(k) })));
    root.append(
      h('div', { class: 'ora-head' }, h('h1', { class: 'ora-title', text: state.kind === 'video' ? 'Video analytics' : 'Channel analytics' }),
        h('div', { class: 'ora-head-actions' }, h('button', { class: 'ora-btn', text: 'Advanced mode', onclick: openAdvanced }))),
      h('div', { class: 'ora-tabsrow' }, tabs,
        h('div', { class: 'ora-range', style: PAGES[state.tab][1] ? '' : 'visibility:hidden' }, h('div', { class: 'ora-range-dates', text: fmtDate(Math.max(r.start, 20050101), { year: r.key === 'life' || Math.floor(Math.max(r.start, 20050101) / 10000) !== Math.floor(addDays(r.end, -1) / 10000) ? 'numeric' : undefined }) + ' – ' + fmtDate(addDays(r.end, -1)) }), sel,
          r.key === 'custom' ? customPicker() : null)),
      PAGES[state.tab][1] ? h('div', { class: 'ora-body' }, PAGES[state.tab][1](r)) : null);
    return root;
  }
  function customPicker() {
    const { a, b } = customDates();
    const max = isoOf(addDays(todayPT(), state.kind === 'video' ? 0 : -1));
    const from = h('input', { type: 'date', value: isoOf(a), max, 'aria-label': 'Start date' });
    const to = h('input', { type: 'date', value: isoOf(b), max, 'aria-label': 'End date' });
    const msg = h('span', { class: 'ora-custom-msg' });
    const apply = () => {
      const x = idOf(from.value), y = idOf(to.value);
      if (!x || !y) { msg.textContent = 'Pick both dates'; return; }
      if (x > y) { msg.textContent = 'Start must be before end'; return; }
      store.set('custom.start' + sfx(), String(x)); store.set('custom.end' + sfx(), String(y));
      render();
    };
    return h('div', { class: 'ora-custom' }, from, h('span', { text: '–' }), to, h('button', { class: 'ora-btn', text: 'Apply', onclick: apply }), msg);
  }
  let metaLoading = null;
  function render() {
    const list = document.querySelector('ytcp-section-list-renderer');
    if (!list || !list.parentElement) return;
    syncState();
    if (state.kind === 'video' && (!videoMeta || videoMeta.id !== state.id)) {
      if (!metaLoading) {
        const id = state.id;
        metaLoading = loadVideoMeta(id).then((m) => { videoMeta = m; }).catch(() => { videoMeta = { id }; }).then(() => { metaLoading = null; render(); });
      }
      return;
    }
    let fresh;
    try { fresh = buildApp(); } catch (e) { console.warn('[Classic Analytics]', e); return; }
    if (app && app.isConnected) app.replaceWith(fresh); else list.parentElement.insertBefore(fresh, list);
    app = fresh;
    try { arrangeYouTubeSections(list); } catch (e) { /* ignore */ }
  }

  /* ================================================================ YouTube's own newer cards: keep them, below ours */
  const SECTION_FOR_TAB = { overview: null, content: 'Content', reach: 'Reach', engagement: 'Engagement', audience: 'Audience', revenue: 'Revenue' };
  function arrangeYouTubeSections(list) {
    if (list.getAttribute('data-ora-list') !== '') list.setAttribute('data-ora-list', '');
    const mark = (el, hide) => { if (!el) return; if (hide) { if (!el.hasAttribute('data-ora-hide2')) el.setAttribute('data-ora-hide2', ''); } else if (el.hasAttribute('data-ora-hide2')) el.removeAttribute('data-ora-hide2'); };
    const want = SECTION_FOR_TAB[state.tab];
    if (state.tab !== 'overview') {
      const secs = Array.from(list.querySelectorAll('ytcp-item-section-renderer'));
      secs.forEach((sec, i) => {
        const title = txt(sec.querySelector('h2'));
        const isPageTitle = i === 0 && !sec.querySelector('yt-card-view-model') && !sec.querySelector('chip-bar-view-model');
        mark(sec, isPageTitle || !!sec.querySelector('grid-shelf-view-model'));
        if (title === 'Key metrics') mark(sec.querySelector('.ytcpAdaptiveCardGridViewModelTwoThirdsOneThirdGrid'), false);
      });
      return;
    }
    list.querySelectorAll('ytcp-item-section-renderer').forEach((sec) => {
      if (sec.querySelector('grid-shelf-view-model')) return mark(sec, true);           // YouTube's Content/Audience/Revenue/Research buttons
      const head = sec.querySelector('h2');
      const title = txt(head);
      if (/^(Channel|Video) (insights|analytics)$/.test(title)) return mark(sec, true); // duplicate page title
      if (title === 'Key metrics') {                                                  // the part we rebuilt; keep anything else in it (e.g. vidIQ cards)
        mark(sec, state.tab !== 'overview');
        mark(sec.querySelector('yt-section-header-view-model'), true);
        mark(sec.querySelector('chip-bar-view-model'), true);
        const grid = sec.querySelector('.ytcpAdaptiveCardGridViewModelTwoThirdsOneThirdGrid');
        mark(grid, true);
        return;
      }
      mark(sec, !(want === null || title === want));
    });
  }

  /* ================================================================ sidebar rename + mount loop */
  function renameSidebar() {
    const nav = document.querySelector('ytcp-navigation-drawer');
    if (!nav) return;
    const w = document.createTreeWalker(nav, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; if (n.nodeValue.trim() === 'Insights') n.nodeValue = n.nodeValue.replace('Insights', 'Analytics'); }
    if (/(Channel|Video) insights/.test(document.title)) document.title = document.title.replace(/(Channel|Video) insights/, (m, w) => w + ' analytics');
    Array.from(document.querySelectorAll('button, a')).forEach((b) => {
      if (b.closest('#ora-app')) return;
      const t = b.querySelector('span, div') || b;
      if (t.childNodes.length === 1 && t.firstChild.nodeType === 3 && t.firstChild.nodeValue.trim() === 'Go to channel insights') t.firstChild.nodeValue = 'Go to channel analytics';
    });
  }
  let scheduled = false;
  function tick() {
    scheduled = false;
    injectCSS();
    try { renameSidebar(); } catch (e) { /* ignore */ }
    const on = ON_PAGE();
    document.documentElement.classList.toggle('ora-on', on);
    if (!on) { if (app && app.isConnected) app.remove(); app = null; return; } // .ora-on is off, so our hide rules no longer apply
    const list = document.querySelector('ytcp-section-list-renderer');
    if (!list) return;
    try { arrangeYouTubeSections(list); } catch (e) { console.warn('[Classic Analytics]', e); }
    const e = entity();
    if (app && app.isConnected && (state.kind !== e.kind || state.id !== e.id || state.route !== location.pathname)) { render(); return; }
    if (!app || !app.isConnected || app.nextElementSibling !== list) {
      if (app && app.isConnected && app.parentElement === list.parentElement) list.parentElement.insertBefore(app, list);
      else render();
    }
  }
  function schedule() { if (!scheduled) { scheduled = true; setTimeout(tick, 200); } }
  new MutationObserver((muts) => {
    for (const m of muts) { if (!(m.target.closest && m.target.closest('#ora-app'))) { schedule(); return; } }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  setInterval(schedule, 2000); // safety net if YouTube redraws something without a DOM mutation we catch
  window.addEventListener('yt-navigate-finish', schedule);
  window.addEventListener('popstate', schedule);
  tick();
})();
