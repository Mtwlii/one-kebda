/* =========================================================================
   التشغيل — بيركّب الأجزاء على بعضها ويربط زراير الصفحة العامة.
   لو بتضيف جزء جديد: اعمله ملف في js/ أو js/ui/ وحُط السطر بتاعه في
   index.html قبل الملف ده، وبعدين ناديه من هنا.
   ========================================================================= */

(function (K) {
  'use strict';

  var T = K.text;
  var ui = K.ui;
  var cart = K.cart;
  var state = K.state;

  function boot() {
    /* البيانات على الشاشة */
    ui.status.render();
    ui.menu.render();
    ui.menu.init();
    ui.checkout.init();
    ui.memory.init();
    ui.cart.render();

    bindPage();
    bindSheet();

    if (K.analytics) K.analytics.track(K.analytics.steps.siteOpened);
  }

  /* ---------- زراير الصفحة ---------- */
  function bindPage() {
    ui.$('#orderBtn').addEventListener('click', function (e) {
      e.preventDefault();
      ui.$('#menu').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- شيت السلة ---------- */
  function bindSheet() {
    ui.$('#cartBarBtn').addEventListener('click', function () {
      if (K.analytics) K.analytics.track(K.analytics.steps.cartOpened);
      ui.checkout.showView('cart');
      ui.sheet.open('#sheet');
    });

    ui.$('#closeSheet').addEventListener('click', function () { ui.sheet.close('#sheet'); });

    ui.$('#backdrop').addEventListener('click', function () { ui.sheet.closeAll(); });

    ui.$('#toCheckout').addEventListener('click', function () {
      if (!cart.lines().length) { ui.toast(T.errors.emptyCart); return; }
      ui.checkout.showView('checkout');
    });

    ui.$('#backToCart').addEventListener('click', function () {
      ui.checkout.showView('cart');
    });

    ui.$('#clearCart').addEventListener('click', function () {
      if (!cart.lines().length) return;
      if (window.confirm(T.cart.confirmClear)) cart.clear();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      ui.sheet.closeAll();
    });

    /* أي تغيير في السلة بيرسم الشاشات من جديد */
    cart.onChange(function () {
      ui.cart.render();
      if (cart.count() > 0) ui.pop(ui.$('#cartCount'));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})(window.KEBDA = window.KEBDA || {});
