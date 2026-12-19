window.__ModuleLoader__.load({ id: "dsh-touguji", factory: (require) => {
  var module = { exports: {} };
  var exports = module.exports;
  Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);

// src/client/styles.ts
var STYLE_ELEMENT_ID = "dsh-touguji-styles";
var TOUGUJI_CSS = `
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
function injectTougujiStyles() {
  if (typeof document === "undefined") return;
  const existing = document.getElementById(STYLE_ELEMENT_ID);
  if (existing) return;
  const style = document.createElement("style");
  style.id = STYLE_ELEMENT_ID;
  style.textContent = TOUGUJI_CSS;
  document.head.appendChild(style);
}

// src/client/TougujiPanel.tsx
var import_react = require("react");

// src/client/api.ts
var API_BASE = "/plugins/dsh-touguji";
var ApiError = class extends Error {
  status;
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
};
async function requestJson(path, init = {}) {
  const headers = new Headers(init.headers);
  if (init.body !== void 0 && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "same-origin"
  });
  const text = await res.text();
  let data = void 0;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!res.ok) {
        throw new ApiError(text || `\u8BF7\u6C42\u5931\u8D25 (${res.status})`, res.status);
      }
      throw new ApiError("\u670D\u52A1\u7AEF\u8FD4\u56DE\u4E86\u65E0\u6548\u7684 JSON \u6570\u636E", res.status);
    }
  }
  if (!res.ok) {
    const errObj = data;
    const msg = errObj?.error || errObj?.message || `\u8BF7\u6C42\u5931\u8D25 (HTTP ${res.status})`;
    throw new ApiError(msg, res.status);
  }
  return data;
}
function buildQuery(params) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== void 0 && v !== "") {
      search.set(k, String(v));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
function fetchSummary(accountId) {
  return requestJson(
    `/summary${buildQuery({ account_id: accountId })}`
  );
}
function fetchCalendar(month, accountId) {
  return requestJson(
    `/calendar${buildQuery({ month, account_id: accountId })}`
  );
}
function fetchLookthrough(accountId) {
  return requestJson(
    `/lookthrough${buildQuery({ account_id: accountId })}`
  );
}
async function fetchScreenshots(category) {
  const cat = category && category !== "all" ? category : void 0;
  const raw = await requestJson(`/screenshots${buildQuery({ category: cat })}`);
  if (Array.isArray(raw)) return raw;
  return raw.screenshots ?? raw.items ?? raw.batches ?? [];
}
function getScreenshotUrl(id) {
  return `${API_BASE}/screenshot${buildQuery({ id })}`;
}
function recordTransaction(input) {
  return requestJson("/transactions", {
    method: "POST",
    body: JSON.stringify(input)
  });
}
function importTabular(payload) {
  return requestJson("/import/tabular", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
async function listImports() {
  const raw = await requestJson("/imports");
  if (Array.isArray(raw)) return raw;
  return raw.imports ?? raw.batches ?? raw.items ?? [];
}
function deleteImportBatch(id) {
  return requestJson(`/imports${buildQuery({ id })}`, {
    method: "DELETE"
  });
}
function saveHoldingsBatch(payload) {
  return requestJson("/snapshots/batch", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
function seedDemoPortfolio() {
  return requestJson("/demo/seed", {
    method: "POST",
    body: JSON.stringify({})
  });
}
function triggerScreenshotParse(payload) {
  return requestJson("/import/screenshot-parse", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
function importScreenshot(input) {
  return requestJson("/import/screenshot", {
    method: "POST",
    body: JSON.stringify(input)
  });
}
function syncQuotes() {
  return requestJson("/quotes/sync", {
    method: "POST",
    body: JSON.stringify({})
  });
}
async function fetchReviews() {
  const raw = await requestJson("/reviews");
  if (Array.isArray(raw)) return raw;
  return raw.reviews ?? raw.notes ?? raw.items ?? [];
}

// src/client/TougujiPanel.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var ASSET_TYPE_LABELS = {
  a_stock: "A\u80A1",
  etf: "ETF",
  otc_fund: "\u573A\u5916\u57FA\u91D1",
  convertible_bond: "\u53EF\u8F6C\u503A",
  hk_stock: "\u6E2F\u80A1",
  us_stock: "\u7F8E\u80A1",
  cash: "\u73B0\u91D1"
};
var TX_TYPE_LABELS = {
  buy: "\u4E70\u5165/\u7533\u8D2D",
  sell: "\u5356\u51FA/\u8D4E\u56DE",
  dividend: "\u73B0\u91D1\u5206\u7EA2",
  reinvest: "\u7EA2\u5229\u518D\u6295",
  deposit: "\u8F6C\u5165/\u5165\u91D1",
  withdraw: "\u8F6C\u51FA/\u51FA\u91D1",
  fee: "\u624B\u7EED\u8D39",
  split: "\u4EFD\u989D\u62C6\u5206",
  bonus_share: "\u9001\u8F6C\u80A1"
};
var SHOT_CATEGORY_LABELS = {
  all: "\u5168\u90E8",
  auto: "\u81EA\u52A8\u8BC6\u522B",
  holdings_snapshot: "\u6301\u4ED3\u5FEB\u7167",
  trade_order: "\u6210\u4EA4\u8BB0\u5F55",
  daily_pnl: "\u5F53\u65E5\u76C8\u4E8F",
  dividend: "\u5206\u7EA2\u6D3E\u606F",
  fund_detail: "\u57FA\u91D1\u8BE6\u60C5",
  other: "\u5176\u4ED6"
};
var SOURCE_TYPE_LABELS = {
  screenshot: "\u622A\u56FE",
  csv: "CSV",
  tsv: "TSV",
  json: "JSON",
  paste: "\u7C98\u8D34",
  manual: "\u624B\u5DE5"
};
var ALLOC_COLORS = [
  "#2563eb",
  "#d93025",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#06b6d4",
  "#64748b"
];
var COLUMN_MAP_FIELDS = [
  { key: "symbol", label: "\u4EE3\u7801" },
  { key: "tx_date", label: "\u65E5\u671F" },
  { key: "tx_type", label: "\u4EA4\u6613\u7C7B\u578B" },
  { key: "quantity", label: "\u6570\u91CF/\u4EFD\u989D" },
  { key: "price", label: "\u6210\u4EA4\u4EF7/\u51C0\u503C" },
  { key: "amount", label: "\u6210\u4EA4\u91D1\u989D" },
  { key: "fee", label: "\u624B\u7EED\u8D39" },
  { key: "name", label: "\u540D\u79F0" }
];
var PLATFORM_GUIDES = {
  ths: {
    label: "\u540C\u82B1\u987A",
    steps: [
      "\u6253\u5F00\u540C\u82B1\u987A PC \u7AEF\u6216\u5238\u5546\u7248\uFF0C\u8FDB\u5165\u300C\u67E5\u8BE2 \u2192 \u5386\u53F2\u4EA4\u5272\u5355 / \u8D44\u91D1\u80A1\u4EFD\u300D",
      "\u9009\u62E9\u8D77\u6B62\u65E5\u671F\u540E\u70B9\u51FB\u300C\u8F93\u51FA / \u5BFC\u51FA\u300D\uFF0C\u4FDD\u5B58\u4E3A CSV \u6216 TXT \u6587\u4EF6",
      "\u76F4\u63A5\u4E0A\u4F20\u5BFC\u51FA\u7684\u539F\u6587\u4EF6\uFF08\u81EA\u52A8\u65E0\u635F\u8BC6\u522B GB18030 \u7F16\u7801\uFF09"
    ]
  },
  eastmoney: {
    label: "\u4E1C\u65B9\u8D22\u5BCC",
    steps: [
      "\u6253\u5F00\u4E1C\u65B9\u8D22\u5BCC PC \u7AEF\u300C\u4EA4\u6613 \u2192 \u67E5\u8BE2 \u2192 \u5386\u53F2\u6210\u4EA4 / \u4EA4\u5272\u5355\u300D",
      "\u53F3\u952E\u5217\u8868\u9009\u62E9\u300C\u5BFC\u51FA\u5230 Excel/TXT\u300D\u6216\u70B9\u51FB\u5DE5\u5177\u680F\u300C\u5BFC\u51FA\u300D\u4FDD\u5B58\u4E3A CSV",
      "\u82E5\u4E3A .xlsx \u6587\u4EF6\uFF0C\u5728 Excel \u4E2D Ctrl+A \u5168\u9009\u590D\u5236\u540E\u7C98\u8D34\u5230\u4E0B\u65B9\u6587\u672C\u6846"
    ]
  },
  ttfund: {
    label: "\u5929\u5929\u57FA\u91D1",
    steps: [
      "\u5728\u7F51\u9875\u7248\u300C\u6211\u7684\u8D44\u4EA7 \u2192 \u4EA4\u6613\u8BB0\u5F55\u300D\u7B5B\u9009\u9700\u8981\u7684\u65F6\u95F4\u533A\u95F4",
      "\u9009\u4E2D\u8868\u683C\u5185\u5BB9\u590D\u5236\uFF0C\u76F4\u63A5\u7C98\u8D34\u5230\u4E0B\u65B9\u6587\u672C\u6846\uFF08\u81EA\u52A8\u8BC6\u522B TSV/CSV\uFF09",
      "\u6216\u622A\u56FE\u300C\u6211\u7684\u6301\u4ED3\u300D\u9875\u9762\uFF0C\u5207\u6362\u5230\u300C\u622A\u56FE\u5165\u8D26\u300D\u7C98\u8D34\u8BA9 AI \u8BC6\u522B"
    ]
  },
  alipay: {
    label: "\u652F\u4ED8\u5B9D",
    steps: [
      "\u6253\u5F00\u652F\u4ED8\u5B9D\u300C\u7406\u8D22 \u2192 \u57FA\u91D1 \u2192 \u6301\u6709\u300D\uFF0C\u6216\u300C\u8D26\u5355 \u2192 \u5F00\u5177\u4EA4\u6613\u6D41\u6C34\u8BC1\u660E\u300D",
      "\u624B\u673A\u7AEF\u6700\u5FEB\u6377\uFF1A\u622A\u53D6\u6301\u4ED3/\u6210\u4EA4\u8BE6\u60C5\u56FE\uFF0C\u5207\u6362\u5230\u300C\u622A\u56FE\u5165\u8D26\u300D\u76F4\u63A5\u7C98\u8D34",
      "\u4E5F\u53EF\u6309\u6807\u51C6 CSV \u6A21\u677F\u6574\u7406\u540E\u5BFC\u5165\uFF08\u70B9\u51FB\u53F3\u4FA7\u4E0B\u8F7D\u6A21\u677F\uFF09"
    ]
  }
};
var CSV_TEMPLATE_CONTENT = [
  "\u65E5\u671F,\u4EE3\u7801,\u540D\u79F0,\u4EA4\u6613\u7C7B\u578B,\u6570\u91CF,\u4EF7\u683C,\u91D1\u989D,\u624B\u7EED\u8D39,\u5907\u6CE8",
  "2026-11-15,600519,\u8D35\u5DDE\u8305\u53F0,\u4E70\u5165,100,1520.00,152000.00,25.00,\u5E95\u4ED3\u793A\u4F8B",
  "2026-11-20,510300,\u6CAA\u6DF1300ETF,\u4E70\u5165,2000,3.95,7900.00,5.00,\u5B9A\u6295",
  "2026-12-01,110011,\u6613\u65B9\u8FBE\u4F18\u8D28\u7CBE\u9009\u6DF7\u5408,\u7533\u8D2D,1000,4.85,4850.00,7.28,\u573A\u5916\u57FA\u91D1"
].join("\n");
var DEMO_BATCH_ID = "bat_demo_sample";
var POLL_INTERVAL_MS = 2500;
var POLL_MAX_MS = 6e4;
var FOCUS_REFRESH_THROTTLE_MS = 3e3;
var rowSeq = 1;
function createBaselineRow() {
  rowSeq += 1;
  return { id: `br-${rowSeq}`, symbol: "", name: "", quantity: "", cost_price: "" };
}
function currentMonthStr() {
  const now = /* @__PURE__ */ new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}
function todayStr() {
  const now = /* @__PURE__ */ new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function shiftMonth(month, delta) {
  const [yStr, mStr] = month.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return currentMonthStr();
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
}
function fmtMoney(val, signed = false) {
  if (val === null || val === void 0 || !Number.isFinite(val)) return "--";
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  if (signed) {
    if (val > 0) return `+${formatted}`;
    if (val < 0) return `-${formatted}`;
    return formatted;
  }
  return val < 0 ? `-${formatted}` : formatted;
}
function fmtCompactMoney(val) {
  const abs = Math.abs(val);
  const sign = val > 0 ? "+" : val < 0 ? "-" : "";
  if (abs >= 1e4) return `${sign}${(abs / 1e4).toFixed(1)}\u4E07`;
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}k`;
  return `${sign}${Math.round(abs)}`;
}
function fmtPct(val, signed = false) {
  if (val === null || val === void 0 || !Number.isFinite(val)) return "--";
  const sign = signed && val > 0 ? "+" : "";
  return `${sign}${val.toFixed(2)}%`;
}
function pnlClass(val) {
  if (val === null || val === void 0 || !Number.isFinite(val) || val === 0) {
    return "tgj-flat";
  }
  return val > 0 ? "tgj-up" : "tgj-down";
}
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25"));
    reader.readAsDataURL(file);
  });
}
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 32768;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}
function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}
function shortDate(dateStr) {
  if (!dateStr) return "";
  if (dateStr.length >= 10) return dateStr.slice(5, 10);
  return dateStr;
}
function IconChart() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "13", height: "13", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 3v18h18" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m7 14 4-4 4 3 5-6" })
  ] });
}
function IconCalendar() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "13", height: "13", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "3", y: "4", width: "18", height: "18", rx: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 2v4M8 2v4M3 10h18" })
  ] });
}
function IconLayers() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "13", height: "13", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "12 2 2 7 12 12 22 7 12 2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "2 17 12 22 22 17" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "2 12 12 17 22 12" })
  ] });
}
function IconUpload() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "13", height: "13", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "17 8 12 3 7 8" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", { x1: "12", y1: "3", x2: "12", y2: "15" })
  ] });
}
function IconRefresh() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M21 12a9 9 0 1 1-2.64-6.36" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "21 3 21 9 15 9" })
  ] });
}
function IconSync() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" }) });
}
function IconImage() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "8.5", cy: "8.5", r: "1.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "21 15 16 10 5 21" })
  ] });
}
function EquitySparkline({ points }) {
  if (points.length < 2) return null;
  const values = points.map((p) => p.net_value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 0.01;
  const w = 320;
  const h = 58;
  const pad = 4;
  const coords = points.map((p, i) => {
    const x = pad + i / (points.length - 1) * (w - pad * 2);
    const y = h - pad - (p.net_value - min) / span * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const lastVal = values[values.length - 1];
  const firstVal = values[0];
  const stroke = lastVal >= firstVal ? "#d93025" : "#188038";
  const fill = lastVal >= firstVal ? "rgba(217,48,37,0.10)" : "rgba(24,128,56,0.10)";
  const area = `${pad},${h - pad} ${coords.join(" ")} ${w - pad},${h - pad}`;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: `0 0 ${w} ${h}`, style: { width: "100%", height: 58, display: "block" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: area, fill }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "polyline",
      {
        fill: "none",
        stroke,
        strokeWidth: "2",
        strokeLinejoin: "round",
        strokeLinecap: "round",
        points: coords.join(" ")
      }
    )
  ] });
}
function TougujiPanel({
  sessionId,
  onReturnToChat
} = {}) {
  (0, import_react.useEffect)(() => {
    injectTougujiStyles();
  }, []);
  const [activeTab, setActiveTab] = (0, import_react.useState)("overview");
  const [importMode, setImportMode] = (0, import_react.useState)("screenshot");
  const [manualMode, setManualMode] = (0, import_react.useState)("baseline");
  const [banner, setBanner] = (0, import_react.useState)(null);
  const [summary, setSummary] = (0, import_react.useState)(null);
  const [reviews, setReviews] = (0, import_react.useState)([]);
  const [imports, setImports] = (0, import_react.useState)([]);
  const [loadingSummary, setLoadingSummary] = (0, import_react.useState)(false);
  const [syncingQuotes, setSyncingQuotes] = (0, import_react.useState)(false);
  const [seedingDemo, setSeedingDemo] = (0, import_react.useState)(false);
  const [confirmDeleteId, setConfirmDeleteId] = (0, import_react.useState)(null);
  const [deletingBatchId, setDeletingBatchId] = (0, import_react.useState)(null);
  const [month, setMonth] = (0, import_react.useState)(currentMonthStr);
  const [calendar, setCalendar] = (0, import_react.useState)(null);
  const [loadingCal, setLoadingCal] = (0, import_react.useState)(false);
  const [selectedDay, setSelectedDay] = (0, import_react.useState)(null);
  const [lookthrough, setLookthrough] = (0, import_react.useState)(null);
  const [loadingLook, setLoadingLook] = (0, import_react.useState)(false);
  const [showClosed, setShowClosed] = (0, import_react.useState)(false);
  const [showRiskWarnings, setShowRiskWarnings] = (0, import_react.useState)(() => {
    try {
      return window.localStorage.getItem("dsh_touguji_show_risk_warnings") === "1";
    } catch {
      return false;
    }
  });
  const [assetFilter, setAssetFilter] = (0, import_react.useState)("all");
  const [shotCategory, setShotCategory] = (0, import_react.useState)("auto");
  const [shotPlatform, setShotPlatform] = (0, import_react.useState)("");
  const [shotHint, setShotHint] = (0, import_react.useState)("");
  const [pendingShots, setPendingShots] = (0, import_react.useState)([]);
  const [isDragging, setIsDragging] = (0, import_react.useState)(false);
  const [uploadingShot, setUploadingShot] = (0, import_react.useState)(false);
  const [parsingBatchId, setParsingBatchId] = (0, import_react.useState)(null);
  const [fallbackPrompt, setFallbackPrompt] = (0, import_react.useState)(null);
  const [galleryFilter, setGalleryFilter] = (0, import_react.useState)("all");
  const [screenshots, setScreenshots] = (0, import_react.useState)([]);
  const shotInputRef = (0, import_react.useRef)(null);
  const pollTimerRef = (0, import_react.useRef)(null);
  const lastFocusRefreshRef = (0, import_react.useRef)(0);
  const [tabularText, setTabularText] = (0, import_react.useState)("");
  const [tabularFileBase64, setTabularFileBase64] = (0, import_react.useState)(null);
  const [tabularFilename, setTabularFilename] = (0, import_react.useState)(null);
  const [tabularSourceType, setTabularSourceType] = (0, import_react.useState)("paste");
  const [tabularPlatform, setTabularPlatform] = (0, import_react.useState)("");
  const [tabularPreview, setTabularPreview] = (0, import_react.useState)(null);
  const [columnOverrides, setColumnOverrides] = (0, import_react.useState)({});
  const [previewingTabular, setPreviewingTabular] = (0, import_react.useState)(false);
  const [importingTabular, setImportingTabular] = (0, import_react.useState)(false);
  const [isTabularDragging, setIsTabularDragging] = (0, import_react.useState)(false);
  const [openGuide, setOpenGuide] = (0, import_react.useState)(null);
  const tabularFileRef = (0, import_react.useRef)(null);
  const [baselineRows, setBaselineRows] = (0, import_react.useState)(() => [
    createBaselineRow(),
    createBaselineRow(),
    createBaselineRow()
  ]);
  const [baselinePlatform, setBaselinePlatform] = (0, import_react.useState)("");
  const [baselineDate, setBaselineDate] = (0, import_react.useState)(todayStr);
  const [savingBaseline, setSavingBaseline] = (0, import_react.useState)(false);
  const [txSymbol, setTxSymbol] = (0, import_react.useState)("");
  const [txName, setTxName] = (0, import_react.useState)("");
  const [txAssetType, setTxAssetType] = (0, import_react.useState)("auto");
  const [txType, setTxType] = (0, import_react.useState)("buy");
  const [txDate, setTxDate] = (0, import_react.useState)(todayStr);
  const [txQty, setTxQty] = (0, import_react.useState)("");
  const [txPrice, setTxPrice] = (0, import_react.useState)("");
  const [txAmount, setTxAmount] = (0, import_react.useState)("");
  const [txFee, setTxFee] = (0, import_react.useState)("");
  const [txPlatform, setTxPlatform] = (0, import_react.useState)("");
  const [txNote, setTxNote] = (0, import_react.useState)("");
  const [savingTx, setSavingTx] = (0, import_react.useState)(false);
  const stopPolling = (0, import_react.useCallback)(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);
  (0, import_react.useEffect)(() => stopPolling, [stopPolling]);
  const loadImportsList = (0, import_react.useCallback)(async () => {
    try {
      const list = await listImports();
      setImports(list);
    } catch {
    }
  }, []);
  const loadScreenshots = (0, import_react.useCallback)(async (filter) => {
    try {
      const list = await fetchScreenshots(filter);
      setScreenshots(list);
    } catch {
    }
  }, []);
  const loadSummary = (0, import_react.useCallback)(
    async (silent = false) => {
      if (!silent) setLoadingSummary(true);
      try {
        const [sumData, revData, impData] = await Promise.all([
          fetchSummary(),
          fetchReviews().catch(() => []),
          listImports().catch(() => [])
        ]);
        setSummary(sumData);
        setReviews(revData);
        setImports(impData);
      } catch (err) {
        if (!silent) {
          setBanner({
            kind: "err",
            text: err instanceof Error ? err.message : "\u52A0\u8F7D\u603B\u89C8\u5931\u8D25"
          });
        }
      } finally {
        if (!silent) setLoadingSummary(false);
      }
    },
    []
  );
  const loadCalendar = (0, import_react.useCallback)(async (targetMonth, silent = false) => {
    if (!silent) setLoadingCal(true);
    try {
      const cal = await fetchCalendar(targetMonth);
      setCalendar(cal);
      const firstActive = cal.days.find((d) => d.source !== "none" || d.tx_count > 0) ?? null;
      setSelectedDay(
        (prev) => prev && prev.date.startsWith(targetMonth) ? cal.days.find((d) => d.date === prev.date) ?? firstActive : firstActive
      );
    } catch (err) {
      if (!silent) {
        setBanner({
          kind: "err",
          text: err instanceof Error ? err.message : "\u52A0\u8F7D\u76C8\u4E8F\u65E5\u5386\u5931\u8D25"
        });
      }
    } finally {
      if (!silent) setLoadingCal(false);
    }
  }, []);
  const loadLookthrough = (0, import_react.useCallback)(async (silent = false) => {
    if (!silent) setLoadingLook(true);
    try {
      const report = await fetchLookthrough();
      setLookthrough(report);
    } catch (err) {
      if (!silent) {
        setBanner({
          kind: "err",
          text: err instanceof Error ? err.message : "\u52A0\u8F7D\u6301\u4ED3\u7A7F\u900F\u5931\u8D25"
        });
      }
    } finally {
      if (!silent) setLoadingLook(false);
    }
  }, []);
  (0, import_react.useEffect)(() => {
    void loadSummary();
    void loadScreenshots("all");
  }, [loadSummary, loadScreenshots]);
  (0, import_react.useEffect)(() => {
    if (activeTab === "calendar") {
      void loadCalendar(month);
    } else if (activeTab === "positions") {
      void loadLookthrough();
    } else if (activeTab === "import") {
      void loadScreenshots(galleryFilter);
      void loadImportsList();
    }
  }, [activeTab, month, galleryFilter, loadCalendar, loadLookthrough, loadScreenshots, loadImportsList]);
  (0, import_react.useEffect)(() => {
    const onFocus = () => {
      const now = Date.now();
      if (now - lastFocusRefreshRef.current < FOCUS_REFRESH_THROTTLE_MS) return;
      lastFocusRefreshRef.current = now;
      void loadSummary(true);
      void loadScreenshots(galleryFilter);
      if (activeTab === "calendar") void loadCalendar(month, true);
      if (activeTab === "positions") void loadLookthrough(true);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [activeTab, galleryFilter, month, loadCalendar, loadLookthrough, loadScreenshots, loadSummary]);
  const queueShotFiles = (0, import_react.useCallback)(async (files) => {
    const imageFiles = files.filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) {
      setBanner({ kind: "warn", text: "\u8BF7\u9009\u62E9\u56FE\u7247\u6587\u4EF6\uFF08PNG / JPG / WEBP / GIF\uFF09" });
      return;
    }
    try {
      const loaded = await Promise.all(
        imageFiles.map(async (file, idx) => ({
          id: `shot-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl: await readFileAsDataUrl(file),
          filename: file.name || `screenshot-${Date.now()}-${idx}.png`
        }))
      );
      setPendingShots((prev) => [...prev, ...loaded]);
      setActiveTab("import");
      setImportMode("screenshot");
      setBanner({
        kind: "ok",
        text: `\u5DF2\u52A0\u5165 ${loaded.length} \u5F20\u622A\u56FE\uFF0C\u70B9\u51FB\u300C\u5F52\u6863\u5E76\u8BA9 AI \u8BC6\u522B\u5165\u8D26\u300D\u5F00\u59CB\u5904\u7406\u3002`
      });
    } catch {
      setBanner({ kind: "err", text: "\u8BFB\u53D6\u56FE\u7247\u5931\u8D25" });
    }
  }, []);
  (0, import_react.useEffect)(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) imageFiles.push(file);
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        void queueShotFiles(imageFiles);
        return;
      }
      if (isEditableTarget(e.target)) return;
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [queueShotFiles]);
  const startParsePoll = (0, import_react.useCallback)(
    (batchId) => {
      stopPolling();
      const startedAt = Date.now();
      pollTimerRef.current = window.setInterval(() => {
        if (Date.now() - startedAt > POLL_MAX_MS) {
          stopPolling();
          return;
        }
        void (async () => {
          await loadSummary(true);
          try {
            const list = await fetchScreenshots(galleryFilter);
            setScreenshots(list);
            const target = list.find((s) => s.id === batchId);
            if (target && target.inserted_count > 0) {
              stopPolling();
              setBanner({
                kind: "ok",
                text: `AI \u8BC6\u522B\u5B8C\u6210\uFF1A\u5DF2\u5165\u5E93 ${target.inserted_count} \u6761\u8BB0\u5F55\uFF01`
              });
            }
          } catch {
          }
        })();
      }, POLL_INTERVAL_MS);
    },
    [galleryFilter, loadSummary, stopPolling]
  );
  const handleCopyPrompt = (0, import_react.useCallback)(async (text) => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
    }
    return false;
  }, []);
  const triggerParseForBatch = (0, import_react.useCallback)(
    async (batchId) => {
      setParsingBatchId(batchId);
      try {
        const res = await triggerScreenshotParse({
          batch_id: batchId,
          session_id: sessionId
        });
        if (res.queued) {
          setFallbackPrompt(null);
          setBanner({
            kind: "ok",
            text: "\u5DF2\u53D1\u9001\u8BC6\u522B\u6307\u4EE4\u5230\u5BF9\u8BDD\uFF0C\u6B63\u5728\u540E\u53F0\u7B49\u5F85 AI \u5165\u5E93\uFF08\u6700\u591A\u8F6E\u8BE2 60 \u79D2\uFF09..."
          });
          startParsePoll(batchId);
          onReturnToChat?.();
        } else {
          const copied = await handleCopyPrompt(res.prompt_text);
          setFallbackPrompt(res.prompt_text);
          setBanner({
            kind: "warn",
            text: copied ? "\u8BC6\u522B\u6307\u4EE4\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F\uFF0C\u5207\u56DE\u5BF9\u8BDD\u76F4\u63A5 Ctrl+V \u53D1\u9001\u5373\u53EF\u3002" : "\u65E0\u6CD5\u81EA\u52A8\u590D\u5236\u526A\u8D34\u677F\uFF0C\u8BF7\u4ECE\u4E0B\u65B9\u6587\u672C\u6846\u624B\u52A8\u590D\u5236\u8BC6\u522B\u6307\u4EE4\u53D1\u9001\u5230\u5BF9\u8BDD\u3002"
          });
        }
      } catch (err) {
        setBanner({
          kind: "err",
          text: err instanceof Error ? err.message : "\u53D1\u8D77 AI \u8BC6\u522B\u5931\u8D25"
        });
      } finally {
        setParsingBatchId(null);
      }
    },
    [handleCopyPrompt, onReturnToChat, sessionId, startParsePoll]
  );
  const handleUploadShots = async (andTriggerAi) => {
    if (pendingShots.length === 0) return;
    setUploadingShot(true);
    try {
      let lastBatchId = null;
      let dedupCount = 0;
      for (const shot of pendingShots) {
        const res = await importScreenshot({
          data_url: shot.dataUrl,
          filename: shot.filename,
          category: shotCategory === "auto" ? void 0 : shotCategory,
          platform: shotPlatform.trim() || void 0,
          hint_text: shotHint.trim() || void 0
        });
        lastBatchId = res.batch.id;
        if (res.deduplicated) dedupCount += 1;
      }
      const count = pendingShots.length;
      setPendingShots([]);
      setShotHint("");
      await Promise.all([loadScreenshots(galleryFilter), loadImportsList()]);
      if (andTriggerAi && lastBatchId) {
        await triggerParseForBatch(lastBatchId);
      } else {
        setBanner({
          kind: dedupCount === count ? "warn" : "ok",
          text: dedupCount > 0 ? `\u5DF2\u5F52\u6863 ${count} \u5F20\u622A\u56FE\uFF08\u5176\u4E2D ${dedupCount} \u5F20\u5DF2\u5B58\u5728\u53BB\u91CD\uFF09\u3002` : `\u5DF2\u5F52\u6863 ${count} \u5F20\u622A\u56FE\u3002\u53EF\u968F\u65F6\u70B9\u51FB\u300CAI \u8BC6\u522B\u300D\u6216\u300C\u5BF9\u7167\u624B\u5F55\u300D\u3002`
        });
      }
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "\u622A\u56FE\u5F52\u6863\u5931\u8D25"
      });
    } finally {
      setUploadingShot(false);
    }
  };
  const handleSyncQuotes = async () => {
    setSyncingQuotes(true);
    try {
      const res = await syncQuotes();
      const okCount = res.updated_count ?? res.updated?.length ?? 0;
      const failCount = res.failed_count ?? res.failed?.length ?? 0;
      setBanner({
        kind: failCount > 0 && okCount === 0 ? "warn" : "ok",
        text: `\u884C\u60C5\u540C\u6B65\u5B8C\u6210\uFF1A\u6210\u529F ${okCount} \u4E2A${failCount > 0 ? `\uFF0C\u8DF3\u8FC7/\u5931\u8D25 ${failCount} \u4E2A` : ""}\u3002`
      });
      await loadSummary();
      if (activeTab === "positions") await loadLookthrough();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "\u884C\u60C5\u540C\u6B65\u5931\u8D25"
      });
    } finally {
      setSyncingQuotes(false);
    }
  };
  const handleRefresh = async () => {
    await Promise.all([loadSummary(), loadScreenshots(galleryFilter)]);
    if (activeTab === "calendar") await loadCalendar(month);
    if (activeTab === "positions") await loadLookthrough();
  };
  const handleSeedDemo = async () => {
    setSeedingDemo(true);
    try {
      const res = await seedDemoPortfolio();
      setBanner({
        kind: "ok",
        text: res.deduplicated ? "\u793A\u4F8B\u8D26\u672C\u5DF2\u5C31\u7EEA\u3002" : `\u5DF2\u52A0\u8F7D\u793A\u4F8B\u8D26\u672C\uFF1A${res.inserted_tx} \u7B14\u6D41\u6C34\u3001${res.inserted_snapshots} \u6761\u5FEB\u7167\u3002`
      });
      await Promise.all([loadSummary(), loadScreenshots("all")]);
      if (activeTab === "calendar") await loadCalendar(month);
      if (activeTab === "positions") await loadLookthrough();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "\u52A0\u8F7D\u793A\u4F8B\u8D26\u672C\u5931\u8D25"
      });
    } finally {
      setSeedingDemo(false);
    }
  };
  const handleDeleteBatch = async (batchId) => {
    setDeletingBatchId(batchId);
    try {
      const res = await deleteImportBatch(batchId);
      setConfirmDeleteId(null);
      if (!res.ok) {
        setBanner({ kind: "warn", text: "\u672A\u627E\u5230\u8BE5\u5BFC\u5165\u6279\u6B21\uFF08\u53EF\u80FD\u5DF2\u88AB\u5220\u9664\uFF09\u3002" });
      } else {
        setBanner({
          kind: "ok",
          text: batchId === DEMO_BATCH_ID ? "\u5DF2\u6E05\u7A7A\u793A\u4F8B\u8D26\u672C\uFF0C\u73B0\u5728\u53EF\u4EE5\u5BFC\u5165\u4F60\u7684\u771F\u5B9E\u6570\u636E\u4E86\u3002" : `\u5DF2\u64A4\u56DE\u6279\u6B21\uFF1A\u5220\u9664 ${res.deleted_transactions} \u7B14\u6D41\u6C34\u3001${res.deleted_snapshots} \u6761\u5FEB\u7167\u3002`
        });
      }
      await Promise.all([loadSummary(), loadScreenshots(galleryFilter)]);
      if (activeTab === "calendar") await loadCalendar(month);
      if (activeTab === "positions") await loadLookthrough();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "\u64A4\u56DE\u6279\u6B21\u5931\u8D25"
      });
    } finally {
      setDeletingBatchId(null);
    }
  };
  const runTabularPreview = (0, import_react.useCallback)(
    async (opts) => {
      const hasFile = Boolean(opts.fileBase64);
      const trimmed = (opts.content ?? "").trim();
      if (!hasFile && !trimmed) {
        setBanner({ kind: "warn", text: "\u8BF7\u5148\u9009\u62E9\u8D26\u5355\u6587\u4EF6\u6216\u7C98\u8D34\u8D26\u5355\u6587\u672C" });
        return;
      }
      setPreviewingTabular(true);
      try {
        const preview = await importTabular({
          file_base64: opts.fileBase64 ?? void 0,
          content: opts.fileBase64 ? void 0 : trimmed,
          filename: opts.filename ?? void 0,
          source_type: opts.sourceType,
          platform: (opts.platform ?? "").trim() || void 0,
          dry_run: true,
          column_overrides: opts.overrides && Object.keys(opts.overrides).length > 0 ? opts.overrides : void 0
        });
        setTabularPreview(preview);
        if (preview.xlsx_detected) {
          setBanner({
            kind: "warn",
            text: preview.warnings[0] ?? "\u68C0\u6D4B\u5230\u4E8C\u8FDB\u5236 .xlsx \u6587\u4EF6\uFF0C\u8BF7\u5728 Excel \u4E2D Ctrl+A \u590D\u5236\u8868\u683C\u540E\u76F4\u63A5\u7C98\u8D34\uFF0C\u6216\u53E6\u5B58\u4E3A CSV \u540E\u4E0A\u4F20\u3002"
          });
        } else if (preview.row_count === 0) {
          setBanner({
            kind: "warn",
            text: "\u672A\u80FD\u89E3\u6790\u51FA\u6709\u6548\u6D41\u6C34\u884C\uFF0C\u8BF7\u68C0\u67E5\u5E73\u53F0/\u5217\u6620\u5C04\u6216\u67E5\u770B\u4E0B\u65B9\u8B66\u544A\u3002"
          });
        } else {
          setBanner(null);
        }
      } catch (err) {
        setBanner({
          kind: "err",
          text: err instanceof Error ? err.message : "\u89E3\u6790\u9884\u89C8\u5931\u8D25"
        });
      } finally {
        setPreviewingTabular(false);
      }
    },
    []
  );
  const handleTabularFile = async (file) => {
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const base64 = arrayBufferToBase64(buffer);
      const lower = file.name.toLowerCase();
      let srcType = "paste";
      if (lower.endsWith(".json")) srcType = "json";
      else if (lower.endsWith(".tsv")) srcType = "tsv";
      else if (lower.endsWith(".csv")) srcType = "csv";
      setTabularFileBase64(base64);
      setTabularFilename(file.name);
      setTabularSourceType(srcType);
      setColumnOverrides({});
      setTabularPreview(null);
      await runTabularPreview({
        fileBase64: base64,
        filename: file.name,
        sourceType: srcType,
        platform: tabularPlatform
      });
    } catch {
      setBanner({ kind: "err", text: "\u8BFB\u53D6\u8D26\u5355\u6587\u4EF6\u5931\u8D25" });
    }
  };
  const handleColumnOverrideChange = async (field, value) => {
    const next = { ...columnOverrides };
    if (value === "") {
      delete next[field];
    } else {
      next[field] = Number(value);
    }
    setColumnOverrides(next);
    await runTabularPreview({
      fileBase64: tabularFileBase64,
      filename: tabularFilename,
      content: tabularText,
      sourceType: tabularSourceType,
      platform: tabularPlatform,
      overrides: next
    });
  };
  const handleImportTabular = async () => {
    const hasFile = Boolean(tabularFileBase64);
    const content = tabularText.trim();
    if (!hasFile && !content) {
      setBanner({ kind: "warn", text: "\u8BF7\u5148\u9009\u62E9\u8D26\u5355\u6587\u4EF6\u6216\u7C98\u8D34\u8D26\u5355\u6587\u672C" });
      return;
    }
    setImportingTabular(true);
    try {
      const res = await importTabular({
        file_base64: tabularFileBase64 ?? void 0,
        content: tabularFileBase64 ? void 0 : content,
        filename: tabularFilename ?? void 0,
        source_type: tabularSourceType,
        platform: tabularPlatform.trim() || void 0,
        column_overrides: Object.keys(columnOverrides).length > 0 ? columnOverrides : void 0,
        auto_sync_quotes: true,
        dry_run: false
      });
      const maybeXlsx = res.xlsx_detected;
      if (maybeXlsx || res.inserted_tx === 0 && res.skipped_tx === 0) {
        setBanner({
          kind: "warn",
          text: res.warnings.length > 0 ? `\u672A\u5165\u5E93\u4EFB\u4F55\u6D41\u6C34\uFF1A${res.warnings[0]}` : "\u672A\u89E3\u6790\u5230\u53EF\u5165\u5E93\u7684\u6D41\u6C34\u884C\uFF0C\u5DF2\u4FDD\u7559\u539F\u5185\u5BB9\u4F9B\u4FEE\u6B63\u91CD\u8BD5\u3002"
        });
        return;
      }
      setBanner({
        kind: res.deduplicated ? "warn" : "ok",
        text: `\u5BFC\u5165\u5B8C\u6210\uFF08${res.detected_platform} / ${res.detected_encoding}\uFF09\uFF1A\u65B0\u589E ${res.inserted_tx} \u7B14\uFF0C\u8DF3\u8FC7 ${res.skipped_tx} \u7B14${res.warnings.length > 0 ? `\uFF0C\u63D0\u793A ${res.warnings.length} \u6761` : ""}\u3002`
      });
      setTabularText("");
      setTabularFileBase64(null);
      setTabularFilename(null);
      setTabularPreview(null);
      setColumnOverrides({});
      await loadSummary();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "\u8D26\u5355\u5BFC\u5165\u5931\u8D25"
      });
    } finally {
      setImportingTabular(false);
    }
  };
  const handleDownloadCsvTemplate = () => {
    const blob = new Blob([`\uFEFF${CSV_TEMPLATE_CONTENT}`], {
      type: "text/csv;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "touguji-template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  const updateBaselineRow = (id, field, value) => {
    setBaselineRows(
      (prev) => prev.map((row) => row.id === id ? { ...row, [field]: value } : row)
    );
  };
  const handleSaveBaseline = async (e) => {
    e.preventDefault();
    const valid = baselineRows.filter((r) => r.symbol.trim() && Number(r.quantity) > 0).map((r) => ({
      symbol: r.symbol.trim(),
      name: r.name.trim() || void 0,
      quantity: Number(r.quantity),
      cost_price: r.cost_price.trim() !== "" ? Number(r.cost_price) : void 0,
      snapshot_date: baselineDate || todayStr()
    }));
    if (valid.length === 0) {
      setBanner({ kind: "warn", text: "\u8BF7\u81F3\u5C11\u586B\u5199\u4E00\u884C\u6709\u6548\u7684\u300C\u4EE3\u7801\u300D\u548C\u5927\u4E8E 0 \u7684\u300C\u6570\u91CF\u300D" });
      return;
    }
    setSavingBaseline(true);
    try {
      const res = await saveHoldingsBatch({
        holdings: valid,
        platform: baselinePlatform.trim() || void 0,
        snapshot_date: baselineDate || todayStr(),
        auto_sync_quotes: true
      });
      const syncedCount = res.quote_sync?.updated_count ?? res.quote_sync?.updated?.length ?? 0;
      setBanner({
        kind: "ok",
        text: `\u5DF2\u4FDD\u5B58 ${res.inserted_snapshots} \u6761\u5E95\u4ED3\u6301\u4ED3${syncedCount > 0 ? `\uFF0C\u5E76\u81EA\u52A8\u540C\u6B65 ${syncedCount} \u4E2A\u6700\u65B0\u884C\u60C5` : ""}\u3002`
      });
      setBaselineRows([createBaselineRow(), createBaselineRow(), createBaselineRow()]);
      await loadSummary();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "\u4FDD\u5B58\u5E95\u4ED3\u5931\u8D25"
      });
    } finally {
      setSavingBaseline(false);
    }
  };
  const handleManualTx = async (e) => {
    e.preventDefault();
    if (!txSymbol.trim()) {
      setBanner({ kind: "warn", text: "\u8BF7\u586B\u5199\u6807\u7684\u4EE3\u7801\uFF08\u5982 600519 / 110011 / AAPL\uFF09" });
      return;
    }
    setSavingTx(true);
    try {
      const res = await recordTransaction({
        symbol: txSymbol.trim(),
        name: txName.trim() || void 0,
        asset_type: txAssetType === "auto" ? void 0 : txAssetType,
        tx_type: txType,
        tx_date: txDate || todayStr(),
        quantity: txQty ? Number(txQty) : void 0,
        price: txPrice ? Number(txPrice) : void 0,
        amount: txAmount ? Number(txAmount) : void 0,
        fee: txFee ? Number(txFee) : void 0,
        platform: txPlatform.trim() || void 0,
        note: txNote.trim() || void 0
      });
      setBanner({
        kind: res.deduplicated ? "warn" : "ok",
        text: res.deduplicated ? "\u8BE5\u7B14\u6D41\u6C34\u5DF2\u5B58\u5728\uFF08\u81EA\u52A8\u53BB\u91CD\uFF09\u3002" : "\u4EA4\u6613\u6D41\u6C34\u5DF2\u8BB0\u5F55\u3002"
      });
      setTxSymbol("");
      setTxName("");
      setTxQty("");
      setTxPrice("");
      setTxAmount("");
      setTxFee("");
      setTxNote("");
      await loadSummary();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "\u8BB0\u8D26\u5931\u8D25"
      });
    } finally {
      setSavingTx(false);
    }
  };
  const filteredPositions = (0, import_react.useMemo)(() => {
    if (!summary) return [];
    const base = showClosed ? summary.closed_positions : summary.positions;
    if (assetFilter === "all") return base;
    return base.filter((p) => p.asset_type === assetFilter);
  }, [summary, showClosed, assetFilter]);
  const calendarCells = (0, import_react.useMemo)(() => {
    if (!calendar) return [];
    const [y, m] = calendar.month.split("-").map(Number);
    const first = new Date(y, m - 1, 1);
    const offset = (first.getDay() + 6) % 7;
    const cells = Array.from({ length: offset }, () => null);
    for (const day of calendar.days) {
      cells.push(day);
    }
    return cells;
  }, [calendar]);
  const hasDemoBatch = (0, import_react.useMemo)(
    () => imports.some((b) => b.id === DEMO_BATCH_ID),
    [imports]
  );
  const isEmptyState = summary !== null && summary.positions.length === 0 && summary.closed_positions.length === 0 && screenshots.length === 0;
  const metrics = summary?.metrics;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-top", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-brand", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-brand-icon", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconChart, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-brand-title", children: "\u6295\u80A1\u57FA" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-brand-sub", children: summary ? `\u672C\u5730\u8D26\u672C \xB7 ${summary.as_of}` : "\u672C\u5730\u6295\u8D44\u8D26\u672C \xB7 \u9690\u79C1\u4E0D\u79BB\u673A" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-top-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            className: "tgj-btn tgj-btn-sm",
            onClick: () => void handleSyncQuotes(),
            disabled: syncingQuotes,
            title: "\u540C\u6B65\u6700\u65B0\u516C\u5F00\u51C0\u503C\u4E0E\u80A1\u4EF7",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconSync, {}),
              syncingQuotes ? "\u540C\u6B65\u4E2D" : "\u540C\u6B65\u884C\u60C5"
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            className: "tgj-btn tgj-btn-sm",
            onClick: () => void handleRefresh(),
            disabled: loadingSummary,
            title: "\u5237\u65B0\u6570\u636E",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconRefresh, {}),
              "\u5237\u65B0"
            ]
          }
        )
      ] })
    ] }),
    hasDemoBatch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-demo-bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5F53\u524D\u4E3A\u793A\u4F8B\u8D26\u672C\uFF08\u4EC5\u7528\u4E8E\u4F53\u9A8C\u754C\u9762\uFF09" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "tgj-btn tgj-btn-sm tgj-btn-danger",
          disabled: deletingBatchId === DEMO_BATCH_ID,
          onClick: () => void handleDeleteBatch(DEMO_BATCH_ID),
          children: deletingBatchId === DEMO_BATCH_ID ? "\u6E05\u7A7A\u4E2D..." : "\u4E00\u952E\u6E05\u7A7A"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-tabs", role: "tablist", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          role: "tab",
          className: `tgj-tab ${activeTab === "overview" ? "is-active" : ""}`,
          onClick: () => setActiveTab("overview"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconChart, {}),
            "\u603B\u89C8"
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          role: "tab",
          className: `tgj-tab ${activeTab === "calendar" ? "is-active" : ""}`,
          onClick: () => setActiveTab("calendar"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconCalendar, {}),
            "\u65E5\u5386"
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          role: "tab",
          className: `tgj-tab ${activeTab === "positions" ? "is-active" : ""}`,
          onClick: () => setActiveTab("positions"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconLayers, {}),
            "\u6301\u4ED3"
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          role: "tab",
          className: `tgj-tab ${activeTab === "import" ? "is-active" : ""}`,
          onClick: () => setActiveTab("import"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconUpload, {}),
            "\u5BFC\u5165"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-body", children: [
      banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `tgj-banner is-${banner.kind}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: banner.text }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: "tgj-banner-close",
            onClick: () => setBanner(null),
            "aria-label": "\u5173\u95ED\u63D0\u793A",
            children: "\xD7"
          }
        )
      ] }),
      activeTab === "overview" && isEmptyState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-onboard", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-title", children: "\u6B22\u8FCE\u4F7F\u7528\u6295\u80A1\u57FA\u672C\u5730\u8D26\u672C" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-sub", children: "\u6240\u6709\u6301\u4ED3\u4E0E\u6D41\u6C34\u4EC5\u4FDD\u5B58\u5728\u672C\u5730\uFF0C\u9009\u4E00\u79CD\u65B9\u5F0F\u5F00\u59CB\u8BB0\u8D26\uFF08\u4EFB\u610F\u9875\u9762\u53EF\u968F\u65F6 Ctrl+V \u7C98\u8D34\u622A\u56FE\uFF09\uFF1A" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-onboard-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              className: "tgj-onboard-btn",
              onClick: () => {
                setActiveTab("import");
                setImportMode("screenshot");
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-onboard-icon", "aria-hidden": "true", children: "\u{1F4F7}" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-btn-title", children: "\u4F20\u6301\u4ED3 / \u6210\u4EA4\u622A\u56FE" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-btn-desc", children: "\u652F\u6301\u591A\u56FE\u3001\u62D6\u62FD\u4E0E\u5168\u5C40 Ctrl+V\uFF0C\u5F52\u6863\u540E\u4EA4\u7531 AI \u8BC6\u522B\u5165\u8D26" })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              className: "tgj-onboard-btn",
              onClick: () => {
                setActiveTab("import");
                setImportMode("tabular");
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-onboard-icon", "aria-hidden": "true", children: "\u{1F4C4}" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-btn-title", children: "\u5BFC\u5165\u5238\u5546\u4EA4\u5272\u5355" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-btn-desc", children: "\u65E0\u635F\u652F\u6301 GB18030 CSV/TXT\uFF0C\u5148\u9884\u89C8\u6821\u9A8C\u518D\u5165\u5E93\uFF0C\u53EF\u968F\u65F6\u64A4\u56DE" })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              className: "tgj-onboard-btn",
              onClick: () => {
                setActiveTab("import");
                setImportMode("manual");
                setManualMode("baseline");
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-onboard-icon", "aria-hidden": "true", children: "\u26A1" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-btn-title", children: "15 \u79D2\u5F55\u5F53\u524D\u5E95\u4ED3" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-btn-desc", children: "\u76F4\u63A5\u586B\u5165\u4EE3\u7801\u3001\u6570\u91CF\u4E0E\u6210\u672C\u4EF7\uFF0C\u4FDD\u5B58\u540E\u81EA\u52A8\u540C\u6B65\u6700\u65B0\u884C\u60C5" })
                ] })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-onboard-demo", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: "tgj-btn",
            disabled: seedingDemo,
            onClick: () => void handleSeedDemo(),
            children: seedingDemo ? "\u751F\u6210\u4E2D..." : "\u5148\u4F53\u9A8C\u793A\u4F8B\u8D26\u672C"
          }
        ) })
      ] }),
      activeTab === "overview" && !isEmptyState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-hero-kpi", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-hero-top", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-hero-label", children: "\u603B\u8D44\u4EA7 (CNY)" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-hero-val tgj-num", children: summary ? fmtMoney(summary.total_assets) : loadingSummary ? "\u52A0\u8F7D\u4E2D..." : "--" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { textAlign: "right" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-hero-label", children: "\u7D2F\u8BA1\u76C8\u4E8F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  className: `tgj-num ${pnlClass(summary?.total_pnl)}`,
                  style: { fontSize: 16, fontWeight: 700 },
                  children: summary ? fmtMoney(summary.total_pnl, true) : "--"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  className: `tgj-num ${pnlClass(summary?.total_return_pct)}`,
                  style: { fontSize: 11, fontWeight: 600 },
                  children: summary ? fmtPct(summary.total_return_pct, true) : "--"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u4ECA\u65E5\u76C8\u4E8F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-kpi-val tgj-num ${pnlClass(summary?.daily_pnl)}`, children: summary ? fmtMoney(summary.daily_pnl, true) : "--" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "XIRR \u5E74\u5316" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-kpi-val tgj-num ${pnlClass(metrics?.xirr_pct)}`, children: fmtPct(metrics?.xirr_pct, true) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u6700\u5927\u56DE\u64A4" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-kpi-val tgj-num ${metrics && metrics.max_drawdown_pct < 0 ? "tgj-down" : "tgj-flat"}`, children: metrics ? fmtPct(metrics.max_drawdown_pct) : "--" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u80DC\u7387" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-val tgj-num", children: fmtPct(metrics?.win_rate_pct) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u5206\u7EA2\u6536\u5165" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-val tgj-num tgj-up", children: summary ? fmtMoney(summary.dividend_income) : "--" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u73B0\u91D1\u4F59\u989D" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-val tgj-num", children: summary ? fmtMoney(summary.cash_balance) : "--" })
            ] })
          ] })
        ] }),
        summary && summary.equity_curve.length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u51C0\u503C\u66F2\u7EBF (TWR)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-muted tgj-num ${pnlClass(metrics?.twr_pct)}`, children: fmtPct(metrics?.twr_pct, true) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EquitySparkline, { points: summary.equity_curve })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u8D44\u4EA7\u914D\u7F6E" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-faint tgj-num", children: summary ? `${summary.positions.length} \u4E2A\u6301\u4ED3` : "" })
          ] }),
          summary && summary.allocations_by_type.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-alloc-bar", children: summary.allocations_by_type.map((slice, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "div",
              {
                className: "tgj-alloc-seg",
                style: {
                  width: `${Math.max(slice.pct, 0.5)}%`,
                  background: ALLOC_COLORS[idx % ALLOC_COLORS.length]
                },
                title: `${slice.label}: ${fmtPct(slice.pct)}`
              },
              slice.key
            )) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-alloc-legend", children: summary.allocations_by_type.map((slice, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "span",
                {
                  className: "tgj-dot",
                  style: { background: ALLOC_COLORS[idx % ALLOC_COLORS.length] }
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: slice.label }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-muted", children: fmtPct(slice.pct) })
            ] }, slice.key)) })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-empty", children: "\u6682\u65E0\u6301\u4ED3\u6570\u636E\uFF0C\u524D\u5F80\u300C\u5BFC\u5165\u300D\u5F55\u5165\u8D26\u5355\u6216\u622A\u56FE" })
        ] }),
        summary && (summary.top_gainers.length > 0 || summary.top_losers.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-two-col", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title tgj-up", children: "\u76C8\u5229\u699C" }),
            summary.top_gainers.slice(0, 4).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-mover-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-mover-name", title: p.name, children: p.name }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-up", style: { fontWeight: 600 }, children: fmtCompactMoney(p.total_pnl) })
            ] }, `${p.account_id}-${p.symbol}`)),
            summary.top_gainers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-faint", children: "\u6682\u65E0" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title tgj-down", children: "\u4E8F\u635F\u699C" }),
            summary.top_losers.slice(0, 4).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-mover-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-mover-name", title: p.name, children: p.name }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-down", style: { fontWeight: 600 }, children: fmtCompactMoney(p.total_pnl) })
            ] }, `${p.account_id}-${p.symbol}`)),
            summary.top_losers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-faint", children: "\u6682\u65E0" })
          ] })
        ] }),
        reviews.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u6700\u8FD1 AI \u590D\u76D8" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-faint", children: [
              reviews.length,
              " \u7BC7"
            ] })
          ] }),
          reviews.slice(0, 3).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-review-item", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-review-title", children: [
              "[",
              r.period,
              "] ",
              r.title
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-review-body", children: r.content })
          ] }, r.id))
        ] })
      ] }),
      activeTab === "calendar" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-cal-nav", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: "tgj-btn tgj-btn-sm",
                onClick: () => setMonth((m) => shiftMonth(m, -1)),
                children: "\u4E0A\u6708"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                type: "month",
                className: "tgj-cal-month-input tgj-num",
                value: month,
                onChange: (e) => {
                  if (e.target.value) setMonth(e.target.value);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: "tgj-btn tgj-btn-sm",
                onClick: () => setMonth((m) => shiftMonth(m, 1)),
                children: "\u4E0B\u6708"
              }
            )
          ] }),
          calendar && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-cal-summary", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u672C\u6708\u76C8\u4E8F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-kpi-val tgj-num ${pnlClass(calendar.total_pnl)}`, children: fmtMoney(calendar.total_pnl, true) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u7EA2 / \u7EFF\u5929\u6570" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi-val tgj-num", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-up", children: calendar.positive_days }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-faint", children: " / " }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-down", children: calendar.negative_days })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u6700\u4F73\u5355\u65E5" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-kpi-val tgj-num ${pnlClass(calendar.best_day?.daily_pnl)}`, children: calendar.best_day ? fmtCompactMoney(calendar.best_day.daily_pnl) : "--" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-cal-weekdays", children: ["\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u65E5"].map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: w }, w)) }),
            loadingCal && !calendar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-empty", children: "\u52A0\u8F7D\u65E5\u5386\u4E2D..." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-cal-grid", children: calendarCells.map((cell, idx) => {
              if (!cell) {
                return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-cal-cell is-empty" }, `empty-${idx}`);
              }
              const dayNum = Number(cell.date.slice(8, 10));
              const tone = cell.daily_pnl > 0 ? "is-up" : cell.daily_pnl < 0 ? "is-down" : "";
              const isSel = selectedDay?.date === cell.date;
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "button",
                {
                  type: "button",
                  className: `tgj-cal-cell ${tone} ${isSel ? "is-selected" : ""}`,
                  onClick: () => setSelectedDay(cell),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-cal-day tgj-num", children: dayNum }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `tgj-cal-pnl tgj-num ${pnlClass(cell.daily_pnl)}`, children: cell.source !== "none" || cell.daily_pnl !== 0 ? fmtCompactMoney(cell.daily_pnl) : cell.tx_count > 0 ? `${cell.tx_count}\u7B14` : "" })
                  ]
                },
                cell.date
              );
            }) })
          ] })
        ] }),
        selectedDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-title tgj-num", children: [
              selectedDay.date,
              " \u5F53\u65E5\u660E\u7EC6"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge", children: selectedDay.source === "snapshot" ? "\u5B9E\u76D8\u5FEB\u7167" : selectedDay.source === "derived" ? "\u51C0\u503C\u63A8\u7B97" : "\u65E0\u6536\u76CA\u8BB0\u5F55" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u5F53\u65E5\u76C8\u4E8F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-kpi-val tgj-num ${pnlClass(selectedDay.daily_pnl)}`, children: fmtMoney(selectedDay.daily_pnl, true) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u5F53\u65E5\u6536\u76CA\u7387" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `tgj-kpi-val tgj-num ${pnlClass(selectedDay.daily_return_pct)}`, children: fmtPct(selectedDay.daily_return_pct, true) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-kpi", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-label", children: "\u4EA4\u6613\u7B14\u6570" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-kpi-val tgj-num", children: selectedDay.tx_count })
            ] })
          ] })
        ] })
      ] }),
      activeTab === "positions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-head", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-pills", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "button",
              {
                type: "button",
                className: `tgj-pill ${!showClosed ? "is-active" : ""}`,
                onClick: () => setShowClosed(false),
                children: [
                  "\u6301\u4ED3\u4E2D (",
                  summary?.positions.length ?? 0,
                  ")"
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "button",
              {
                type: "button",
                className: `tgj-pill ${showClosed ? "is-active" : ""}`,
                onClick: () => setShowClosed(true),
                children: [
                  "\u5DF2\u6E05\u4ED3 (",
                  summary?.closed_positions.length ?? 0,
                  ")"
                ]
              }
            )
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-pills", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: `tgj-pill ${assetFilter === "all" ? "is-active" : ""}`,
                onClick: () => setAssetFilter("all"),
                children: "\u5168\u90E8"
              }
            ),
            Object.keys(ASSET_TYPE_LABELS).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: `tgj-pill ${assetFilter === t ? "is-active" : ""}`,
                onClick: () => setAssetFilter(t),
                children: ASSET_TYPE_LABELS[t]
              },
              t
            ))
          ] }),
          filteredPositions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-empty", children: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u6807\u7684" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-table-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { className: "tgj-table", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u540D\u79F0 / \u4EE3\u7801" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u5E02\u503C" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: showClosed ? "\u5DF2\u5B9E\u73B0\u76C8\u4E8F" : "\u76C8\u4E8F / %" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u5360\u6BD4" })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filteredPositions.map((p) => {
              const pnl = showClosed ? p.realized_pnl : p.total_pnl;
              const isCostFallback = !showClosed && p.price_source === "cost";
              const isNavSynced = !showClosed && p.price_source === "nav_cache" && Boolean(p.price_date);
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-pos-name", title: p.name, children: p.name }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-pos-sub tgj-num", style: { flexWrap: "wrap" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.symbol }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge", children: ASSET_TYPE_LABELS[p.asset_type] }),
                    isCostFallback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge tgj-badge-warn", children: "\u6210\u672C\u4EF7\u515C\u5E95" }),
                    isNavSynced && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge", title: `\u884C\u60C5\u65E5\u671F ${p.price_date}`, children: shortDate(p.price_date) })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "tgj-num", children: fmtMoney(p.market_value) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { className: `tgj-num ${pnlClass(pnl)}`, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600 }, children: fmtMoney(pnl, true) }),
                  !showClosed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 10 }, children: fmtPct(p.unrealized_pnl_pct, true) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "tgj-num tgj-muted", children: fmtPct(p.weight_pct) })
              ] }, `${p.account_id}-${p.symbol}-${p.closed ? "c" : "o"}`);
            }) })
          ] }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u5E95\u5C42\u6301\u4ED3\u7A7F\u900F" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-look-head-right", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-faint tgj-num", children: lookthrough ? `CR5 ${fmtPct(lookthrough.cr5_pct)} \xB7 CR10 ${fmtPct(lookthrough.cr10_pct)}` : "" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "tgj-toggle-chip", title: "\u5F00\u542F\u540E\u663E\u793A\u5355\u4E00\u6807\u7684\u3001\u524D\u4E94\u5927\u53CA\u5355\u4E00\u884C\u4E1A\u96C6\u4E2D\u5EA6\u8B66\u6212\u63D0\u793A", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: showRiskWarnings,
                    onChange: (e) => {
                      const next = e.target.checked;
                      setShowRiskWarnings(next);
                      try {
                        window.localStorage.setItem("dsh_touguji_show_risk_warnings", next ? "1" : "0");
                      } catch {
                      }
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u8B66\u6212\u63D0\u793A" })
              ] })
            ] })
          ] }),
          loadingLook && !lookthrough ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-empty", children: "\u5206\u6790\u4E2D..." }) : lookthrough && lookthrough.total_assets > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-alloc-bar", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  className: "tgj-alloc-seg",
                  style: { width: `${lookthrough.equity_pct}%`, background: "#d93025" },
                  title: `\u80A1\u7968 ${fmtPct(lookthrough.equity_pct)}`
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  className: "tgj-alloc-seg",
                  style: { width: `${lookthrough.bond_pct}%`, background: "#2563eb" },
                  title: `\u503A\u5238 ${fmtPct(lookthrough.bond_pct)}`
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  className: "tgj-alloc-seg",
                  style: { width: `${lookthrough.cash_pct}%`, background: "#10b981" },
                  title: `\u73B0\u91D1 ${fmtPct(lookthrough.cash_pct)}`
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  className: "tgj-alloc-seg",
                  style: { width: `${lookthrough.other_pct}%`, background: "#94a3b8" },
                  title: `\u5176\u4ED6 ${fmtPct(lookthrough.other_pct)}`
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-alloc-legend", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-legend-item", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-dot", style: { background: "#d93025" } }),
                "\u80A1\u7968 ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-muted", children: fmtPct(lookthrough.equity_pct) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-legend-item", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-dot", style: { background: "#2563eb" } }),
                "\u503A\u5238 ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-muted", children: fmtPct(lookthrough.bond_pct) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-legend-item", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-dot", style: { background: "#10b981" } }),
                "\u73B0\u91D1 ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-muted", children: fmtPct(lookthrough.cash_pct) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-legend-item", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-dot", style: { background: "#94a3b8" } }),
                "\u5176\u4ED6 ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-muted", children: fmtPct(lookthrough.other_pct) })
              ] })
            ] }),
            showRiskWarnings && lookthrough.warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-warn-list", children: lookthrough.warnings.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-warn-item", children: [
              "\u26A0 ",
              w
            ] }, i)) }),
            lookthrough.sectors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-muted", style: { fontWeight: 600 }, children: "\u884C\u4E1A\u66B4\u9732" }),
              lookthrough.sectors.slice(0, 8).map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-bar-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: sec.label }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-bar-track", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "div",
                  {
                    className: "tgj-bar-fill",
                    style: { width: `${Math.min(100, Math.max(sec.pct, 1))}%` }
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-num tgj-muted", style: { textAlign: "right" }, children: fmtPct(sec.pct) })
              ] }, sec.key))
            ] })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-empty", children: "\u6682\u65E0\u8DB3\u591F\u7684\u6301\u4ED3\u7A7F\u900F\u6570\u636E" })
        ] })
      ] }),
      activeTab === "import" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-seg", role: "tablist", "aria-label": "\u5BFC\u5165\u65B9\u5F0F", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              role: "tab",
              className: `tgj-seg-btn ${importMode === "screenshot" ? "is-active" : ""}`,
              onClick: () => setImportMode("screenshot"),
              children: "\u622A\u56FE\u5165\u8D26"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              role: "tab",
              className: `tgj-seg-btn ${importMode === "tabular" ? "is-active" : ""}`,
              onClick: () => setImportMode("tabular"),
              children: "\u8D26\u5355\u5BFC\u5165"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              role: "tab",
              className: `tgj-seg-btn ${importMode === "manual" ? "is-active" : ""}`,
              onClick: () => setImportMode("manual"),
              children: "\u5F55\u5E95\u4ED3\xB7\u8BB0\u4E00\u7B14"
            }
          )
        ] }),
        importMode === "screenshot" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u622A\u56FE\u5165\u8D26" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-faint", children: "\u5168\u5C40 Ctrl+V / \u591A\u56FE\u62D6\u62FD" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "div",
              {
                className: `tgj-dropzone ${isDragging ? "is-drag" : ""}`,
                onClick: () => shotInputRef.current?.click(),
                onDragOver: (e) => {
                  e.preventDefault();
                  setIsDragging(true);
                },
                onDragLeave: () => setIsDragging(false),
                onDrop: (e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void queueShotFiles(Array.from(e.dataTransfer.files ?? []));
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      ref: shotInputRef,
                      type: "file",
                      accept: "image/*",
                      multiple: true,
                      style: { display: "none" },
                      onChange: (e) => {
                        const list = Array.from(e.target.files ?? []);
                        e.target.value = "";
                        if (list.length > 0) void queueShotFiles(list);
                      }
                    }
                  ),
                  pendingShots.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "div",
                    {
                      className: "tgj-shot-queue",
                      onClick: (e) => e.stopPropagation(),
                      children: pendingShots.map((shot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-shot-queue-item", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          "img",
                          {
                            src: shot.dataUrl,
                            alt: shot.filename,
                            className: "tgj-shot-queue-thumb"
                          }
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          "button",
                          {
                            type: "button",
                            className: "tgj-shot-queue-remove",
                            "aria-label": "\u79FB\u9664",
                            onClick: () => setPendingShots((prev) => prev.filter((s) => s.id !== shot.id)),
                            children: "\xD7"
                          }
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-shot-queue-name", children: shot.filename })
                      ] }, shot.id))
                    }
                  ) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconImage, {}),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 500 }, children: "\u70B9\u51FB\u591A\u9009\u3001\u62D6\u62FD\u6216\u4EFB\u610F\u9875\u9762 Ctrl+V \u7C98\u8D34\u622A\u56FE" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-faint", children: "\u6301\u4ED3 / \u6210\u4EA4 / \u5F53\u65E5\u76C8\u4E8F / \u5206\u7EA2 \u81EA\u52A8\u5206\u7C7B\u5F52\u6863" })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-form-grid", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u622A\u56FE\u5206\u7C7B" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "tgj-select",
                    value: shotCategory,
                    onChange: (e) => setShotCategory(e.target.value),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "auto", children: "\u81EA\u52A8\u8BC6\u522B" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "holdings_snapshot", children: "\u6301\u4ED3\u5FEB\u7167" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "trade_order", children: "\u6210\u4EA4\u8BB0\u5F55" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "daily_pnl", children: "\u5F53\u65E5\u76C8\u4E8F" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "dividend", children: "\u5206\u7EA2\u6D3E\u606F" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "fund_detail", children: "\u57FA\u91D1\u8BE6\u60C5" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "other", children: "\u5176\u4ED6" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u5E73\u53F0 (\u53EF\u9009)" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "tgj-input",
                    placeholder: "\u5982 \u652F\u4ED8\u5B9D / \u5929\u5929\u57FA\u91D1 / \u540C\u82B1\u987A",
                    value: shotPlatform,
                    onChange: (e) => setShotPlatform(e.target.value)
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field is-full", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u8BF4\u660E / \u5907\u6CE8 (\u8F85\u52A9\u5206\u7C7B)" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "tgj-input",
                    placeholder: "\u5982 2026-12 \u652F\u4ED8\u5B9D\u57FA\u91D1\u6301\u4ED3",
                    value: shotHint,
                    onChange: (e) => setShotHint(e.target.value)
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6, justifyContent: "flex-end", flexWrap: "wrap" }, children: [
              pendingShots.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "tgj-btn",
                  onClick: () => setPendingShots([]),
                  children: "\u6E05\u7A7A\u961F\u5217"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "tgj-btn",
                  disabled: pendingShots.length === 0 || uploadingShot,
                  onClick: () => void handleUploadShots(false),
                  children: "\u4EC5\u5F52\u6863"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "tgj-btn tgj-btn-primary",
                  disabled: pendingShots.length === 0 || uploadingShot || parsingBatchId !== null,
                  onClick: () => void handleUploadShots(true),
                  children: uploadingShot ? "\u5F52\u6863\u4E2D..." : pendingShots.length > 1 ? `\u5F52\u6863(${pendingShots.length})\u5E76\u8BA9 AI \u8BC6\u522B\u5165\u8D26` : "\u5F52\u6863\u5E76\u8BA9 AI \u8BC6\u522B\u5165\u8D26"
                }
              )
            ] }),
            fallbackPrompt !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-prompt-box", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-muted", style: { fontWeight: 600 }, children: "\u590D\u5236\u4EE5\u4E0B\u6307\u4EE4\u53D1\u9001\u5230\u5BF9\u8BDD\u5373\u53EF\u5165\u5E93" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 4 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tgj-btn tgj-btn-sm",
                      onClick: () => {
                        void handleCopyPrompt(fallbackPrompt).then((ok) => {
                          setBanner({
                            kind: ok ? "ok" : "warn",
                            text: ok ? "\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F" : "\u8BF7\u5168\u9009\u4E0B\u65B9\u6587\u672C\u624B\u52A8\u590D\u5236"
                          });
                        });
                      },
                      children: "\u590D\u5236"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tgj-btn tgj-btn-sm",
                      onClick: () => setFallbackPrompt(null),
                      children: "\u5173\u95ED"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "textarea",
                {
                  className: "tgj-textarea",
                  readOnly: true,
                  value: fallbackPrompt,
                  onFocus: (e) => e.currentTarget.select()
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u622A\u56FE\u5F52\u6863\u5899" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-faint tgj-num", children: [
                screenshots.length,
                " \u5F20"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-pills", children: [
              "all",
              "holdings_snapshot",
              "trade_order",
              "daily_pnl",
              "dividend",
              "fund_detail"
            ].map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: `tgj-pill ${galleryFilter === cat ? "is-active" : ""}`,
                onClick: () => setGalleryFilter(cat),
                children: SHOT_CATEGORY_LABELS[cat]
              },
              cat
            )) }),
            screenshots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-empty", children: "\u6682\u65E0\u5F52\u6863\u622A\u56FE" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-gallery", children: screenshots.map((shot) => {
              const cat = shot.category ?? "other";
              const isParsed = shot.inserted_count > 0;
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-shot-card", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "img",
                  {
                    className: "tgj-shot-thumb",
                    src: getScreenshotUrl(shot.id),
                    alt: shot.filename ?? shot.id,
                    loading: "lazy"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-shot-meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", gap: 4, alignItems: "center" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge", children: SHOT_CATEGORY_LABELS[cat] ?? cat }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "span",
                      {
                        className: `tgj-badge tgj-num ${isParsed ? "tgj-badge-ok" : "tgj-badge-warn"}`,
                        children: isParsed ? `\u5DF2\u5165\u5E93 ${shot.inserted_count}` : "\u5F85\u8BC6\u522B"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-faint tgj-num", children: [
                    shot.created_at.slice(0, 10),
                    " \xB7 ",
                    shot.platform || "\u901A\u7528"
                  ] }),
                  !isParsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-shot-actions", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "tgj-btn tgj-btn-sm tgj-btn-primary",
                        disabled: parsingBatchId === shot.id,
                        onClick: () => void triggerParseForBatch(shot.id),
                        children: parsingBatchId === shot.id ? "\u53D1\u9001\u4E2D" : "AI \u8BC6\u522B"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "tgj-btn tgj-btn-sm",
                        onClick: () => {
                          setImportMode("manual");
                          setManualMode("baseline");
                        },
                        children: "\u5BF9\u7167\u624B\u5F55"
                      }
                    )
                  ] })
                ] })
              ] }, shot.id);
            }) })
          ] })
        ] }),
        importMode === "tabular" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u8D26\u5355\u5BFC\u5165 (CSV / TSV / JSON)" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 5 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "tgj-btn tgj-btn-sm",
                    onClick: handleDownloadCsvTemplate,
                    children: "\u4E0B\u8F7D\u6807\u51C6\u6A21\u677F"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "tgj-btn tgj-btn-sm",
                    onClick: () => tabularFileRef.current?.click(),
                    children: "\u9009\u62E9\u6587\u4EF6"
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  ref: tabularFileRef,
                  type: "file",
                  accept: ".csv,.tsv,.txt,.json,.xls,.xlsx",
                  style: { display: "none" },
                  onChange: (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    void handleTabularFile(file);
                  }
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-pills", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-faint", children: "\u5BFC\u51FA\u6307\u5F15\uFF1A" }),
              Object.keys(PLATFORM_GUIDES).map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: `tgj-pill ${openGuide === key ? "is-active" : ""}`,
                  onClick: () => setOpenGuide((prev) => prev === key ? null : key),
                  children: PLATFORM_GUIDES[key].label
                },
                key
              ))
            ] }),
            openGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-guide-box", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontWeight: 600, color: "var(--tgj-fg)" }, children: [
                PLATFORM_GUIDES[openGuide].label,
                " 3 \u6B65\u5BFC\u51FA"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { className: "tgj-guide-steps", children: PLATFORM_GUIDES[openGuide].steps.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: step }, i)) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "div",
              {
                className: `tgj-dropzone ${isTabularDragging ? "is-drag" : ""}`,
                style: { padding: "10px" },
                onClick: () => tabularFileRef.current?.click(),
                onDragOver: (e) => {
                  e.preventDefault();
                  setIsTabularDragging(true);
                },
                onDragLeave: () => setIsTabularDragging(false),
                onDrop: (e) => {
                  e.preventDefault();
                  setIsTabularDragging(false);
                  void handleTabularFile(e.dataTransfer.files?.[0]);
                },
                children: tabularFilename ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "center" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 600 }, children: tabularFilename }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge", children: "\u4E8C\u8FDB\u5236\u539F\u6837\u8BFB\u53D6" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tgj-btn tgj-btn-sm",
                      onClick: (e) => {
                        e.stopPropagation();
                        setTabularFileBase64(null);
                        setTabularFilename(null);
                        setTabularPreview(null);
                        setColumnOverrides({});
                      },
                      children: "\u6E05\u9664\u6587\u4EF6"
                    }
                  )
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-faint", children: "\u62D6\u62FD\u6216\u70B9\u51FB\u9009\u62E9 CSV / TSV / TXT / JSON\uFF08\u65E0\u635F\u8BC6\u522B GB18030 / UTF-8\uFF09" })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "textarea",
              {
                className: "tgj-textarea",
                placeholder: "\u6216\u76F4\u63A5\u7C98\u8D34 CSV / TSV / JSON \u4EA4\u5272\u5355\u6587\u672C\uFF08\u5728 Excel \u4E2D Ctrl+A \u590D\u5236\u540E\u53EF\u76F4\u63A5\u7C98\u8D34\uFF09",
                value: tabularText,
                onChange: (e) => {
                  setTabularText(e.target.value);
                  if (tabularFileBase64) {
                    setTabularFileBase64(null);
                    setTabularFilename(null);
                  }
                  setTabularPreview(null);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-form-grid", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u683C\u5F0F" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "tgj-select",
                    value: tabularSourceType,
                    onChange: (e) => setTabularSourceType(e.target.value),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "paste", children: "\u81EA\u52A8\u8BC6\u522B" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "csv", children: "CSV" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "tsv", children: "TSV" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "json", children: "JSON" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u5E73\u53F0 (\u53EF\u9009)" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "tgj-input",
                    placeholder: "\u81EA\u52A8\u68C0\u6D4B",
                    value: tabularPlatform,
                    onChange: (e) => setTabularPlatform(e.target.value)
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6, justifyContent: "flex-end" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "tgj-btn",
                  disabled: previewingTabular || !tabularFileBase64 && !tabularText.trim(),
                  onClick: () => void runTabularPreview({
                    fileBase64: tabularFileBase64,
                    filename: tabularFilename,
                    content: tabularText,
                    sourceType: tabularSourceType,
                    platform: tabularPlatform,
                    overrides: columnOverrides
                  }),
                  children: previewingTabular ? "\u89E3\u6790\u4E2D..." : "\u89E3\u6790\u9884\u89C8"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "tgj-btn tgj-btn-primary",
                  disabled: importingTabular || !tabularFileBase64 && !tabularText.trim() || Boolean(tabularPreview?.xlsx_detected),
                  onClick: () => void handleImportTabular(),
                  children: importingTabular ? "\u5BFC\u5165\u4E2D..." : tabularPreview && tabularPreview.would_insert > 0 ? `\u786E\u8BA4\u5BFC\u5165 (${tabularPreview.would_insert} \u7B14)` : "\u4E00\u952E\u5BFC\u5165"
                }
              )
            ] }),
            tabularPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-preview-card", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u89E3\u6790\u9884\u89C8" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-preview-stats", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge", children: tabularPreview.detected_platform }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge", children: tabularPreview.detected_encoding }),
                  tabularPreview.file_deduplicated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "tgj-badge tgj-badge-warn", children: "\u6587\u4EF6\u5DF2\u5BFC\u5165\u8FC7" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-preview-stats tgj-num", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-badge tgj-badge-ok", children: [
                  "\u5C06\u65B0\u589E ",
                  tabularPreview.would_insert
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-badge", children: [
                  "\u5C06\u8DF3\u8FC7 ",
                  tabularPreview.would_skip
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-faint", children: [
                  "\u5171\u8BC6\u522B ",
                  tabularPreview.row_count,
                  " \u884C"
                ] })
              ] }),
              tabularPreview.warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-warn-list", children: tabularPreview.warnings.map((w, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-warn-item", children: [
                "\u26A0 ",
                w
              ] }, idx)) }),
              tabularPreview.headers.length > 0 && !tabularPreview.xlsx_detected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-faint", style: { marginBottom: 4 }, children: "\u5217\u6620\u5C04\uFF08\u5982\u8BC6\u522B\u6709\u8BEF\u53EF\u624B\u52A8\u8C03\u6574\uFF0C\u81EA\u52A8\u91CD\u65B0\u9884\u89C8\uFF09" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-col-map-grid", children: COLUMN_MAP_FIELDS.map(({ key, label }) => {
                  const currentVal = columnOverrides[key] !== void 0 ? String(columnOverrides[key]) : tabularPreview.column_map[key] !== void 0 && tabularPreview.column_map[key] >= 0 ? String(tabularPreview.column_map[key]) : "";
                  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: label }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "select",
                      {
                        className: "tgj-select",
                        style: { fontSize: 11, padding: "3px 5px" },
                        value: currentVal,
                        onChange: (e) => void handleColumnOverrideChange(key, e.target.value),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "", children: "\uFF08\u81EA\u52A8/\u672A\u6620\u5C04\uFF09" }),
                          tabularPreview.headers.map((h, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: String(idx), children: [
                            idx + 1,
                            ". ",
                            h || `\u5217${idx + 1}`
                          ] }, `${idx}-${h}`))
                        ]
                      }
                    )
                  ] }, key);
                }) })
              ] }),
              tabularPreview.preview_rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-table-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { className: "tgj-table", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u65E5\u671F" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u6807\u7684" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u7C7B\u578B" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u6570\u91CF" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u91D1\u989D" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "\u72B6\u6001" })
                ] }) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: tabularPreview.preview_rows.slice(0, 5).map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "tgj-num", style: { textAlign: "left" }, children: row.tx_date }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600 }, children: row.name || row.symbol }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-faint tgj-num", children: row.symbol })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: TX_TYPE_LABELS[row.tx_type] ?? row.tx_type }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "tgj-num", children: row.quantity }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "tgj-num", children: fmtMoney(row.amount) }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "span",
                    {
                      className: `tgj-badge ${row.duplicate ? "tgj-badge-warn" : "tgj-badge-ok"}`,
                      children: row.duplicate ? "\u91CD\u590D" : "\u65B0\u589E"
                    }
                  ) })
                ] }, `${row.tx_date}-${row.symbol}-${idx}`)) })
              ] }) })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-card-title", children: "\u6700\u8FD1\u5BFC\u5165\u8BB0\u5F55" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "tgj-faint tgj-num", children: [
                imports.length,
                " \u6279"
              ] })
            ] }),
            imports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-empty", children: "\u6682\u65E0\u5BFC\u5165\u6279\u6B21" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-import-list", children: imports.slice(0, 15).map((batch) => {
              const isConfirming = confirmDeleteId === batch.id;
              const isDeleting = deletingBatchId === batch.id;
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-import-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-import-meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-import-title", children: batch.filename || batch.summary || batch.platform || batch.id }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-faint tgj-num", children: [
                    SOURCE_TYPE_LABELS[batch.source_type] ?? batch.source_type,
                    " \xB7",
                    " ",
                    batch.platform || "\u901A\u7528",
                    " \xB7 \u5165\u5E93 ",
                    batch.inserted_count,
                    " \xB7",
                    " ",
                    batch.created_at.slice(0, 10)
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", gap: 4, flexShrink: 0 }, children: isConfirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tgj-btn tgj-btn-sm tgj-btn-danger",
                      disabled: isDeleting,
                      onClick: () => void handleDeleteBatch(batch.id),
                      children: isDeleting ? "\u64A4\u56DE\u4E2D" : "\u786E\u8BA4\u64A4\u56DE"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tgj-btn tgj-btn-sm",
                      onClick: () => setConfirmDeleteId(null),
                      children: "\u53D6\u6D88"
                    }
                  )
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "tgj-btn tgj-btn-sm",
                    onClick: () => setConfirmDeleteId(batch.id),
                    children: "\u64A4\u56DE"
                  }
                ) })
              ] }, batch.id);
            }) })
          ] })
        ] }),
        importMode === "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-seg tgj-seg-2", role: "tablist", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                role: "tab",
                className: `tgj-seg-btn ${manualMode === "baseline" ? "is-active" : ""}`,
                onClick: () => setManualMode("baseline"),
                children: "\u5FEB\u901F\u5F55\u5E95\u4ED3"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                role: "tab",
                className: `tgj-seg-btn ${manualMode === "tx" ? "is-active" : ""}`,
                onClick: () => setManualMode("tx"),
                children: "\u8BB0\u4E00\u7B14\u6D41\u6C34"
              }
            )
          ] }),
          manualMode === "baseline" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "form",
            {
              style: { display: "flex", flexDirection: "column", gap: 8 },
              onSubmit: (e) => void handleSaveBaseline(e),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-faint", children: "\u76F4\u63A5\u5F55\u5165\u5F53\u524D\u6301\u6709\u6807\u7684\uFF0C\u4FDD\u5B58\u540E\u81EA\u52A8\u540C\u6B65\u516C\u5F00\u884C\u60C5\u5E76\u8BA1\u7B97\u5B9E\u65F6\u76C8\u4E8F\u3002" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-form-grid", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u5FEB\u7167\u65E5\u671F" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "date",
                        className: "tgj-input tgj-num",
                        value: baselineDate,
                        onChange: (e) => setBaselineDate(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u5E73\u53F0/\u8D26\u6237 (\u53EF\u9009)" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        className: "tgj-input",
                        placeholder: "\u5982 \u534E\u6CF0 / \u652F\u4ED8\u5B9D",
                        value: baselinePlatform,
                        onChange: (e) => setBaselinePlatform(e.target.value)
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-hold-head", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u4EE3\u7801 *" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u540D\u79F0" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u6570\u91CF *" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u6210\u672C\u4EF7" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "tgj-hold-rows", children: baselineRows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-hold-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      className: "tgj-input tgj-num",
                      placeholder: "600519",
                      value: row.symbol,
                      onChange: (e) => updateBaselineRow(row.id, "symbol", e.target.value)
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      className: "tgj-input",
                      placeholder: "\u53EF\u9009",
                      value: row.name,
                      onChange: (e) => updateBaselineRow(row.id, "name", e.target.value)
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      type: "number",
                      step: "any",
                      className: "tgj-input tgj-num",
                      placeholder: "100",
                      value: row.quantity,
                      onChange: (e) => updateBaselineRow(row.id, "quantity", e.target.value)
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      type: "number",
                      step: "any",
                      className: "tgj-input tgj-num",
                      placeholder: "\u5747\u4EF7",
                      value: row.cost_price,
                      onChange: (e) => updateBaselineRow(row.id, "cost_price", e.target.value)
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tgj-hold-del",
                      disabled: baselineRows.length <= 1,
                      "aria-label": "\u5220\u9664\u884C",
                      onClick: () => setBaselineRows((prev) => prev.filter((r) => r.id !== row.id)),
                      children: "\xD7"
                    }
                  )
                ] }, row.id)) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", gap: 6 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "tgj-btn",
                      onClick: () => setBaselineRows((prev) => [...prev, createBaselineRow()]),
                      children: "+ \u6DFB\u52A0\u4E00\u884C"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "submit",
                      className: "tgj-btn tgj-btn-primary",
                      disabled: savingBaseline,
                      children: savingBaseline ? "\u4FDD\u5B58\u5E76\u540C\u6B65\u4E2D..." : "\u4FDD\u5B58\u5E95\u4ED3\u5E76\u540C\u6B65\u884C\u60C5"
                    }
                  )
                ] })
              ]
            }
          ) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "form",
            {
              style: { display: "flex", flexDirection: "column", gap: 8 },
              onSubmit: (e) => void handleManualTx(e),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-form-grid", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u4EE3\u7801 *" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        className: "tgj-input",
                        placeholder: "600519 / 110011",
                        value: txSymbol,
                        onChange: (e) => setTxSymbol(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u540D\u79F0" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        className: "tgj-input",
                        placeholder: "\u53EF\u9009",
                        value: txName,
                        onChange: (e) => setTxName(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u8D44\u4EA7\u7C7B\u578B" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "select",
                      {
                        className: "tgj-select",
                        value: txAssetType,
                        onChange: (e) => setTxAssetType(e.target.value),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "auto", children: "\u81EA\u52A8\u5224\u65AD" }),
                          Object.keys(ASSET_TYPE_LABELS).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: t, children: ASSET_TYPE_LABELS[t] }, t))
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u4EA4\u6613\u7C7B\u578B" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "select",
                      {
                        className: "tgj-select",
                        value: txType,
                        onChange: (e) => setTxType(e.target.value),
                        children: Object.keys(TX_TYPE_LABELS).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: t, children: TX_TYPE_LABELS[t] }, t))
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u65E5\u671F" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "date",
                        className: "tgj-input tgj-num",
                        value: txDate,
                        onChange: (e) => setTxDate(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u6570\u91CF/\u4EFD\u989D" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "number",
                        step: "any",
                        className: "tgj-input tgj-num",
                        placeholder: "0",
                        value: txQty,
                        onChange: (e) => setTxQty(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u4EF7\u683C/\u51C0\u503C" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "number",
                        step: "any",
                        className: "tgj-input tgj-num",
                        placeholder: "0",
                        value: txPrice,
                        onChange: (e) => setTxPrice(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u624B\u7EED\u8D39" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "number",
                        step: "any",
                        className: "tgj-input tgj-num",
                        placeholder: "0",
                        value: txFee,
                        onChange: (e) => setTxFee(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u91D1\u989D (\u9009\u586B)" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "number",
                        step: "any",
                        className: "tgj-input tgj-num",
                        placeholder: "\u9ED8\u8BA4 \u6570\u91CF\xD7\u4EF7\u683C",
                        value: txAmount,
                        onChange: (e) => setTxAmount(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u5E73\u53F0/\u8D26\u6237" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        className: "tgj-input",
                        placeholder: "\u5982 \u652F\u4ED8\u5B9D / \u534E\u6CF0",
                        value: txPlatform,
                        onChange: (e) => setTxPlatform(e.target.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "tgj-field is-full", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "\u5907\u6CE8" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        className: "tgj-input",
                        placeholder: "\u53EF\u9009",
                        value: txNote,
                        onChange: (e) => setTxNote(e.target.value)
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", justifyContent: "flex-end" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "submit",
                    className: "tgj-btn tgj-btn-primary",
                    disabled: savingTx,
                    children: savingTx ? "\u4FDD\u5B58\u4E2D..." : "\u4FDD\u5B58\u6D41\u6C34"
                  }
                ) })
              ]
            }
          )
        ] })
      ] })
    ] })
  ] });
}

// src/client/index.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var name = "dsh-touguji";
var inject = ["slots"];
var PANEL_ID = "dsh-touguji";
var TAB_ID = "touguji-tab";
var TAB_KIND = "touguji-panel";
function TougujiIcon({ size = 16 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2.1",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3 3v18h18" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m7 14 4-4 4 3 5-6" })
      ]
    }
  );
}
function TougujiHeaderButton({ onOpen }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "button",
    {
      type: "button",
      className: "tgj-header-btn",
      onClick: onOpen,
      title: "\u6253\u5F00\u6295\u80A1\u57FA\u6295\u8D44\u8D26\u672C\u9762\u677F",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(TougujiIcon, { size: 13 }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u6295\u80A1\u57FA" })
      ]
    }
  );
}
function registerSlot(slots, descriptor, component) {
  if (!slots || typeof slots.inject !== "function" || typeof slots.register !== "function") {
    return;
  }
  try {
    slots.inject(descriptor.name, () => slots.register(descriptor, component));
  } catch {
  }
}
function apply(ctx) {
  injectTougujiStyles();
  let layoutRef = (() => {
    try {
      return ctx.get?.("layout") ?? ctx.layout;
    } catch {
      return ctx.layout;
    }
  })();
  let sidebarRightRef = (() => {
    try {
      return ctx.get?.("sidebarRight") ?? ctx.sidebarRight;
    } catch {
      return ctx.sidebarRight;
    }
  })();
  if (typeof ctx.inject === "function") {
    try {
      ctx.inject(["layout"], (scoped) => {
        layoutRef = scoped.layout ?? scoped.get?.("layout") ?? layoutRef;
      });
    } catch {
    }
  }
  const returnToChat = () => {
    try {
      const layout = layoutRef ?? ctx.get?.("layout") ?? ctx.layout;
      layout?.selectPanel?.(null);
    } catch {
    }
    try {
      const sidebar = sidebarRightRef ?? ctx.get?.("sidebarRight") ?? ctx.sidebarRight;
      sidebar?.openTab?.(TAB_KIND);
    } catch {
    }
  };
  registerSlot(
    ctx.slots,
    {
      name: "sidebar.panellist",
      id: PANEL_ID,
      order: 5,
      label: () => "\u6295\u80A1\u57FA"
    },
    (ownerProps = {}) => {
      const size = typeof ownerProps.size === "number" ? ownerProps.size : 16;
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(TougujiIcon, { size });
    }
  );
  registerSlot(
    ctx.slots,
    {
      name: "main",
      key: PANEL_ID
    },
    (ownerProps = {}) => {
      const sessionId = typeof ownerProps.sessionId === "string" && ownerProps.sessionId.trim() ? ownerProps.sessionId : void 0;
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tgj-main-host", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(TougujiPanel, { sessionId, onReturnToChat: returnToChat }) });
    }
  );
  const attachSidebarRight = (scoped) => {
    sidebarRightRef = scoped.sidebarRight ?? sidebarRightRef;
    try {
      scoped.sidebarRightTabs?.register?.({
        id: TAB_ID,
        kind: TAB_KIND,
        title: () => "\u6295\u80A1\u57FA"
      });
    } catch {
    }
    const slots = scoped.slots ?? ctx.slots;
    registerSlot(
      slots,
      {
        name: "conversation.session.header.actions",
        id: "touguji-entry",
        order: 55
      },
      () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        TougujiHeaderButton,
        {
          onOpen: () => {
            try {
              scoped.sidebarRight?.openTab?.(TAB_KIND);
            } catch {
            }
          }
        }
      )
    );
    registerSlot(
      slots,
      {
        name: "sidebar.right.pane.tab",
        key: TAB_ID
      },
      (ownerProps = {}) => {
        const sessionId = typeof ownerProps.sessionId === "string" && ownerProps.sessionId.trim() ? ownerProps.sessionId : void 0;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(TougujiPanel, { sessionId });
      }
    );
  };
  if (typeof ctx.inject === "function") {
    try {
      ctx.inject(["sidebarRight", "sidebarRightTabs"], attachSidebarRight);
    } catch {
    }
  } else if (ctx.sidebarRight || ctx.sidebarRightTabs) {
    attachSidebarRight(ctx);
  }
}

  return module.exports;
}});
