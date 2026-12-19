import type {
  BaselineHoldingInput,
  CalendarMonthSummary,
  ColumnOverrides,
  DeleteBatchResult,
  DemoSeedResult,
  ImportBatch,
  LookthroughReport,
  PortfolioSummary,
  ReviewNote,
  ScreenshotCategory,
  ScreenshotImportInput,
  ScreenshotImportResult,
  ScreenshotParseTriggerResult,
  TabularImportResult,
  TabularPreviewResult,
  Transaction,
  TransactionInput,
} from '../types';

export const API_BASE = '/plugins/dsh-touguji';

export interface QuoteSyncResponse {
  updated: Array<{
    symbol: string;
    price_date: string;
    price: number;
    prev_price?: number;
    daily_change_pct?: number;
    source: string;
    updated_at: string;
  }>;
  failed: Array<{ symbol: string; reason: string }>;
  updated_count?: number;
  failed_count?: number;
}

export interface RecordTxResponse {
  transaction?: Transaction;
  inserted?: boolean;
  deduplicated?: boolean;
}

export interface TabularImportPayload {
  content?: string;
  file_base64?: string;
  source_type?: 'csv' | 'tsv' | 'json' | 'paste';
  platform?: string;
  account_name?: string;
  filename?: string;
  dry_run?: boolean;
  column_overrides?: ColumnOverrides;
  auto_sync_quotes?: boolean;
}

export interface SaveHoldingsBatchPayload {
  holdings: BaselineHoldingInput[];
  platform?: string;
  account_name?: string;
  snapshot_date?: string;
  auto_sync_quotes?: boolean;
}

export interface SaveHoldingsBatchResult {
  batch: ImportBatch;
  inserted_snapshots: number;
  quote_sync?: QuoteSyncResponse;
}

export interface TriggerScreenshotParsePayload {
  batch_id: string;
  session_id?: string;
}

export interface SaveReviewInput {
  period: string;
  title: string;
  content: string;
  tags?: string[];
}

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'same-origin',
  });

  const text = await res.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!res.ok) {
        throw new ApiError(text || `请求失败 (${res.status})`, res.status);
      }
      throw new ApiError('服务端返回了无效的 JSON 数据', res.status);
    }
  }

  if (!res.ok) {
    const errObj = data as { error?: string; message?: string } | undefined;
    const msg =
      errObj?.error || errObj?.message || `请求失败 (HTTP ${res.status})`;
    throw new ApiError(msg, res.status);
  }

  return data as T;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') {
      search.set(k, String(v));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export function fetchSummary(accountId?: string): Promise<PortfolioSummary> {
  return requestJson<PortfolioSummary>(
    `/summary${buildQuery({ account_id: accountId })}`,
  );
}

export function fetchCalendar(
  month: string,
  accountId?: string,
): Promise<CalendarMonthSummary> {
  return requestJson<CalendarMonthSummary>(
    `/calendar${buildQuery({ month, account_id: accountId })}`,
  );
}

export function fetchLookthrough(accountId?: string): Promise<LookthroughReport> {
  return requestJson<LookthroughReport>(
    `/lookthrough${buildQuery({ account_id: accountId })}`,
  );
}

export async function fetchScreenshots(
  category?: ScreenshotCategory | 'all',
): Promise<ImportBatch[]> {
  const cat = category && category !== 'all' ? category : undefined;
  const raw = await requestJson<
    ImportBatch[] | { items?: ImportBatch[]; screenshots?: ImportBatch[]; batches?: ImportBatch[] }
  >(`/screenshots${buildQuery({ category: cat })}`);
  if (Array.isArray(raw)) return raw;
  return raw.screenshots ?? raw.items ?? raw.batches ?? [];
}

export function getScreenshotUrl(id: string): string {
  return `${API_BASE}/screenshot${buildQuery({ id })}`;
}

export function recordTransaction(
  input: TransactionInput,
): Promise<RecordTxResponse> {
  return requestJson<RecordTxResponse>('/transactions', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function importTabular(
  payload: TabularImportPayload & { dry_run: true },
): Promise<TabularPreviewResult>;
export function importTabular(
  payload: TabularImportPayload & { dry_run?: false },
): Promise<TabularImportResult>;
export function importTabular(
  payload: TabularImportPayload,
): Promise<TabularImportResult | TabularPreviewResult>;
export function importTabular(
  payload: TabularImportPayload,
): Promise<TabularImportResult | TabularPreviewResult> {
  return requestJson<TabularImportResult | TabularPreviewResult>('/import/tabular', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listImports(): Promise<ImportBatch[]> {
  const raw = await requestJson<
    ImportBatch[] | { imports?: ImportBatch[]; items?: ImportBatch[]; batches?: ImportBatch[] }
  >('/imports');
  if (Array.isArray(raw)) return raw;
  return raw.imports ?? raw.batches ?? raw.items ?? [];
}

export function deleteImportBatch(id: string): Promise<DeleteBatchResult> {
  return requestJson<DeleteBatchResult>(`/imports${buildQuery({ id })}`, {
    method: 'DELETE',
  });
}

export function saveHoldingsBatch(
  payload: SaveHoldingsBatchPayload,
): Promise<SaveHoldingsBatchResult> {
  return requestJson<SaveHoldingsBatchResult>('/snapshots/batch', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function seedDemoPortfolio(): Promise<DemoSeedResult> {
  return requestJson<DemoSeedResult>('/demo/seed', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function triggerScreenshotParse(
  payload: TriggerScreenshotParsePayload,
): Promise<ScreenshotParseTriggerResult> {
  return requestJson<ScreenshotParseTriggerResult>('/import/screenshot-parse', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function importScreenshot(
  input: ScreenshotImportInput,
): Promise<ScreenshotImportResult> {
  return requestJson<ScreenshotImportResult>('/import/screenshot', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function syncQuotes(): Promise<QuoteSyncResponse> {
  return requestJson<QuoteSyncResponse>('/quotes/sync', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function fetchReviews(): Promise<ReviewNote[]> {
  const raw = await requestJson<
    ReviewNote[] | { items?: ReviewNote[]; reviews?: ReviewNote[]; notes?: ReviewNote[] }
  >('/reviews');
  if (Array.isArray(raw)) return raw;
  return raw.reviews ?? raw.notes ?? raw.items ?? [];
}

export function saveReview(input: SaveReviewInput): Promise<ReviewNote> {
  return requestJson<ReviewNote>('/reviews', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
