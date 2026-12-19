/**
 * 投股基 (dsh-touguji) — 持仓与组合核算引擎（纯函数，无 DB 依赖）
 * 按 (account_id, symbol) 维度进行移动加权平均成本法核算。
 */
import { computeMaxDrawdown, computeTWR, computeTradeStats, computeVolatilityAndSharpe, computeXIRR, parseDateMs, round2, safeFinite, } from './returns.js';
const MS_PER_DAY = 86_400_000;
const EPS = 1e-8;
const ASSET_TYPE_LABELS = {
    a_stock: 'A股',
    etf: 'ETF',
    otc_fund: '场外基金',
    convertible_bond: '可转债',
    hk_stock: '港股',
    us_stock: '美股',
    cash: '现金',
};
function posKey(accountId, symbol) {
    return `${accountId}::${symbol}`;
}
function inferMarket(assetType, existing) {
    if (existing)
        return existing;
    switch (assetType) {
        case 'hk_stock':
            return 'HK';
        case 'us_stock':
            return 'US';
        case 'otc_fund':
            return 'OTC';
        default:
            return 'CN';
    }
}
function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}
function daysBetween(startDate, endDate) {
    if (!startDate || !endDate)
        return 0;
    const s = parseDateMs(startDate);
    const e = parseDateMs(endDate);
    if (s === null || e === null || e < s)
        return 0;
    return Math.floor((e - s) / MS_PER_DAY);
}
function sortTransactions(txs) {
    return [...txs].sort((a, b) => {
        const dc = a.tx_date.localeCompare(b.tx_date);
        if (dc !== 0)
            return dc;
        const cc = (a.created_at || '').localeCompare(b.created_at || '');
        if (cc !== 0)
            return cc;
        return (a.id || '').localeCompare(b.id || '');
    });
}
function applyTransaction(state, tx) {
    const qtyRaw = safeFinite(tx.quantity, 0);
    const priceRaw = safeFinite(tx.price, 0);
    const amountRaw = safeFinite(tx.amount, 0);
    const fee = Math.max(0, safeFinite(tx.fee, 0));
    const gross = amountRaw > 0 ? amountRaw : qtyRaw * priceRaw;
    state.has_tx = true;
    if (!state.name && tx.name)
        state.name = tx.name;
    if (tx.name)
        state.name = tx.name;
    if (tx.asset_type)
        state.asset_type = tx.asset_type;
    state.last_tx_date = tx.tx_date;
    if (priceRaw > 0)
        state.last_tx_price = priceRaw;
    switch (tx.tx_type) {
        case 'buy': {
            const qty = qtyRaw > 0 ? qtyRaw : priceRaw > 0 ? gross / priceRaw : 0;
            const totalCost = gross + fee;
            if (!state.first_buy_date)
                state.first_buy_date = tx.tx_date;
            if (qty > 0) {
                state.quantity += qty;
                state.cost_basis += totalCost;
                state.avg_cost = state.quantity > EPS ? state.cost_basis / state.quantity : 0;
            }
            else if (totalCost > 0) {
                state.cost_basis += totalCost;
            }
            state.fees += fee;
            return {
                cashDelta: -totalCost,
                realizedTrade: null,
                dividendDelta: 0,
                feeDelta: fee,
                turnoverDelta: gross,
            };
        }
        case 'reinvest': {
            const qty = qtyRaw > 0 ? qtyRaw : priceRaw > 0 ? gross / priceRaw : 0;
            if (!state.first_buy_date)
                state.first_buy_date = tx.tx_date;
            if (qty > 0) {
                state.quantity += qty;
                state.cost_basis += gross + fee;
                state.avg_cost = state.quantity > EPS ? state.cost_basis / state.quantity : 0;
            }
            state.fees += fee;
            return {
                cashDelta: 0,
                realizedTrade: null,
                dividendDelta: 0,
                feeDelta: fee,
                turnoverDelta: 0,
            };
        }
        case 'sell': {
            const qty = qtyRaw > 0 ? qtyRaw : priceRaw > 0 ? gross / priceRaw : 0;
            const sellQty = Math.min(qty, state.quantity);
            const costRemoved = state.quantity > EPS && sellQty > 0 ? state.avg_cost * sellQty : 0;
            const proceeds = gross - fee;
            const realized = proceeds - costRemoved;
            state.realized_pnl += realized;
            state.fees += fee;
            state.quantity = Math.max(0, state.quantity - qty);
            state.cost_basis = Math.max(0, state.cost_basis - costRemoved);
            if (state.quantity <= EPS) {
                state.quantity = 0;
                state.cost_basis = 0;
                state.avg_cost = 0;
            }
            else {
                state.avg_cost = state.cost_basis / state.quantity;
            }
            return {
                cashDelta: proceeds,
                realizedTrade: realized,
                dividendDelta: 0,
                feeDelta: fee,
                turnoverDelta: gross,
            };
        }
        case 'dividend': {
            const netDiv = gross - fee;
            state.dividend_income += netDiv;
            state.realized_pnl += netDiv;
            state.fees += fee;
            return {
                cashDelta: netDiv,
                realizedTrade: null,
                dividendDelta: netDiv,
                feeDelta: fee,
                turnoverDelta: 0,
            };
        }
        case 'bonus_share':
        case 'split': {
            if (qtyRaw > 0) {
                state.quantity += qtyRaw;
                state.avg_cost = state.quantity > EPS ? state.cost_basis / state.quantity : 0;
            }
            return {
                cashDelta: 0,
                realizedTrade: null,
                dividendDelta: 0,
                feeDelta: 0,
                turnoverDelta: 0,
            };
        }
        case 'fee': {
            const feeAmt = fee > 0 ? fee : amountRaw;
            state.fees += feeAmt;
            state.realized_pnl -= feeAmt;
            return {
                cashDelta: -feeAmt,
                realizedTrade: null,
                dividendDelta: 0,
                feeDelta: feeAmt,
                turnoverDelta: 0,
            };
        }
        default:
            return {
                cashDelta: 0,
                realizedTrade: null,
                dividendDelta: 0,
                feeDelta: 0,
                turnoverDelta: 0,
            };
    }
}
function isTotalSnapshot(snap) {
    return snap.symbol === 'TOTAL' || snap.symbol === '__TOTAL__';
}
function isTxBeforeOrAtAnchor(tx, anchor) {
    if (tx.tx_date < anchor.snapshot_date)
        return true;
    if (tx.tx_date > anchor.snapshot_date)
        return false;
    if (tx.source_batch_id &&
        anchor.source_batch_id &&
        tx.source_batch_id === anchor.source_batch_id) {
        return true;
    }
    return (tx.created_at || '') <= (anchor.created_at || '');
}
function createStateFromSnapshot(snap, asset, prior) {
    const qty = Math.max(0, safeFinite(snap.quantity, 0));
    const costPrice = safeFinite(snap.cost_price, 0);
    const mv = safeFinite(snap.market_value, 0);
    const unreal = safeFinite(snap.unrealized_pnl, 0);
    const costBasis = costPrice > 0 ? qty * costPrice : Math.max(0, mv - unreal);
    const avgCost = qty > EPS ? costBasis / qty : costPrice;
    const currentPrice = safeFinite(snap.current_price, 0);
    return {
        account_id: snap.account_id,
        symbol: snap.symbol,
        name: snap.name || asset?.name || prior?.name || snap.symbol,
        asset_type: snap.asset_type || asset?.asset_type || prior?.asset_type || 'a_stock',
        quantity: qty,
        cost_basis: costBasis,
        avg_cost: avgCost,
        realized_pnl: prior?.realized_pnl ?? 0,
        dividend_income: prior?.dividend_income ?? 0,
        fees: prior?.fees ?? 0,
        last_tx_price: currentPrice > 0 ? currentPrice : 0,
        first_buy_date: snap.snapshot_date,
        last_tx_date: snap.snapshot_date,
        has_tx: prior?.has_tx ?? false,
    };
}
function getLatestSnapshotsByKey(snapshots) {
    const map = new Map();
    for (const snap of snapshots) {
        if (isTotalSnapshot(snap))
            continue;
        const k = posKey(snap.account_id, snap.symbol);
        const existing = map.get(k);
        if (!existing) {
            map.set(k, snap);
            continue;
        }
        const dc = snap.snapshot_date.localeCompare(existing.snapshot_date);
        if (dc > 0 || (dc === 0 && (snap.created_at || '') >= (existing.created_at || ''))) {
            map.set(k, snap);
        }
    }
    return map;
}
function buildEquityCurve(input) {
    const { asOf, txs, snapshots, hasCashFlows, navCache, finalTotalAssets, assetMap } = input;
    const dateSet = new Set();
    const txsByDate = new Map();
    const snapsByDate = new Map();
    for (const tx of txs) {
        dateSet.add(tx.tx_date);
        const list = txsByDate.get(tx.tx_date) ?? [];
        list.push(tx);
        txsByDate.set(tx.tx_date, list);
    }
    for (const snap of snapshots) {
        dateSet.add(snap.snapshot_date);
        const list = snapsByDate.get(snap.snapshot_date) ?? [];
        list.push(snap);
        snapsByDate.set(snap.snapshot_date, list);
    }
    if (dateSet.size === 0) {
        return {
            curve: [],
            twr_pct: null,
            max_drawdown_pct: 0,
            volatility_pct: null,
            sharpe_ratio: null,
        };
    }
    dateSet.add(asOf);
    const dates = Array.from(dateSet).sort((a, b) => a.localeCompare(b));
    const positions = new Map();
    const preStates = new Map();
    const lastSnapPriceByKey = new Map();
    let runningCash = 0;
    const twrInputs = [];
    const rawTotals = [];
    for (const date of dates) {
        const daySnaps = snapsByDate.get(date) ?? [];
        let snapDailyPnlSum = 0;
        let hasSnapDailyPnl = false;
        const dayLatestSnapByKey = new Map();
        for (const snap of daySnaps) {
            if (snap.daily_pnl !== undefined && Number.isFinite(snap.daily_pnl)) {
                snapDailyPnlSum += snap.daily_pnl;
                hasSnapDailyPnl = true;
            }
            if (isTotalSnapshot(snap))
                continue;
            const key = posKey(snap.account_id, snap.symbol);
            const existing = dayLatestSnapByKey.get(key);
            if (!existing || (snap.created_at || '') >= (existing.created_at || '')) {
                dayLatestSnapByKey.set(key, snap);
            }
            if (Number.isFinite(snap.current_price) && snap.current_price > 0) {
                lastSnapPriceByKey.set(key, snap.current_price);
            }
        }
        // 用当日快照锚定持仓（保留此前已实现的盈亏/分红/费用）
        for (const [key, snap] of dayLatestSnapByKey.entries()) {
            const prior = positions.get(key);
            positions.set(key, createStateFromSnapshot(snap, assetMap.get(snap.symbol), prior));
        }
        let externalFlow = 0;
        const dayTxs = txsByDate.get(date) ?? [];
        for (const tx of dayTxs) {
            const fee = Math.max(0, safeFinite(tx.fee, 0));
            const amt = safeFinite(tx.amount, 0);
            if (tx.tx_type === 'deposit') {
                runningCash += amt - fee;
                externalFlow += amt;
                continue;
            }
            if (tx.tx_type === 'withdraw') {
                runningCash -= amt + fee;
                externalFlow -= amt;
                continue;
            }
            const key = posKey(tx.account_id, tx.symbol);
            const dayAnchor = dayLatestSnapByKey.get(key);
            if (dayAnchor && isTxBeforeOrAtAnchor(tx, dayAnchor)) {
                // 同日且位于快照锚之前的交易：仅计现金流与已实现损益/分红/费用，避免重复计入股数与成本
                let pre = preStates.get(key);
                if (!pre) {
                    pre = {
                        account_id: tx.account_id,
                        symbol: tx.symbol,
                        name: tx.name || tx.symbol,
                        asset_type: tx.asset_type,
                        quantity: 0,
                        cost_basis: 0,
                        avg_cost: 0,
                        realized_pnl: 0,
                        dividend_income: 0,
                        fees: 0,
                        last_tx_price: 0,
                        has_tx: false,
                    };
                    preStates.set(key, pre);
                }
                const res = applyTransaction(pre, tx);
                runningCash += res.cashDelta;
                continue;
            }
            let st = positions.get(key);
            if (!st) {
                st = {
                    account_id: tx.account_id,
                    symbol: tx.symbol,
                    name: tx.name || tx.symbol,
                    asset_type: tx.asset_type,
                    quantity: 0,
                    cost_basis: 0,
                    avg_cost: 0,
                    realized_pnl: 0,
                    dividend_income: 0,
                    fees: 0,
                    last_tx_price: 0,
                    has_tx: true,
                };
                positions.set(key, st);
            }
            const res = applyTransaction(st, tx);
            runningCash += res.cashDelta;
        }
        let totalMarketValue = 0;
        let costSum = 0;
        for (const [key, st] of positions.entries()) {
            if (st.quantity <= EPS)
                continue;
            const isFinalDay = date === asOf;
            const navEntry = isFinalDay ? navCache.get(st.symbol) : undefined;
            const price = navEntry && Number.isFinite(navEntry.price) && navEntry.price > 0
                ? navEntry.price
                : (lastSnapPriceByKey.get(key) ??
                    (st.last_tx_price > 0 ? st.last_tx_price : st.avg_cost));
            const safePrice = safeFinite(price, 0);
            totalMarketValue += st.quantity * safePrice;
            costSum += safeFinite(st.cost_basis, 0);
        }
        const cashComponent = hasCashFlows ? runningCash : 0;
        const totalAssets = date === asOf ? finalTotalAssets : Math.max(0, totalMarketValue + cashComponent);
        twrInputs.push({
            date,
            value: safeFinite(totalAssets, 0),
            externalFlow: hasCashFlows ? safeFinite(externalFlow, 0) : 0,
        });
        rawTotals.push({
            date,
            totalAssets: safeFinite(totalAssets, 0),
            externalFlow: safeFinite(externalFlow, 0),
            costSum: safeFinite(costSum, 0),
            snapDailyPnl: hasSnapDailyPnl ? safeFinite(snapDailyPnlSum, 0) : null,
        });
    }
    const { twr_pct, curve: navCurve } = computeTWR(twrInputs);
    const netValues = navCurve.map((c) => c.net_value);
    const max_drawdown_pct = computeMaxDrawdown(netValues);
    const dailyReturns = [];
    for (let i = 1; i < navCurve.length; i++) {
        const prevNav = navCurve[i - 1].net_value;
        const currNav = navCurve[i].net_value;
        if (prevNav > 1e-8) {
            dailyReturns.push((currNav - prevNav) / prevNav);
        }
    }
    const curve = rawTotals.map((pt, i) => {
        const net_value = navCurve[i]?.net_value ?? 1;
        const prev = i > 0 ? rawTotals[i - 1] : null;
        const derivedDailyPnl = prev
            ? pt.totalAssets - prev.totalAssets - (hasCashFlows ? pt.externalFlow : 0)
            : 0;
        const daily_pnl = pt.snapDailyPnl !== null ? pt.snapDailyPnl : derivedDailyPnl;
        const cumulative_pnl = pt.totalAssets - pt.costSum;
        return {
            date: pt.date,
            total_assets: round2(pt.totalAssets),
            net_value,
            daily_pnl: round2(daily_pnl),
            cumulative_pnl: round2(cumulative_pnl),
        };
    });
    const { volatility_pct, sharpe_ratio } = computeVolatilityAndSharpe(dailyReturns);
    return { curve, twr_pct, max_drawdown_pct, volatility_pct, sharpe_ratio };
}
export function computePortfolioSummary(input) {
    const asOf = input.asOf?.trim() || todayIsoDate();
    const accountId = input.accountId?.trim() || undefined;
    const riskFreeRate = input.riskFreeRate ?? 0.02;
    const accountMap = new Map();
    for (const acc of input.accounts) {
        accountMap.set(acc.id, acc);
    }
    const assetMap = new Map();
    for (const asset of input.assets) {
        assetMap.set(asset.symbol, asset);
    }
    const filteredTxs = sortTransactions(input.transactions.filter((tx) => {
        if (accountId && tx.account_id !== accountId)
            return false;
        if (input.asOf && tx.tx_date > asOf)
            return false;
        return true;
    }));
    const filteredSnapshots = input.snapshots.filter((snap) => {
        if (accountId && snap.account_id !== accountId)
            return false;
        if (input.asOf && snap.snapshot_date > asOf)
            return false;
        return true;
    });
    const latestSnapshotByKey = getLatestSnapshotsByKey(filteredSnapshots);
    // 快照锚 + 增量交易模型：若 (account_id, symbol) 存在最新持仓快照 anchorSnap，则先以快照初始化持仓
    const positionsMap = new Map();
    const preAnchorStates = new Map();
    for (const [key, snap] of latestSnapshotByKey.entries()) {
        positionsMap.set(key, createStateFromSnapshot(snap, assetMap.get(snap.symbol)));
    }
    let rawCashBalance = 0;
    let hasCashFlows = false;
    let dividendIncome = 0;
    let totalFees = 0;
    let totalTurnover = 0;
    const realizedTrades = [];
    const externalCashflows = [];
    const tradeCashflows = [];
    for (const tx of filteredTxs) {
        const fee = Math.max(0, safeFinite(tx.fee, 0));
        const amount = safeFinite(tx.amount, 0);
        const gross = amount > 0 ? amount : safeFinite(tx.quantity, 0) * safeFinite(tx.price, 0);
        if (tx.tx_type === 'deposit') {
            hasCashFlows = true;
            rawCashBalance += amount - fee;
            totalFees += fee;
            externalCashflows.push({ date: tx.tx_date, amount: -(amount - fee) });
            continue;
        }
        if (tx.tx_type === 'withdraw') {
            hasCashFlows = true;
            rawCashBalance -= amount + fee;
            totalFees += fee;
            externalCashflows.push({ date: tx.tx_date, amount: amount - fee });
            continue;
        }
        const key = posKey(tx.account_id, tx.symbol);
        const anchorSnap = latestSnapshotByKey.get(key);
        let result;
        if (anchorSnap && isTxBeforeOrAtAnchor(tx, anchorSnap)) {
            // 快照锚之前（或同批/同日早于锚）的交易：在独立影子状态上核算已实现盈亏、分红与费用，不重复累加股数与成本
            let preState = preAnchorStates.get(key);
            if (!preState) {
                const asset = assetMap.get(tx.symbol);
                preState = {
                    account_id: tx.account_id,
                    symbol: tx.symbol,
                    name: tx.name || asset?.name || tx.symbol,
                    asset_type: tx.asset_type || asset?.asset_type || 'a_stock',
                    quantity: 0,
                    cost_basis: 0,
                    avg_cost: 0,
                    realized_pnl: 0,
                    dividend_income: 0,
                    fees: 0,
                    last_tx_price: 0,
                    has_tx: false,
                };
                preAnchorStates.set(key, preState);
            }
            const prevRealized = preState.realized_pnl;
            const prevDividend = preState.dividend_income;
            const prevFees = preState.fees;
            result = applyTransaction(preState, tx);
            const anchorState = positionsMap.get(key);
            anchorState.realized_pnl += preState.realized_pnl - prevRealized;
            anchorState.dividend_income += preState.dividend_income - prevDividend;
            anchorState.fees += preState.fees - prevFees;
        }
        else {
            let state = positionsMap.get(key);
            if (!state) {
                const asset = assetMap.get(tx.symbol);
                state = {
                    account_id: tx.account_id,
                    symbol: tx.symbol,
                    name: tx.name || asset?.name || tx.symbol,
                    asset_type: tx.asset_type || asset?.asset_type || 'a_stock',
                    quantity: 0,
                    cost_basis: 0,
                    avg_cost: 0,
                    realized_pnl: 0,
                    dividend_income: 0,
                    fees: 0,
                    last_tx_price: 0,
                    has_tx: false,
                };
                positionsMap.set(key, state);
            }
            result = applyTransaction(state, tx);
        }
        rawCashBalance += result.cashDelta;
        dividendIncome += result.dividendDelta;
        totalFees += result.feeDelta;
        totalTurnover += result.turnoverDelta;
        if (result.realizedTrade !== null) {
            realizedTrades.push(result.realizedTrade);
        }
        if (tx.tx_type === 'buy') {
            tradeCashflows.push({ date: tx.tx_date, amount: -(gross + fee) });
        }
        else if (tx.tx_type === 'sell') {
            tradeCashflows.push({ date: tx.tx_date, amount: gross - fee });
        }
        else if (tx.tx_type === 'dividend') {
            tradeCashflows.push({ date: tx.tx_date, amount: gross - fee });
        }
        else if (tx.tx_type === 'fee') {
            tradeCashflows.push({ date: tx.tx_date, amount: -(fee > 0 ? fee : amount) });
        }
    }
    const cashBalance = hasCashFlows ? Math.max(0, rawCashBalance) : 0;
    // 解析每只持仓最新价格与盈亏
    const allViews = [];
    let totalMarketValue = 0;
    let totalCost = 0;
    let totalUnrealizedPnl = 0;
    let totalRealizedPnl = 0;
    let totalDailyPnl = 0;
    for (const [key, st] of positionsMap.entries()) {
        const asset = assetMap.get(st.symbol);
        const snap = latestSnapshotByKey.get(key);
        const nav = input.navCache.get(st.symbol);
        const account = accountMap.get(st.account_id);
        // 价格优先级: navCache -> latest snapshot -> last tx price -> avg_cost
        let currentPrice = 0;
        let priceDate;
        let priceSource = 'cost';
        if (nav && Number.isFinite(nav.price) && nav.price > 0) {
            currentPrice = nav.price;
            priceDate = nav.price_date;
            priceSource = 'nav_cache';
        }
        else if (snap && Number.isFinite(snap.current_price) && snap.current_price > 0) {
            currentPrice = snap.current_price;
            priceDate = snap.snapshot_date;
            priceSource = 'snapshot';
        }
        else if (Number.isFinite(st.last_tx_price) && st.last_tx_price > 0) {
            currentPrice = st.last_tx_price;
            priceDate = st.last_tx_date;
            priceSource = 'tx';
        }
        else if (Number.isFinite(st.avg_cost) && st.avg_cost > 0) {
            currentPrice = st.avg_cost;
            priceSource = 'cost';
        }
        const quantity = safeFinite(st.quantity, 0);
        const avgCost = safeFinite(st.avg_cost, 0);
        const safeCurrentPrice = safeFinite(currentPrice, 0);
        const closed = quantity <= EPS;
        const marketValue = closed ? 0 : quantity * safeCurrentPrice;
        const costBasis = closed ? 0 : safeFinite(st.cost_basis, 0);
        const unrealizedPnl = closed ? 0 : marketValue - costBasis;
        const unrealizedPnlPct = !closed && costBasis > EPS ? (unrealizedPnl / costBasis) * 100 : 0;
        const realizedPnl = safeFinite(st.realized_pnl, 0);
        const totalPnl = unrealizedPnl + realizedPnl;
        let dailyPnl = 0;
        if (!closed) {
            if (snap &&
                snap.snapshot_date === asOf &&
                snap.daily_pnl !== undefined &&
                Number.isFinite(snap.daily_pnl)) {
                dailyPnl = snap.daily_pnl;
            }
            else if (nav && nav.prev_price !== undefined && nav.prev_price > 0) {
                dailyPnl = quantity * (safeCurrentPrice - nav.prev_price);
            }
            else if (nav && nav.daily_change_pct !== undefined && Number.isFinite(nav.daily_change_pct)) {
                const denom = 100 + nav.daily_change_pct;
                if (Math.abs(denom) > EPS) {
                    dailyPnl = (marketValue * nav.daily_change_pct) / denom;
                }
            }
            else if (snap &&
                snap.daily_pnl !== undefined &&
                Number.isFinite(snap.daily_pnl) &&
                !nav) {
                dailyPnl = snap.daily_pnl;
            }
        }
        dailyPnl = safeFinite(dailyPnl, 0);
        totalMarketValue += marketValue;
        totalCost += costBasis;
        totalUnrealizedPnl += unrealizedPnl;
        totalRealizedPnl += realizedPnl;
        totalDailyPnl += dailyPnl;
        allViews.push({
            symbol: st.symbol,
            name: st.name || asset?.name || st.symbol,
            asset_type: st.asset_type,
            market: inferMarket(st.asset_type, asset?.market),
            category: asset?.category,
            sector: asset?.sector,
            account_id: st.account_id,
            account_name: account?.name || st.account_id,
            quantity,
            avg_cost: avgCost,
            current_price: safeCurrentPrice,
            cost_basis: round2(costBasis),
            market_value: round2(marketValue),
            unrealized_pnl: round2(unrealizedPnl),
            unrealized_pnl_pct: round2(unrealizedPnlPct),
            realized_pnl: round2(realizedPnl),
            total_pnl: round2(totalPnl),
            daily_pnl: round2(dailyPnl),
            weight_pct: 0, // below
            price_date: priceDate,
            price_source: priceSource,
            closed,
            first_buy_date: st.first_buy_date,
            last_tx_date: st.last_tx_date,
            holding_days: daysBetween(st.first_buy_date, closed ? st.last_tx_date : asOf),
        });
    }
    const totalAssets = Math.max(0, totalMarketValue + cashBalance);
    const totalPnl = totalUnrealizedPnl + totalRealizedPnl;
    const totalReturnPct = totalCost > EPS ? (totalPnl / totalCost) * 100 : 0;
    // 计算权重
    const positions = [];
    const closedPositions = [];
    for (const pv of allViews) {
        if (pv.closed) {
            closedPositions.push(pv);
        }
        else {
            pv.weight_pct = totalAssets > EPS ? round2((pv.market_value / totalAssets) * 100) : 0;
            positions.push(pv);
        }
    }
    positions.sort((a, b) => b.market_value - a.market_value);
    closedPositions.sort((a, b) => (b.last_tx_date || '').localeCompare(a.last_tx_date || ''));
    // 盈利/亏损榜单
    const topGainers = positions
        .filter((p) => p.total_pnl > 0)
        .sort((a, b) => b.total_pnl - a.total_pnl)
        .slice(0, 10);
    const topLosers = positions
        .filter((p) => p.total_pnl < 0)
        .sort((a, b) => a.total_pnl - b.total_pnl)
        .slice(0, 10);
    // 资产类别配置占比
    const typeTotals = new Map();
    for (const p of positions) {
        typeTotals.set(p.asset_type, (typeTotals.get(p.asset_type) ?? 0) + p.market_value);
    }
    if (cashBalance > EPS) {
        typeTotals.set('cash', (typeTotals.get('cash') ?? 0) + cashBalance);
    }
    const allocationsByType = Array.from(typeTotals.entries())
        .map(([key, value]) => ({
        key,
        label: ASSET_TYPE_LABELS[key] ?? key,
        value: round2(value),
        pct: totalAssets > EPS ? round2((value / totalAssets) * 100) : 0,
    }))
        .sort((a, b) => b.value - a.value);
    // 净值曲线 & TWR / 回撤 / 波动率 / 夏普
    const curveRes = buildEquityCurve({
        asOf,
        txs: filteredTxs,
        snapshots: filteredSnapshots,
        latestSnapshotByKey,
        hasCashFlows,
        navCache: input.navCache,
        finalTotalAssets: totalAssets,
        assetMap,
    });
    // 波动率与夏普使用传入的 riskFreeRate 重新计算（若需要）
    let volatilityPct = curveRes.volatility_pct;
    let sharpeRatio = curveRes.sharpe_ratio;
    if (riskFreeRate !== 0.02 && curveRes.curve.length >= 2) {
        const dailyReturns = [];
        for (let i = 1; i < curveRes.curve.length; i++) {
            const prevNav = curveRes.curve[i - 1].net_value;
            const currNav = curveRes.curve[i].net_value;
            if (prevNav > EPS)
                dailyReturns.push((currNav - prevNav) / prevNav);
        }
        const vs = computeVolatilityAndSharpe(dailyReturns, riskFreeRate);
        volatilityPct = vs.volatility_pct;
        sharpeRatio = vs.sharpe_ratio;
    }
    // XIRR
    const xirrBase = hasCashFlows ? [...externalCashflows] : [...tradeCashflows];
    if (totalAssets > EPS && xirrBase.length > 0) {
        xirrBase.push({ date: asOf, amount: totalAssets });
    }
    const xirrPct = computeXIRR(xirrBase);
    // 胜率与盈亏比
    const tradeStats = computeTradeStats(realizedTrades);
    const turnoverRatio = totalAssets > EPS && totalTurnover > 0
        ? round2((totalTurnover / (2 * totalAssets)) * 100)
        : null;
    return {
        as_of: asOf,
        account_id: accountId,
        total_assets: round2(totalAssets),
        total_cost: round2(totalCost),
        cash_balance: round2(cashBalance),
        total_pnl: round2(totalPnl),
        unrealized_pnl: round2(totalUnrealizedPnl),
        realized_pnl: round2(totalRealizedPnl),
        dividend_income: round2(dividendIncome),
        total_fees: round2(totalFees),
        daily_pnl: round2(totalDailyPnl),
        total_return_pct: round2(totalReturnPct),
        metrics: {
            xirr_pct: xirrPct,
            twr_pct: curveRes.twr_pct,
            max_drawdown_pct: curveRes.max_drawdown_pct,
            volatility_pct: volatilityPct,
            sharpe_ratio: sharpeRatio,
            win_rate_pct: tradeStats.win_rate_pct,
            profit_loss_ratio: tradeStats.profit_loss_ratio,
            turnover_ratio: turnoverRatio,
            closed_trades: tradeStats.closed_trades,
            winning_trades: tradeStats.winning_trades,
            losing_trades: tradeStats.losing_trades,
        },
        allocations_by_type: allocationsByType,
        positions,
        closed_positions: closedPositions,
        top_gainers: topGainers,
        top_losers: topLosers,
        equity_curve: curveRes.curve,
    };
}
//# sourceMappingURL=engine.js.map