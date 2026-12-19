/**
 * 投股基 (dsh-touguji) — 免费公开行情同步适配器
 * 场外基金：天天基金 JSONP 接口
 * A股 / ETF / 可转债：腾讯财经行情接口
 */

import type { AssetType, NavCacheEntry } from '../types.js';

export interface SyncQuoteSymbol {
  symbol: string;
  asset_type: AssetType;
}

export interface SyncQuotesOptions {
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export interface SyncQuotesResult {
  updated: NavCacheEntry[];
  failed: Array<{ symbol: string; reason: string }>;
}

function nowIso(): string {
  return new Date().toISOString();
}

function stripSymbolToCode(symbol: string): string {
  const s = symbol.trim();
  const dotIdx = s.indexOf('.');
  if (dotIdx > 0) return s.slice(0, dotIdx);
  return s.replace(/^(sh|sz|bj|SH|SZ|BJ)/, '');
}

function toTencentMarketCode(symbol: string): string | null {
  const trimmed = symbol.trim().toLowerCase();
  if (/^(sh|sz|bj)\d{6}$/.test(trimmed)) {
    return trimmed;
  }

  const suffixMatch = /^(\d{6})\.(sh|sz|bj)$/.exec(trimmed);
  if (suffixMatch) {
    return `${suffixMatch[2]}${suffixMatch[1]}`;
  }

  const code = stripSymbolToCode(symbol);
  if (!/^\d{6}$/.test(code)) return null;

  // 北交所
  if (
    code.startsWith('8') ||
    code.startsWith('43') ||
    code.startsWith('83') ||
    code.startsWith('87') ||
    code.startsWith('92')
  ) {
    return `bj${code}`;
  }
  // 上交所（股票、ETF、上交所可转债）
  if (
    code.startsWith('6') ||
    code.startsWith('5') ||
    code.startsWith('9') ||
    code.startsWith('110') ||
    code.startsWith('111') ||
    code.startsWith('113') ||
    code.startsWith('118')
  ) {
    return `sh${code}`;
  }
  // 深交所
  return `sz${code}`;
}

function createTimeoutSignal(timeoutMs: number): AbortSignal {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (typeof timer === 'object' && 'unref' in timer && typeof timer.unref === 'function') {
    timer.unref();
  }
  return controller.signal;
}

async function decodeResponseText(res: Response): Promise<string> {
  const buffer = await res.arrayBuffer();
  try {
    return new TextDecoder('gbk').decode(buffer);
  } catch {
    return new TextDecoder('utf-8').decode(buffer);
  }
}

async function fetchFundNav(
  symbol: string,
  timeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<NavCacheEntry> {
  const code = stripSymbolToCode(symbol);
  if (!/^\d{6}$/.test(code)) {
    throw new Error(`无效的基金代码: ${symbol}`);
  }

  const url = `https://fundgz.1234567.com.cn/js/${code}.js`;
  const res = await fetchImpl(url, {
    signal: createTimeoutSignal(timeoutMs),
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const text = await res.text();
  const match = /jsonpgz\s*\(\s*(\{[\s\S]*?\})\s*\)/.exec(text);
  if (!match || !match[1]) {
    throw new Error('JSONP 响应格式异常');
  }

  const payload = JSON.parse(match[1]) as Record<string, unknown>;
  const dwjz = Number(payload['dwjz']);
  const gsz = Number(payload['gsz']);
  const gszzl = Number(payload['gszzl']);
  const jzrq = typeof payload['jzrq'] === 'string' ? payload['jzrq'] : '';
  const gztime = typeof payload['gztime'] === 'string' ? payload['gztime'] : '';

  const price = Number.isFinite(gsz) && gsz > 0 ? gsz : dwjz;
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('未解析到有效净值');
  }

  const prevPrice = Number.isFinite(dwjz) && dwjz > 0 && gsz > 0 ? dwjz : undefined;
  const dailyChangePct = Number.isFinite(gszzl) ? gszzl : undefined;
  const priceDate =
    gztime.slice(0, 10).match(/^\d{4}-\d{2}-\d{2}$/)?.[0] ??
    jzrq.slice(0, 10).match(/^\d{4}-\d{2}-\d{2}$/)?.[0] ??
    nowIso().slice(0, 10);

  return {
    symbol,
    price_date: priceDate,
    price,
    prev_price: prevPrice,
    daily_change_pct: dailyChangePct,
    source: 'eastmoney_fundgz',
    updated_at: nowIso(),
  };
}

async function fetchTencentQuote(
  symbol: string,
  timeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<NavCacheEntry> {
  const marketCode = toTencentMarketCode(symbol);
  if (!marketCode) {
    throw new Error(`无效的证券代码: ${symbol}`);
  }

  const url = `https://qt.gtimg.cn/q=${marketCode}`;
  const res = await fetchImpl(url, {
    signal: createTimeoutSignal(timeoutMs),
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const text = await decodeResponseText(res);
  const match = /="([^"]+)"/.exec(text);
  if (!match || !match[1]) {
    throw new Error('腾讯行情响应格式异常');
  }

  const fields = match[1].split('~');
  const price = Number(fields[3]);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('未解析到有效价格');
  }

  const prevRaw = Number(fields[4]);
  const prevPrice = Number.isFinite(prevRaw) && prevRaw > 0 ? prevRaw : undefined;
  const pctRaw = Number(fields[32]);
  const dailyChangePct = Number.isFinite(pctRaw) ? pctRaw : undefined;

  const ts = fields[30] || '';
  let priceDate = nowIso().slice(0, 10);
  if (/^\d{8}/.test(ts)) {
    priceDate = `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}`;
  }

  return {
    symbol,
    price_date: priceDate,
    price,
    prev_price: prevPrice,
    daily_change_pct: dailyChangePct,
    source: 'tencent_qt',
    updated_at: nowIso(),
  };
}

export async function syncQuotes(
  symbols: SyncQuoteSymbol[],
  options: SyncQuotesOptions = {},
): Promise<SyncQuotesResult> {
  const timeoutMs = options.timeoutMs ?? 5000;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  const updated: NavCacheEntry[] = [];
  const failed: Array<{ symbol: string; reason: string }> = [];

  if (typeof fetchImpl !== 'function') {
    for (const item of symbols) {
      failed.push({ symbol: item.symbol, reason: '当前运行环境不支持 fetch' });
    }
    return { updated, failed };
  }

  for (const item of symbols) {
    try {
      if (item.asset_type === 'otc_fund') {
        const entry = await fetchFundNav(item.symbol, timeoutMs, fetchImpl);
        updated.push(entry);
      } else if (
        item.asset_type === 'a_stock' ||
        item.asset_type === 'etf' ||
        item.asset_type === 'convertible_bond'
      ) {
        const entry = await fetchTencentQuote(item.symbol, timeoutMs, fetchImpl);
        updated.push(entry);
      } else {
        failed.push({
          symbol: item.symbol,
          reason: `暂不支持该资产类型自动同步行情: ${item.asset_type}`,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      failed.push({ symbol: item.symbol, reason: msg || '行情拉取失败' });
    }
  }

  return { updated, failed };
}
