/**
 * 投股基 (dsh-touguji) — 收益日历月度汇总纯函数
 */
import type { CalendarMonthSummary, EquityPoint, PositionSnapshot, Transaction } from '../types.js';
export interface CalendarMonthInput {
    month: string;
    snapshots: PositionSnapshot[];
    transactions: Transaction[];
    equityCurve?: EquityPoint[];
}
export declare function buildCalendarMonth(input: CalendarMonthInput): CalendarMonthSummary;
