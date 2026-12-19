/**
 * 投股基 (dsh-touguji) — 股基底层穿透与集中度风险分析纯函数
 */
import type { FundHoldingEntry, LookthroughReport, PortfolioSummary } from '../types.js';
export interface LookthroughInput {
    summary: PortfolioSummary;
    fundHoldings: FundHoldingEntry[];
}
export declare function computeLookthrough(input: LookthroughInput): LookthroughReport;
