/* =========================================================================
   كل الكلام اللي العميل بيقراه على الموقع. عدّل النص من هنا وبس.

   كل عنصر من المنيو في menu.js. كل رقم/عنوان/موعد في config.js.
   مناطق التوصيل وأسعارها في settings.js.
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;

  K.text = {

    /* ---------- الهيدر ---------- */
    orderNow: 'اطلب دلوقتي',
    call: 'اتصل بينا',
    openNow: 'مفتوح دلوقتي',
    closedNow: 'مقفول دلوقتي',

    /* ---------- السطر تحت الأزرار ---------- */
    orderHint: 'اطلب أونلاين من هنا: اختار من المنيو، اكتب بياناتك، وخلّص طلبك من غير مكالمة.',

    /* ---------- قسم المكان ---------- */
    infoTitle: 'المكان و المواعيد',
    maps: 'افتح الموقع على الخريطة',

    /* ---------- الفوتر ---------- */
    footerNote: 'الأسعار بالجنيه المصري · الطلب بيتم عن طريق واتساب — مفيش تسجيل ولا دفع أونلاين.',

    /* سطر التطوير في آخر الصفحة */
    credit: {
      label: 'تصميم وتطوير: ',
      name: 'متولي محمد',
      url: 'https://metwaly-freelance.vercel.app'
    },

    /* سطر الحقوق تحت سطر التطوير — السنة بتتحسب لوحدها */
    copyright: function () {
      return '© ' + new Date().getFullYear() + ' Eng Metwaly Mohamed';
    },

    /* ---------- عدد الأصناف (جمع عربي صح) ---------- */
    items: function (n) {
      if (n === 1) return 'صنف واحد';
      if (n === 2) return 'صنفين';
      if (n >= 3 && n <= 10) return n + ' أصناف';
      return n + ' صنف';
    },

    /* ---------- سطر الصنف ---------- */
    addAria: function (name) { return 'أضف ' + name; },
    openAria: function (name) { return 'افتح ' + name + ' — اختار الحجم أو الإضافات'; },

    /* ---------- شريط «مميزة» ---------- */
    featured: {
      title: 'مميزة',
      add: 'أضف',
      addAria: function (name) { return 'أضف ' + name + ' للسلة'; }
    },

    /* ---------- البحث والفلترة ---------- */
    search: {
      placeholder: 'دوّر على صنف…',
      clear: 'مسح البحث',
      all: 'الكل',
      emptyTitle: 'مفيش صنف بالاسم ده',
      emptyBody: 'جرّب كلمة تانية، أو امسح البحث ودوس «الكل».',
      count: function (shown, total) { return 'بتبص على ' + shown + ' من ' + total + ' صنف'; },
      top: 'الأعلى'
    },

    /* ---------- العيش ---------- */
    bread: {
      defaultNote: function (b) { return 'العيش: ' + b + ' · بيتغيّر من السلة'; },
      pickLabel: 'العيش:',
      pickAria: function (b) { return 'الإضافة الجاية بعيش ' + b; },
      pickNote: function (b) { return 'الإضافة الجاية بعيش ' + b + ' ✓'; },
      sectionNote: function (b) { return 'الافتراضي ' + b + ' — بيتغيّر من السلة'; },
      toggle: function (b) { return 'العيش: ' + b; },
      changed: function (b) { return 'العيش بقى ' + b + ' ✓'; },
      aria: function (b) { return 'غيّر العيش — دلوقتي ' + b; }
    },

    /* ---------- الإضافات جوه شيت الصنف ---------- */
    addons: {
      title: 'اضافات',
      optional: '(اختياري)',
      minus: function (name) { return 'قلّل ' + name; },
      plus: function (name) { return 'زوّد ' + name; },
      sum: function (total, cur) { return 'الإجمالي: ' + total + ' ' + cur; },
      added: function (name) { return 'اتضافت: ' + name + ' ✓'; },
      removed: function (name) { return 'اتشالت: ' + name; }
    },

    /* ---------- شريط السلة ---------- */
    cartBar: {
      show: 'عرض السلة',
      empty: 'السلة فاضية'
    },

    /* ---------- شيت السلة ---------- */
    cart: {
      title: 'السلة',
      close: 'إغلاق',
      clear: 'فضّي السلة',
      confirmClear: 'تفضي السلة كلها؟',
      empty: 'السلة فاضية — اختار من المنيو وابدأ',
      subtotal: 'المجموع',
      fee: 'التوصيل',
      total: 'الإجمالي',
      addons: 'إضافات:',
      toCheckout: 'متابعة الطلب',
      remove: 'حذف',
      decrease: 'تقليل',
      increase: 'زيادة'
    },

    /* ---------- شيت الاختيار ---------- */
    picker: {
      size: 'الحجم',
      bread: 'العيش',
      add: 'أضف للسلة',
      needBread: 'اختار العيش الأول',
      needSize: 'اختار الحجم الأول'
    },

    /* ---------- المنطقة والتوصيل ---------- */
    area: {
      label: 'المنطقة',
      ph: 'اختار المنطقة',
      note: function (parts) { return parts.join(' · '); },
      eta: function (v) { return 'وقت التوصيل التقريبي: ' + v; },
      fee: function (v, cur) { return 'رسوم التوصيل: ' + v + ' ' + cur; },
      free: 'التوصيل مجاني'
    },

    /* ---------- استلام من الفرع ---------- */
    branch: {
      title: 'استلام من الفرع',
      map: 'افتح موقع الفرع على الخريطة',
      hours: function (v) { return 'المواعيد: ' + v; },
      phones: function (v) { return 'الأرقام: ' + v; }
    },

    /* ---------- فورم الطلب ---------- */
    form: {
      title: 'بيانات الطلب',
      back: 'رجوع',
      name: 'الاسم',
      namePh: 'اسمك',
      phone: 'رقم الموبايل',
      phonePh: '01xxxxxxxxx',
      mode: 'طريقة الاستلام',
      delivery: 'توصيل',
      pickup: 'استلام من الفرع',
      address: 'العنوان',
      addressDetail: 'العنوان التفصيلي',
      addressOptional: 'العنوان (اختياري – لو حابب تدلنا)',
      addressPh: 'الشارع، رقم العمارة، الدور، علامة مميزة',
      notes: 'ملاحظات',
      notesOptional: '(اختياري)',
      notesPh: 'مثلاً: من غير شطة، الساندوتشات سخنة...',
      send: 'إرسال الطلب على واتساب'
    },

    /* ---------- رسايل الخطأ ---------- */
    errors: {
      name: 'اكتب اسمك عشان نعرف ننادي عليك',
      phone: 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015',
      area: 'اختار المنطقة اللي نوصّل لها الأول',
      address: 'اكتب العنوان بالتفصيل عشان الطلب يوصلك',
      emptyCart: 'السلة فاضية'
    },

    toast: { added: 'تمت الإضافة ✓' },

    /* ---------- ذاكرة العميل (اطلب نفس الطلب / مسح بياناتي) ---------- */
    memory: {
      repeat: 'اطلب نفس الطلب',
      repeatSub: function (n, total, cur) { return K.text.items(n) + ' · ' + total + ' ' + cur; },
      clear: 'مسح بياناتي',
      cleared: 'تم مسح بياناتك من الجهاز'
    },

    /* ---------- شاشة التمام ---------- */
    done: {
      title: 'طلبك جاهز في واتساب',
      body: 'افتح واتساب وابعت الرسالة اللي فيها طلبك كله. لو مفتحش معاك، دوس الزرار التاني.',
      reopen: 'افتح واتساب تاني',
      again: 'طلب جديد (فضّي السلة)'
    },

    /* ---------- رسالة واتساب ----------
       {n} رقم السطر، {total} الإجمالي، {cur} العملة */
    wa: {
      divider: '--------------------------',
      header: function (name) { return '*طلب جديد – ' + name + '*'; },
      line: function (n, label, qty, sum, cur) {
        return n + '. ' + label + ' × ' + qty + ' = ' + sum + ' ' + cur;
      },
      addon: function (name, qty, sum, cur) {
        return '   ↳ ' + name + (qty > 1 ? ' × ' + qty : '') + ' = ' + sum + ' ' + cur;
      },
      total: function (total, cur) { return '*الإجمالي: ' + total + ' ' + cur + '*'; },
      warn: '⚠️ ',
      modeLabel: '*طريقة الاستلام:* ',
      modeDelivery: 'توصيل',
      modePickup: 'استلام من الفرع',
      name: '*الاسم:* ',
      phone: '*الموبايل:* ',
      area: '*المنطقة:* ',
      address: '*العنوان:* ',
      notes: '*ملاحظات:* ',
      stamp: function (d) {
        var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
        return '🕒 ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' – ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
      }
    }
  };

})(window.KEBDA = window.KEBDA || {});
