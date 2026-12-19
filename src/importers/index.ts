/**
 * 投股基 (dsh-touguji) — 数据导入器统一出口
 */

export {
  decodeBuffer,
  parseNumber,
  parseDate,
  mapTxType,
  parseTabularContent,
  importTabularBuffer,
  importTabularFile,
  importTabularText,
  type ParsedTabularResult,
  type TabularParseOptions,
} from './tabular.js';

export { importScreenshot } from './screenshot.js';
