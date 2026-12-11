/* =========================================================================
   السلة — البيانات بس: الإضافة، الكمية، الحذف، الإجمالي، والحفظ في المتصفح.
   مفيش أي كلام بيتكتب هنا؛ النصوص في strings.js، والرسالة في whatsapp.js.
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var KEY = C.storageKey;
  var cur = C.currency;

  var lines = load();
  var listeners = [];

  /* ---------- فهرسة المنيو: كل صنف بياخد رقم ثابت ---------- */
  var items = {};
  K.menu.forEach(function (sec, si) {
    sec.items.forEach(function (it, ii) {
      it._id = sec.id + ':' + ii;
      it._section = si;
      it._bread = it.bread || sec.bread || null;
      it._secTitle = sec.title;
      items[it._id] = it;
    });
  });

  function item(id) { return items[id]; }

  /* ---------- الحفظ والتحميل ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (l) {
        return l && l.key && typeof l.price === 'number' && l.qty > 0;
      });
    } catch (e) { return []; }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch (e) {}
  }

  function emit() {
    save();
    listeners.forEach(function (fn) { fn(); });
  }

  /* ---------- المفتاح: نفس الصنف + نفس الاختيارات = نفس السطر ---------- */
  function keyOf(itemId, opt, bread) {
    return itemId + '|' + (opt || '') + '|' + (bread || '');
  }

  /* ---------- عمليات السلة ---------- */
  function add(it, sel) {
    sel = sel || {};
    var price = it.price;
    if (sel.opt && it.options) {
      it.options.forEach(function (o) { if (o.label === sel.opt) price = o.price; });
    }
    var key = keyOf(it._id, sel.opt, sel.bread);
    var found = null;
    lines.forEach(function (l) { if (l.key === key) found = l; });

    if (found) {
      found.qty += 1;
    } else {
      lines.push({
        key: key,
        id: it._id,
        sec: it._section,
        name: it.name,
        opt: sel.opt || null,
        bread: sel.bread || null,
        price: price,
        qty: 1
      });
    }
    emit();
    return found || lines[lines.length - 1];
  }

  function changeQty(key, delta) {
    lines.forEach(function (l, i) {
      if (l.key !== key) return;
      l.qty += delta;
      if (l.qty <= 0) lines.splice(i, 1);
    });
    emit();
  }

  function remove(key) {
    lines = lines.filter(function (l) { return l.key !== key; });
    emit();
  }

  function clear() {
    lines = [];
    emit();
  }

  /* ---------- الأرقام ---------- */
  function count() {
    return lines.reduce(function (n, l) { return n + l.qty; }, 0);
  }

  function subtotal() {
    return lines.reduce(function (n, l) { return n + l.price * l.qty; }, 0);
  }

  function fee(mode) {
    if (!C.delivery.enabled || mode !== 'delivery') return 0;
    return Number(C.delivery.fee) || 0;
  }

  function totals(mode) {
    var sub = subtotal();
    var f = fee(mode);
    return { sub: sub, fee: f, total: sub + f };
  }

  /* السطر اللي بيظهر تحت الإجمالي (مش شامل التوصيل) */
  function payNote(mode) {
    if (!C.delivery.enabled || mode !== 'delivery') return '';
    if ((Number(C.delivery.fee) || 0) > 0) return '';
    return C.delivery.note || '';
  }

  /* ---------- وصف السطر ---------- */
  function extras(line) {
    var out = [];
    if (line.opt) out.push(line.opt);
    if (line.bread) out.push(line.bread);
    return out;
  }

  /* اللي بيظهر في السلة: كبدة بالردة - وسط 100 جرام · فينو */
  function label(line) {
    var ex = extras(line);
    return line.name + (ex.length ? ' - ' + ex.join(' · ') : '');
  }

  /* اللي بيتبعت في واتساب: كبدة بالردة (وسط 100 جرام · فينو) */
  function waLabel(line) {
    var ex = extras(line);
    return line.name + (ex.length ? ' (' + ex.join(' · ') + ')' : '');
  }

  /* ---------- تجميع السطور تحت أقسام المنيو بالترتيب ---------- */
  function grouped() {
    var out = [];
    K.menu.forEach(function (sec, si) {
      var secLines = lines.filter(function (l) { return l.sec === si; });
      if (secLines.length) out.push({ title: sec.title, lines: secLines });
    });
    return out;
  }

  function onChange(fn) { listeners.push(fn); }

  K.cart = {
    items: items,
    item: item,
    lines: function () { return lines; },
    add: add,
    changeQty: changeQty,
    remove: remove,
    clear: clear,
    count: count,
    subtotal: subtotal,
    totals: totals,
    payNote: payNote,
    label: label,
    waLabel: waLabel,
    grouped: grouped,
    onChange: onChange,
    currency: function () { return cur; }
  };

})(window.KEBDA = window.KEBDA || {});
