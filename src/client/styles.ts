const STYLE_ELEMENT_ID = 'dsh-touguji-styles';

const TOUGUJI_CSS = `
.tgj-header-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.08));
  color: var(--dsw-alias-label-primary, inherit);
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
  white-space: nowrap;
}

.tgj-header-btn:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.16));
  border-color: var(--dsw-alias-state-business-primary, #3b82f6);
}

.tgj-header-btn:active {
  transform: translateY(0.5px);
}

.tgj-main-host {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, transparent);
}

.tgj-main-host > .tgj-root {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
}

.tgj-root {
  --tgj-bg: var(--dsw-alias-bg-base, transparent);
  --tgj-card: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.07));
  --tgj-card-hover: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.13));
  --tgj-fg: var(--dsw-alias-label-primary, #1f2328);
  --tgj-fg-2: var(--dsw-alias-label-secondary, rgba(110, 118, 129, 0.92));
  --tgj-fg-3: var(--dsw-alias-label-tertiary, rgba(128, 128, 128, 0.72));
  --tgj-border: var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.22));
  --tgj-border-soft: var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.14));
  --tgj-accent: var(--dsw-alias-state-business-primary, #2563eb);
  --tgj-accent-soft: rgba(37, 99, 235, 0.12);
  --tgj-up: #d93025;
  --tgj-up-bg: rgba(217, 48, 37, 0.11);
  --tgj-up-border: rgba(217, 48, 37, 0.30);
  --tgj-down: #188038;
  --tgj-down-bg: rgba(24, 128, 56, 0.11);
  --tgj-down-border: rgba(24, 128, 56, 0.30);
  --tgj-warn: #d97706;
  --tgj-warn-bg: rgba(217, 119, 6, 0.12);

  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  color: var(--tgj-fg);
  background: var(--tgj-bg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  font-size: 12.5px;
  line-height: 1.45;
  box-sizing: border-box;
}

.tgj-root *,
.tgj-root *::before,
.tgj-root *::after {
  box-sizing: border-box;
}

.tgj-num {
  font-variant-numeric: tabular-nums;
}

.tgj-up {
  color: var(--tgj-up);
}

.tgj-down {
  color: var(--tgj-down);
}

.tgj-flat {
  color: var(--tgj-fg-2);
}

/* Top header */
.tgj-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px 8px;
  border-bottom: 1px solid var(--tgj-border-soft);
  flex-shrink: 0;
}

.tgj-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.tgj-brand-icon {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: linear-gradient(135deg, #d93025, #ea580c);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tgj-brand-title {
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.tgj-brand-sub {
  font-size: 10.5px;
  color: var(--tgj-fg-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tgj-top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Nav Tabs */
.tgj-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  padding: 6px 12px;
  border-bottom: 1px solid var(--tgj-border-soft);
  flex-shrink: 0;
}

.tgj-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 4px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--tgj-fg-2);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease;
}

.tgj-tab:hover {
  background: var(--tgj-card);
  color: var(--tgj-fg);
}

.tgj-tab.is-active {
  background: var(--tgj-accent-soft);
  color: var(--tgj-accent);
  font-weight: 600;
  border-color: rgba(37, 99, 235, 0.22);
}

/* Body scroll area */
.tgj-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Buttons */
.tgj-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid var(--tgj-border);
  background: var(--tgj-card);
  color: var(--tgj-fg);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, opacity 0.14s ease;
  white-space: nowrap;
}

.tgj-btn:hover:not(:disabled) {
  background: var(--tgj-card-hover);
}

.tgj-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.tgj-btn-primary {
  background: var(--tgj-accent);
  border-color: var(--tgj-accent);
  color: #fff;
}

.tgj-btn-primary:hover:not(:disabled) {
  filter: brightness(1.06);
  background: var(--tgj-accent);
}

.tgj-btn-sm {
  height: 22px;
  padding: 0 7px;
  font-size: 11px;
}

/* Banner */
.tgj-banner {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 7px;
  font-size: 11.5px;
  border: 1px solid var(--tgj-border);
  background: var(--tgj-card);
}

.tgj-banner.is-ok {
  border-color: var(--tgj-down-border);
  background: var(--tgj-down-bg);
}

.tgj-banner.is-err {
  border-color: var(--tgj-up-border);
  background: var(--tgj-up-bg);
  color: var(--tgj-up);
}

.tgj-banner.is-warn {
  border-color: rgba(217, 119, 6, 0.35);
  background: var(--tgj-warn-bg);
}

.tgj-banner-close {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 13px;
  line-height: 1;
  padding: 0 2px;
  opacity: 0.7;
}

.tgj-banner-close:hover {
  opacity: 1;
}

/* Cards */
.tgj-card {
  border: 1px solid var(--tgj-border-soft);
  background: var(--tgj-card);
  border-radius: 9px;
  padding: 10px 11px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tgj-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tgj-card-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--tgj-fg);
  display: flex;
  align-items: center;
  gap: 5px;
}

.tgj-muted {
  color: var(--tgj-fg-2);
  font-size: 11px;
}

.tgj-faint {
  color: var(--tgj-fg-3);
  font-size: 10.5px;
}

/* KPI grid */
.tgj-hero-kpi {
  border: 1px solid var(--tgj-border-soft);
  background: var(--tgj-card);
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tgj-hero-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.tgj-hero-label {
  font-size: 11px;
  color: var(--tgj-fg-2);
  margin-bottom: 2px;
}

.tgj-hero-val {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.3px;
  line-height: 1.15;
}

.tgj-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}

.tgj-kpi {
  border: 1px solid var(--tgj-border-soft);
  background: var(--tgj-bg);
  border-radius: 7px;
  padding: 7px 8px;
  min-width: 0;
}

.tgj-kpi-label {
  font-size: 10.5px;
  color: var(--tgj-fg-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tgj-kpi-val {
  font-size: 13px;
  font-weight: 700;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Allocation bar */
.tgj-alloc-bar {
  display: flex;
  height: 10px;
  width: 100%;
  border-radius: 999px;
  overflow: hidden;
  background: var(--tgj-border-soft);
  gap: 1px;
}

.tgj-alloc-seg {
  height: 100%;
  transition: width 0.25s ease;
}

.tgj-alloc-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  font-size: 11px;
}

.tgj-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.tgj-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  flex-shrink: 0;
}

/* Movers */
.tgj-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.tgj-mover-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 4px 0;
  border-bottom: 1px dashed var(--tgj-border-soft);
  font-size: 11.5px;
}

.tgj-mover-row:last-child {
  border-bottom: none;
}

.tgj-mover-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Calendar */
.tgj-cal-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tgj-cal-month-input {
  height: 26px;
  padding: 0 7px;
  border-radius: 6px;
  border: 1px solid var(--tgj-border);
  background: var(--tgj-bg);
  color: var(--tgj-fg);
  font-size: 12px;
  font-weight: 600;
}

.tgj-cal-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.tgj-cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 3px;
  text-align: center;
  font-size: 10.5px;
  color: var(--tgj-fg-3);
  margin-bottom: 3px;
}

.tgj-cal-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 3px;
}

.tgj-cal-cell {
  min-height: 44px;
  border-radius: 6px;
  border: 1px solid var(--tgj-border-soft);
  background: var(--tgj-bg);
  padding: 3px 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  cursor: pointer;
  color: var(--tgj-fg);
  transition: border-color 0.12s ease, transform 0.08s ease;
}

.tgj-cal-cell:hover {
  border-color: var(--tgj-accent);
}

.tgj-cal-cell.is-empty {
  border-color: transparent;
  background: transparent;
  cursor: default;
}

.tgj-cal-cell.is-up {
  background: var(--tgj-up-bg);
  border-color: var(--tgj-up-border);
}

.tgj-cal-cell.is-down {
  background: var(--tgj-down-bg);
  border-color: var(--tgj-down-border);
}

.tgj-cal-cell.is-selected {
  outline: 2px solid var(--tgj-accent);
  outline-offset: -1px;
}

.tgj-cal-day {
  font-size: 10px;
  color: var(--tgj-fg-2);
  line-height: 1.1;
}

.tgj-cal-pnl {
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* Segmented pills */
.tgj-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}

.tgj-pill {
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  border: 1px solid var(--tgj-border);
  background: var(--tgj-bg);
  color: var(--tgj-fg-2);
  font-size: 11px;
  cursor: pointer;
  transition: all 0.12s ease;
}

.tgj-pill:hover {
  color: var(--tgj-fg);
  border-color: var(--tgj-accent);
}

.tgj-pill.is-active {
  background: var(--tgj-accent);
  border-color: var(--tgj-accent);
  color: #fff;
  font-weight: 600;
}

/* Holdings table */
.tgj-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.tgj-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
}

.tgj-table th {
  text-align: right;
  font-weight: 600;
  color: var(--tgj-fg-3);
  padding: 5px 5px;
  border-bottom: 1px solid var(--tgj-border);
  white-space: nowrap;
  font-size: 10.5px;
}

.tgj-table th:first-child,
.tgj-table td:first-child {
  text-align: left;
  padding-left: 2px;
}

.tgj-table td {
  text-align: right;
  padding: 6px 5px;
  border-bottom: 1px solid var(--tgj-border-soft);
  vertical-align: middle;
}

.tgj-table tr:last-child td {
  border-bottom: none;
}

.tgj-pos-name {
  font-weight: 600;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tgj-pos-sub {
  font-size: 10px;
  color: var(--tgj-fg-3);
  display: flex;
  align-items: center;
  gap: 4px;
}

.tgj-badge {
  display: inline-block;
  padding: 0 4px;
  border-radius: 4px;
  font-size: 9.5px;
  background: var(--tgj-card-hover);
  color: var(--tgj-fg-2);
  line-height: 1.45;
}

/* Bar rows (sectors) */
.tgj-bar-row {
  display: grid;
  grid-template-columns: 74px 1fr 44px;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.tgj-bar-track {
  height: 7px;
  border-radius: 999px;
  background: var(--tgj-border-soft);
  overflow: hidden;
}

.tgj-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--tgj-accent);
}

/* Dropzone */
.tgj-dropzone {
  border: 1.5px dashed var(--tgj-border);
  border-radius: 9px;
  padding: 14px 10px;
  text-align: center;
  background: var(--tgj-bg);
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.tgj-dropzone:hover,
.tgj-dropzone.is-drag {
  border-color: var(--tgj-accent);
  background: var(--tgj-accent-soft);
}

.tgj-preview-img {
  max-width: 100%;
  max-height: 140px;
  border-radius: 6px;
  border: 1px solid var(--tgj-border);
  object-fit: contain;
}

/* Gallery */
.tgj-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.tgj-shot-card {
  border: 1px solid var(--tgj-border-soft);
  border-radius: 7px;
  overflow: hidden;
  background: var(--tgj-bg);
  display: flex;
  flex-direction: column;
}

.tgj-shot-thumb {
  width: 100%;
  height: 82px;
  object-fit: cover;
  background: var(--tgj-card);
  display: block;
}

.tgj-shot-meta {
  padding: 5px 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 10.5px;
}

/* Forms */
.tgj-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.tgj-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.tgj-field.is-full {
  grid-column: 1 / -1;
}

.tgj-field label {
  font-size: 10.5px;
  color: var(--tgj-fg-2);
}

.tgj-input,
.tgj-select,
.tgj-textarea {
  width: 100%;
  border-radius: 6px;
  border: 1px solid var(--tgj-border);
  background: var(--tgj-bg);
  color: var(--tgj-fg);
  font-size: 12px;
  padding: 5px 7px;
  font-family: inherit;
  outline: none;
}

.tgj-input:focus,
.tgj-select:focus,
.tgj-textarea:focus {
  border-color: var(--tgj-accent);
}

.tgj-textarea {
  resize: vertical;
  min-height: 76px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
}

/* Empty & warnings */
.tgj-empty {
  text-align: center;
  padding: 18px 10px;
  color: var(--tgj-fg-3);
  font-size: 11.5px;
}

.tgj-warn-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tgj-warn-item {
  font-size: 11px;
  padding: 5px 8px;
  border-radius: 6px;
  background: var(--tgj-warn-bg);
  border: 1px solid rgba(217, 119, 6, 0.28);
  color: var(--tgj-warn);
}

.tgj-review-item {
  border-top: 1px solid var(--tgj-border-soft);
  padding-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tgj-review-item:first-of-type {
  border-top: none;
  padding-top: 0;
}

.tgj-review-title {
  font-size: 11.5px;
  font-weight: 600;
}

.tgj-review-body {
  font-size: 11px;
  color: var(--tgj-fg-2);
  white-space: pre-wrap;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* v0.2 Demo bar */
.tgj-demo-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 12px;
  font-size: 11px;
  background: var(--tgj-warn-bg);
  border-bottom: 1px solid rgba(217, 119, 6, 0.28);
  color: var(--tgj-warn);
  flex-shrink: 0;
}

/* v0.2 Empty-state Onboarding */
.tgj-onboard {
  border: 1px solid var(--tgj-border-soft);
  background: var(--tgj-card);
  border-radius: 10px;
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: center;
}

.tgj-onboard-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--tgj-fg);
}

.tgj-onboard-sub {
  font-size: 11.5px;
  color: var(--tgj-fg-2);
  line-height: 1.5;
}

.tgj-onboard-actions {
  display: flex;
  flex-direction: column;
  gap: 7px;
  text-align: left;
}

.tgj-onboard-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 11px;
  border-radius: 8px;
  border: 1px solid var(--tgj-border);
  background: var(--tgj-bg);
  color: var(--tgj-fg);
  cursor: pointer;
  text-align: left;
  transition: border-color 0.14s ease, background 0.14s ease;
}

.tgj-onboard-btn:hover {
  border-color: var(--tgj-accent);
  background: var(--tgj-accent-soft);
}

.tgj-onboard-icon {
  font-size: 17px;
  line-height: 1;
  flex-shrink: 0;
}

.tgj-onboard-btn-title {
  font-size: 12.5px;
  font-weight: 600;
}

.tgj-onboard-btn-desc {
  font-size: 10.5px;
  color: var(--tgj-fg-2);
}

.tgj-onboard-demo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding-top: 2px;
}

/* v0.2 Segmented switcher */
.tgj-seg {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3px;
  padding: 3px;
  border-radius: 8px;
  background: var(--tgj-card);
  border: 1px solid var(--tgj-border-soft);
}

.tgj-seg-2 {
  grid-template-columns: repeat(2, 1fr);
}

.tgj-seg-btn {
  height: 26px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--tgj-fg-2);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
  white-space: nowrap;
}

.tgj-seg-btn:hover {
  color: var(--tgj-fg);
}

.tgj-seg-btn.is-active {
  background: var(--tgj-bg);
  color: var(--tgj-accent);
  font-weight: 600;
  border-color: var(--tgj-border-soft);
}

/* v0.2 Badges */
.tgj-badge-ok {
  background: var(--tgj-down-bg);
  color: var(--tgj-down);
  border: 1px solid var(--tgj-down-border);
}

.tgj-badge-warn {
  background: var(--tgj-warn-bg);
  color: var(--tgj-warn);
  border: 1px solid rgba(217, 119, 6, 0.30);
}

.tgj-badge-up {
  background: var(--tgj-up-bg);
  color: var(--tgj-up);
  border: 1px solid var(--tgj-up-border);
}

/* v0.2 Button variants */
.tgj-btn-danger {
  color: var(--tgj-up);
  border-color: var(--tgj-up-border);
  background: var(--tgj-up-bg);
}

.tgj-btn-danger:hover:not(:disabled) {
  background: rgba(217, 48, 37, 0.18);
}

/* v0.2 Multi-screenshot queue */
.tgj-shot-queue {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  width: 100%;
}

.tgj-shot-queue-item {
  position: relative;
  border: 1px solid var(--tgj-border);
  border-radius: 6px;
  overflow: hidden;
  background: var(--tgj-card);
}

.tgj-shot-queue-thumb {
  width: 100%;
  height: 60px;
  object-fit: cover;
  display: block;
}

.tgj-shot-queue-name {
  font-size: 9.5px;
  color: var(--tgj-fg-2);
  padding: 2px 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tgj-shot-queue-remove {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  border: none;
  background: rgba(0, 0, 0, 0.62);
  color: #fff;
  font-size: 11px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}

.tgj-shot-actions {
  display: flex;
  gap: 4px;
  margin-top: 3px;
  flex-wrap: wrap;
}

/* v0.2 Prompt fallback box */
.tgj-prompt-box {
  border: 1px solid var(--tgj-border);
  background: var(--tgj-bg);
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* v0.2 Dry-run preview & column mapping */
.tgj-preview-card {
  border: 1px solid var(--tgj-accent);
  background: var(--tgj-bg);
  border-radius: 8px;
  padding: 9px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tgj-preview-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
  font-size: 11px;
}

.tgj-col-map-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

/* v0.2 Platform export guide */
.tgj-guide-box {
  border: 1px solid var(--tgj-border-soft);
  background: var(--tgj-bg);
  border-radius: 7px;
  padding: 8px 9px;
  font-size: 11px;
  color: var(--tgj-fg-2);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tgj-guide-steps {
  margin: 0;
  padding-left: 16px;
  line-height: 1.55;
}

/* v0.2 Recent imports list */
.tgj-import-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tgj-import-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 7px;
  border: 1px solid var(--tgj-border-soft);
  background: var(--tgj-bg);
}

.tgj-import-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tgj-import-title {
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* v0.2 Baseline holdings editable rows */
.tgj-hold-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tgj-hold-row {
  display: grid;
  grid-template-columns: 74px 1fr 64px 68px 22px;
  gap: 4px;
  align-items: center;
}

.tgj-hold-head {
  display: grid;
  grid-template-columns: 74px 1fr 64px 68px 22px;
  gap: 4px;
  font-size: 10px;
  color: var(--tgj-fg-3);
  padding: 0 2px;
}

.tgj-hold-row .tgj-input {
  padding: 4px 5px;
  font-size: 11.5px;
}

.tgj-hold-del {
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--tgj-fg-3);
  cursor: pointer;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tgj-hold-del:hover:not(:disabled) {
  background: var(--tgj-up-bg);
  color: var(--tgj-up);
}

.tgj-hold-del:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.tgj-look-head-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tgj-toggle-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid var(--tgj-border);
  background: var(--tgj-card);
  color: var(--tgj-fg-2);
  font-size: 11px;
  line-height: 1.2;
  cursor: pointer;
  user-select: none;
}

.tgj-toggle-chip:hover {
  border-color: var(--tgj-accent);
  color: var(--tgj-fg);
}

.tgj-toggle-chip input[type="checkbox"] {
  margin: 0;
  width: 12px;
  height: 12px;
  accent-color: var(--tgj-accent);
  cursor: pointer;
}

@media (max-width: 340px) {
  .tgj-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .tgj-two-col,
  .tgj-form-grid,
  .tgj-col-map-grid,
  .tgj-gallery {
    grid-template-columns: 1fr;
  }
  .tgj-shot-queue {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .tgj-hold-row,
  .tgj-hold-head {
    grid-template-columns: 60px 1fr 54px 58px 20px;
  }
}
`;

export function injectTougujiStyles(): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(STYLE_ELEMENT_ID);
  if (existing) return;
  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = TOUGUJI_CSS;
  document.head.appendChild(style);
}
