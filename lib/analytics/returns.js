/**
 * 投股基 (dsh-touguji) — 收益与风险指标纯函数
 * XIRR / TWR / 最大回撤 / 年化波动率 / 夏普比率 / 交易胜率与盈亏比
 */
const MS_PER_DAY = 86_400_000;
const TRADING_DAYS_PER_YEAR = 252;
export function safeFinite(value, fallback = 0) {
    return Number.isFinite(value) ? value : fallback;
}
export function round2(value) {
    const safe = safeFinite(value, 0);
    const rounded = Math.round(safe * 100) / 100;
    return Object.is(rounded, -0) ? 0 : rounded;
}
export function round4(value) {
    const safe = safeFinite(value, 0);
    const rounded = Math.round(safe * 10000) / 10000;
    return Object.is(rounded, -0) ? 0 : rounded;
}
export function parseDateMs(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
    if (!m)
        return null;
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31)
        return null;
    const ms = Date.UTC(year, month - 1, day);
    return Number.isFinite(ms) ? ms : null;
}
/**
 * 计算扩展内部收益率 (XIRR)，返回年化百分比（如 12.5 表示 12.5%）。
 * 约定：投入/买入/入金为负，赎回/卖出/分红/期末市值为正。
 * 使用带边界保护的 Newton-Raphson，若未收敛则回退到二分法。
 */
export function computeXIRR(cashflows) {
    if (!cashflows || cashflows.length < 2)
        return null;
    // 按日期归并同日现金流
    const byDate = new Map();
    for (const cf of cashflows) {
        if (!Number.isFinite(cf.amount))
            continue;
        const ms = parseDateMs(cf.date);
        if (ms === null)
            continue;
        byDate.set(ms, (byDate.get(ms) ?? 0) + cf.amount);
    }
    const normalized = Array.from(byDate.entries())
        .filter(([, amount]) => Math.abs(amount) > 1e-10)
        .sort((a, b) => a[0] - b[0]);
    if (normalized.length < 2)
        return null;
    let hasPos = false;
    let hasNeg = false;
    for (const [, amount] of normalized) {
        if (amount > 0)
            hasPos = true;
        if (amount < 0)
            hasNeg = true;
    }
    if (!hasPos || !hasNeg)
        return null;
    const t0 = normalized[0][0];
    const spanDays = (normalized[normalized.length - 1][0] - t0) / MS_PER_DAY;
    if (spanDays < 1)
        return null;
    const points = normalized.map(([ms, amount]) => ({
        years: (ms - t0) / (365 * MS_PER_DAY),
        amount,
    }));
    const npv = (rate) => {
        const base = 1 + rate;
        if (base <= 0)
            return Number.NaN;
        let sum = 0;
        for (const p of points) {
            sum += p.amount / Math.pow(base, p.years);
        }
        return sum;
    };
    const dnpv = (rate) => {
        const base = 1 + rate;
        if (base <= 0)
            return Number.NaN;
        let sum = 0;
        for (const p of points) {
            if (p.years === 0)
                continue;
            sum += (-p.years * p.amount) / Math.pow(base, p.years + 1);
        }
        return sum;
    };
    const MIN_RATE = -0.9999;
    const MAX_RATE = 1000;
    const TOL = 1e-7;
    // 1) Newton-Raphson
    const guesses = [0.1, 0, -0.2, 0.5, 1.0];
    for (const initial of guesses) {
        let rate = initial;
        for (let i = 0; i < 100; i++) {
            const f = npv(rate);
            if (!Number.isFinite(f))
                break;
            if (Math.abs(f) < TOL) {
                return round2(rate * 100);
            }
            const df = dnpv(rate);
            if (!Number.isFinite(df) || Math.abs(df) < 1e-12)
                break;
            let next = rate - f / df;
            if (!Number.isFinite(next))
                break;
            if (next <= MIN_RATE)
                next = (rate + MIN_RATE) / 2;
            if (next > MAX_RATE)
                next = MAX_RATE;
            if (Math.abs(next - rate) < 1e-9 && Math.abs(npv(next)) < 1e-5) {
                return round2(next * 100);
            }
            rate = next;
        }
    }
    // 2) 二分法兜底
    const samplePoints = [
        -0.999, -0.99, -0.95, -0.9, -0.75, -0.5, -0.25, -0.1, 0, 0.05, 0.1, 0.25,
        0.5, 1, 2, 5, 10, 25, 50, 100, 250, 500, MAX_RATE,
    ];
    let lo = null;
    let hi = null;
    let fLo = 0;
    let prevR = samplePoints[0];
    let prevF = npv(prevR);
    for (let i = 1; i < samplePoints.length; i++) {
        const r = samplePoints[i];
        const f = npv(r);
        if (Number.isFinite(f) && Math.abs(f) < TOL) {
            return round2(r * 100);
        }
        if (Number.isFinite(prevF) && Number.isFinite(f) && prevF * f < 0) {
            lo = prevR;
            hi = r;
            fLo = prevF;
            break;
        }
        prevR = r;
        prevF = f;
    }
    if (lo === null || hi === null)
        return null;
    let left = lo;
    let right = hi;
    for (let i = 0; i < 120; i++) {
        const mid = (left + right) / 2;
        const fMid = npv(mid);
        if (!Number.isFinite(fMid))
            return null;
        if (Math.abs(fMid) < TOL || Math.abs(right - left) < 1e-9) {
            return round2(mid * 100);
        }
        if (fLo * fMid < 0) {
            right = mid;
        }
        else {
            left = mid;
            fLo = fMid;
        }
    }
    const finalRate = (left + right) / 2;
    return Number.isFinite(finalRate) ? round2(finalRate * 100) : null;
}
/**
 * 计算时间加权收益率 (TWR)，剔除外部出入金影响。
 * 使用日度链式法：ratio = (endValue - externalFlow) / startValue，净值从 1.0 起步。
 */
export function computeTWR(series) {
    if (!series || series.length === 0) {
        return { twr_pct: null, curve: [] };
    }
    const sorted = [...series]
        .filter((p) => Number.isFinite(p.value) && Number.isFinite(p.externalFlow))
        .sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length === 0) {
        return { twr_pct: null, curve: [] };
    }
    let nav = 1.0;
    const curve = [{ date: sorted[0].date, net_value: 1.0 }];
    for (let i = 1; i < sorted.length; i++) {
        const prev = sorted[i - 1];
        const curr = sorted[i];
        const startValue = prev.value;
        const adjustedEnd = curr.value - curr.externalFlow;
        if (startValue > 1e-8) {
            const ratio = Math.max(0, adjustedEnd / startValue);
            if (Number.isFinite(ratio)) {
                nav *= ratio;
            }
        }
        // 若前一日资产为 0，仅发生资金注入，净值保持不变（避免除零畸变）
        curve.push({ date: curr.date, net_value: round4(nav) });
    }
    if (sorted.length < 2) {
        return { twr_pct: null, curve };
    }
    return {
        twr_pct: round2((nav - 1) * 100),
        curve,
    };
}
/**
 * 计算最大回撤，返回非正百分比（如 -12.34 表示回撤 12.34%）。
 */
export function computeMaxDrawdown(netValues) {
    let peak = -Infinity;
    let maxDd = 0;
    for (const raw of netValues) {
        if (!Number.isFinite(raw) || raw < 0)
            continue;
        if (raw > peak) {
            peak = raw;
        }
        else if (peak > 1e-12) {
            const dd = ((raw - peak) / peak) * 100;
            if (dd < maxDd) {
                maxDd = dd;
            }
        }
    }
    return round2(maxDd);
}
/**
 * 计算年化波动率 (%) 与夏普比率（按 252 个交易日年化）。
 */
export function computeVolatilityAndSharpe(dailyReturns, riskFreeRate = 0.02) {
    const valid = dailyReturns.filter((r) => Number.isFinite(r));
    if (valid.length < 2) {
        return { volatility_pct: null, sharpe_ratio: null };
    }
    const mean = valid.reduce((acc, r) => acc + r, 0) / valid.length;
    const variance = valid.reduce((acc, r) => acc + (r - mean) * (r - mean), 0) /
        (valid.length - 1);
    const dailyStd = Math.sqrt(Math.max(0, variance));
    const annVol = dailyStd * Math.sqrt(TRADING_DAYS_PER_YEAR);
    const annReturn = mean * TRADING_DAYS_PER_YEAR;
    const volatility_pct = round2(annVol * 100);
    const sharpe_ratio = annVol > 1e-12 ? round2((annReturn - riskFreeRate) / annVol) : null;
    return { volatility_pct, sharpe_ratio };
}
/**
 * 计算已平仓交易的胜率、盈亏比及笔数统计。
 */
export function computeTradeStats(realizedTrades) {
    const valid = realizedTrades.filter((t) => Number.isFinite(t));
    const closed_trades = valid.length;
    if (closed_trades === 0) {
        return {
            win_rate_pct: null,
            profit_loss_ratio: null,
            closed_trades: 0,
            winning_trades: 0,
            losing_trades: 0,
        };
    }
    const wins = valid.filter((t) => t > 0);
    const losses = valid.filter((t) => t < 0);
    const winning_trades = wins.length;
    const losing_trades = losses.length;
    const win_rate_pct = round2((winning_trades / closed_trades) * 100);
    let profit_loss_ratio = null;
    if (winning_trades > 0 && losing_trades > 0) {
        const avgWin = wins.reduce((s, v) => s + v, 0) / winning_trades;
        const avgLoss = Math.abs(losses.reduce((s, v) => s + v, 0) / losing_trades);
        if (avgLoss > 1e-12) {
            profit_loss_ratio = round2(avgWin / avgLoss);
        }
    }
    return {
        win_rate_pct,
        profit_loss_ratio,
        closed_trades,
        winning_trades,
        losing_trades,
    };
}
//# sourceMappingURL=returns.js.map