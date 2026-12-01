// Pont jeu → arcade, actif seulement quand le jeu tourne dans arcade.html (iframe).
// Manette : Select = aide « ? », Select maintenu 0,7 s = retour au menu. Clavier : « ? » ou F1 = aide, Retour arrière = menu.
(() => {
  if (window.parent === window) return;
  const send = (cmd) => window.parent.postMessage({ arcade: cmd }, '*');
  let down = 0, fired = false;
  const tick = () => {
    const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
    const sel = pads.some((p) => p.buttons[8] && p.buttons[8].pressed);
    const now = performance.now();
    if (sel && !down) { down = now; fired = false; }
    if (sel && !fired && now - down > 700) { fired = true; send('menu'); }
    if (!sel && down) { if (!fired) send('help'); down = 0; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  addEventListener('keydown', (e) => {
    if (e.key === '?' || e.code === 'F1') { e.preventDefault(); send('help'); }
    if (e.code === 'Backspace') { e.preventDefault(); send('menu'); }
  }, true);
})();
