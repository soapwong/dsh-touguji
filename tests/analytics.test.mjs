import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildCalendarMonth } from '../lib/analytics/calendar.js';
import { computePortfolioSummary } from '../lib/analytics/engine.js';
import { computeLookthrough } from '../lib/analytics/lookthrough.js';
import {
  computeMaxDrawdown,
  computeTradeStats,
  computeTWR,
  computeVolatilityAndSharpe,
  computeXIRR,
} from '../lib/analytics/returns.js';

describe('returns metrics', () => {
  it('computeXIRR converges accurately for a ~10% annual cashflow and returns null on invalid inputs', () => {
    const xirr = computeXIRR([
      { date: '2025-01-01', amount: -10000 },
      { date: '2026-01-01', amount: 11000 },
    ]);
    assert.ok(xirr !== null);
    assert.ok(Math.abs(xirr - 10) < 0.05, `Expected ~10%, got ${xirr}`);

    assert.equal(computeXIRR([{ date: '2025-01-01', amount: -10000 }]), null);
    assert.equal(
      computeXIRR([
        { date: '2025-01-01', amount: -10000 },
        { date: '2026-01-01', amount: -5000 },
      ]),
      null,
    );
    assert.equal(
      computeXIRR([
        { date: '2025-01-01', amount: 10000 },
        { date: '2026-01-01', amount: 5000 },
      ]),
      null,
    );
  });

  it('computeTWR strips external deposit/withdrawal flows', () => {
    // Day 1: 100 -> start
    // Day 2: 110, flow 0 (+10%)
    // Day 3: 210, deposit +100 (market flat, 0% return!)
    // Day 4: 160, withdraw -50 (market flat, 0% return!)
    const { twr_pct, curve } = computeTWR([
      { date: '2026-01-01', value: 100, externalFlow: 0 },
      { date: '2026-01-02', value: 110, externalFlow: 0 },
      { date: '2026-01-03', value: 210, externalFlow: 100 },
      { date: '2026-01-04', value: 160, externalFlow: -50 },
    ]);
    assert.ok(twr_pct !== null);
    assert.ok(Math.abs(twr_pct - 10) < 0.01, `Expected TWR ~10%, got ${twr_pct}`);
    assert.equal(curve.length, 4);
    assert.ok(Math.abs(curve[curve.length - 1].net_value - 1.1) < 0.001);
  });

  it('computeMaxDrawdown, computeVolatilityAndSharpe, and computeTradeStats', () => {
    const mdd = computeMaxDrawdown([1.0, 1.2, 0.9, 1.1, 1.0]);
    // Peak 1.2 -> trough 0.9 = -25%
    assert.ok(Math.abs(mdd - -25) < 0.01, `Expected -25%, got ${mdd}`);
    assert.equal(computeMaxDrawdown([1.0, 1.1, 1.2]), 0);

    const vs = computeVolatilityAndSharpe([0.01, -0.005, 0.008, -0.002, 0.012], 0.02);
    assert.ok(vs.volatility_pct !== null && vs.volatility_pct > 0);
    assert.ok(vs.sharpe_ratio !== null && Number.isFinite(vs.sharpe_ratio));

    const stats = computeTradeStats([100, -50, 200, -50]);
    assert.equal(stats.closed_trades, 4);
    assert.equal(stats.winning_trades, 2);
    assert.equal(stats.losing_trades, 2);
    assert.equal(stats.win_rate_pct, 50);
    // avg win = 150, avg loss = 50 -> ratio = 3
    assert.equal(stats.profit_loss_ratio, 3);
  });
});

describe('computePortfolioSummary', () => {
  const accounts = [{ id: 'acc1', name: '主账户', platform: '同花顺', currency: 'CNY', created_at: '' }];
  const assets = [
    {
      symbol: '600519',
      name: '贵州茅台',
      asset_type: 'a_stock',
      market: 'CN',
      sector: '食品饮料',
      currency: 'CNY',
      updated_at: '',
    },
    {
      symbol: '300750',
      name: '宁德时代',
      asset_type: 'a_stock',
      market: 'CN',
      sector: '电力设备',
      currency: 'CNY',
      updated_at: '',
    },
    {
      symbol: '110011',
      name: '易方达优质精选混合',
      asset_type: 'otc_fund',
      market: 'OTC',
      category: 'hybrid',
      currency: 'CNY',
      updated_at: '',
    },
  ];

  it('calculates moving-weighted-average cost, bonus shares, dividends, reinvest, deposit/withdraw, and closed positions', () => {
    const transactions = [
      {
        id: 't1',
        account_id: 'acc1',
        symbol: 'CASH',
        name: '现金',
        asset_type: 'cash',
        tx_type: 'deposit',
        tx_date: '2026-01-01',
        quantity: 0,
        price: 0,
        amount: 200000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f1',
        created_at: '',
      },
      {
        id: 't2',
        account_id: 'acc1',
        symbol: '600519',
        name: '贵州茅台',
        asset_type: 'a_stock',
        tx_type: 'buy',
        tx_date: '2026-01-02',
        quantity: 100,
        price: 1000,
        amount: 100000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f2',
        created_at: '',
      },
      {
        id: 't3',
        account_id: 'acc1',
        symbol: '600519',
        name: '贵州茅台',
        asset_type: 'a_stock',
        tx_type: 'buy',
        tx_date: '2026-01-10',
        quantity: 100,
        price: 1200,
        amount: 120000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f3',
        created_at: '',
      },
      // bonus_share: +50 shares, cost basis stays 220000 -> avg_cost = 880
      {
        id: 't4',
        account_id: 'acc1',
        symbol: '600519',
        name: '贵州茅台',
        asset_type: 'a_stock',
        tx_type: 'bonus_share',
        tx_date: '2026-01-15',
        quantity: 50,
        price: 0,
        amount: 0,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f4',
        created_at: '',
      },
      // dividend: +2000
      {
        id: 't5',
        account_id: 'acc1',
        symbol: '600519',
        name: '贵州茅台',
        asset_type: 'a_stock',
        tx_type: 'dividend',
        tx_date: '2026-01-20',
        quantity: 0,
        price: 0,
        amount: 2000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f5',
        created_at: '',
      },
      // Closed position: 300750 buy 100 @ 200, sell 100 @ 250 -> realized +5000
      {
        id: 't6',
        account_id: 'acc1',
        symbol: '300750',
        name: '宁德时代',
        asset_type: 'a_stock',
        tx_type: 'buy',
        tx_date: '2026-01-05',
        quantity: 100,
        price: 200,
        amount: 20000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f6',
        created_at: '',
      },
      {
        id: 't7',
        account_id: 'acc1',
        symbol: '300750',
        name: '宁德时代',
        asset_type: 'a_stock',
        tx_type: 'sell',
        tx_date: '2026-01-25',
        quantity: 100,
        price: 250,
        amount: 25000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f7',
        created_at: '',
      },
      // Reinvest on fund
      {
        id: 't8',
        account_id: 'acc1',
        symbol: '110011',
        name: '易方达优质精选混合',
        asset_type: 'otc_fund',
        tx_type: 'buy',
        tx_date: '2026-01-03',
        quantity: 1000,
        price: 2,
        amount: 2000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f8',
        created_at: '',
      },
      {
        id: 't9',
        account_id: 'acc1',
        symbol: '110011',
        name: '易方达优质精选混合',
        asset_type: 'otc_fund',
        tx_type: 'reinvest',
        tx_date: '2026-01-26',
        quantity: 100,
        price: 2,
        amount: 200,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f9',
        created_at: '',
      },
      {
        id: 't10',
        account_id: 'acc1',
        symbol: 'CASH',
        name: '现金',
        asset_type: 'cash',
        tx_type: 'withdraw',
        tx_date: '2026-01-28',
        quantity: 0,
        price: 0,
        amount: 1000,
        fee: 0,
        currency: 'CNY',
        fingerprint: 'f10',
        created_at: '',
      },
    ];

    const navCache = new Map([
      ['600519', { symbol: '600519', price_date: '2026-02-01', price: 1000, source: 'test', updated_at: '' }],
      ['110011', { symbol: '110011', price_date: '2026-02-01', price: 2.2, source: 'test', updated_at: '' }],
    ]);

    const summary = computePortfolioSummary({
      accounts,
      assets,
      transactions,
      snapshots: [],
      navCache,
      asOf: '2026-02-01',
    });

    const moutai = summary.positions.find((p) => p.symbol === '600519');
    assert.ok(moutai);
    assert.equal(moutai.quantity, 250);
    assert.ok(Math.abs(moutai.avg_cost - 880) < 0.01);
    assert.equal(moutai.market_value, 250000);
    assert.equal(moutai.unrealized_pnl, 30000);

    const fund = summary.positions.find((p) => p.symbol === '110011');
    assert.ok(fund);
    assert.equal(fund.quantity, 1100);

    const closed = summary.closed_positions.find((p) => p.symbol === '300750');
    assert.ok(closed);
    assert.equal(closed.closed, true);
    assert.equal(closed.realized_pnl, 5000);
    assert.equal(summary.dividend_income, 2000);
    assert.equal(summary.realized_pnl, 7000); // 5000 sell gain + 2000 dividend
  });

  it('seeds positions from snapshots when no transactions exist', () => {
    const snapshots = [
      {
        id: 's1',
        account_id: 'acc1',
        symbol: '600519',
        name: '贵州茅台',
        asset_type: 'a_stock',
        snapshot_date: '2026-04-01',
        quantity: 100,
        cost_price: 1400,
        current_price: 1550,
        market_value: 155000,
        unrealized_pnl: 15000,
        daily_pnl: 1200,
        created_at: '',
      },
    ];
    const summary = computePortfolioSummary({
      accounts,
      assets,
      transactions: [],
      snapshots,
      navCache: new Map(),
      asOf: '2026-04-01',
    });
    assert.equal(summary.positions.length, 1);
    assert.equal(summary.positions[0].symbol, '600519');
    assert.equal(summary.positions[0].market_value, 155000);
    assert.equal(summary.positions[0].unrealized_pnl, 15000);
  });
});

describe('buildCalendarMonth', () => {
  it('returns full month grid with snapshot, derived, and none sources plus best/worst day', () => {
    const month = buildCalendarMonth({
      month: '2026-04',
      snapshots: [
        {
          id: 's1',
          account_id: 'acc1',
          symbol: '__TOTAL__',
          name: '组合汇总',
          asset_type: 'cash',
          snapshot_date: '2026-04-02',
          quantity: 1,
          cost_price: 0,
          current_price: 0,
          market_value: 100000,
          unrealized_pnl: 0,
          daily_pnl: 1500,
          created_at: '',
        },
        {
          id: 's2',
          account_id: 'acc1',
          symbol: '__TOTAL__',
          name: '组合汇总',
          asset_type: 'cash',
          snapshot_date: '2026-04-03',
          quantity: 1,
          cost_price: 0,
          current_price: 0,
          market_value: 99200,
          unrealized_pnl: 0,
          daily_pnl: -800,
          created_at: '',
        },
      ],
      transactions: [],
      equityCurve: [
        {
          date: '2026-04-06',
          total_assets: 100500,
          net_value: 1.005,
          daily_pnl: 500,
          cumulative_pnl: 500,
        },
      ],
    });

    assert.equal(month.days.length, 30); // April has 30 days
    const d1 = month.days.find((d) => d.date === '2026-04-01');
    const d2 = month.days.find((d) => d.date === '2026-04-02');
    const d3 = month.days.find((d) => d.date === '2026-04-03');
    const d6 = month.days.find((d) => d.date === '2026-04-06');

    assert.equal(d1.source, 'none');
    assert.equal(d2.source, 'snapshot');
    assert.equal(d2.daily_pnl, 1500);
    assert.equal(d3.source, 'snapshot');
    assert.equal(d3.daily_pnl, -800);
    assert.equal(d6.source, 'derived');
    assert.equal(d6.daily_pnl, 500);

    assert.equal(month.best_day.date, '2026-04-02');
    assert.equal(month.worst_day.date, '2026-04-03');
    assert.equal(month.positive_days, 2);
    assert.equal(month.negative_days, 1);
  });
});

describe('computeLookthrough', () => {
  it('merges direct stock and fund underlying holdings, computes CR5/CR10/sector/warnings', () => {
    const summary = {
      as_of: '2026-04-15',
      total_assets: 100000,
      total_cost: 90000,
      cash_balance: 10000,
      total_pnl: 10000,
      unrealized_pnl: 10000,
      realized_pnl: 0,
      dividend_income: 0,
      total_fees: 0,
      daily_pnl: 0,
      total_return_pct: 11.11,
      metrics: {
        xirr_pct: null,
        twr_pct: null,
        max_drawdown_pct: 0,
        volatility_pct: null,
        sharpe_ratio: null,
        win_rate_pct: null,
        profit_loss_ratio: null,
        turnover_ratio: null,
        closed_trades: 0,
        winning_trades: 0,
        losing_trades: 0,
      },
      allocations_by_type: [],
      positions: [
        {
          symbol: '600519',
          name: '贵州茅台',
          asset_type: 'a_stock',
          market: 'CN',
          sector: '食品饮料',
          account_id: 'a1',
          account_name: '主账户',
          quantity: 10,
          avg_cost: 1500,
          current_price: 2000,
          cost_basis: 15000,
          market_value: 20000,
          unrealized_pnl: 5000,
          unrealized_pnl_pct: 33.33,
          realized_pnl: 0,
          total_pnl: 5000,
          daily_pnl: 0,
          weight_pct: 20,
          closed: false,
          holding_days: 30,
        },
        {
          symbol: '110011',
          name: '易方达优质精选混合',
          asset_type: 'otc_fund',
          market: 'OTC',
          category: 'hybrid',
          account_id: 'a1',
          account_name: '主账户',
          quantity: 10000,
          avg_cost: 4.5,
          current_price: 5,
          cost_basis: 45000,
          market_value: 50000,
          unrealized_pnl: 5000,
          unrealized_pnl_pct: 11.11,
          realized_pnl: 0,
          total_pnl: 5000,
          daily_pnl: 0,
          weight_pct: 50,
          closed: false,
          holding_days: 30,
        },
        {
          symbol: '000171',
          name: '易方达裕丰回报债券',
          asset_type: 'otc_fund',
          market: 'OTC',
          category: 'bond_fund',
          account_id: 'a1',
          account_name: '主账户',
          quantity: 20000,
          avg_cost: 1,
          current_price: 1,
          cost_basis: 20000,
          market_value: 20000,
          unrealized_pnl: 0,
          unrealized_pnl_pct: 0,
          realized_pnl: 0,
          total_pnl: 0,
          daily_pnl: 0,
          weight_pct: 20,
          closed: false,
          holding_days: 30,
        },
      ],
      closed_positions: [],
      top_gainers: [],
      top_losers: [],
      equity_curve: [],
    };

    const fundHoldings = [
      {
        fund_symbol: '110011',
        report_date: '2026-03-31',
        stock_symbol: '600519',
        stock_name: '贵州茅台',
        sector: '食品饮料',
        weight: 10, // 10% of 50000 = 5000 indirect -> total 25000 (25% > 20% warning!)
      },
      {
        fund_symbol: '110011',
        report_date: '2026-03-31',
        stock_symbol: '00700.HK',
        stock_name: '腾讯控股',
        sector: '科技互联网',
        weight: 8, // 4000
      },
    ];

    const report = computeLookthrough({ summary, fundHoldings });
    assert.ok(report.equity_pct > 0);
    assert.ok(report.bond_pct > 0);
    assert.ok(report.cash_pct > 0);
    assert.ok(report.cr5_pct >= report.top_stocks[0].weight_pct);
    assert.ok(report.cr10_pct >= report.cr5_pct);

    const moutai = report.top_stocks.find((s) => s.symbol === '600519');
    assert.ok(moutai);
    assert.equal(moutai.direct_value, 20000);
    assert.equal(moutai.indirect_value, 5000);
    assert.equal(moutai.total_value, 25000);
    assert.equal(moutai.weight_pct, 25);

    assert.ok(report.sectors.length > 0);
    assert.ok(
      report.warnings.some((w) => w.includes('贵州茅台') || w.includes('600519') || w.includes('20%')),
      `Expected >20% concentration warning, got: ${JSON.stringify(report.warnings)}`,
    );
  });
});
