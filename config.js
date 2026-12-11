/* =========================================================================
   وان كبدة | ONE KEBDA  —  ملف الإعدادات الوحيد
   كل حاجة محتاج تعدلها (الرقم، المواعيد، العنوان، الأسعار) بتتعدل من هنا.
   بعد أي تعديل: احفظ الملف وارفع الموقع تاني.
   ========================================================================= */

window.ONE_KEBDA = {

  /* ---------------- بيانات المطعم ---------------- */
  restaurant: {
    name: "وان كبدة",
    nameEn: "ONE KEBDA",
    address: "ميت غمر – شارع بورسعيد – بجوار الفول",

    /* الأرقام اللي بتظهر في الموقع */
    phones: ["01060645511", "01124247717"],

    /* الرقم اللي الطلبات بتروح عليه على واتساب
       (بصيغة دولية بدون + وبدون 0 في الأول: 201060645511) */
    whatsapp: "201060645511",

    /* رابط الموقع على الخريطة — بدّل الاسم بإحداثيات المحل بالظبط لو حبيت */
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=ONE+KEBDA+Mit+Ghamr",

    /* المواعيد — دي بيانات مؤقتة (placeholder) عدّلها لمواعيدك الحقيقية */
    hoursText: "يومياً من 11 الصبح لحد 2 بعد منتصف الليل",
    openHour: 11,   /* ساعة الفتح (24 ساعة) */
    closeHour: 2,   /* ساعة القفل (لو أقل من ساعة الفتح يعني القفل بعد منتصف الليل) */

    /* التوصيل */
    delivery: true,          /* لو false بيختفي اختيار التوصيل ويفضل الاستلام بس */
    deliveryFee: 0,          /* رسوم التوصيل بالجنيه — 0 يعني مفيش رسوم بتتضاف */
    deliveryNote: "التوصيل داخل ميت غمر",

    /* ملاحظة صغيرة تحت زرار واتساب */
    orderNote: "هيتفتح واتساب برسالة فيها طلبك كامل — ابعت الرسالة وخلاص."
  },

  /* ---------------- المنيو ----------------
     كل قسم: { title, note?, items: [...] }
     الصنف بسعر واحد:  { name: "كبدة اسكندراني", price: 30 }
     الصنف بسعرين:     { name: "كفتة", options: [ {label:"عادي", price:40}, {label:"كبير", price:50} ] }
     ملاحظة: الأسعار والكلام منقولين زي ما هما في المنيو المطبوع.
  ------------------------------------------ */
  menu: [

    {
      title: "ساندوتشات واحد كبدة",
      note: "فينو و بلدي",
      items: [
        { name: "كبدة اسكندراني", price: 30 },
        { name: "سجق اسكندراني", price: 30 },
        { name: "سجق جريل", price: 30 },
        { name: "كبدة بالردة", price: 30 },
        { name: "كبدة و سجق", price: 30 },
        { name: "سوسيس", price: 30 },
        { name: "كفتة", options: [ { label: "عادي", price: 40 }, { label: "كبير", price: 50 } ] },
        { name: "شيش طاووق", price: 45 },
        { name: "استربس", price: 30 },
        { name: "كوردن بلو", price: 30 },
        { name: "بانيه", price: 30 },
        { name: "بطاطس", price: 15 },
        { name: "بطاطس سوري", price: 40 }
      ]
    },

    {
      title: "الحواوشي",
      items: [
        { name: "دواوشي لحمة", price: 50 },
        { name: "دواوشي لحمة موزريلا", price: 60 },
        { name: "دواوشي وش بيتزا", price: 60 },
        { name: "دواوشي سجق", price: 50 },
        { name: "دواوشي سجق موزريلا", price: 60 }
      ]
    },

    {
      title: "بوكس النص ½",
      items: [
        { name: "بوكس النص", price: 100, desc: "نص كبدة اسكندراني + بطاطس" }
      ]
    },

    {
      title: "الطلبات",
      items: [
        { name: "كبدة اسكندراني", options: [ { label: "نص", price: 50 }, { label: "كامل", price: 100 } ] },
        { name: "كبدة بالردة", options: [ { label: "نص", price: 50 }, { label: "كامل", price: 100 } ] },
        { name: "كبدة جريل", options: [ { label: "نص", price: 50 }, { label: "كامل", price: 100 } ] },
        { name: "كبدة و سجق", options: [ { label: "نص", price: 50 }, { label: "كامل", price: 100 } ] },
        { name: "سجق اسكندراني", options: [ { label: "نص", price: 50 }, { label: "كامل", price: 100 } ] },
        { name: "سجق جريل", options: [ { label: "نص", price: 50 }, { label: "كامل", price: 100 } ] },
        { name: "كفتة", options: [ { label: "نص", price: 75 }, { label: "كامل", price: 140 } ] }
      ]
    },

    {
      title: "بوكسات",
      items: [
        { name: "بوكس السنجل", price: 130, desc: "2 كبدة – 1 كفتة – 1 دواوشي" },
        { name: "بوكس الدبل", price: 250, desc: "3 كبدة – 2 كفتة – 2 دواوشي" },
        { name: "بوكس الشلة", price: 470, desc: "4 كبدة – 3 كفتة – 3 دواوشي – 4 سجق" }
      ]
    },

    {
      title: "مكرونة ريد صوص",
      items: [
        { name: "سادة", price: 35 },
        { name: "كبدة اسكندراني", price: 65 },
        { name: "كبدة و سجق", price: 65 },
        { name: "سجق اسكندراني", price: 65 },
        { name: "سجق جريل", price: 70 },
        { name: "استربس", price: 75 },
        { name: "كوردن بلو", price: 75 },
        { name: "بانيه", price: 75 },
        { name: "كفتة", price: 90 }
      ]
    },

    {
      title: "مكرونة وايت صوص",
      items: [
        { name: "سادة", price: 50 },
        { name: "بانيه", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 75 } ] },
        { name: "استربس", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 80 } ] },
        { name: "كوردن بلو", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 80 } ] },
        { name: "كرسي", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 75 } ] },
        { name: "شيش طاووق", price: 100 },
        { name: "سوسيس", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 75 } ] },
        { name: "سجق جريل", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 75 } ] },
        { name: "سجق اسكندراني", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 75 } ] },
        { name: "كبدة اسكندراني", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 75 } ] },
        { name: "كبدة و سجق", options: [ { label: "صغير", price: 50 }, { label: "كبير", price: 75 } ] },
        { name: "كفتة", options: [ { label: "صغير", price: 65 }, { label: "كبير", price: 100 } ] }
      ]
    },

    {
      title: "وجبات",
      note: "مكرونة وايت صوص + بطاطس + مخلل",
      items: [
        { name: "كبدة اسكندراني", price: 90 },
        { name: "كبدة جريل", price: 100 },
        { name: "سجق اسكندراني", price: 90 },
        { name: "سجق جريل", price: 95 },
        { name: "شيش", price: 120 },
        { name: "كفتة", price: 120 },
        { name: "استربس", price: 120 },
        { name: "بانيه", price: 95 },
        { name: "كوردن بلو", price: 95 }
      ]
    },

    {
      title: "اضافات",
      items: [
        { name: "زجاجة بيبسي", price: 10 },
        { name: "باكت بطاطس", options: [ { label: "صغير", price: 25 }, { label: "كبير", price: 45 } ] },
        { name: "باكت بطاطس موزريلا", price: 35 },
        { name: "باكت بطاطس كرسي", price: 45 },
        { name: "مخلل", price: 5 },
        { name: "طحينة", price: 5 }
      ]
    }

  ]
};
