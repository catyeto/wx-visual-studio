# 开源贡献指南（Contributing）

感谢关注 **WeChat Visual Studio（公众号自由排版工坊）**！本项目采用零构建依赖的原生 HTML / CSS / JavaScript（Manifest V3）开发，上手非常轻量。

## 本地调试方式
1. 克隆或解压本仓库。
2. 在 Chrome/Edge 打开 `chrome://extensions/`，开启开发者模式，加载仓库根目录。
3. 修改任意 `.js` / `.css` / `.html` 文件后：
   - 修改 `studio.*`：直接刷新工作台标签页即可生效。
   - 修改 `manifest.json` / `background.js` / `content_sniffer.js`：在扩展管理页点击刷新（↻），再刷新 `mp.weixin.qq.com` 页面。

## 代码规范与提交前检查
1. 保持零外部 CDN 依赖（所有脚本与样式本地自包含）。
2. 所有生成给微信公众号的 HTML 必须遵守：
   - 仅使用内联 `style="..."`
   - 不包含 `<script>`、`<style>`、`data:image/*;base64`
   - 动效使用纯 SVG SMIL，点击触发同时声明 `begin="click+touchstart"`
   - `<pre>` 或横向滚动容器附带 `data-ignore-width`
3. 提交前建议使用 `node --check` 检查所有 `.js` 文件语法无误。

## 优先欢迎的贡献方向
详见 [`docs/ROADMAP.md`](./docs/ROADMAP.md) 中的五大路线：
- IndexedDB 本地图库与社区组件模板包
- 浏览器端 CSS 内联化与 SVG ID 命名空间隔离
- 画布双击 `contenteditable` 与全局色板换肤
- LLM BYOK 直连与场景 Prompt 模板
- 更多零 JS SVG 交互组件（点击展开、前后对比等）
