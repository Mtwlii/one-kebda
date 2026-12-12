/* =========================================================================
   المنيو — كل قسم هنا بيتحول لكارت في الصفحة ولزرار في شريط الأقسام.

   شكل القسم:
     { id: 'short-name', title: 'اسم القسم', note: 'سطر صغير تحت العنوان (اختياري)',
       bread: ['فينو','بلدي'],            // اختياري: لو القسم كله بيتسأل على نوع العيش
       items: [ ... ] }

   شكل الصنف:
     { name: 'كبدة اسكندراني', price: 30 }                       // سعر واحد
     { name: 'كبدة بالردة', price: 30, desc: 'وصف تحت الاسم' }     // سعر واحد + وصف
     { name: 'كفتة', options: [ { label:'وسط 100 جرام', price:75 },
                                { label:'كبير 200 جرام', price:140 } ] }  // سعرين

   ملاحظة: أسماء الأقسام والأسعار منقولة زي ما هي في المنيو المطبوع.
   الأسعار اللي بتظهر في سطر الصنف هي أسعار الأوبشنز (50 / 100) — الجرامات
   بتظهر بس في شيت الاختيار، زي ما صاحب المطعم طلب.
   ========================================================================= */

(function (K) {
  'use strict';

  K.menu = [

    {
      id: 'sandwiches',
      title: 'ساندوتشات واحد كبدة',
      note: 'فينو و بلدي',
      bread: ['فينو', 'بلدي'],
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
      title: 'بوكس النص ½',
      items: [
        { name: 'بوكس النص', price: 100, desc: '٥ نص كبدة اسكندراني + بطاطس' }
      ]
    },

    {
      id: 'orders',
      title: 'الطلبات',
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
      items: [
        { name: 'بوكس السنجل', price: 130, desc: '2 كبدة – 1 كفتة – 1 حواوشي' },
        { name: 'بوكس الدبل', price: 250, desc: '3 كبدة – 2 كفتة – 2 حواوشي' },
        { name: 'بوكس الشلة', price: 470, desc: '4 كبدة – 3 كفتة – 3 حواوشي – 4 سجق' }
      ]
    },

    {
      id: 'pasta-red',
      title: 'مكرونة ريد صوص',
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
      items: [
        { name: 'سادة', price: 50 },
        { name: 'بانيه', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
        { name: 'استربس', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 80 } ] },
        { name: 'كوردن بلو', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 80 } ] },
        { name: 'كرسي', options: [ { label: 'صغير', price: 50 }, { label: 'كبير', price: 75 } ] },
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
      items: [
        { name: 'ويسكي حلال', price: 10 },
        { name: 'باكت بطاطس', options: [ { label: 'صغير', price: 25 }, { label: 'كبير', price: 45 } ] },
        { name: 'باكت بطاطس موزريلا', price: 35 },
        { name: 'باكت بطاطس كرسي', price: 45 },
        { name: 'مخلل', price: 5 },
        { name: 'طحينة', price: 5 }
      ]
    }

  ];

})(window.KEBDA = window.KEBDA || {});
