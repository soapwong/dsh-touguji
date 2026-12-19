import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  classifyAsset,
  classifyScreenshot,
  normalizeSymbol,
  SCREENSHOT_CATEGORY_LABELS,
} from '../lib/classifier.js';

describe('classifier: normalizeSymbol', () => {
  it('normalizes A-share, ETF, and convertible bond codes by stripping market prefixes/suffixes', () => {
    assert.equal(normalizeSymbol('  sh600519  '), '600519');
    assert.equal(normalizeSymbol('600519.SH'), '600519');
    assert.equal(normalizeSymbol('SZ300750'), '300750');
    assert.equal(normalizeSymbol('300750.sz'), '300750');
    assert.equal(normalizeSymbol('sh688981'), '688981');
    assert.equal(normalizeSymbol('000001.SZ'), '000001');
    assert.equal(normalizeSymbol('SH510300'), '510300');
    assert.equal(normalizeSymbol('159915.SZ'), '159915');
    assert.equal(normalizeSymbol('113050.SH'), '113050');
    assert.equal(normalizeSymbol('SZ127020'), '127020');
  });

  it('normalizes HK stocks to 5-digit zero-padded .HK format', () => {
    assert.equal(normalizeSymbol('00700'), '00700.HK');
    assert.equal(normalizeSymbol('700.HK'), '00700.HK');
    assert.equal(normalizeSymbol('HK00700'), '00700.HK');
    assert.equal(normalizeSymbol('09988.hk'), '09988.HK');
  });

  it('normalizes US tickers and cash', () => {
    assert.equal(normalizeSymbol('nvda'), 'NVDA');
    assert.equal(normalizeSymbol(' voo '), 'VOO');
    assert.equal(normalizeSymbol('brk.b'), 'BRK.B');
    assert.equal(normalizeSymbol('cash'), 'CASH');
    assert.equal(normalizeSymbol('CNY'), 'CASH');
    assert.equal(normalizeSymbol('现金'), 'CASH');
  });
});

describe('classifier: classifyAsset', () => {
  it('classifies A-share stocks accurately', () => {
    const moutai = classifyAsset('600519', '贵州茅台');
    assert.equal(moutai.symbol, '600519');
    assert.equal(moutai.asset_type, 'a_stock');
    assert.equal(moutai.market, 'CN');
    assert.equal(moutai.currency, 'CNY');

    const catl = classifyAsset('300750', '宁德时代');
    assert.equal(catl.asset_type, 'a_stock');
    assert.equal(catl.market, 'CN');

    const smic = classifyAsset('688981', '中芯国际');
    assert.equal(smic.asset_type, 'a_stock');
    assert.equal(smic.market, 'CN');

    const pingan = classifyAsset('000001', '平安银行');
    assert.equal(pingan.asset_type, 'a_stock');
    assert.equal(pingan.market, 'CN');
  });

  it('classifies on-exchange ETFs accurately', () => {
    const hs300 = classifyAsset('510300', '华泰柏瑞沪深300ETF');
    assert.equal(hs300.asset_type, 'etf');
    assert.equal(hs300.market, 'CN');
    assert.equal(hs300.currency, 'CNY');

    const cyb = classifyAsset('159915', '易方达创业板ETF');
    assert.equal(cyb.asset_type, 'etf');
    assert.equal(cyb.market, 'CN');
    assert.equal(cyb.currency, 'CNY');
  });

  it('classifies convertible bonds accurately', () => {
    const cb1 = classifyAsset('113050', '南银转债');
    assert.equal(cb1.asset_type, 'convertible_bond');
    assert.equal(cb1.market, 'CN');
    assert.equal(cb1.currency, 'CNY');

    const cb2 = classifyAsset('127020', '中金转债');
    assert.equal(cb2.asset_type, 'convertible_bond');
    assert.equal(cb2.market, 'CN');
  });

  it('classifies OTC funds including money fund, bond fund, and QDII', () => {
    const f1 = classifyAsset('001618', '天弘中证电子ETF联接C');
    assert.equal(f1.asset_type, 'otc_fund');
    assert.equal(f1.market, 'OTC');
    assert.equal(f1.currency, 'CNY');

    const f2 = classifyAsset('110011', '易方达优质精选混合');
    assert.equal(f2.asset_type, 'otc_fund');
    assert.equal(f2.market, 'OTC');
    assert.equal(f2.category, 'hybrid');

    const money = classifyAsset('000198', '天弘余额宝货币');
    assert.equal(money.asset_type, 'otc_fund');
    assert.equal(money.market, 'OTC');
    assert.equal(money.category, 'money_fund');

    const bond = classifyAsset('000171', '易方达裕丰回报债券');
    assert.equal(bond.asset_type, 'otc_fund');
    assert.equal(bond.category, 'bond_fund');

    const qdii = classifyAsset('006479', '广发纳斯达克100QDII');
    assert.equal(qdii.asset_type, 'otc_fund');
    assert.equal(qdii.category, 'qdii');
  });

  it('classifies HK stocks, US stocks, and cash', () => {
    const tencent = classifyAsset('00700', '腾讯控股');
    assert.equal(tencent.symbol, '00700.HK');
    assert.equal(tencent.asset_type, 'hk_stock');
    assert.equal(tencent.market, 'HK');
    assert.equal(tencent.currency, 'HKD');

    const baba = classifyAsset('09988.HK', '阿里巴巴');
    assert.equal(baba.symbol, '09988.HK');
    assert.equal(baba.asset_type, 'hk_stock');
    assert.equal(baba.market, 'HK');

    const nvda = classifyAsset('NVDA', 'NVIDIA');
    assert.equal(nvda.symbol, 'NVDA');
    assert.equal(nvda.asset_type, 'us_stock');
    assert.equal(nvda.market, 'US');
    assert.equal(nvda.currency, 'USD');

    const voo = classifyAsset('VOO', 'Vanguard S&P 500 ETF');
    assert.equal(voo.symbol, 'VOO');
    assert.equal(voo.asset_type, 'us_stock');
    assert.equal(voo.market, 'US');

    const cash = classifyAsset('CASH', '现金');
    assert.equal(cash.symbol, 'CASH');
    assert.equal(cash.asset_type, 'cash');
    assert.equal(cash.currency, 'CNY');
  });
});

describe('classifier: classifyScreenshot', () => {
  it('exposes labels for all 6 screenshot categories', () => {
    const expected = [
      'holdings_snapshot',
      'trade_order',
      'daily_pnl',
      'dividend',
      'fund_detail',
      'other',
    ];
    for (const cat of expected) {
      assert.equal(typeof SCREENSHOT_CATEGORY_LABELS[cat], 'string');
      assert.ok(SCREENSHOT_CATEGORY_LABELS[cat].length > 0);
    }
  });

  it('classifies all 6 categories using text hints, filenames, and structured flags', () => {
    assert.equal(
      classifyScreenshot('当前持仓 总市值 125000 持仓盈亏', 'positions.png'),
      'holdings_snapshot',
    );
    assert.equal(
      classifyScreenshot('', 'shot.png', { hasHoldings: true }),
      'holdings_snapshot',
    );

    assert.equal(
      classifyScreenshot('委托成交 买入 贵州茅台 已成', 'order.png'),
      'trade_order',
    );
    assert.equal(
      classifyScreenshot('', 'shot.png', { hasTransactions: true }),
      'trade_order',
    );

    assert.equal(
      classifyScreenshot('昨日收益 +1,280.50 收益日历', 'calendar.png'),
      'daily_pnl',
    );
    assert.equal(
      classifyScreenshot('', 'shot.png', { hasDailyPnl: true }),
      'daily_pnl',
    );

    assert.equal(
      classifyScreenshot('现金分红 派息 红利再投 除权', 'div.png'),
      'dividend',
    );

    assert.equal(
      classifyScreenshot('基金详情 重仓股 行业分布 最新净值', 'fund.png'),
      'fund_detail',
    );

    assert.equal(
      classifyScreenshot('无关的聊天截图', 'random.png'),
      'other',
    );
  });
});
