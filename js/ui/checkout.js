/* =========================================================================
   شاشة بيانات الطلب — التوصيل/الاستلام، الحقول، الفحص، إرسال واتساب،
   وشاشة التمام.
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var T = K.text;
  var ui = K.ui;
  var cart = K.cart;
  var state = K.state;

  var VIEWS = { cart: '#cartView', checkout: '#checkoutView', done: '#doneView' };

  /* ---------- التنقل بين شاشات الشيت ---------- */
  function showView(name) {
    Object.keys(VIEWS).forEach(function (k) {
      ui.$(VIEWS[k]).hidden = (k !== name);
    });
    ui.$('#sheet').scrollTop = 0;
    if (name === 'checkout' && K.analytics) K.analytics.track(K.analytics.steps.checkoutOpened);
  }

  /* ---------- النصوص الثابتة في الشاشة ---------- */
  function renderTexts() {
    ui.$('#cartTitle').textContent = T.cart.title;
    ui.$('#clearCart').textContent = T.cart.clear;
    ui.$('#toCheckout').textContent = T.cart.toCheckout;
    ui.$('#cartBarBtn').textContent = T.cartBar.show;

    ui.$('#checkoutTitle').textContent = T.form.title;
    ui.$('#backToCart').setAttribute('aria-label', T.form.back);

    ui.$('#labelName').textContent = T.form.name;
    ui.$('#fName').placeholder = T.form.namePh;
    ui.$('#labelPhone').textContent = T.form.phone;
    ui.$('#fPhone').placeholder = T.form.phonePh;
    ui.$('#labelMode').textContent = T.form.mode;
    ui.$('#modeDelivery').textContent = T.form.delivery;
    ui.$('#modePickup').textContent = T.form.pickup;
    ui.$('#fAddress').placeholder = T.form.addressPh;
    ui.$('#labelNotes').textContent = T.form.notes;
    ui.$('#notesOptional').textContent = T.form.notesOptional;
    ui.$('#fNotes').placeholder = T.form.notesPh;
    ui.$('#sendText').textContent = T.form.send;
    ui.$('#orderNote').textContent = C.orderNote || '';

    ui.$('#doneTitle').textContent = T.done.title;
    ui.$('#doneBody').textContent = T.done.body;
    ui.$('#reopenWa').textContent = T.done.reopen;
    ui.$('#newOrder').textContent = T.done.again;

    /* زرار الإغلاق */
    ui.$('#closeSheet').setAttribute('aria-label', T.cart.close);
  }

  /* ---------- التوصيل / الاستلام ---------- */
  function setMode(mode) {
    state.mode = mode;
    ui.$$('#modePills .pill-btn').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-mode') === mode);
    });
    ui.$('#labelAddress').textContent = mode === 'delivery' ? T.form.address : T.form.addressOptional;
    if (mode === 'pickup') setErr('address', '');
    ui.cart.render();
  }

  /* ---------- رسايل الخطأ ---------- */
  function setErr(field, msg) {
    var wrap = ui.$('#w-' + field);
    if (!wrap) return;
    wrap.classList.toggle('bad', !!msg);
    var p = wrap.querySelector('.err-msg');
    if (p) p.textContent = msg || '';
  }

  function clearErrors() {
    ['name', 'phone', 'address'].forEach(function (f) { setErr(f, ''); });
  }

  /* ---------- قراءة الفورم ---------- */
  function values() {
    return {
      name: ui.$('#fName').value.trim(),
      phone: K.validate.normPhone(ui.$('#fPhone').value),
      address: ui.$('#fAddress').value.trim(),
      notes: ui.$('#fNotes').value.trim(),
      mode: state.mode
    };
  }

  function submit(e) {
    e.preventDefault();

    if (!cart.lines().length) {
      ui.toast(T.errors.emptyCart);
      return;
    }

    var v = values();
    var res = K.validate.order(v, state.mode);
    clearErrors();
    Object.keys(res.errors).forEach(function (f) { setErr(f, res.errors[f]); });

    if (!res.ok) {
      var bad = ui.$('#checkoutView .field.bad');
      if (bad) bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var btn = ui.$('#sendBtn');
    btn.disabled = true;
    setTimeout(function () { btn.disabled = false; }, 1500);

    /* بنفتكر بيانات العميل وآخر طلب على جهازه */
    if (K.ui.memory) K.ui.memory.remember(v);

    if (K.analytics) K.analytics.track(K.analytics.steps.orderSent);
    state.lastWaUrl = K.whatsapp.link(K.whatsapp.build(v));
    window.open(state.lastWaUrl, '_blank');
    showView('done');
  }

  /* ---------- ربط الأحداث ---------- */
  function init() {
    renderTexts();
    setMode(state.mode);

    ui.$('#modePills').addEventListener('click', function (e) {
      var b = e.target.closest('.pill-btn');
      if (b) setMode(b.getAttribute('data-mode'));
    });

    ui.$('#orderForm').addEventListener('submit', submit);

    ui.$('#reopenWa').addEventListener('click', function () {
      if (state.lastWaUrl) window.open(state.lastWaUrl, '_blank');
    });

    ui.$('#newOrder').addEventListener('click', function () {
      cart.clear();
      /* الملاحظات بتخص الطلب اللي راح، مش اللي جاي — بنفضيها وبس */
      ui.$('#fNotes').value = '';
      ui.sheet.close('#sheet');
      showView('cart');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* أي كتابة في الحقل بتشيل رسالة الخطأ */
    ['fName', 'fPhone', 'fAddress'].forEach(function (id) {
      ui.$('#' + id).addEventListener('input', function () {
        var wrap = this.closest('.field');
        if (wrap) wrap.classList.remove('bad');
      });
    });
  }

  K.ui.checkout = { init: init, showView: showView, setMode: setMode };

})(window.KEBDA = window.KEBDA || {});
