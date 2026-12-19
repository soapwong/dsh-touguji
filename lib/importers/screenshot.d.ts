/**
 * 投股基 (dsh-touguji) — 截图归档与结构化提取导入器
 * 支持本地文件路径与 Base64 Data URL，按 YYYY-MM/<category>/<hash16>.<ext> 自动分类归档
 */
import type { TougujiDB } from '../db.js';
import type { ScreenshotImportInput, ScreenshotImportResult } from '../types.js';
export declare function importScreenshot(db: TougujiDB, input: ScreenshotImportInput): ScreenshotImportResult;
