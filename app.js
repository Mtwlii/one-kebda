/* =========================================================================
   وان كبدة | ONE KEBDA — app.js
   مفيش سيرفر ولا قاعدة بيانات: السلة محفوظة في المتصفح، والطلب بيتبعت واتساب.
   ========================================================================= */
(function () {
  'use strict';

  var CFG = window.ONE_KEBDA;
  var R = CFG.restaurant;
  var STORE = 'onekebda.cart.v2';

  var cart = loadCart();
  var mode = R.delivery === false ? 'pickup' : 'delivery';
  var pendingItem = null;
  var lastWaUrl = '';

  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function waNumber(p) { return String(p || '').replace(/[^0-9]/g, ''); }

  /* ---------------- تخزين السلة ---------------- */
  function loadCart() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (l) {
        return l && l.key && typeof l.price === 'number' && l.qty > 0;
      });
    } catch (e) { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch (e) {}
  }

  /* ---------------- فهرسة المنيو ---------------- */
  var ITEMS = {};
  CFG.menu.forEach(function (sec, si) {
    sec.items.forEach(function (it, ii) {
      it._id = 's' + si + 'i' + ii;
      ITEMS[it._id] = it;
    });
  });

  /* الأصناف اللي بيتطلب فيها نوع العيش (قسم الساندوتشات) */
  function isSandwich(item) {
    return !!item && item._id.indexOf('s0i') === 0;
  }

  /* ---------------- بناء المنيو ---------------- */
  function buildMenu() {
    var nav = $('#cats');
    var main = $('#menu');

    CFG.menu.forEach(function (sec, si) {
      var secId = 'sec-' + si;

      var chip = el('a', 'chip', sec.title);
      chip.href = '#' + secId;
      nav.appendChild(chip);

      var card = el('section', 'card');
      card.id = secId;

      var head = el('div', 'sec-head');
      var ribbon = el('h2', 'ribbon');
      ribbon.appendChild(el('span', null, sec.title));
      head.appendChild(ribbon);
      card.appendChild(head);

      if (sec.note) card.appendChild(el('p', 'sec-note', sec.note));

      var list = el('ul', 'items');
      sec.items.forEach(function (it) {
        var li = el('li');
        var row = el('button', 'item');
        row.type = 'button';
        row.setAttribute('data-id', it._id);

        var name = el('span', 'item-name', it.name);
        if (it.desc) name.appendChild(el('span', 'item-desc', it.desc));
        else if (isSandwich(it)) name.appendChild(el('span', 'item-desc', 'فينو أو بلدي'));
        row.appendChild(name);
        row.appendChild(el('span', 'dots'));

        var priceTxt = it.options
          ? it.options.map(function (o) { return o.price; }).join(' / ')
          : it.price;
        var price = el('span', 'price', String(priceTxt));
        price.setAttribute('dir', 'ltr');
        row.appendChild(price);
        row.setAttribute('aria-label', 'أضف ' + it.name);

        var add = el('span', 'add', '+');
        add.setAttribute('aria-hidden', 'true');
        row.appendChild(add);

        li.appendChild(row);
        list.appendChild(li);
      });

      card.appendChild(list);
      main.appendChild(card);
    });

    main.addEventListener('click', function (e) {
      var row = e.target.closest('.item');
      if (!row) return;
      var item = ITEMS[row.getAttribute('data-id')];
      if (!item) return;
      if (item.options || isSandwich(item)) openPicker(item);
      else addToCart(item, null, null);
    });

    // تمييز القسم الحالي في الشريط
    if ('IntersectionObserver' in window) {
      var chips = Array.prototype.slice.call(nav.querySelectorAll('.chip'));
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          chips.forEach(function (c) {
            c.classList.toggle('on', c.getAttribute('href') === '#' + en.target.id);
          });
        });
      }, { rootMargin: '-70px 0px -65% 0px', threshold: 0 });
      Array.prototype.forEach.call(main.querySelectorAll('.card'), function (c) { io.observe(c); });
    }
  }

  /* ---------------- السلة ---------------- */
  function addToCart(item, optLabel, breadLabel) {
    var price = item.price;
    if (optLabel && item.options) {
      for (var i = 0; i < item.options.length; i++) {
        if (item.options[i].label === optLabel) price = item.options[i].price;
      }
    }
    var key = item._id + '|' + (optLabel || '') + '|' + (breadLabel || '');
    var line = null;
    for (var k = 0; k < cart.length; k++) if (cart[k].key === key) line = cart[k];

    if (line) line.qty += 1;
    else cart.push({
      key: key,
      id: item._id,
      name: item.name,
      opt: optLabel || null,
      bread: breadLabel || null,
      price: price,
      qty: 1
    });

    saveCart();
    renderCart();
    toast('تمت الإضافة ✓');
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
  }

  function changeQty(key, delta) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].key !== key) continue;
      cart[i].qty += delta;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      break;
    }
    saveCart();
    renderCart();
  }

  function removeLine(key) {
    cart = cart.filter(function (l) { return l.key !== key; });
    saveCart();
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveCart();
    renderCart();
  }

  function noteActive() {
    return mode === 'delivery' && (Number(R.deliveryFee) || 0) === 0 && !!R.deliveryNote;
  }

  function totals() {
    var sub = 0;
    cart.forEach(function (l) { sub += l.price * l.qty; });
    var fee = (mode === 'delivery' && R.delivery !== false) ? (Number(R.deliveryFee) || 0) : 0;
    return { sub: sub, fee: fee, total: sub + fee };
  }

  function renderCart() {
    var t = totals();
    var count = cart.reduce(function (n, l) { return n + l.qty; }, 0);

    // شريط السلة
    var bar = $('#cartbar');
    $('#cartCount').textContent = count;
    $('#cartTotal').textContent = t.total + ' ج.م';
    $('#cartSub').textContent = count ? (count === 1 ? 'صنف واحد' : count + ' أصناف') : 'السلة فاضية';
    bar.classList.toggle('show', count > 0);
    bar.setAttribute('aria-hidden', count ? 'false' : 'true');

    // محتوى السلة
    var box = $('#cartItems');
    box.innerHTML = '';
    if (!cart.length) {
      var e = el('div', 'empty');
      e.appendChild(el('span', 'big', '🛒'));
      e.appendChild(document.createTextNode('السلة فاضية — اختار من المنيو وابدأ'));
      box.appendChild(e);
    } else {
      cart.forEach(function (l) {
        var line = el('div', 'cart-line');
        var main = el('div', 'cl-main');
        var nm = el('div', 'cl-name', l.name);
        var extras = [];
        if (l.opt) extras.push(l.opt);
        if (l.bread) extras.push(l.bread);
        if (extras.length) nm.appendChild(el('small', null, ' - ' + extras.join(' · ')));
        main.appendChild(nm);
        var unit = el('div', 'cl-price');
        var bdi = el('bdi', null, l.qty + ' × ' + l.price + ' ج.م');
        unit.appendChild(bdi);
        main.appendChild(unit);
        line.appendChild(main);

        var lt = el('div', 'cl-total', (l.qty * l.price) + ' ج.م');
        line.appendChild(lt);

        var st = el('div', 'stepper');
        var minus = el('button', l.qty === 1 ? 'del' : null, l.qty === 1 ? '🗑' : '−');
        minus.type = 'button';
        minus.setAttribute('aria-label', l.qty === 1 ? 'حذف' : 'تقليل');
        minus.addEventListener('click', function () {
          if (l.qty === 1) removeLine(l.key); else changeQty(l.key, -1);
        });
        var plus = el('button', null, '+');
        plus.type = 'button';
        plus.setAttribute('aria-label', 'زيادة');
        plus.addEventListener('click', function () { changeQty(l.key, 1); });
        st.appendChild(minus);
        st.appendChild(el('span', null, String(l.qty)));
        st.appendChild(plus);
        line.appendChild(st);
        box.appendChild(line);
      });
    }

    // الإجمالي
    var tt = $('#cartTotals');
    tt.innerHTML = '';
    tt.appendChild(row('المجموع', t.sub + ' ج.م'));
    if (t.fee > 0) tt.appendChild(row('التوصيل', t.fee + ' ج.م'));
    var totalRow = row('الإجمالي', '');
    totalRow.classList.add('total');
    var b = el('b', null, t.total + ' ج.م');
    totalRow.innerHTML = '';
    totalRow.appendChild(el('span', null, 'الإجمالي'));
    totalRow.appendChild(b);
    tt.appendChild(totalRow);
    if (noteActive()) tt.appendChild(el('div', 'pay-note', R.deliveryNote));

    renderOrderSum();
  }

  function row(label, value) {
    var r = el('div', 'row');
    r.appendChild(el('span', null, label));
    r.appendChild(el('span', null, value));
    return r;
  }
  function row2(text) {
    var r = el('div', 'row muted');
    r.appendChild(el('span', null, text));
    return r;
  }

  function renderOrderSum() {
    var t = totals();
    var box = $('#orderSum');
    box.innerHTML = '';
    var r1 = el('div', 'row');
    r1.appendChild(el('span', null, cart.reduce(function (n, l) { return n + l.qty; }, 0) + ' صنف'));
    r1.appendChild(el('span', null, t.sub + ' ج.م'));
    box.appendChild(r1);
    if (t.fee > 0) {
      var r2 = el('div', 'row');
      r2.appendChild(el('span', null, 'التوصيل'));
      r2.appendChild(el('span', null, t.fee + ' ج.م'));
      box.appendChild(r2);
    }
    var rt = el('div', 'row total');
    rt.appendChild(el('span', null, 'الإجمالي'));
    rt.appendChild(el('b', null, t.total + ' ج.م'));
    box.appendChild(rt);
    if (noteActive()) box.appendChild(el('div', 'pay-note', R.deliveryNote));
  }

  /* ---------------- اختيار الحجم ---------------- */
  var pickChoice = { opt: null, bread: null };

  function pickGroup(label, items, key) {
    var g = el('div', 'pick-group');
    g.appendChild(el('p', 'pick-label', label));
    var row = el('div', 'pick-btns');
    items.forEach(function (it) {
      var b = el('button', 'pick-btn');
      b.type = 'button';
      b.setAttribute('data-key', key);
      b.setAttribute('data-val', it.label);
      b.appendChild(el('span', null, it.label));
      if (it.price != null) b.appendChild(el('em', null, it.price + ' ج.م'));
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(row.querySelectorAll('.pick-btn'), function (x) {
          x.classList.toggle('on', x === b);
        });
        pickChoice[key] = it.label;
        updatePickAdd();
      });
      row.appendChild(b);
    });
    g.appendChild(row);
    return g;
  }

  function updatePickAdd() {
    var needOpt = pendingItem && pendingItem.options && !pickChoice.opt;
    var needBread = pendingItem && isSandwich(pendingItem) && !pickChoice.bread;
    var btn = $('#pickAdd');
    btn.disabled = !!(needOpt || needBread);
    btn.textContent = needBread ? 'اختار العيش الأول' : (needOpt ? 'اختار الحجم الأول' : 'أضف للسلة');
  }

  function openPicker(item) {
    pendingItem = item;
    pickChoice = { opt: null, bread: null };
    $('#pickTitle').textContent = item.name;
    var box = $('#pickOptions');
    box.innerHTML = '';
    if (isSandwich(item)) box.appendChild(pickGroup('العيش', [{ label: 'فينو' }, { label: 'بلدي' }], 'bread'));
    if (item.options) box.appendChild(pickGroup('الحجم', item.options, 'opt'));
    updatePickAdd();
    openSheet('#pickSheet');
  }

  function closePicker() {
    closeSheet('#pickSheet');
    pendingItem = null;
  }

  /* ---------------- الشيت ---------------- */
  function openSheet(sel) {
    var s = $(sel);
    s.classList.add('show');
    s.setAttribute('aria-hidden', 'false');
    $('#backdrop').classList.add('show');
    document.body.classList.add('locked');
  }
  function closeSheet(sel) {
    var s = $(sel);
    s.classList.remove('show');
    s.setAttribute('aria-hidden', 'true');
    if (!$('#sheet').classList.contains('show') && !$('#pickSheet').classList.contains('show')) {
      $('#backdrop').classList.remove('show');
      document.body.classList.remove('locked');
    }
  }

  function showView(name) {
    $('#cartView').hidden = name !== 'cart';
    $('#checkoutView').hidden = name !== 'checkout';
    $('#doneView').hidden = name !== 'done';
    $('#sheet').scrollTop = 0;
  }

  /* ---------------- الفاليديشن ---------------- */
  function normPhone(v) {
    var map = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
    var s = String(v || '')
      .replace(/[٠-٩]/g, function (d) { return map[d]; })
      .replace(/[^0-9+]/g, '');
    if (/^\+?20\d{10}$/.test(s)) s = '0' + s.replace(/^\+?20/, '');
    else if (/^1[0125]\d{8}$/.test(s)) s = '0' + s;
    return s;
  }

  function setErr(id, msg) {
    var w = $('#w-' + id);
    if (!w) return;
    w.classList.toggle('bad', !!msg);
    var p = w.querySelector('.err-msg');
    if (p) p.textContent = msg || '';
  }

  function validate() {
    var ok = true;

    var name = $('#fName').value.trim();
    if (name.length < 2) { setErr('name', 'اكتب اسمك عشان نعرف ننادي عليك'); ok = false; }
    else setErr('name', '');

    var phone = normPhone($('#fPhone').value);
    if (!/^01[0125]\d{8}$/.test(phone)) {
      setErr('phone', 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015');
      ok = false;
    } else setErr('phone', '');

    var addr = $('#fAddress').value.trim();
    if (mode === 'delivery' && addr.length < 6) {
      setErr('address', 'اكتب العنوان بالتفصيل عشان الطلب يوصلك');
      ok = false;
    } else setErr('address', '');

    if (!cart.length) { toast('السلة فاضية'); ok = false; }
    return ok;
  }

  /* ---------------- رسالة واتساب ---------------- */
  function buildMessage(name, phone, addr, notes) {
    var t = totals();
    var lines = [];
    lines.push('*طلب جديد – ' + R.name + '*');

    /* كل صنف تحت اسم القسم بتاعه، بترتيب المنيو، والترقيم ماشي على الطلب كله */
    var bySec = {};
    cart.forEach(function (l) {
      var m = /^s(\d+)i/.exec(l.id);
      var si = m ? Number(m[1]) : 0;
      (bySec[si] = bySec[si] || []).push(l);
    });
    var n = 0;
    Object.keys(bySec).map(Number).sort(function (a, b) { return a - b; }).forEach(function (si) {
      var sec = CFG.menu[si];
      lines.push('*' + (sec ? sec.title : 'أصناف') + '*');
      bySec[si].forEach(function (l) {
        n++;
        var ex = [];
        if (l.opt) ex.push(l.opt);
        if (l.bread) ex.push(l.bread);
        lines.push(n + '. ' + l.name + (ex.length ? ' (' + ex.join(' · ') + ')' : '') +
          ' × ' + l.qty + ' = ' + (l.price * l.qty) + ' ج.م');
      });
    });

    lines.push('--------------------------');
    lines.push('*الإجمالي: ' + t.total + ' ج.م*');
    if (noteActive()) lines.push('⚠️ ' + R.deliveryNote);
    lines.push('--------------------------');
    lines.push('*طريقة الاستلام:* ' + (mode === 'delivery' ? 'توصيل' : 'استلام من الفرع'));
    lines.push('*الاسم:* ' + name);
    lines.push('*الموبايل:* ' + phone);
    if (mode === 'delivery') lines.push('*العنوان:* ' + addr);
    if (notes) lines.push('*ملاحظات:* ' + notes);
    var d = new Date();
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    lines.push('');
    lines.push('🕒 ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' – ' + p2(d.getHours()) + ':' + p2(d.getMinutes()));
    return lines.join('\n');
  }

  function waLink(msg) {
    return 'https://wa.me/' + waNumber(R.whatsapp) + '?text=' + encodeURIComponent(msg);
  }

  function submitOrder(e) {
    e.preventDefault();
    if (!validate()) {
      var bad = $('#checkoutView .field.bad');
      if (bad) bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var btn = $('#sendBtn');
    btn.disabled = true;
    setTimeout(function () { btn.disabled = false; }, 1500);

    lastWaUrl = waLink(buildMessage(
      $('#fName').value.trim(),
      normPhone($('#fPhone').value),
      $('#fAddress').value.trim(),
      $('#fNotes').value.trim()
    ));
    window.open(lastWaUrl, '_blank');
    showView('done');
  }

  /* ---------------- توست ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  /* ---------------- بيانات المطعم ---------------- */
  function fillInfo() {
    $('#address').textContent = R.address;
    $('#infoAddress').textContent = R.address;
    $('#infoHours').textContent = R.hoursText;
    $('#footName').textContent = R.name + ' — ' + R.nameEn;
    $('#orderNote').textContent = R.orderNote || '';

    var phones = R.phones || [];
    var call = R.callPhone || phones[0] || '';
    $('#callBtn').href = 'tel:' + waNumber(call);
    $('#callBtn').textContent = 'اتصل بينا';

    var box = $('#infoPhones');
    box.innerHTML = '';
    phones.forEach(function (p, i) {
      if (i) box.appendChild(document.createTextNode(' · '));
      var a = el('a', null, p);
      a.href = 'tel:' + waNumber(p);
      box.appendChild(a);
    });

    $('#mapsBtn').href = R.mapsUrl || '#';

    // مفتوح / مقفول
    var h = new Date().getHours() + new Date().getMinutes() / 60;
    var o = Number(R.openHour), c = Number(R.closeHour);
    var open;
    if (isNaN(o) || isNaN(c) || o === c) open = true;
    else if (o < c) open = h >= o && h < c;
    else open = h >= o || h < c;

    var pill = $('#statusPill');
    pill.textContent = open ? 'مفتوح دلوقتي' : 'مقفول دلوقتي';
    pill.classList.toggle('closed', !open);
    $('#hoursPill').textContent = R.hoursText;
  }

  /* ---------------- ربط الأحداث ---------------- */
  function bind() {
    $('#openCart').addEventListener('click', function () {
      showView(cart.length ? 'cart' : 'cart');
      openSheet('#sheet');
    });
    $('#closeSheet').addEventListener('click', function () { closeSheet('#sheet'); });
    $('#backdrop').addEventListener('click', function () {
      closeSheet('#sheet');
      closeSheet('#pickSheet');
    });
    $('#pickSheet').addEventListener('click', function (e) {
      if (e.target.id === 'pickSheet') closePicker();
    });

    $('#clearCart').addEventListener('click', function () {
      if (!cart.length) return;
      if (window.confirm('تفضي السلة كلها؟')) clearCart();
    });

    $('#toCheckout').addEventListener('click', function () {
      if (!cart.length) { toast('السلة فاضية'); return; }
      showView('checkout');
    });
    $('#backToCart').addEventListener('click', function () { showView('cart'); });

    $('#modePills').addEventListener('click', function (e) {
      var b = e.target.closest('.pill-btn');
      if (!b) return;
      mode = b.getAttribute('data-mode');
      Array.prototype.forEach.call(this.querySelectorAll('.pill-btn'), function (x) {
        x.classList.toggle('is-on', x === b);
      });
      var wrap = $('#w-address');
      wrap.querySelector('label').innerHTML = mode === 'delivery'
        ? 'العنوان'
        : 'العنوان <small>(اختياري – لو حابب تدلنا)</small>';
      if (mode === 'pickup') setErr('address', '');
      renderCart();
    });

    $('#pickAdd').addEventListener('click', function () {
      if (!pendingItem || this.disabled) return;
      var it = pendingItem;
      var opt = pickChoice.opt, br = pickChoice.bread;
      closePicker();
      addToCart(it, opt, br);
    });

    $('#orderForm').addEventListener('submit', submitOrder);

    $('#reopenWa').addEventListener('click', function () {
      if (lastWaUrl) window.open(lastWaUrl, '_blank');
    });
    $('#newOrder').addEventListener('click', function () {
      clearCart();
      closeSheet('#sheet');
      showView('cart');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // اقفل بالـ Escape
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeSheet('#sheet');
      closeSheet('#pickSheet');
    });

    // تنظيف فوري لأي رسالة خطأ لما المستخدم يكتب
    ['fName', 'fPhone', 'fAddress'].forEach(function (id) {
      var inp = $('#' + id);
      inp.addEventListener('input', function () {
        var w = inp.closest('.field');
        if (w) w.classList.remove('bad');
      });
    });
  }

  /* ---------------- تشغيل ---------------- */
  fillInfo();
  buildMenu();
  bind();
  renderCart();

  if (!R.delivery) {
    var pd = $('#modePills .pill-btn[data-mode="delivery"]');
    if (pd) pd.style.display = 'none';
    mode = 'pickup';
    var pk = $('#modePills .pill-btn[data-mode="pickup"]');
    if (pk) pk.classList.add('is-on');
  }
})();
