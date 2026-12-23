const MENU_COPY_HD = 'wx_sniffer_copy_hd';
const MENU_OPEN_PANEL = 'wx_sniffer_open_panel';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_COPY_HD,
      title: '嗅探并复制高清原图 URL (/0)',
      contexts: ['all'],
      documentUrlPatterns: ['https://mp.weixin.qq.com/*']
    });
    chrome.contextMenus.create({
      id: MENU_OPEN_PANEL,
      title: '打开元素资源嗅探面板',
      contexts: ['all'],
      documentUrlPatterns: ['https://mp.weixin.qq.com/*']
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id || !tab.url || !tab.url.startsWith('https://mp.weixin.qq.com/')) {
    return;
  }
  const action = info.menuItemId === MENU_COPY_HD ? 'copy_hd' : 'open_panel';
  try {
    await chrome.tabs.sendMessage(tab.id, {
      type: 'WX_SNIFFER_TRIGGER',
      action,
      srcUrl: info.srcUrl || ''
    });
  } catch (err) {
    // 若页面刚加载或扩展刚刷新尚未注入内容脚本，则动态补注入后再触发
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content_sniffer.js']
      });
      await chrome.tabs.sendMessage(tab.id, {
        type: 'WX_SNIFFER_TRIGGER',
        action,
        srcUrl: info.srcUrl || ''
      });
    } catch (_) {}
  }
});
