document.getElementById('openStudio').addEventListener('click', () => {
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.runtime && chrome.runtime.getURL) {
    chrome.tabs.create({ url: chrome.runtime.getURL('studio.html') });
  } else {
    window.open('studio.html', '_blank');
  }
});
