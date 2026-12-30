/* js/site.js — اتولدت بـ node tools/bundle.mjs (2026-12-30 19:40 UTC).
   عدّل في css/ و js/ وبعدين شغّل الأمر تاني. متعدّلش الملف ده بإيدك. */

/* ===== js/arabic.js ===== */
/* =========================================================================
   تطبيع النص العربي — بيتستخدم في البحث عشان العميل يلاقي الصنف مهما كتبه:
   «كبده» = «كبدة» · «اسكندرانى» = «اسكندراني» · «احمد» = «أحمد» ·
   ومن غير تشكيل ولا تطويل.
   ========================================================================= */

(function (K) {
  'use strict';

  /* التشكيل (فتحة/ضمة/كسرة/سكون/شدّة/تنوين) + التطويل + علامات الوقف الصغيرة */
  var MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function norm(s) {
    return String(s == null ? '' : s)
      .replace(MARKS, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  K.arabic = { norm: norm };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/config.js ===== */
/* =========================================================================
   بيانات المطعم — المكان الوحيد اللي بتتعدل فيه الأرقام والعنوان والمواعيد.
   عدّل هنا وبس، ومحتاجش تلمس أي ملف تاني.
   ========================================================================= */

(function (K) {
  'use strict';

  K.config = {

    /* الاسم زي ما يظهر في الهيدر والفوتر */
    name: 'واحد كبدة',
    nameEn: 'ONE KEBDA',

    /* العنوان */
    address: 'ميت غمر – شارع بورسعيد – بجوار الغول',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=ONE+KEBDA+Mit+Ghamr',

    /* الأرقام اللي بتظهر في قسم «المكان و المواعيد» */
    phones: ['01060645511', '01124247717'],

    /* رقم زرار «اتصل بينا» في أول الصفحة */
    callPhone: '01124247717',

    /* رقم واتساب اللي الطلبات بتروح عليه.
       بالصيغة الدولية، بدون + وبدون 0 في الأول: 01118003006 ← 201118003006 */
    whatsapp: '201118003006',

    /* المواعيد: النص اللي بيتعرض + ساعة الفتح والقفل (24 ساعة).
       لو القفل بعد منتصف الليل خلي close أصغر من open (مثال: 14 و 2). */
    hours: {
      text: 'يومياً من 2 الظهر لحد 2 بعد منتصف الليل',
      open: 14,
      close: 2
    },

    /* التوصيل: enabled=false يخفي اختيار التوصيل ويسيب الاستلام بس.
       fee = رسوم التوصيل بالجنيه (0 يعني مفيش رسوم بتتضاف على الإجمالي).
       note = السطر اللي بيظهر تحت الإجمالي (سيبه فاضي لو مش عايزه). */
    delivery: {
      enabled: true,
      fee: 0,
      note: 'غير شامل التوصيل'
    },

    /* السطر الصغير تحت زرار الإرسال */
    orderNote: 'هيتفتح واتساب برسالة فيها طلبك كامل — ابعت الرسالة وخلاص.',

    /* العملة اللي بتظهر جنب كل رقم */
    currency: 'ج.م',

    /* العيش الافتراضي: الصنف اللي ليه عيش بيتضاف بتاب واحدة على العيش ده،
       والعميل بيغيّره من سطر السلة (فينو ⇄ بلدي) لكل ساندوتش لوحده. */
    breadDefault: 'فينو',

    /* مفتاح تخزين السلة في متصفح العميل. غيّره لو غيرت شكل بيانات السلة. */
    storageKey: 'onekebda.cart.v3'
  };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/settings.js ===== */
/* =========================================================================
   إعدادات التوصيل — المناطق، رسوم كل منطقة، ووقت التوصيل.

   ⚠️ القيم اللي تحت مؤقتة (placeholders) لحد ما تتبعت الأرقام الحقيقية:
     • أسماء المناطق اللي المطعم بيوصّل لها
     • رسوم التوصيل لكل منطقة  (fee)
     • وقت التوصيل التقريبي لكل منطقة  (eta)
   كل حاجة هنا بتتعدل من الملف ده وبس — مفيش منطقة ولا سعر ولا وقت مكتوب
   في الكود.

   شكل المنطقة:
     { id: 'mit-ghamr', name: 'ميت غمر', fee: 10, eta: '٣٠–٤٥ دقيقة' }

   • id    : إنجليزي بدون مسافات، ثابت (بيتخزن في متصفح العميل)
   • name  : الاسم اللي العميل بيشوفه في القائمة
   • fee   : رسوم التوصيل بالجنيه. 0 = مفيش رسوم بتتضاف على الإجمالي
   • eta   : وقت التوصيل التقريبي (سيبه فاضي '' لو مش عايزه يظهر)

   لو areas فاضية: شاشة التوصيل بتطلب العنوان التفصيلي بس، والرسوم بترجع
   لـ config.delivery.fee.
   ========================================================================= */

(function (K) {
  'use strict';

  K.settings = {

    delivery: {
      /* مفيش مناطق ولا رسوم توصيل — بقرار صاحب المطعم:
         الإجمالي بيظهر للعميل من غير توصيل، والسطر «غير شامل التوصيل»
         (config.delivery.note) بيفضل تحت الإجمالي وفي رسالة الواتساب.
         القايمة فاضية = شاشة التوصيل بتطلب العنوان التفصيلي بس، والرسوم
         بترجع لـ config.delivery.fee (٠). لو رجع يطلب مناطق بعدين، ضيفها
         هنا بنفس الشكل: { id, name, fee, eta } — والواجهة هتظهر لوحدها. */
      areas: []
    }

  };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/strings.js ===== */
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

/* ===== js/menu.js ===== */
/* =========================================================================
   المنيو — كل قسم هنا بيتحول لكارت في الصفحة ولزرار في شريط الأقسام.

   شكل القسم:
     { id: 'short-name', title: 'اسم القسم', short: 'الاسم المختصر',
       note: 'سطر صغير تحت العنوان (اختياري)',
       bread: ['فينو','بلدي'],            // اختياري: لو القسم كله بيتسأل على نوع العيش
       items: [ ... ] }

   short: بيتحط بعد اسم الصنف لما الاسم يتكرر في أكتر من قسم، عشان العميل
   ميتلخبطش: «كبدة اسكندراني – ساندوتش» / «– طبق» / «– مكرونة ريد». بيبان
   كمان في سطر السلة، والأسعار والأسماء الأصلية زي ما هي.

   شكل الصنف:
     { name: 'كبدة اسكندراني', price: 30 }                       // سعر واحد
     { name: 'كبدة بالردة', price: 30, desc: 'وصف تحت الاسم' }     // سعر واحد + وصف
     { name: 'كفتة', options: [ { label:'وسط 100 جرام', price:75 },
                                { label:'كبير 200 جرام', price:140 } ] }  // سعرين

   الاقتراحات جوه شيت الصنف (اختياري):
     { id: 'sandwiches', ..., addons: ['مخلل', 'طحينة'], items: [ ... ] }
   الأسماء دي بتتشاور من قسم «اضافات» (اللي عليه addonsSource: true) وبتاخد
   سعره من هناك — مش سعر تاني. صنف معيّن يقدر يغيّرها أو يشيلها:
     { name: 'بطاطس', price: 15, addons: [] }

   ملاحظة: أسماء الأقسام والأسعار منقولة زي ما هي في المنيو المطبوع.
   الصنف اللي ليه أكتر من سعر بيظهر في سطر المنيو بلافتة واضحة لكل سعر
   («وسط 100 جرام 50 · كبير 200 جرام 100») بنفس أسماء الأوبشنز اللي في الشيت.
   ========================================================================= */

(function (K) {
  'use strict';

  K.menu = [

    {
      id: 'sandwiches',
      title: 'ساندوتشات واحد كبدة',
      short: 'ساندوتش',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      note: 'فينو و بلدي',
      bread: ['فينو', 'بلدي'],
      addons: ['ويسكي حلال', 'مخلل', 'طحينة'],
      items: [
        { name: 'كبدة اسكندراني', price: 30 },
        { name: 'سجق اسكندراني', price: 30 },
        { name: 'سجق جريل', price: 30 },
        { name: 'كبدة بالردة', price: 30 },
        { name: 'كبدة و سجق', price: 30 },
        { name: 'سوسيس', price: 30 },
        { name: 'كفتة', options: [ { label: 'عادي', price: 40 }, { label: 'كبير', price: 50 } ] },
        { name: 'شيش طاووق', price: 45 },
        { name: 'استربس', price: 30 },
        { name: 'كوردن بلو', price: 30 },
        { name: 'بانيه', price: 30 },
        { name: 'بطاطس', price: 15 },
        { name: 'بطاطس سوري', price: 40 }
      ]
    },

    {
      id: 'hawawshi',
      title: 'الحواوشي',
      short: 'حواوشي',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      addons: ['مخلل', 'طحينة'],
      items: [
        { name: 'حواوشي لحمة', price: 50 },
        { name: 'حواوشي لحمة موزريلا', price: 60 },
        { name: 'حواوشي وش بيتزا', price: 60 },
        { name: 'حواوشي سجق', price: 50 },
        { name: 'حواوشي سجق موزريلا', price: 60 }
      ]
    },

    {
      id: 'half-box',
      title: 'نص بوكس',
      short: 'نص بوكس',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      items: [
        { name: 'بوكس النص', price: 100, desc: '٥ نص كبدة اسكندراني + بطاطس' }
      ]
    },

    {
      id: 'orders',
      title: 'أطباق',
      short: 'طبق',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      items: [
        { name: 'كبدة اسكندراني', options: [ { label: 'وسط 100 جرام', price: 50 }, { label: 'كبير 200 جرام', price: 100 } ] },
        { name: 'كبدة بالردة', options: [ { label: 'وسط 100 جرام', price: 50 }, { label: 'كبير 200 جرام', price: 100 } ] },
        { name: 'كبدة جريل', options: [ { label: 'وسط 100 جرام', price: 50 }, { label: 'كبير 200 جرام', price: 100 } ] },
        { name: 'كبدة و سجق', options: [ { label: 'وسط 100 جرام', price: 50 }, { label: 'كبير 200 جرام', price: 100 } ] },
        { name: 'سجق اسكندراني', options: [ { label: 'وسط 100 جرام', price: 50 }, { label: 'كبير 200 جرام', price: 100 } ] },
        { name: 'سجق جريل', options: [ { label: 'وسط 100 جرام', price: 50 }, { label: 'كبير 200 جرام', price: 100 } ] },
        { name: 'كفتة', options: [ { label: 'وسط 100 جرام', price: 75 }, { label: 'كبير 200 جرام', price: 140 } ] }
      ]
    },

    {
      id: 'boxes',
      title: 'بوكسات',
      short: 'بوكس',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      addons: ['باكت بطاطس موزريلا', 'باكت بطاطس كرسبي'],
      items: [
        { name: 'بوكس السنجل', price: 130, desc: '2 كبدة – 1 كفتة – 1 حواوشي' },
        { name: 'بوكس الدبل', price: 250, desc: '3 كبدة – 2 كفتة – 2 حواوشي' },
        { name: 'بوكس الشلة', price: 470, desc: '4 كبدة – 3 كفتة – 3 حواوشي – 4 سجق' }
      ]
    },

    {
      id: 'pasta-red',
      title: 'مكرونة ريد صوص',
      short: 'مكرونة ريد',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      items: [
        { name: 'سادة', price: 35 },
        { name: 'كبدة اسكندراني', price: 65 },
        { name: 'كبدة و سجق', price: 65 },
        { name: 'سجق اسكندراني', price: 65 },
        { name: 'سجق جريل', price: 70 },
        { name: 'استربس', price: 75 },
        { name: 'كوردن بلو', price: 75 },
        { name: 'بانيه', price: 75 },
        { name: 'كفتة', price: 90 }
      ]
    },

    {
      id: 'pasta-white',
      title: 'مكرونة وايت صوص',
      short: 'مكرونة وايت',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      items: [
        { name: 'سادة', price: 50 },
        { name: 'بانيه', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'استربس', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 80 } ] },
        { name: 'كوردن بلو', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 80 } ] },
        { name: 'كرسبي', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'شيش طاووق', price: 100 },
        { name: 'سوسيس', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'سجق جريل', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'سجق اسكندراني', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'كبدة اسكندراني', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'كبدة و سجق', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'كفتة', options: [ { label: 'صغير', price: 65 }, { label: 'كبير', price: 100 } ] }
      ]
    },

    {
      id: 'meals',
      title: 'وجبات',
      short: 'وجبة',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      note: 'مكرونة وايت صوص + بطاطس + مخلل',
      items: [
        { name: 'كبدة اسكندراني', price: 90 },
        { name: 'كبدة جريل', price: 100 },
        { name: 'سجق اسكندراني', price: 90 },
        { name: 'سجق جريل', price: 95 },
        { name: 'شيش', price: 120 },
        { name: 'كفتة', price: 120 },
        { name: 'استربس', price: 120 },
        { name: 'بانيه', price: 95 },
        { name: 'كوردن بلو', price: 95 }
      ]
    },

    {
      id: 'extras',
      title: 'اضافات',
      short: 'إضافة',   /* الاسم المختصر اللي بيتحط بعد اسم الصنف لو متكرر */
      addonsSource: true,   /* الأسعار اللي شيت الصنف بيقراها من هنا */
      items: [
        { name: 'ويسكي حلال', price: 10 },
        { name: 'باكت بطاطس', options: [ { label: 'صغير', price: 25 }, { label: 'كبير', price: 45 } ] },
        { name: 'باكت بطاطس موزريلا', price: 35 },
        { name: 'باكت بطاطس كرسبي', price: 45 },
        { name: 'مخلل', price: 5 },
        { name: 'طحينة', price: 5 }
      ]
    }

  ];

})(window.KEBDA = window.KEBDA || {});

/* ===== js/featured.js ===== */
/* =========================================================================
   «مميزة» — الأصناف اللي بتظهر في الشريط اللي فوق المنيو.

   كل سطر بيشاور على صنف موجود في js/menu.js (مش نسخة تانية منه):
     { sec: 'sandwiches', item: 'كبدة اسكندراني' }
   sec  = id القسم في js/menu.js
   item = اسم الصنف زي ما هو مكتوب في القسم

   الترتيب هنا هو ترتيب الظهور. شيل سطر = الصنف يختفي من الشريط.
   لو القائمة فاضية (أو الأصناف مش موجودة) الشريط مش بيظهر خالص.
   ========================================================================= */

(function (K) {
  'use strict';

  K.featured = [
    { sec: 'sandwiches', item: 'كبدة اسكندراني' },
    { sec: 'hawawshi',   item: 'حواوشي لحمة' },
    { sec: 'boxes',      item: 'بوكس السنجل' },
    { sec: 'sandwiches', item: 'شيش طاووق' },
    { sec: 'sandwiches', item: 'سجق اسكندراني' }
  ];

})(window.KEBDA = window.KEBDA || {});

/* ===== js/addons.js ===== */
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

/* ===== js/state.js ===== */
/* =========================================================================
   حالة الواجهة المشتركة بين الأجزاء — طريقة الاستلام الحالية وآخر لينك
   واتساب اتفتح (عشان زرار «افتح واتساب تاني»).
   ========================================================================= */

(function (K) {
  'use strict';

  K.state = {
    mode: K.config.delivery.enabled ? 'delivery' : 'pickup',
    area: null,          /* id المنطقة المختارة من settings.js */
    lastWaUrl: ''
  };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/cart.js ===== */
/* =========================================================================
   السلة — البيانات بس: الإضافة، الكمية، الحذف، الإجمالي، العيش، الإضافات،
   والحفظ في المتصفح.
   مفيش أي كلام بيتكتب هنا؛ النصوص في strings.js، والرسالة في whatsapp.js.
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var KEY = C.storageKey;
  var cur = C.currency;
  var norm = K.arabic.norm;

  var lines = load();
  var listeners = [];

  /* ---------- فهرسة المنيو ----------
     كل صنف بياخد رقم ثابت (_id)، وقسمه (_section / _secTitle / _secShort)،
     والاسم اللي بيتعرض (_label: بيتأهّل باسم القسم لو الاسم متكرر)،
     ونص جاهز للبحث (_search: الاسم والوصف والقسم وأسماء الأحجام). */
  var items = {};
  var repeats = {};

  K.menu.forEach(function (sec) {
    sec.items.forEach(function (it) {
      var base = norm(it.name);
      repeats[base] = (repeats[base] || 0) + 1;
    });
  });

  K.menu.forEach(function (sec, si) {
    sec.items.forEach(function (it, ii) {
      it._id = sec.id + ':' + ii;
      it._section = si;
      it._bread = it.bread || sec.bread || null;
      it._secTitle = sec.title;
      it._secShort = sec.short || sec.title;
      it._label = (repeats[norm(it.name)] > 1 && sec.short)
        ? it.name + ' – ' + sec.short
        : it.name;
      it._search = norm([
        it.name,
        it._label,
        it.desc || '',
        sec.title,
        sec.short || '',
        sec.note || '',
        (it.options || []).map(function (o) { return o.label; }).join(' ')
      ].join(' '));
      items[it._id] = it;
    });
  });

  function item(id) { return items[id]; }

  /* ---------- الحفظ والتحميل ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (l) {
        return l && l.key && typeof l.price === 'number' && l.qty > 0;
      });
    } catch (e) { return []; }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch (e) {}
  }

  function emit() {
    save();
    listeners.forEach(function (fn) { fn(); });
  }

  /* ---------- الإضافات على السطر ----------
     شكلها: [{ name: 'مخلل', price: 5, qty: 2 }]
     سعرها بيتجمع في سعر الوحدة، فإجمالي السطر = سعر الوحدة × الكمية. */
  function cleanAddons(list) {
    var out = [];
    (list || []).forEach(function (a) {
      if (!a || !a.name || typeof a.price !== 'number') return;
      var qty = Math.floor(Number(a.qty) || 0);
      if (qty <= 0) return;
      out.push({ name: a.name, price: a.price, qty: qty });
    });
    out.sort(function (x, y) { return x.name < y.name ? -1 : (x.name > y.name ? 1 : 0); });
    return out;
  }

  function addonSum(list) {
    return (list || []).reduce(function (n, a) { return n + a.price * a.qty; }, 0);
  }

  function addonKey(list) {
    return (list || []).map(function (a) { return a.name + 'x' + a.qty; }).join(',');
  }

  /* ---------- المفتاح: نفس الصنف + نفس الاختيارات = نفس السطر ---------- */
  function keyOf(itemId, opt, bread, addons) {
    return itemId + '|' + (opt || '') + '|' + (bread || '') + '|' + addonKey(addons);
  }

  function findLine(key) {
    var out = null;
    lines.forEach(function (l) { if (l.key === key) out = l; });
    return out;
  }

  /* ---------- عمليات السلة ---------- */
  function add(it, sel) {
    sel = sel || {};
    var base = it.price;
    if (sel.opt && it.options) {
      it.options.forEach(function (o) { if (o.label === sel.opt) base = o.price; });
    }
    var addons = cleanAddons(sel.addons);
    var price = base + addonSum(addons);
    var key = keyOf(it._id, sel.opt, sel.bread, addons);
    var found = findLine(key);

    if (found) {
      found.qty += 1;
    } else {
      lines.push({
        key: key,
        id: it._id,
        sec: it._section,
        name: it.name,
        opt: sel.opt || null,
        bread: sel.bread || null,
        addons: addons,
        base: base,
        price: price,
        qty: 1
      });
    }
    emit();
    return found || lines[lines.length - 1];
  }

  function changeQty(key, delta) {
    lines.forEach(function (l, i) {
      if (l.key !== key) return;
      l.qty += delta;
      if (l.qty <= 0) lines.splice(i, 1);
    });
    emit();
  }

  function remove(key) {
    lines = lines.filter(function (l) { return l.key !== key; });
    emit();
  }

  function clear() {
    lines = [];
    emit();
  }

  /* ---------- العيش ---------- */
  function breadOptions(id) {
    var it = items[id];
    return (it && it._bread) ? it._bread.slice() : [];
  }

  /* بيغيّر عيش سطر واحد. لو فيه سطر تاني بنفس الصنف والاختيارات والإضافات
     بنفس العيش الجديد، السطرين بيتجمعوا في سطر واحد. */
  function applyBread(key, bread) {
    var line = findLine(key);
    if (!line || !line.bread || line.bread === bread) return null;
    var newKey = keyOf(line.id, line.opt, bread, line.addons);
    var twin = findLine(newKey);
    line.bread = bread;
    line.key = newKey;
    if (twin) {
      twin.qty += line.qty;
      lines = lines.filter(function (l) { return l !== line; });
    }
    return line;
  }

  function setBread(key, bread) {
    var line = applyBread(key, bread);
    if (line) emit();
    return line;
  }

  /* فينو ⇄ بلدي على سطر واحد */
  function toggleBread(key) {
    var line = findLine(key);
    if (!line) return null;
    var opts = breadOptions(line.id);
    if (opts.length < 2) return null;
    var i = opts.indexOf(line.bread);
    return setBread(key, opts[(i + 1) % opts.length]);
  }

  /* جاهزة لاختيار جماعي بعدين: بتغيّر العيش في كل سطر ليه عيش، بترجّع عدد
     السطور اللي اتغيرت. مش مربوطة بزرار دلوقتي. */
  function setBreadAll(bread) {
    var keys = lines.filter(function (l) { return l.bread; }).map(function (l) { return l.key; });
    var changed = 0;
    keys.forEach(function (k) { if (applyBread(k, bread)) changed += 1; });
    if (changed) emit();
    return changed;
  }

  /* ---------- المنطقة والتوصيل ---------- */
  function areas() {
    return (K.settings && K.settings.delivery && K.settings.delivery.areas) || [];
  }

  function area(areaId) {
    var out = null;
    areas().forEach(function (a) { if (a.id === areaId) out = a; });
    return out;
  }

  function fee(mode, areaId) {
    if (!C.delivery.enabled || mode !== 'delivery') return 0;
    var a = area(areaId);
    if (a && typeof a.fee === 'number') return Number(a.fee) || 0;
    return Number(C.delivery.fee) || 0;
  }

  /* ---------- الأرقام ---------- */
  function count() {
    return lines.reduce(function (n, l) { return n + l.qty; }, 0);
  }

  function subtotal() {
    return lines.reduce(function (n, l) { return n + l.price * l.qty; }, 0);
  }

  function totals(mode, areaId) {
    var sub = subtotal();
    var f = fee(mode, areaId);
    return { sub: sub, fee: f, total: sub + f };
  }

  /* السطر اللي بيظهر تحت الإجمالي (مش شامل التوصيل) */
  function payNote(mode, areaId) {
    if (!C.delivery.enabled || mode !== 'delivery') return '';
    if (fee(mode, areaId) > 0) return '';
    return C.delivery.note || '';
  }

  /* ---------- وصف السطر ---------- */
  function addonLabel(a) {
    return a.qty > 1 ? a.name + ' ×' + a.qty : a.name;
  }

  function extras(line) {
    var out = [];
    if (line.opt) out.push(line.opt);
    if (line.bread) out.push(line.bread);
    (line.addons || []).forEach(function (a) { out.push(addonLabel(a)); });
    return out;
  }

  /* اسم القسم المختصر لسطر في السلة (ساندوتش / طبق / مكرونة ريد …) */
  function secLabel(line) {
    var it = items[line.id];
    return it ? it._secShort : '';
  }

  /* اللي بيظهر في السلة: كبدة بالردة - وسط 100 جرام · فينو · مخلل */
  function label(line) {
    var ex = extras(line);
    return line.name + (ex.length ? ' - ' + ex.join(' · ') : '');
  }

  /* اللي بيتبعت في واتساب: كبدة بالردة (وسط 100 جرام · فينو · مخلل) */
  function waLabel(line) {
    var ex = extras(line);
    return line.name + (ex.length ? ' (' + ex.join(' · ') + ')' : '');
  }

  /* ---------- تجميع السطور تحت أقسام المنيو بالترتيب ---------- */
  function grouped() {
    var out = [];
    K.menu.forEach(function (sec, si) {
      var secLines = lines.filter(function (l) { return l.sec === si; });
      if (secLines.length) out.push({ title: sec.title, lines: secLines });
    });
    return out;
  }

  function onChange(fn) { listeners.push(fn); }

  K.cart = {
    items: items,
    item: item,
    lines: function () { return lines; },
    add: add,
    changeQty: changeQty,
    remove: remove,
    clear: clear,
    count: count,
    subtotal: subtotal,
    totals: totals,
    payNote: payNote,
    fee: fee,
    area: area,
    areas: areas,
    label: label,
    waLabel: waLabel,
    secLabel: secLabel,
    addonLabel: addonLabel,
    breadOptions: breadOptions,
    setBread: setBread,
    toggleBread: toggleBread,
    setBreadAll: setBreadAll,
    grouped: grouped,
    onChange: onChange,
    currency: function () { return cur; }
  };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/customer.js ===== */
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

/* ===== js/last-order.js ===== */
/* =========================================================================
   آخر طلب — بيتحفظ على جهاز العميل عشان يقدر يرجّعه للسلة بضغطة واحدة
   («اطلب نفس الطلب»). بيتخزن كوبي من سطور السلة وقت الإرسال.
   ========================================================================= */

(function (K) {
  'use strict';

  var KEY = K.config.storageKey + '.last';
  var cart = K.cart;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !Array.isArray(o.lines) || !o.lines.length) return null;
      return o;
    } catch (e) { return null; }
  }

  function has() { return !!load(); }

  /* بينادي بعد ما الطلب يتبعت */
  function save() {
    var lines = cart.lines().map(function (l) {
      return {
        id: l.id,
        name: l.name,
        opt: l.opt,
        bread: l.bread,
        addons: (l.addons || []).map(function (a) {
          return { name: a.name, price: a.price, qty: a.qty };
        }),
        price: l.price,
        qty: l.qty
      };
    });
    if (!lines.length) return;
    var snapshot = {
      lines: lines,
      total: cart.totals(K.state.mode, K.state.area).total,
      count: cart.count(),
      at: Date.now()
    };
    try { localStorage.setItem(KEY, JSON.stringify(snapshot)); } catch (e) {}
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  /* بيرجّع الأصناف للسلة (بيفضي السلة الأول) وبيرجّع عدد الأصناف اللي رجعت */
  function restore() {
    var snapshot = load();
    if (!snapshot) return 0;
    cart.clear();
    var restored = 0;
    snapshot.lines.forEach(function (line) {
      var item = cart.item(line.id);
      if (!item) return; /* الصنف اتشال من المنيو */
      for (var i = 0; i < (line.qty || 1); i++) {
        cart.add(item, { opt: line.opt, bread: line.bread, addons: line.addons });
        restored += 1;
      }
    });
    return restored;
  }

  K.lastOrder = { save: save, load: load, has: has, clear: clear, restore: restore };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/whatsapp.js ===== */
/* =========================================================================
   رسالة واتساب — بتبني نص الرسالة اللي بتوصل للمطبخ وبتطلع لينك wa.me.
   النصوص كلها في strings.js تحت text.wa، والأرقام في config.js.
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var T = K.text.wa;
  var cur = C.currency;

  /* order = { name, phone, area, areaName, address, notes, mode } */
  function build(order) {
    var out = [];
    out.push(T.header(C.name));

    var n = 0;
    K.cart.grouped().forEach(function (group) {
      out.push('*' + group.title + '*');
      group.lines.forEach(function (l) {
        n += 1;
        out.push(T.line(n, K.cart.waLabel(l), l.qty, l.price * l.qty, cur));
        /* الإضافات بسعرها تحت السطر، عشان المطبخ يشوفها لوحدها */
        (l.addons || []).forEach(function (a) {
          out.push(T.addon(a.name, a.qty, a.price * a.qty * l.qty, cur));
        });
      });
    });

    var t = K.cart.totals(order.mode, order.area);
    out.push(T.divider);
    out.push(T.total(t.total, cur));
    var note = K.cart.payNote(order.mode, order.area);
    if (note) out.push(T.warn + note);
    out.push(T.divider);

    out.push(T.modeLabel + (order.mode === 'delivery' ? T.modeDelivery : T.modePickup));
    out.push(T.name + order.name);
    out.push(T.phone + order.phone);
    if (order.mode === 'delivery' && order.areaName) out.push(T.area + order.areaName);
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

/* ===== js/validate.js ===== */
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

/* ===== js/ui/kit.js ===== */
/* =========================================================================
   أدوات الواجهة المشتركة — إنشاء العناصر، الشيتات (اللى بتطلع من تحت)،
   والرسالة السريعة (التوست). مفيش نصوص هنا.
   ========================================================================= */

(function (K) {
  'use strict';

  var ui = K.ui = K.ui || {};

  ui.$ = function (sel, root) { return (root || document).querySelector(sel); };
  ui.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  ui.el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  ui.btn = function (text, cls, onClick) {
    var b = ui.el('button', cls || null, text);
    b.type = 'button';
    if (onClick) b.addEventListener('click', onClick);
    return b;
  };

  ui.pop = function (node) {
    if (!node) return;
    node.classList.remove('pop');
    void node.offsetWidth;
    node.classList.add('pop');
  };

  /* ---------- الشيتات ---------- */
  var open = [];

  function sync() {
    var backdrop = ui.$('#backdrop');
    var any = open.length > 0;
    backdrop.classList.toggle('show', any);
    document.body.classList.toggle('locked', any);
  }

  ui.sheet = {
    open: function (sel) {
      var s = ui.$(sel);
      if (!s) return;
      s.classList.add('show');
      s.setAttribute('aria-hidden', 'false');
      s.scrollTop = 0;
      if (open.indexOf(sel) === -1) open.push(sel);
      sync();
    },
    close: function (sel) {
      var s = ui.$(sel);
      if (!s) return;
      s.classList.remove('show');
      s.setAttribute('aria-hidden', 'true');
      open = open.filter(function (x) { return x !== sel; });
      sync();
    },
    isOpen: function (sel) {
      var s = ui.$(sel);
      return !!s && s.classList.contains('show');
    },
    closeAll: function () {
      open.slice().forEach(function (sel) { ui.sheet.close(sel); });
    }
  };

  /* ---------- التوست ---------- */
  var timer = null;
  ui.toast = function (msg) {
    var t = ui.$('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/ui/status.js ===== */
/* =========================================================================
   الهيدر وقسم «المكان و المواعيد» — العنوان، المواعيد، الأرقام،
   وزرار «اتصل بينا»، وحالة مفتوح/مقفول.
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var T = K.text;
  var ui = K.ui;

  /* مفتوح ولا مقفول حسب ساعة الجهاز */
  function isOpen(now) {
    var d = now || new Date();
    var h = d.getHours() + d.getMinutes() / 60;
    var o = Number(C.hours.open);
    var c = Number(C.hours.close);
    if (isNaN(o) || isNaN(c) || o === c) return true;
    if (o < c) return h >= o && h < c;
    return h >= o || h < c;
  }

  function render() {
    ui.$('#address').textContent = C.address;
    ui.$('#infoAddress').textContent = C.address;
    ui.$('#infoHours').textContent = C.hours.text;
    ui.$('#hoursPill').textContent = C.hours.text;
    ui.$('#footName').textContent = C.name + ' — ' + C.nameEn;
    ui.$('#footNote').textContent = T.footerNote;
    ui.$('#creditLabel').textContent = T.credit.label;
    var credit = ui.$('#creditLink');
    credit.textContent = T.credit.name;
    credit.href = T.credit.url;
    ui.$('#footCopy').textContent = T.copyright();

    /* الحالة */
    var open = isOpen();
    var pill = ui.$('#statusPill');
    pill.textContent = open ? T.openNow : T.closedNow;
    pill.classList.toggle('closed', !open);

    /* الأزرار */
    var call = ui.$('#callBtn');
    call.href = 'tel:' + K.whatsapp.digits(C.callPhone || C.phones[0] || '');
    call.textContent = T.call;
    ui.$('#orderBtn').textContent = T.orderNow;
    ui.$('#orderHint').textContent = T.orderHint;

    ui.$('#infoTitle').textContent = T.infoTitle;
    ui.$('#mapsBtn').textContent = T.maps;
    ui.$('#mapsBtn').href = C.mapsUrl || '#';

    /* الأرقام */
    var box = ui.$('#infoPhones');
    box.innerHTML = '';
    C.phones.forEach(function (p, i) {
      if (i) box.appendChild(document.createTextNode(' · '));
      var a = ui.el('a', null, p);
      a.href = 'tel:' + K.whatsapp.digits(p);
      box.appendChild(a);
    });
  }

  K.ui.status = { render: render, isOpen: isOpen };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/ui/menu.js ===== */
/* =========================================================================
   المنيو على الصفحة — الكروت، البحث، فلتر الأقسام، سطر الصنف،
   وشيت الاختيار (الحجم / العيش / الإضافات).
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var T = K.text;
  var ui = K.ui;
  var cart = K.cart;
  var norm = K.arabic.norm;

  var pickItem = null;
  var pick = { opt: null, bread: null, addons: {} };

  var filters = {};   /* قسم مفعّل: filters['pasta-red'] = true */

  /* العيش المختار محفوظ على جهاز العميل (نفس تخزين السلة) */
  var BREAD_KEY = C.storageKey + '.bread';
  var breadPick = loadBread(); /* قسم → العيش اللي الإضافة الجاية بيه */

  function loadBread() {
    try {
      var raw = localStorage.getItem(BREAD_KEY);
      if (!raw) return {};
      var o = JSON.parse(raw);
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }

  function saveBread() {
    try { localStorage.setItem(BREAD_KEY, JSON.stringify(breadPick)); } catch (e) {}
  }
  var query = '';     /* نص البحث زي ما العميل كتبه */
  var total = 0;      /* عدد الأصناف كلها */
  var bound = false;

  /* ---------- الإضافات (من بيانات المنيو نفسها) ---------- */
  function addonsFor(it) {
    return (K.addons && K.addons.forItem) ? K.addons.forItem(it) : [];
  }

  /* ---------- صور الأقسام ----------
     صورة واحدة لكل قسم بتظهر جوه الكارت تحت الشريط، مقاس موحد ٢:١ */
  var SEC_IMG = {
    'sandwiches': 'assets/sandwiches.webp',
    'hawawshi': 'assets/hawawshi.webp',
    'pasta-white': 'assets/pasta-white.webp',
    'pasta-red': 'assets/pasta-red.webp'
  };

  function sectionImage(sec) {
    var src = SEC_IMG[sec.id];
    if (!src) return null;
    var im = ui.el('img', 'sec-img');
    im.src = src;
    im.alt = sec.title;
    im.loading = 'lazy';
    im.decoding = 'async';
    im.width = 560;
    im.height = 280;
    return im;
  }

  /* ---------- بناء المنيو ---------- */
  function render() {
    var nav = ui.$('#cats');
    var main = ui.$('#menu');
    nav.innerHTML = '';
    main.innerHTML = '';
    total = 0;

    nav.appendChild(allChip());
    K.menu.forEach(function (sec) { nav.appendChild(chip(sec)); });

    K.menu.forEach(function (sec) {
      var card = ui.el('section', 'card');
      card.id = 'sec-' + sec.id;

      var head = ui.el('div', 'sec-head');
      var ribbon = ui.el('h2', 'ribbon');
      ribbon.appendChild(ui.el('span', null, sec.title));
      head.appendChild(ribbon);
      card.appendChild(head);
      var secImg = sectionImage(sec);
      if (secImg) card.appendChild(secImg);

      var note = sec.note || '';
      if (sec.bread) note = (note ? note + ' · ' : '') + T.bread.sectionNote(defaultBread({ _bread: sec.bread }));
      if (note) card.appendChild(ui.el('p', 'sec-note', note));
      if (sec.bread) card.appendChild(breadBar(sec));

      var list = ui.el('ul', 'items');
      sec.items.forEach(function (it) {
        list.appendChild(itemRow(it));
        total += 1;
      });
      card.appendChild(list);
      main.appendChild(card);
    });

    main.appendChild(emptyBox());

    /* سطر «اطلب أونلاين» بيقعد في آخر أول قسم (مش في الهيدر) */
    var hint = ui.$('#orderHint');
    var firstCard = main.querySelector('.card');
    if (hint && firstCard) firstCard.appendChild(hint);

    renderFeatured();

    if (!bound) { bindSearch(); bound = true; }
    apply();
  }

  /* ---------- سطر الصنف ----------
     سطر الصنف بيفتح الشيت (حجم/عيش/إضافات)، وزرار + بيضيف على طول.
     الصنف اللي مالوش اختيارات خالص: الاتنين بيضيفوا على طول. */
  function itemRow(it) {
    var li = ui.el('li');
    var wrap = ui.el('div', 'item-wrap');

    var row = ui.el('button', 'item');
    row.type = 'button';
    row.setAttribute('data-id', it._id);

    var body = ui.el('div', 'item-body');
    var line = ui.el('div', 'item-line');
    line.appendChild(ui.el('span', 'item-name', it._label));

    if (!it.options) {
      line.appendChild(ui.el('span', 'dots'));
      var price = ui.el('span', 'price', String(it.price));
      price.setAttribute('dir', 'ltr');
      line.appendChild(price);
    }
    body.appendChild(line);

    if (it.desc) body.appendChild(ui.el('span', 'item-desc', it.desc));

    if (it.options) body.appendChild(priceRow(it));
    if (addonsFor(it).length) body.appendChild(addonsHint());

    row.appendChild(body);
    row.setAttribute('aria-label', T.openAria(it._label));

    row.addEventListener('click', function () {
      if (it.options || addonsFor(it).length) openPicker(it);
      else quickAdd(it);
    });

    var add = ui.btn('+', 'add');
    add.setAttribute('aria-label', T.addAria(it._label));
    add.addEventListener('click', function () {
      if (it.options) openPicker(it);
      else quickAdd(it);
    });

    wrap.appendChild(row);
    wrap.appendChild(add);
    li.appendChild(wrap);
    return li;
  }

  /* السعرين بلافتة واضحة: «وسط 100 جرام 50 · كبير 200 جرام 100» */
  function priceRow(it) {
    var box = ui.el('span', 'item-prices');
    it.options.forEach(function (o, i) {
      if (i) box.appendChild(ui.el('span', 'pp-sep', '·'));
      var pp = ui.el('span', 'pp');
      pp.appendChild(ui.el('span', 'pp-label', o.label));
      var val = ui.el('b', 'pp-val', String(o.price));
      val.setAttribute('dir', 'ltr');
      pp.appendChild(val);
      box.appendChild(pp);
    });
    return box;
  }

  /* سطر صغير تحت الصنف يقول إن ليه إضافات */
  function addonsHint() {
    var s = ui.el('span', 'item-addons', T.addons.title);
    s.setAttribute('aria-hidden', 'true');
    return s;
  }

  function defaultBread(it) {
    var list = it._bread || [];
    return (C.breadDefault && list.indexOf(C.breadDefault) !== -1) ? C.breadDefault : (list[0] || '');
  }

  function quickAdd(it) {
    var sel = {};
    if (it._bread) sel.bread = breadFor(it);
    cart.add(it, sel);
    ui.toast(T.toast.added);
    vibrate();
  }

  function vibrate() {
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
  }

  /* ---------- شريط «مميزة» ---------- */
  function featuredItems() {
    var out = [];
    (K.featured || []).forEach(function (ref) {
      var sec = null;
      K.menu.forEach(function (x) { if (x.id === ref.sec) sec = x; });
      if (!sec) return;
      var it = null;
      sec.items.forEach(function (x) { if (x.name === ref.item) it = x; });
      if (it) out.push(it);
    });
    return out;
  }

  function renderFeatured() {
    var box = ui.$('#featured');
    if (!box) return;
    box.innerHTML = '';
    var list = featuredItems();

    if (!list.length) { box.hidden = true; return; }

    var head = ui.el('div', 'feat-head');
    head.appendChild(ui.el('h2', 'feat-title', T.featured.title));
    box.appendChild(head);

    var strip = ui.el('div', 'feat-strip');
    list.forEach(function (it) { strip.appendChild(featCard(it)); });
    box.appendChild(strip);
    box.hidden = false;
  }

  function featCard(it) {
    var card = ui.el('button', 'feat-card');
    card.type = 'button';
    card.setAttribute('aria-label', T.featured.addAria(it._label));

    card.appendChild(ui.el('span', 'feat-sec', it._secShort));
    card.appendChild(ui.el('span', 'feat-name', it._label));

    var prices = ui.el('span', 'feat-prices');
    if (it.options) {
      it.options.forEach(function (o, i) {
        if (i) prices.appendChild(ui.el('span', 'pp-sep', '·'));
        var pp = ui.el('span', 'pp');
        pp.appendChild(ui.el('span', 'pp-label', o.label));
        var v = ui.el('b', 'pp-val', String(o.price));
        v.setAttribute('dir', 'ltr');
        pp.appendChild(v);
      });
    } else {
      var p1 = ui.el('b', 'pp-val', String(it.price));
      p1.setAttribute('dir', 'ltr');
      prices.appendChild(p1);
    }
    card.appendChild(prices);

    var add = ui.el('span', 'feat-add', T.featured.add + ' +');
    card.appendChild(add);

    card.addEventListener('click', function () { quickAdd(it); });
    return card;
  }

  /* ---------- العيش لكل قسم ---------- */
  function sectionOf(it) { return K.menu[it._section] || null; }

  /* العيش اللي الإضافة الجاية بيه في القسم ده */
  function pickedBread(sec) {
    var picked = breadPick[sec.id];
    return (picked && sec.bread.indexOf(picked) !== -1) ? picked : defaultBread({ _bread: sec.bread });
  }

  function breadFor(it) {
    var sec = sectionOf(it);
    return (sec && sec.bread) ? pickedBread(sec) : null;
  }

  /* شريط صغير في أول القسم: الإضافة الجاية بعيش إيه */
  function breadBar(sec) {
    var bar = ui.el('div', 'bread-bar');
    bar.appendChild(ui.el('span', 'bread-bar-label', T.bread.pickLabel));

    sec.bread.forEach(function (b) {
      var on = pickedBread(sec) === b;
      var btn = ui.btn(b, 'bread-opt' + (on ? ' on' : ''));
      btn.setAttribute('aria-label', T.bread.pickAria(b));
      btn.addEventListener('click', function () {
        breadPick[sec.id] = b;
        saveBread();
        ui.$$('.bread-opt', bar).forEach(function (x) { x.classList.toggle('on', x === btn); });
        ui.toast(T.bread.pickNote(b));
      });
      bar.appendChild(btn);
    });

    return bar;
  }

  /* ---------- البحث ---------- */
  function bindSearch() {
    var input = ui.$('#searchInput');
    var clearBtn = ui.$('#searchClear');
    if (!input || !clearBtn) return;

    input.placeholder = T.search.placeholder;
    input.value = query;
    clearBtn.hidden = !query;

    input.addEventListener('input', function () {
      query = input.value || '';
      clearBtn.hidden = !query;
      apply();
    });

    clearBtn.addEventListener('click', function () {
      query = '';
      input.value = '';
      clearBtn.hidden = true;
      input.focus();
      apply();
    });
  }

  /* ---------- الفلترة (بحث + أقسام) ---------- */
  function apply() {
    var q = norm(query);
    var activeCount = Object.keys(filters).length;
    var shown = 0;

    K.menu.forEach(function (sec) {
      var card = ui.$('#sec-' + sec.id);
      if (!card) return;
      var secOK = !activeCount || !!filters[sec.id];
      var visible = 0;

      ui.$$('.item', card).forEach(function (row) {
        var it = cart.items[row.getAttribute('data-id')];
        var ok = secOK && (!q || (it && it._search.indexOf(q) !== -1));
        row.parentNode.parentNode.classList.toggle('hide', !ok);
        if (ok) visible += 1;
      });

      card.classList.toggle('hide', visible === 0);
      shown += visible;
    });

    var empty = ui.$('#menuEmpty');
    if (empty) empty.hidden = shown > 0;

    var filtering = !!q || activeCount > 0;

    var info = ui.$('#filterInfo');
    if (info) {
      info.hidden = !filtering;
      if (filtering) info.textContent = T.search.count(shown, total);
    }

    /* وقت البحث/الفلتر شريط «مميزة» بيختفي عشان ميزحمش النتيجة */
    var feat = ui.$('#featured');
    if (feat) feat.hidden = filtering || !feat.querySelector('.feat-card');

    ui.$$('#cats .chip').forEach(function (c) {
      var id = c.getAttribute('data-sec');
      if (!id) c.classList.toggle('on', activeCount === 0);
      else c.classList.toggle('on', !!filters[id]);
    });
  }

  function emptyBox() {
    var box = ui.el('div', 'menu-empty');
    box.id = 'menuEmpty';
    box.hidden = true;
    box.appendChild(ui.el('span', 'big', '🔍'));
    box.appendChild(ui.el('strong', null, T.search.emptyTitle));
    box.appendChild(ui.el('p', null, T.search.emptyBody));
    return box;
  }

  /* ---------- شيبس الأقسام (فلتر: تضغط تفتح/تقفل) ---------- */
  function allChip() {
    var b = ui.el('button', 'chip chip-all', T.search.all);
    b.type = 'button';
    b.addEventListener('click', function () {
      Object.keys(filters).forEach(function (k) { delete filters[k]; });
      apply();
    });
    return b;
  }

  function chip(sec) {
    var b = ui.el('button', 'chip', sec.title);
    b.type = 'button';
    b.setAttribute('data-sec', sec.id);
    b.addEventListener('click', function () {
      if (filters[sec.id]) delete filters[sec.id];
      else filters[sec.id] = true;
      apply();
    });
    return b;
  }

  /* ---------- شيت الاختيار ---------- */
  function openPicker(it) {
    pickItem = it;
    pick = {
      opt: null,
      bread: it._bread ? breadFor(it) : null,
      addons: {}
    };

    ui.$('#pickTitle').textContent = it._label;
    var box = ui.$('#pickOptions');
    box.innerHTML = '';
    if (it._bread) {
      box.appendChild(group(T.picker.bread, it._bread.map(function (b) { return { label: b }; }), 'bread', pick.bread));
    }
    if (it.options) box.appendChild(group(T.picker.size, it.options, 'opt', null));

    var extras = addonsFor(it);
    if (extras.length) box.appendChild(addonGroup(extras));

    updateAddButton();

    ui.$('#pickAdd').textContent = T.picker.add;
    ui.sheet.open('#pickSheet');
  }

  function group(label, opts, key, selected) {
    var g = ui.el('div', 'pick-group');
    g.appendChild(ui.el('p', 'pick-label', label));
    var row = ui.el('div', 'pick-btns');

    opts.forEach(function (o) {
      var b = ui.btn('', 'pick-btn' + (selected === o.label ? ' on' : ''));
      b.setAttribute('data-key', key);
      b.setAttribute('data-val', o.label);
      b.appendChild(ui.el('span', null, o.label));
      if (o.price != null) b.appendChild(ui.el('em', null, o.price + ' ' + C.currency));
      b.addEventListener('click', function () {
        ui.$$('.pick-btn', row).forEach(function (x) { x.classList.toggle('on', x === b); });
        pick[key] = o.label;
        updateAddButton();
      });
      row.appendChild(b);
    });

    g.appendChild(row);
    return g;
  }

  /* ---------- الإضافات: صف لكل إضافة + عدّاد صغير ---------- */
  function addonGroup(list) {
    var g = ui.el('div', 'pick-group pick-addons');
    var head = ui.el('p', 'pick-label');
    head.appendChild(ui.el('span', null, T.addons.title));
    head.appendChild(ui.el('small', 'pick-label-opt', T.addons.optional));
    g.appendChild(head);

    list.forEach(function (a) {
      var row = ui.el('div', 'addon-row');

      var txt = ui.el('span', 'addon-txt');
      txt.appendChild(ui.el('span', 'addon-name', a.name));
      txt.appendChild(ui.el('em', 'addon-price', '+ ' + a.price + ' ' + C.currency));
      row.appendChild(txt);

      var step = ui.el('div', 'addon-step');
      var minus = ui.btn('−', 'addon-btn', function () { bumpAddon(a, -1); });
      minus.setAttribute('aria-label', T.addons.minus(a.name));
      minus.setAttribute('data-addon', a.name);
      minus.setAttribute('data-dir', '-');

      var qty = ui.el('span', 'addon-qty', '0');
      qty.setAttribute('data-addon', a.name);

      var plus = ui.btn('+', 'addon-btn', function () { bumpAddon(a, 1); });
      plus.setAttribute('aria-label', T.addons.plus(a.name));
      plus.setAttribute('data-addon', a.name);
      plus.setAttribute('data-dir', '+');

      step.appendChild(minus);
      step.appendChild(qty);
      step.appendChild(plus);
      row.appendChild(step);
      g.appendChild(row);
    });

    return g;
  }

  function bumpAddon(a, delta) {
    var now = (pick.addons[a.name] || 0) + delta;
    if (now < 0) now = 0;
    pick.addons[a.name] = now;

    var qtyEl = ui.$('#pickOptions .addon-qty[data-addon="' + a.name + '"]');
    if (qtyEl) qtyEl.textContent = String(now);

    var minus = ui.$('#pickOptions .addon-btn[data-addon="' + a.name + '"][data-dir="-"]');
    if (minus) minus.classList.toggle('off', now === 0);

    if (delta > 0 && now === 1) ui.toast(T.addons.added(a.name));
    if (delta < 0 && now === 0) ui.toast(T.addons.removed(a.name));

    updateAddButton();
  }

  function addonTotal() {
    var sum = 0;
    Object.keys(pick.addons).forEach(function (name) {
      var qty = pick.addons[name] || 0;
      if (!qty) return;
      var it = pickItem;
      addonsFor(it).forEach(function (a) { if (a.name === name) sum += a.price * qty; });
    });
    return sum;
  }

  function unitPrice() {
    if (!pickItem) return 0;
    var base = 0;
    if (pickItem.options) {
      pickItem.options.forEach(function (o) { if (o.label === pick.opt) base = o.price; });
    } else {
      base = pickItem.price || 0;
    }
    return base + addonTotal();
  }

  function updateAddButton() {
    var btn = ui.$('#pickAdd');
    var needSize = pickItem && pickItem.options && !pick.opt;
    var needBread = pickItem && pickItem._bread && !pick.bread;
    btn.disabled = !!(needSize || needBread);
    btn.textContent = needBread ? T.picker.needBread : (needSize ? T.picker.needSize : T.picker.add);

    /* سطر الإجمالي جوه الشيت (بيبان بس لما فيه إضافات) */
    var sum = ui.$('#pickSum');
    if (!sum) return;
    var hasAddons = pickItem && addonsFor(pickItem).length > 0;
    if (!hasAddons) { sum.hidden = true; sum.textContent = ''; return; }
    sum.hidden = false;
    sum.textContent = T.addons.sum(unitPrice(), C.currency);
  }

  function closePicker() {
    ui.sheet.close('#pickSheet');
    pickItem = null;
  }

  function confirmPick() {
    if (!pickItem) return;
    var it = pickItem;
    var addons = [];
    Object.keys(pick.addons).forEach(function (name) {
      var qty = pick.addons[name] || 0;
      if (!qty) return;
      addonsFor(it).forEach(function (a) {
        if (a.name === name) addons.push({ name: a.name, price: a.price, qty: qty });
      });
    });
    var sel = { opt: pick.opt, bread: pick.bread, addons: addons };
    closePicker();
    cart.add(it, sel);
    ui.toast(T.toast.added);
    vibrate();
  }

  /* ---------- زرار «الأعلى» ---------- */
  function initTop() {
    var btn = ui.$('#toTop');
    if (!btn) return;
    btn.setAttribute('aria-label', T.search.top);
    window.addEventListener('scroll', function () {
      btn.classList.toggle('show', window.scrollY > 520);
    }, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function init() {
    ui.$('#pickAdd').addEventListener('click', function () {
      if (!this.disabled) confirmPick();
    });
    ui.$('#pickSheet').addEventListener('click', function (e) {
      if (e.target.id === 'pickSheet') closePicker();
    });
    initTop();
  }

  K.ui.menu = { render: render, init: init, closePicker: closePicker };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/ui/cart.js ===== */
/* =========================================================================
   السلة على الشاشة — الشريط اللي تحت، سطور السلة، الإجمالي، والتنبيه
   «غير شامل التوصيل».
   ========================================================================= */

(function (K) {
  'use strict';

  var T = K.text;
  var ui = K.ui;
  var cart = K.cart;
  var state = K.state;
  var cur = K.config.currency;

  function render() {
    renderBar();
    renderLines();
    renderTotals();
    renderOrderSum();
  }

  /* ---------- الشريط اللي تحت ---------- */
  function renderBar() {
    var t = cart.totals(state.mode, state.area);
    var n = cart.count();
    var bar = ui.$('#cartbar');

    ui.$('#cartCount').textContent = n;
    ui.$('#cartTotal').textContent = t.total + ' ' + cur;
    ui.$('#cartSub').textContent = n ? T.items(n) : T.cartBar.empty;
    bar.classList.toggle('show', n > 0);
    bar.setAttribute('aria-hidden', n ? 'false' : 'true');
  }

  /* ---------- سطور السلة ---------- */
  function renderLines() {
    var box = ui.$('#cartItems');
    box.innerHTML = '';

    if (!cart.lines().length) {
      var empty = ui.el('div', 'empty');
      empty.appendChild(ui.el('span', 'big', '🛒'));
      empty.appendChild(document.createTextNode(T.cart.empty));
      box.appendChild(empty);
      return;
    }

    cart.lines().forEach(function (line) {
      box.appendChild(lineRow(line));
    });
  }

  function lineRow(line) {
    var row = ui.el('div', 'cart-line');

    var main = ui.el('div', 'cl-main');
    main.appendChild(ui.el('div', 'cl-name', line.name));

    /* القسم والحجم في سطر واحد: «ساندوتش · وسط 100 جرام» */
    var meta = [];
    var sec = cart.secLabel(line);
    if (sec) meta.push(sec);
    if (line.opt) meta.push(line.opt);
    if (meta.length) main.appendChild(ui.el('div', 'cl-meta', meta.join(' · ')));

    /* الإضافات: سطر تابع بيوضّح كل إضافة وسعرها */
    if (line.addons && line.addons.length) main.appendChild(addonLine(line));

    main.appendChild(ui.el('div', 'cl-price', line.qty + ' × ' + line.price + ' ' + cur));

    /* العيش: بيتغيّر من هنا لكل سطر لوحده */
    if (line.bread) main.appendChild(breadBtn(line));

    row.appendChild(main);

    row.appendChild(ui.el('div', 'cl-total', (line.qty * line.price) + ' ' + cur));

    var st = ui.el('div', 'stepper');
    var minus = ui.btn(line.qty === 1 ? '🗑' : '−', line.qty === 1 ? 'del' : null, function () {
      if (line.qty === 1) cart.remove(line.key);
      else cart.changeQty(line.key, -1);
    });
    minus.setAttribute('aria-label', line.qty === 1 ? T.cart.remove : T.cart.decrease);

    var plus = ui.btn('+', null, function () { cart.changeQty(line.key, 1); });
    plus.setAttribute('aria-label', T.cart.increase);

    st.appendChild(minus);
    st.appendChild(ui.el('span', null, String(line.qty)));
    st.appendChild(plus);
    row.appendChild(st);

    return row;
  }

  /* «إضافات: مخلل +5 · طحينة ×2 +10» */
  function addonLine(line) {
    var parts = line.addons.map(function (a) {
      return cart.addonLabel(a) + ' +' + (a.price * a.qty);
    });
    var box = ui.el('div', 'cl-addons');
    box.appendChild(ui.el('span', 'cl-addons-label', T.cart.addons));
    box.appendChild(ui.el('span', null, parts.join(' · ')));
    return box;
  }

  /* زرار العيش: فينو ⇄ بلدي على السطر ده بس */
  function breadBtn(line) {
    var opts = cart.breadOptions(line.id);
    var label = T.bread.toggle(line.bread);

    if (opts.length < 2) {
      var plain = ui.el('span', 'cl-bread', label);
      return plain;
    }

    var b = ui.btn('', 'cl-bread');
    b.appendChild(ui.el('span', null, label));
    b.appendChild(ui.el('span', 'swap', '⇄'));
    b.setAttribute('aria-label', T.bread.aria(line.bread));
    b.addEventListener('click', function () {
      var changed = cart.toggleBread(line.key);
      if (changed) ui.toast(T.bread.changed(changed.bread));
    });
    return b;
  }

  /* ---------- الإجمالي ---------- */
  function renderTotals() {
    var t = cart.totals(state.mode, state.area);
    var box = ui.$('#cartTotals');
    box.innerHTML = '';

    box.appendChild(row(T.cart.subtotal, t.sub + ' ' + cur));
    if (t.fee > 0) box.appendChild(row(T.cart.fee, t.fee + ' ' + cur));

    var total = ui.el('div', 'row total');
    total.appendChild(ui.el('span', null, T.cart.total));
    total.appendChild(ui.el('b', null, t.total + ' ' + cur));
    box.appendChild(total);

    var note = cart.payNote(state.mode, state.area);
    if (note && cart.count()) box.appendChild(ui.el('div', 'pay-note', note));
  }

  function row(label, value) {
    var r = ui.el('div', 'row');
    r.appendChild(ui.el('span', null, label));
    r.appendChild(ui.el('span', null, value));
    return r;
  }

  /* ---------- ملخص الطلب جوه شاشة البيانات ---------- */
  function renderOrderSum() {
    var t = cart.totals(state.mode, state.area);
    var n = cart.count();
    var box = ui.$('#orderSum');
    if (!box) return;
    box.innerHTML = '';

    box.appendChild(row(T.items(n), t.sub + ' ' + cur));
    if (t.fee > 0) box.appendChild(row(T.cart.fee, t.fee + ' ' + cur));

    var total = ui.el('div', 'row total');
    total.appendChild(ui.el('span', null, T.cart.total));
    total.appendChild(ui.el('b', null, t.total + ' ' + cur));
    box.appendChild(total);

    var note = cart.payNote(state.mode, state.area);
    if (note) box.appendChild(ui.el('div', 'pay-note', note));
  }

  K.ui.cart = { render: render, renderOrderSum: renderOrderSum };

})(window.KEBDA = window.KEBDA || {});

/* ===== js/ui/checkout.js ===== */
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

/* ===== js/ui/memory.js ===== */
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

/* ===== js/analytics.js ===== */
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

/* ===== js/app.js ===== */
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
