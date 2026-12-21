#!/usr/bin/env node
/* =========================================================================
   بيبني ملفين من المصادر اللي جنبه:
     css/site.css   ← css/*.css   (بالترتيب اللي تحت)
     js/site.js     ← js/*.js     (بالترتيب اللي تحت)

   الاستخدام:  node tools/bundle.mjs

   عدّل في ملفات css/ و js/ زي العادة، وبعدين شغّل الأمر ده وارفع
   css/site.css و js/site.js مع التعديل (الصفحة بتقرأ الملفين دول بس).
   الترتيب مهم: الخطوط الأول، وكل ملف بيعرّف حاجة لازم اللي بعده يلاقيها.
   ========================================================================= */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const CSS = ['fonts', 'theme', 'layout', 'menu', 'sheet', 'forms', 'picker', 'memory'];
const JS = [
  'arabic', 'config', 'settings', 'strings', 'menu', 'featured', 'addons', 'state', 'cart', 'customer', 'last-order',
  'whatsapp', 'validate',
  'ui/kit', 'ui/status', 'ui/menu', 'ui/cart', 'ui/checkout', 'ui/memory',
  'analytics', 'app'
];

const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

function build(ext, dir, list, out, banner) {
  const parts = list.map((name) => {
    const file = join(root, dir, name + '.' + ext);
    return '\n/* ===== ' + dir + '/' + name + '.' + ext + ' ===== */\n' + readFileSync(file, 'utf8').trimEnd() + '\n';
  });
  const text = '/* ' + banner + ' — اتولدت بـ node tools/bundle.mjs (' + stamp + ' UTC).\n   عدّل في css/ و js/ وبعدين شغّل الأمر تاني. متعدّلش الملف ده بإيدك. */\n' + parts.join('');
  mkdirSync(dirname(join(root, out)), { recursive: true });
  writeFileSync(join(root, out), text);
  return text.length;
}

const cssSize = build('css', 'css', CSS, 'css/site.css', 'css/site.css');
const jsSize = build('js', 'js', JS, 'js/site.js', 'js/site.js');

console.log('css/site.css', cssSize, 'bytes');
console.log('js/site.js ', jsSize, 'bytes');
