/* =========================================================================
   الإضافات — بتربط الأصناف بالإضافات اللي بتظهر جوه شيت الصنف.

   مفيش أي إضافة ولا سعر مكتوب هنا: الاقتراحات بتتعرّف في js/menu.js على
   مستوى القسم (addons) أو على مستوى الصنف (addons)، والأسعار بتتقرأ من قسم
   «اضافات» نفسه (القسم اللي عليه addonsSource: true). يعني سعر الإضافة
   بيتغيّر من مكان واحد بس.

   شكل الاقتراح في menu.js:
     { id: 'sandwiches', ..., addons: ['مخلل', 'طحينة'], items: [ ... ] }
     { name: 'كبدة اسكندراني', price: 30, addons: [] }   // صنف من غير إضافات

   شرط: الإضافة لازم تكون في قسم الاضافات بسعر واحد (من غير options).
   الإضافة اللي ليها أكتر من سعر (زي «باكت بطاطس» صغير/كبير) بتتجاهل هنا،
   لأنها محتاجة اختيار حجم.
   ========================================================================= */

(function (K) {
  'use strict';

  function sourceSection() {
    var found = null;
    (K.menu || []).forEach(function (sec) { if (sec.addonsSource) found = sec; });
    return found;
  }

  /* كل الإضافات المتاحة: الاسم ← { name, price } */
  function catalog() {
    var out = {};
    var sec = sourceSection();
    if (!sec) return out;
    (sec.items || []).forEach(function (it) {
      if (it.options) return;
      if (typeof it.price !== 'number') return;
      out[it.name] = { name: it.name, price: it.price };
    });
    return out;
  }

  /* اقتراحات صنف معيّن — بتتقرأ من المنيو وقت العرض، مش نسخة تانية */
  function forItem(it) {
    if (!it) return [];
    var sec = (K.menu || [])[it._section] || null;
    var list = (it.addons !== undefined) ? it.addons : ((sec && sec.addons) || []);
    var cat = catalog();
    var out = [];
    (list || []).forEach(function (name) {
      var a = cat[name];
      if (a) out.push({ name: a.name, price: a.price });
    });
    return out;
  }

  K.addons = { catalog: catalog, forItem: forItem, source: sourceSection };

})(window.KEBDA = window.KEBDA || {});
