/**
 * 投股基 (dsh-touguji) — 收益与风险指标纯函数
 * XIRR / TWR / 最大回撤 / 年化波动率 / 夏普比率 / 交易胜率与盈亏比
 */
export interface CashflowPoint {
    date: string;
    amount: number;
}
export interface TwrInputPoint {
    date: string;
    value: number;
    externalFlow: number;
}
export interface TwrCurvePoint {
    date: string;
    net_value: number;
}
export declare function safeFinite(value: number, fallback?: number): number;
export declare function round2(value: number): number;
export declare function round4(value: number): number;
export declare function parseDateMs(dateStr: string): number | null;
/**
 * 计算扩展内部收益率 (XIRR)，返回年化百分比（如 12.5 表示 12.5%）。
 * 约定：投入/买入/入金为负，赎回/卖出/分红/期末市值为正。
 * 使用带边界保护的 Newton-Raphson，若未收敛则回退到二分法。
 */
export declare function computeXIRR(cashflows: CashflowPoint[]): number | null;
/**
 * 计算时间加权收益率 (TWR)，剔除外部出入金影响。
 * 使用日度链式法：ratio = (endValue - externalFlow) / startValue，净值从 1.0 起步。
 */
export declare function computeTWR(series: TwrInputPoint[]): {
    twr_pct: number | null;
    curve: TwrCurvePoint[];
};
/**
 * 计算最大回撤，返回非正百分比（如 -12.34 表示回撤 12.34%）。
 */
export declare function computeMaxDrawdown(netValues: number[]): number;
/**
 * 计算年化波动率 (%) 与夏普比率（按 252 个交易日年化）。
 */
export declare function computeVolatilityAndSharpe(dailyReturns: number[], riskFreeRate?: number): {
    volatility_pct: number | null;
    sharpe_ratio: number | null;
};
/**
 * 计算已平仓交易的胜率、盈亏比及笔数统计。
 */
export declare function computeTradeStats(realizedTrades: number[]): {
    win_rate_pct: number | null;
    profit_loss_ratio: number | null;
    closed_trades: number;
    winning_trades: number;
    losing_trades: number;
};
