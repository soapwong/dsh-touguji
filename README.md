# 投股基 (`dsh-touguji`)

Local-first investment portfolio ledger plugin for **DeepSeek Harness** (`dsh`). Supports stocks, ETFs, convertible bonds, OTC funds, HK/US tickers, screenshot AI import, lossless GB18030/UTF-8 CSV preview & undo, snapshot-plus-trade accounting, PnL calendar, and look-through analytics — all stored locally on your machine with zero runtime npm dependencies.

本地隐私优先的 DeepSeek Harness 股基投资账本插件，数据完全保留在本机 `~/.dsh/touguji/`（SQLite + 截图归档目录），不上传任何第三方账本服务，零运行时外部依赖。

## 核心功能

- **零门槛首屏引导与示例账本**：空账本自动展示 3 选 1 建账向导（传截图 / 导券商交割单 / 15 秒录底仓），支持一键载入与清空示例组合。
- **任意处粘贴截图 → AI 识别入账**：全局 `Ctrl+V` 贴图与多图拖拽归档（按 `YYYY-MM/<category>/<hash>.<ext>` 分类落盘），自动区分「待识别 / 已入库」状态；支持直驱当前会话或一键复制精准识图指令接力入库。
- **无损 GB18030/UTF-8 账单预检与撤销**：原字节上传避免国内券商 CSV 乱码，自动检测 `.xlsx` 二进制文件并提示复制粘贴；支持 `dry_run` 预检、非标表头 `column_overrides` 修正、0 行失败不锁死重试及按批次事务性一键撤回。
- **快照底仓 + 增量流水融合核算**：支持 `touguji_upsert_holdings` 极速录底仓，次日继续记买卖/分红流水不断档；内置 XIRR、TWR（剥离银证转账）、最大回撤、胜率、盈亏比、盈亏日历与底层穿透（集中度警戒提示默认为关闭的按需开关）。
- **DSH 前后端一体集成**：左侧一级导航与右侧边栏双入口 + 9 个 `touguji_*` Agent 工具 + `/touguji` 命令 + 复盘 Skill。

## 安装

```bash
dsh plugin add https://github.com/soapwong/dsh-touguji
```

或本地开发链接安装：

```bash
dsh plugin --profile desktop add /path/to/dsh-touguji
```

安装后重启 DeepSeek Harness 即可在左侧导航栏看到「**投股基**」。

## 本地构建与测试

要求 Node.js >= 22.13.0（使用内置 `node:sqlite`，无需 `node-gyp` 编译）。

```bash
npm install
npm run typecheck
npm run build
npm test
```

## License

[MIT](./LICENSE)
