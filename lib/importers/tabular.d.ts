/**
 * 投股基 (dsh-touguji) — 多平台 CSV / TSV / JSON / 粘贴文本导入器
 * 支持 UTF-8 / GB18030 自动解码、中英文表头模糊匹配、幂等去重
 */
import { type TougujiDB } from '../db.js';
import type { ColumnOverrides, TabularImportResult, TabularPreviewResult, TransactionInput, TxType } from '../types.js';
export interface ParsedTabularResult {
    detected_platform: string;
    transactions: TransactionInput[];
    warnings: string[];
    row_count: number;
    headers: string[];
    column_map: Record<string, number>;
}
export interface TabularParseOptions {
    sourceType?: 'csv' | 'tsv' | 'json' | 'paste';
    platform?: string;
    accountName?: string;
    accountId?: string;
    columnOverrides?: ColumnOverrides;
}
/**
 * 将 Buffer 解码为字符串：优先剥离 UTF-8 BOM 并严格校验 UTF-8，失败则回退到 GB18030
 */
export declare function decodeBuffer(buf: Buffer): {
    text: string;
    encoding: string;
};
/**
 * 清洗数字字符串：移除千分位逗号、货币符号、空白与常见后缀
 */
export declare function parseNumber(raw: unknown): number;
/**
 * 解析常见日期格式为 YYYY-MM-DD（支持 YYYY-MM-DD, YYYY/MM/DD, YYYYMMDD, 带时间戳）
 */
export declare function parseDate(raw: unknown): string | null;
/**
 * 映射中英文交易操作字符串到标准 TxType
 */
export declare function mapTxType(raw: unknown): TxType | null;
/**
 * 解析 JSON / CSV / TSV / 粘贴文本为 TransactionInput 列表
 */
export declare function parseTabularContent(text: string, options?: TabularParseOptions): ParsedTabularResult;
export declare function previewTabularBuffer(db: TougujiDB, buf: Buffer, options?: TabularParseOptions & {
    filename?: string;
}): TabularPreviewResult;
export declare function importTabularBuffer(db: TougujiDB, buf: Buffer, options?: TabularParseOptions & {
    filename?: string;
}): TabularImportResult;
export declare function importTabularFile(db: TougujiDB, filePath: string, options?: TabularParseOptions): TabularImportResult;
export declare function importTabularText(db: TougujiDB, text: string, options?: TabularParseOptions & {
    filename?: string;
}): TabularImportResult;
