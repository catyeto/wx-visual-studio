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
    <rect x="24" y="24" width="702" height="372" fill="none" stroke="#1d252e" stroke-opacity="0.16" stroke-width="1.5"/>
    <text data-wx-editable="text" x="375" y="128" text-anchor="middle" fill="#1d252e" fill-opacity="0.16" font-family="Georgia,serif" font-style="italic" font-size="56" letter-spacing="4">24 Solar Terms</text>
    <text data-wx-editable="text" x="358" y="220" text-anchor="middle" fill="#171e26" font-family="STKaiti,KaiTi,serif" font-size="112" letter-spacing="14">冬至</text>
    <g transform="translate(510,126)">
      <rect x="0" y="0" width="44" height="114" rx="4" fill="#b23128" fill-opacity="0.92"/>
      <text x="22" y="24" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">二</text>
      <text x="22" y="45" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">十</text>
      <text x="22" y="66" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">四</text>
      <text x="22" y="87" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">节</text>
      <text x="22" y="106" text-anchor="middle" fill="#fbf3ee" font-family="STKaiti,serif" font-size="18">气</text>
    </g>
    <text data-wx-editable="text" x="375" y="286" text-anchor="middle" fill="#1d252e" fill-opacity="0.78" font-family="Georgia,serif" font-size="22" letter-spacing="8">WINTER SOLSTICE</text>
    <text data-wx-editable="text" x="375" y="346" text-anchor="middle" fill="#fafcff" fill-opacity="0.95" font-family="STSong,SimSun,serif" font-size="24" letter-spacing="8">岁寒隆冬至 煮饺话团圆</text>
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
        // 2. 清理 url(&quot;...&quot;)
        h = h.replace(/url\(\s*&quot;([^)]+?)&quot;\s*\)/gi, "url('$1')");
        // 3. 升级微信缩略图 /300 或 /640 -> /0
        h = h.replace(/(https?:\/\/mmbiz\.q(?:pic|logo)\.cn\/[^\s"'()]+?)\/(300|640)(\?[^"'()\s]*)?/gi, '$1/0$3');
        // 4. 修复缺少横向滚动的 <pre>
        h = h.replace(/<pre\b(?![^>]*overflow-x)([^>]*)>/gi, '<pre data-ignore-width style="max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;white-space:pre;"$1>');
        if (h !== orig) {
          b.html = h;
          fixedCount++;
        }
      }
    });

    if (fixedCount > 0) {
      renderAll();
      showToast(`已完成 ${fixedCount} 处微信规范自动修复（含 /0 原图升级）`);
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

    if (/url\(\s*&quot;/i.test(full)) {
      items.push({ cls: 'err', msg: '检测到 url(&quot;...&quot;) 转义实体，点「一键自动修复」清理。' });
    }

    if (/mmbiz\.q(?:pic|logo)\.cn\/[^\s"'()]+?\/(300|640)(\?|$|["')])/i.test(full)) {
      items.push({ cls: 'warn', msg: '检测到 /300 或 /640 缩略图链接，容易发糊！点「一键自动修复」升级为 /0 原图。' });
    }

    if (/<style\b/i.test(full)) {
      items.push({ cls: 'warn', msg: '检测到 <style> 标签，微信会剥离样式表，请尽量改为内联 style。' });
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

  // 解析导入 HTML/SVG 中的可编辑图片槽位与文字槽位
  function extractEditableSlots(htmlStr) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${htmlStr || ''}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    const images = [];
    const texts = [];
    if (!root) return { images, texts };

    const allEls = Array.from(root.querySelectorAll('*'));
    allEls.forEach((el, idx) => {
      const tag = el.tagName.toLowerCase();
      // 1. 图片槽位
      if (tag === 'img' && el.hasAttribute('src')) {
        images.push({ idx, kind: 'img-src', label: el.getAttribute('alt') || `图片 <img> #${images.length + 1}`, value: el.getAttribute('src') || '' });
      } else if (tag === 'image') {
        const attr = el.hasAttribute('href') ? 'href' : (el.hasAttribute('xlink:href') ? 'xlink:href' : 'href');
        images.push({ idx, kind: 'svg-image', attr, label: `SVG <image> #${images.length + 1}`, value: el.getAttribute(attr) || '' });
      }
      const st = el.getAttribute('style') || '';
      const bgMatch = st.match(/background-image\s*:\s*[^;]*url\(\s*(?:&quot;|["'])?([^"')]+)(?:&quot;|["'])?\s*\)/i);
      if (bgMatch) {
        images.push({ idx, kind: 'bg-url', label: `背景图 <${tag}> #${images.length + 1}`, value: bgMatch[1] });
      }

      // 2. 文字槽位（优先 data-wx-editable="text"，其次常见纯文本叶节点）
      if (texts.length < 16) {
        const isExplicit = el.getAttribute('data-wx-editable') === 'text';
        const isTextTag = ['text', 'tspan', 'p', 'h1', 'h2', 'h3', 'h4', 'span', 'strong', 'a'].includes(tag);
        if ((isExplicit || isTextTag) && el.children.length === 0) {
          const txt = (el.textContent || '').trim();
          if (txt.length >= 2 && txt.length <= 140) {
            texts.push({ idx, label: isExplicit ? `标记文案 <${tag}>` : `<${tag}>`, value: txt });
          }
        }
      }
    });

    return { images, texts };
  }

  function applySlotMutation(htmlStr, slot, newValue) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__wx_root__">${htmlStr || ''}</div>`, 'text/html');
    const root = doc.getElementById('__wx_root__');
    if (!root) return htmlStr;
    const allEls = Array.from(root.querySelectorAll('*'));
    const el = allEls[slot.idx];
    if (!el) return htmlStr;

    if (slot.kind === 'img-src') {
      el.setAttribute('src', cleanWxUrl(newValue));
    } else if (slot.kind === 'svg-image') {
      el.setAttribute(slot.attr || 'href', cleanWxUrl(newValue));
    } else if (slot.kind === 'bg-url') {
      const cleaned = cleanWxUrl(newValue);
      const st = el.getAttribute('style') || '';
      const updated = st.replace(
        /url\(\s*(?:&quot;|["'])?([^"')]+)(?:&quot;|["'])?\s*\)/i,
        `url('${cleaned}')`
      );
      el.setAttribute('style', updated);
    } else if (slot.kind === 'text') {
      el.textContent = newValue;
    }
    return root.innerHTML;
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
      const imgSlotsHtml = slots.images.length
        ? `<div class="sub-box">
            <div class="sub-box-title"><span>智能识别：图片 / 底图槽位（${slots.images.length}）</span></div>
            ${slots.images.map((s, i) => `
              <div class="slot-row">
                <div class="slot-label"><span>${escHtml(s.label)}</span></div>
                <div class="slot-input-wrap">
                  <input type="text" data-img-slot="${i}" value="${escHtml(s.value)}" placeholder="粘贴 mmbiz.qpic.cn 原图链接" />
                </div>
              </div>
            `).join('')}
          </div>`
        : '';

      const textSlotsHtml = slots.texts.length
        ? `<div class="sub-box">
            <div class="sub-box-title"><span>智能识别：可编辑文案（${slots.texts.length}）</span></div>
            ${slots.texts.map((t, i) => `
              <div class="slot-row">
                <div class="slot-label"><span>${escHtml(t.label)}</span></div>
                <div class="slot-input-wrap">
                  <input type="text" data-txt-slot="${i}" value="${escHtml(t.value)}" />
                </div>
              </div>
            `).join('')}
          </div>`
        : '';

      specific = `
        <div class="field"><label>区块备注名</label><input type="text" data-k="label" value="${escHtml(b.label || '自定义 SVG / HTML')}" /></div>
        ${imgSlotsHtml}
        ${textSlotsHtml}
        <div class="field"><label>SVG / HTML 源码（高级修改）</label><textarea id="rawSvgTextarea" class="tall" data-k="html">${escHtml(b.html)}</textarea></div>`;
    } else if (b.type === 'code') {
      specific = `
        <div class="field"><label>代码块内容（自动附带横向滚动与 #1.8 豁免）</label><textarea class="tall" data-k="code">${escHtml(b.code)}</textarea></div>`;
    } else if (b.type === 'divider') {
      specific = `
        <div class="field"><label>线条颜色</label><input type="text" data-k="color" value="${escHtml(b.color)}" /></div>`;
    }

    inspector.innerHTML = specific + commonMargins;

    // 绑定常规属性
    inspector.querySelectorAll('[data-k]').forEach((input) => {
      const evt = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(evt, () => {
        const key = input.getAttribute('data-k');
        b[key] = key === 'url' ? cleanWxUrl(input.value) : input.value;
        saveState();
        renderCanvas();
        runComplianceAudit();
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

    // 绑定导入 HTML/SVG 智能槽位实时编辑
    if (b.type === 'svg') {
      const slots = extractEditableSlots(b.html);
      const rawTa = document.getElementById('rawSvgTextarea');

      inspector.querySelectorAll('[data-img-slot]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const s = slots.images[Number(inp.getAttribute('data-img-slot'))];
          if (!s) return;
          const cleaned = cleanWxUrl(inp.value);
          inp.value = cleaned;
          b.html = applySlotMutation(b.html, s, cleaned);
          if (rawTa) rawTa.value = b.html;
          saveState();
          renderCanvas();
          runComplianceAudit();
        });
      });

      inspector.querySelectorAll('[data-txt-slot]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const t = slots.texts[Number(inp.getAttribute('data-txt-slot'))];
          if (!t) return;
          b.html = applySlotMutation(b.html, { idx: t.idx, kind: 'text' }, inp.value);
          if (rawTa) rawTa.value = b.html;
          saveState();
          renderCanvas();
          runComplianceAudit();
        });
      });
    }
  }

  function renderAll() {
    saveState();
    renderCanvas();
    renderInspector();
    runComplianceAudit();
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
        copyPlainText(hd, '当前区块无占位符，已自动复制 /0 链接到剪贴板');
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
      rules.push('3. 严禁使用 `data:image/...;base64,...` 内嵌底图，也严禁在 `background-image` 中混写 `linear-gradient(...), url(...)`（渐变遮罩必须放在 SVG `<defs><linearGradient>` + `<rect>` 中）。需要底图的位置请统一使用 `REPLACE_WITH_WX_IMAGE_URL` 占位，且 `background-size:cover;background-position:center;background-repeat:no-repeat;`。');
    }
    if (cEditable) {
      rules.push('4. 为所有主要标题、正文、落款节点添加 `data-wx-editable="text"` 属性，避免把多段文字合并成 `<path>` 轮廓，便于导入「公众号自由排版工坊」后直接可视化改字换图。');
    }
    if (cPre) {
      rules.push('5. 遵守微信公众号编辑器规范：不滥用 `<pre>` 包裹正文（若含代码框必须加 `data-ignore-width` 与 `overflow-x:auto`）；SVG 内部尽量避免全局冲突的 `id`，不出现任何品牌水印或 Logo。');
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
      selectedId = wrap.getAttribute('data-id');
      renderCanvas();
      renderInspector();
    }
  });

  document.querySelectorAll('.width-switch .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.width-switch .pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      phoneStage.style.maxWidth = btn.getAttribute('data-width') + 'px';
    });
  });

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

  syncAssetsFromChromeStorage();
  renderAll();
})();
