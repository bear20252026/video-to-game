// Gamepad → keyboard bridge for the games that only read the keyboard.
// Left stick / d-pad = arrows + WASD, A = Space, B = Shift, X = E, Y = J, LB = Q, RB = Shift, Start = Enter.
// data-mode="coop" on the <script> tag: pad 1 drives WASD, pad 2 drives the arrows.
(() => {
  const mode = (document.currentScript && document.currentScript.dataset.mode) || 'solo';
  const K = {
    ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39], ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40],
    KeyA: ['a', 65], KeyD: ['d', 68], KeyW: ['w', 87], KeyS: ['s', 83],
    Space: [' ', 32], ShiftLeft: ['Shift', 16], KeyE: ['e', 69], KeyJ: ['j', 74], KeyQ: ['q', 81], Enter: ['Enter', 13],
  };
  const down = new Set();
  const send = (type, code) => {
    const [key, keyCode] = K[code];
    const ev = new KeyboardEvent(type, { key, code, keyCode, which: keyCode, bubbles: true, cancelable: true });
    (document.activeElement || document.body || document).dispatchEvent(ev);
  };
  const set = (code, on) => {
    if (on && !down.has(code)) { down.add(code); send('keydown', code); }
    else if (!on && down.has(code)) { down.delete(code); send('keyup', code); }
  };
  const DIRS = {
    solo: [['ArrowLeft', 'KeyA'], ['ArrowRight', 'KeyD'], ['ArrowUp', 'KeyW'], ['ArrowDown', 'KeyS']],
    p1: [['KeyA'], ['KeyD'], ['KeyW'], ['KeyS']],
    p2: [['ArrowLeft'], ['ArrowRight'], ['ArrowUp'], ['ArrowDown']],
  };
  const tick = () => {
    const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
    const want = new Map();
    const on = (code, v) => want.set(code, want.get(code) || v);
    pads.forEach((p, i) => {
      const dirs = mode === 'coop' ? (i === 0 ? DIRS.p1 : i === 1 ? DIRS.p2 : null) : (i === 0 ? DIRS.solo : null);
      if (!dirs) return;
      const b = (n) => !!(p.buttons[n] && p.buttons[n].pressed);
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      const L = ax < -0.4 || b(14), R = ax > 0.4 || b(15), U = ay < -0.4 || b(12), D = ay > 0.4 || b(13);
      [L, R, U, D].forEach((v, k) => dirs[k].forEach((c) => on(c, v)));
      if (mode !== 'coop' || i === 0) {
        on('Space', b(0)); on('ShiftLeft', b(1) || b(5)); on('KeyE', b(2)); on('KeyJ', b(3)); on('KeyQ', b(4)); on('Enter', b(9));
      }
    });
    for (const code of Object.keys(K)) set(code, !!want.get(code));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
