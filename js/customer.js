/* =========================================================================
   بيانات العميل — الاسم والموبايل والعنوان محفوظين على جهاز العميل نفسه
   (localStorage)، عشان الطلب الجاي يتملى لوحده.
   مفيش أي حاجة بتتبعت للسيرفر: البيانات قاعدة في المتصفح بس.
   ========================================================================= */

(function (K) {
  'use strict';

  var KEY = K.config.storageKey + '.customer';
  var data = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return {};
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return {};
      return {
        name: typeof o.name === 'string' ? o.name : '',
        phone: typeof o.phone === 'string' ? o.phone : '',
        area: typeof o.area === 'string' ? o.area : '',
        address: typeof o.address === 'string' ? o.address : ''
      };
    } catch (e) { return {}; }
  }

  function get() { return data; }

  function has() {
    return !!(data.name || data.phone || data.address);
  }

  function save(values) {
    data = {
      name: (values && values.name) || '',
      phone: (values && values.phone) || '',
      area: (values && values.area) || '',
      address: (values && values.address) || ''
    };
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  function clear() {
    data = {};
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  K.customer = { get: get, has: has, save: save, clear: clear };

})(window.KEBDA = window.KEBDA || {});
