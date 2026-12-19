import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AssetType,
  BaselineHoldingInput,
  CalendarDay,
  CalendarMonthSummary,
  ColumnOverrides,
  EquityPoint,
  ImportBatch,
  LookthroughReport,
  PortfolioSummary,
  PositionView,
  ReviewNote,
  ScreenshotCategory,
  TabularImportResult,
  TabularPreviewResult,
  TxType,
} from '../types';
import {
  deleteImportBatch,
  fetchCalendar,
  fetchLookthrough,
  fetchReviews,
  fetchScreenshots,
  fetchSummary,
  getScreenshotUrl,
  importScreenshot,
  importTabular,
  listImports,
  recordTransaction,
  saveHoldingsBatch,
  seedDemoPortfolio,
  syncQuotes,
  triggerScreenshotParse,
} from './api';
import { injectTougujiStyles } from './styles';

export interface TougujiPanelProps {
  sessionId?: string;
  onReturnToChat?: () => void;
}

type TabKey = 'overview' | 'calendar' | 'positions' | 'import';
type ImportMode = 'screenshot' | 'tabular' | 'manual';
type ManualMode = 'baseline' | 'tx';
type GuidePlatformKey = 'ths' | 'eastmoney' | 'ttfund' | 'alipay';

interface PendingShot {
  id: string;
  dataUrl: string;
  filename: string;
}

interface BaselineRow {
  id: string;
  symbol: string;
  name: string;
  quantity: string;
  cost_price: string;
}

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  a_stock: 'A股',
  etf: 'ETF',
  otc_fund: '场外基金',
  convertible_bond: '可转债',
  hk_stock: '港股',
  us_stock: '美股',
  cash: '现金',
};

const TX_TYPE_LABELS: Record<TxType, string> = {
  buy: '买入/申购',
  sell: '卖出/赎回',
  dividend: '现金分红',
  reinvest: '红利再投',
  deposit: '转入/入金',
  withdraw: '转出/出金',
  fee: '手续费',
  split: '份额拆分',
  bonus_share: '送转股',
};

const SHOT_CATEGORY_LABELS: Record<ScreenshotCategory | 'auto' | 'all', string> = {
  all: '全部',
  auto: '自动识别',
  holdings_snapshot: '持仓快照',
  trade_order: '成交记录',
  daily_pnl: '当日盈亏',
  dividend: '分红派息',
  fund_detail: '基金详情',
  other: '其他',
};

const SOURCE_TYPE_LABELS: Record<string, string> = {
  screenshot: '截图',
  csv: 'CSV',
  tsv: 'TSV',
  json: 'JSON',
  paste: '粘贴',
  manual: '手工',
};

const ALLOC_COLORS = [
  '#2563eb',
  '#d93025',
  '#f59e0b',
  '#10b981',
  '#8b5cf6',
  '#06b6d4',
  '#64748b',
];

const COLUMN_MAP_FIELDS: Array<{ key: string; label: string }> = [
  { key: 'symbol', label: '代码' },
  { key: 'tx_date', label: '日期' },
  { key: 'tx_type', label: '交易类型' },
  { key: 'quantity', label: '数量/份额' },
  { key: 'price', label: '成交价/净值' },
  { key: 'amount', label: '成交金额' },
  { key: 'fee', label: '手续费' },
  { key: 'name', label: '名称' },
];

const PLATFORM_GUIDES: Record<GuidePlatformKey, { label: string; steps: string[] }> = {
  ths: {
    label: '同花顺',
    steps: [
      '打开同花顺 PC 端或券商版，进入「查询 → 历史交割单 / 资金股份」',
      '选择起止日期后点击「输出 / 导出」，保存为 CSV 或 TXT 文件',
      '直接上传导出的原文件（自动无损识别 GB18030 编码）',
    ],
  },
  eastmoney: {
    label: '东方财富',
    steps: [
      '打开东方财富 PC 端「交易 → 查询 → 历史成交 / 交割单」',
      '右键列表选择「导出到 Excel/TXT」或点击工具栏「导出」保存为 CSV',
      '若为 .xlsx 文件，在 Excel 中 Ctrl+A 全选复制后粘贴到下方文本框',
    ],
  },
  ttfund: {
    label: '天天基金',
    steps: [
      '在网页版「我的资产 → 交易记录」筛选需要的时间区间',
      '选中表格内容复制，直接粘贴到下方文本框（自动识别 TSV/CSV）',
      '或截图「我的持仓」页面，切换到「截图入账」粘贴让 AI 识别',
    ],
  },
  alipay: {
    label: '支付宝',
    steps: [
      '打开支付宝「理财 → 基金 → 持有」，或「账单 → 开具交易流水证明」',
      '手机端最快捷：截取持仓/成交详情图，切换到「截图入账」直接粘贴',
      '也可按标准 CSV 模板整理后导入（点击右侧下载模板）',
    ],
  },
};

const CSV_TEMPLATE_CONTENT = [
  '日期,代码,名称,交易类型,数量,价格,金额,手续费,备注',
  '2026-11-15,600519,贵州茅台,买入,100,1520.00,152000.00,25.00,底仓示例',
  '2026-11-20,510300,沪深300ETF,买入,2000,3.95,7900.00,5.00,定投',
  '2026-12-01,110011,易方达优质精选混合,申购,1000,4.85,4850.00,7.28,场外基金',
].join('\n');

const DEMO_BATCH_ID = 'bat_demo_sample';
const POLL_INTERVAL_MS = 2500;
const POLL_MAX_MS = 60000;
const FOCUS_REFRESH_THROTTLE_MS = 3000;

let rowSeq = 1;
function createBaselineRow(): BaselineRow {
  rowSeq += 1;
  return { id: `br-${rowSeq}`, symbol: '', name: '', quantity: '', cost_price: '' };
}

function currentMonthStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function todayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftMonth(month: string, delta: number): string {
  const [yStr, mStr] = month.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return currentMonthStr();
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function fmtMoney(val: number | null | undefined, signed = false): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '--';
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (signed) {
    if (val > 0) return `+${formatted}`;
    if (val < 0) return `-${formatted}`;
    return formatted;
  }
  return val < 0 ? `-${formatted}` : formatted;
}

function fmtCompactMoney(val: number): string {
  const abs = Math.abs(val);
  const sign = val > 0 ? '+' : val < 0 ? '-' : '';
  if (abs >= 10000) return `${sign}${(abs / 10000).toFixed(1)}万`;
  if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(1)}k`;
  return `${sign}${Math.round(abs)}`;
}

function fmtPct(val: number | null | undefined, signed = false): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '--';
  const sign = signed && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(2)}%`;
}

function pnlClass(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val) || val === 0) {
    return 'tgj-flat';
  }
  return val > 0 ? 'tgj-up' : 'tgj-down';
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsDataURL(file);
  });
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function shortDate(dateStr: string | undefined): string {
  if (!dateStr) return '';
  if (dateStr.length >= 10) return dateStr.slice(5, 10);
  return dateStr;
}

/* Inline SVG icons (zero external dependencies) */
function IconChart() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 4 3 5-6" />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function IconUpload() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function IconRefresh() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <polyline points="21 3 21 9 15 9" />
    </svg>
  );
}

function IconSync() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
    </svg>
  );
}

function IconImage() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

function EquitySparkline({ points }: { points: EquityPoint[] }) {
  if (points.length < 2) return null;
  const values = points.map((p) => p.net_value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 0.01;
  const w = 320;
  const h = 58;
  const pad = 4;
  const coords = points.map((p, i) => {
    const x = pad + (i / (points.length - 1)) * (w - pad * 2);
    const y = h - pad - ((p.net_value - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const lastVal = values[values.length - 1];
  const firstVal = values[0];
  const stroke = lastVal >= firstVal ? '#d93025' : '#188038';
  const fill = lastVal >= firstVal ? 'rgba(217,48,37,0.10)' : 'rgba(24,128,56,0.10)';
  const area = `${pad},${h - pad} ${coords.join(' ')} ${w - pad},${h - pad}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 58, display: 'block' }}>
      <polygon points={area} fill={fill} />
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={coords.join(' ')}
      />
    </svg>
  );
}

export function TougujiPanel({
  sessionId,
  onReturnToChat,
}: TougujiPanelProps = {}): React.ReactElement {
  useEffect(() => {
    injectTougujiStyles();
  }, []);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [importMode, setImportMode] = useState<ImportMode>('screenshot');
  const [manualMode, setManualMode] = useState<ManualMode>('baseline');
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err' | 'warn'; text: string } | null>(null);

  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [reviews, setReviews] = useState<ReviewNote[]>([]);
  const [imports, setImports] = useState<ImportBatch[]>([]);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [syncingQuotes, setSyncingQuotes] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingBatchId, setDeletingBatchId] = useState<string | null>(null);

  const [month, setMonth] = useState<string>(currentMonthStr);
  const [calendar, setCalendar] = useState<CalendarMonthSummary | null>(null);
  const [loadingCal, setLoadingCal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);

  const [lookthrough, setLookthrough] = useState<LookthroughReport | null>(null);
  const [loadingLook, setLoadingLook] = useState(false);
  const [showClosed, setShowClosed] = useState(false);
  const [showRiskWarnings, setShowRiskWarnings] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('dsh_touguji_show_risk_warnings') === '1';
    } catch {
      return false;
    }
  });
  const [assetFilter, setAssetFilter] = useState<AssetType | 'all'>('all');

  // Screenshot import & gallery state
  const [shotCategory, setShotCategory] = useState<ScreenshotCategory | 'auto'>('auto');
  const [shotPlatform, setShotPlatform] = useState('');
  const [shotHint, setShotHint] = useState('');
  const [pendingShots, setPendingShots] = useState<PendingShot[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);
  const [parsingBatchId, setParsingBatchId] = useState<string | null>(null);
  const [fallbackPrompt, setFallbackPrompt] = useState<string | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<ScreenshotCategory | 'all'>('all');
  const [screenshots, setScreenshots] = useState<ImportBatch[]>([]);
  const shotInputRef = useRef<HTMLInputElement | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const lastFocusRefreshRef = useRef<number>(0);

  // Tabular import state
  const [tabularText, setTabularText] = useState('');
  const [tabularFileBase64, setTabularFileBase64] = useState<string | null>(null);
  const [tabularFilename, setTabularFilename] = useState<string | null>(null);
  const [tabularSourceType, setTabularSourceType] = useState<'paste' | 'csv' | 'tsv' | 'json'>('paste');
  const [tabularPlatform, setTabularPlatform] = useState('');
  const [tabularPreview, setTabularPreview] = useState<TabularPreviewResult | null>(null);
  const [columnOverrides, setColumnOverrides] = useState<ColumnOverrides>({});
  const [previewingTabular, setPreviewingTabular] = useState(false);
  const [importingTabular, setImportingTabular] = useState(false);
  const [isTabularDragging, setIsTabularDragging] = useState(false);
  const [openGuide, setOpenGuide] = useState<GuidePlatformKey | null>(null);
  const tabularFileRef = useRef<HTMLInputElement | null>(null);

  // Quick baseline holdings state
  const [baselineRows, setBaselineRows] = useState<BaselineRow[]>(() => [
    createBaselineRow(),
    createBaselineRow(),
    createBaselineRow(),
  ]);
  const [baselinePlatform, setBaselinePlatform] = useState('');
  const [baselineDate, setBaselineDate] = useState(todayStr);
  const [savingBaseline, setSavingBaseline] = useState(false);

  // Manual tx form state
  const [txSymbol, setTxSymbol] = useState('');
  const [txName, setTxName] = useState('');
  const [txAssetType, setTxAssetType] = useState<AssetType | 'auto'>('auto');
  const [txType, setTxType] = useState<TxType>('buy');
  const [txDate, setTxDate] = useState(todayStr);
  const [txQty, setTxQty] = useState('');
  const [txPrice, setTxPrice] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txFee, setTxFee] = useState('');
  const [txPlatform, setTxPlatform] = useState('');
  const [txNote, setTxNote] = useState('');
  const [savingTx, setSavingTx] = useState(false);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => stopPolling, [stopPolling]);

  const loadImportsList = useCallback(async () => {
    try {
      const list = await listImports();
      setImports(list);
    } catch {
      // Keep quiet on transient errors
    }
  }, []);

  const loadScreenshots = useCallback(async (filter: ScreenshotCategory | 'all') => {
    try {
      const list = await fetchScreenshots(filter);
      setScreenshots(list);
    } catch {
      // Keep gallery quiet on transient errors
    }
  }, []);

  const loadSummary = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingSummary(true);
      try {
        const [sumData, revData, impData] = await Promise.all([
          fetchSummary(),
          fetchReviews().catch(() => [] as ReviewNote[]),
          listImports().catch(() => [] as ImportBatch[]),
        ]);
        setSummary(sumData);
        setReviews(revData);
        setImports(impData);
      } catch (err) {
        if (!silent) {
          setBanner({
            kind: 'err',
            text: err instanceof Error ? err.message : '加载总览失败',
          });
        }
      } finally {
        if (!silent) setLoadingSummary(false);
      }
    },
    [],
  );

  const loadCalendar = useCallback(async (targetMonth: string, silent = false) => {
    if (!silent) setLoadingCal(true);
    try {
      const cal = await fetchCalendar(targetMonth);
      setCalendar(cal);
      const firstActive =
        cal.days.find((d) => d.source !== 'none' || d.tx_count > 0) ?? null;
      setSelectedDay((prev) =>
        prev && prev.date.startsWith(targetMonth)
          ? cal.days.find((d) => d.date === prev.date) ?? firstActive
          : firstActive,
      );
    } catch (err) {
      if (!silent) {
        setBanner({
          kind: 'err',
          text: err instanceof Error ? err.message : '加载盈亏日历失败',
        });
      }
    } finally {
      if (!silent) setLoadingCal(false);
    }
  }, []);

  const loadLookthrough = useCallback(async (silent = false) => {
    if (!silent) setLoadingLook(true);
    try {
      const report = await fetchLookthrough();
      setLookthrough(report);
    } catch (err) {
      if (!silent) {
        setBanner({
          kind: 'err',
          text: err instanceof Error ? err.message : '加载持仓穿透失败',
        });
      }
    } finally {
      if (!silent) setLoadingLook(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
    void loadScreenshots('all');
  }, [loadSummary, loadScreenshots]);

  useEffect(() => {
    if (activeTab === 'calendar') {
      void loadCalendar(month);
    } else if (activeTab === 'positions') {
      void loadLookthrough();
    } else if (activeTab === 'import') {
      void loadScreenshots(galleryFilter);
      void loadImportsList();
    }
  }, [activeTab, month, galleryFilter, loadCalendar, loadLookthrough, loadScreenshots, loadImportsList]);

  // Throttled window focus silent refresh (>= 3s)
  useEffect(() => {
    const onFocus = () => {
      const now = Date.now();
      if (now - lastFocusRefreshRef.current < FOCUS_REFRESH_THROTTLE_MS) return;
      lastFocusRefreshRef.current = now;
      void loadSummary(true);
      void loadScreenshots(galleryFilter);
      if (activeTab === 'calendar') void loadCalendar(month, true);
      if (activeTab === 'positions') void loadLookthrough(true);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [activeTab, galleryFilter, month, loadCalendar, loadLookthrough, loadScreenshots, loadSummary]);

  const queueShotFiles = useCallback(async (files: File[]) => {
    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setBanner({ kind: 'warn', text: '请选择图片文件（PNG / JPG / WEBP / GIF）' });
      return;
    }
    try {
      const loaded = await Promise.all(
        imageFiles.map(async (file, idx) => ({
          id: `shot-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl: await readFileAsDataUrl(file),
          filename: file.name || `screenshot-${Date.now()}-${idx}.png`,
        })),
      );
      setPendingShots((prev) => [...prev, ...loaded]);
      setActiveTab('import');
      setImportMode('screenshot');
      setBanner({
        kind: 'ok',
        text: `已加入 ${loaded.length} 张截图，点击「归档并让 AI 识别入账」开始处理。`,
      });
    } catch {
      setBanner({ kind: 'err', text: '读取图片失败' });
    }
  }, []);

  // Global Ctrl+V screenshot paste listener across ALL tabs
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) imageFiles.push(file);
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        void queueShotFiles(imageFiles);
        return;
      }
      // Do not intercept plain text paste inside inputs/textareas
      if (isEditableTarget(e.target)) return;
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [queueShotFiles]);

  const startParsePoll = useCallback(
    (batchId: string) => {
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
                kind: 'ok',
                text: `AI 识别完成：已入库 ${target.inserted_count} 条记录！`,
              });
            }
          } catch {
            // Keep polling quietly
          }
        })();
      }, POLL_INTERVAL_MS);
    },
    [galleryFilter, loadSummary, stopPolling],
  );

  const handleCopyPrompt = useCallback(async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    return false;
  }, []);

  const triggerParseForBatch = useCallback(
    async (batchId: string) => {
      setParsingBatchId(batchId);
      try {
        const res = await triggerScreenshotParse({
          batch_id: batchId,
          session_id: sessionId,
        });
        if (res.queued) {
          setFallbackPrompt(null);
          setBanner({
            kind: 'ok',
            text: '已发送识别指令到对话，正在后台等待 AI 入库（最多轮询 60 秒）...',
          });
          startParsePoll(batchId);
          onReturnToChat?.();
        } else {
          const copied = await handleCopyPrompt(res.prompt_text);
          setFallbackPrompt(res.prompt_text);
          setBanner({
            kind: 'warn',
            text: copied
              ? '识别指令已复制到剪贴板，切回对话直接 Ctrl+V 发送即可。'
              : '无法自动复制剪贴板，请从下方文本框手动复制识别指令发送到对话。',
          });
        }
      } catch (err) {
        setBanner({
          kind: 'err',
          text: err instanceof Error ? err.message : '发起 AI 识别失败',
        });
      } finally {
        setParsingBatchId(null);
      }
    },
    [handleCopyPrompt, onReturnToChat, sessionId, startParsePoll],
  );

  const handleUploadShots = async (andTriggerAi: boolean) => {
    if (pendingShots.length === 0) return;
    setUploadingShot(true);
    try {
      let lastBatchId: string | null = null;
      let dedupCount = 0;
      for (const shot of pendingShots) {
        const res = await importScreenshot({
          data_url: shot.dataUrl,
          filename: shot.filename,
          category: shotCategory === 'auto' ? undefined : shotCategory,
          platform: shotPlatform.trim() || undefined,
          hint_text: shotHint.trim() || undefined,
        });
        lastBatchId = res.batch.id;
        if (res.deduplicated) dedupCount += 1;
      }
      const count = pendingShots.length;
      setPendingShots([]);
      setShotHint('');
      await Promise.all([loadScreenshots(galleryFilter), loadImportsList()]);

      if (andTriggerAi && lastBatchId) {
        await triggerParseForBatch(lastBatchId);
      } else {
        setBanner({
          kind: dedupCount === count ? 'warn' : 'ok',
          text:
            dedupCount > 0
              ? `已归档 ${count} 张截图（其中 ${dedupCount} 张已存在去重）。`
              : `已归档 ${count} 张截图。可随时点击「AI 识别」或「对照手录」。`,
        });
      }
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : '截图归档失败',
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
        kind: failCount > 0 && okCount === 0 ? 'warn' : 'ok',
        text: `行情同步完成：成功 ${okCount} 个${failCount > 0 ? `，跳过/失败 ${failCount} 个` : ''}。`,
      });
      await loadSummary();
      if (activeTab === 'positions') await loadLookthrough();
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : '行情同步失败',
      });
    } finally {
      setSyncingQuotes(false);
    }
  };

  const handleRefresh = async () => {
    await Promise.all([loadSummary(), loadScreenshots(galleryFilter)]);
    if (activeTab === 'calendar') await loadCalendar(month);
    if (activeTab === 'positions') await loadLookthrough();
  };

  const handleSeedDemo = async () => {
    setSeedingDemo(true);
    try {
      const res = await seedDemoPortfolio();
      setBanner({
        kind: 'ok',
        text: res.deduplicated
          ? '示例账本已就绪。'
          : `已加载示例账本：${res.inserted_tx} 笔流水、${res.inserted_snapshots} 条快照。`,
      });
      await Promise.all([loadSummary(), loadScreenshots('all')]);
      if (activeTab === 'calendar') await loadCalendar(month);
      if (activeTab === 'positions') await loadLookthrough();
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : '加载示例账本失败',
      });
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleDeleteBatch = async (batchId: string) => {
    setDeletingBatchId(batchId);
    try {
      const res = await deleteImportBatch(batchId);
      setConfirmDeleteId(null);
      if (!res.ok) {
        setBanner({ kind: 'warn', text: '未找到该导入批次（可能已被删除）。' });
      } else {
        setBanner({
          kind: 'ok',
          text:
            batchId === DEMO_BATCH_ID
              ? '已清空示例账本，现在可以导入你的真实数据了。'
              : `已撤回批次：删除 ${res.deleted_transactions} 笔流水、${res.deleted_snapshots} 条快照。`,
        });
      }
      await Promise.all([loadSummary(), loadScreenshots(galleryFilter)]);
      if (activeTab === 'calendar') await loadCalendar(month);
      if (activeTab === 'positions') await loadLookthrough();
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : '撤回批次失败',
      });
    } finally {
      setDeletingBatchId(null);
    }
  };

  const runTabularPreview = useCallback(
    async (opts: {
      fileBase64?: string | null;
      filename?: string | null;
      content?: string;
      sourceType?: 'paste' | 'csv' | 'tsv' | 'json';
      platform?: string;
      overrides?: ColumnOverrides;
    }) => {
      const hasFile = Boolean(opts.fileBase64);
      const trimmed = (opts.content ?? '').trim();
      if (!hasFile && !trimmed) {
        setBanner({ kind: 'warn', text: '请先选择账单文件或粘贴账单文本' });
        return;
      }
      setPreviewingTabular(true);
      try {
        const preview = await importTabular({
          file_base64: opts.fileBase64 ?? undefined,
          content: opts.fileBase64 ? undefined : trimmed,
          filename: opts.filename ?? undefined,
          source_type: opts.sourceType,
          platform: (opts.platform ?? '').trim() || undefined,
          dry_run: true,
          column_overrides:
            opts.overrides && Object.keys(opts.overrides).length > 0
              ? opts.overrides
              : undefined,
        });
        setTabularPreview(preview);
        if (preview.xlsx_detected) {
          setBanner({
            kind: 'warn',
            text:
              preview.warnings[0] ??
              '检测到二进制 .xlsx 文件，请在 Excel 中 Ctrl+A 复制表格后直接粘贴，或另存为 CSV 后上传。',
          });
        } else if (preview.row_count === 0) {
          setBanner({
            kind: 'warn',
            text: '未能解析出有效流水行，请检查平台/列映射或查看下方警告。',
          });
        } else {
          setBanner(null);
        }
      } catch (err) {
        setBanner({
          kind: 'err',
          text: err instanceof Error ? err.message : '解析预览失败',
        });
      } finally {
        setPreviewingTabular(false);
      }
    },
    [],
  );

  const handleTabularFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const base64 = arrayBufferToBase64(buffer);
      const lower = file.name.toLowerCase();
      let srcType: 'paste' | 'csv' | 'tsv' | 'json' = 'paste';
      if (lower.endsWith('.json')) srcType = 'json';
      else if (lower.endsWith('.tsv')) srcType = 'tsv';
      else if (lower.endsWith('.csv')) srcType = 'csv';

      setTabularFileBase64(base64);
      setTabularFilename(file.name);
      setTabularSourceType(srcType);
      setColumnOverrides({});
      setTabularPreview(null);

      await runTabularPreview({
        fileBase64: base64,
        filename: file.name,
        sourceType: srcType,
        platform: tabularPlatform,
      });
    } catch {
      setBanner({ kind: 'err', text: '读取账单文件失败' });
    }
  };

  const handleColumnOverrideChange = async (field: string, value: string) => {
    const next: ColumnOverrides = { ...columnOverrides };
    if (value === '') {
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
      overrides: next,
    });
  };

  const handleImportTabular = async () => {
    const hasFile = Boolean(tabularFileBase64);
    const content = tabularText.trim();
    if (!hasFile && !content) {
      setBanner({ kind: 'warn', text: '请先选择账单文件或粘贴账单文本' });
      return;
    }
    setImportingTabular(true);
    try {
      const res: TabularImportResult = await importTabular({
        file_base64: tabularFileBase64 ?? undefined,
        content: tabularFileBase64 ? undefined : content,
        filename: tabularFilename ?? undefined,
        source_type: tabularSourceType,
        platform: tabularPlatform.trim() || undefined,
        column_overrides:
          Object.keys(columnOverrides).length > 0 ? columnOverrides : undefined,
        auto_sync_quotes: true,
        dry_run: false,
      });
      const maybeXlsx = (res as unknown as { xlsx_detected?: boolean }).xlsx_detected;
      if (maybeXlsx || (res.inserted_tx === 0 && res.skipped_tx === 0)) {
        setBanner({
          kind: 'warn',
          text:
            res.warnings.length > 0
              ? `未入库任何流水：${res.warnings[0]}`
              : '未解析到可入库的流水行，已保留原内容供修正重试。',
        });
        return;
      }
      setBanner({
        kind: res.deduplicated ? 'warn' : 'ok',
        text: `导入完成（${res.detected_platform} / ${res.detected_encoding}）：新增 ${res.inserted_tx} 笔，跳过 ${res.skipped_tx} 笔${
          res.warnings.length > 0 ? `，提示 ${res.warnings.length} 条` : ''
        }。`,
      });
      setTabularText('');
      setTabularFileBase64(null);
      setTabularFilename(null);
      setTabularPreview(null);
      setColumnOverrides({});
      await loadSummary();
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : '账单导入失败',
      });
    } finally {
      setImportingTabular(false);
    }
  };

  const handleDownloadCsvTemplate = () => {
    const blob = new Blob([`\uFEFF${CSV_TEMPLATE_CONTENT}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'touguji-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const updateBaselineRow = (id: string, field: keyof Omit<BaselineRow, 'id'>, value: string) => {
    setBaselineRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleSaveBaseline = async (e: React.FormEvent) => {
    e.preventDefault();
    const valid: BaselineHoldingInput[] = baselineRows
      .filter((r) => r.symbol.trim() && Number(r.quantity) > 0)
      .map((r) => ({
        symbol: r.symbol.trim(),
        name: r.name.trim() || undefined,
        quantity: Number(r.quantity),
        cost_price: r.cost_price.trim() !== '' ? Number(r.cost_price) : undefined,
        snapshot_date: baselineDate || todayStr(),
      }));
    if (valid.length === 0) {
      setBanner({ kind: 'warn', text: '请至少填写一行有效的「代码」和大于 0 的「数量」' });
      return;
    }
    setSavingBaseline(true);
    try {
      const res = await saveHoldingsBatch({
        holdings: valid,
        platform: baselinePlatform.trim() || undefined,
        snapshot_date: baselineDate || todayStr(),
        auto_sync_quotes: true,
      });
      const syncedCount = res.quote_sync?.updated_count ?? res.quote_sync?.updated?.length ?? 0;
      setBanner({
        kind: 'ok',
        text: `已保存 ${res.inserted_snapshots} 条底仓持仓${
          syncedCount > 0 ? `，并自动同步 ${syncedCount} 个最新行情` : ''
        }。`,
      });
      setBaselineRows([createBaselineRow(), createBaselineRow(), createBaselineRow()]);
      await loadSummary();
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : '保存底仓失败',
      });
    } finally {
      setSavingBaseline(false);
    }
  };

  const handleManualTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txSymbol.trim()) {
      setBanner({ kind: 'warn', text: '请填写标的代码（如 600519 / 110011 / AAPL）' });
      return;
    }
    setSavingTx(true);
    try {
      const res = await recordTransaction({
        symbol: txSymbol.trim(),
        name: txName.trim() || undefined,
        asset_type: txAssetType === 'auto' ? undefined : txAssetType,
        tx_type: txType,
        tx_date: txDate || todayStr(),
        quantity: txQty ? Number(txQty) : undefined,
        price: txPrice ? Number(txPrice) : undefined,
        amount: txAmount ? Number(txAmount) : undefined,
        fee: txFee ? Number(txFee) : undefined,
        platform: txPlatform.trim() || undefined,
        note: txNote.trim() || undefined,
      });
      setBanner({
        kind: res.deduplicated ? 'warn' : 'ok',
        text: res.deduplicated ? '该笔流水已存在（自动去重）。' : '交易流水已记录。',
      });
      setTxSymbol('');
      setTxName('');
      setTxQty('');
      setTxPrice('');
      setTxAmount('');
      setTxFee('');
      setTxNote('');
      await loadSummary();
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : '记账失败',
      });
    } finally {
      setSavingTx(false);
    }
  };

  const filteredPositions = useMemo<PositionView[]>(() => {
    if (!summary) return [];
    const base = showClosed ? summary.closed_positions : summary.positions;
    if (assetFilter === 'all') return base;
    return base.filter((p) => p.asset_type === assetFilter);
  }, [summary, showClosed, assetFilter]);

  const calendarCells = useMemo(() => {
    if (!calendar) return [] as Array<CalendarDay | null>;
    const [y, m] = calendar.month.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const offset = (first.getDay() + 6) % 7;
    const cells: Array<CalendarDay | null> = Array.from({ length: offset }, () => null);
    for (const day of calendar.days) {
      cells.push(day);
    }
    return cells;
  }, [calendar]);

  const hasDemoBatch = useMemo(
    () => imports.some((b) => b.id === DEMO_BATCH_ID),
    [imports],
  );

  const isEmptyState =
    summary !== null &&
    summary.positions.length === 0 &&
    summary.closed_positions.length === 0 &&
    screenshots.length === 0;

  const metrics = summary?.metrics;

  return (
    <div className="tgj-root">
      <div className="tgj-top">
        <div className="tgj-brand">
          <div className="tgj-brand-icon">
            <IconChart />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="tgj-brand-title">投股基</div>
            <div className="tgj-brand-sub">
              {summary ? `本地账本 · ${summary.as_of}` : '本地投资账本 · 隐私不离机'}
            </div>
          </div>
        </div>
        <div className="tgj-top-actions">
          <button
            type="button"
            className="tgj-btn tgj-btn-sm"
            onClick={() => void handleSyncQuotes()}
            disabled={syncingQuotes}
            title="同步最新公开净值与股价"
          >
            <IconSync />
            {syncingQuotes ? '同步中' : '同步行情'}
          </button>
          <button
            type="button"
            className="tgj-btn tgj-btn-sm"
            onClick={() => void handleRefresh()}
            disabled={loadingSummary}
            title="刷新数据"
          >
            <IconRefresh />
            刷新
          </button>
        </div>
      </div>

      {hasDemoBatch && (
        <div className="tgj-demo-bar">
          <span>当前为示例账本（仅用于体验界面）</span>
          <button
            type="button"
            className="tgj-btn tgj-btn-sm tgj-btn-danger"
            disabled={deletingBatchId === DEMO_BATCH_ID}
            onClick={() => void handleDeleteBatch(DEMO_BATCH_ID)}
          >
            {deletingBatchId === DEMO_BATCH_ID ? '清空中...' : '一键清空'}
          </button>
        </div>
      )}

      <div className="tgj-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          className={`tgj-tab ${activeTab === 'overview' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <IconChart />
          总览
        </button>
        <button
          type="button"
          role="tab"
          className={`tgj-tab ${activeTab === 'calendar' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          <IconCalendar />
          日历
        </button>
        <button
          type="button"
          role="tab"
          className={`tgj-tab ${activeTab === 'positions' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('positions')}
        >
          <IconLayers />
          持仓
        </button>
        <button
          type="button"
          role="tab"
          className={`tgj-tab ${activeTab === 'import' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('import')}
        >
          <IconUpload />
          导入
        </button>
      </div>

      <div className="tgj-body">
        {banner && (
          <div className={`tgj-banner is-${banner.kind}`}>
            <span>{banner.text}</span>
            <button
              type="button"
              className="tgj-banner-close"
              onClick={() => setBanner(null)}
              aria-label="关闭提示"
            >
              ×
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && isEmptyState && (
          <div className="tgj-onboard">
            <div>
              <div className="tgj-onboard-title">欢迎使用投股基本地账本</div>
              <div className="tgj-onboard-sub">
                所有持仓与流水仅保存在本地，选一种方式开始记账（任意页面可随时 Ctrl+V 粘贴截图）：
              </div>
            </div>
            <div className="tgj-onboard-actions">
              <button
                type="button"
                className="tgj-onboard-btn"
                onClick={() => {
                  setActiveTab('import');
                  setImportMode('screenshot');
                }}
              >
                <span className="tgj-onboard-icon" aria-hidden="true">📷</span>
                <div>
                  <div className="tgj-onboard-btn-title">传持仓 / 成交截图</div>
                  <div className="tgj-onboard-btn-desc">支持多图、拖拽与全局 Ctrl+V，归档后交由 AI 识别入账</div>
                </div>
              </button>
              <button
                type="button"
                className="tgj-onboard-btn"
                onClick={() => {
                  setActiveTab('import');
                  setImportMode('tabular');
                }}
              >
                <span className="tgj-onboard-icon" aria-hidden="true">📄</span>
                <div>
                  <div className="tgj-onboard-btn-title">导入券商交割单</div>
                  <div className="tgj-onboard-btn-desc">无损支持 GB18030 CSV/TXT，先预览校验再入库，可随时撤回</div>
                </div>
              </button>
              <button
                type="button"
                className="tgj-onboard-btn"
                onClick={() => {
                  setActiveTab('import');
                  setImportMode('manual');
                  setManualMode('baseline');
                }}
              >
                <span className="tgj-onboard-icon" aria-hidden="true">⚡</span>
                <div>
                  <div className="tgj-onboard-btn-title">15 秒录当前底仓</div>
                  <div className="tgj-onboard-btn-desc">直接填入代码、数量与成本价，保存后自动同步最新行情</div>
                </div>
              </button>
            </div>
            <div className="tgj-onboard-demo">
              <button
                type="button"
                className="tgj-btn"
                disabled={seedingDemo}
                onClick={() => void handleSeedDemo()}
              >
                {seedingDemo ? '生成中...' : '先体验示例账本'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'overview' && !isEmptyState && (
          <>
            <div className="tgj-hero-kpi">
              <div className="tgj-hero-top">
                <div>
                  <div className="tgj-hero-label">总资产 (CNY)</div>
                  <div className="tgj-hero-val tgj-num">
                    {summary ? fmtMoney(summary.total_assets) : loadingSummary ? '加载中...' : '--'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="tgj-hero-label">累计盈亏</div>
                  <div
                    className={`tgj-num ${pnlClass(summary?.total_pnl)}`}
                    style={{ fontSize: 16, fontWeight: 700 }}
                  >
                    {summary ? fmtMoney(summary.total_pnl, true) : '--'}
                  </div>
                  <div
                    className={`tgj-num ${pnlClass(summary?.total_return_pct)}`}
                    style={{ fontSize: 11, fontWeight: 600 }}
                  >
                    {summary ? fmtPct(summary.total_return_pct, true) : '--'}
                  </div>
                </div>
              </div>

              <div className="tgj-kpi-grid">
                <div className="tgj-kpi">
                  <div className="tgj-kpi-label">今日盈亏</div>
                  <div className={`tgj-kpi-val tgj-num ${pnlClass(summary?.daily_pnl)}`}>
                    {summary ? fmtMoney(summary.daily_pnl, true) : '--'}
                  </div>
                </div>
                <div className="tgj-kpi">
                  <div className="tgj-kpi-label">XIRR 年化</div>
                  <div className={`tgj-kpi-val tgj-num ${pnlClass(metrics?.xirr_pct)}`}>
                    {fmtPct(metrics?.xirr_pct, true)}
                  </div>
                </div>
                <div className="tgj-kpi">
                  <div className="tgj-kpi-label">最大回撤</div>
                  <div className={`tgj-kpi-val tgj-num ${metrics && metrics.max_drawdown_pct < 0 ? 'tgj-down' : 'tgj-flat'}`}>
                    {metrics ? fmtPct(metrics.max_drawdown_pct) : '--'}
                  </div>
                </div>
                <div className="tgj-kpi">
                  <div className="tgj-kpi-label">胜率</div>
                  <div className="tgj-kpi-val tgj-num">
                    {fmtPct(metrics?.win_rate_pct)}
                  </div>
                </div>
                <div className="tgj-kpi">
                  <div className="tgj-kpi-label">分红收入</div>
                  <div className="tgj-kpi-val tgj-num tgj-up">
                    {summary ? fmtMoney(summary.dividend_income) : '--'}
                  </div>
                </div>
                <div className="tgj-kpi">
                  <div className="tgj-kpi-label">现金余额</div>
                  <div className="tgj-kpi-val tgj-num">
                    {summary ? fmtMoney(summary.cash_balance) : '--'}
                  </div>
                </div>
              </div>
            </div>

            {summary && summary.equity_curve.length >= 2 && (
              <div className="tgj-card">
                <div className="tgj-card-head">
                  <div className="tgj-card-title">净值曲线 (TWR)</div>
                  <div className={`tgj-muted tgj-num ${pnlClass(metrics?.twr_pct)}`}>
                    {fmtPct(metrics?.twr_pct, true)}
                  </div>
                </div>
                <EquitySparkline points={summary.equity_curve} />
              </div>
            )}

            <div className="tgj-card">
              <div className="tgj-card-head">
                <div className="tgj-card-title">资产配置</div>
                <span className="tgj-faint tgj-num">
                  {summary ? `${summary.positions.length} 个持仓` : ''}
                </span>
              </div>
              {summary && summary.allocations_by_type.length > 0 ? (
                <>
                  <div className="tgj-alloc-bar">
                    {summary.allocations_by_type.map((slice, idx) => (
                      <div
                        key={slice.key}
                        className="tgj-alloc-seg"
                        style={{
                          width: `${Math.max(slice.pct, 0.5)}%`,
                          background: ALLOC_COLORS[idx % ALLOC_COLORS.length],
                        }}
                        title={`${slice.label}: ${fmtPct(slice.pct)}`}
                      />
                    ))}
                  </div>
                  <div className="tgj-alloc-legend">
                    {summary.allocations_by_type.map((slice, idx) => (
                      <span key={slice.key} className="tgj-legend-item">
                        <span
                          className="tgj-dot"
                          style={{ background: ALLOC_COLORS[idx % ALLOC_COLORS.length] }}
                        />
                        <span>{slice.label}</span>
                        <span className="tgj-num tgj-muted">{fmtPct(slice.pct)}</span>
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <div className="tgj-empty">暂无持仓数据，前往「导入」录入账单或截图</div>
              )}
            </div>

            {summary && (summary.top_gainers.length > 0 || summary.top_losers.length > 0) && (
              <div className="tgj-two-col">
                <div className="tgj-card">
                  <div className="tgj-card-title tgj-up">盈利榜</div>
                  {summary.top_gainers.slice(0, 4).map((p) => (
                    <div key={`${p.account_id}-${p.symbol}`} className="tgj-mover-row">
                      <span className="tgj-mover-name" title={p.name}>
                        {p.name}
                      </span>
                      <span className="tgj-num tgj-up" style={{ fontWeight: 600 }}>
                        {fmtCompactMoney(p.total_pnl)}
                      </span>
                    </div>
                  ))}
                  {summary.top_gainers.length === 0 && <div className="tgj-faint">暂无</div>}
                </div>
                <div className="tgj-card">
                  <div className="tgj-card-title tgj-down">亏损榜</div>
                  {summary.top_losers.slice(0, 4).map((p) => (
                    <div key={`${p.account_id}-${p.symbol}`} className="tgj-mover-row">
                      <span className="tgj-mover-name" title={p.name}>
                        {p.name}
                      </span>
                      <span className="tgj-num tgj-down" style={{ fontWeight: 600 }}>
                        {fmtCompactMoney(p.total_pnl)}
                      </span>
                    </div>
                  ))}
                  {summary.top_losers.length === 0 && <div className="tgj-faint">暂无</div>}
                </div>
              </div>
            )}

            {reviews.length > 0 && (
              <div className="tgj-card">
                <div className="tgj-card-head">
                  <div className="tgj-card-title">最近 AI 复盘</div>
                  <span className="tgj-faint">{reviews.length} 篇</span>
                </div>
                {reviews.slice(0, 3).map((r) => (
                  <div key={r.id} className="tgj-review-item">
                    <div className="tgj-review-title">
                      [{r.period}] {r.title}
                    </div>
                    <div className="tgj-review-body">{r.content}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB 2: CALENDAR */}
        {activeTab === 'calendar' && (
          <>
            <div className="tgj-card">
              <div className="tgj-cal-nav">
                <button
                  type="button"
                  className="tgj-btn tgj-btn-sm"
                  onClick={() => setMonth((m) => shiftMonth(m, -1))}
                >
                  上月
                </button>
                <input
                  type="month"
                  className="tgj-cal-month-input tgj-num"
                  value={month}
                  onChange={(e) => {
                    if (e.target.value) setMonth(e.target.value);
                  }}
                />
                <button
                  type="button"
                  className="tgj-btn tgj-btn-sm"
                  onClick={() => setMonth((m) => shiftMonth(m, 1))}
                >
                  下月
                </button>
              </div>

              {calendar && (
                <div className="tgj-cal-summary">
                  <div className="tgj-kpi">
                    <div className="tgj-kpi-label">本月盈亏</div>
                    <div className={`tgj-kpi-val tgj-num ${pnlClass(calendar.total_pnl)}`}>
                      {fmtMoney(calendar.total_pnl, true)}
                    </div>
                  </div>
                  <div className="tgj-kpi">
                    <div className="tgj-kpi-label">红 / 绿天数</div>
                    <div className="tgj-kpi-val tgj-num">
                      <span className="tgj-up">{calendar.positive_days}</span>
                      <span className="tgj-faint"> / </span>
                      <span className="tgj-down">{calendar.negative_days}</span>
                    </div>
                  </div>
                  <div className="tgj-kpi">
                    <div className="tgj-kpi-label">最佳单日</div>
                    <div className={`tgj-kpi-val tgj-num ${pnlClass(calendar.best_day?.daily_pnl)}`}>
                      {calendar.best_day ? fmtCompactMoney(calendar.best_day.daily_pnl) : '--'}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="tgj-cal-weekdays">
                  {['一', '二', '三', '四', '五', '六', '日'].map((w) => (
                    <div key={w}>{w}</div>
                  ))}
                </div>
                {loadingCal && !calendar ? (
                  <div className="tgj-empty">加载日历中...</div>
                ) : (
                  <div className="tgj-cal-grid">
                    {calendarCells.map((cell, idx) => {
                      if (!cell) {
                        return <div key={`empty-${idx}`} className="tgj-cal-cell is-empty" />;
                      }
                      const dayNum = Number(cell.date.slice(8, 10));
                      const tone =
                        cell.daily_pnl > 0
                          ? 'is-up'
                          : cell.daily_pnl < 0
                            ? 'is-down'
                            : '';
                      const isSel = selectedDay?.date === cell.date;
                      return (
                        <button
                          key={cell.date}
                          type="button"
                          className={`tgj-cal-cell ${tone} ${isSel ? 'is-selected' : ''}`}
                          onClick={() => setSelectedDay(cell)}
                        >
                          <span className="tgj-cal-day tgj-num">{dayNum}</span>
                          <span className={`tgj-cal-pnl tgj-num ${pnlClass(cell.daily_pnl)}`}>
                            {cell.source !== 'none' || cell.daily_pnl !== 0
                              ? fmtCompactMoney(cell.daily_pnl)
                              : cell.tx_count > 0
                                ? `${cell.tx_count}笔`
                                : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {selectedDay && (
              <div className="tgj-card">
                <div className="tgj-card-head">
                  <div className="tgj-card-title tgj-num">{selectedDay.date} 当日明细</div>
                  <span className="tgj-badge">
                    {selectedDay.source === 'snapshot'
                      ? '实盘快照'
                      : selectedDay.source === 'derived'
                        ? '净值推算'
                        : '无收益记录'}
                  </span>
                </div>
                <div className="tgj-kpi-grid">
                  <div className="tgj-kpi">
                    <div className="tgj-kpi-label">当日盈亏</div>
                    <div className={`tgj-kpi-val tgj-num ${pnlClass(selectedDay.daily_pnl)}`}>
                      {fmtMoney(selectedDay.daily_pnl, true)}
                    </div>
                  </div>
                  <div className="tgj-kpi">
                    <div className="tgj-kpi-label">当日收益率</div>
                    <div className={`tgj-kpi-val tgj-num ${pnlClass(selectedDay.daily_return_pct)}`}>
                      {fmtPct(selectedDay.daily_return_pct, true)}
                    </div>
                  </div>
                  <div className="tgj-kpi">
                    <div className="tgj-kpi-label">交易笔数</div>
                    <div className="tgj-kpi-val tgj-num">{selectedDay.tx_count}</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* TAB 3: POSITIONS & LOOKTHROUGH */}
        {activeTab === 'positions' && (
          <>
            <div className="tgj-card">
              <div className="tgj-card-head">
                <div className="tgj-pills">
                  <button
                    type="button"
                    className={`tgj-pill ${!showClosed ? 'is-active' : ''}`}
                    onClick={() => setShowClosed(false)}
                  >
                    持仓中 ({summary?.positions.length ?? 0})
                  </button>
                  <button
                    type="button"
                    className={`tgj-pill ${showClosed ? 'is-active' : ''}`}
                    onClick={() => setShowClosed(true)}
                  >
                    已清仓 ({summary?.closed_positions.length ?? 0})
                  </button>
                </div>
              </div>

              <div className="tgj-pills">
                <button
                  type="button"
                  className={`tgj-pill ${assetFilter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setAssetFilter('all')}
                >
                  全部
                </button>
                {(Object.keys(ASSET_TYPE_LABELS) as AssetType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`tgj-pill ${assetFilter === t ? 'is-active' : ''}`}
                    onClick={() => setAssetFilter(t)}
                  >
                    {ASSET_TYPE_LABELS[t]}
                  </button>
                ))}
              </div>

              {filteredPositions.length === 0 ? (
                <div className="tgj-empty">当前筛选条件下暂无标的</div>
              ) : (
                <div className="tgj-table-wrap">
                  <table className="tgj-table">
                    <thead>
                      <tr>
                        <th>名称 / 代码</th>
                        <th>市值</th>
                        <th>{showClosed ? '已实现盈亏' : '盈亏 / %'}</th>
                        <th>占比</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPositions.map((p) => {
                        const pnl = showClosed ? p.realized_pnl : p.total_pnl;
                        const isCostFallback = !showClosed && p.price_source === 'cost';
                        const isNavSynced = !showClosed && p.price_source === 'nav_cache' && Boolean(p.price_date);
                        return (
                          <tr key={`${p.account_id}-${p.symbol}-${p.closed ? 'c' : 'o'}`}>
                            <td>
                              <div className="tgj-pos-name" title={p.name}>
                                {p.name}
                              </div>
                              <div className="tgj-pos-sub tgj-num" style={{ flexWrap: 'wrap' }}>
                                <span>{p.symbol}</span>
                                <span className="tgj-badge">{ASSET_TYPE_LABELS[p.asset_type]}</span>
                                {isCostFallback && (
                                  <span className="tgj-badge tgj-badge-warn">成本价兜底</span>
                                )}
                                {isNavSynced && (
                                  <span className="tgj-badge" title={`行情日期 ${p.price_date}`}>
                                    {shortDate(p.price_date)}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="tgj-num">{fmtMoney(p.market_value)}</td>
                            <td className={`tgj-num ${pnlClass(pnl)}`}>
                              <div style={{ fontWeight: 600 }}>{fmtMoney(pnl, true)}</div>
                              {!showClosed && (
                                <div style={{ fontSize: 10 }}>
                                  {fmtPct(p.unrealized_pnl_pct, true)}
                                </div>
                              )}
                            </td>
                            <td className="tgj-num tgj-muted">{fmtPct(p.weight_pct)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="tgj-card">
              <div className="tgj-card-head">
                <div className="tgj-card-title">底层持仓穿透</div>
                <div className="tgj-look-head-right">
                  <span className="tgj-faint tgj-num">
                    {lookthrough
                      ? `CR5 ${fmtPct(lookthrough.cr5_pct)} · CR10 ${fmtPct(lookthrough.cr10_pct)}`
                      : ''}
                  </span>
                  <label className="tgj-toggle-chip" title="开启后显示单一标的、前五大及单一行业集中度警戒提示">
                    <input
                      type="checkbox"
                      checked={showRiskWarnings}
                      onChange={(e) => {
                        const next = e.target.checked;
                        setShowRiskWarnings(next);
                        try {
                          window.localStorage.setItem('dsh_touguji_show_risk_warnings', next ? '1' : '0');
                        } catch {
                          // ignore storage errors
                        }
                      }}
                    />
                    <span>警戒提示</span>
                  </label>
                </div>
              </div>

              {loadingLook && !lookthrough ? (
                <div className="tgj-empty">分析中...</div>
              ) : lookthrough && lookthrough.total_assets > 0 ? (
                <>
                  <div className="tgj-alloc-bar">
                    <div
                      className="tgj-alloc-seg"
                      style={{ width: `${lookthrough.equity_pct}%`, background: '#d93025' }}
                      title={`股票 ${fmtPct(lookthrough.equity_pct)}`}
                    />
                    <div
                      className="tgj-alloc-seg"
                      style={{ width: `${lookthrough.bond_pct}%`, background: '#2563eb' }}
                      title={`债券 ${fmtPct(lookthrough.bond_pct)}`}
                    />
                    <div
                      className="tgj-alloc-seg"
                      style={{ width: `${lookthrough.cash_pct}%`, background: '#10b981' }}
                      title={`现金 ${fmtPct(lookthrough.cash_pct)}`}
                    />
                    <div
                      className="tgj-alloc-seg"
                      style={{ width: `${lookthrough.other_pct}%`, background: '#94a3b8' }}
                      title={`其他 ${fmtPct(lookthrough.other_pct)}`}
                    />
                  </div>
                  <div className="tgj-alloc-legend">
                    <span className="tgj-legend-item">
                      <span className="tgj-dot" style={{ background: '#d93025' }} />
                      股票 <span className="tgj-num tgj-muted">{fmtPct(lookthrough.equity_pct)}</span>
                    </span>
                    <span className="tgj-legend-item">
                      <span className="tgj-dot" style={{ background: '#2563eb' }} />
                      债券 <span className="tgj-num tgj-muted">{fmtPct(lookthrough.bond_pct)}</span>
                    </span>
                    <span className="tgj-legend-item">
                      <span className="tgj-dot" style={{ background: '#10b981' }} />
                      现金 <span className="tgj-num tgj-muted">{fmtPct(lookthrough.cash_pct)}</span>
                    </span>
                    <span className="tgj-legend-item">
                      <span className="tgj-dot" style={{ background: '#94a3b8' }} />
                      其他 <span className="tgj-num tgj-muted">{fmtPct(lookthrough.other_pct)}</span>
                    </span>
                  </div>

                  {showRiskWarnings && lookthrough.warnings.length > 0 && (
                    <div className="tgj-warn-list">
                      {lookthrough.warnings.map((w, i) => (
                        <div key={i} className="tgj-warn-item">
                          ⚠ {w}
                        </div>
                      ))}
                    </div>
                  )}

                  {lookthrough.sectors.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div className="tgj-muted" style={{ fontWeight: 600 }}>行业暴露</div>
                      {lookthrough.sectors.slice(0, 8).map((sec) => (
                        <div key={sec.key} className="tgj-bar-row">
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {sec.label}
                          </span>
                          <div className="tgj-bar-track">
                            <div
                              className="tgj-bar-fill"
                              style={{ width: `${Math.min(100, Math.max(sec.pct, 1))}%` }}
                            />
                          </div>
                          <span className="tgj-num tgj-muted" style={{ textAlign: 'right' }}>
                            {fmtPct(sec.pct)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="tgj-empty">暂无足够的持仓穿透数据</div>
              )}
            </div>
          </>
        )}

        {/* TAB 4: IMPORT */}
        {activeTab === 'import' && (
          <>
            <div className="tgj-seg" role="tablist" aria-label="导入方式">
              <button
                type="button"
                role="tab"
                className={`tgj-seg-btn ${importMode === 'screenshot' ? 'is-active' : ''}`}
                onClick={() => setImportMode('screenshot')}
              >
                截图入账
              </button>
              <button
                type="button"
                role="tab"
                className={`tgj-seg-btn ${importMode === 'tabular' ? 'is-active' : ''}`}
                onClick={() => setImportMode('tabular')}
              >
                账单导入
              </button>
              <button
                type="button"
                role="tab"
                className={`tgj-seg-btn ${importMode === 'manual' ? 'is-active' : ''}`}
                onClick={() => setImportMode('manual')}
              >
                录底仓·记一笔
              </button>
            </div>

            {/* MODE 1: SCREENSHOT */}
            {importMode === 'screenshot' && (
              <>
                <div className="tgj-card">
                  <div className="tgj-card-head">
                    <div className="tgj-card-title">截图入账</div>
                    <span className="tgj-faint">全局 Ctrl+V / 多图拖拽</span>
                  </div>

                  <div
                    className={`tgj-dropzone ${isDragging ? 'is-drag' : ''}`}
                    onClick={() => shotInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      void queueShotFiles(Array.from(e.dataTransfer.files ?? []));
                    }}
                  >
                    <input
                      ref={shotInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const list = Array.from(e.target.files ?? []);
                        e.target.value = '';
                        if (list.length > 0) void queueShotFiles(list);
                      }}
                    />
                    {pendingShots.length > 0 ? (
                      <div
                        className="tgj-shot-queue"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {pendingShots.map((shot) => (
                          <div key={shot.id} className="tgj-shot-queue-item">
                            <img
                              src={shot.dataUrl}
                              alt={shot.filename}
                              className="tgj-shot-queue-thumb"
                            />
                            <button
                              type="button"
                              className="tgj-shot-queue-remove"
                              aria-label="移除"
                              onClick={() =>
                                setPendingShots((prev) => prev.filter((s) => s.id !== shot.id))
                              }
                            >
                              ×
                            </button>
                            <div className="tgj-shot-queue-name">{shot.filename}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <>
                        <IconImage />
                        <div style={{ fontWeight: 500 }}>点击多选、拖拽或任意页面 Ctrl+V 粘贴截图</div>
                        <div className="tgj-faint">持仓 / 成交 / 当日盈亏 / 分红 自动分类归档</div>
                      </>
                    )}
                  </div>

                  <div className="tgj-form-grid">
                    <div className="tgj-field">
                      <label>截图分类</label>
                      <select
                        className="tgj-select"
                        value={shotCategory}
                        onChange={(e) => setShotCategory(e.target.value as ScreenshotCategory | 'auto')}
                      >
                        <option value="auto">自动识别</option>
                        <option value="holdings_snapshot">持仓快照</option>
                        <option value="trade_order">成交记录</option>
                        <option value="daily_pnl">当日盈亏</option>
                        <option value="dividend">分红派息</option>
                        <option value="fund_detail">基金详情</option>
                        <option value="other">其他</option>
                      </select>
                    </div>
                    <div className="tgj-field">
                      <label>平台 (可选)</label>
                      <input
                        className="tgj-input"
                        placeholder="如 支付宝 / 天天基金 / 同花顺"
                        value={shotPlatform}
                        onChange={(e) => setShotPlatform(e.target.value)}
                      />
                    </div>
                    <div className="tgj-field is-full">
                      <label>说明 / 备注 (辅助分类)</label>
                      <input
                        className="tgj-input"
                        placeholder="如 2026-12 支付宝基金持仓"
                        value={shotHint}
                        onChange={(e) => setShotHint(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    {pendingShots.length > 0 && (
                      <button
                        type="button"
                        className="tgj-btn"
                        onClick={() => setPendingShots([])}
                      >
                        清空队列
                      </button>
                    )}
                    <button
                      type="button"
                      className="tgj-btn"
                      disabled={pendingShots.length === 0 || uploadingShot}
                      onClick={() => void handleUploadShots(false)}
                    >
                      仅归档
                    </button>
                    <button
                      type="button"
                      className="tgj-btn tgj-btn-primary"
                      disabled={pendingShots.length === 0 || uploadingShot || parsingBatchId !== null}
                      onClick={() => void handleUploadShots(true)}
                    >
                      {uploadingShot
                        ? '归档中...'
                        : pendingShots.length > 1
                          ? `归档(${pendingShots.length})并让 AI 识别入账`
                          : '归档并让 AI 识别入账'}
                    </button>
                  </div>

                  {fallbackPrompt !== null && (
                    <div className="tgj-prompt-box">
                      <div className="tgj-card-head">
                        <span className="tgj-muted" style={{ fontWeight: 600 }}>
                          复制以下指令发送到对话即可入库
                        </span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            type="button"
                            className="tgj-btn tgj-btn-sm"
                            onClick={() => {
                              void handleCopyPrompt(fallbackPrompt).then((ok) => {
                                setBanner({
                                  kind: ok ? 'ok' : 'warn',
                                  text: ok ? '已复制到剪贴板' : '请全选下方文本手动复制',
                                });
                              });
                            }}
                          >
                            复制
                          </button>
                          <button
                            type="button"
                            className="tgj-btn tgj-btn-sm"
                            onClick={() => setFallbackPrompt(null)}
                          >
                            关闭
                          </button>
                        </div>
                      </div>
                      <textarea
                        className="tgj-textarea"
                        readOnly
                        value={fallbackPrompt}
                        onFocus={(e) => e.currentTarget.select()}
                      />
                    </div>
                  )}
                </div>

                {/* Screenshot gallery */}
                <div className="tgj-card">
                  <div className="tgj-card-head">
                    <div className="tgj-card-title">截图归档墙</div>
                    <span className="tgj-faint tgj-num">{screenshots.length} 张</span>
                  </div>
                  <div className="tgj-pills">
                    {(
                      [
                        'all',
                        'holdings_snapshot',
                        'trade_order',
                        'daily_pnl',
                        'dividend',
                        'fund_detail',
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`tgj-pill ${galleryFilter === cat ? 'is-active' : ''}`}
                        onClick={() => setGalleryFilter(cat)}
                      >
                        {SHOT_CATEGORY_LABELS[cat]}
                      </button>
                    ))}
                  </div>
                  {screenshots.length === 0 ? (
                    <div className="tgj-empty">暂无归档截图</div>
                  ) : (
                    <div className="tgj-gallery">
                      {screenshots.map((shot) => {
                        const cat = (shot.category ?? 'other') as ScreenshotCategory;
                        const isParsed = shot.inserted_count > 0;
                        return (
                          <div key={shot.id} className="tgj-shot-card">
                            <img
                              className="tgj-shot-thumb"
                              src={getScreenshotUrl(shot.id)}
                              alt={shot.filename ?? shot.id}
                              loading="lazy"
                            />
                            <div className="tgj-shot-meta">
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4, alignItems: 'center' }}>
                                <span className="tgj-badge">{SHOT_CATEGORY_LABELS[cat] ?? cat}</span>
                                <span
                                  className={`tgj-badge tgj-num ${
                                    isParsed ? 'tgj-badge-ok' : 'tgj-badge-warn'
                                  }`}
                                >
                                  {isParsed ? `已入库 ${shot.inserted_count}` : '待识别'}
                                </span>
                              </div>
                              <div className="tgj-faint tgj-num">
                                {shot.created_at.slice(0, 10)} · {shot.platform || '通用'}
                              </div>
                              {!isParsed && (
                                <div className="tgj-shot-actions">
                                  <button
                                    type="button"
                                    className="tgj-btn tgj-btn-sm tgj-btn-primary"
                                    disabled={parsingBatchId === shot.id}
                                    onClick={() => void triggerParseForBatch(shot.id)}
                                  >
                                    {parsingBatchId === shot.id ? '发送中' : 'AI 识别'}
                                  </button>
                                  <button
                                    type="button"
                                    className="tgj-btn tgj-btn-sm"
                                    onClick={() => {
                                      setImportMode('manual');
                                      setManualMode('baseline');
                                    }}
                                  >
                                    对照手录
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* MODE 2: TABULAR IMPORT */}
            {importMode === 'tabular' && (
              <>
                <div className="tgj-card">
                  <div className="tgj-card-head">
                    <div className="tgj-card-title">账单导入 (CSV / TSV / JSON)</div>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button
                        type="button"
                        className="tgj-btn tgj-btn-sm"
                        onClick={handleDownloadCsvTemplate}
                      >
                        下载标准模板
                      </button>
                      <button
                        type="button"
                        className="tgj-btn tgj-btn-sm"
                        onClick={() => tabularFileRef.current?.click()}
                      >
                        选择文件
                      </button>
                    </div>
                    <input
                      ref={tabularFileRef}
                      type="file"
                      accept=".csv,.tsv,.txt,.json,.xls,.xlsx"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        void handleTabularFile(file);
                      }}
                    />
                  </div>

                  {/* Collapsible platform export guides */}
                  <div className="tgj-pills">
                    <span className="tgj-faint">导出指引：</span>
                    {(Object.keys(PLATFORM_GUIDES) as GuidePlatformKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        className={`tgj-pill ${openGuide === key ? 'is-active' : ''}`}
                        onClick={() => setOpenGuide((prev) => (prev === key ? null : key))}
                      >
                        {PLATFORM_GUIDES[key].label}
                      </button>
                    ))}
                  </div>
                  {openGuide && (
                    <div className="tgj-guide-box">
                      <div style={{ fontWeight: 600, color: 'var(--tgj-fg)' }}>
                        {PLATFORM_GUIDES[openGuide].label} 3 步导出
                      </div>
                      <ol className="tgj-guide-steps">
                        {PLATFORM_GUIDES[openGuide].steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Dropzone for raw-byte file upload (lossless GB18030) */}
                  <div
                    className={`tgj-dropzone ${isTabularDragging ? 'is-drag' : ''}`}
                    style={{ padding: '10px' }}
                    onClick={() => tabularFileRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsTabularDragging(true);
                    }}
                    onDragLeave={() => setIsTabularDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsTabularDragging(false);
                      void handleTabularFile(e.dataTransfer.files?.[0]);
                    }}
                  >
                    {tabularFilename ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <span style={{ fontWeight: 600 }}>{tabularFilename}</span>
                        <span className="tgj-badge">二进制原样读取</span>
                        <button
                          type="button"
                          className="tgj-btn tgj-btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTabularFileBase64(null);
                            setTabularFilename(null);
                            setTabularPreview(null);
                            setColumnOverrides({});
                          }}
                        >
                          清除文件
                        </button>
                      </div>
                    ) : (
                      <div className="tgj-faint">
                        拖拽或点击选择 CSV / TSV / TXT / JSON（无损识别 GB18030 / UTF-8）
                      </div>
                    )}
                  </div>

                  <textarea
                    className="tgj-textarea"
                    placeholder="或直接粘贴 CSV / TSV / JSON 交割单文本（在 Excel 中 Ctrl+A 复制后可直接粘贴）"
                    value={tabularText}
                    onChange={(e) => {
                      setTabularText(e.target.value);
                      if (tabularFileBase64) {
                        setTabularFileBase64(null);
                        setTabularFilename(null);
                      }
                      setTabularPreview(null);
                    }}
                  />

                  <div className="tgj-form-grid">
                    <div className="tgj-field">
                      <label>格式</label>
                      <select
                        className="tgj-select"
                        value={tabularSourceType}
                        onChange={(e) =>
                          setTabularSourceType(e.target.value as 'paste' | 'csv' | 'tsv' | 'json')
                        }
                      >
                        <option value="paste">自动识别</option>
                        <option value="csv">CSV</option>
                        <option value="tsv">TSV</option>
                        <option value="json">JSON</option>
                      </select>
                    </div>
                    <div className="tgj-field">
                      <label>平台 (可选)</label>
                      <input
                        className="tgj-input"
                        placeholder="自动检测"
                        value={tabularPlatform}
                        onChange={(e) => setTabularPlatform(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="tgj-btn"
                      disabled={previewingTabular || (!tabularFileBase64 && !tabularText.trim())}
                      onClick={() =>
                        void runTabularPreview({
                          fileBase64: tabularFileBase64,
                          filename: tabularFilename,
                          content: tabularText,
                          sourceType: tabularSourceType,
                          platform: tabularPlatform,
                          overrides: columnOverrides,
                        })
                      }
                    >
                      {previewingTabular ? '解析中...' : '解析预览'}
                    </button>
                    <button
                      type="button"
                      className="tgj-btn tgj-btn-primary"
                      disabled={
                        importingTabular ||
                        (!tabularFileBase64 && !tabularText.trim()) ||
                        Boolean(tabularPreview?.xlsx_detected)
                      }
                      onClick={() => void handleImportTabular()}
                    >
                      {importingTabular
                        ? '导入中...'
                        : tabularPreview && tabularPreview.would_insert > 0
                          ? `确认导入 (${tabularPreview.would_insert} 笔)`
                          : '一键导入'}
                    </button>
                  </div>

                  {/* Dry-run Preview Card */}
                  {tabularPreview && (
                    <div className="tgj-preview-card">
                      <div className="tgj-card-head">
                        <div className="tgj-card-title">解析预览</div>
                        <div className="tgj-preview-stats">
                          <span className="tgj-badge">{tabularPreview.detected_platform}</span>
                          <span className="tgj-badge">{tabularPreview.detected_encoding}</span>
                          {tabularPreview.file_deduplicated && (
                            <span className="tgj-badge tgj-badge-warn">文件已导入过</span>
                          )}
                        </div>
                      </div>

                      <div className="tgj-preview-stats tgj-num">
                        <span className="tgj-badge tgj-badge-ok">将新增 {tabularPreview.would_insert}</span>
                        <span className="tgj-badge">将跳过 {tabularPreview.would_skip}</span>
                        <span className="tgj-faint">共识别 {tabularPreview.row_count} 行</span>
                      </div>

                      {tabularPreview.warnings.length > 0 && (
                        <div className="tgj-warn-list">
                          {tabularPreview.warnings.map((w, idx) => (
                            <div key={idx} className="tgj-warn-item">
                              ⚠ {w}
                            </div>
                          ))}
                        </div>
                      )}

                      {tabularPreview.headers.length > 0 && !tabularPreview.xlsx_detected && (
                        <div>
                          <div className="tgj-faint" style={{ marginBottom: 4 }}>
                            列映射（如识别有误可手动调整，自动重新预览）
                          </div>
                          <div className="tgj-col-map-grid">
                            {COLUMN_MAP_FIELDS.map(({ key, label }) => {
                              const currentVal =
                                columnOverrides[key] !== undefined
                                  ? String(columnOverrides[key])
                                  : tabularPreview.column_map[key] !== undefined &&
                                      tabularPreview.column_map[key] >= 0
                                    ? String(tabularPreview.column_map[key])
                                    : '';
                              return (
                                <div key={key} className="tgj-field">
                                  <label>{label}</label>
                                  <select
                                    className="tgj-select"
                                    style={{ fontSize: 11, padding: '3px 5px' }}
                                    value={currentVal}
                                    onChange={(e) => void handleColumnOverrideChange(key, e.target.value)}
                                  >
                                    <option value="">（自动/未映射）</option>
                                    {tabularPreview.headers.map((h, idx) => (
                                      <option key={`${idx}-${h}`} value={String(idx)}>
                                        {idx + 1}. {h || `列${idx + 1}`}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {tabularPreview.preview_rows.length > 0 && (
                        <div className="tgj-table-wrap">
                          <table className="tgj-table">
                            <thead>
                              <tr>
                                <th>日期</th>
                                <th>标的</th>
                                <th>类型</th>
                                <th>数量</th>
                                <th>金额</th>
                                <th>状态</th>
                              </tr>
                            </thead>
                            <tbody>
                              {tabularPreview.preview_rows.slice(0, 5).map((row, idx) => (
                                <tr key={`${row.tx_date}-${row.symbol}-${idx}`}>
                                  <td className="tgj-num" style={{ textAlign: 'left' }}>
                                    {row.tx_date}
                                  </td>
                                  <td>
                                    <div style={{ fontWeight: 600 }}>{row.name || row.symbol}</div>
                                    <div className="tgj-faint tgj-num">{row.symbol}</div>
                                  </td>
                                  <td>{TX_TYPE_LABELS[row.tx_type] ?? row.tx_type}</td>
                                  <td className="tgj-num">{row.quantity}</td>
                                  <td className="tgj-num">{fmtMoney(row.amount)}</td>
                                  <td>
                                    <span
                                      className={`tgj-badge ${
                                        row.duplicate ? 'tgj-badge-warn' : 'tgj-badge-ok'
                                      }`}
                                    >
                                      {row.duplicate ? '重复' : '新增'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Recent imports with one-click undo */}
                <div className="tgj-card">
                  <div className="tgj-card-head">
                    <div className="tgj-card-title">最近导入记录</div>
                    <span className="tgj-faint tgj-num">{imports.length} 批</span>
                  </div>
                  {imports.length === 0 ? (
                    <div className="tgj-empty">暂无导入批次</div>
                  ) : (
                    <div className="tgj-import-list">
                      {imports.slice(0, 15).map((batch) => {
                        const isConfirming = confirmDeleteId === batch.id;
                        const isDeleting = deletingBatchId === batch.id;
                        return (
                          <div key={batch.id} className="tgj-import-row">
                            <div className="tgj-import-meta">
                              <div className="tgj-import-title">
                                {batch.filename || batch.summary || batch.platform || batch.id}
                              </div>
                              <div className="tgj-faint tgj-num">
                                {SOURCE_TYPE_LABELS[batch.source_type] ?? batch.source_type} ·{' '}
                                {batch.platform || '通用'} · 入库 {batch.inserted_count} ·{' '}
                                {batch.created_at.slice(0, 10)}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                              {isConfirming ? (
                                <>
                                  <button
                                    type="button"
                                    className="tgj-btn tgj-btn-sm tgj-btn-danger"
                                    disabled={isDeleting}
                                    onClick={() => void handleDeleteBatch(batch.id)}
                                  >
                                    {isDeleting ? '撤回中' : '确认撤回'}
                                  </button>
                                  <button
                                    type="button"
                                    className="tgj-btn tgj-btn-sm"
                                    onClick={() => setConfirmDeleteId(null)}
                                  >
                                    取消
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="tgj-btn tgj-btn-sm"
                                  onClick={() => setConfirmDeleteId(batch.id)}
                                >
                                  撤回
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* MODE 3: QUICK BASELINE HOLDINGS & MANUAL TX */}
            {importMode === 'manual' && (
              <div className="tgj-card">
                <div className="tgj-seg tgj-seg-2" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    className={`tgj-seg-btn ${manualMode === 'baseline' ? 'is-active' : ''}`}
                    onClick={() => setManualMode('baseline')}
                  >
                    快速录底仓
                  </button>
                  <button
                    type="button"
                    role="tab"
                    className={`tgj-seg-btn ${manualMode === 'tx' ? 'is-active' : ''}`}
                    onClick={() => setManualMode('tx')}
                  >
                    记一笔流水
                  </button>
                </div>

                {manualMode === 'baseline' ? (
                  <form
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    onSubmit={(e) => void handleSaveBaseline(e)}
                  >
                    <div className="tgj-faint">
                      直接录入当前持有标的，保存后自动同步公开行情并计算实时盈亏。
                    </div>
                    <div className="tgj-form-grid">
                      <div className="tgj-field">
                        <label>快照日期</label>
                        <input
                          type="date"
                          className="tgj-input tgj-num"
                          value={baselineDate}
                          onChange={(e) => setBaselineDate(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>平台/账户 (可选)</label>
                        <input
                          className="tgj-input"
                          placeholder="如 华泰 / 支付宝"
                          value={baselinePlatform}
                          onChange={(e) => setBaselinePlatform(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="tgj-hold-head">
                      <span>代码 *</span>
                      <span>名称</span>
                      <span>数量 *</span>
                      <span>成本价</span>
                      <span />
                    </div>
                    <div className="tgj-hold-rows">
                      {baselineRows.map((row) => (
                        <div key={row.id} className="tgj-hold-row">
                          <input
                            className="tgj-input tgj-num"
                            placeholder="600519"
                            value={row.symbol}
                            onChange={(e) => updateBaselineRow(row.id, 'symbol', e.target.value)}
                          />
                          <input
                            className="tgj-input"
                            placeholder="可选"
                            value={row.name}
                            onChange={(e) => updateBaselineRow(row.id, 'name', e.target.value)}
                          />
                          <input
                            type="number"
                            step="any"
                            className="tgj-input tgj-num"
                            placeholder="100"
                            value={row.quantity}
                            onChange={(e) => updateBaselineRow(row.id, 'quantity', e.target.value)}
                          />
                          <input
                            type="number"
                            step="any"
                            className="tgj-input tgj-num"
                            placeholder="均价"
                            value={row.cost_price}
                            onChange={(e) => updateBaselineRow(row.id, 'cost_price', e.target.value)}
                          />
                          <button
                            type="button"
                            className="tgj-hold-del"
                            disabled={baselineRows.length <= 1}
                            aria-label="删除行"
                            onClick={() =>
                              setBaselineRows((prev) => prev.filter((r) => r.id !== row.id))
                            }
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                      <button
                        type="button"
                        className="tgj-btn"
                        onClick={() => setBaselineRows((prev) => [...prev, createBaselineRow()])}
                      >
                        + 添加一行
                      </button>
                      <button
                        type="submit"
                        className="tgj-btn tgj-btn-primary"
                        disabled={savingBaseline}
                      >
                        {savingBaseline ? '保存并同步中...' : '保存底仓并同步行情'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    onSubmit={(e) => void handleManualTx(e)}
                  >
                    <div className="tgj-form-grid">
                      <div className="tgj-field">
                        <label>代码 *</label>
                        <input
                          className="tgj-input"
                          placeholder="600519 / 110011"
                          value={txSymbol}
                          onChange={(e) => setTxSymbol(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>名称</label>
                        <input
                          className="tgj-input"
                          placeholder="可选"
                          value={txName}
                          onChange={(e) => setTxName(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>资产类型</label>
                        <select
                          className="tgj-select"
                          value={txAssetType}
                          onChange={(e) => setTxAssetType(e.target.value as AssetType | 'auto')}
                        >
                          <option value="auto">自动判断</option>
                          {(Object.keys(ASSET_TYPE_LABELS) as AssetType[]).map((t) => (
                            <option key={t} value={t}>
                              {ASSET_TYPE_LABELS[t]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="tgj-field">
                        <label>交易类型</label>
                        <select
                          className="tgj-select"
                          value={txType}
                          onChange={(e) => setTxType(e.target.value as TxType)}
                        >
                          {(Object.keys(TX_TYPE_LABELS) as TxType[]).map((t) => (
                            <option key={t} value={t}>
                              {TX_TYPE_LABELS[t]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="tgj-field">
                        <label>日期</label>
                        <input
                          type="date"
                          className="tgj-input tgj-num"
                          value={txDate}
                          onChange={(e) => setTxDate(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>数量/份额</label>
                        <input
                          type="number"
                          step="any"
                          className="tgj-input tgj-num"
                          placeholder="0"
                          value={txQty}
                          onChange={(e) => setTxQty(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>价格/净值</label>
                        <input
                          type="number"
                          step="any"
                          className="tgj-input tgj-num"
                          placeholder="0"
                          value={txPrice}
                          onChange={(e) => setTxPrice(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>手续费</label>
                        <input
                          type="number"
                          step="any"
                          className="tgj-input tgj-num"
                          placeholder="0"
                          value={txFee}
                          onChange={(e) => setTxFee(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>金额 (选填)</label>
                        <input
                          type="number"
                          step="any"
                          className="tgj-input tgj-num"
                          placeholder="默认 数量×价格"
                          value={txAmount}
                          onChange={(e) => setTxAmount(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field">
                        <label>平台/账户</label>
                        <input
                          className="tgj-input"
                          placeholder="如 支付宝 / 华泰"
                          value={txPlatform}
                          onChange={(e) => setTxPlatform(e.target.value)}
                        />
                      </div>
                      <div className="tgj-field is-full">
                        <label>备注</label>
                        <input
                          className="tgj-input"
                          placeholder="可选"
                          value={txNote}
                          onChange={(e) => setTxNote(e.target.value)}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="submit"
                        className="tgj-btn tgj-btn-primary"
                        disabled={savingTx}
                      >
                        {savingTx ? '保存中...' : '保存流水'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
