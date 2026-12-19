/**
 * 投股基 (dsh-touguji) — 收益日历月度汇总纯函数
 */
import { round2 } from './returns.js';
function daysInMonth(year, month1Based) {
    return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}
function pad2(n) {
    return n < 10 ? `0${n}` : `${n}`;
}
export function buildCalendarMonth(input) {
    const m = /^(\d{4})-(\d{2})$/.exec(input.month.trim());
    if (!m) {
        return {
            month: input.month,
            total_pnl: 0,
            positive_days: 0,
            negative_days: 0,
            flat_days: 0,
            best_day: null,
            worst_day: null,
            days: [],
        };
    }
    const year = Number(m[1]);
    const monthNum = Number(m[2]);
    if (monthNum < 1 || monthNum > 12) {
        return {
            month: input.month,
            total_pnl: 0,
            positive_days: 0,
            negative_days: 0,
            flat_days: 0,
            best_day: null,
            worst_day: null,
            days: [],
        };
    }
    const prefix = `${year}-${pad2(monthNum)}-`;
    const totalDays = daysInMonth(year, monthNum);
    // 汇总快照当日盈亏
    const snapPnlByDate = new Map();
    for (const snap of input.snapshots) {
        if (!snap.snapshot_date.startsWith(prefix))
            continue;
        if (snap.daily_pnl === undefined || !Number.isFinite(snap.daily_pnl))
            continue;
        snapPnlByDate.set(snap.snapshot_date, (snapPnlByDate.get(snap.snapshot_date) ?? 0) + snap.daily_pnl);
    }
    // 汇总交易笔数
    const txCountByDate = new Map();
    for (const tx of input.transactions) {
        if (!tx.tx_date.startsWith(prefix))
            continue;
        txCountByDate.set(tx.tx_date, (txCountByDate.get(tx.tx_date) ?? 0) + 1);
    }
    // 构建净值曲线索引
    const curveByDate = new Map();
    const prevTotalByDate = new Map();
    if (input.equityCurve && input.equityCurve.length > 0) {
        const sorted = [...input.equityCurve].sort((a, b) => a.date.localeCompare(b.date));
        for (let i = 0; i < sorted.length; i++) {
            const pt = sorted[i];
            curveByDate.set(pt.date, pt);
            if (i > 0) {
                prevTotalByDate.set(pt.date, sorted[i - 1].total_assets);
            }
        }
    }
    const days = [];
    let runningPnl = 0;
    let positive_days = 0;
    let negative_days = 0;
    let flat_days = 0;
    let best_day = null;
    let worst_day = null;
    for (let day = 1; day <= totalDays; day++) {
        const date = `${prefix}${pad2(day)}`;
        const tx_count = txCountByDate.get(date) ?? 0;
        let daily_pnl = 0;
        let source = 'none';
        if (snapPnlByDate.has(date)) {
            daily_pnl = round2(snapPnlByDate.get(date));
            source = 'snapshot';
        }
        else if (curveByDate.has(date)) {
            const pt = curveByDate.get(date);
            if (Number.isFinite(pt.daily_pnl)) {
                daily_pnl = round2(pt.daily_pnl);
                source = 'derived';
            }
        }
        let daily_return_pct = null;
        if (source !== 'none') {
            const prevTotal = prevTotalByDate.get(date);
            const currPt = curveByDate.get(date);
            if (prevTotal !== undefined && prevTotal > 1e-8) {
                daily_return_pct = round2((daily_pnl / prevTotal) * 100);
            }
            else if (currPt && currPt.total_assets - daily_pnl > 1e-8) {
                daily_return_pct = round2((daily_pnl / (currPt.total_assets - daily_pnl)) * 100);
            }
        }
        runningPnl = round2(runningPnl + daily_pnl);
        if (daily_pnl > 0.005) {
            positive_days += 1;
        }
        else if (daily_pnl < -0.005) {
            negative_days += 1;
        }
        else {
            flat_days += 1;
        }
        const entry = {
            date,
            daily_pnl,
            daily_return_pct,
            cumulative_pnl: runningPnl,
            tx_count,
            source,
        };
        days.push(entry);
        if (source !== 'none') {
            if (best_day === null || entry.daily_pnl > best_day.daily_pnl) {
                best_day = entry;
            }
            if (worst_day === null || entry.daily_pnl < worst_day.daily_pnl) {
                worst_day = entry;
            }
        }
    }
    return {
        month: input.month,
        total_pnl: round2(runningPnl),
        positive_days,
        negative_days,
        flat_days,
        best_day,
        worst_day,
        days,
    };
}
//# sourceMappingURL=calendar.js.map