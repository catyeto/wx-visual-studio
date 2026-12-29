(() => {
  const STORAGE_KEY = 'wx_visual_studio_blocks_v1';
  const ASSET_STORAGE_KEY = 'wx_studio_assets_v1';

  const DEFAULT_BLOCKS = () => [
    {
      id: uid(),
      type: 'title',
      text: '冬至 · 岁寒隆冬至',
      color: '#1c2430',
      accent: '#b23128',
      align: 'left',
      marginTop: 6,
      marginBottom: 14
    },
    {
      id: uid(),
      type: 'svg',
      label: '节气 SVG 动态卡片',
      html: `<section style="margin:0 auto;max-width:677px;overflow:hidden;line-height:0;font-size:0;border-radius:8px;">
  <svg viewBox="0 0 750 420" width="100%" style="display:block;width:100%;height:auto;background:linear-gradient(160deg,#e6ecf1 0%,#c5d0db 55%,#7c8c9e 100%);" xmlns="http://www.w3.org/2000/svg">
    <rect x="24" y="24" width="702" height="372" fill="none" stroke="#1d252e" opacity="0.16" stroke-width="1.5"/>
    <text data-wx-editable="text" x="375" y="128" text-anchor="middle" fill="#1d252e" opacity="0.16" font-family="Georgia,serif" font-style="italic" font-size="56" letter-spacing="4">24 Solar Terms</text>
    <text data-wx-editable="text" x="358" y="220" text-anchor="middle" fill="#171e26" font-family="STKaiti,KaiTi,serif" font-size="112" letter-spacing="14">冬至</text>
    <g transform="translate(510,126)">
      <rect x="0" y="0" width="44" height="114" rx="4" fill="#b23128" opacity="0.92"/>
      <text x="22" y="24" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">二</text>
      <text x="22" y="45" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">十</text>
      <text x="22" y="66" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">四</text>
      <text x="22" y="87" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">节</text>
      <text x="22" y="106" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">气</text>
    </g>
    <text data-wx-editable="text" x="375" y="286" text-anchor="middle" fill="#1d252e" opacity="0.78" font-family="Georgia,serif" font-size="22" letter-spacing="8">WINTER SOLSTICE</text>
    <text data-wx-editable="text" x="375" y="346" text-anchor="middle" fill="#fafcff" opacity="0.95" font-family="STSong,SimSun,serif" font-size="24" letter-spacing="8">岁寒隆冬至 煮饺话团圆</text>
    <g fill="#ffffff">
      <circle cx="140" cy="-16" r="4" opacity="0.75">
        <animate attributeName="cy" values="-16;440" dur="8s" repeatCount="indefinite"/>
        <animate attributeName="cx" values="140;165;130;140" dur="8s" repeatCount="indefinite"/>
      </circle>
      <circle cx="420" cy="-30" r="3.5" opacity="0.7">
        <animate attributeName="cy" values="-30;440" dur="10s" repeatCount="indefinite"/>
        <animate attributeName="cx" values="420;395;435;420" dur="10s" repeatCount="indefinite"/>
      </circle>
      <circle cx="620" cy="-22" r="5" opacity="0.8">
        <animate attributeName="cy" values="-22;440" dur="7.5s" repeatCount="indefinite"/>
        <animate attributeName="cx" values="620;645;605;620" dur="7.5s" repeatCount="indefinite"/>
      </circle>
    </g>
  </svg>
</section>`,
      marginTop: 8,
      marginBottom: 16
    },
    {
      id: uid(),
      type: 'paragraph',
      text: '你可以在左侧自由新增文字、图片、横向滑动长图、代码块或导入外部生成的 SVG / HTML，右侧支持直接可视化改字/换图；再点右上角「一键复制整篇」，回到公众号任意光标处按 Ctrl+V 即可。',
      color: '#3a424d',
      fontSize: 15,
      lineHeight: 1.85,
      align: 'justify',
      marginTop: 4,
      marginBottom: 14
    },
    {
      id: uid(),
      type: 'quote',
      text: '所有样式均为微信兼容内联 CSS；SVG 使用纯 SMIL 动画，不含 script / style，粘贴即可保留排版。',
      color: '#4c5765',
      accent: '#b23128',
      marginTop: 6,
      marginBottom: 16
    }
  ];

  let blocks = loadState();
  let selectedId = blocks.length ? blocks[0].id : null;
  let localAssets = loadAssetsSync();

  const canvasList = document.getElementById('canvasList');
  const canvasStats = document.getElementById('canvasStats');
  const inspector = document.getElementById('inspector');
  const auditBox = document.getElementById('auditBox');
  const copySandbox = document.getElementById('copySandbox');
  const toastEl = document.getElementById('toast');
  const phoneStage = document.getElementById('phoneStage');
  const highlightBox = document.getElementById('canvasHighlightBox');
  const highlightTag = document.getElementById('canvasHighlightTag');
  const resizeHandle = document.getElementById('canvasResizeHandle');
  let activeHighlight = null;
  let isDraggingHighlight = false;
  const expandedLayerGroups = new Set();
  let canvasZoom = 1;
  const btnZoomIn = document.getElementById('btnZoomIn');
  const btnZoomOut = document.getElementById('btnZoomOut');
  const btnZoomReset = document.getElementById('btnZoomReset');
  const canvasZoomVal = document.getElementById('canvasZoomVal');
  const btnPickElement = document.getElementById('btnPickElement');
  let pickMode = false;
  const btnUndo = document.getElementById('btnUndo');
  const btnRedo = document.getElementById('btnRedo');
  const btnToggleLayers = document.getElementById('btnToggleLayers');
  const layerFloatPanel = document.getElementById('layerFloatPanel');
  const layerFloatHeader = document.getElementById('layerFloatHeader');
  const layerFloatBody = document.getElementById('layerFloatBody');
  const btnCloseLayers = document.getElementById('btnCloseLayers');

  // 撤销 / 前进历史栈（最多 50 步）
  const historyStack = [];
  let historyIndex = -1;
  let isApplyingHistory = false;
  let historyDebounceTimer = null;

  function updateUndoRedoButtons() {
    if (btnUndo) btnUndo.disabled = historyIndex <= 0;
    if (btnRedo) btnRedo.disabled = historyIndex >= historyStack.length - 1;
  }

  function snapshotNow() {
    if (isApplyingHistory) return;
    const snap = JSON.stringify({ blocks, selectedId });
    if (historyIndex >= 0 && historyStack[historyIndex] === snap) {
      updateUndoRedoButtons();
      return;
    }
    historyStack.splice(historyIndex + 1);
    historyStack.push(snap);
    if (historyStack.length > 50) historyStack.shift();
    historyIndex = historyStack.length - 1;
    updateUndoRedoButtons();
  }

  function scheduleSnapshot() {
    if (isApplyingHistory) return;
    clearTimeout(historyDebounceTimer);
    historyDebounceTimer = setTimeout(snapshotNow, 320);
  }

  function applyHistoryAt(idx) {
    if (idx < 0 || idx >= historyStack.length) return;
    isApplyingHistory = true;
    try {
      const parsed = JSON.parse(historyStack[idx]);
      blocks = Array.isArray(parsed.blocks) ? parsed.blocks : [];
      selectedId = parsed.selectedId || (blocks[0] ? blocks[0].id : null);
      historyIndex = idx;
      saveState();
      renderCanvas();
      renderInspector();
      renderLayerPanel();
      runComplianceAudit();
      updateUndoRedoButtons();
    } finally {
      isApplyingHistory = false;
    }
  }

  function undo() {
    if (historyIndex <= 0) {
      showToast('已到最早一步，无法继续撤销');
      return;
    }
    applyHistoryAt(historyIndex - 1);
    showToast('已撤销上一步操作');
  }

  function redo() {
    if (historyIndex >= historyStack.length - 1) {
      showToast('已是最新状态');
      return;
    }
    applyHistoryAt(historyIndex + 1);
    showToast('已前进恢复操作');
  }

  function uid() {
    return 'b_' + Math.random().toString(36).slice(2, 9);
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cleanWxUrl(raw) {
    if (!raw) return '';
    let url = String(raw)
      .trim()
      .replace(/&quot;/gi, '')
      .replace(/^['"]|['"]$/g, '')
      .replace(/&amp;/gi, '&');
    if (url.includes('mmbiz.qpic.cn') || url.includes('mmbiz.qlogo.cn')) {
      url = url.replace(/\/(300|640|0)(\?|$)/, '/0$2');
      url = url.replace(/([?&])from=appmsg(&|$)/gi, (_, p1, p2) => (p1 === '?' && p2 === '&' ? '?' : p2 === '&' ? '&' : '')).replace(/[?&]$/, '');
    }
    return url;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(blocks));
    } catch (_) {}
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      try {
        chrome.storage.local.set({ wx_studio_blocks: blocks });
      } catch (_) {}
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return DEFAULT_BLOCKS();
  }

  function loadAssetsSync() {
    try {
      const raw = localStorage.getItem(ASSET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function syncAssetsFromChromeStorage(callback) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      try {
        chrome.storage.local.get([ASSET_STORAGE_KEY], (res) => {
          const remote = Array.isArray(res && res[ASSET_STORAGE_KEY]) ? res[ASSET_STORAGE_KEY] : [];
          const byUrl = new Map();
          [...remote, ...localAssets].forEach((item) => {
            if (item && item.url && !byUrl.has(item.url)) {
              byUrl.set(item.url, item);
            }
          });
          localAssets = Array.from(byUrl.values()).slice(0, 200);
          saveAssets();
          if (callback) callback();
        });
        return;
      } catch (_) {}
    }
    if (callback) callback();
  }

  function saveAssets() {
    try {
      localStorage.setItem(ASSET_STORAGE_KEY, JSON.stringify(localAssets));
    } catch (_) {}
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      try {
        chrome.storage.local.set({ [ASSET_STORAGE_KEY]: localAssets });
      } catch (_) {}
    }
  }

  function createBlock(type) {
    const id = uid();
    switch (type) {
      case 'title':
        return { id, type, text: '小节标题', color: '#1c2430', accent: '#b23128', align: 'left', marginTop: 12, marginBottom: 10 };
      case 'paragraph':
        return { id, type, text: '在这里输入正文内容。建议每段控制在 3–4 行，阅读体验更轻松。', color: '#3a424d', fontSize: 15, lineHeight: 1.85, align: 'justify', marginTop: 4, marginBottom: 12 };
      case 'quote':
        return { id, type, text: '这里放一句核心观点、导读或诗句引用。', color: '#4c5765', accent: '#b23128', marginTop: 8, marginBottom: 14 };
      case 'image':
        return { id, type, url: 'REPLACE_WITH_WX_IMAGE_URL', caption: '图片说明文字（可选）', marginTop: 8, marginBottom: 14 };
      case 'scroll_gallery':
        return {
          id,
          type,
          cardWidth: 84,
          gap: 10,
          radius: 8,
          hint: '← 左右滑动查看全部 →',
          slides: [
            { url: 'REPLACE_WITH_WX_IMAGE_URL', caption: '图 1 · 说明文字' },
            { url: 'REPLACE_WITH_WX_IMAGE_URL', caption: '图 2 · 说明文字' },
            { url: 'REPLACE_WITH_WX_IMAGE_URL', caption: '图 3 · 说明文字' }
          ],
          marginTop: 8,
          marginBottom: 16
        };
      case 'svg':
        return {
          id,
          type,
          label: '自定义 SVG / HTML',
          html: '<section style="margin:0 auto;max-width:677px;overflow:hidden;line-height:0;font-size:0;">\n  <!-- 在右侧粘贴你的 <svg> 或 HTML 片段，支持智能改字换图 -->\n</section>',
          marginTop: 8,
          marginBottom: 14
        };
      case 'code':
        return {
          id,
          type,
          code: '<section style="max-width:677px;">\n  <!-- 微信 #1.8 pre 规范示例 -->\n</section>',
          marginTop: 8,
          marginBottom: 14
        };
      case 'divider':
        return { id, type, color: '#cbd5e1', marginTop: 14, marginBottom: 14 };
      default:
        return createBlock('paragraph');
    }
  }

  function sanitizeSvgHtml(raw) {
    let out = String(raw || '').trim();
    out = out.replace(/<script[\s\S]*?<\/script>/gi, '');
    if (/^\s*<svg[\s>]/i.test(out)) {
      out = `<section style="margin:0 auto;max-width:677px;overflow:hidden;line-height:0;font-size:0;">${out}</section>`;
    }
    return out;
  }

  function renderBlockToWeChatHtml(b) {
    const mt = Number(b.marginTop) || 0;
    const mb = Number(b.marginBottom) || 0;
    const wrapStyle = `margin:${mt}px 0 ${mb}px;`;

    if (b.type === 'title') {
      const borderLeft = b.align === 'left' ? `border-left:4px solid ${b.accent || '#b23128'};padding-left:10px;` : '';
      return `<section style="${wrapStyle}text-align:${b.align || 'left'};"><p style="margin:0;${borderLeft}font-size:18px;font-weight:bold;line-height:1.45;color:${b.color || '#1c2430'};letter-spacing:0.5px;">${escHtml(b.text)}</p></section>`;
    }
    if (b.type === 'paragraph') {
      return `<section style="${wrapStyle}"><p style="margin:0;font-size:${Number(b.fontSize) || 15}px;line-height:${Number(b.lineHeight) || 1.85};color:${b.color || '#3a424d'};text-align:${b.align || 'justify'};letter-spacing:0.4px;">${escHtml(b.text).replace(/\n/g, '<br/>')}</p></section>`;
    }
    if (b.type === 'quote') {
      return `<section style="${wrapStyle}padding:12px 14px;background:#f7f8fa;border-left:3px solid ${b.accent || '#b23128'};border-radius:0 6px 6px 0;"><p style="margin:0;font-size:14px;line-height:1.75;color:${b.color || '#4c5765'};">${escHtml(b.text).replace(/\n/g, '<br/>')}</p></section>`;
    }
    if (b.type === 'image') {
      const isPlaceholder = !b.url || b.url === 'REPLACE_WITH_WX_IMAGE_URL';
      const imgTag = isPlaceholder
        ? `<section style="padding:28px 16px;text-align:center;background:#f1f5f9;border:1px dashed #cbd5e1;border-radius:6px;color:#64748b;font-size:12px;">请填入公众号素材库图片 URL（mmbiz.qpic.cn）</section>`
        : `<img src="${escHtml(cleanWxUrl(b.url))}" style="display:block;width:100%;height:auto;border-radius:6px;" />`;
      const cap = b.caption
        ? `<p style="margin:6px 0 0;text-align:center;font-size:12px;color:#8c96a4;line-height:1.5;">${escHtml(b.caption)}</p>`
        : '';
      return `<section style="${wrapStyle}">${imgTag}${cap}</section>`;
    }
    if (b.type === 'scroll_gallery') {
      const cardW = Math.min(100, Math.max(40, Number(b.cardWidth) || 84));
      const gap = Math.max(0, Number(b.gap) || 10);
      const radius = Math.max(0, Number(b.radius) || 8);
      const slides = Array.isArray(b.slides) && b.slides.length ? b.slides : [{ url: 'REPLACE_WITH_WX_IMAGE_URL', caption: '' }];
      const cardsHtml = slides.map((s, idx) => {
        const isLast = idx === slides.length - 1;
        const isPh = !s.url || s.url === 'REPLACE_WITH_WX_IMAGE_URL';
        const media = isPh
          ? `<section style="padding:48px 14px;text-align:center;background:#f1f5f9;border:1px dashed #cbd5e1;border-radius:${radius}px;color:#64748b;font-size:12px;line-height:1.5;">滑动图 ${idx + 1}<br/>请填入 /0 原图 URL</section>`
          : `<img src="${escHtml(cleanWxUrl(s.url))}" style="display:block;width:100%;height:auto;border-radius:${radius}px;" />`;
        const cap = s.caption
          ? `<p style="margin:6px 2px 0;font-size:12px;line-height:1.5;color:#64748b;text-align:center;white-space:normal;">${escHtml(s.caption)}</p>`
          : '';
        return `<section style="display:inline-block;vertical-align:top;width:${cardW}%;margin-right:${isLast ? 0 : gap}px;white-space:normal;box-sizing:border-box;">${media}${cap}</section>`;
      }).join('');
      const hintHtml = b.hint
        ? `<p style="margin:6px 0 0;text-align:center;font-size:11px;color:#94a3b8;letter-spacing:1px;line-height:1.4;">${escHtml(b.hint)}</p>`
        : '';
      return `<section style="${wrapStyle}"><section data-ignore-width style="max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;white-space:nowrap;font-size:0;padding:2px 0 4px;box-sizing:border-box;">${cardsHtml}</section>${hintHtml}</section>`;
    }
    if (b.type === 'svg') {
      return `<section style="${wrapStyle}">${sanitizeSvgHtml(b.html)}</section>`;
    }
    if (b.type === 'code') {
      return `<section style="${wrapStyle}"><pre data-ignore-width style="max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;white-space:pre;padding:12px 14px;background:#f5f7f9;border-radius:6px;font-size:12px;line-height:1.55;color:#1e293b;"><code>${escHtml(b.code)}</code></pre></section>`;
    }
    if (b.type === 'divider') {
      return `<section style="${wrapStyle}text-align:center;"><span style="display:inline-block;width:56px;height:1px;background:${b.color || '#cbd5e1'};vertical-align:middle;"></span></section>`;
    }
    return '';
  }

  function buildFullWeChatHtml() {
    return `<section style="margin:0 auto;max-width:677px;padding:0;box-sizing:border-box;">\n${blocks.map(renderBlockToWeChatHtml).join('\n')}\n</section>`;
  }

  function rgbaStrToHexAlpha(val) {
    const m = String(val || '').match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
    if (!m) return null;
    const toHex = (n) => Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, '0');
    const hex = '#' + toHex(m[1]) + toHex(m[2]) + toHex(m[3]);
    const alpha = m[4] !== undefined ? Number(m[4]) : 1;
    return { hex, alpha: Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 1 };
  }

  // 修复微信保存草稿导致 SVG 遮罩/样式/元素彻底消失的所有已知陷阱：
  // 1) 解析 <defs> 中的 linearGradient / radialGradient，把 fill/stroke="url(#id)" 降级为微信安全纯色 + opacity
  // 2) 移除 filter="url(#...)"、clip-path="url(#...)"、<defs> 以及所有 SVG 内部 id（微信保存草稿会删掉 defs/id 导致引用元素直接不渲染）
  // 3) <g opacity="0"> -> opacity="1"
  // 4) SVG 子元素 style="fill:rgba(...)" / fill="rgba(...)" / fill-opacity / stroke-opacity -> 纯十六进制 + 标准 opacity
  function fixSvgSaveDraftTraps(htmlStr) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_fix_root__">${htmlStr || ''}</div>`, 'text/html');
    const root = doc.getElementById('__wx_fix_root__');
    if (!root) return htmlStr;

    let changed = false;

    // A. 提取 <defs> 中所有渐变的代表色与克制透明度（防止径向光晕或全屏遮罩变实心盖住底图）
    const gradMap = new Map();
    root.querySelectorAll('svg defs lineargradient, svg defs radialgradient').forEach((g) => {
      const id = g.getAttribute('id');
      if (!id) return;
      const isRadial = g.tagName.toLowerCase() === 'radialgradient';
      const stops = Array.from(g.querySelectorAll('stop'));
      if (!stops.length) return;
      const mid = stops[Math.floor(stops.length / 2)];
      const color = mid.getAttribute('stop-color') || stops[0].getAttribute('stop-color') || '#0a1628';
      const ops = stops.map((s) => {
        const v = s.getAttribute('stop-opacity');
        return v !== null && !Number.isNaN(Number(v)) ? Number(v) : 1;
      });
      const firstOp = ops[0] ?? 1;
      const lastOp = ops[ops.length - 1] ?? 1;
      const isTailFade = !isRadial && firstOp <= 0.1 && lastOp >= 0.7;
      const coreColor = stops[0].getAttribute('stop-color') || color;
      const tipColor = stops[stops.length - 1].getAttribute('stop-color') || color;
      let avgOp = ops.reduce((a, b) => a + b, 0) / ops.length;
      if (isRadial) avgOp = Math.min(avgOp * 0.42, 0.22);
      gradMap.set(id, {
        color,
        coreColor,
        tipColor,
        opacity: Math.round(avgOp * 100) / 100,
        isRadial,
        isTailFade
      });
    });

    // B. 降级替换 url(#id) 填充/描边，剥离 filter / clip-path 与 id
    root.querySelectorAll('svg *').forEach((el) => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'defs') return;

      // 移除 filter="url(#...)" 与 clip-path="url(#...)"（id 被删后会导致整组元素隐藏）
      if (el.hasAttribute('filter')) {
        el.removeAttribute('filter');
        changed = true;
      }
      if (el.hasAttribute('clip-path')) {
        el.removeAttribute('clip-path');
        changed = true;
      }

      // 替换 fill="url(#id)" / stroke="url(#id)"
      ['fill', 'stroke'].forEach((attr) => {
        const v = el.getAttribute(attr);
        if (!v) return;
        const m = v.trim().match(/^url\(#([^)]+)\)$/i);
        if (m) {
          const info = gradMap.get(m[1]);
          el.setAttribute(attr, info ? info.color : '#0c1f3d');
          let capOp = info ? info.opacity : 0.35;
          // 全屏底图遮罩 <rect> 上限压到 0.36，避免纯色完全吞掉海报底图
          if (tag === 'rect' && attr === 'fill') {
            const w = parseFloat(el.getAttribute('width') || '0');
            const h = parseFloat(el.getAttribute('height') || '0');
            if (w >= 500 && h >= 500) capOp = Math.min(capOp, info && info.isRadial ? 0.16 : 0.36);
          }
          // 径向光晕/柔焦光斑 <circle>：用 2 层同心柔光外环替代单层硬边实心圆（零 defs 微信安全辉光）
          if (tag === 'circle' && attr === 'fill' && info && info.isRadial && el.parentNode) {
            const r = parseFloat(el.getAttribute('r') || '0');
            const cx = el.getAttribute('cx') || '0';
            const cy = el.getAttribute('cy') || '0';
            if (r >= 10 && !el.hasAttribute('data-wx-glow-split')) {
              el.setAttribute('data-wx-glow-split', '1');
              const isBigHalo = r >= 100;
              const outer1 = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
              outer1.setAttribute('cx', cx);
              outer1.setAttribute('cy', cy);
              outer1.setAttribute('r', String(Math.round(r * 1.15 * 10) / 10));
              outer1.setAttribute('fill', info.color);
              outer1.setAttribute('opacity', isBigHalo ? '0.05' : '0.09');
              const outer2 = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
              outer2.setAttribute('cx', cx);
              outer2.setAttribute('cy', cy);
              outer2.setAttribute('r', String(Math.round(r * 0.72 * 10) / 10));
              outer2.setAttribute('fill', info.coreColor || info.color);
              outer2.setAttribute('opacity', isBigHalo ? '0.09' : '0.18');
              el.parentNode.insertBefore(outer1, el);
              el.parentNode.insertBefore(outer2, el);
              el.setAttribute('r', String(Math.round(r * 0.36 * 10) / 10));
              el.setAttribute('fill', info.coreColor || '#ffffff');
              capOp = isBigHalo ? 0.14 : 0.28;
            }
          }
          // 流星/拖尾渐隐 <line>：保留末尾 35% 亮尾 + 加一段低透明虚尾，避免整条变成超长硬直线
          if (tag === 'line' && attr === 'stroke' && info && info.isTailFade && el.parentNode && !el.hasAttribute('data-wx-tail-fixed')) {
            const x1 = parseFloat(el.getAttribute('x1') || '0');
            const y1 = parseFloat(el.getAttribute('y1') || '0');
            const x2 = parseFloat(el.getAttribute('x2') || '0');
            const y2 = parseFloat(el.getAttribute('y2') || '0');
            el.setAttribute('data-wx-tail-fixed', '1');
            const midX = x1 + (x2 - x1) * 0.42;
            const midY = y1 + (y2 - y1) * 0.42;
            const tipX = x1 + (x2 - x1) * 0.72;
            const tipY = y1 + (y2 - y1) * 0.72;
            const ghost = doc.createElementNS('http://www.w3.org/2000/svg', 'line');
            ghost.setAttribute('x1', String(Math.round(midX * 10) / 10));
            ghost.setAttribute('y1', String(Math.round(midY * 10) / 10));
            ghost.setAttribute('x2', String(x2));
            ghost.setAttribute('y2', String(y2));
            ghost.setAttribute('stroke', info.color);
            ghost.setAttribute('stroke-width', el.getAttribute('stroke-width') || '1.8');
            ghost.setAttribute('stroke-linecap', 'round');
            ghost.setAttribute('opacity', '0.24');
            el.parentNode.insertBefore(ghost, el);
            el.setAttribute('x1', String(Math.round(tipX * 10) / 10));
            el.setAttribute('y1', String(Math.round(tipY * 10) / 10));
            el.setAttribute('stroke', info.tipColor || '#ffffff');
            capOp = 0.88;
          }
          if (capOp < 1) {
            const curOp = el.getAttribute('opacity');
            const finalOp = curOp !== null && !Number.isNaN(Number(curOp))
              ? Math.round(Number(curOp) * capOp * 100) / 100
              : capOp;
            el.setAttribute('opacity', String(finalOp));
            // 同步按比例缩放子节点里的 opacity 动画，防止动画把遮罩拉回 opacity=1 盖死底图
            el.querySelectorAll(':scope > animate[attributeName="opacity"], :scope > animate[attributename="opacity"]').forEach((an) => {
              const vals = an.getAttribute('values');
              if (vals) {
                const scaled = vals.split(';').map((x) => {
                  const n = parseFloat(x);
                  return Number.isFinite(n) ? String(Math.round(n * capOp * 100) / 100) : x;
                }).join(';');
                an.setAttribute('values', scaled);
              }
            });
          }
          changed = true;
        }
      });

      // 处理 <g opacity="0">
      if (tag === 'g' && el.getAttribute('opacity') === '0') {
        el.setAttribute('opacity', '1');
        changed = true;
      }

      // 处理 style 里的 fill/stroke/filter/clip-path
      const st = el.getAttribute('style') || '';
      if (/(?:fill|stroke|filter|clip-path)\s*:/i.test(st)) {
        const parts = st.split(';').map((s) => s.trim()).filter(Boolean);
        const kept = [];
        for (const p of parts) {
          const idx = p.indexOf(':');
          if (idx < 0) continue;
          const prop = p.slice(0, idx).trim().toLowerCase();
          const val = p.slice(idx + 1).trim();
          if (prop === 'filter' || prop === 'clip-path') {
            changed = true;
            continue;
          }
          if (prop === 'fill' || prop === 'stroke') {
            const parsed = rgbaStrToHexAlpha(val);
            if (parsed) {
              el.setAttribute(prop, parsed.hex);
              if (parsed.alpha < 1 && !el.hasAttribute('opacity')) {
                el.setAttribute('opacity', String(parsed.alpha));
              }
            } else {
              el.setAttribute(prop, val);
            }
            changed = true;
          } else {
            kept.push(p);
          }
        }
        if (kept.length) el.setAttribute('style', kept.join(';') + ';');
        else el.removeAttribute('style');
      }

      // 处理 fill="rgba(...)" / stroke="rgba(...)"
      ['fill', 'stroke'].forEach((attr) => {
        const v = el.getAttribute(attr);
        if (v && /^rgba?\(/i.test(v.trim())) {
          const parsed = rgbaStrToHexAlpha(v);
          if (parsed) {
            el.setAttribute(attr, parsed.hex);
            if (parsed.alpha < 1 && !el.hasAttribute('opacity')) {
              el.setAttribute('opacity', String(parsed.alpha));
            }
            changed = true;
          }
        }
      });

      // 处理 fill-opacity / stroke-opacity -> 标准 opacity
      const fOp = el.getAttribute('fill-opacity');
      if (fOp !== null) {
        if (!el.hasAttribute('opacity')) el.setAttribute('opacity', fOp);
        el.removeAttribute('fill-opacity');
        changed = true;
      }
      const sOp = el.getAttribute('stroke-opacity');
      if (sOp !== null) {
        if (!el.hasAttribute('opacity') && (!fOp || el.getAttribute('fill') === 'none')) {
          el.setAttribute('opacity', sOp);
        }
        el.removeAttribute('stroke-opacity');
        changed = true;
      }

      // 移除 SVG 内部 id
      if (el.hasAttribute('id')) {
        el.removeAttribute('id');
        changed = true;
      }
    });

    // C. 移除整个 <defs>（微信保存草稿必删）
    root.querySelectorAll('svg defs').forEach((d) => {
      d.remove();
      changed = true;
    });

    // D. 清理 <style> 标签（微信会直接剥离样式表与 @keyframes）
    root.querySelectorAll('style').forEach((stEl) => {
      stEl.remove();
      changed = true;
    });

    // E. 修复其他大模型常见的微信致命 CSS：background-clip:text + color:transparent、clamp()、animation、z-index
    root.querySelectorAll('*').forEach((el) => {
      let st = el.getAttribute('style') || '';
      if (!st) return;
      const origSt = st;

      // E1. 渐变文字 background-clip:text + color:transparent -> 微信会剥离 clip 导致文字变透明色块
      if (/background-clip\s*:\s*text/i.test(st)) {
        st = st.replace(/-webkit-background-clip\s*:\s*text\s*;?/gi, '');
        st = st.replace(/background-clip\s*:\s*text\s*;?/gi, '');
        st = st.replace(/background(?:-image)?\s*:\s*linear-gradient\([^;]*\)\s*;?/gi, '');
        if (/color\s*:\s*transparent/i.test(st)) {
          st = st.replace(/color\s*:\s*transparent/gi, 'color:#e5f5ff');
        } else if (!/(?:^|;)\s*color\s*:/i.test(st)) {
          st += ';color:#e5f5ff;';
        }
      }

      // E2. font-size: clamp(min, pref, max) -> 固定 px 中值
      st = st.replace(/font-size\s*:\s*clamp\(\s*([0-9.]+)px\s*,\s*[^,]+,\s*([0-9.]+)px\s*\)/gi, (_, a, b) => {
        const mid = Math.round((parseFloat(a) + parseFloat(b)) * 0.48);
        return `font-size:${mid}px`;
      });

      // E3. 清理微信不支持或易触发整条 style 丢弃的 CSS 属性（animation/z-index/flex/text-shadow/单引号字体名）
      st = st.replace(/(?:-webkit-)?animation\s*:[^;]+;?/gi, '');
      st = st.replace(/z-index\s*:[^;]+;?/gi, '');
      st = st.replace(/display\s*:\s*flex\s*;?/gi, 'display:block;');
      st = st.replace(/(?:align-items|justify-content|object-fit|object-position)\s*:[^;]+;?/gi, '');
      st = st.replace(/text-shadow\s*:[^;]+;?/gi, '');
      // 去除 style 内单引号（如 font-family:'Songti SC'），微信解析器遇到单引号容易丢弃整段内联样式
      if (st.includes("'")) {
        st = st.replace(/'/g, '');
      }
      // 规范化前导小数点透明度（opacity:.8 -> opacity:0.8），避免微信忽略透明度属性
      st = st.replace(/(opacity\s*:\s*)\.([0-9]+)/gi, '$10.$2');

      if (st !== origSt) {
        st = st.replace(/;;+/g, ';').trim();
        el.setAttribute('style', st);
        changed = true;
      }
    });

    // E4. 规范化所有 SVG/HTML 属性中的前导小数点透明度（.8 -> 0.8）
    root.querySelectorAll('[opacity], animate[values]').forEach((el) => {
      const op = el.getAttribute('opacity');
      if (op && /^\.[0-9]+$/.test(op.trim())) {
        el.setAttribute('opacity', '0' + op.trim());
        changed = true;
      }
      if (el.tagName.toLowerCase() === 'animate') {
        const vals = el.getAttribute('values');
        if (vals && /(^|;)\.[0-9]+/.test(vals)) {
          el.setAttribute('values', vals.replace(/(^|;)\.([0-9]+)/g, '$10.$2'));
          changed = true;
        }
      }
    });

    // F. 将 position:relative + aspect-ratio + position:absolute 层叠海报转为微信安全零高叠加层
    root.querySelectorAll('div, section').forEach((container) => {
      const cst = container.getAttribute('style') || '';
      if (!/position\s*:\s*relative/i.test(cst)) return;
      const absChildren = Array.from(container.children).filter((ch) => {
        const st = ch.getAttribute('style') || '';
        return /position\s*:\s*(?:absolute|fixed)/i.test(st);
      });
      if (!absChildren.length) return;

      // 解析纵横比（默认 9/16 -> 177.78%）
      let ratioPct = 177.78;
      const arMatch = cst.match(/aspect-ratio\s*:\s*([0-9.]+)\s*\/\s*([0-9.]+)/i);
      if (arMatch) {
        const rw = parseFloat(arMatch[1]) || 9;
        const rh = parseFloat(arMatch[2]) || 16;
        ratioPct = Math.round((rh / rw) * 10000) / 100;
      }

      // 移除容器的 position:relative 与 aspect-ratio
      let nextCst = cst
        .replace(/position\s*:\s*relative\s*;?/gi, '')
        .replace(/aspect-ratio\s*:[^;]+;?/gi, '')
        .replace(/;;+/g, ';')
        .trim();
      container.setAttribute('style', nextCst);

      const frag = doc.createDocumentFragment();
      Array.from(container.children).forEach((ch) => {
        const st = ch.getAttribute('style') || '';
        if (!/position\s*:\s*(?:absolute|fixed)/i.test(st)) {
          frag.appendChild(ch);
          return;
        }
        const tag = ch.tagName.toLowerCase();
        // 背景全铺 <svg style="position:absolute;inset:0;...">
        if (tag === 'svg') {
          let nextSvgSt = st
            .replace(/position\s*:\s*(?:absolute|fixed)\s*;?/gi, '')
            .replace(/inset\s*:[^;]+;?/gi, '')
            .replace(/height\s*:\s*100%\s*;?/gi, 'height:auto;')
            .replace(/;;+/g, ';')
            .trim();
          ch.setAttribute('style', nextSvgSt);
          const wrap = doc.createElement('section');
          wrap.setAttribute('style', 'height:0;overflow:visible;pointer-events:none;');
          wrap.appendChild(ch);
          frag.appendChild(wrap);
          return;
        }

        // 前景文字/Logo 绝对定位层 -> 零高容器 + padding-top 百分比定位
        const topM = st.match(/(?:^|;)\s*top\s*:\s*([0-9.]+)%/i);
        const botM = st.match(/(?:^|;)\s*bottom\s*:\s*([0-9.]+)%/i);
        const leftM = st.match(/(?:^|;)\s*left\s*:\s*([0-9.]+)%/i);
        const rightM = st.match(/(?:^|;)\s*right\s*:\s*([0-9.]+)%/i);

        let padTopPct = 0;
        if (topM) {
          padTopPct = Math.round((parseFloat(topM[1]) / 100) * ratioPct * 100) / 100;
        } else if (botM) {
          const approxTop = Math.max(0, 100 - parseFloat(botM[1]) - 15);
          padTopPct = Math.round((approxTop / 100) * ratioPct * 100) / 100;
        }
        const padLeft = leftM ? `${leftM[1]}%` : '0';
        const padRight = rightM ? `${rightM[1]}%` : '0';

        let cleanSt = st
          .replace(/position\s*:\s*(?:absolute|fixed)\s*;?/gi, '')
          .replace(/(?:^|;)\s*(?:top|bottom|left|right|inset)\s*:[^;]+;?/gi, ';')
          .replace(/;;+/g, ';')
          .replace(/^;/, '')
          .trim();

        // 若原元素是右对齐独立小块（有 right 但无 left），用 margin-left:auto 靠右
        if (rightM && !leftM) {
          cleanSt = (cleanSt ? cleanSt + ';' : '') + 'margin-left:auto;text-align:right;';
        }
        ch.setAttribute('style', cleanSt);

        const zeroWrap = doc.createElement('section');
        zeroWrap.setAttribute('style', 'height:0;overflow:visible;');
        const posWrap = doc.createElement('section');
        posWrap.setAttribute('style', `padding:${padTopPct}% ${padRight} 0 ${padLeft};box-sizing:border-box;`);
        posWrap.appendChild(ch);
        zeroWrap.appendChild(posWrap);
        frag.appendChild(zeroWrap);
      });

      // 底部透明纵横比撑高占位层，确保容器维持精确 9:16 高度与底图显示
      const spacer = doc.createElement('section');
      spacer.setAttribute('style', `padding-top:${ratioPct}%;height:0;overflow:hidden;font-size:0;line-height:0;pointer-events:none;`);
      frag.appendChild(spacer);

      container.innerHTML = '';
      container.appendChild(frag);
      changed = true;
    });

    // F2. 修复 Gemini 等模型把「左上角零高 Logo <section>」写在主海报 <svg> 之前导致被不透明底图遮盖，以及空 <svg style="background-image:url(...)"> 不显示的问题
    root.querySelectorAll('section, div').forEach((parentBox) => {
      const kids = Array.from(parentBox.children);
      if (kids.length < 2) return;
      const mainSvgIdx = kids.findIndex((c) => {
        if (c.tagName.toLowerCase() !== 'svg') return false;
        const vb = (c.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        return vb.length === 4 && vb[2] >= 400 && vb[3] >= 400;
      });
      if (mainSvgIdx <= 0) return;

      const beforeZeroOverlays = kids.slice(0, mainSvgIdx).filter((c) => {
        const st = c.getAttribute('style') || '';
        return /height\s*:\s*0\b/i.test(st) && /overflow\s*:\s*visible/i.test(st);
      });
      if (!beforeZeroOverlays.length) return;

      const mainSvg = kids[mainSvgIdx];
      const vb = (mainSvg.getAttribute('viewBox') || '0 0 900 1600').trim().split(/[\s,]+/).map(Number);
      const ratioPct = vb.length === 4 && vb[2] > 0 ? Math.round((vb[3] / vb[2]) * 10000) / 100 : 177.78;

      // 将 Logo 悬浮层里的空 <svg style="background-image:url(...)"> 转为微信/浏览器通用的 <img>
      beforeZeroOverlays.forEach((ov) => {
        ov.querySelectorAll('svg').forEach((logoSvg) => {
          const lst = logoSvg.getAttribute('style') || '';
          const bgM = lst.match(/background-image\s*:\s*url\(\s*(?:&quot;|["'])?([^"')]+)(?:&quot;|["'])?\s*\)/i);
          if (bgM && logoSvg.children.length <= 1) {
            const img = doc.createElement('img');
            img.setAttribute('src', cleanWxUrl(bgM[1]));
            img.setAttribute('alt', '品牌Logo');
            img.setAttribute('style', 'display:block;width:100%;height:auto;border-radius:4px;');
            logoSvg.parentNode.replaceChild(img, logoSvg);
          }
        });
      });

      // 把主海报 <svg> 放进第一个零高底层，再把 Logo 悬浮层移到主海报之后（绘制在最上层），底部加纵横比撑高占位
      const bgWrap = doc.createElement('section');
      bgWrap.setAttribute('style', 'height:0;overflow:visible;');
      parentBox.insertBefore(bgWrap, beforeZeroOverlays[0]);
      bgWrap.appendChild(mainSvg);

      const spacer = doc.createElement('section');
      spacer.setAttribute('style', `padding-top:${ratioPct}%;height:0;overflow:hidden;font-size:0;line-height:0;pointer-events:none;`);
      parentBox.appendChild(spacer);
      changed = true;
    });

    // G. 将所有 <div> 转为 <section>（微信公众号会剥离 <div> 上的背景图与文字内联样式，转为普通 <p>）
    const divs = Array.from(root.querySelectorAll('div'));
    for (let i = divs.length - 1; i >= 0; i--) {
      const divEl = divs[i];
      const sec = doc.createElement('section');
      Array.from(divEl.attributes).forEach((attr) => sec.setAttribute(attr.name, attr.value));
      while (divEl.firstChild) sec.appendChild(divEl.firstChild);
      if (divEl.parentNode) {
        divEl.parentNode.replaceChild(sec, divEl);
        changed = true;
      }
    }

    return changed ? root.innerHTML : htmlStr;
  }

  // 一键微信合规自动修复
  function autoFixAllBlocks() {
    let fixedCount = 0;
    blocks.forEach((b) => {
      if (b.type === 'image' && b.url) {
        const cleaned = cleanWxUrl(b.url);
        if (cleaned !== b.url) {
          b.url = cleaned;
          fixedCount++;
        }
      } else if (b.type === 'scroll_gallery' && Array.isArray(b.slides)) {
        b.slides.forEach((s) => {
          if (s.url) {
            const cleaned = cleanWxUrl(s.url);
            if (cleaned !== s.url) {
              s.url = cleaned;
              fixedCount++;
            }
          }
        });
      } else if (b.type === 'svg' && b.html) {
        let h = b.html;
        const orig = h;
        // 1. 移除 <script>
        h = h.replace(/<script[\s\S]*?<\/script>/gi, '');
        // 2. 清理 url() 内所有引号与 &quot;（微信保存草稿会过滤带引号的 url() 导致 SVG 坍塌）
        h = h.replace(/url\(\s*(?:&quot;|["'])([^)"']+?)(?:&quot;|["'])\s*\)/gi, 'url($1)');
        h = h.replace(/([?&])from=appmsg(&|$)/gi, (_, p1, p2) => (p1 === '?' && p2 === '&' ? '?' : p2 === '&' ? '&' : ''));
        // 3. 升级微信缩略图 /300 或 /640 -> /0
        h = h.replace(/(https?:\/\/mmbiz\.q(?:pic|logo)\.cn\/[^\s"'()]+?)\/(300|640)(\?[^"'()\s]*)?/gi, '$1/0$3');
        // 4. 修复缺少横向滚动的 <pre>
        h = h.replace(/<pre\b(?![^>]*overflow-x)([^>]*)>/gi, '<pre data-ignore-width style="max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;white-space:pre;"$1>');
        // 5. 修复 <g opacity="0"> 与 fill-opacity / stroke-opacity（防止微信保存草稿时遮罩/文字消失）
        h = fixSvgSaveDraftTraps(h);
        if (h !== orig) {
          b.html = h;
          fixedCount++;
        }
      }
    });

    if (fixedCount > 0) {
      renderAll();
      showToast(`已完成 ${fixedCount} 处微信规范自动修复（含 /0 原图、无引号 url 与遮罩防隐身）`);
    } else {
      showToast('未发现可自动修复项（Base64/复合背景图需按提示手动替换）');
    }
  }

  function runComplianceAudit() {
    const items = [];
    const full = buildFullWeChatHtml();

    if (/<script\b/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 <script> 标签，发布时会被微信后台直接剔除（点「一键自动修复」清理）。' });
    } else {
      items.push({ cls: 'ok', msg: '无 <script> 脚本，符合微信安全规则。' });
    }

    if (/data:image\/[a-z+]+;base64,/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 Base64 图片，微信编辑器会直接过滤！请先上传至素材库并在右侧槽位替换为 mmbiz URL。' });
    }

    if (/background-image\s*:\s*[^;"]*linear-gradient\([^;"]*url\(/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到复合 background-image: linear-gradient(), url()，微信会清空底图！请将渐变遮罩移入 SVG <defs>。' });
    }

    if (/url\(\s*(?:&quot;|["'])/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 background-image: url() 含单/双引号或 &quot;，微信保存草稿时会过滤并导致海报坍塌！请点「一键自动修复」。' });
    }
    if (/<g[^>]*\bopacity=["']0["']/i.test(full)) {
      items.push({ cls: 'warn', msg: '检测到 <g opacity="0">，微信保存草稿暂停/剔除入场动画时会导致遮罩或文字隐身，建议改为默认可见。' });
    }
    if (/(?:fill|stroke)-opacity=/i.test(full)) {
      items.push({ cls: 'warn', msg: '检测到 fill-opacity / stroke-opacity 属性，微信保存草稿易丢失，点「一键自动修复」转为纯十六进制 + 标准 opacity。' });
    }
    if (/<svg[\s\S]*?(?:style=["'][^"']*(?:fill|stroke)\s*:\s*rgba|(?:fill|stroke)=["']rgba\()/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 SVG 子元素使用 rgba() 或 style="fill:..."，微信保存草稿会过滤导致遮罩消失！请点「一键自动修复」，或改用外层 HTML <section style="background-color:rgba(...)"> 做遮罩。' });
    }
    if (/<svg[\s\S]*?(?:<defs\b|url\(#|\bfilter=|\bclip-path=|\bid=)/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 <defs> / url(#id) 渐变 / filter 滤镜 / clip-path，微信保存草稿会直接删除 defs 和 id，导致遮罩、流光与图形彻底消失！请点「一键自动修复」降级为纯色。' });
    }

    if (/mmbiz\.q(?:pic|logo)\.cn\/[^\s"'()]+?\/(300|640)(\?|$|["')])/i.test(full)) {
      items.push({ cls: 'warn', msg: '检测到 /300 或 /640 缩略图链接，容易发糊！点「一键自动修复」升级为 /0 原图。' });
    }

    if (/<style\b/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 <style> 标签（如 @keyframes），微信会直接剥离样式表！请点「一键自动修复」清理。' });
    }
    if (/position\s*:\s*(?:absolute|fixed)|aspect-ratio\s*:/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 position:absolute/fixed 或 aspect-ratio，微信保存草稿会剔除导致海报层叠塌陷错位！请点「一键自动修复」转为微信零高悬浮层。' });
    }
    if (/background-clip\s*:\s*text|color\s*:\s*transparent/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 background-clip:text / color:transparent 渐变字，微信会剥离导致文字隐形或成纯色块！请点「一键自动修复」转为实体亮色字。' });
    }
    if (/font-size\s*:\s*clamp\(/i.test(full)) {
      items.push({ cls: 'warn', msg: '检测到 clamp() 动态字号，部分微信客户端不支持！点「一键自动修复」转为固定 px。' });
    }
    if (/<div\b/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 <div> 标签，微信公众号会剥离 <div> 上的背景图与字号/居中样式！请点「一键自动修复」全部转为 <section>。' });
    }
    if (/style="[^"]*'[^"]*"/i.test(full)) {
      items.push({ cls: 'warn', msg: '检测到 style 内含单引号（如 font-family:\'Songti SC\'），微信保存草稿易丢弃整条样式！点「一键自动修复」清理。' });
    }

    if (full.includes('REPLACE_WITH_WX_IMAGE_URL')) {
      items.push({ cls: 'warn', msg: '仍存在未替换的占位符 REPLACE_WITH_WX_IMAGE_URL。' });
    }

    const externalImgs = [...full.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)["']/gi)]
      .map((m) => m[1])
      .filter((u) => !u.includes('mmbiz.qpic.cn') && !u.includes('mmbiz.qlogo.cn') && !u.includes('www.w3.org'));
    if (externalImgs.length) {
      items.push({ cls: 'warn', msg: `有 ${externalImgs.length} 个非微信域名链接，建议先上传到公众号素材库再替换。` });
    }

    const preTags = [...full.matchAll(/<pre\b([^>]*)>/gi)];
    const badPre = preTags.filter((m) => !/overflow-x/i.test(m[1]));
    if (badPre.length) {
      items.push({ cls: 'err', msg: `发现 ${badPre.length} 个 <pre> 未启用横向滚动（规范 #1.8），点「一键自动修复」。` });
    } else if (preTags.length) {
      items.push({ cls: 'ok', msg: '所有 <pre> 已启用横向滚动与 data-ignore-width（符合 #1.8）。' });
    }

    if (!items.some((i) => i.cls === 'err' || i.cls === 'warn')) {
      items.push({ cls: 'ok', msg: '全部通过！可直接复制粘贴至公众号草稿。' });
    }

    auditBox.innerHTML = items
      .map((it) => `<div class="audit-item ${it.cls}">${escHtml(it.msg)}</div>`)
      .join('');
  }

  function parseTransformParts(tr) {
    const raw = String(tr || '');
    const tM = raw.match(/translate\(\s*([+-]?[0-9.]+)(?:[\s,]+([+-]?[0-9.]+))?\s*\)/i);
    const sM = raw.match(/scale\(\s*([+-]?[0-9.]+)(?:[\s,]+([+-]?[0-9.]+))?\s*\)/i);
    return {
      tx: tM ? parseFloat(tM[1]) || 0 : 0,
      ty: tM ? parseFloat(tM[2] || '0') || 0 : 0,
      scale: sM ? parseFloat(sM[1]) || 1 : 1,
      rest: raw
        .replace(/translate\([^)]*\)/gi, '')
        .replace(/scale\([^)]*\)/gi, '')
        .trim()
    };
  }

  function buildTransformStr(tx, ty, scale, rest) {
    const parts = [];
    if (Math.abs(tx) > 0.01 || Math.abs(ty) > 0.01) {
      parts.push(`translate(${Math.round(tx * 10) / 10}, ${Math.round(ty * 10) / 10})`);
    }
    if (Math.abs(scale - 1) > 0.005) {
      parts.push(`scale(${Math.round(scale * 100) / 100})`);
    }
    if (rest) parts.push(rest);
    return parts.join(' ').trim();
  }

  function parseElemGeom(el) {
    const tag = el.tagName.toLowerCase();
    const tr = parseTransformParts(el.getAttribute('transform'));
    if (tag === 'rect' || tag === 'image') {
      return {
        mode: 'box',
        x: Math.round((parseFloat(el.getAttribute('x') || '0') || 0) * 10) / 10,
        y: Math.round((parseFloat(el.getAttribute('y') || '0') || 0) * 10) / 10,
        w: Math.round((parseFloat(el.getAttribute('width') || '0') || 0) * 10) / 10,
        h: Math.round((parseFloat(el.getAttribute('height') || '0') || 0) * 10) / 10
      };
    }
    if (tag === 'circle') {
      return {
        mode: 'circle',
        x: Math.round((parseFloat(el.getAttribute('cx') || '0') || 0) * 10) / 10,
        y: Math.round((parseFloat(el.getAttribute('cy') || '0') || 0) * 10) / 10,
        r: Math.round((parseFloat(el.getAttribute('r') || '0') || 0) * 10) / 10
      };
    }
    if (tag === 'ellipse') {
      return {
        mode: 'ellipse',
        x: Math.round((parseFloat(el.getAttribute('cx') || '0') || 0) * 10) / 10,
        y: Math.round((parseFloat(el.getAttribute('cy') || '0') || 0) * 10) / 10,
        w: Math.round((parseFloat(el.getAttribute('rx') || '0') || 0) * 10) / 10,
        h: Math.round((parseFloat(el.getAttribute('ry') || '0') || 0) * 10) / 10
      };
    }
    if (tag === 'text' || tag === 'tspan') {
      const hasXY = el.hasAttribute('x') || el.hasAttribute('y');
      if (hasXY) {
        return {
          mode: 'pos',
          x: Math.round((parseFloat(el.getAttribute('x') || '0') || 0) * 10) / 10,
          y: Math.round((parseFloat(el.getAttribute('y') || '0') || 0) * 10) / 10
        };
      }
      return { mode: 'transform', tx: tr.tx, ty: tr.ty, scale: tr.scale };
    }
    if (['path', 'polygon', 'polyline', 'line', 'g'].includes(tag)) {
      return { mode: 'transform', tx: tr.tx, ty: tr.ty, scale: tr.scale };
    }
    if (['section', 'div', 'p', 'span', 'h1', 'h2', 'h3', 'h4', 'strong', 'a', 'img'].includes(tag)) {
      const st = el.getAttribute('style') || '';
      const getPx = (prop) => {
        const m = st.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([+-]?[0-9.]+)px`, 'i'));
        return m ? Math.round((parseFloat(m[1]) || 0) * 10) / 10 : 0;
      };
      return { mode: 'html-pos', x: getPx('margin-left'), y: getPx('margin-top') };
    }
    return null;
  }

  function applyGeomFieldToEl(el, field, val) {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return;
    const tag = el.tagName.toLowerCase();
    const r1 = (n) => String(Math.round(n * 10) / 10);
    if (tag === 'rect' || tag === 'image') {
      if (field === 'x') el.setAttribute('x', r1(num));
      else if (field === 'y') el.setAttribute('y', r1(num));
      else if (field === 'w') el.setAttribute('width', r1(Math.max(1, num)));
      else if (field === 'h') el.setAttribute('height', r1(Math.max(1, num)));
      return;
    }
    if (tag === 'circle') {
      if (field === 'x') el.setAttribute('cx', r1(num));
      else if (field === 'y') el.setAttribute('cy', r1(num));
      else if (field === 'r') el.setAttribute('r', r1(Math.max(1, num)));
      return;
    }
    if (tag === 'ellipse') {
      if (field === 'x') el.setAttribute('cx', r1(num));
      else if (field === 'y') el.setAttribute('cy', r1(num));
      else if (field === 'w') el.setAttribute('rx', r1(Math.max(1, num)));
      else if (field === 'h') el.setAttribute('ry', r1(Math.max(1, num)));
      return;
    }
    if ((tag === 'text' || tag === 'tspan') && (field === 'x' || field === 'y')) {
      el.setAttribute(field, r1(num));
      return;
    }
    if (['section', 'div', 'p', 'span', 'h1', 'h2', 'h3', 'h4', 'strong', 'a', 'img'].includes(tag)) {
      if (field === 'x') upsertStyleProp(el, 'margin-left', `${r1(num)}px`);
      else if (field === 'y') upsertStyleProp(el, 'margin-top', `${r1(num)}px`);
      return;
    }
    const tr = parseTransformParts(el.getAttribute('transform'));
    if (field === 'tx') tr.tx = num;
    else if (field === 'ty') tr.ty = num;
    else if (field === 'scale') tr.scale = Math.max(0.1, Math.min(5, num));
    const nextTr = buildTransformStr(tr.tx, tr.ty, tr.scale, tr.rest);
    if (nextTr) el.setAttribute('transform', nextTr);
    else el.removeAttribute('transform');
  }

  function applyGeomDeltaToEl(el, baseState, delta) {
    const tag = el.tagName.toLowerCase();
    const isHtml = ['section', 'div', 'p', 'span', 'h1', 'h2', 'h3', 'h4', 'strong', 'a', 'img'].includes(tag);
    const r1 = (n) => String(Math.round(n * 10) / 10);
    if (isHtml) {
      if (delta.mode === 'move') {
        upsertStyleProp(el, 'margin-left', `${r1(baseState.htmlX + delta.dx)}px`);
        upsertStyleProp(el, 'margin-top', `${r1(baseState.htmlY + delta.dy)}px`);
      } else if (delta.mode === 'resize') {
        if (tag === 'img') {
          const nextW = Math.max(20, Math.round(baseState.htmlW * delta.scaleFactor));
          upsertStyleProp(el, 'width', `${nextW}px`);
          upsertStyleProp(el, 'height', 'auto');
        } else {
          const nextFs = Math.max(10, Math.round(baseState.fontSize * delta.scaleFactor));
          upsertStyleProp(el, 'font-size', `${nextFs}px`);
        }
      }
      return;
    }
    if (delta.mode === 'move') {
      if (tag === 'rect' || tag === 'image') {
        el.setAttribute('x', r1(baseState.x + delta.dx));
        el.setAttribute('y', r1(baseState.y + delta.dy));
      } else if (tag === 'circle' || tag === 'ellipse') {
        el.setAttribute('cx', r1(baseState.x + delta.dx));
        el.setAttribute('cy', r1(baseState.y + delta.dy));
      } else if ((tag === 'text' || tag === 'tspan') && baseState.hasXY) {
        el.setAttribute('x', r1(baseState.x + delta.dx));
        el.setAttribute('y', r1(baseState.y + delta.dy));
      } else {
        const nextTr = buildTransformStr(baseState.tx + delta.dx, baseState.ty + delta.dy, baseState.scale, baseState.rest);
        if (nextTr) el.setAttribute('transform', nextTr);
        else el.removeAttribute('transform');
      }
    } else if (delta.mode === 'resize') {
      if (tag === 'rect' || tag === 'image') {
        el.setAttribute('width', r1(Math.max(4, baseState.w + delta.dx)));
        el.setAttribute('height', r1(Math.max(4, baseState.h + delta.dy)));
      } else if (tag === 'circle') {
        const dr = (delta.dx + delta.dy) / 2;
        el.setAttribute('r', r1(Math.max(2, baseState.r + dr)));
      } else if (tag === 'ellipse') {
        el.setAttribute('rx', r1(Math.max(2, baseState.w + delta.dx / 2)));
        el.setAttribute('ry', r1(Math.max(2, baseState.h + delta.dy / 2)));
      } else if (tag === 'text' || tag === 'tspan') {
        const nextFs = Math.max(8, Math.round(baseState.fontSize * delta.scaleFactor));
        el.setAttribute('font-size', String(nextFs));
      } else {
        const nextScale = Math.max(0.15, Math.min(5, baseState.scale * delta.scaleFactor));
        const nextTr = buildTransformStr(baseState.tx, baseState.ty, nextScale, baseState.rest);
        if (nextTr) el.setAttribute('transform', nextTr);
        else el.removeAttribute('transform');
      }
    }
  }

  function snapshotElBaseGeom(el) {
    const tag = el.tagName.toLowerCase();
    const tr = parseTransformParts(el.getAttribute('transform'));
    const st = el.getAttribute('style') || '';
    const getPx = (prop, fb) => {
      const m = st.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([+-]?[0-9.]+)px`, 'i'));
      return m ? (parseFloat(m[1]) || 0) : fb;
    };
    const fsRaw = el.getAttribute('font-size') || String(getPx('font-size', 18));
    const rectW = el.getBoundingClientRect ? el.getBoundingClientRect().width : 100;
    return {
      x: parseFloat(el.getAttribute(tag === 'circle' || tag === 'ellipse' ? 'cx' : 'x') || '0') || 0,
      y: parseFloat(el.getAttribute(tag === 'circle' || tag === 'ellipse' ? 'cy' : 'y') || '0') || 0,
      w: parseFloat(el.getAttribute(tag === 'ellipse' ? 'rx' : 'width') || '0') || 0,
      h: parseFloat(el.getAttribute(tag === 'ellipse' ? 'ry' : 'height') || '0') || 0,
      r: parseFloat(el.getAttribute('r') || '0') || 0,
      fontSize: parseFloat(fsRaw) || 18,
      hasXY: el.hasAttribute('x') || el.hasAttribute('y'),
      tx: tr.tx,
      ty: tr.ty,
      scale: tr.scale,
      rest: tr.rest,
      htmlX: getPx('margin-left', 0),
      htmlY: getPx('margin-top', 0),
      htmlW: getPx('width', Math.round(rectW) || 120)
    };
  }

  function applyElemDeltaToHtml(htmlStr, elemIdx, baseState, delta) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return htmlStr;
    const allEls = Array.from(root.querySelectorAll('*'));
    const el = allEls[elemIdx];
    if (!el) return htmlStr;
    applyGeomDeltaToEl(el, baseState, delta);
    return root.innerHTML;
  }

  // 解析导入 HTML/SVG 中的可编辑图片槽位、文字槽位与动画统计
  function extractEditableSlots(htmlStr) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    const images = [];
    const texts = [];
    let animCount = 0;
    if (!root) return { images, texts, animCount };

    animCount = root.querySelectorAll('animate[dur], animatetransform[dur]').length;

    const allEls = Array.from(root.querySelectorAll('*'));
    allEls.forEach((el, idx) => {
      const tag = el.tagName.toLowerCase();
      const st = el.getAttribute('style') || '';

      const getStyleProp = (prop) => {
        const m = st.match(new RegExp(`${prop}\s*:\s*([^;]+)`, 'i'));
        return m ? m[1].trim() : '';
      };

      const opAttr = el.getAttribute('opacity') || getStyleProp('opacity') || '1';

      // 1. 图片 / 背景图槽位
      if (tag === 'img' && el.hasAttribute('src')) {
        images.push({
          idx, kind: 'img-src',
          label: el.getAttribute('alt') || `图片 <img> #${images.length + 1}`,
          value: el.getAttribute('src') || '',
          opacity: opAttr
        });
      } else if (tag === 'image') {
        const attr = el.hasAttribute('href') ? 'href' : (el.hasAttribute('xlink:href') ? 'xlink:href' : 'href');
        images.push({
          idx, kind: 'svg-image', attr,
          label: `SVG <image> #${images.length + 1}`,
          value: el.getAttribute(attr) || '',
          opacity: opAttr
        });
      }

      const bgMatch = st.match(/background-image\s*:\s*[^;]*url\(\s*(?:&quot;|["'])?([^"')]+)(?:&quot;|["'])?\s*\)/i);
      if (bgMatch) {
        images.push({
          idx, kind: 'bg-url',
          label: `底图 <${tag}> #${images.length + 1}`,
          value: bgMatch[1],
          bgPos: getStyleProp('background-position') || 'center',
          bgSize: getStyleProp('background-size') || 'cover',
          opacity: opAttr
        });
      }

      // 2. 文字槽位（优先 data-wx-editable="text"，其次纯文本叶节点）
      if (texts.length < 18) {
        const isExplicit = el.getAttribute('data-wx-editable') === 'text';
        const isTextTag = ['text', 'tspan', 'p', 'h1', 'h2', 'h3', 'h4', 'span', 'strong', 'a'].includes(tag);
        if ((isExplicit || isTextTag) && el.children.length === 0) {
          const txt = (el.textContent || '').trim();
          if (txt.length >= 2 && txt.length <= 140) {
            const fsRaw = el.getAttribute('font-size') || getStyleProp('font-size') || '';
            const fsNum = parseFloat(fsRaw);
            const rawColor = el.getAttribute('fill') || getStyleProp('color') || '#ffffff';
            const hexColor = /^#[0-9a-f]{6}$/i.test(rawColor.trim()) ? rawColor.trim() : '#ffffff';
            texts.push({
              idx,
              tag,
              label: isExplicit ? `标记文案 <${tag}>` : `<${tag}>`,
              value: txt,
              fontSize: Number.isFinite(fsNum) ? fsNum : '',
              color: hexColor,
              opacity: opAttr,
              geom: parseElemGeom(el)
            });
          }
        }
      }
    });

    // 辅助：查找元素自身或其直属父 <g> 的动画轨
    function findAnimMetaForEl(el) {
      const getDirectAnims = (node) => Array.from(node.children).filter((c) => {
        const ct = c.tagName.toLowerCase();
        return (ct === 'animate' || ct === 'animatetransform') && (c.hasAttribute('dur') || c.hasAttribute('data-base-dur'));
      });
      let target = el;
      let anims = getDirectAnims(el);
      if (!anims.length && el.parentElement && el.parentElement.tagName.toLowerCase() === 'g') {
        const pAnims = getDirectAnims(el.parentElement);
        if (pAnims.length) {
          target = el.parentElement;
          anims = pAnims;
        }
      }
      if (!anims.length) return null;
      const targetIdx = allEls.indexOf(target);
      if (targetIdx < 0) return null;
      const sp = parseFloat(target.getAttribute('data-wx-speed') || '1');
      return {
        animTargetIdx: targetIdx,
        animTracks: anims.length,
        animSpeed: Number.isFinite(sp) ? sp : 1,
        animPaused: target.getAttribute('data-wx-paused') === '1'
      };
    }

    // 为已提取的文字也挂载动画信息
    texts.forEach((t) => {
      const el = allEls[t.idx];
      if (el) t.anim = findAnimMetaForEl(el);
    });

    // 3. 自动识别 SVG 遮罩、图形元素与独立动画组（合并属性 + 独立动画控制）
    const shapes = [];
    const shapeTags = ['rect', 'circle', 'ellipse', 'path', 'polygon', 'line'];
    const coveredAnimTargets = new Set();

    allEls.forEach((el, idx) => {
      if (shapes.length >= 28) return;
      const tag = el.tagName.toLowerCase();
      if (!shapeTags.includes(tag)) return;
      if (el.closest('defs')) return;

      const fillAttr = (el.getAttribute('fill') || '').trim();
      const strokeAttr = (el.getAttribute('stroke') || '').trim();
      const swAttr = el.getAttribute('stroke-width') || '';
      const opAttr = el.getAttribute('opacity') || '1';
      const st = el.getAttribute('style') || '';
      const isHidden = /display\s*:\s*none/i.test(st) || el.getAttribute('visibility') === 'hidden';

      const w = parseFloat(el.getAttribute('width') || '0');
      const h = parseFloat(el.getAttribute('height') || '0');
      const r = parseFloat(el.getAttribute('r') || '0');
      const anim = findAnimMetaForEl(el);

      // 太微小且无独立动画的雪花点跳过，保留遮罩、大光斑、极光、星芒、线条与有动画的元素
      if (tag === 'circle' && r > 0 && r < 5 && !anim) return;
      if (anim) coveredAnimTargets.add(anim.animTargetIdx);

      let name = `<${tag}>`;
      let priority = 2;
      if (tag === 'rect' && w >= 400 && h >= 400) {
        name = `遮罩层 <rect ${Math.round(w)}×${Math.round(h)}>`;
        priority = 0;
      } else if (tag === 'rect') {
        name = `矩形/边框 <rect>`;
        priority = 1;
      } else if (tag === 'circle' || tag === 'ellipse') {
        name = `圆/光斑 <${tag} r=${Math.round(r || parseFloat(el.getAttribute('rx') || '0'))}>`;
        priority = 1;
      } else if (tag === 'path') {
        name = `路径/装饰 <path>`;
      } else if (tag === 'polygon') {
        name = `多边形/星芒 <polygon>`;
      } else if (tag === 'line') {
        name = `线条 <line>`;
      }

      const toHexSafe = (c, fb) => (/^#[0-9a-f]{6}$/i.test(c) ? c : fb);
      shapes.push({
        idx,
        priority,
        isGroup: false,
        label: anim ? `${name} · 含动效` : name,
        fill: toHexSafe(fillAttr, '#0c1f3d'),
        stroke: toHexSafe(strokeAttr, '#ffffff'),
        strokeWidth: swAttr || '1',
        opacity: opAttr,
        hidden: isHidden,
        geom: parseElemGeom(el),
        anim
      });
    });

    // 把尚未挂到具体图形上的独立动画 <g> 组也并入同一「高级修改」抽屉，统一管理
    allEls.forEach((el, idx) => {
      if (el.tagName.toLowerCase() !== 'g') return;
      if (coveredAnimTargets.has(idx)) return;
      const directAnims = Array.from(el.children).filter((c) => {
        const ct = c.tagName.toLowerCase();
        return (ct === 'animate' || ct === 'animatetransform') && (c.hasAttribute('dur') || c.hasAttribute('data-base-dur'));
      });
      if (!directAnims.length) return;
      const st = el.getAttribute('style') || '';
      const isHidden = /display\s*:\s*none/i.test(st);
      const sp = parseFloat(el.getAttribute('data-wx-speed') || '1');
      shapes.push({
        idx,
        priority: 1,
        isGroup: true,
        label: `动画组合 <g> (${directAnims.length}轨)`,
        fill: '#ffffff',
        stroke: '#ffffff',
        strokeWidth: '1',
        opacity: el.getAttribute('opacity') || '1',
        hidden: isHidden,
        geom: parseElemGeom(el),
        anim: {
          animTargetIdx: idx,
          animTracks: directAnims.length,
          animSpeed: Number.isFinite(sp) ? sp : 1,
          animPaused: el.getAttribute('data-wx-paused') === '1'
        }
      });
    });

    shapes.sort((a, b) => a.priority - b.priority);
    return { images, texts, shapes, animCount };
  }

  function upsertStyleProp(el, prop, val) {
    let st = (el.getAttribute('style') || '').trim();
    const re = new RegExp(`(^|;)\s*${prop}\s*:[^;]*`, 'i');
    if (re.test(st)) {
      st = st.replace(re, `$1${prop}:${val}`);
    } else {
      st = (st ? (st.endsWith(';') ? st : st + ';') : '') + `${prop}:${val};`;
    }
    el.setAttribute('style', st.replace(/^;/, ''));
  }

  function applySlotMutation(htmlStr, slot, newValue) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return htmlStr;
    const allEls = Array.from(root.querySelectorAll('*'));
    const el = allEls[slot.idx];
    if (!el) return htmlStr;

    const isSvgNode = ['text', 'tspan', 'rect', 'circle', 'path', 'g', 'svg', 'image'].includes(el.tagName.toLowerCase());

    if (slot.kind === 'img-src') {
      el.setAttribute('src', cleanWxUrl(newValue));
    } else if (slot.kind === 'svg-image') {
      el.setAttribute(slot.attr || 'href', cleanWxUrl(newValue));
    } else if (slot.kind === 'bg-url') {
      const cleaned = cleanWxUrl(newValue);
      const st = el.getAttribute('style') || '';
      const updated = st.replace(
        /url\(\s*(?:&quot;|["'])?([^"')]+)(?:&quot;|["'])?\s*\)/i,
        `url(${cleaned})`
      );
      el.setAttribute('style', updated);
    } else if (slot.kind === 'bg-pos') {
      upsertStyleProp(el, 'background-position', newValue);
    } else if (slot.kind === 'bg-size') {
      upsertStyleProp(el, 'background-size', newValue);
    } else if (slot.kind === 'opacity') {
      const num = Math.min(1, Math.max(0, Number(newValue)));
      if (isSvgNode) el.setAttribute('opacity', String(num));
      else upsertStyleProp(el, 'opacity', String(num));
    } else if (slot.kind === 'text') {
      el.textContent = newValue;
    } else if (slot.kind === 'font-size') {
      const num = Number(newValue);
      if (Number.isFinite(num) && num > 0) {
        if (isSvgNode) el.setAttribute('font-size', String(num));
        else upsertStyleProp(el, 'font-size', `${num}px`);
      }
    } else if (slot.kind === 'color') {
      if (isSvgNode) el.setAttribute('fill', newValue);
      else upsertStyleProp(el, 'color', newValue);
    } else if (slot.kind === 'shape-fill') {
      el.setAttribute('fill', newValue);
    } else if (slot.kind === 'shape-stroke') {
      el.setAttribute('stroke', newValue);
    } else if (slot.kind === 'shape-sw') {
      el.setAttribute('stroke-width', String(newValue));
    } else if (slot.kind === 'shape-toggle') {
      if (newValue) {
        upsertStyleProp(el, 'display', 'none');
      } else {
        let st = (el.getAttribute('style') || '').replace(/display\s*:\s*none\s*;?/gi, '').trim();
        if (st) el.setAttribute('style', st);
        else el.removeAttribute('style');
        el.removeAttribute('visibility');
      }
    } else if (slot.kind === 'geom') {
      applyGeomFieldToEl(el, slot.field, newValue);
    } else if (slot.kind === 'shape-glow') {
      // 为图形添加 2 层微信安全纯色低透明辉光（零 defs / 零 filter）
      const parent = el.parentNode;
      if (parent) {
        const tag = el.tagName.toLowerCase();
        const glowColor = newValue || el.getAttribute('fill') || el.getAttribute('stroke') || '#8fd0ff';
        const safeCol = /^#[0-9a-f]{3,6}$/i.test(glowColor) ? glowColor : '#8fd0ff';
        if (tag === 'circle') {
          const r = parseFloat(el.getAttribute('r') || '20');
          [2.1, 1.45].forEach((mult, k) => {
            const g = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
            g.setAttribute('cx', el.getAttribute('cx') || '0');
            g.setAttribute('cy', el.getAttribute('cy') || '0');
            g.setAttribute('r', String(Math.round(r * mult * 10) / 10));
            g.setAttribute('fill', safeCol);
            g.setAttribute('opacity', k === 0 ? '0.1' : '0.2');
            parent.insertBefore(g, el);
          });
        } else {
          // 路径/星芒/矩形/线条：通过加粗半透明描边叠加柔光晕
          const baseSw = parseFloat(el.getAttribute('stroke-width') || '2');
          [baseSw + 12, baseSw + 5].forEach((sw, k) => {
            const clone = el.cloneNode(false);
            clone.removeAttribute('id');
            clone.setAttribute('fill', 'none');
            clone.setAttribute('stroke', safeCol);
            clone.setAttribute('stroke-width', String(sw));
            clone.setAttribute('stroke-linejoin', 'round');
            clone.setAttribute('stroke-linecap', 'round');
            clone.setAttribute('opacity', k === 0 ? '0.12' : '0.24');
            parent.insertBefore(clone, el);
          });
        }
      }
    }
    return root.innerHTML;
  }

  function scaleTimeList(raw, factor) {
    return String(raw || '').split(';').map((tok) => {
      const t = tok.trim();
      const m = t.match(/^(-?[0-9.]+)(ms|s)$/i);
      if (!m) return t;
      const val = parseFloat(m[1]);
      const unit = m[2].toLowerCase();
      const scaled = Math.round((val / factor) * 100) / 100;
      return `${scaled}${unit}`;
    }).join(';');
  }

  function scaleSingleAnimNode(an, factor) {
    let baseDur = an.getAttribute('data-base-dur');
    if (!baseDur) {
      baseDur = an.getAttribute('dur') || '';
      an.setAttribute('data-base-dur', baseDur);
    }
    const m = String(baseDur).trim().match(/^([0-9.]+)(ms|s)$/i);
    if (m) {
      const val = parseFloat(m[1]);
      const unit = m[2].toLowerCase();
      const nextVal = Math.max(0.1, Math.round((val / factor) * 100) / 100);
      an.setAttribute('dur', `${nextVal}${unit}`);
    }
    // 同步缩放数值型 begin（例如流星的多段 begin="1.5s;10.5s;19.5s"），防止调慢后触发重叠拉长
    if (an.hasAttribute('begin') || an.hasAttribute('data-base-begin')) {
      let baseBegin = an.getAttribute('data-base-begin');
      if (!baseBegin) {
        baseBegin = an.getAttribute('begin') || '';
        an.setAttribute('data-base-begin', baseBegin);
      }
      if (/-?[0-9.]+(?:ms|s)/i.test(baseBegin)) {
        an.setAttribute('begin', scaleTimeList(baseBegin, factor));
      }
    }
  }

  function applyAnimationSpeedScale(htmlStr, speedFactor, targetParentIdx) {
    const factor = Number(speedFactor);
    if (!Number.isFinite(factor) || factor <= 0) return htmlStr;
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return htmlStr;

    if (typeof targetParentIdx === 'number') {
      const allEls = Array.from(root.querySelectorAll('*'));
      const parentEl = allEls[targetParentIdx];
      if (!parentEl) return htmlStr;
      parentEl.setAttribute('data-wx-speed', String(factor));
      Array.from(parentEl.children).forEach((c) => {
        const ct = c.tagName.toLowerCase();
        if (ct === 'animate' || ct === 'animatetransform') {
          scaleSingleAnimNode(c, factor);
        }
      });
    } else {
      root.querySelectorAll('animate[dur], animatetransform[dur]').forEach((an) => {
        scaleSingleAnimNode(an, factor);
      });
    }
    return root.innerHTML;
  }

  function toggleElementAnimationPause(htmlStr, targetParentIdx, pause) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return htmlStr;
    const allEls = Array.from(root.querySelectorAll('*'));
    const parentEl = allEls[targetParentIdx];
    if (!parentEl) return htmlStr;

    parentEl.setAttribute('data-wx-paused', pause ? '1' : '0');
    Array.from(parentEl.children).forEach((c) => {
      const ct = c.tagName.toLowerCase();
      if (ct !== 'animate' && ct !== 'animatetransform') return;
      if (pause) {
        if (!c.hasAttribute('data-base-repeat')) {
          c.setAttribute('data-base-repeat', c.getAttribute('repeatCount') || c.getAttribute('repeatcount') || 'indefinite');
        }
        c.setAttribute('repeatCount', '0');
      } else {
        const orig = c.getAttribute('data-base-repeat') || 'indefinite';
        c.setAttribute('repeatCount', orig);
      }
    });
    return root.innerHTML;
  }

  let tempElevatedNode = null;
  let tempElevatedParent = null;
  let tempElevatedNext = null;

  function restoreTempElevated() {
    if (tempElevatedNode && tempElevatedParent) {
      try {
        if (tempElevatedNext && tempElevatedNext.parentNode === tempElevatedParent) {
          tempElevatedParent.insertBefore(tempElevatedNode, tempElevatedNext);
        } else if (tempElevatedNode.parentNode === tempElevatedParent) {
          // already at end
        }
      } catch (_) {}
    }
    tempElevatedNode = null;
    tempElevatedParent = null;
    tempElevatedNext = null;
  }

  function clearCanvasHighlight() {
    clearTimeout(highlightElementOnCanvas._t);
    restoreTempElevated();
    activeHighlight = null;
    if (highlightBox) highlightBox.hidden = true;
  }

  function scheduleHighlightAutoHide() {
    clearTimeout(highlightElementOnCanvas._t);
    highlightElementOnCanvas._t = setTimeout(() => {
      if (!isDraggingHighlight) clearCanvasHighlight();
    }, 8000);
  }

  function highlightElementOnCanvas(blockId, elemIdx, label, skipScroll) {
    if (!highlightBox || !phoneStage) return;
    restoreTempElevated();
    const wrap = canvasList.querySelector(`.block-wrapper[data-id="${blockId}"]`);
    if (!wrap) return;
    const contentRoot = wrap.querySelector(':scope > section');
    if (!contentRoot) return;
    const allEls = Array.from(contentRoot.querySelectorAll('*'));
    const target = allEls[elemIdx];
    if (!target) {
      showToast('未能定位该元素（可能已被隐藏）');
      return;
    }

    // 短暂将该 SVG 元素提到同级最上层以便清晰预览（仅作用于实时预览 DOM，不改动源码）
    const svgRoot = target.closest('svg');
    if (svgRoot && target !== svgRoot && target.parentNode) {
      let topLayer = target;
      while (topLayer.parentNode && topLayer.parentNode !== svgRoot) {
        topLayer = topLayer.parentNode;
      }
      if (topLayer.parentNode === svgRoot) {
        tempElevatedNode = topLayer;
        tempElevatedParent = svgRoot;
        tempElevatedNext = topLayer.nextSibling;
        svgRoot.appendChild(topLayer);
      }
    }

    if (!skipScroll) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const stageRect = phoneStage.getBoundingClientRect();
    const elRect = target.getBoundingClientRect();
    if (elRect.width === 0 && elRect.height === 0) {
      restoreTempElevated();
      showToast('该元素已隐藏，请点图层行「🙈」或右侧「显示」恢复可见');
      return;
    }

    const pad = 4;
    const z = canvasZoom || 1;
    highlightBox.style.left = `${Math.max(0, (elRect.left - stageRect.left) / z - pad)}px`;
    highlightBox.style.top = `${Math.max(0, (elRect.top - stageRect.top) / z - pad)}px`;
    highlightBox.style.width = `${Math.max(16, elRect.width / z + pad * 2)}px`;
    highlightBox.style.height = `${Math.max(16, elRect.height / z + pad * 2)}px`;
    if (highlightTag) highlightTag.textContent = `${label || `<${target.tagName.toLowerCase()}>`}（可拖拽移动/缩放）`;
    highlightBox.hidden = false;
    activeHighlight = { blockId, elemIdx, label, liveTarget: target };
    scheduleHighlightAutoHide();
  }

  // ===== 悬浮图层管理面板：完整列出 HTML 悬浮层 + 主 SVG 图层（支持展开 <g> 子图层、调序、显隐、删除与双向联动高亮） =====
  function describeLayerNode(el) {
    const tag = el.tagName.toLowerCase();
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 14);
    const w = parseFloat(el.getAttribute('width') || '0');
    const h = parseFloat(el.getAttribute('height') || '0');
    if (tag === 'section' || tag === 'div') {
      if (el.querySelector('img')) return txt ? `HTML图文「${txt}」` : 'HTML 图片悬浮层';
      if (el.querySelector('svg')) return txt ? `HTML嵌SVG「${txt}」` : 'HTML SVG 悬浮层';
      return txt ? `HTML文字「${txt}」` : `HTML 容器 <${tag}>`;
    }
    if (txt) return `文字/组「${txt}」`;
    if (tag === 'rect' && w >= 400 && h >= 400) return '全屏遮罩 <rect>';
    if (tag === 'g') {
      const childCount = Array.from(el.children).filter((c) => !['defs', 'animate', 'animatetransform'].includes(c.tagName.toLowerCase())).length;
      return `图层组 <g> (${childCount}项)`;
    }
    if (tag === 'circle' || tag === 'ellipse') {
      const r = Math.round(parseFloat(el.getAttribute('r') || el.getAttribute('rx') || '0'));
      return `圆/光斑 <${tag}${r ? ` r=${r}` : ''}>`;
    }
    return `图形 <${tag}>`;
  }

  function getVisualChildren(parentEl) {
    return Array.from(parentEl.children).filter((c) => {
      const t = c.tagName.toLowerCase();
      if (t === 'defs' || t === 'animate' || t === 'animatetransform' || t === 'style') return false;
      // 跳过纯占位撑高空 section
      const st = c.getAttribute('style') || '';
      if ((t === 'section' || t === 'div') && !c.children.length && !(c.textContent || '').trim() && /padding-top\s*:/i.test(st)) {
        return false;
      }
      return true;
    });
  }

  function getPrimarySvgLayers(htmlStr) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return { htmlLayers: [], svgLayers: [] };
    const allEls = Array.from(root.querySelectorAll('*'));
    const svgs = Array.from(root.querySelectorAll('svg'));
    const mainSvg = svgs.length
      ? svgs.reduce((best, cur) => (cur.children.length > best.children.length ? cur : best), svgs[0])
      : null;

    // 1. 收集主 SVG 之外的顶层 HTML 悬浮层（如独立 Logo 层、零高文字层等）
    const htmlLayers = [];
    const outerContainer = root.firstElementChild || root;
    const scanParent = (outerContainer.children.length === 1 && ['section', 'div'].includes(outerContainer.firstElementChild.tagName.toLowerCase()))
      ? outerContainer.firstElementChild
      : outerContainer;
    const htmlSiblings = getVisualChildren(scanParent);
    htmlSiblings.forEach((el, sibIdx) => {
      if (mainSvg && (el === mainSvg || (el.contains(mainSvg) && el.querySelectorAll('*').length <= mainSvg.querySelectorAll('*').length + 2))) {
        return;
      }
      const idx = allEls.indexOf(el);
      const st = el.getAttribute('style') || '';
      htmlLayers.push({
        idx,
        sibIdx,
        sibTotal: htmlSiblings.length,
        isHtml: true,
        label: describeLayerNode(el),
        hidden: /display\s*:\s*none/i.test(st),
        children: []
      });
    });

    // 2. 收集主 SVG 内的所有图层，并附带 <g> 组内子图层列表
    const svgLayers = [];
    if (mainSvg) {
      const svgKids = getVisualChildren(mainSvg);
      svgKids.forEach((el, sibIdx) => {
        const idx = allEls.indexOf(el);
        const st = el.getAttribute('style') || '';
        const tag = el.tagName.toLowerCase();
        const subKids = tag === 'g' ? getVisualChildren(el) : [];
        const children = subKids.map((ch, cIdx) => {
          const chIdx = allEls.indexOf(ch);
          const chSt = ch.getAttribute('style') || '';
          return {
            idx: chIdx,
            parentIdx: idx,
            sibIdx: cIdx,
            sibTotal: subKids.length,
            isChild: true,
            label: describeLayerNode(ch),
            hidden: /display\s*:\s*none/i.test(chSt)
          };
        });
        svgLayers.push({
          idx,
          sibIdx,
          sibTotal: svgKids.length,
          isHtml: false,
          label: describeLayerNode(el),
          hidden: /display\s*:\s*none/i.test(st),
          children
        });
      });
    }

    return { htmlLayers, svgLayers };
  }

  function reorderElemByIdx(htmlStr, elemIdx, direction) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return htmlStr;
    const allEls = Array.from(root.querySelectorAll('*'));
    const target = allEls[elemIdx];
    if (!target || !target.parentElement) return htmlStr;
    const parent = target.parentElement;
    const siblings = getVisualChildren(parent);
    const pos = siblings.indexOf(target);
    if (pos < 0) return htmlStr;

    if (direction === 'up' && pos < siblings.length - 1) {
      parent.insertBefore(siblings[pos + 1], target);
    } else if (direction === 'down' && pos > 0) {
      parent.insertBefore(target, siblings[pos - 1]);
    } else if (direction === 'top') {
      parent.appendChild(target);
    } else if (direction === 'bottom' && siblings[0] && siblings[0] !== target) {
      parent.insertBefore(target, siblings[0]);
    }
    return root.innerHTML;
  }

  function deleteElemByIdx(htmlStr, elemIdx) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${sanitizeSvgHtml(htmlStr)}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return htmlStr;
    const allEls = Array.from(root.querySelectorAll('*'));
    const target = allEls[elemIdx];
    if (target) target.remove();
    return root.innerHTML;
  }

  function highlightLayerRowByElemIdx(elemIdx) {
    if (!layerFloatPanel || layerFloatPanel.hidden || !layerFloatBody) return;
    const b = blocks.find((x) => x.id === selectedId);
    if (!b || b.type !== 'svg') return;

    // 若该元素在某个折叠的 <g> 组内，先自动展开该组并重绘图层面板
    const { svgLayers } = getPrimarySvgLayers(b.html);
    let needRerender = false;
    let matchedRowIdx = elemIdx;
    for (const ly of svgLayers) {
      if (ly.idx === elemIdx) break;
      if (ly.children && ly.children.some((c) => c.idx === elemIdx)) {
        if (!expandedLayerGroups.has(ly.idx)) {
          expandedLayerGroups.add(ly.idx);
          needRerender = true;
        }
        break;
      }
    }
    if (needRerender) renderLayerPanel();

    let row = layerFloatBody.querySelector(`.layer-row[data-layer-row-idx="${matchedRowIdx}"]`);
    // 若直接 idx 不在图层表里（例如 <g> 更深层节点或 HTML 内部文字节点），向上回溯到所属图层行
    if (!row) {
      const wrap = canvasList.querySelector(`.block-wrapper[data-id="${b.id}"]`);
      const contentRoot = wrap && wrap.querySelector(':scope > section');
      if (contentRoot) {
        const allEls = Array.from(contentRoot.querySelectorAll('*'));
        let cur = allEls[elemIdx];
        while (cur && cur !== contentRoot) {
          const cIdx = allEls.indexOf(cur);
          const cand = layerFloatBody.querySelector(`.layer-row[data-layer-row-idx="${cIdx}"]`);
          if (cand) {
            row = cand;
            break;
          }
          cur = cur.parentElement;
        }
      }
    }

    layerFloatBody.querySelectorAll('.layer-row.is-active').forEach((r) => r.classList.remove('is-active'));
    if (row) {
      row.classList.add('is-active');
      row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function renderLayerPanel() {
    if (!layerFloatPanel || layerFloatPanel.hidden || !layerFloatBody) return;
    const b = blocks.find((x) => x.id === selectedId);
    if (!b || b.type !== 'svg') {
      layerFloatBody.innerHTML = '<div class="empty-tip">请先选中一个导入的 SVG / HTML 区块。</div>';
      return;
    }
    const { htmlLayers, svgLayers } = getPrimarySvgLayers(b.html);
    if (!htmlLayers.length && !svgLayers.length) {
      layerFloatBody.innerHTML = '<div class="empty-tip">当前区块未检测到可管理的图层。</div>';
      return;
    }

    const renderRow = (ly, isTop, isBottom, isChild) => {
      const hasKids = !isChild && ly.children && ly.children.length > 0;
      const isOpen = hasKids && expandedLayerGroups.has(ly.idx);
      const badge = ly.isHtml ? '<span class="layer-badge html">HTML</span>' : '';
      const expandBtn = hasKids
        ? `<button type="button" class="layer-expand-btn" data-layer-expand="${ly.idx}" title="展开/收起组内子图层">${isOpen ? '▾' : '▸'}</button>`
        : '';
      return `
        <div class="layer-row ${ly.hidden ? 'is-hidden' : ''} ${isChild ? 'is-child' : ''}" data-layer-row-idx="${ly.idx}">
          ${expandBtn}
          ${badge}
          <span class="layer-name" data-layer-locate="${ly.idx}" data-layer-label="${escHtml(ly.label)}" title="点击同时定位画布与右侧属性卡片">${escHtml(ly.label)}</span>
          <div class="layer-ops">
            <button type="button" class="btn ghost tiny" data-layer-move="up" data-layer-idx="${ly.idx}" title="上移一层" ${isTop ? 'disabled' : ''}>↑</button>
            <button type="button" class="btn ghost tiny" data-layer-move="down" data-layer-idx="${ly.idx}" title="下移一层" ${isBottom ? 'disabled' : ''}>↓</button>
            <button type="button" class="btn ghost tiny ${ly.hidden ? 'unhide-pill' : ''}" data-layer-vis="${ly.idx}" data-hidden="${ly.hidden ? '1' : '0'}" title="${ly.hidden ? '点击恢复显示' : '点击隐藏图层'}">${ly.hidden ? '🙈' : '👁'}</button>
            <button type="button" class="btn ghost tiny" data-layer-del="${ly.idx}" title="删除（可撤销）" style="color:#d93829;">🗑</button>
          </div>
        </div>
      `;
    };

    const parts = [];
    // 先渲染外层 HTML 悬浮层（通常叠在 SVG 之上）
    if (htmlLayers.length) {
      const dispHtml = [...htmlLayers].reverse();
      dispHtml.forEach((ly, i) => {
        parts.push(renderRow(ly, i === 0, i === dispHtml.length - 1, false));
      });
    }
    // 再渲染主 SVG 图层（顶部为最上层），支持展开 <g> 子图层
    if (svgLayers.length) {
      const dispSvg = [...svgLayers].reverse();
      dispSvg.forEach((ly, i) => {
        parts.push(renderRow(ly, i === 0, i === dispSvg.length - 1, false));
        if (ly.children && ly.children.length && expandedLayerGroups.has(ly.idx)) {
          const dispKids = [...ly.children].reverse();
          dispKids.forEach((ch, ci) => {
            parts.push(renderRow(ch, ci === 0, ci === dispKids.length - 1, true));
          });
        }
      });
    }

    layerFloatBody.innerHTML = parts.join('');
  }

  function focusInspectorCardByElemIdx(elemIdx, fallbackLabel) {
    // 在右侧属性面板查找匹配 data-elem-idx 的卡片，自动展开抽屉、高亮滚动，并同步高亮画布与图层面板
    const card = inspector.querySelector(`[data-elem-idx="${elemIdx}"]`);
    if (!card) return false;
    const drawer = card.closest('details.drawer');
    if (drawer) drawer.open = true;
    inspector.querySelectorAll('.card-focused').forEach((c) => c.classList.remove('card-focused'));
    card.classList.add('card-focused');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    highlightElementOnCanvas(selectedId, elemIdx, fallbackLabel);
    highlightLayerRowByElemIdx(elemIdx);
    setTimeout(() => card.classList.remove('card-focused'), 2800);
    return true;
  }

  function renderCanvas() {
    canvasStats.textContent = `${blocks.length} 个区块`;
    if (!blocks.length) {
      canvasList.innerHTML = '<div class="empty-tip" style="text-align:center;">画布为空，从左侧点击添加组件，或顶部导入 SVG / HTML / MD 文件。</div>';
      return;
    }

    canvasList.innerHTML = blocks.map((b, idx) => {
      const sel = b.id === selectedId ? 'selected' : '';
      return `<div class="block-wrapper ${sel}" data-id="${b.id}">
        <div class="block-actions">
          <button type="button" class="blk-btn" data-act="up" data-id="${b.id}" title="上移" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="blk-btn" data-act="down" data-id="${b.id}" title="下移" ${idx === blocks.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="blk-btn" data-act="dup" data-id="${b.id}" title="复制一份">复制</button>
          <button type="button" class="blk-btn del" data-act="del" data-id="${b.id}" title="删除">删除</button>
        </div>
        ${renderBlockToWeChatHtml(b)}
      </div>`;
    }).join('');
  }

  function renderInspector() {
    // 记住当前展开的折叠抽屉，防止加辉光/重绘时抽屉意外收起
    const openDrawerIds = new Set();
    inspector.querySelectorAll('details.drawer[open][data-drawer-id]').forEach((d) => {
      openDrawerIds.add(d.getAttribute('data-drawer-id'));
    });

    const b = blocks.find((x) => x.id === selectedId);
    if (!b) {
      inspector.innerHTML = '<p class="empty-tip">请在中间画布点击任意区块进行编辑。</p>';
      return;
    }

    const commonMargins = `
      <div class="field-grid">
        <div class="field"><label>上间距 (px)</label><input type="number" data-k="marginTop" value="${b.marginTop ?? 0}" /></div>
        <div class="field"><label>下间距 (px)</label><input type="number" data-k="marginBottom" value="${b.marginBottom ?? 0}" /></div>
      </div>`;

    let specific = '';
    if (b.type === 'title') {
      specific = `
        <div class="field"><label>标题文字</label><input type="text" data-k="text" value="${escHtml(b.text)}" /></div>
        <div class="field-grid">
          <div class="field"><label>文字色</label><input type="text" data-k="color" value="${escHtml(b.color)}" /></div>
          <div class="field"><label>强调条色</label><input type="text" data-k="accent" value="${escHtml(b.accent)}" /></div>
        </div>
        <div class="field"><label>对齐方式</label>
          <select data-k="align">
            <option value="left" ${b.align === 'left' ? 'selected' : ''}>左对齐</option>
            <option value="center" ${b.align === 'center' ? 'selected' : ''}>居中</option>
            <option value="right" ${b.align === 'right' ? 'selected' : ''}>右对齐</option>
          </select>
        </div>`;
    } else if (b.type === 'paragraph') {
      specific = `
        <div class="field"><label>正文内容</label><textarea data-k="text">${escHtml(b.text)}</textarea></div>
        <div class="field-grid">
          <div class="field"><label>字号 (px)</label><input type="number" data-k="fontSize" value="${b.fontSize ?? 15}" /></div>
          <div class="field"><label>行高</label><input type="number" step="0.05" data-k="lineHeight" value="${b.lineHeight ?? 1.85}" /></div>
        </div>
        <div class="field-grid">
          <div class="field"><label>文字色</label><input type="text" data-k="color" value="${escHtml(b.color)}" /></div>
          <div class="field"><label>对齐</label>
            <select data-k="align">
              <option value="justify" ${b.align === 'justify' ? 'selected' : ''}>两端对齐</option>
              <option value="left" ${b.align === 'left' ? 'selected' : ''}>左对齐</option>
              <option value="center" ${b.align === 'center' ? 'selected' : ''}>居中</option>
            </select>
          </div>
        </div>`;
    } else if (b.type === 'quote') {
      specific = `
        <div class="field"><label>引用内容</label><textarea data-k="text">${escHtml(b.text)}</textarea></div>
        <div class="field-grid">
          <div class="field"><label>文字色</label><input type="text" data-k="color" value="${escHtml(b.color)}" /></div>
          <div class="field"><label>左边框色</label><input type="text" data-k="accent" value="${escHtml(b.accent)}" /></div>
        </div>`;
    } else if (b.type === 'image') {
      specific = `
        <div class="field"><label>公众号素材库图片 URL（自动转 /0 原图）</label><input type="url" data-k="url" value="${escHtml(b.url)}" placeholder="https://mmbiz.qpic.cn/..." /></div>
        <div class="field"><label>图注（可选）</label><input type="text" data-k="caption" value="${escHtml(b.caption)}" /></div>`;
    } else if (b.type === 'scroll_gallery') {
      const slides = Array.isArray(b.slides) ? b.slides : [];
      const slidesHtml = slides.map((s, idx) => `
        <div class="slide-item" data-slide-idx="${idx}">
          <div class="slide-head">
            <span>第 ${idx + 1} 张</span>
            <div class="slide-actions">
              <button type="button" class="btn ghost tiny" data-slide-act="up" data-sidx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="btn ghost tiny" data-slide-act="down" data-sidx="${idx}" ${idx === slides.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="btn ghost tiny" data-slide-act="del" data-sidx="${idx}" ${slides.length <= 1 ? 'disabled' : ''}>删</button>
            </div>
          </div>
          <div class="slot-row">
            <input type="url" data-slide-field="url" data-sidx="${idx}" value="${escHtml(s.url)}" placeholder="https://mmbiz.qpic.cn/.../0" style="padding:6px 8px;border:1px solid #d7dee8;border-radius:6px;font-size:11.5px;" />
            <input type="text" data-slide-field="caption" data-sidx="${idx}" value="${escHtml(s.caption)}" placeholder="图注（可选）" style="padding:6px 8px;border:1px solid #d7dee8;border-radius:6px;font-size:11.5px;" />
          </div>
        </div>
      `).join('');

      specific = `
        <div class="field-grid">
          <div class="field"><label>单卡宽度 (%)</label><input type="number" min="45" max="100" data-k="cardWidth" value="${b.cardWidth ?? 84}" /></div>
          <div class="field"><label>卡片间距 (px)</label><input type="number" min="0" max="30" data-k="gap" value="${b.gap ?? 10}" /></div>
        </div>
        <div class="field-grid">
          <div class="field"><label>圆角 (px)</label><input type="number" min="0" max="24" data-k="radius" value="${b.radius ?? 8}" /></div>
          <div class="field"><label>滑动提示语</label><input type="text" data-k="hint" value="${escHtml(b.hint)}" /></div>
        </div>
        <div class="sub-box">
          <div class="sub-box-title">
            <span>画廊图片列表（${slides.length} 张）</span>
            <button type="button" id="btnAddSlide" class="btn outline tiny">+ 添加一张</button>
          </div>
          ${slidesHtml}
        </div>`;
    } else if (b.type === 'svg') {
      const slots = extractEditableSlots(b.html);
      const speedVal = b.animSpeed ?? 1;

      const animBoxHtml = slots.animCount > 0
        ? `<div class="sub-box">
            <div class="sub-box-title"><span>动画快慢控制（共 ${slots.animCount} 处动效）</span></div>
            <div class="range-row">
              <input id="animSpeedSlider" type="range" min="0.25" max="3" step="0.05" value="${speedVal}" />
              <span id="animSpeedVal" class="range-val">${Number(speedVal).toFixed(2)}x</span>
            </div>
            <div class="speed-presets">
              <button type="button" class="btn ghost tiny" data-speed="0.5">0.5x 慢速</button>
              <button type="button" class="btn ghost tiny" data-speed="1">1.0x 原速</button>
              <button type="button" class="btn ghost tiny" data-speed="1.5">1.5x 轻快</button>
              <button type="button" class="btn ghost tiny" data-speed="2">2.0x 快速</button>
            </div>
          </div>`
        : '';

      const imgSlotsHtml = slots.images.length
        ? `<div class="sub-box">
            <div class="sub-box-title"><span>图片 / 底图槽位与展示样式（${slots.images.length}）</span></div>
            ${slots.images.map((s, i) => `
              <div class="slot-row" data-elem-idx="${s.idx}">
                <div class="slot-label clickable-head" data-locate-idx="${s.idx}" data-locate-label="${escHtml(s.label)}" title="点击高亮定位底图元素"><span>🎯 ${escHtml(s.label)}</span><span style="color:#d97706;">定位</span></div>
                <div class="slot-input-wrap">
                  <input type="text" data-img-slot="${i}" value="${escHtml(s.value)}" placeholder="粘贴 mmbiz.qpic.cn 原图链接" />
                </div>
                ${s.kind === 'bg-url' ? `
                <div class="slot-mini-bar">
                  <div class="mini-ctrl">
                    <span>展示位置</span>
                    <select data-img-pos="${i}">
                      <option value="center" ${s.bgPos === 'center' ? 'selected' : ''}>居中</option>
                      <option value="top center" ${s.bgPos === 'top center' ? 'selected' : ''}>靠上</option>
                      <option value="bottom center" ${s.bgPos === 'bottom center' ? 'selected' : ''}>靠下</option>
                      <option value="left center" ${s.bgPos === 'left center' ? 'selected' : ''}>靠左</option>
                      <option value="right center" ${s.bgPos === 'right center' ? 'selected' : ''}>靠右</option>
                    </select>
                  </div>
                  <div class="mini-ctrl">
                    <span>缩放模式</span>
                    <select data-img-size="${i}">
                      <option value="cover" ${s.bgSize === 'cover' ? 'selected' : ''}>铺满裁切</option>
                      <option value="contain" ${s.bgSize === 'contain' ? 'selected' : ''}>完整留边</option>
                      <option value="100% auto" ${s.bgSize === '100% auto' ? 'selected' : ''}>宽100%</option>
                    </select>
                  </div>
                  <div class="mini-ctrl">
                    <span>透明度</span>
                    <input type="number" min="0" max="1" step="0.05" data-img-op="${i}" value="${escHtml(s.opacity)}" />
                  </div>
                </div>` : `
                <div class="slot-mini-bar two">
                  <div class="mini-ctrl">
                    <span>图像透明度 (0~1)</span>
                    <input type="number" min="0" max="1" step="0.05" data-img-op="${i}" value="${escHtml(s.opacity)}" />
                  </div>
                </div>`}
              </div>
            `).join('')}
          </div>`
        : '';

      const renderGeomBarHtml = (elemIdx, g) => {
        if (!g) return '';
        if (g.mode === 'box') {
          return `<div class="slot-mini-bar four">
            <div class="mini-ctrl"><span>X</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="x" value="${g.x}" /></div>
            <div class="mini-ctrl"><span>Y</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="y" value="${g.y}" /></div>
            <div class="mini-ctrl"><span>宽 W</span><input type="number" min="1" step="2" data-geom-idx="${elemIdx}" data-geom-field="w" value="${g.w}" /></div>
            <div class="mini-ctrl"><span>高 H</span><input type="number" min="1" step="2" data-geom-idx="${elemIdx}" data-geom-field="h" value="${g.h}" /></div>
          </div>`;
        }
        if (g.mode === 'circle') {
          return `<div class="slot-mini-bar">
            <div class="mini-ctrl"><span>圆心 X</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="x" value="${g.x}" /></div>
            <div class="mini-ctrl"><span>圆心 Y</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="y" value="${g.y}" /></div>
            <div class="mini-ctrl"><span>半径 R</span><input type="number" min="1" step="1" data-geom-idx="${elemIdx}" data-geom-field="r" value="${g.r}" /></div>
          </div>`;
        }
        if (g.mode === 'ellipse') {
          return `<div class="slot-mini-bar four">
            <div class="mini-ctrl"><span>X</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="x" value="${g.x}" /></div>
            <div class="mini-ctrl"><span>Y</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="y" value="${g.y}" /></div>
            <div class="mini-ctrl"><span>横半径</span><input type="number" min="1" step="1" data-geom-idx="${elemIdx}" data-geom-field="w" value="${g.w}" /></div>
            <div class="mini-ctrl"><span>纵半径</span><input type="number" min="1" step="1" data-geom-idx="${elemIdx}" data-geom-field="h" value="${g.h}" /></div>
          </div>`;
        }
        if (g.mode === 'pos') {
          return `<div class="slot-mini-bar two">
            <div class="mini-ctrl"><span>位置 X</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="x" value="${g.x}" /></div>
            <div class="mini-ctrl"><span>位置 Y</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="y" value="${g.y}" /></div>
          </div>`;
        }
        if (g.mode === 'transform') {
          return `<div class="slot-mini-bar">
            <div class="mini-ctrl"><span>偏移 ΔX</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="tx" value="${g.tx}" /></div>
            <div class="mini-ctrl"><span>偏移 ΔY</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="ty" value="${g.ty}" /></div>
            <div class="mini-ctrl"><span>缩放</span><input type="number" min="0.1" max="5" step="0.05" data-geom-idx="${elemIdx}" data-geom-field="scale" value="${g.scale}" /></div>
          </div>`;
        }
        if (g.mode === 'html-pos') {
          return `<div class="slot-mini-bar two">
            <div class="mini-ctrl"><span>水平偏移 X</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="x" value="${g.x}" /></div>
            <div class="mini-ctrl"><span>垂直偏移 Y</span><input type="number" step="2" data-geom-idx="${elemIdx}" data-geom-field="y" value="${g.y}" /></div>
          </div>`;
        }
        return '';
      };

      const renderInlineAnimHtml = (anim) => {
        if (!anim) return '';
        return `
          <div class="inline-anim-bar">
            <div class="inline-anim-head">
              <span>⚡ 独立动画速度（${anim.animTracks}轨）</span>
              <button type="button" class="btn ghost tiny" data-anim-pause-idx="${anim.animTargetIdx}" data-paused="${anim.animPaused ? '1' : '0'}">${anim.animPaused ? '已暂停 · 恢复' : '运行中 · 暂停'}</button>
            </div>
            <div class="range-row">
              <input type="range" min="0.25" max="3" step="0.05" data-anim-target-idx="${anim.animTargetIdx}" value="${anim.animSpeed}" />
              <span class="range-val" data-anim-target-val="${anim.animTargetIdx}">${Number(anim.animSpeed).toFixed(2)}x</span>
            </div>
          </div>`;
      };

      const textDrawerHtml = slots.texts.length
        ? `<details class="drawer" data-drawer-id="text">
            <summary>文字内容与字体样式（${slots.texts.length} 条）</summary>
            <div class="drawer-body">
              ${slots.texts.map((t, i) => `
                <div class="shape-card" data-elem-idx="${t.idx}">
                  <div class="shape-head clickable-head" data-locate-idx="${t.idx}" data-locate-label="${escHtml(t.value.slice(0, 14))}" title="点击同时在画布与图层面板高亮定位">
                    <span>${escHtml(t.label)}</span>
                    <button type="button" class="btn outline tiny" data-locate-btn-idx="${t.idx}" data-locate-label="${escHtml(t.value.slice(0, 14))}" title="高亮画布与图层">🎯 定位</button>
                  </div>
                  <div class="slot-input-wrap" style="margin-bottom:5px;">
                    <input type="text" data-txt-slot="${i}" value="${escHtml(t.value)}" />
                  </div>
                  <div class="slot-mini-bar">
                    <div class="mini-ctrl">
                      <span>字号</span>
                      <input type="number" min="8" max="260" step="1" data-txt-fs="${i}" value="${escHtml(t.fontSize)}" placeholder="px" />
                    </div>
                    <div class="mini-ctrl">
                      <span>颜色</span>
                      <input type="color" data-txt-color="${i}" value="${escHtml(t.color)}" />
                    </div>
                    <div class="mini-ctrl">
                      <span>透明度</span>
                      <input type="number" min="0" max="1" step="0.05" data-txt-op="${i}" value="${escHtml(t.opacity)}" />
                    </div>
                  </div>
                  ${renderGeomBarHtml(t.idx, t.geom)}
                  ${renderInlineAnimHtml(t.anim)}
                </div>
              `).join('')}
            </div>
          </details>`
        : '';

      const shapeDrawerHtml = slots.shapes.length
        ? `<details class="drawer" data-drawer-id="shapes">
            <summary>高级修改 · SVG 遮罩、图形与独立动画（${slots.shapes.length} 个）</summary>
            <div class="drawer-body">
              ${slots.shapes.map((sh, i) => `
                <div class="shape-card ${sh.hidden ? 'is-hidden' : ''}" data-elem-idx="${sh.idx}">
                  <div class="shape-head clickable-head" data-locate-idx="${sh.idx}" data-locate-label="${escHtml(sh.label)}" title="点击同时在画布与图层面板高亮定位">
                    <span>#${i + 1} ${escHtml(sh.label)}</span>
                    <div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">
                      <button type="button" class="btn outline tiny" data-locate-btn-idx="${sh.idx}" data-locate-label="${escHtml(sh.label)}" title="高亮画布与图层">🎯 定位</button>
                      <button type="button" class="btn ghost tiny" data-shape-toggle="${i}" data-hidden="${sh.hidden ? '1' : '0'}">${sh.hidden ? '已隐藏 · 显示' : '隐藏'}</button>
                    </div>
                  </div>
                  ${!sh.isGroup ? `
                  <div class="slot-mini-bar">
                    <div class="mini-ctrl">
                      <span>填充色</span>
                      <input type="color" data-shape-fill="${i}" value="${escHtml(sh.fill)}" />
                    </div>
                    <div class="mini-ctrl">
                      <span>描边色</span>
                      <input type="color" data-shape-stroke="${i}" value="${escHtml(sh.stroke)}" />
                    </div>
                    <div class="mini-ctrl">
                      <span>透明度</span>
                      <input type="number" min="0" max="1" step="0.05" data-shape-op="${i}" value="${escHtml(sh.opacity)}" />
                    </div>
                  </div>
                  <div class="slot-mini-bar two">
                    <div class="mini-ctrl">
                      <span>描边宽度</span>
                      <input type="number" min="0" max="20" step="0.5" data-shape-sw="${i}" value="${escHtml(sh.strokeWidth)}" />
                    </div>
                    <div class="mini-ctrl">
                      <span>特效与填充</span>
                      <div style="display:flex;gap:4px;">
                        <button type="button" class="btn outline tiny" data-shape-glow="${i}" style="height:24px;flex:1;" title="添加纯色多层柔光，微信保存不丢失">✨ 加辉光</button>
                        <button type="button" class="btn ghost tiny" data-shape-nofill="${i}" style="height:24px;">去填充</button>
                      </div>
                    </div>
                  </div>` : `
                  <div class="slot-mini-bar two">
                    <div class="mini-ctrl">
                      <span>组合透明度</span>
                      <input type="number" min="0" max="1" step="0.05" data-shape-op="${i}" value="${escHtml(sh.opacity)}" />
                    </div>
                  </div>`}
                  ${renderGeomBarHtml(sh.idx, sh.geom)}
                  ${renderInlineAnimHtml(sh.anim)}
                </div>
              `).join('')}
            </div>
          </details>`
        : '';

      specific = `
        <div class="field"><label>区块备注名</label><input type="text" data-k="label" value="${escHtml(b.label || '自定义 SVG / HTML')}" /></div>
        ${imgSlotsHtml}
        ${animBoxHtml}
        ${textDrawerHtml}
        ${shapeDrawerHtml}
        <details class="drawer" data-drawer-id="source">
          <summary>高级修改 · SVG / HTML 源码</summary>
          <div class="drawer-body">
            <div class="field" style="margin:0;"><textarea id="rawSvgTextarea" class="tall" data-k="html">${escHtml(b.html)}</textarea></div>
          </div>
        </details>`;
    } else if (b.type === 'code') {
      specific = `
        <div class="field"><label>代码块内容（自动附带横向滚动与 #1.8 豁免）</label><textarea class="tall" data-k="code">${escHtml(b.code)}</textarea></div>`;
    } else if (b.type === 'divider') {
      specific = `
        <div class="field"><label>线条颜色</label><input type="text" data-k="color" value="${escHtml(b.color)}" /></div>`;
    }

    inspector.innerHTML = specific + commonMargins;
    openDrawerIds.forEach((id) => {
      const d = inspector.querySelector(`details.drawer[data-drawer-id="${id}"]`);
      if (d) d.open = true;
    });

    // 绑定常规属性
    inspector.querySelectorAll('[data-k]').forEach((input) => {
      const evt = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(evt, () => {
        const key = input.getAttribute('data-k');
        b[key] = key === 'url' ? cleanWxUrl(input.value) : input.value;
        saveState();
        renderCanvas();
        runComplianceAudit();
        scheduleSnapshot();
      });
    });

    // 绑定滑动长图子项事件
    if (b.type === 'scroll_gallery') {
      const addSlideBtn = document.getElementById('btnAddSlide');
      if (addSlideBtn) {
        addSlideBtn.addEventListener('click', () => {
          b.slides.push({ url: 'REPLACE_WITH_WX_IMAGE_URL', caption: `图 ${b.slides.length + 1}` });
          renderAll();
        });
      }
      inspector.querySelectorAll('[data-slide-field]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const idx = Number(inp.getAttribute('data-sidx'));
          const field = inp.getAttribute('data-slide-field');
          if (!b.slides[idx]) return;
          b.slides[idx][field] = field === 'url' ? cleanWxUrl(inp.value) : inp.value;
          saveState();
          renderCanvas();
          runComplianceAudit();
        });
      });
      inspector.querySelectorAll('[data-slide-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-sidx'));
          const act = btn.getAttribute('data-slide-act');
          if (act === 'up' && idx > 0) {
            [b.slides[idx - 1], b.slides[idx]] = [b.slides[idx], b.slides[idx - 1]];
          } else if (act === 'down' && idx < b.slides.length - 1) {
            [b.slides[idx + 1], b.slides[idx]] = [b.slides[idx], b.slides[idx + 1]];
          } else if (act === 'del' && b.slides.length > 1) {
            b.slides.splice(idx, 1);
          }
          renderAll();
        });
      });
    }

    // 绑定导入 HTML/SVG 智能槽位与样式实时编辑
    if (b.type === 'svg') {
      const slots = extractEditableSlots(b.html);
      const rawTa = document.getElementById('rawSvgTextarea');
      const syncHtml = (nextHtml, immediateHistory) => {
        b.html = nextHtml;
        if (rawTa) rawTa.value = b.html;
        saveState();
        renderCanvas();
        renderLayerPanel();
        runComplianceAudit();
        if (immediateHistory) snapshotNow();
        else scheduleSnapshot();
      };

      const speedSlider = document.getElementById('animSpeedSlider');
      const speedLabel = document.getElementById('animSpeedVal');
      const applySpeed = (val) => {
        const sp = Math.max(0.25, Math.min(3, Number(val) || 1));
        b.animSpeed = sp;
        if (speedSlider) speedSlider.value = String(sp);
        if (speedLabel) speedLabel.textContent = `${sp.toFixed(2)}x`;
        syncHtml(applyAnimationSpeedScale(b.html, sp));
      };
      if (speedSlider) {
        speedSlider.addEventListener('input', () => applySpeed(speedSlider.value));
      }
      inspector.querySelectorAll('[data-speed]').forEach((btn) => {
        btn.addEventListener('click', () => applySpeed(btn.getAttribute('data-speed')));
      });

      inspector.querySelectorAll('[data-img-slot]').forEach((inp) => {
        const handleImgUpdate = (normalizeInput) => {
          const s = slots.images[Number(inp.getAttribute('data-img-slot'))];
          if (!s) return;
          const cleaned = cleanWxUrl(inp.value);
          if (normalizeInput && cleaned !== inp.value) inp.value = cleaned;
          if (!cleaned) return;
          syncHtml(applySlotMutation(b.html, s, cleaned));
        };
        inp.addEventListener('input', () => handleImgUpdate(false));
        inp.addEventListener('change', () => handleImgUpdate(true));
      });

      inspector.querySelectorAll('[data-img-pos]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const s = slots.images[Number(sel.getAttribute('data-img-pos'))];
          if (!s) return;
          syncHtml(applySlotMutation(b.html, { idx: s.idx, kind: 'bg-pos' }, sel.value));
        });
      });

      inspector.querySelectorAll('[data-img-size]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const s = slots.images[Number(sel.getAttribute('data-img-size'))];
          if (!s) return;
          syncHtml(applySlotMutation(b.html, { idx: s.idx, kind: 'bg-size' }, sel.value));
        });
      });

      inspector.querySelectorAll('[data-img-op]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const s = slots.images[Number(inp.getAttribute('data-img-op'))];
          if (!s) return;
          syncHtml(applySlotMutation(b.html, { idx: s.idx, kind: 'opacity' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-txt-slot]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const t = slots.texts[Number(inp.getAttribute('data-txt-slot'))];
          if (!t) return;
          syncHtml(applySlotMutation(b.html, { idx: t.idx, kind: 'text' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-txt-fs]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const t = slots.texts[Number(inp.getAttribute('data-txt-fs'))];
          if (!t) return;
          syncHtml(applySlotMutation(b.html, { idx: t.idx, kind: 'font-size' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-txt-color]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const t = slots.texts[Number(inp.getAttribute('data-txt-color'))];
          if (!t) return;
          syncHtml(applySlotMutation(b.html, { idx: t.idx, kind: 'color' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-txt-op]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const t = slots.texts[Number(inp.getAttribute('data-txt-op'))];
          if (!t) return;
          syncHtml(applySlotMutation(b.html, { idx: t.idx, kind: 'opacity' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-shape-fill]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const sh = slots.shapes[Number(inp.getAttribute('data-shape-fill'))];
          if (!sh) return;
          syncHtml(applySlotMutation(b.html, { idx: sh.idx, kind: 'shape-fill' }, inp.value));
        });
      });

      const triggerDualHighlight = (idx, lbl) => {
        highlightElementOnCanvas(b.id, idx, lbl);
        highlightLayerRowByElemIdx(idx);
      };

      inspector.querySelectorAll('[data-locate-idx]').forEach((hdr) => {
        hdr.addEventListener('click', (ev) => {
          if (ev.target.closest('button, input, select')) return;
          const idx = Number(hdr.getAttribute('data-locate-idx'));
          const lbl = hdr.getAttribute('data-locate-label') || '';
          triggerDualHighlight(idx, lbl);
        });
      });

      inspector.querySelectorAll('[data-locate-btn-idx]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const idx = Number(btn.getAttribute('data-locate-btn-idx'));
          const lbl = btn.getAttribute('data-locate-label') || '';
          triggerDualHighlight(idx, lbl);
        });
      });

      inspector.querySelectorAll('[data-anim-target-idx]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const targetIdx = Number(inp.getAttribute('data-anim-target-idx'));
          const sp = Math.max(0.25, Math.min(3, Number(inp.value) || 1));
          inspector.querySelectorAll(`[data-anim-target-val="${targetIdx}"]`).forEach((el) => {
            el.textContent = `${sp.toFixed(2)}x`;
          });
          inspector.querySelectorAll(`[data-anim-target-idx="${targetIdx}"]`).forEach((el) => {
            if (el !== inp) el.value = String(sp);
          });
          syncHtml(applyAnimationSpeedScale(b.html, sp, targetIdx));
        });
      });

      inspector.querySelectorAll('[data-anim-pause-idx]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const targetIdx = Number(btn.getAttribute('data-anim-pause-idx'));
          const nextPaused = btn.getAttribute('data-paused') !== '1';
          btn.setAttribute('data-paused', nextPaused ? '1' : '0');
          btn.textContent = nextPaused ? '已暂停 · 恢复' : '运行中 · 暂停';
          syncHtml(toggleElementAnimationPause(b.html, targetIdx, nextPaused));
        });
      });

      inspector.querySelectorAll('[data-shape-glow]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sh = slots.shapes[Number(btn.getAttribute('data-shape-glow'))];
          if (!sh) return;
          syncHtml(applySlotMutation(b.html, { idx: sh.idx, kind: 'shape-glow' }, sh.fill || sh.stroke || '#8fd0ff'), true);
          showToast('已添加微信安全多层柔光辉光（零 defs）');
          renderInspector();
        });
      });

      inspector.querySelectorAll('[data-shape-nofill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sh = slots.shapes[Number(btn.getAttribute('data-shape-nofill'))];
          if (!sh) return;
          syncHtml(applySlotMutation(b.html, { idx: sh.idx, kind: 'shape-fill' }, 'none'));
          showToast('已将该图形设为无填充');
        });
      });

      inspector.querySelectorAll('[data-shape-stroke]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const sh = slots.shapes[Number(inp.getAttribute('data-shape-stroke'))];
          if (!sh) return;
          syncHtml(applySlotMutation(b.html, { idx: sh.idx, kind: 'shape-stroke' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-shape-sw]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const sh = slots.shapes[Number(inp.getAttribute('data-shape-sw'))];
          if (!sh) return;
          syncHtml(applySlotMutation(b.html, { idx: sh.idx, kind: 'shape-sw' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-shape-op]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const sh = slots.shapes[Number(inp.getAttribute('data-shape-op'))];
          if (!sh) return;
          syncHtml(applySlotMutation(b.html, { idx: sh.idx, kind: 'opacity' }, inp.value));
        });
      });

      inspector.querySelectorAll('[data-geom-idx]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const idx = Number(inp.getAttribute('data-geom-idx'));
          const field = inp.getAttribute('data-geom-field');
          syncHtml(applySlotMutation(b.html, { idx, kind: 'geom', field }, inp.value));
          if (activeHighlight && activeHighlight.blockId === b.id && activeHighlight.elemIdx === idx) {
            highlightElementOnCanvas(b.id, idx, activeHighlight.label, true);
          }
        });
      });

      inspector.querySelectorAll('[data-shape-toggle]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const sh = slots.shapes[Number(btn.getAttribute('data-shape-toggle'))];
          if (!sh) return;
          const nextHidden = btn.getAttribute('data-hidden') !== '1';
          btn.setAttribute('data-hidden', nextHidden ? '1' : '0');
          btn.textContent = nextHidden ? '已隐藏 · 显示' : '显示中 · 隐藏';
          btn.closest('.shape-card')?.classList.toggle('is-hidden', nextHidden);
          syncHtml(applySlotMutation(b.html, { idx: sh.idx, kind: 'shape-toggle' }, nextHidden));
        });
      });
    }
  }

  function renderAll() {
    saveState();
    renderCanvas();
    renderInspector();
    renderLayerPanel();
    runComplianceAudit();
    snapshotNow();
  }

  // 核心：仿秀米富文本复制（text/html ClipboardItem + DOM 选区兜底）
  async function copyRichHtml(html, successMsg) {
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        const blobHtml = new Blob([html], { type: 'text/html' });
        const blobText = new Blob([html], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText })
        ]);
        showToast(successMsg);
        return;
      }
    } catch (_) {}

    copySandbox.innerHTML = html;
    const range = document.createRange();
    range.selectNodeContents(copySandbox);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_) {
      showToast('复制失败，请尝试「导出 HTML」后打开复制');
    }
    sel.removeAllRanges();
    copySandbox.innerHTML = '';
  }

  async function copyPlainText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg || '已复制');
    } catch (_) {
      showToast('复制失败，请手动全选复制');
    }
  }

  function extractFromMarkdown(raw) {
    const m = raw.match(/```(?:html|svg|xml)?\s*([\s\S]*?)```/i);
    return m ? m[1].trim() : raw.trim();
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`已下载 ${name}`);
  }

  // ===== 本地图库渲染与交互 =====
  function renderAssetLibrary() {
    const grid = document.getElementById('assetGrid');
    const countLabel = document.getElementById('assetCountLabel');
    const q = (document.getElementById('assetSearchInput').value || '').trim().toLowerCase();

    const filtered = localAssets.filter((it) => {
      if (!q) return true;
      const hay = `${it.name || ''} ${(it.tags || []).join(' ')} ${it.url || ''}`.toLowerCase();
      return hay.includes(q);
    });

    countLabel.textContent = `${filtered.length} / ${localAssets.length} 条素材`;
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-tip" style="grid-column:1/-1;text-align:center;padding:24px 0;">暂无匹配素材。可在上方手动入库，或在公众号网页右键嗅探自动同步。</div>';
      return;
    }

    grid.innerHTML = filtered.map((it) => {
      const tags = (it.tags || []).map((t) => `<span class="asset-tag">#${escHtml(t)}</span>`).join('');
      return `
        <div class="asset-card" data-aid="${escHtml(it.id)}">
          <div class="asset-thumb"><img src="${escHtml(it.url)}" alt="${escHtml(it.name)}" /></div>
          <div class="asset-info">
            <div class="asset-name" title="${escHtml(it.name)}">${escHtml(it.name || '未命名素材')}</div>
            <div class="asset-tags">${tags}</div>
            <div class="asset-btns">
              <button type="button" class="btn primary tiny" data-asset-act="apply" data-aid="${escHtml(it.id)}">填入当前区块</button>
              <button type="button" class="btn ghost tiny" data-asset-act="copy" data-aid="${escHtml(it.id)}">复制 /0</button>
              <button type="button" class="btn ghost tiny" data-asset-act="del" data-aid="${escHtml(it.id)}">删</button>
            </div>
          </div>
        </div>`;
    }).join('');
  }

  function applyAssetToSelectedBlock(url) {
    const b = blocks.find((x) => x.id === selectedId);
    if (!b) {
      showToast('请先在画布中选中一个区块');
      return;
    }
    const hd = cleanWxUrl(url);
    if (b.type === 'image') {
      b.url = hd;
      renderAll();
      showToast('已填入当前单图卡片！');
    } else if (b.type === 'scroll_gallery') {
      const phIdx = b.slides.findIndex((s) => !s.url || s.url === 'REPLACE_WITH_WX_IMAGE_URL');
      if (phIdx >= 0) {
        b.slides[phIdx].url = hd;
      } else {
        b.slides.push({ url: hd, caption: `图 ${b.slides.length + 1}` });
      }
      renderAll();
      showToast('已填入横向滑动长图！');
    } else if (b.type === 'svg') {
      if (b.html.includes('REPLACE_WITH_WX_IMAGE_URL')) {
        b.html = b.html.replace('REPLACE_WITH_WX_IMAGE_URL', hd);
        renderAll();
        showToast('已替换 SVG/HTML 中的首个底图占位符！');
      } else {
        const slots = extractEditableSlots(b.html);
        if (slots.images.length) {
          b.html = applySlotMutation(b.html, slots.images[0], hd);
          renderAll();
          showToast('已自动替换为当前区块的主底图！');
        } else {
          copyPlainText(hd, '当前区块无图片槽位，已复制 /0 链接');
        }
      }
    } else {
      copyPlainText(hd, '当前区块非图片类，已复制 /0 链接');
    }
  }

  // ===== LLM 微信内嵌代码提示词生成器 =====
  function buildLlmPrompt() {
    const theme = document.getElementById('pTheme').value.trim() || '公众号动态海报';
    const ratio = document.getElementById('pRatio').value;
    const motion = document.getElementById('pMotion').value;
    const style = document.getElementById('pStyle').value.trim();
    const copy = document.getElementById('pCopy').value.trim();
    const slots = document.getElementById('pImageSlots').value;
    const cInline = document.getElementById('cInlineOnly').checked;
    const cNoBase64 = document.getElementById('cNoBase64').checked;
    const cEditable = document.getElementById('cEditableSlots').checked;
    const cPre = document.getElementById('cPreRule').checked;

    const rules = [];
    if (cInline) {
      rules.push('1. 仅输出一个独立的 `<section style="margin:0 auto;max-width:677px;...">` 代码片段；所有样式必须写为内联 `style="..."`，严禁包含 `<script>`、`<style>`、`<html>`/`<body>` 外壳或任何外链 CSS/JS。');
    }
    rules.push('2. 动效必须使用纯 SVG SMIL（`<animate>` / `<animateTransform>`）；若含点击交互，必须同时声明 `begin="click+touchstart"` 兼容手机与电脑端。');
    if (cNoBase64) {
      rules.push('3. 严禁使用 `data:image/...;base64,...` 内嵌底图，也严禁在 `background-image` 中混写 `linear-gradient(...), url(...)`。需要底图时请写在最外层 `<section>` 的内联样式中：`background-image:url(REPLACE_WITH_WX_IMAGE_URL);background-size:100% auto;background-position:top center;background-repeat:no-repeat;`（`url()` 括号内严禁加任何单引号或双引号，否则微信保存草稿会过滤导致海报坍塌）。');
      rules.push('4. 微信保存草稿防遮罩/样式丢失规范（极其重要）：① 全图暗角遮罩与文字半透明底衬卡片【必须用原生 HTML `<section style="background-color:rgba(12,16,14,0.52);border:1px solid rgba(217,184,122,0.4);border-radius:12px;padding:24px 20px;">` 实现】（微信原生支持、保存草稿绝不丢失），正文与落款直接用 HTML `<p>` 写在卡片内；`<svg>` 仅用于纯透明飘雪/星光等矢量装饰。② `<svg>` 内部严禁使用 `id`、`<defs>` 渐变、`<g opacity="0">`、`fill-opacity`、`stroke-opacity`，且 SVG 子元素严禁写 `style="fill:rgba(...)"` 或 `fill="rgba(...)"`——SVG 图形半透明只能写纯十六进制 `fill="#101311"` 搭配标准 `opacity="0.5"` 属性！');
      rules.push('5. 严禁微信必删的标签与现代 CSS 布局：① 严禁使用 `<div>` 标签（所有容器必须用 `<section>`，文字用 `<section>` / `<p>` / `<span>`），且 `style="..."` 内严禁出现任何单引号（如 `font-family:\'Songti SC\'` 必须去掉单引号写成 `font-family:Songti SC,serif`），所有透明度写完整小数（如 `0.8` 而非 `.8`）。② 严禁使用 `position:absolute` / `fixed`、`top/left/right/bottom/inset`、`z-index`、`aspect-ratio`、`display:flex`（微信会清除导致错位塌陷；如需叠加 Logo，请用 `<img src="REPLACE_WITH_WX_IMAGE_URL" style="display:block;width:120px;height:auto;" />` 放在主底图零高 `<section>` 之后，切勿把零高 Logo 写在主 `<svg>` 之前否则会被底图遮盖）。③ 严禁使用 `background-clip:text` + `color:transparent`、`<style>`、`@keyframes`、`animation:`、`text-shadow` 及 `font-size:clamp()` / `vw` 字号（统一使用固定 `px` 字号与纯 SVG SMIL 动效）。');
    }
    if (cEditable) {
      rules.push('5. 为所有主要标题、正文、落款节点添加 `data-wx-editable="text"` 属性，避免把多段文字合并成 `<path>` 轮廓，便于导入「公众号自由排版工坊」后直接可视化改字换图。');
    }
    if (cPre) {
      rules.push('6. 遵守微信公众号编辑器规范：不滥用 `<pre>` 包裹正文（若含代码框必须加 `data-ignore-width` 与 `overflow-x:auto`）；SVG 内部尽量避免全局冲突的 `id`，不出现任何品牌水印或 Logo。');
    }

    const prompt = [
      `请为我生成一段可直接粘贴到微信公众号图文编辑器的内嵌式 HTML/SVG 代码。`,
      ``,
      `【设计需求】`,
      `- 主题与用途：${theme}`,
      `- 画幅与版式：${ratio}`,
      `- 动效与交互：${motion}`,
      `- 视觉风格与配色：${style}`,
      `- 底图槽位数量：${slots} 张`,
      `- 核心文案与落款：`,
      copy,
      ``,
      `【微信公众号硬性兼容约束（请严格遵守）】`,
      ...rules,
      ``,
      `请直接输出最终 HTML 代码块，不要省略任何标签。`
    ].join('\n');

    document.getElementById('promptOutput').value = prompt;
  }

  // ===== 顶栏与画布事件绑定 =====
  document.getElementById('blockLibrary').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const nb = createBlock(btn.getAttribute('data-add'));
    const idx = blocks.findIndex((x) => x.id === selectedId);
    if (idx >= 0) {
      blocks.splice(idx + 1, 0, nb);
    } else {
      blocks.push(nb);
    }
    selectedId = nb.id;
    renderAll();
    showToast('已添加区块');
  });

  canvasList.addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-act]');
    if (actBtn) {
      e.stopPropagation();
      const id = actBtn.getAttribute('data-id');
      const act = actBtn.getAttribute('data-act');
      const idx = blocks.findIndex((x) => x.id === id);
      if (idx < 0) return;

      if (act === 'up' && idx > 0) {
        [blocks[idx - 1], blocks[idx]] = [blocks[idx], blocks[idx - 1]];
      } else if (act === 'down' && idx < blocks.length - 1) {
        [blocks[idx + 1], blocks[idx]] = [blocks[idx], blocks[idx + 1]];
      } else if (act === 'dup') {
        const clone = JSON.parse(JSON.stringify(blocks[idx]));
        clone.id = uid();
        blocks.splice(idx + 1, 0, clone);
        selectedId = clone.id;
      } else if (act === 'del') {
        blocks.splice(idx, 1);
        selectedId = blocks[Math.min(idx, blocks.length - 1)]?.id || null;
      }
      renderAll();
      return;
    }

    const wrap = e.target.closest('.block-wrapper');
    if (wrap) {
      const clickedId = wrap.getAttribute('data-id');
      const isPicking = pickMode || e.altKey;
      const prevId = selectedId;
      selectedId = clickedId;

      if (prevId !== clickedId) {
        renderCanvas();
        renderInspector();
        renderLayerPanel();
      }

      if (isPicking) {
        const b = blocks.find((x) => x.id === selectedId);
        if (b && b.type === 'svg') {
          const freshWrap = canvasList.querySelector(`.block-wrapper[data-id="${selectedId}"]`);
          const contentRoot = freshWrap && freshWrap.querySelector(':scope > section');
          if (contentRoot) {
            const allEls = Array.from(contentRoot.querySelectorAll('*'));
            // 按视觉层级从最上层到最下层扫描命中元素，优先选中最上层可见元素
            const hitStack = typeof document.elementsFromPoint === 'function'
              ? document.elementsFromPoint(e.clientX, e.clientY)
              : [e.target];
            let matched = false;
            for (const hit of hitStack) {
              if (!contentRoot.contains(hit) || hit === contentRoot) continue;
              // 跳过几乎全透明的全屏噪点层，防止挡住下方真正的文字和图形
              const op = parseFloat(hit.getAttribute('opacity') || '1');
              const w = parseFloat(hit.getAttribute('width') || '0');
              const h = parseFloat(hit.getAttribute('height') || '0');
              if (hit.tagName.toLowerCase() === 'rect' && w >= 600 && h >= 600 && op < 0.1) continue;

              let cur = hit;
              while (cur && cur !== contentRoot && cur !== document.body) {
                const idx = allEls.indexOf(cur);
                if (idx >= 0) {
                  const lbl = (cur.textContent || '').trim().slice(0, 12) || `<${cur.tagName.toLowerCase()}>`;
                  if (focusInspectorCardByElemIdx(idx, lbl)) {
                    matched = true;
                    showToast(`已定位最上层元素：${lbl}`);
                    break;
                  }
                }
                cur = cur.parentElement;
              }
              if (matched) break;
            }
            if (!matched) {
              showToast('该子元素未在右侧属性列表，可点开「SVG 源码」抽屉查看');
            }
          }
        }
      } else {
        clearCanvasHighlight();
      }
    }
  });

  if (btnPickElement) {
    btnPickElement.addEventListener('click', () => {
      pickMode = !pickMode;
      btnPickElement.classList.toggle('pick-on', pickMode);
      btnPickElement.innerHTML = pickMode ? '🎯<span>点选中</span>' : '🎯<span>点选</span>';
      phoneStage.classList.toggle('pick-mode', pickMode);
      if (!pickMode) clearCanvasHighlight();
      showToast(pickMode ? '已开启点选：点击画布中的文字、遮罩或图形即可定位右侧与图层' : '已退出画布点选模式');
    });
  }

  document.querySelectorAll('.canvas-float-rail .rail-btn[data-width]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.canvas-float-rail .rail-btn[data-width]').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      phoneStage.style.maxWidth = btn.getAttribute('data-width') + 'px';
      clearCanvasHighlight();
    });
  });

  function applyCanvasZoom(nextZ) {
    canvasZoom = Math.max(0.5, Math.min(1.5, Math.round(nextZ * 100) / 100));
    phoneStage.style.zoom = String(canvasZoom);
    if (canvasZoomVal) canvasZoomVal.textContent = `${Math.round(canvasZoom * 100)}%`;
    if (activeHighlight) {
      highlightElementOnCanvas(activeHighlight.blockId, activeHighlight.elemIdx, activeHighlight.label, true);
    }
  }
  if (btnZoomOut) btnZoomOut.addEventListener('click', () => applyCanvasZoom(canvasZoom - 0.1));
  if (btnZoomIn) btnZoomIn.addEventListener('click', () => applyCanvasZoom(canvasZoom + 0.1));
  if (btnZoomReset) btnZoomReset.addEventListener('click', () => applyCanvasZoom(1));

  document.getElementById('btnAutoFix').addEventListener('click', autoFixAllBlocks);

  document.getElementById('btnCopyAll').addEventListener('click', () => {
    if (!blocks.length) {
      showToast('画布为空');
      return;
    }
    copyRichHtml(buildFullWeChatHtml(), '已复制整篇富文本！去公众号任意位置按 Ctrl+V 即可');
  });

  document.getElementById('btnCopySelected').addEventListener('click', () => {
    const b = blocks.find((x) => x.id === selectedId);
    if (!b) {
      showToast('请先选中一个区块');
      return;
    }
    copyRichHtml(renderBlockToWeChatHtml(b), '已复制当前区块富文本！去公众号 Ctrl+V');
  });

  document.getElementById('importBlockFile').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const snippet = /\.md$/i.test(file.name) ? extractFromMarkdown(content) : content.trim();
      const nb = createBlock('svg');
      nb.label = file.name;
      nb.html = snippet;
      blocks.push(nb);
      selectedId = nb.id;
      renderAll();
      showToast(`已导入 ${file.name}，右侧已自动解析可编辑槽位`);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile('wechat_layout_project.json', JSON.stringify(blocks, null, 2), 'application/json;charset=utf-8');
  });

  document.getElementById('importProjectFile').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]'));
        if (!Array.isArray(parsed)) throw new Error('格式无效');
        blocks = parsed.map((x) => ({ ...x, id: x.id || uid() }));
        selectedId = blocks[0]?.id || null;
        renderAll();
        showToast('工程已恢复');
      } catch (_) {
        showToast('JSON 工程文件格式有误');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });

  document.getElementById('btnExportHtml').addEventListener('click', () => {
    const doc = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>公众号排版导出</title></head><body style="margin:0;padding:16px;background:#f4f5f7;">${buildFullWeChatHtml()}</body></html>`;
    downloadFile('wechat_article_preview.html', doc, 'text/html;charset=utf-8');
  });

  document.getElementById('btnResetDemo').addEventListener('click', () => {
    blocks = DEFAULT_BLOCKS();
    selectedId = blocks[0].id;
    renderAll();
    showToast('已恢复示例模板');
  });

  document.getElementById('btnClearAll').addEventListener('click', () => {
    blocks = [];
    selectedId = null;
    renderAll();
    showToast('已清空画布');
  });

  // 弹窗开关
  document.getElementById('btnOpenAssets').addEventListener('click', () => {
    document.getElementById('assetModal').hidden = false;
    syncAssetsFromChromeStorage(renderAssetLibrary);
  });

  document.getElementById('btnOpenPrompt').addEventListener('click', () => {
    document.getElementById('promptModal').hidden = false;
    buildLlmPrompt();
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-close'));
      if (target) target.hidden = true;
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) bd.hidden = true;
    });
  });

  // 本地图库事件
  document.getElementById('btnAddAsset').addEventListener('click', () => {
    const nameEl = document.getElementById('assetNameInput');
    const urlEl = document.getElementById('assetUrlInput');
    const tagsEl = document.getElementById('assetTagsInput');
    const url = cleanWxUrl(urlEl.value);
    if (!/^https?:\/\//i.test(url)) {
      showToast('请输入有效的图片 URL');
      return;
    }
    const tags = (tagsEl.value || '')
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    localAssets.unshift({
      id: 'a_' + Math.random().toString(36).slice(2, 9),
      name: nameEl.value.trim() || '自定义素材',
      url,
      tags: tags.length ? tags : ['手动添加'],
      createdAt: new Date().toISOString()
    });
    saveAssets();
    nameEl.value = '';
    urlEl.value = '';
    tagsEl.value = '';
    renderAssetLibrary();
    showToast('已存入本地图库（自动转 /0 原图）');
  });

  document.getElementById('assetSearchInput').addEventListener('input', renderAssetLibrary);

  document.getElementById('assetGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-asset-act]');
    if (!btn) return;
    const aid = btn.getAttribute('data-aid');
    const act = btn.getAttribute('data-asset-act');
    const idx = localAssets.findIndex((x) => x.id === aid);
    if (idx < 0) return;
    const item = localAssets[idx];
    if (act === 'copy') {
      copyPlainText(item.url, '已复制高清原图 URL (/0)');
    } else if (act === 'apply') {
      applyAssetToSelectedBlock(item.url);
      document.getElementById('assetModal').hidden = true;
    } else if (act === 'del') {
      localAssets.splice(idx, 1);
      saveAssets();
      renderAssetLibrary();
    }
  });

  // LLM 提示词表单监听
  ['pTheme', 'pRatio', 'pMotion', 'pStyle', 'pCopy', 'pImageSlots', 'cInlineOnly', 'cNoBase64', 'cEditableSlots', 'cPreRule'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const evt = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'change' : 'input';
    el.addEventListener(evt, buildLlmPrompt);
  });

  document.getElementById('btnCopyPrompt').addEventListener('click', () => {
    copyPlainText(document.getElementById('promptOutput').value, '已复制微信专用 LLM 提示词！');
  });

  // 绑定撤销/前进按钮与快捷键
  if (btnUndo) btnUndo.addEventListener('click', undo);
  if (btnRedo) btnRedo.addEventListener('click', redo);

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
      e.preventDefault();
      redo();
    }
  });

  // 绑定悬浮图层管理面板开关、拖动与上下调整事件
  if (btnToggleLayers && layerFloatPanel) {
    btnToggleLayers.addEventListener('click', () => {
      const nextOpen = layerFloatPanel.hidden;
      layerFloatPanel.hidden = !nextOpen;
      btnToggleLayers.classList.toggle('pick-on', nextOpen);
      if (nextOpen) renderLayerPanel();
    });
  }
  if (btnCloseLayers && layerFloatPanel) {
    btnCloseLayers.addEventListener('click', () => {
      layerFloatPanel.hidden = true;
      if (btnToggleLayers) btnToggleLayers.classList.remove('pick-on');
    });
  }

  if (layerFloatHeader && layerFloatPanel) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;
    layerFloatHeader.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      const r = layerFloatPanel.getBoundingClientRect();
      offsetX = e.clientX - r.left;
      offsetY = e.clientY - r.top;
    });
    document.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      layerFloatPanel.style.left = `${Math.max(8, Math.min(window.innerWidth - 120, e.clientX - offsetX))}px`;
      layerFloatPanel.style.top = `${Math.max(58, Math.min(window.innerHeight - 60, e.clientY - offsetY))}px`;
    });
    document.addEventListener('mouseup', () => {
      dragging = false;
    });
  }

  if (layerFloatBody) {
    layerFloatBody.addEventListener('click', (e) => {
      const b = blocks.find((x) => x.id === selectedId);
      if (!b || b.type !== 'svg') return;

      const expBtn = e.target.closest('[data-layer-expand]');
      if (expBtn) {
        const gIdx = Number(expBtn.getAttribute('data-layer-expand'));
        if (expandedLayerGroups.has(gIdx)) expandedLayerGroups.delete(gIdx);
        else expandedLayerGroups.add(gIdx);
        renderLayerPanel();
        return;
      }

      const locEl = e.target.closest('[data-layer-locate]');
      if (locEl) {
        const idx = Number(locEl.getAttribute('data-layer-locate'));
        const lbl = locEl.getAttribute('data-layer-label') || '';
        highlightLayerRowByElemIdx(idx);
        // 同步定位右侧属性卡片（若该图层为容器，自动寻找其首个可编辑子元素卡片）
        let focused = focusInspectorCardByElemIdx(idx, lbl);
        if (!focused) {
          const wrap = canvasList.querySelector(`.block-wrapper[data-id="${b.id}"]`);
          const contentRoot = wrap && wrap.querySelector(':scope > section');
          if (contentRoot) {
            const allEls = Array.from(contentRoot.querySelectorAll('*'));
            const layerNode = allEls[idx];
            if (layerNode) {
              const desc = Array.from(layerNode.querySelectorAll('*'));
              for (const d of desc) {
                const dIdx = allEls.indexOf(d);
                if (dIdx >= 0 && focusInspectorCardByElemIdx(dIdx, lbl)) {
                  focused = true;
                  break;
                }
              }
            }
          }
        }
        highlightElementOnCanvas(b.id, idx, lbl);
        highlightLayerRowByElemIdx(idx);
        return;
      }

      const moveBtn = e.target.closest('[data-layer-move]');
      if (moveBtn) {
        const elemIdx = Number(moveBtn.getAttribute('data-layer-idx'));
        const dir = moveBtn.getAttribute('data-layer-move');
        b.html = reorderElemByIdx(b.html, elemIdx, dir);
        renderAll();
        showToast('已调整图层上下层级');
        return;
      }

      const visBtn = e.target.closest('[data-layer-vis]');
      if (visBtn) {
        const idx = Number(visBtn.getAttribute('data-layer-vis'));
        const nextHidden = visBtn.getAttribute('data-hidden') !== '1';
        b.html = applySlotMutation(b.html, { idx, kind: 'shape-toggle' }, nextHidden);
        renderAll();
        return;
      }

      const delBtn = e.target.closest('[data-layer-del]');
      if (delBtn) {
        const elemIdx = Number(delBtn.getAttribute('data-layer-del'));
        b.html = deleteElemByIdx(b.html, elemIdx);
        clearCanvasHighlight();
        renderAll();
        showToast('已删除图层（可按 Ctrl+Z 撤销）');
      }
    });
  }

  // ===== 画布高亮框直接拖拽移动位置 & 右下角手柄缩放大小 =====
  if (highlightBox && phoneStage) {
    let dragCtx = null;

    highlightBox.addEventListener('mouseenter', () => {
      clearTimeout(highlightElementOnCanvas._t);
    });
    highlightBox.addEventListener('mouseleave', () => {
      if (!isDraggingHighlight && activeHighlight) scheduleHighlightAutoHide();
    });

    highlightBox.addEventListener('mousedown', (e) => {
      if (!activeHighlight) return;
      e.preventDefault();
      e.stopPropagation();
      const b = blocks.find((x) => x.id === activeHighlight.blockId);
      if (!b || b.type !== 'svg') return;

      const liveTarget = activeHighlight.liveTarget;
      if (!liveTarget || !liveTarget.isConnected) return;

      const z = canvasZoom || 1;
      const svgRoot = liveTarget.closest('svg');
      let scaleX = 1 / z;
      let scaleY = 1 / z;
      if (svgRoot) {
        const svgRect = svgRoot.getBoundingClientRect();
        const vb = (svgRoot.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        if (vb.length === 4 && svgRect.width > 0 && svgRect.height > 0) {
          scaleX = vb[2] / svgRect.width;
          scaleY = vb[3] / svgRect.height;
        }
      }

      isDraggingHighlight = true;
      clearTimeout(highlightElementOnCanvas._t);
      const mode = (resizeHandle && (e.target === resizeHandle || resizeHandle.contains(e.target))) ? 'resize' : 'move';
      dragCtx = {
        mode,
        block: b,
        elemIdx: activeHighlight.elemIdx,
        label: activeHighlight.label,
        liveTarget,
        baseHtml: b.html,
        baseGeom: snapshotElBaseGeom(liveTarget),
        startX: e.clientX,
        startY: e.clientY,
        boxLeft: parseFloat(highlightBox.style.left) || 0,
        boxTop: parseFloat(highlightBox.style.top) || 0,
        boxW: parseFloat(highlightBox.style.width) || 40,
        boxH: parseFloat(highlightBox.style.height) || 40,
        scaleX,
        scaleY,
        lastDelta: null
      };
    });

    document.addEventListener('mousemove', (e) => {
      if (!dragCtx) return;
      const z = canvasZoom || 1;
      const rawDx = e.clientX - dragCtx.startX;
      const rawDy = e.clientY - dragCtx.startY;
      const dxPx = rawDx / z;
      const dyPx = rawDy / z;
      const dxSvg = Math.round(rawDx * dragCtx.scaleX * 10) / 10;
      const dySvg = Math.round(rawDy * dragCtx.scaleY * 10) / 10;

      if (dragCtx.mode === 'move') {
        highlightBox.style.left = `${Math.max(0, dragCtx.boxLeft + dxPx)}px`;
        highlightBox.style.top = `${Math.max(0, dragCtx.boxTop + dyPx)}px`;
        const delta = { mode: 'move', dx: dxSvg, dy: dySvg };
        dragCtx.lastDelta = delta;
        applyGeomDeltaToEl(dragCtx.liveTarget, dragCtx.baseGeom, delta);
      } else {
        const nextW = Math.max(16, dragCtx.boxW + dxPx);
        const nextH = Math.max(16, dragCtx.boxH + dyPx);
        highlightBox.style.width = `${nextW}px`;
        highlightBox.style.height = `${nextH}px`;
        const scaleFactor = Math.max(0.15, nextW / Math.max(12, dragCtx.boxW));
        const delta = { mode: 'resize', dx: dxSvg, dy: dySvg, scaleFactor };
        dragCtx.lastDelta = delta;
        applyGeomDeltaToEl(dragCtx.liveTarget, dragCtx.baseGeom, delta);
      }
    });

    document.addEventListener('mouseup', () => {
      if (!dragCtx) return;
      const ctx = dragCtx;
      dragCtx = null;
      isDraggingHighlight = false;
      if (ctx.lastDelta) {
        ctx.block.html = applyElemDeltaToHtml(ctx.baseHtml, ctx.elemIdx, ctx.baseGeom, ctx.lastDelta);
        saveState();
        renderCanvas();
        renderInspector();
        renderLayerPanel();
        runComplianceAudit();
        snapshotNow();
        highlightElementOnCanvas(ctx.block.id, ctx.elemIdx, ctx.label, true);
        showToast(ctx.mode === 'move' ? '已更新元素位置（可按 Ctrl+Z 撤销）' : '已更新元素大小（可按 Ctrl+Z 撤销）');
      } else {
        scheduleHighlightAutoHide();
      }
    });
  }

  syncAssetsFromChromeStorage();
  renderAll();
})();
