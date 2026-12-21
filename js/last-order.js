/* =========================================================================
   آخر طلب — بيتحفظ على جهاز العميل عشان يقدر يرجّعه للسلة بضغطة واحدة
   («اطلب نفس الطلب»). بيتخزن كوبي من سطور السلة وقت الإرسال.
   ========================================================================= */

(function (K) {
  'use strict';

  var KEY = K.config.storageKey + '.last';
  var cart = K.cart;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !Array.isArray(o.lines) || !o.lines.length) return null;
      return o;
    } catch (e) { return null; }
  }

  function has() { return !!load(); }

  /* بينادي بعد ما الطلب يتبعت */
  function save() {
    var lines = cart.lines().map(function (l) {
      return {
        id: l.id,
        name: l.name,
        opt: l.opt,
        bread: l.bread,
        addons: (l.addons || []).map(function (a) {
          return { name: a.name, price: a.price, qty: a.qty };
        }),
        price: l.price,
        qty: l.qty
      };
    });
    if (!lines.length) return;
    var snapshot = {
      lines: lines,
      total: cart.totals(K.state.mode, K.state.area).total,
      count: cart.count(),
      at: Date.now()
    };
    try { localStorage.setItem(KEY, JSON.stringify(snapshot)); } catch (e) {}
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  /* بيرجّع الأصناف للسلة (بيفضي السلة الأول) وبيرجّع عدد الأصناف اللي رجعت */
  function restore() {
    var snapshot = load();
    if (!snapshot) return 0;
    cart.clear();
    var restored = 0;
    snapshot.lines.forEach(function (line) {
      var item = cart.item(line.id);
      if (!item) return; /* الصنف اتشال من المنيو */
      for (var i = 0; i < (line.qty || 1); i++) {
        cart.add(item, { opt: line.opt, bread: line.bread, addons: line.addons });
        restored += 1;
      }
    });
    return restored;
  }

  K.lastOrder = { save: save, load: load, has: has, clear: clear, restore: restore };

})(window.KEBDA = window.KEBDA || {});
