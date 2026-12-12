/* =========================================================================
   واجهة الذاكرة — تملية بيانات العميل في الفورم، زرار «اطلب نفس الطلب»،
   ولينك «مسح بياناتي».
   ========================================================================= */

(function (K) {
  'use strict';

  var T = K.text;
  var ui = K.ui;
  var cart = K.cart;
  var customer = K.customer;
  var lastOrder = K.lastOrder;
  var cur = K.config.currency;

  var FIELDS = { name: '#fName', phone: '#fPhone', address: '#fAddress' };

  /* ---------- تملية الفورم من البيانات المحفوظة ---------- */
  function fillForm() {
    var saved = customer.get();
    Object.keys(FIELDS).forEach(function (key) {
      var input = ui.$(FIELDS[key]);
      if (!input) return;
      if (!input.value && saved[key]) input.value = saved[key];
    });
  }

  function clearForm() {
    Object.keys(FIELDS).forEach(function (key) {
      var input = ui.$(FIELDS[key]);
      if (input) {
        input.value = '';
        var wrap = input.closest('.field');
        if (wrap) wrap.classList.remove('bad');
      }
    });
  }

  /* ---------- زرار «اطلب نفس الطلب» ---------- */
  function renderRepeat() {
    var bar = ui.$('#repeatBar');
    var btn = ui.$('#repeatBtn');
    var clearWrap = ui.$('#clearDataWrap');
    var snapshot = lastOrder.load();

    if (!snapshot) {
      bar.hidden = true;
      btn.innerHTML = '';
    } else {
      bar.hidden = false;
      btn.innerHTML = '';
      btn.appendChild(ui.el('span', null, T.memory.repeat));
      btn.appendChild(ui.el('small', null, T.memory.repeatSub(snapshot.count || snapshot.lines.length, snapshot.total, cur)));
      btn.setAttribute('aria-label', T.memory.repeat);
    }

    if (clearWrap) clearWrap.hidden = !(customer.has() || !!snapshot);
  }

  /* ---------- بيتنادى بعد إرسال الطلب ---------- */
  function remember(values) {
    customer.save(values);
    lastOrder.save();
    renderRepeat();
  }

  function init() {
    ui.$('#clearData').textContent = T.memory.clear;

    ui.$('#repeatBtn').addEventListener('click', function () {
      var restored = lastOrder.restore();
      if (!restored) return;
      ui.toast(T.toast.added);
      fillForm();
      ui.checkout.showView('cart');
      ui.sheet.open('#sheet');
    });

    ui.$('#clearData').addEventListener('click', function () {
      customer.clear();
      lastOrder.clear();
      clearForm();
      renderRepeat();
      ui.toast(T.memory.cleared);
    });

    fillForm();
    renderRepeat();
  }

  K.ui.memory = { init: init, remember: remember, renderRepeat: renderRepeat, fillForm: fillForm };

})(window.KEBDA = window.KEBDA || {});
