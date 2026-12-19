/**
 * 投股基 (dsh-touguji) — 持仓与组合核算引擎（纯函数，无 DB 依赖）
 * 按 (account_id, symbol) 维度进行移动加权平均成本法核算。
 */
import type { Account, Asset, NavCacheEntry, PortfolioSummary, PositionSnapshot, Transaction } from '../types.js';
export interface PortfolioSummaryInput {
    accounts: Account[];
    assets: Asset[];
    transactions: Transaction[];
    snapshots: PositionSnapshot[];
    navCache: Map<string, NavCacheEntry>;
    asOf?: string;
    accountId?: string;
    riskFreeRate?: number;
}
export declare function computePortfolioSummary(input: PortfolioSummaryInput): PortfolioSummary;
