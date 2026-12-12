/* =========================================================================
   قياس بسيط لخطوات الطلب — بيشتغل بس لما Vercel Web Analytics يكون مفعّل
   على المشروع. لو مش مفعّل، كل الدوال دي بتعمل لا حاجة ومفيش أي طلب بيتعمل.
   مفيش كوكيز ولا بيانات شخصية: بنبعت اسم الخطوة وبس.
   ========================================================================= */

(function (K) {
  'use strict';

  /* الخطوات اللي بنقيسها */
  var STEPS = {
    siteOpened: 'site_opened',
    cartOpened: 'cart_opened',
    checkoutOpened: 'checkout_opened',
    orderSent: 'order_sent'
  };

  function enabled() {
    return typeof window.va === 'function';
  }

  function track(step, data) {
    if (!enabled()) return;
    try {
      window.va('event', { name: step, data: data || {} });
    } catch (e) {}
  }

  K.analytics = { track: track, steps: STEPS, enabled: enabled };

})(window.KEBDA = window.KEBDA || {});
