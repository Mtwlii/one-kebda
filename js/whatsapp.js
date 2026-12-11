/* =========================================================================
   رسالة واتساب — بتبني نص الرسالة اللي بتوصل للمطبخ وبتطلع لينك wa.me.
   النصوص كلها في strings.js تحت text.wa، والأرقام في config.js.
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var T = K.text.wa;
  var cur = C.currency;

  /* order = { name, phone, address, notes, mode } */
  function build(order) {
    var out = [];
    out.push(T.header(C.name));

    var n = 0;
    K.cart.grouped().forEach(function (group) {
      out.push('*' + group.title + '*');
      group.lines.forEach(function (l) {
        n += 1;
        out.push(T.line(n, K.cart.waLabel(l), l.qty, l.price * l.qty, cur));
      });
    });

    var t = K.cart.totals(order.mode);
    out.push(T.divider);
    out.push(T.total(t.total, cur));
    var note = K.cart.payNote(order.mode);
    if (note) out.push(T.warn + note);
    out.push(T.divider);

    out.push(T.modeLabel + (order.mode === 'delivery' ? T.modeDelivery : T.modePickup));
    out.push(T.name + order.name);
    out.push(T.phone + order.phone);
    if (order.mode === 'delivery' && order.address) out.push(T.address + order.address);
    if (order.notes) out.push(T.notes + order.notes);
    out.push('');
    out.push(T.stamp(new Date()));
    return out.join('\n');
  }

  function link(message) {
    return 'https://wa.me/' + digits(C.whatsapp) + '?text=' + encodeURIComponent(message);
  }

  function digits(v) { return String(v || '').replace(/[^0-9]/g, ''); }

  K.whatsapp = { build: build, link: link, digits: digits };

})(window.KEBDA = window.KEBDA || {});
