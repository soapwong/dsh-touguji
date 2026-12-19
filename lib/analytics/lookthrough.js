/**
 * 投股基 (dsh-touguji) — 股基底层穿透与集中度风险分析纯函数
 */
import { round2, safeFinite } from './returns.js';
const EPS = 1e-8;
function getLatestHoldingsByFund(fundHoldings) {
    const latestDateByFund = new Map();
    for (const h of fundHoldings) {
        const prev = latestDateByFund.get(h.fund_symbol);
        if (!prev || h.report_date > prev) {
            latestDateByFund.set(h.fund_symbol, h.report_date);
        }
    }
    const byFund = new Map();
    for (const h of fundHoldings) {
        if (h.report_date !== latestDateByFund.get(h.fund_symbol))
            continue;
        const list = byFund.get(h.fund_symbol) ?? [];
        list.push(h);
        byFund.set(h.fund_symbol, list);
    }
    return byFund;
}
export function computeLookthrough(input) {
    const { summary, fundHoldings } = input;
    const totalAssets = Math.max(0, safeFinite(summary.total_assets, 0));
    const holdingsByFund = getLatestHoldingsByFund(fundHoldings);
    const exposureMap = new Map();
    let equityValue = 0;
    let bondValue = 0;
    let cashValue = Math.max(0, safeFinite(summary.cash_balance, 0));
    let otherValue = 0;
    const upsertExposure = (symbol, name, sector, directDelta, indirectDelta, sourceLabel) => {
        let acc = exposureMap.get(symbol);
        if (!acc) {
            acc = {
                symbol,
                name: name || symbol,
                sector: sector?.trim() || '未分类',
                direct_value: 0,
                indirect_value: 0,
                sources: new Set(),
            };
            exposureMap.set(symbol, acc);
        }
        else {
            if (acc.sector === '未分类' && sector?.trim()) {
                acc.sector = sector.trim();
            }
            if ((!acc.name || acc.name === acc.symbol) && name) {
                acc.name = name;
            }
        }
        acc.direct_value += directDelta;
        acc.indirect_value += indirectDelta;
        acc.sources.add(sourceLabel);
    };
    for (const pos of summary.positions) {
        const mv = Math.max(0, safeFinite(pos.market_value, 0));
        if (mv <= EPS)
            continue;
        switch (pos.asset_type) {
            case 'a_stock':
            case 'hk_stock':
            case 'us_stock': {
                equityValue += mv;
                upsertExposure(pos.symbol, pos.name, pos.sector, mv, 0, '直接持仓');
                break;
            }
            case 'convertible_bond': {
                bondValue += mv;
                break;
            }
            case 'cash': {
                cashValue += mv;
                break;
            }
            case 'otc_fund':
            case 'etf': {
                const cat = (pos.category || '').toLowerCase();
                const fundList = holdingsByFund.get(pos.symbol);
                if (fundList && fundList.length > 0) {
                    let sumWeight = 0;
                    for (const h of fundList) {
                        const w = Math.max(0, safeFinite(h.weight, 0));
                        if (w <= 0)
                            continue;
                        sumWeight += w;
                        const indirectVal = (mv * w) / 100;
                        upsertExposure(h.stock_symbol, h.stock_name, h.sector, 0, indirectVal, `${pos.name || pos.symbol} (${round2(w)}%)`);
                        equityValue += indirectVal;
                    }
                    const remainingWeight = Math.max(0, 100 - sumWeight);
                    const remainingVal = (mv * remainingWeight) / 100;
                    if (remainingVal > EPS) {
                        if (cat === 'bond_fund') {
                            bondValue += remainingVal;
                        }
                        else if (cat === 'money_fund') {
                            cashValue += remainingVal;
                        }
                        else if (cat === 'equity' || cat === 'index' || cat === 'qdii') {
                            equityValue += remainingVal;
                        }
                        else {
                            otherValue += remainingVal;
                        }
                    }
                }
                else {
                    if (cat === 'bond_fund') {
                        bondValue += mv;
                    }
                    else if (cat === 'money_fund') {
                        cashValue += mv;
                    }
                    else if (cat === 'equity' || cat === 'index' || cat === 'qdii') {
                        equityValue += mv;
                    }
                    else {
                        otherValue += mv;
                    }
                }
                break;
            }
            default: {
                otherValue += mv;
                break;
            }
        }
    }
    const pct = (v) => totalAssets > EPS ? round2((v / totalAssets) * 100) : 0;
    const allExposures = Array.from(exposureMap.values())
        .map((acc) => {
        const totalVal = acc.direct_value + acc.indirect_value;
        return {
            symbol: acc.symbol,
            name: acc.name,
            sector: acc.sector,
            direct_value: round2(acc.direct_value),
            indirect_value: round2(acc.indirect_value),
            total_value: round2(totalVal),
            weight_pct: pct(totalVal),
            sources: Array.from(acc.sources),
        };
    })
        .sort((a, b) => b.total_value - a.total_value);
    const top_stocks = allExposures.slice(0, 15);
    const cr5_pct = round2(allExposures.slice(0, 5).reduce((sum, s) => sum + s.weight_pct, 0));
    const cr10_pct = round2(allExposures.slice(0, 10).reduce((sum, s) => sum + s.weight_pct, 0));
    // 行业穿透占比
    const sectorTotals = new Map();
    for (const exp of allExposures) {
        sectorTotals.set(exp.sector, (sectorTotals.get(exp.sector) ?? 0) + exp.total_value);
    }
    const sectors = Array.from(sectorTotals.entries())
        .map(([key, value]) => ({
        key,
        label: key,
        value: round2(value),
        pct: pct(value),
    }))
        .sort((a, b) => b.value - a.value);
    // 风险提示
    const warnings = [];
    if (totalAssets > EPS) {
        for (const stock of allExposures) {
            if (stock.weight_pct > 20) {
                warnings.push(`单一标的集中度偏高：${stock.name}(${stock.symbol}) 穿透占比达 ${stock.weight_pct}%（超过 20% 警戒线）`);
            }
        }
        if (cr5_pct > 50) {
            warnings.push(`前五大重仓集中度偏高：CR5 达 ${cr5_pct}%（超过 50% 警戒线）`);
        }
        for (const sec of sectors) {
            if (sec.key !== '未分类' && sec.pct > 40) {
                warnings.push(`单一行业集中度偏高：${sec.label} 穿透占比达 ${sec.pct}%（超过 40% 警戒线）`);
            }
        }
    }
    return {
        as_of: summary.as_of,
        total_assets: round2(totalAssets),
        equity_pct: pct(equityValue),
        bond_pct: pct(bondValue),
        cash_pct: pct(cashValue),
        other_pct: pct(otherValue),
        cr5_pct,
        cr10_pct,
        top_stocks,
        sectors,
        warnings,
    };
}
//# sourceMappingURL=lookthrough.js.map