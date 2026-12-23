# WeChat Visual Studio · 技术架构与升级路径（ROADMAP）

本文档面向项目维护者与开源贡献者，详细拆解接下来的五大核心技术演进方向、数据结构设计与落地里程碑。

---

## 1. 本地图库与索引式组件素材库

### 痛点
公众号排版频繁复用品牌 Logo、封面底图、产品图与固定版式，但微信素材库检索弱、且本地图片每次上传都会生成新的 `mmbiz.qpic.cn` 链接。

### 架构设计
1. **双层存储**：
   - 元数据与倒排索引存入 `IndexedDB`（支持数千条素材毫秒级检索，突破 `localStorage` 5MB 限制）。
   - 缩略图采用压缩 WebP Blob 缓存于 `IndexedDB`，离线也能预览。
2. **标准索引清单（`library.index.json`）**：
   ```json
   {
     "version": "1.0",
     "assets": [
       {
         "id": "ast_001",
         "name": "圣诞红盒主视觉",
         "sha256": "e3b0c442...",
         "wxUrl": "https://mmbiz.qpic.cn/.../0?wx_fmt=png",
         "width": 750,
         "height": 1334,
         "tags": ["圣诞", "竖版海报", "底图"],
         "usedIn": ["proj_2026_xmas"]
       }
     ],
     "components": [
       {
         "id": "cmp_card_01",
         "name": "双栏产品参数卡",
         "category": "医疗科普",
         "schemaVersion": "wx-slot-v1",
         "html": "<section ...>...</section>"
       }
     ]
   }
   ```
3. **去重映射**：本地拖入图片时计算 `SHA-256`，若索引中已存在对应 `wxUrl`，直接复用，无需再次上传微信后台。

---

## 2. HTML 素材微信格式合规检查与自动优化引擎

### 痛点
外部编辑器、设计师或 LLM 生成的 HTML 往往带有 `<style>`、CSS 变量、Base64 图片、复合 `background-image` 或冲突的 SVG `id`，粘贴到微信公众号后极易错位或丢失底图。

### 优化管线（Pipeline）
```text
Raw HTML
  ├─▶ [Pass 1] 安全清洗：移除 <script> / on* 事件 / iframe / 外部 <link>
  ├─▶ [Pass 2] CSS 内联化：解析 <style> 与 CSS 变量 (--var)，按选择器权重合并进 style=""
  ├─▶ [Pass 3] 微信图片规范化：
  │      ├─ 清理 url(&quot;...&quot;) 转义实体
  │      ├─ mmbiz.qpic.cn 路径 /300、/640 -> /0 高清原图
  │      └─ 标记 data:image/*;base64 并弹出「一键导出图片文件 → 上传替换」向导
  ├─▶ [Pass 4] 复合背景图拆解：
  │      └─ background-image: linear-gradient(...), url(...)
  │         自动拆分为纯 url() 背景 + SVG <defs><linearGradient> 遮罩层
  ├─▶ [Pass 5] SVG 隔离与双端事件：
  │      ├─ 为所有 id="x" 和 url(#x) 追加区块短哈希前缀，避免多图串扰
  │      └─ 检查 <animate begin="touchstart"> 自动补全为 begin="click+touchstart"
  └─▶ [Pass 6] 微信 #1.8 pre 与排版规则：
         └─ 为 <pre> 注入 data-ignore-width 与 overflow-x:auto;-webkit-overflow-scrolling:touch
```

---

## 3. 导入 HTML 的高可编辑性改造方案

### 痛点
导入一段复杂 HTML/SVG 后，用户只能面对数百行源码，改一个错别字或换一张底图成本极高。

### 三层渐进式可编辑协议

| 层级 | 名称 | 实现机制 | 适用范围 |
| :--- | :--- | :--- | :--- |
| **L1** | 自动槽位扫描（v1.2 已实现） | `DOMParser` 遍历 `<img>`、`<image>`、`background-image` 及文本叶节点，自动映射为右侧输入框 | 任意外部 HTML/SVG |
| **L2** | `data-wx-editable` 协议 + 画布直点编辑（v1.3） | 约定轻量属性 `data-wx-editable="text\|image\|color\|link"` 与 `data-wx-label`，画布支持双击 `contenteditable` 改字、点击图片呼出本地图库 | 本工坊组件 + LLM 提示词生成的代码 |
| **L3** | 主题色板抽取 + 轻量图层树（v1.4） | 聚合 HTML 内所有色值生成全局配色板（一键换肤）；提供 DOM 节点树支持隐藏/删除/复制子节点 | 复杂长图文与多模块海报 |

#### `data-wx-editable` 轻量协议示例
```html
<section data-wx-component="hero-card" style="margin:0 auto;max-width:677px;">
  <h2 data-wx-editable="text" data-wx-label="主标题" style="font-size:22px;color:#1c2430;">冬至快乐</h2>
  <img data-wx-editable="image" data-wx-label="主视觉图" src="REPLACE_WITH_WX_IMAGE_URL" style="width:100%;display:block;" />
</section>
```
> 注：最终执行「一键复制整篇」写入剪贴板时，工坊会自动剥离 `data-wx-*` 内部属性，保持粘贴到微信的代码绝对干净。

---

## 4. LLM 微信内嵌代码提示词生成器与 AI 副驾驶

### 演进阶段
1. **阶段 A · 结构化提示词生成器（v1.2 已实现）**
   - 表单化收集主题、画幅、动效、风格、文案与底图槽位数。
   - 自动注入微信硬性约束（纯内联、无 `<script>`/`<style>`、无 Base64、无复合 `background-image`、`begin="click+touchstart"`、`#1.8 pre`）以及 `data-wx-editable` 协议。
2. **阶段 B · 场景化 Prompt 模板库（v1.3）**
   - 预置节日动态海报、科普信息图、数据对比卡、点击展开互动卡、产品发布长图等精选模板，一键切换。
3. **阶段 C · BYOK 直连与局部 Diff 修改（v1.5–v2.0）**
   - 支持用户本地配置任意兼容 OpenAI / Gemini / Ollama 的 API Endpoint（Key 仅存本地 `chrome.storage.local`）。
   - 生成代码后自动通过第 2 节的「微信合规优化引擎」清洗并插入画布。
   - 支持选中单个区块进行自然语言微调（仅修改目标属性或文案，保护已有 `mmbiz.qpic.cn` 链接不被覆盖）。

---

## 5. SVG 滚动图与零 JS 交互组件家族

### 微信端横向滚动图的两种实现模式
1. **容器滚动模式（v1.2 已实现）**：
   - 使用 `<section data-ignore-width style="overflow-x:auto;-webkit-overflow-scrolling:touch;white-space:nowrap;font-size:0;">` 包裹 `display:inline-block; width:84%;` 卡片。
   - 优点：结构极简、兼容图文混排与图注、支持“右侧露边”自然引导用户滑动。
2. **SVG 视口防点击放大模式（v1.3 规划）**：
   - 将图片作为 `<svg viewBox="0 0 W H" style="background-image:url('...');background-size:cover;">` 嵌入滚动容器，避免微信读者左右滑动时误触弹出全屏图片查看器。

### 后续零 JS 交互组件规划
- **点击切换/展开组件**：基于纯 SVG `<animate>` + `begin="click+touchstart"`，实现“点击揭晓答案 / 展开全文 / 翻转卡片”。
- **前后对比切换图**：点击在两张同尺寸图片之间平滑渐变切换（适合产品前后效果、医疗影像标注前后对比等场景）。
- **零白缝长图拼接器**：自动将多张切片图包裹在 `line-height:0;font-size:0;margin:0;padding:0;` 容器中，消除微信 iOS/Android 端常见的 1px 缝隙。
