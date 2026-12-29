(() => {
  if (window.__WX_SNIFFER_READY__) return;
  window.__WX_SNIFFER_READY__ = true;

  let lastRightClickedEl = null;

  // 记录用户右键点击的确切元素
  document.addEventListener(
    'contextmenu',
    (e) => {
      lastRightClickedEl = e.target;
    },
    true
  );

  // 将微信缩略图路径 (/300, /640 等) 升级为原图 (/0)，并清理转义引号
  function toWeChatHdUrl(rawUrl) {
    if (!rawUrl) return '';
    let url = String(rawUrl)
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

  function extractCssUrls(bgValue) {
    if (!bgValue || bgValue === 'none') return [];
    const out = [];
    const re = /url\(\s*(?:&quot;|["'])?([^"')&]+(?:&[^"')]+)*)(?:&quot;|["'])?\s*\)/gi;
    let m;
    while ((m = re.exec(bgValue)) !== null) {
      const cleaned = m[1].trim();
      if (cleaned && !cleaned.startsWith('data:')) {
        out.push(cleaned);
      }
    }
    return out;
  }

  // 从右键目标元素及其邻近父/子节点嗅探所有真实资源 URL
  function sniffUrlsAround(targetEl, fallbackSrcUrl) {
    const found = new Map();

    function addUrl(url, source) {
      if (!url || typeof url !== 'string') return;
      const clean = url
        .trim()
        .replace(/&quot;/gi, '')
        .replace(/^['"]|['"]$/g, '')
        .replace(/&amp;/gi, '&');
      if (!/^https?:\/\//i.test(clean)) return;
      const hd = toWeChatHdUrl(clean);
      const isWx = clean.includes('mmbiz.qpic.cn') || clean.includes('mmbiz.qlogo.cn');
      if (!found.has(clean)) {
        found.set(clean, {
          raw: clean,
          hd,
          source,
          isWx,
          upgraded: hd !== clean
        });
      }
    }

    if (fallbackSrcUrl) addUrl(fallbackSrcUrl, '右键图片 srcUrl');

    const candidates = [];
    if (targetEl && targetEl.nodeType === 1) {
      let cur = targetEl;
      for (let i = 0; i < 4 && cur && cur !== document.body; i++) {
        candidates.push(cur);
        cur = cur.parentElement;
      }
      // 同时扫描目标元素内部的 img / svg image
      targetEl.querySelectorAll('img, image, [style*="background"]').forEach((child) => {
        if (candidates.length < 40) candidates.push(child);
      });
    }

    for (const node of candidates) {
      if (node.tagName === 'IMG') {
        addUrl(node.getAttribute('data-src'), 'img[data-src]');
        addUrl(node.currentSrc || node.getAttribute('src'), 'img[src]');
      } else if (node.tagName && node.tagName.toLowerCase() === 'image') {
        addUrl(node.getAttribute('href'), 'svg image[href]');
        addUrl(node.getAttribute('xlink:href'), 'svg image[xlink:href]');
      }

      const inlineStyle = node.getAttribute && node.getAttribute('style');
      if (inlineStyle && inlineStyle.includes('url(')) {
        extractCssUrls(inlineStyle).forEach((u) => addUrl(u, 'inline background-image'));
      }

      try {
        const cs = window.getComputedStyle(node);
        if (cs && cs.backgroundImage && cs.backgroundImage.includes('url(')) {
          extractCssUrls(cs.backgroundImage).forEach((u) => addUrl(u, 'computed background-image'));
        }
      } catch (_) {}
    }

    // 微信素材库链接排在最前
    return Array.from(found.values()).sort((a, b) => Number(b.isWx) - Number(a.isWx));
  }


  // 将嗅探到的高清原图自动归档到工坊本地索引图库 (chrome.storage.local)
  function archiveToLocalLibrary(hdUrl, source) {
    if (!hdUrl || typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
    try {
      chrome.storage.local.get(['wx_studio_assets_v1'], (res) => {
        const list = Array.isArray(res && res.wx_studio_assets_v1) ? res.wx_studio_assets_v1 : [];
        if (list.some((it) => it && it.url === hdUrl)) return;
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const label = `嗅探素材_${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
        list.unshift({
          id: 'a_' + Math.random().toString(36).slice(2, 9),
          name: label,
          url: hdUrl,
          tags: ['嗅探', '微信素材库'],
          source: source || 'mp.weixin.qq.com',
          createdAt: now.toISOString()
        });
        chrome.storage.local.set({ wx_studio_assets_v1: list.slice(0, 200) });
      });
    } catch (_) {}
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (__) {}
      ta.remove();
      return ok;
    }
  }

  function showToast(msg, isError = false) {
    const old = document.getElementById('wx-sniffer-toast');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'wx-sniffer-toast';
    el.textContent = msg;
    el.style.cssText = [
      'position:fixed',
      'top:22px',
      'left:50%',
      'transform:translateX(-50%)',
      'z-index:2147483647',
      'padding:10px 18px',
      'border-radius:999px',
      'font-size:13px',
      'line-height:1.4',
      'font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      'color:#ffffff',
      `background:${isError ? '#991b1b' : '#111827'}`,
      'border:1px solid rgba(255,255,255,0.2)',
      'box-shadow:0 12px 32px rgba(0,0,0,0.35)',
      'max-width:85vw',
      'word-break:break-all'
    ].join(';');
    document.body.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 3200);
  }

  function openSnifferPanel(items) {
    const old = document.getElementById('wx-sniffer-panel');
    if (old) old.remove();

    const panel = document.createElement('div');
    panel.id = 'wx-sniffer-panel';
    panel.style.cssText = [
      'position:fixed',
      'right:20px',
      'bottom:20px',
      'width:420px',
      'max-width:calc(100vw - 40px)',
      'max-height:70vh',
      'display:flex',
      'flex-direction:column',
      'z-index:2147483646',
      'background:#12171d',
      'color:#edf2f7',
      'border:1px solid rgba(255,255,255,0.16)',
      'border-radius:12px',
      'box-shadow:0 20px 60px rgba(0,0,0,0.55)',
      'font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif',
      'overflow:hidden'
    ].join(';');

    const header = document.createElement('div');
    header.style.cssText = 'padding:12px 14px;background:#1a222b;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;';
    header.innerHTML = `<span style="font-size:13px;font-weight:600;">元素资源嗅探器（共 ${items.length} 条）</span>`;

    const closeBtn = document.createElement('button');
    closeBtn.textContent = '×';
    closeBtn.style.cssText = 'background:none;border:none;color:#9aa7b8;font-size:20px;line-height:1;cursor:pointer;padding:0 4px;';
    closeBtn.onclick = () => panel.remove();
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.style.cssText = 'padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;';

    if (!items.length) {
      body.innerHTML = '<div style="font-size:12px;color:#94a3b8;line-height:1.6;">未在该元素及相邻节点嗅探到图片或 background-image URL。请直接右键点击图片封面区域再试。</div>';
    } else {
      items.forEach((item) => {
        const card = document.createElement('div');
        card.style.cssText = 'background:#1a222b;border:1px solid rgba(255,255,255,0.1);border-radius:9px;padding:10px;display:flex;flex-direction:column;gap:7px;';

        const top = document.createElement('div');
        top.style.cssText = 'display:flex;align-items:center;gap:8px;';

        const thumb = document.createElement('img');
        thumb.src = item.hd;
        thumb.style.cssText = 'width:46px;height:46px;object-fit:cover;border-radius:6px;background:#0d1217;flex-shrink:0;';
        top.appendChild(thumb);

        const meta = document.createElement('div');
        meta.style.cssText = 'min-width:0;flex:1;';
        const badges = [];
        if (item.isWx) badges.push('<span style="background:#065f46;color:#d1fae5;padding:1px 6px;border-radius:999px;font-size:10px;">微信素材库</span>');
        if (item.upgraded) badges.push('<span style="background:#9a3412;color:#ffedd5;padding:1px 6px;border-radius:999px;font-size:10px;">已升至 /0 原图</span>');
        meta.innerHTML = `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:4px;">${badges.join('')}<span style="color:#94a3b8;font-size:10.5px;">${item.source}</span></div><div style="font-size:10.5px;color:#cbd5e1;word-break:break-all;line-height:1.35;">${item.hd}</div>`;
        top.appendChild(meta);
        card.appendChild(top);

        const btnRow = document.createElement('div');
        btnRow.style.cssText = 'display:flex;gap:6px;';

        const copyHdBtn = document.createElement('button');
        copyHdBtn.textContent = item.upgraded ? '复制高清原图 (/0)' : '复制 URL';
        copyHdBtn.style.cssText = 'flex:1;background:#b23128;border:none;color:#fff;border-radius:6px;padding:6px 8px;font-size:11.5px;cursor:pointer;';
        copyHdBtn.onclick = async () => {
          await copyText(item.hd);
          archiveToLocalLibrary(item.hd, item.source);
          showToast('已复制高清原图 URL (/0) 并同步至本地图库！');
        };
        btnRow.appendChild(copyHdBtn);

        if (item.upgraded) {
          const copyRawBtn = document.createElement('button');
          copyRawBtn.textContent = '复制原链接';
          copyRawBtn.style.cssText = 'background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.16);color:#e2e8f0;border-radius:6px;padding:6px 10px;font-size:11.5px;cursor:pointer;';
          copyRawBtn.onclick = async () => {
            await copyText(item.raw);
            showToast('已复制原始 URL');
          };
          btnRow.appendChild(copyRawBtn);
        }

        const copySvgCssBtn = document.createElement('button');
        copySvgCssBtn.textContent = '复制背景 CSS';
        copySvgCssBtn.style.cssText = 'background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.16);color:#e2e8f0;border-radius:6px;padding:6px 10px;font-size:11.5px;cursor:pointer;';
        copySvgCssBtn.onclick = async () => {
          await copyText(`background-image:url(${item.hd});background-size:100% auto;background-position:top center;background-repeat:no-repeat;`);
          showToast('已复制微信兼容 background-image CSS');
        };
        btnRow.appendChild(copySvgCssBtn);

        card.appendChild(btnRow);
        body.appendChild(card);
      });
    }

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (!msg || msg.type !== 'WX_SNIFFER_TRIGGER') return;
    const items = sniffUrlsAround(lastRightClickedEl, msg.srcUrl);
    if (msg.action === 'copy_hd') {
      if (!items.length) {
        showToast('未嗅探到图片 URL，请右键点击图片卡片或封面区域重试', true);
        return;
      }
      const best = items[0];
      copyText(best.hd).then(() => {
        archiveToLocalLibrary(best.hd, best.source);
        showToast(
          best.upgraded
            ? '已自动升至 /0 高清原图并同步至本地图库！'
            : '已复制纯净图片 URL 并同步至本地图库！'
        );
      });
    } else {
      openSnifferPanel(items);
    }
  });
})();
