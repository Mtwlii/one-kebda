/* =========================================================================
   أدوات الواجهة المشتركة — إنشاء العناصر، الشيتات (اللى بتطلع من تحت)،
   والرسالة السريعة (التوست). مفيش نصوص هنا.
   ========================================================================= */

(function (K) {
  'use strict';

  var ui = K.ui = K.ui || {};

  ui.$ = function (sel, root) { return (root || document).querySelector(sel); };
  ui.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  ui.el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  ui.btn = function (text, cls, onClick) {
    var b = ui.el('button', cls || null, text);
    b.type = 'button';
    if (onClick) b.addEventListener('click', onClick);
    return b;
  };

  ui.pop = function (node) {
    if (!node) return;
    node.classList.remove('pop');
    void node.offsetWidth;
    node.classList.add('pop');
  };

  /* ---------- الشيتات ---------- */
  var open = [];

  function sync() {
    var backdrop = ui.$('#backdrop');
    var any = open.length > 0;
    backdrop.classList.toggle('show', any);
    document.body.classList.toggle('locked', any);
  }

  ui.sheet = {
    open: function (sel) {
      var s = ui.$(sel);
      if (!s) return;
      s.classList.add('show');
      s.setAttribute('aria-hidden', 'false');
      s.scrollTop = 0;
      if (open.indexOf(sel) === -1) open.push(sel);
      sync();
    },
    close: function (sel) {
      var s = ui.$(sel);
      if (!s) return;
      s.classList.remove('show');
      s.setAttribute('aria-hidden', 'true');
      open = open.filter(function (x) { return x !== sel; });
      sync();
    },
    isOpen: function (sel) {
      var s = ui.$(sel);
      return !!s && s.classList.contains('show');
    },
    closeAll: function () {
      open.slice().forEach(function (sel) { ui.sheet.close(sel); });
    }
  };

  /* ---------- التوست ---------- */
  var timer = null;
  ui.toast = function (msg) {
    var t = ui.$('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  };

})(window.KEBDA = window.KEBDA || {});
