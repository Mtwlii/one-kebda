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
