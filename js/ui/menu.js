/* =========================================================================
   المنيو على الصفحة — الكروت، زراير الأقسام، سطر الصنف، وشيت الاختيار
   (الحجم / العيش).
   ========================================================================= */

(function (K) {
  'use strict';

  var C = K.config;
  var T = K.text;
  var ui = K.ui;
  var cart = K.cart;

  var pickItem = null;
  var pick = { opt: null, bread: null };

  /* ---------- بناء المنيو ---------- */
  function render() {
    var nav = ui.$('#cats');
    var main = ui.$('#menu');
    nav.innerHTML = '';
    main.innerHTML = '';

    K.menu.forEach(function (sec) {
      var secId = 'sec-' + sec.id;

      var chip = ui.el('a', 'chip', sec.title);
      chip.href = '#' + secId;
      nav.appendChild(chip);

      var card = ui.el('section', 'card');
      card.id = secId;

      var head = ui.el('div', 'sec-head');
      var ribbon = ui.el('h2', 'ribbon');
      ribbon.appendChild(ui.el('span', null, sec.title));
      head.appendChild(ribbon);
      card.appendChild(head);

      if (sec.note) card.appendChild(ui.el('p', 'sec-note', sec.note));

      var list = ui.el('ul', 'items');
      sec.items.forEach(function (it) {
        list.appendChild(itemRow(it));
      });
      card.appendChild(list);
      main.appendChild(card);
    });

    watchSections();
  }

  function itemRow(it) {
    var li = ui.el('li');
    var row = ui.el('button', 'item');
    row.type = 'button';
    row.setAttribute('data-id', it._id);

    var name = ui.el('span', 'item-name', it.name);
    if (it.desc) name.appendChild(ui.el('span', 'item-desc', it.desc));
    else if (it._bread) name.appendChild(ui.el('span', 'item-desc', T.breadHint));
    row.appendChild(name);
    row.appendChild(ui.el('span', 'dots'));

    var price = ui.el('span', 'price', priceText(it));
    price.setAttribute('dir', 'ltr');
    row.appendChild(price);

    var add = ui.el('span', 'add', '+');
    add.setAttribute('aria-hidden', 'true');
    row.appendChild(add);

    row.setAttribute('aria-label', T.addAria(it.name));
    row.addEventListener('click', function () {
      if (it.options || it._bread) openPicker(it);
      else quickAdd(it);
    });

    li.appendChild(row);
    return li;
  }

  /* السعر اللي في سطر الصنف: سعر واحد، أو أسعار الحجمين (50 / 100) */
  function priceText(it) {
    if (!it.options) return String(it.price);
    return it.options.map(function (o) { return o.price; }).join(' / ');
  }

  function quickAdd(it) {
    cart.add(it, {});
    ui.toast(T.toast.added);
    vibrate();
  }

  function vibrate() {
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
  }

  /* ---------- شيت الاختيار ---------- */
  function openPicker(it) {
    pickItem = it;
    pick = { opt: null, bread: null };

    ui.$('#pickTitle').textContent = it.name;
    var box = ui.$('#pickOptions');
    box.innerHTML = '';
    if (it._bread) box.appendChild(group(T.picker.bread, it._bread.map(function (b) { return { label: b }; }), 'bread'));
    if (it.options) box.appendChild(group(T.picker.size, it.options, 'opt'));
    updateAddButton();

    ui.$('#pickAdd').textContent = T.picker.add;
    ui.sheet.open('#pickSheet');
  }

  function group(label, opts, key) {
    var g = ui.el('div', 'pick-group');
    g.appendChild(ui.el('p', 'pick-label', label));
    var row = ui.el('div', 'pick-btns');

    opts.forEach(function (o) {
      var b = ui.btn('', 'pick-btn');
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

  function updateAddButton() {
    var btn = ui.$('#pickAdd');
    var needSize = pickItem && pickItem.options && !pick.opt;
    var needBread = pickItem && pickItem._bread && !pick.bread;
    btn.disabled = !!(needSize || needBread);
    btn.textContent = needBread ? T.picker.needBread : (needSize ? T.picker.needSize : T.picker.add);
  }

  function closePicker() {
    ui.sheet.close('#pickSheet');
    pickItem = null;
  }

  function confirmPick() {
    if (!pickItem) return;
    var it = pickItem;
    var sel = { opt: pick.opt, bread: pick.bread };
    closePicker();
    cart.add(it, sel);
    ui.toast(T.toast.added);
    vibrate();
  }

  /* ---------- تمييز القسم اللي إحنا فيه في شريط الأقسام ---------- */
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    var chips = ui.$$('#cats .chip');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        chips.forEach(function (c) {
          c.classList.toggle('on', c.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-70px 0px -65% 0px', threshold: 0 });
    ui.$$('#menu .card').forEach(function (c) { io.observe(c); });
  }

  function init() {
    ui.$('#pickAdd').addEventListener('click', function () {
      if (!this.disabled) confirmPick();
    });
    ui.$('#pickSheet').addEventListener('click', function (e) {
      if (e.target.id === 'pickSheet') closePicker();
    });
  }

  K.ui.menu = { render: render, init: init, closePicker: closePicker };

})(window.KEBDA = window.KEBDA || {});
