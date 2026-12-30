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
