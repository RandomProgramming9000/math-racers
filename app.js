/* Install button and offline use, for when the game runs at its own web address */
{
  const own = window.top === window.self && !window.claude && 'serviceWorker' in navigator && window.isSecureContext;
  const btn = document.getElementById('install'), note = document.getElementById('offline');
  let offer = null;
  if (own) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)
      .then(() => { note.textContent = 'Ready to play offline on this device.'; })
      .catch(() => { note.textContent = 'Offline use is not available in this browser.'; });
    // Ask the browser not to clear saved progress when space runs low
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; btn.hidden = false; });
    addEventListener('appinstalled', () => { offer = null; btn.hidden = true; });
    btn.addEventListener('click', async () => { if (!offer) return; const o = offer; offer = null; btn.hidden = true; o.prompt(); await o.userChoice; });
  }
}
