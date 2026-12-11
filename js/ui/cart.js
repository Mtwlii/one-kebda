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
    var t = cart.totals(state.mode);
    var n = cart.count();
    var bar = ui.$('#cartbar');

    ui.$('#cartCount').textContent = n;
    ui.$('#cartTotal').textContent = t.total + ' ' + cur;
    ui.$('#cartSub').textContent = n ? (n === 1 ? T.cartBar.one : T.cartBar.many(n)) : T.cartBar.empty;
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
    var nm = ui.el('div', 'cl-name', line.name);
    var ex = [];
    if (line.opt) ex.push(line.opt);
    if (line.bread) ex.push(line.bread);
    if (ex.length) nm.appendChild(ui.el('small', null, ' - ' + ex.join(' · ')));
    main.appendChild(nm);
    main.appendChild(ui.el('div', 'cl-price', line.qty + ' × ' + line.price + ' ' + cur));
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

  /* ---------- الإجمالي ---------- */
  function renderTotals() {
    var t = cart.totals(state.mode);
    var box = ui.$('#cartTotals');
    box.innerHTML = '';

    box.appendChild(row(T.cart.subtotal, t.sub + ' ' + cur));
    if (t.fee > 0) box.appendChild(row(T.cart.fee, t.fee + ' ' + cur));

    var total = ui.el('div', 'row total');
    total.appendChild(ui.el('span', null, T.cart.total));
    total.appendChild(ui.el('b', null, t.total + ' ' + cur));
    box.appendChild(total);

    var note = cart.payNote(state.mode);
    if (note) box.appendChild(ui.el('div', 'pay-note', note));
  }

  function row(label, value) {
    var r = ui.el('div', 'row');
    r.appendChild(ui.el('span', null, label));
    r.appendChild(ui.el('span', null, value));
    return r;
  }

  /* ---------- ملخص الطلب جوه شاشة البيانات ---------- */
  function renderOrderSum() {
    var t = cart.totals(state.mode);
    var n = cart.count();
    var box = ui.$('#orderSum');
    if (!box) return;
    box.innerHTML = '';

    box.appendChild(row(n === 1 ? T.form.itemsOne : T.form.itemsMany(n), t.sub + ' ' + cur));
    if (t.fee > 0) box.appendChild(row(T.cart.fee, t.fee + ' ' + cur));

    var total = ui.el('div', 'row total');
    total.appendChild(ui.el('span', null, T.cart.total));
    total.appendChild(ui.el('b', null, t.total + ' ' + cur));
    box.appendChild(total);

    var note = cart.payNote(state.mode);
    if (note) box.appendChild(ui.el('div', 'pay-note', note));
  }

  K.ui.cart = { render: render, renderOrderSum: renderOrderSum };

})(window.KEBDA = window.KEBDA || {});
