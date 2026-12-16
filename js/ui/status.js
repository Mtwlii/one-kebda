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
