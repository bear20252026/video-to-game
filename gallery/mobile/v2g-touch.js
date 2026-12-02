/* v2g-touch — on-screen controls for keyboard-only games. v1.0
 * Injected by gallery/<slug>/game/index.html with data-keys="arrows space enter r p".
 * Maps touches to synthetic KeyboardEvents on the focused element, so the games'
 * existing handlers (window/document keydown) keep working untouched.
 */
(function () {
  if (window.__V2G_TOUCH__) return;
  window.__V2G_TOUCH__ = 1;

  var MQ = window.matchMedia ? matchMedia('(pointer: coarse)') : null;
  var coarse = (MQ && MQ.matches) || (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
  var force = /[?&]touch=1/.test(location.search);
  if (!coarse && !force) return;

  var self = document.currentScript;
  var cfg = {};
  ((self && self.dataset.keys) || 'arrows space enter').split(/\s+/).forEach(function (k) {
    if (k) cfg[k.toLowerCase()] = 1;
  });

  var MAP = {
    arrowleft: ['ArrowLeft', 37], arrowup: ['ArrowUp', 38], arrowright: ['ArrowRight', 39], arrowdown: ['ArrowDown', 40],
    space: [' ', 32], enter: ['Enter', 13], shift: ['Shift', 16], escape: ['Escape', 27],
    keye: ['e', 69], keym: ['m', 77], keyp: ['p', 80], keyr: ['r', 82],
    keyq: ['q', 81], keyc: ['c', 67], keyx: ['x', 88], keyz: ['z', 90]
  };
  var held = {};

  function emit(type, code) {
    var m = MAP[code] || [code, 0];
    var ev;
    try {
      ev = new KeyboardEvent(type, { key: m[0], code: code, keyCode: m[1], which: m[1], bubbles: true, cancelable: true });
    } catch (e) { return; }
    try {
      Object.defineProperty(ev, 'keyCode', { get: function () { return m[1]; } });
      Object.defineProperty(ev, 'which', { get: function () { return m[1]; } });
    } catch (e) {}
    var tgt = document.activeElement || document.body || document;
    tgt.dispatchEvent(ev);
  }

  function press(code, on) {
    if (on) {
      if (held[code]) return;
      held[code] = 1;
      emit('keydown', code);
    } else {
      if (!held[code]) return;
      held[code] = 0;
      emit('keyup', code);
    }
  }

  function releaseAll() {
    Object.keys(held).forEach(function (c) { if (held[c]) press(c, false); });
  }

  var CSS = [
    '.v2gt{position:fixed;inset:0;z-index:2147483000;pointer-events:none;',
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif;',
    '-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}',
    '.v2gt *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    '.v2gt b{pointer-events:auto;position:absolute;display:flex;align-items:center;justify-content:center;',
    'margin:0;padding:0;border:1px solid rgba(255,255,255,.34);color:#fff;background:rgba(12,12,14,.30);',
    '-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);border-radius:999px;',
    'font:600 20px/1 -apple-system,"PingFang SC",sans-serif;letter-spacing:.04em;',
    'touch-action:none;transition:background .08s,transform .08s;text-shadow:0 1px 2px rgba(0,0,0,.35)}',
    '.v2gt b.on{background:rgba(255,255,255,.86);color:#111;transform:scale(.94);text-shadow:none}',
    '.v2gt b small{position:absolute;bottom:6px;font-size:8px;font-weight:500;opacity:.62;letter-spacing:.08em}',
    '.v2gt .pad{position:absolute;left:20px;bottom:calc(22px + env(safe-area-inset-bottom));width:162px;height:162px}',
    '.v2gt .pad b{width:54px;height:54px;font-size:16px}',
    '.v2gt .pad .u{left:54px;top:0}.v2gt .pad .l{left:0;top:54px}.v2gt .pad .r{left:108px;top:54px}.v2gt .pad .d{left:54px;top:108px}',
    '.v2gt .acts{position:absolute;right:22px;bottom:calc(26px + env(safe-area-inset-bottom));width:180px;height:160px}',
    '.v2gt .acts b{width:82px;height:82px;font-size:25px}',
    '.v2gt .acts .a{right:0;bottom:0}.v2gt .acts .bb{right:88px;bottom:70px;width:62px;height:62px;font-size:18px}',
    '.v2gt .side{position:absolute;right:10px;top:46%;transform:translateY(-50%);',
    'display:flex;flex-direction:column;gap:8px;opacity:.9;transition:opacity .6s}',
    '.v2gt .side.dim{opacity:.22}',
    '.v2gt .side b{position:relative;width:34px;height:34px;font-size:13px;background:rgba(12,12,14,.22)}',
    '.v2gt .pill{position:absolute;left:50%;top:calc(50px + env(safe-area-inset-top));transform:translateX(-50%);',
    'pointer-events:auto;padding:8px 15px;border-radius:999px;background:rgba(10,10,12,.55);color:#f2f2f2;',
    'font-size:12px;letter-spacing:.06em;white-space:nowrap;transition:opacity .5s;border:1px solid rgba(255,255,255,.18)}',
    '.v2gt .pill.off{opacity:0;pointer-events:none}',
    'html.v2gt-lock,html.v2gt-lock body{overscroll-behavior:none}'
  ].join('');

  function build() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    document.documentElement.classList.add('v2gt-lock');

    var root = document.createElement('div');
    root.className = 'v2gt';

    var parts = [];

    if (cfg.arrows) {
      parts.push('<div class="pad">' +
        '<b class="u" data-k="ArrowUp">\u25B2</b>' +
        '<b class="l" data-k="ArrowLeft">\u25C0</b>' +
        '<b class="r" data-k="ArrowRight">\u25B6</b>' +
        '<b class="d" data-k="ArrowDown">\u25BC</b></div>');
    }

    var acts = '';
    if (cfg.enter) acts += '<b class="bb" data-k="Enter">B<small>OK</small></b>';
    if (cfg.space) acts += '<b class="a" data-k="Space">A<small>ACT</small></b>';
    if (acts) parts.push('<div class="acts">' + acts + '</div>');

    var side = '';
    side += '<b data-act="fs" title="fullscreen">\u26F6</b>';
    if (cfg.keyr) side += '<b data-k="KeyR" title="restart">\u21BB</b>';
    if (cfg.keyp || cfg.escape) side += '<b data-act="pause" title="pause">\u2016</b>';
    if (cfg.keym) side += '<b data-k="KeyM" title="sound">\u266A</b>';
    if (cfg.shift) side += '<b data-k="ShiftLeft" title="shift">\u21E7</b>';
    parts.push('<div class="side">' + side + '</div>');

    parts.push('<div class="pill">\u89E6\u6478\u64CD\u4F5C \u00B7 \u5DE6\u4E0B\u79FB\u52A8 \u00B7 \u53F3\u4E0B\u52A8\u4F5C</div>');
    root.innerHTML = parts.join('');
    document.body.appendChild(root);

    root.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    function bind(btn) {
      var code = btn.getAttribute('data-k');
      var act = btn.getAttribute('data-act');
      var on = false;

      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        try { if (btn.setPointerCapture) btn.setPointerCapture(e.pointerId); } catch (err) {}
        btn.classList.add('on');
        if (act === 'fs') { toggleFullscreen(); return; }
        if (act === 'pause') {
          press(cfg.keyp ? 'KeyP' : 'Escape', true);
          setTimeout(function () { press(cfg.keyp ? 'KeyP' : 'Escape', false); }, 90);
          return;
        }
        if (code) { on = true; press(code, true); }
      }, { passive: false });

      function up(e) {
        if (e) e.preventDefault();
        btn.classList.remove('on');
        if (code && on) { on = false; press(code, false); }
      }
      btn.addEventListener('pointerup', up, { passive: false });
      btn.addEventListener('pointercancel', up, { passive: false });
      btn.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'mouse') up(null);
      });
    }

    Array.prototype.forEach.call(root.querySelectorAll('b'), bind);

    var side = root.querySelector('.side');
    var dimT = null;
    function dimSoon() {
      clearTimeout(dimT);
      side.classList.remove('dim');
      dimT = setTimeout(function () { side.classList.add('dim'); }, 6000);
    }
    dimSoon();
    document.addEventListener('pointerdown', dimSoon, true);
    document.addEventListener('keydown', dimSoon, true);

    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', function () { if (document.hidden) releaseAll(); });

    var pill = root.querySelector('.pill');
    function fadePill() { pill.classList.add('off'); }
    setTimeout(fadePill, 4200);
    pill.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      toggleFullscreen();
      fadePill();
    });

    // Drag-to-look for games whose camera only reads mousemove / movementX.
    if (cfg.look) {
      var cv = document.querySelector('canvas') || document.body;
      var tracking = false, lx = 0, ly = 0;

      function mouse(type, x, y, dx, dy) {
        var ev;
        try {
          ev = new MouseEvent(type, {
            clientX: x, clientY: y, bubbles: true, cancelable: true, button: 0,
            buttons: type === 'mouseup' ? 0 : 1
          });
        } catch (err) { return; }
        try {
          Object.defineProperty(ev, 'movementX', { get: function () { return dx; } });
          Object.defineProperty(ev, 'movementY', { get: function () { return dy; } });
        } catch (err) {}
        cv.dispatchEvent(ev);
      }

      document.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest && (e.target.closest('.v2gt b') || e.target.closest('.v2gt .pill'))) return;
        tracking = true; lx = e.clientX; ly = e.clientY;
        mouse('mousedown', e.clientX, e.clientY, 0, 0);
      }, true);

      document.addEventListener('pointermove', function (e) {
        if (!tracking) return;
        var dx = e.clientX - lx, dy = e.clientY - ly;
        lx = e.clientX; ly = e.clientY;
        if (!dx && !dy) return;
        mouse('mousemove', e.clientX, e.clientY, dx, dy);
      }, true);

      function stopLook(e) {
        if (!tracking) return;
        tracking = false;
        mouse('mouseup', e.clientX || lx, e.clientY || ly, 0, 0);
      }
      document.addEventListener('pointerup', stopLook, true);
      document.addEventListener('pointercancel', stopLook, true);
    }

    if (window.innerHeight > window.innerWidth) {
      pill.textContent = '\u70B9\u6B64\u5168\u5C4F \u00B7 \u6A2A\u5C4F\u66F4\u597D\u73A9';
      pill.classList.remove('off');
      setTimeout(fadePill, 6000);
    }
  }

  function toggleFullscreen() {
    var el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().then(function () {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(function () {});
        }
      }).catch(function () {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
