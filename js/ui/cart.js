/* =========================================================================
   السلة على الشاشة — الشريط اللي تحت، سطور السلة، الإجمالي، والتنبيه
   «غير شامل التوصيل».
   ========================================================================= */

(function (K) {
  'use strict';

  var T = K.text;
  var ui = K.ui;
  var cart = K.cart;
  var state = K.state;
  var cur = K.config.currency;

  function render() {
    renderBar();
    renderLines();
    renderTotals();
    renderOrderSum();
  }

  /* ---------- الشريط اللي تحت ---------- */
  function renderBar() {
    var t = cart.totals(state.mode, state.area);
    var n = cart.count();
    var bar = ui.$('#cartbar');

    ui.$('#cartCount').textContent = n;
    ui.$('#cartTotal').textContent = t.total + ' ' + cur;
    ui.$('#cartSub').textContent = n ? T.items(n) : T.cartBar.empty;
    bar.classList.toggle('show', n > 0);
    bar.setAttribute('aria-hidden', n ? 'false' : 'true');
  }

  /* ---------- سطور السلة ---------- */
  function renderLines() {
    var box = ui.$('#cartItems');
    box.innerHTML = '';

    if (!cart.lines().length) {
      var empty = ui.el('div', 'empty');
      empty.appendChild(ui.el('span', 'big', '🛒'));
      empty.appendChild(document.createTextNode(T.cart.empty));
      box.appendChild(empty);
      return;
    }

    cart.lines().forEach(function (line) {
      box.appendChild(lineRow(line));
    });
  }

  function lineRow(line) {
    var row = ui.el('div', 'cart-line');

    var main = ui.el('div', 'cl-main');
    main.appendChild(ui.el('div', 'cl-name', line.name));

    /* القسم والحجم في سطر واحد: «ساندوتش · وسط 100 جرام» */
    var meta = [];
    var sec = cart.secLabel(line);
    if (sec) meta.push(sec);
    if (line.opt) meta.push(line.opt);
    if (meta.length) main.appendChild(ui.el('div', 'cl-meta', meta.join(' · ')));

    /* الإضافات: سطر تابع بيوضّح كل إضافة وسعرها */
    if (line.addons && line.addons.length) main.appendChild(addonLine(line));

    main.appendChild(ui.el('div', 'cl-price', line.qty + ' × ' + line.price + ' ' + cur));

    /* العيش: بيتغيّر من هنا لكل سطر لوحده */
    if (line.bread) main.appendChild(breadBtn(line));

    row.appendChild(main);

    row.appendChild(ui.el('div', 'cl-total', (line.qty * line.price) + ' ' + cur));

    var st = ui.el('div', 'stepper');
    var minus = ui.btn(line.qty === 1 ? '🗑' : '−', line.qty === 1 ? 'del' : null, function () {
      if (line.qty === 1) cart.remove(line.key);
      else cart.changeQty(line.key, -1);
    });
    minus.setAttribute('aria-label', line.qty === 1 ? T.cart.remove : T.cart.decrease);

    var plus = ui.btn('+', null, function () { cart.changeQty(line.key, 1); });
    plus.setAttribute('aria-label', T.cart.increase);

    st.appendChild(minus);
    st.appendChild(ui.el('span', null, String(line.qty)));
    st.appendChild(plus);
    row.appendChild(st);

    return row;
  }

  /* «إضافات: مخلل +5 · طحينة ×2 +10» */
  function addonLine(line) {
    var parts = line.addons.map(function (a) {
      return cart.addonLabel(a) + ' +' + (a.price * a.qty);
    });
    var box = ui.el('div', 'cl-addons');
    box.appendChild(ui.el('span', 'cl-addons-label', T.cart.addons));
    box.appendChild(ui.el('span', null, parts.join(' · ')));
    return box;
  }

  /* زرار العيش: فينو ⇄ بلدي على السطر ده بس */
  function breadBtn(line) {
    var opts = cart.breadOptions(line.id);
    var label = T.bread.toggle(line.bread);

    if (opts.length < 2) {
      var plain = ui.el('span', 'cl-bread', label);
      return plain;
    }

    var b = ui.btn('', 'cl-bread');
    b.appendChild(ui.el('span', null, label));
    b.appendChild(ui.el('span', 'swap', '⇄'));
    b.setAttribute('aria-label', T.bread.aria(line.bread));
    b.addEventListener('click', function () {
      var changed = cart.toggleBread(line.key);
      if (changed) ui.toast(T.bread.changed(changed.bread));
    });
    return b;
  }

  /* ---------- الإجمالي ---------- */
  function renderTotals() {
    var t = cart.totals(state.mode, state.area);
    var box = ui.$('#cartTotals');
    box.innerHTML = '';

    box.appendChild(row(T.cart.subtotal, t.sub + ' ' + cur));
    if (t.fee > 0) box.appendChild(row(T.cart.fee, t.fee + ' ' + cur));

    var total = ui.el('div', 'row total');
    total.appendChild(ui.el('span', null, T.cart.total));
    total.appendChild(ui.el('b', null, t.total + ' ' + cur));
    box.appendChild(total);

    var note = cart.payNote(state.mode, state.area);
    if (note && cart.count()) box.appendChild(ui.el('div', 'pay-note', note));
  }

  function row(label, value) {
    var r = ui.el('div', 'row');
    r.appendChild(ui.el('span', null, label));
    r.appendChild(ui.el('span', null, value));
    return r;
  }

  /* ---------- ملخص الطلب جوه شاشة البيانات ---------- */
  function renderOrderSum() {
    var t = cart.totals(state.mode, state.area);
    var n = cart.count();
    var box = ui.$('#orderSum');
    if (!box) return;
    box.innerHTML = '';

    box.appendChild(row(T.items(n), t.sub + ' ' + cur));
    if (t.fee > 0) box.appendChild(row(T.cart.fee, t.fee + ' ' + cur));

    var total = ui.el('div', 'row total');
    total.appendChild(ui.el('span', null, T.cart.total));
    total.appendChild(ui.el('b', null, t.total + ' ' + cur));
    box.appendChild(total);

    var note = cart.payNote(state.mode, state.area);
    if (note) box.appendChild(ui.el('div', 'pay-note', note));
  }

  K.ui.cart = { render: render, renderOrderSum: renderOrderSum };

})(window.KEBDA = window.KEBDA || {});
