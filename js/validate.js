/* =========================================================================
   فحص بيانات الطلب — الاسم، رقم الموبايل، المنطقة، والعنوان.
   كل قواعد الفحص هنا؛ رسايل الخطأ في strings.js تحت text.errors.
   ========================================================================= */

(function (K) {
  'use strict';

  var T = K.text;

  /* بيحوّل أي كتابة لرقم مصري عادي: ٠١٠... أو +2011... أو 11 رقم من غير 0 */
  function normPhone(v) {
    var map = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
    var s = String(v || '')
      .replace(/[٠-٩]/g, function (d) { return map[d]; })
      .replace(/[^0-9+]/g, '');
    if (/^\+?20\d{10}$/.test(s)) s = '0' + s.replace(/^\+?20/, '');
    else if (/^1[0125]\d{8}$/.test(s)) s = '0' + s;
    return s;
  }

  var MOBILE = /^01[0125]\d{8}$/;

  function name(v) {
    return String(v || '').trim().length >= 2 ? '' : T.errors.name;
  }

  function phone(v) {
    return MOBILE.test(normPhone(v)) ? '' : T.errors.phone;
  }

  /* المنطقة مطلوبة في التوصيل بس، وبس لما يكون فيه مناطق معرّفة في settings.js */
  function area(v, mode) {
    if (mode !== 'delivery') return '';
    var list = (K.settings && K.settings.delivery && K.settings.delivery.areas) || [];
    if (!list.length) return '';
    return v ? '' : T.errors.area;
  }

  function address(v, mode) {
    if (mode !== 'delivery') return '';
    return String(v || '').trim().length >= 6 ? '' : T.errors.address;
  }

  /* بيرجع { ok, errors:{name, phone, area, address} } */
  function order(values, mode) {
    var errors = {
      name: name(values.name),
      phone: phone(values.phone),
      area: area(values.area, mode),
      address: address(values.address, mode)
    };
    var ok = !errors.name && !errors.phone && !errors.area && !errors.address;
    return { ok: ok, errors: errors };
  }

  K.validate = {
    normPhone: normPhone,
    name: name,
    phone: phone,
    area: area,
    address: address,
    order: order
  };

})(window.KEBDA = window.KEBDA || {});
