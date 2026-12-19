/**
 * 投股基 (dsh-touguji) — 资产分类、代码归一化、板块推断与截图分类
 */
export const SCREENSHOT_CATEGORY_LABELS = {
    holdings_snapshot: '持仓快照',
    trade_order: '成交回执',
    daily_pnl: '每日盈亏',
    dividend: '分红派息',
    fund_detail: '基金详情',
    other: '其他凭证',
};
const CN_EXCHANGE_PREFIX_RE = /^(?:SH|SZ|BJ)[._-]?(\d{6})$/i;
const CN_EXCHANGE_SUFFIX_RE = /^(\d{6})[._-]?(?:SH|SZ|BJ)$/i;
const HK_CODE_RE = /^(?:HK[._-]?)?(\d{1,5})(?:[._-]?HK)?$/i;
const UNAMBIGUOUS_OTC_FUND_NAME_RE = /(混合|纯债|短债|中短债|长债|债券|债[ABCDE]|货币|现金宝|余额宝|联接|QDII|FOF|定开|持有期|发起式|ETF联接|理财|养老目标)/i;
const FUND_CATEGORY_RULES = [
    { category: 'money_fund', pattern: /(货币|余额宝|现金宝|现金流|日日盈|天天利|添益|快线|保证金|活期)/i },
    { category: 'bond_fund', pattern: /(纯债|短债|中短债|长债|债券|债[ABCDE]|利率债|信用债|政金债|国开债|可转债债|固收|双债)/i },
    { category: 'qdii', pattern: /(QDII|纳斯达克|纳指|标普|道琼斯|恒生|港股通|美股|海外|全球|日经|印度|越南|德国|法国|英国)/i },
    { category: 'index', pattern: /(指数|联接|ETF|沪深300|中证500|中证1000|中证2000|中证A50|中证A500|上证50|创业板|科创50|科创100|红利|增强)/i },
    { category: 'hybrid', pattern: /(混合|平衡|灵活配置|偏股|偏债|积极配置|稳健配置|FOF|养老)/i },
    { category: 'equity', pattern: /(股票|精选|蓝筹|成长|价值|动力|制造|科技|医药|消费|核心资产)/i },
];
const SECTOR_RULES = [
    {
        sector: '科技/半导体',
        pattern: /(半导体|芯片|集成电路|电子|科技|信息|软件|人工智能|AI|算力|通信|5G|计算机|互联网|传媒|游戏|信创|云计算|大数据|消费电子|光模块|科创|中芯|北方华创|立讯|海康|科大讯飞|中科曙光|寒武纪|韦尔|兆易|AAPL|NVDA|MSFT|GOOGL|GOOG|META|AMD|TSM|AVGO|INTC|QCOM|QQQ)/i,
    },
    {
        sector: '消费/白酒',
        pattern: /(白酒|酒|食品|饮料|消费|家电|零售|旅游|酒店|免税|纺织|服装|农业|养殖|猪肉|乳业|美妆|茅台|五粮液|泸州老窖|汾酒|洋河|古井|伊利|海天|美的|格力|海尔|中免|牧原)/i,
    },
    {
        sector: '医药/医疗',
        pattern: /(医药|医疗|生物|制药|创新药|中药|器械|诊断|CXO|恒瑞|迈瑞|药明|爱尔|片仔癀|云南白药|智飞|长春高新|复星医药|通策)/i,
    },
    {
        sector: '金融/银行/证券',
        pattern: /(银行|证券|券商|保险|金融|信托|多元金融|招商|平安|兴业|工商|建设|农业银行|中国银行|中信|东方财富|华泰|海通|国泰君安|太保|人寿|新华保险|邮储|宁波银行|江苏银行)/i,
    },
    {
        sector: '新能源/光伏/电池',
        pattern: /(新能源|光伏|锂电|电池|储能|风电|电新|充电桩|新能车|电动车|汽车|整车|宁德|比亚迪|隆基|通威|阳光电源|亿纬|赣锋|天齐|恩捷|先导|TSLA|NIO|LI|XPEV)/i,
    },
    {
        sector: '红利/高股息',
        pattern: /(红利|高股息|低波|央企|中特估|国企|水电|长江电力|神华|煤炭|石油|石化|运营商|中国移动|中国海油|中国神华|中国电信|中国联通)/i,
    },
    {
        sector: '黄金/资源',
        pattern: /(黄金|金矿|有色|金属|铜|铝|稀土|钢铁|化工|煤炭|油气|资源|能源|紫金|山东黄金|洛阳钼业|赣锋|万华|宝钢|GLD|SLV)/i,
    },
    {
        sector: '宽基指数',
        pattern: /(沪深300|中证500|中证1000|中证2000|中证A50|中证A500|上证50|上证综指|深证成指|创业板|科创50|科创100|标普500|纳斯达克|纳指|恒生指数|VOO|SPY|IVV|VTI|VT)/i,
    },
    {
        sector: '债券',
        pattern: /(纯债|短债|中短债|长债|债券|债[ABCDE]|国债|利率债|信用债|政金债|国开债|可转债|转债|固收|TLT|BND)/i,
    },
    {
        sector: '货币/现金',
        pattern: /(货币|余额宝|现金宝|现金|活期|理财|CASH|SGOV)/i,
    },
];
/**
 * 归一化证券/基金代码：
 * - 去除首尾空白并转大写
 * - A股/场内ETF/可转债剥离 SH/SZ/BJ 前后缀，统一保留 6 位数字
 * - 港股统一为 5 位补零 + `.HK`（如 `00700.HK`）
 * - 现金统一为 `CASH`
 * - 美股 ticker 保留大写字母/点号（如 `AAPL`, `BRK.B`）
 */
export function normalizeSymbol(raw) {
    const trimmed = raw.trim().toUpperCase();
    if (!trimmed)
        return '';
    if (trimmed === 'CASH' || trimmed === 'CNY' || trimmed === '现金')
        return 'CASH';
    const cnPrefixMatch = trimmed.match(CN_EXCHANGE_PREFIX_RE);
    if (cnPrefixMatch)
        return cnPrefixMatch[1];
    const cnSuffixMatch = trimmed.match(CN_EXCHANGE_SUFFIX_RE);
    if (cnSuffixMatch)
        return cnSuffixMatch[1];
    // Explicit .HK suffix or HK prefix
    if (/\.HK$/i.test(trimmed) || /^HK[._-]?\d{1,5}$/i.test(trimmed)) {
        const match = trimmed.match(HK_CODE_RE);
        if (match) {
            return `${match[1].padStart(5, '0')}.HK`;
        }
    }
    // Plain 6-digit CN code (stock / ETF / convertible bond / OTC fund)
    if (/^\d{6}$/.test(trimmed)) {
        return trimmed;
    }
    // Plain 5-digit code -> HK stock
    if (/^\d{5}$/.test(trimmed)) {
        return `${trimmed}.HK`;
    }
    // US ticker possibly with exchange prefix like US.AAPL / NASDAQ:AAPL
    const usCleaned = trimmed.replace(/^(?:US|NASDAQ|NYSE|AMEX)[:._-]/i, '');
    if (/^[A-Z]{1,6}(?:\.[A-Z]{1,2})?$/.test(usCleaned)) {
        return usCleaned;
    }
    return trimmed.replace(/\s+/g, '');
}
/**
 * 推断基金细分类型
 */
export function inferFundCategory(name) {
    if (!name)
        return 'other';
    for (const rule of FUND_CATEGORY_RULES) {
        if (rule.pattern.test(name)) {
            return rule.category;
        }
    }
    return 'other';
}
/**
 * 基于名称和资产类型进行轻量级行业/板块推断
 */
export function inferSector(name, assetType) {
    if (assetType === 'cash')
        return '货币/现金';
    if (assetType === 'convertible_bond')
        return '债券';
    const text = (name ?? '').trim();
    if (text) {
        for (const rule of SECTOR_RULES) {
            if (rule.pattern.test(text)) {
                return rule.sector;
            }
        }
    }
    if (assetType === 'etf')
        return '宽基/行业ETF';
    if (assetType === 'otc_fund')
        return '公募基金';
    if (assetType === 'us_stock')
        return '美股/海外';
    if (assetType === 'hk_stock')
        return '港股';
    if (assetType === 'a_stock')
        return '其他';
    return '其他';
}
/**
 * 分类资产代码与名称，返回标准化代码、资产类型、市场、细分类别、板块及币种
 */
export function classifyAsset(symbol, name) {
    const rawUpper = symbol.trim().toUpperCase();
    const hasCnExchangeHint = CN_EXCHANGE_PREFIX_RE.test(rawUpper) || CN_EXCHANGE_SUFFIX_RE.test(rawUpper);
    const normalized = normalizeSymbol(symbol);
    const cleanName = (name ?? '').trim();
    if (!normalized || normalized === 'CASH') {
        return {
            symbol: 'CASH',
            asset_type: 'cash',
            market: 'CN',
            category: 'money_fund',
            sector: '货币/现金',
            currency: 'CNY',
        };
    }
    // 5-digit or .HK -> HK stock
    if (/^\d{5}\.HK$/.test(normalized)) {
        return {
            symbol: normalized,
            asset_type: 'hk_stock',
            market: 'HK',
            category: 'equity',
            sector: inferSector(cleanName || normalized, 'hk_stock'),
            currency: 'HKD',
        };
    }
    // 6-digit CN codes
    if (/^\d{6}$/.test(normalized)) {
        // 1. Disambiguate OTC funds (e.g. 00xxxx / 11xxxx / 12xxxx) when no exchange hint and name clearly indicates a fund
        if (!hasCnExchangeHint &&
            /^(?:00|11|12)/.test(normalized) &&
            cleanName &&
            UNAMBIGUOUS_OTC_FUND_NAME_RE.test(cleanName)) {
            return {
                symbol: normalized,
                asset_type: 'otc_fund',
                market: 'OTC',
                category: inferFundCategory(cleanName),
                sector: inferSector(cleanName, 'otc_fund'),
                currency: 'CNY',
            };
        }
        // 2. Convertible bonds: 11/12 (unless already disambiguated as OTC fund above)
        if (/^(?:11|12)/.test(normalized)) {
            return {
                symbol: normalized,
                asset_type: 'convertible_bond',
                market: 'CN',
                category: 'bond_fund',
                sector: inferSector(cleanName, 'convertible_bond'),
                currency: 'CNY',
            };
        }
        // 3. ETFs: 51/56/58/159
        if (/^(?:51|56|58|159)/.test(normalized)) {
            const cat = cleanName ? inferFundCategory(cleanName) : 'index';
            return {
                symbol: normalized,
                asset_type: 'etf',
                market: 'CN',
                category: cat === 'other' ? 'index' : cat,
                sector: inferSector(cleanName, 'etf'),
                currency: 'CNY',
            };
        }
        // 4. A-shares: 60/00/30/688/689/8/4 (or explicit .SH/.SZ/.BJ)
        if (hasCnExchangeHint || /^(?:60|00|30|688|689|8|4)/.test(normalized)) {
            return {
                symbol: normalized,
                asset_type: 'a_stock',
                market: 'CN',
                category: 'equity',
                sector: inferSector(cleanName, 'a_stock'),
                currency: 'CNY',
            };
        }
        // 5. Other 6-digit codes -> OTC fund
        return {
            symbol: normalized,
            asset_type: 'otc_fund',
            market: 'OTC',
            category: inferFundCategory(cleanName),
            sector: inferSector(cleanName, 'otc_fund'),
            currency: 'CNY',
        };
    }
    // Ticker letters -> US stock / ETF
    if (/^[A-Z]{1,6}(?:\.[A-Z]{1,2})?$/.test(normalized)) {
        return {
            symbol: normalized,
            asset_type: 'us_stock',
            market: 'US',
            category: 'equity',
            sector: inferSector(cleanName || normalized, 'us_stock'),
            currency: 'USD',
        };
    }
    // Fallback: treat as OTC fund or other CNY asset
    return {
        symbol: normalized,
        asset_type: 'otc_fund',
        market: 'OTC',
        category: inferFundCategory(cleanName),
        sector: inferSector(cleanName, 'otc_fund'),
        currency: 'CNY',
    };
}
/**
 * 分类用户上传的截图（持仓快照 / 成交回执 / 每日盈亏 / 分红派息 / 基金详情 / 其他）
 */
export function classifyScreenshot(hintText, filename, structured) {
    const combined = `${hintText ?? ''} ${filename ?? ''}`.toLowerCase();
    // Keyword checks take priority when explicit
    if (/(分红|派息|红利|除权|除息|dividend)/.test(combined)) {
        return 'dividend';
    }
    if (/(每日盈亏|收益日历|今日收益|当日盈亏|资产曲线|月度收益|daily[_\s-]?pnl|calendar)/.test(combined)) {
        return 'daily_pnl';
    }
    if (/(成交|委托|回执|交割|买入成功|卖出成功|申购成功|赎回成功|订单|交易记录|trade|order|deal)/.test(combined)) {
        return 'trade_order';
    }
    if (/(持仓|总资产|资产总览|证券账户|市值|浮动盈亏|可用余额|holding|position|portfolio)/.test(combined)) {
        return 'holdings_snapshot';
    }
    if (/(基金详情|单位净值|累计净值|重仓股|季报|夏普|最大回撤|业绩走势|fund[_\s-]?detail)/.test(combined)) {
        return 'fund_detail';
    }
    // Fallback to structured extracts presence
    if (structured?.hasHoldings)
        return 'holdings_snapshot';
    if (structured?.hasTransactions)
        return 'trade_order';
    if (structured?.hasDailyPnl)
        return 'daily_pnl';
    return 'other';
}
//# sourceMappingURL=classifier.js.map