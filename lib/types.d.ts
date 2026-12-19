/**
 * 投股基 (dsh-touguji) — 核心领域模型与共享类型契约
 */
export type AssetType = 'a_stock' | 'etf' | 'otc_fund' | 'convertible_bond' | 'hk_stock' | 'us_stock' | 'cash';
export type Market = 'CN' | 'HK' | 'US' | 'OTC';
export type FundCategory = 'equity' | 'hybrid' | 'bond_fund' | 'money_fund' | 'qdii' | 'index' | 'other';
export type TxType = 'buy' | 'sell' | 'dividend' | 'reinvest' | 'deposit' | 'withdraw' | 'fee' | 'split' | 'bonus_share';
export type ScreenshotCategory = 'holdings_snapshot' | 'trade_order' | 'daily_pnl' | 'dividend' | 'fund_detail' | 'other';
export type ImportSourceType = 'csv' | 'tsv' | 'json' | 'paste' | 'screenshot' | 'manual';
export interface Account {
    id: string;
    name: string;
    platform: string;
    currency: string;
    note?: string;
    created_at: string;
}
export interface Asset {
    symbol: string;
    name: string;
    asset_type: AssetType;
    market: Market;
    category?: FundCategory | string;
    sector?: string;
    currency: string;
    updated_at: string;
}
export interface Transaction {
    id: string;
    account_id: string;
    symbol: string;
    name: string;
    asset_type: AssetType;
    tx_type: TxType;
    tx_date: string;
    quantity: number;
    price: number;
    amount: number;
    fee: number;
    currency: string;
    note?: string;
    source_batch_id?: string;
    fingerprint: string;
    created_at: string;
}
export interface TransactionInput {
    account_id?: string;
    account_name?: string;
    platform?: string;
    symbol: string;
    name?: string;
    asset_type?: AssetType;
    tx_type: TxType;
    tx_date: string;
    quantity?: number;
    price?: number;
    amount?: number;
    fee?: number;
    currency?: string;
    note?: string;
    source_batch_id?: string;
}
export interface PositionSnapshot {
    id: string;
    account_id: string;
    symbol: string;
    name: string;
    asset_type: AssetType;
    snapshot_date: string;
    quantity: number;
    cost_price: number;
    current_price: number;
    market_value: number;
    unrealized_pnl: number;
    daily_pnl?: number;
    source_batch_id?: string;
    created_at: string;
}
export interface NavCacheEntry {
    symbol: string;
    price_date: string;
    price: number;
    prev_price?: number;
    daily_change_pct?: number;
    source: string;
    updated_at: string;
}
export interface FundHoldingEntry {
    id?: number;
    fund_symbol: string;
    report_date: string;
    stock_symbol: string;
    stock_name: string;
    sector?: string;
    weight: number;
}
export interface ImportBatch {
    id: string;
    source_type: ImportSourceType;
    platform: string;
    filename?: string;
    category?: ScreenshotCategory | string;
    file_hash: string;
    archive_path?: string;
    row_count: number;
    inserted_count: number;
    skipped_count: number;
    summary?: string;
    created_at: string;
}
export interface ReviewNote {
    id: string;
    period: string;
    title: string;
    content: string;
    tags?: string[];
    created_at: string;
}
export interface ScreenshotHoldingExtract {
    symbol: string;
    name?: string;
    asset_type?: AssetType;
    quantity?: number;
    cost_price?: number;
    current_price?: number;
    market_value?: number;
    unrealized_pnl?: number;
    daily_pnl?: number;
}
export interface ScreenshotDailyPnlExtract {
    date: string;
    daily_pnl: number;
    daily_return_pct?: number;
    total_assets?: number;
    note?: string;
}
export interface ScreenshotImportInput {
    file_path?: string;
    data_url?: string;
    filename?: string;
    platform?: string;
    account_id?: string;
    account_name?: string;
    category?: ScreenshotCategory;
    hint_text?: string;
    snapshot_date?: string;
    holdings?: ScreenshotHoldingExtract[];
    transactions?: TransactionInput[];
    daily_pnl?: ScreenshotDailyPnlExtract[];
    summary?: string;
}
export interface ScreenshotImportResult {
    batch: ImportBatch;
    deduplicated: boolean;
    category: ScreenshotCategory;
    archive_path: string;
    inserted_tx: number;
    skipped_tx: number;
    inserted_snapshots: number;
    warnings: string[];
}
export interface TabularImportResult {
    batch: ImportBatch;
    deduplicated: boolean;
    detected_platform: string;
    detected_encoding: string;
    inserted_tx: number;
    skipped_tx: number;
    warnings: string[];
}
export interface PositionView {
    symbol: string;
    name: string;
    asset_type: AssetType;
    market: Market;
    category?: string;
    sector?: string;
    account_id: string;
    account_name: string;
    quantity: number;
    avg_cost: number;
    current_price: number;
    cost_basis: number;
    market_value: number;
    unrealized_pnl: number;
    unrealized_pnl_pct: number;
    realized_pnl: number;
    total_pnl: number;
    daily_pnl: number;
    weight_pct: number;
    price_date?: string;
    price_source?: 'nav_cache' | 'snapshot' | 'tx' | 'cost';
    closed: boolean;
    first_buy_date?: string;
    last_tx_date?: string;
    holding_days: number;
}
export interface AllocationSlice {
    key: string;
    label: string;
    value: number;
    pct: number;
}
export interface PortfolioMetrics {
    xirr_pct: number | null;
    twr_pct: number | null;
    max_drawdown_pct: number;
    volatility_pct: number | null;
    sharpe_ratio: number | null;
    win_rate_pct: number | null;
    profit_loss_ratio: number | null;
    turnover_ratio: number | null;
    closed_trades: number;
    winning_trades: number;
    losing_trades: number;
}
export interface EquityPoint {
    date: string;
    total_assets: number;
    net_value: number;
    daily_pnl: number;
    cumulative_pnl: number;
}
export interface PortfolioSummary {
    as_of: string;
    account_id?: string;
    total_assets: number;
    total_cost: number;
    cash_balance: number;
    total_pnl: number;
    unrealized_pnl: number;
    realized_pnl: number;
    dividend_income: number;
    total_fees: number;
    daily_pnl: number;
    total_return_pct: number;
    metrics: PortfolioMetrics;
    allocations_by_type: AllocationSlice[];
    positions: PositionView[];
    closed_positions: PositionView[];
    top_gainers: PositionView[];
    top_losers: PositionView[];
    equity_curve: EquityPoint[];
}
export interface CalendarDay {
    date: string;
    daily_pnl: number;
    daily_return_pct: number | null;
    cumulative_pnl: number;
    tx_count: number;
    source: 'snapshot' | 'derived' | 'none';
}
export interface CalendarMonthSummary {
    month: string;
    total_pnl: number;
    positive_days: number;
    negative_days: number;
    flat_days: number;
    best_day: CalendarDay | null;
    worst_day: CalendarDay | null;
    days: CalendarDay[];
}
export interface UnderlyingExposure {
    symbol: string;
    name: string;
    sector: string;
    direct_value: number;
    indirect_value: number;
    total_value: number;
    weight_pct: number;
    sources: string[];
}
export interface LookthroughReport {
    as_of: string;
    total_assets: number;
    equity_pct: number;
    bond_pct: number;
    cash_pct: number;
    other_pct: number;
    cr5_pct: number;
    cr10_pct: number;
    top_stocks: UnderlyingExposure[];
    sectors: AllocationSlice[];
    warnings: string[];
}
export interface TougujiPluginConfig {
    dataDir?: string;
    riskFreeRate?: number;
    defaultCurrency?: string;
    enableQuoteSync?: boolean;
    quoteTimeoutMs?: number;
}
export type ColumnOverrides = Record<string, number>;
export interface TabularPreviewRow {
    tx_date: string;
    symbol: string;
    name: string;
    asset_type: AssetType;
    tx_type: TxType;
    quantity: number;
    price: number;
    amount: number;
    fee: number;
    duplicate: boolean;
}
export interface TabularPreviewResult {
    detected_platform: string;
    detected_encoding: string;
    file_deduplicated: boolean;
    headers: string[];
    column_map: Record<string, number>;
    row_count: number;
    would_insert: number;
    would_skip: number;
    preview_rows: TabularPreviewRow[];
    warnings: string[];
    xlsx_detected?: boolean;
}
export interface DeleteBatchResult {
    ok: boolean;
    batch_id: string;
    deleted_transactions: number;
    deleted_snapshots: number;
    deleted_file: boolean;
}
export interface BaselineHoldingInput {
    symbol: string;
    name?: string;
    asset_type?: AssetType;
    quantity: number;
    cost_price?: number;
    total_cost?: number;
    current_price?: number;
    account_id?: string;
    account_name?: string;
    platform?: string;
    snapshot_date?: string;
}
export interface ScreenshotParseTriggerResult {
    ok: boolean;
    queued: boolean;
    batch_id: string;
    archive_path: string;
    prompt_text: string;
    reason?: string;
}
export interface DemoSeedResult {
    ok: boolean;
    batch_id: string;
    inserted_tx: number;
    inserted_snapshots: number;
    deduplicated: boolean;
}
