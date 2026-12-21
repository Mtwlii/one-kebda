/* =========================================================================
   شاشة بيانات الطلب — التوصيل/الاستلام، المنطقة، الحقول، الفحص، إرسال
   واتساب، وشاشة التمام.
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
    renderBranches();
  }

  /* ---------- المنطقة ---------- */
  function areas() { return cart.areas(); }

  function areaById(id) { return cart.area(id); }

  function renderAreas() {
    var sel = ui.$('#fArea');
    var wrap = ui.$('#w-area');
    var list = areas();
    if (!sel || !wrap) return;

    sel.innerHTML = '';
    if (!list.length) {
      /* مفيش مناطق معرّفة: الحقل بيختفي والعنوان التفصيلي لوحده */
      wrap.hidden = true;
      state.area = null;
      return;
    }

    var ph = ui.el('option', null, T.area.ph);
    ph.value = '';
    sel.appendChild(ph);

    list.forEach(function (a) {
      var o = ui.el('option', null, a.name);
      o.value = a.id;
      sel.appendChild(o);
    });

    sel.value = state.area || '';
    updateAreaNote();
  }

  function updateAreaNote() {
    var note = ui.$('#areaNote');
    if (!note) return;
    var a = areaById(state.area);
    var parts = [];
    if (a && a.eta) parts.push(T.area.eta(a.eta));
    if (a && Number(a.fee) > 0) parts.push(T.area.fee(a.fee, C.currency));
    note.textContent = parts.length ? T.area.note(parts) : '';
    note.hidden = !parts.length;
  }

  function setArea(id) {
    state.area = id || null;
    var sel = ui.$('#fArea');
    if (sel && sel.value !== (id || '')) sel.value = id || '';
    updateAreaNote();
    ui.cart.render();
  }

  /* ---------- كارت الفرع (استلام من الفرع) ---------- */
  function fillBranch(box) {
    if (!box) return;
    box.innerHTML = '';

    box.appendChild(ui.el('p', 'bc-title', T.branch.title));
    box.appendChild(ui.el('p', 'bc-addr', C.address));
    box.appendChild(ui.el('p', 'bc-line', T.branch.hours(C.hours.text)));

    var phones = (C.phones || []).join(' · ');
    if (phones) box.appendChild(ui.el('p', 'bc-line', T.branch.phones(phones)));

    var map = ui.el('a', 'btn btn-red btn-block bc-map', T.branch.map);
    map.href = C.mapsUrl || '#';
    map.target = '_blank';
    map.rel = 'noopener';
    box.appendChild(map);
  }

  function renderBranches() {
    var pickup = state.mode === 'pickup';
    var inCheckout = ui.$('#branchCard');
    var inDone = ui.$('#doneBranch');

    if (inCheckout) {
      inCheckout.hidden = !pickup;
      if (pickup) fillBranch(inCheckout);
    }
    if (inDone) {
      inDone.hidden = !pickup;
      if (pickup) fillBranch(inDone);
    }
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
    ui.$('#labelArea').textContent = T.area.label;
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

    var delivery = mode === 'delivery';
    ui.$('#labelAddress').textContent = delivery ? T.form.addressDetail : T.form.addressOptional;

    var areaWrap = ui.$('#w-area');
    if (areaWrap) areaWrap.hidden = !delivery || !areas().length;

    if (!delivery) {
      setErr('address', '');
      setErr('area', '');
    }
    renderBranches();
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
    ['name', 'phone', 'area', 'address'].forEach(function (f) { setErr(f, ''); });
  }

  /* ---------- قراءة الفورم ---------- */
  function values() {
    var a = areaById(state.area);
    return {
      name: ui.$('#fName').value.trim(),
      phone: K.validate.normPhone(ui.$('#fPhone').value),
      area: state.area || '',
      areaName: a ? a.name : '',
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
    renderAreas();

    /* المنطقة المحفوظة على جهاز العميل */
    var saved = (K.customer && K.customer.get()) || {};
    if (saved.area && areaById(saved.area)) setArea(saved.area);

    setMode(state.mode);

    ui.$('#modePills').addEventListener('click', function (e) {
      var b = e.target.closest('.pill-btn');
      if (b) setMode(b.getAttribute('data-mode'));
    });

    var areaSel = ui.$('#fArea');
    if (areaSel) {
      areaSel.addEventListener('change', function () {
        setArea(this.value);
        setErr('area', '');
      });
    }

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

  K.ui.checkout = { init: init, showView: showView, setMode: setMode, setArea: setArea };

})(window.KEBDA = window.KEBDA || {});
