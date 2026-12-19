/**
 * 投股基 (dsh-touguji) — 本地 SQLite 持久层（零原生依赖，基于 Node 24 node:sqlite）
 */
import type { Account, Asset, BaselineHoldingInput, DeleteBatchResult, DemoSeedResult, FundHoldingEntry, ImportBatch, ImportSourceType, NavCacheEntry, PositionSnapshot, ReviewNote, Transaction, TransactionInput } from './types.js';
export declare function computeTransactionFingerprint(params: {
    account_id: string;
    symbol: string;
    tx_type: string;
    tx_date: string;
    quantity: number;
    price: number;
    amount: number;
    fee: number;
}): string;
export declare function defaultDataDir(): string;
export declare class TougujiDB {
    private readonly db;
    private readonly dataDir;
    private readonly screenshotsDir;
    private readonly isMemory;
    constructor(dataDir?: string);
    private initSchema;
    getDataDir(): string;
    getScreenshotsDir(): string;
    close(): void;
    ensureAccount(name: string, platform?: string, currency?: string, note?: string): Account;
    findAccount(name: string, platform?: string): Account | null;
    listAccounts(): Account[];
    upsertAsset(input: Partial<Asset> & {
        symbol: string;
    }): Asset;
    getAsset(symbol: string): Asset | null;
    listAssets(): Asset[];
    private rowToTransaction;
    hasTransactionFingerprint(fingerprint: string): boolean;
    recordTransaction(input: TransactionInput): {
        transaction: Transaction;
        inserted: boolean;
    };
    recordTransactionsBatch(inputs: TransactionInput[]): {
        inserted: number;
        skipped: number;
        transactions: Transaction[];
    };
    listTransactions(filters?: {
        account_id?: string;
        symbol?: string;
        tx_type?: string;
        from?: string;
        to?: string;
        limit?: number;
    }): Transaction[];
    private rowToSnapshot;
    recordSnapshot(input: Omit<PositionSnapshot, 'id' | 'created_at'>): {
        snapshot: PositionSnapshot;
        inserted: boolean;
    };
    listSnapshots(filters?: {
        account_id?: string;
        symbol?: string;
        from?: string;
        to?: string;
    }): PositionSnapshot[];
    listLatestSnapshots(accountId?: string): PositionSnapshot[];
    upsertNavCache(entry: Omit<NavCacheEntry, 'updated_at'>): NavCacheEntry;
    getNavCacheMap(): Map<string, NavCacheEntry>;
    replaceFundHoldings(fundSymbol: string, reportDate: string, entries: Array<{
        stock_symbol: string;
        stock_name: string;
        sector?: string;
        weight: number;
    }>): number;
    listFundHoldings(fundSymbol?: string): FundHoldingEntry[];
    private rowToBatch;
    findImportBatchByHash(fileHash: string): ImportBatch | null;
    getImportBatch(id: string): ImportBatch | null;
    insertImportBatch(batch: Omit<ImportBatch, 'id' | 'created_at'> & {
        id?: string;
        created_at?: string;
    }): ImportBatch;
    listImportBatches(arg?: number | {
        source_type?: string;
        category?: string;
        limit?: number;
    }): ImportBatch[];
    deleteImportBatch(batchId: string): DeleteBatchResult;
    recordSnapshotsBatch(items: BaselineHoldingInput[], batchMeta?: {
        platform?: string;
        account_name?: string;
        summary?: string;
        source_type?: ImportSourceType;
    }): {
        batch: ImportBatch;
        inserted_snapshots: number;
    };
    seedDemoPortfolio(): DemoSeedResult;
    saveReviewNote(input: Omit<ReviewNote, 'id' | 'created_at'>): ReviewNote;
    listReviewNotes(period?: string): ReviewNote[];
}
