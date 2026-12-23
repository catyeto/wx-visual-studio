# WeChat Visual Studio · 公众号自由排版工坊

**中文说明** | [English README](./README_EN.md)

> 开源、零 VIP、纯本地运行的微信公众号可视化排版与 SVG/HTML 动态海报工作台（Chrome / Edge Manifest V3 扩展）。

无需付费会员、无需依赖第三方服务器，在浏览器本地完成 **组件自由排版、SVG/HTML 动态海报导入与可视化改字换图、横向滑动长图编辑、微信规范自检与一键修复、LLM 微信内嵌代码提示词生成**，并内置仅在 `mp.weixin.qq.com` 生效的 **右键高清原图（`/0`）资源嗅探器**。

---

## 核心特性（v1.2.0）

- **仿秀米富文本复制**：基于 `ClipboardItem`（`text/html` MIME）+ 隐藏 DOM 选区兜底，所有样式自动内联；复制后可在微信公众号图文编辑器**任意光标位置**直接 `Ctrl+V / Cmd+V`。
- **公众号专用右键高清原图嗅探器**：严格限定仅在 `https://mp.weixin.qq.com/*` 生效，右键即可从 `img[src]`、`data-src`、`svg image` 与 `background-image` 中提取真实资源 URL，自动清理 `&quot;` 转义，并将微信缩略图 `/300`、`/640` 自动升级为 `/0` 无损原图，同时自动归档至「本地图库」。
- **导入 HTML / SVG 智能可视化编辑**：导入外部或 LLM 生成的 `.html` / `.svg` / `.md` 片段后，右侧面板自动解析所有图片/背景图槽位与文本节点（支持 `data-wx-editable="text"` 标记），无需手改源码即可直接改字、换图。
- **横向滑动长图 / 滚动图组件**：内置纯内联 CSS、零 JS 的微信兼容横向滑动画廊组件（带 `data-ignore-width` 与 `-webkit-overflow-scrolling: touch`），可视化增删排序多张图片、自定义卡片宽度/圆角/间距与滑动提示语。
- **微信规范自检 & 一键自动修复**：实时检测 `<script>`、`<style>`、`Base64` 底图、复合 `background-image: linear-gradient(), url()`、`&quot;` 实体、`/300` 或 `/640` 发糊缩略图、非微信外链及 `#1.8 pre` 代码块溢出，支持一键自动修复。
- **内置 LLM 微信内嵌代码提示词生成器**：勾选画幅比例、动效类型、风格文案与微信硬性约束，一键生成可直接发给 Gemini / ChatGPT / Claude / DeepSeek 的高质量提示词。
- **本地索引图库**：基于 `chrome.storage.local` + `localStorage` 缓存已上传的 `mmbiz.qpic.cn` 高清原图链接，支持标签检索与一键填入当前选中区块。

---

## 运行环境与安装

### 环境要求

| 项目 | 要求 |
| :--- | :--- |
| 浏览器 | Chrome `109+` / Microsoft Edge `109+` / Brave / Arc 等 Chromium 内核浏览器 |
| 扩展规范 | Manifest V3（纯原生 HTML/CSS/JS，**零构建依赖、无需 Node/npm**） |
| 网络要求 | 核心排版、导入、导出、提示词生成均**完全离线本地运行**；仅嗅探与预览微信图床需要访问 `mp.weixin.qq.com` |
| 隐私与安全 | 不含任何统计埋点与后端服务器，所有工程与图库数据仅保存在本地浏览器 |

### 安装步骤（30 秒完成）

1. 下载并解压本项目压缩包 `wx-visual-studio-v1.2.0.zip`，得到 `wx-visual-studio/` 文件夹（内含 `manifest.json`）。
2. 打开浏览器扩展管理页：
   - Chrome：地址栏输入 `chrome://extensions/`
   - Edge：地址栏输入 `edge://extensions/`
3. 开启右上角 **「开发者模式（Developer mode）」**。
4. 点击 **「加载已解压的扩展程序（Load unpacked）」**，选择解压后的 `wx-visual-studio` 文件夹。
5. 建议在浏览器扩展栏将「公众号自由排版工坊」固定（Pin），点击图标即可打开独立全屏工作台。

> **升级更新方式**：用新版文件覆盖 `wx-visual-studio/` 目录后，在扩展管理页点击该插件的 **刷新（↻）** 按钮，并刷新已打开的微信公众号后台标签页即可生效。

---

## 详细使用指南

### 工作台界面

![公众号自由排版工坊工作台](./assets/studio-workbench.png)

工作台采用三栏布局：左侧为组件库，中间为手机/PC 预览画布，右侧为区块属性、图片槽位、画幅与微信规范设置。

### 1. 标准排版与任意位置粘贴流程
1. 点击浏览器工具栏插件图标 → 进入 **公众号自由排版工坊**。
2. 在左侧组件库点击添加：章节标题、正文段落、引用金句、单图卡片、**横向滑动长图**、自定义 SVG/HTML、合规代码块、分隔线；或点击顶部 **「导入 SVG/HTML/MD」** 导入外部文件。
3. 在中间画布点击任意区块，可进行 **上移 / 下移 / 复制 / 删除**，并可切换 **手机 390px / PC 677px** 宽度预览。
4. 在右侧面板调整属性，确认底部 **「微信规范自检」** 无红色报错（如有可点 **「一键自动修复」**）。
5. 点击右上角 **「一键复制整篇」**（或「复制当前区块」），切回微信公众号图文编辑页，将光标点击到正文**任意位置**，直接按 `Ctrl+V`（macOS 为 `Cmd+V`）。

### 2. 公众号高清原图嗅探器（解决发糊与底图丢失）
![微信公众号素材库右键菜单](./assets/wechat-image-library.png)

1. 在微信公众号后台（素材库或文章编辑器内）上传你的海报底图/配图。
2. 将鼠标移到该图片（或背景图卡片）上，**右键点击**：
   - **「嗅探并复制高清原图 URL (/0)」**：自动提取真实 URL，去掉 `&quot;`，将 `/300` 或 `/640` 升级为 `/0` 原图，复制到剪贴板并**自动存入工坊「本地图库」**。
   - **「打开元素资源嗅探面板」**：当元素嵌套多层（如封面图、背景图叠加）时，弹出浮层列出邻近所有资源，支持预览缩略图、一键复制 `/0` URL 或复制微信兼容 `background-image` CSS。
3. 切回排版工坊，打开顶部 **「本地图库」**，点击 **「填入当前区块」** 即可完成换图。

![高清资源嗅探面板](./assets/wechat-resource-panel.png)

### 3. 导入外部 HTML 后如何快速改字换图
- 点击顶部 **「导入 SVG/HTML/MD」** 导入文件后，选中该区块，右侧会自动出现：
  - **「智能识别：图片 / 底图槽位」**：自动提取 `<img>`、SVG `<image>` 和 `style="background-image:url(...)"`，直接粘贴新链接即可替换。
  - **「智能识别：可编辑文案」**：自动提取文本叶节点及带 `data-wx-editable="text"` 的节点，直接修改文字实时生效。
  - 底部保留完整的 **SVG / HTML 源码框** 供精细微调。

### 4. 使用 LLM 提示词生成器创作动态海报
1. 点击顶部 **「LLM 提示词生成」**。
2. 填写主题、画幅比例（如 `9:16`）、动效类型（纯 SMIL / 点击交互 / 横向滑动）、视觉风格与文案，保持微信硬性约束勾选。
3. 复制生成的提示词发给任意大模型（Gemini / GPT / Claude / DeepSeek），将模型输出的 HTML 保存或直接贴入工坊的「自定义 SVG / HTML」区块即可。

---

## 权限说明

| 权限 | 用途 |
| :--- | :--- |
| `storage` | 本地保存排版画布草稿与本地索引图库（不上传云端） |
| `clipboardWrite` | 实现仿秀米 `text/html` 富文本一键复制 |
| `contextMenus` | 仅在 `https://mp.weixin.qq.com/*` 注册右键嗅探菜单 |
| `activeTab` / `scripting` | 右键触发时向当前公众号标签页通信或补注入嗅探脚本 |
| `host_permissions: https://mp.weixin.qq.com/*` | 严格限定嗅探器作用域，不读取其他任何网站 |

---

## 常见问题排查（FAQ）

1. **导入微信公众号后底图不显示？**
   - 原因 A：HTML 中使用了 `data:image/...;base64,...` 内嵌图片（微信后台会直接过滤）。请先把图片上传到微信素材库，再用右键嗅探器获取 `/0` 链接替换。
   - 原因 B：样式中写了复合 `background-image: linear-gradient(...), url(...)`。微信编辑器会破坏复合背景图，请把渐变遮罩放到 SVG 内部的 `<defs><linearGradient>` + `<rect>` 中。
2. **图片在插件和微信公众号里都很糊？**
   - 从素材库列表中右键或检查元素拿到的链接往往带有 `/300?wx_fmt=...` 或 `/640?...` 缩略图后缀。请使用本插件的 **右键嗅探器** 或右侧 **「一键自动修复」**，将其转为 `/0` 原图。
3. **粘贴到公众号后动画不动或样式丢失？**
   - 微信不支持 `<script>`、`<style>` 和 CSS `@keyframes`。请使用纯内联 `style` 与纯 SVG SMIL 动画（`<animate>` / `<animateTransform>`），或直接通过本插件的 **LLM 提示词生成器** 约束模型输出。

---

## LLM 模块与后续升级路径（Roadmap）

> 完整架构设计与数据结构详见 [`docs/ROADMAP.md`](./docs/ROADMAP.md)。

当前 **v1.2.0** 已落地 5 个方向的基础能力，接下来的开源迭代将围绕以下五大模块持续演进：

### 路线一：本地图库与索引式组件素材库（Local Indexed Asset & Component Library）
- **现状（v1.2）**：已实现基于 `chrome.storage.local` 的微信 `/0` 原图 URL 缓存、标签检索与嗅探器自动入库。
- **下一步（v1.3–v1.4）**：
  - 引入 **IndexedDB + `manifest.json` 倒排索引**：支持本地文件夹挂载（File System Access API）与离线缩略图缓存。
  - **本地文件哈希 ↔ 微信 `mmbiz.qpic.cn` 映射表**：同一张本地图片上传过一次后自动记住对应微信 URL，避免重复上传。
  - **索引式组件模板库**：将常用排版模块（标题样式、数据卡片、产品参数表、节气海报骨架）抽象为独立 JSON/HTML 片段 + 标签索引，支持导入/导出社区模板包。

### 路线二：HTML 素材微信格式合规检查与自动优化引擎（WeChat Compliance Linter & AST Optimizer）
- **现状（v1.2）**：已支持检测 `<script>`、`<style>`、`Base64`、复合 `background-image`、`&quot;`、`/300|/640`、`#1.8 pre`，并提供基础一键修复。
- **下一步（v1.3–v1.5）**：
  - **内置 CSS 内联化引擎（类 `juice`）**：自动把导入 HTML 中的 `<style>` 规则按选择器计算权重并内联到每个元素的 `style=""` 中，彻底告别粘贴丢样式。
  - **复合背景图自动拆解**：自动识别 `background-image: linear-gradient(...), url(...)`，将渐变层转换为 SVG `<defs><linearGradient>` 遮罩层。
  - **SVG ID 命名空间隔离**：导入多张 SVG 时自动为 `id` 与 `url(#id)` 加上区块哈希前缀，避免多图混排时渐变/裁切互相串扰。
  - **微信 `#1.8` 及官方插件规范全量校验**：自动检测 `img` `opacity:0` 覆盖陷阱、缺失 `touchstart+click` 双事件、行高小于字号重叠等问题。

### 路线三：导入 HTML 的高可编辑性改造方案（3-Layer Editable HTML Architecture）
针对“外部/LLM 导入的 HTML 可编辑性几乎为 0”的痛点，规划三层渐进式编辑架构：
- **L1 · 智能槽位提取（v1.2 已上线）**：通过 `DOMParser` 自动扫描导入代码中的图片、背景图与文本叶节点，在右侧生成表单控件实时修改。
- **L2 · 画布直点编辑与协议化槽位（v1.3）**：
  - 支持在中间手机画布上**双击文字直接 `contenteditable` 编辑**、点击图片直接弹出图库替换框。
  - 推行轻量开源协议 **`data-wx-editable="text|image|color|link"`** 与 `data-wx-label="主标题"`，配合本插件的 LLM 提示词生成器，让所有新生成的 HTML 天生具备完整的可视化编辑表单。
- **L3 · 主题色板抽取与轻量 DOM 树大纲（v1.4）**：
  - 自动扫描导入 HTML 中的所有十六进制/RGB 颜色并归类，提供**一键全局换色**（如把圣诞红一键换成品牌蓝）。
  - 提供左侧/右侧轻量图层树（隐藏/显示、复制、删除任意子元素），无需阅读源码即可裁剪复杂模板。

### 路线四：LLM 微信内嵌代码提示词生成器与 AI 副驾驶（LLM Prompt Engine & BYOK Copilot）
- **现状（v1.2）**：已内置可视化提示词生成器弹窗，自动补全所有微信硬性约束与 `data-wx-editable` 标记。
- **下一步（v1.4–v2.0）**：
  - **场景模板预设库**：内置节日海报、医疗/科技科普长图、活动倒计时、产品发布对比卡、点击翻页卡等 Prompt 预设。
  - **BYOK（Bring Your Own Key）直连模式**：允许用户自行填入 OpenAI / Gemini / DeepSeek / 本地 Ollama 接口，在工坊内一键生成 HTML → 自动过一遍合规优化引擎 → 直接插入画布并绑定 L2 可编辑槽位。
  - **局部对话微调**：选中画布中的某个 HTML 区块，输入“把标题字号放大一点、整体色调改为暖金”，由 LLM 仅做 Diff 级局部改写，不破坏已有图片链接。

### 路线五：SVG 滚动图与零 JS 交互组件家族（SVG Scroll & Interactive Components）
- **现状（v1.2）**：已新增「横向滑动长图 / 滚动图」组件，支持多图增删排序、单卡宽度（露边提示）、圆角、间距与滑动引导语。
- **下一步（v1.3–v1.5）**：
  - **SVG 滑动长图增强模式**：支持纯 `<svg>` 视口裁切模式（防止微信端图片误触放大弹窗）、自定义纵横比（`9:16` / `4:3` / `1:1`）及底部页码指示条。
  - **更多零 JS 微信交互组件**：
    - **点击展开 / 抽屉式卡片**（纯 SVG `<animate>` `begin="click+touchstart"`）
    - **左右对比滑块 / 点击切换前后图**（适合产品对比、前后效果展示）
    - **竖向无缝长图拼接组件**（自动消除 `line-height` 导致的 1px 白缝）

---

## 目录结构

```text
wx-visual-studio/
├── manifest.json          # Chrome/Edge Manifest V3 配置（v1.2.0）
├── background.js          # 公众号右键菜单注册与动态脚本注入
├── content_sniffer.js     # mp.weixin.qq.com 专用高清原图 (/0) 嗅探器
├── popup.html / popup.js  # 扩展图标弹窗入口
├── studio.html            # 三栏排版工作台 + 本地图库 + LLM 提示词弹窗
├── studio.css             # 工作台与弹窗样式
├── studio.js              # 核心渲染、智能槽位编辑、合规修复、图库与提示词引擎
├── docs/
│   └── ROADMAP.md         # 五大升级路径详细架构设计文档
├── assets/
│   ├── studio-workbench.png
│   ├── wechat-image-library.png
│   └── wechat-resource-panel.png
├── README.md              # 项目说明与使用手册
├── README_EN.md           # English project documentation
├── CHANGELOG.md           # 版本更新记录
├── CONTRIBUTING.md        # 开源贡献指南
└── LICENSE                # MIT 开源协议
```

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源，欢迎 Fork、提 Issue 或提交 PR 共同完善零 VIP 的公众号排版生态。
