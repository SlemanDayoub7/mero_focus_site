const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = __dirname;
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'i18n.js'), 'utf8'), context);
const dict = context.window.LANDING_I18N;
const release = context.window.LANDING_RELEASE_URL;

let problems = [];

function lookup(lang, key) {
  return key.split('.').reduce((v, k) => (v == null ? undefined : v[k]), dict[lang]);
}

for (const file of [
  'index.html',
  'en/index.html',
  'privacy.html',
  'en/privacy.html',
  'terms.html',
  'en/terms.html',
]) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const lang = file.startsWith('en/') ? 'en' : 'ar';
  const keys = [
    ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/data-i18n-html="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/data-i18n-index="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/data-i18n-index-html="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/data-i18n-aria="([^"]+)"/g)].map((m) => m[1]),
  ];
  for (const key of keys) {
    if (lookup(lang, key) === undefined) problems.push(`${file}: missing copy key ${key}`);
  }
  for (const tag of html.matchAll(/<img\b[^>]*>/g)) {
    for (const attr of tag[0].matchAll(/\b(?:data-)?src="([^"]+)"/g)) {
      const src = attr[1];
      if (/^(?:https?:|data:)/.test(src)) continue;
      const target = path.resolve(root, file.startsWith('en/') ? path.dirname(file) : '.', src);
      if (!fs.existsSync(target)) problems.push(`${file}: missing image ${src}`);
    }
  }
  for (const m of html.matchAll(/href="(?:\.\.\/)?assets\/([^"#]+)(?:#[^"]*)?"/g)) {
    const target = path.resolve(root, 'assets', m[1]);
    if (!fs.existsSync(target)) problems.push(`${file}: missing asset ${m[1]}`);
  }
  for (const m of html.matchAll(/href="((?:\.\.\/)?downloads\/[^"#?]+)"/g)) {
    const target = path.resolve(root, file.startsWith('en/') ? path.dirname(file) : '.', m[1]);
    if (!fs.existsSync(target)) problems.push(`${file}: missing download ${m[1]}`);
  }
  const ctaTags = [...html.matchAll(/<a\b[^>]*\bdata-cta\b[^>]*>/g)].map((m) => m[0]);
  const expectedCta = (file.startsWith('en/') ? '../' : '') + release;
  for (const tag of ctaTags) {
    const href = (tag.match(/\bhref="([^"]+)"/) || [])[1];
    if (href !== expectedCta) problems.push(`${file}: CTA href ${href}`);
  }
  if (
    (file === 'index.html' || file === 'en/index.html') &&
    ctaTags.length < 2
  ) {
    problems.push(`${file}: fewer than two CTA instances`);
  }
  if (file === 'index.html' || file === 'en/index.html') {
    const gallery = html.match(/data-report-gallery[\s\S]*?<\/section>/);
    const shots = gallery ? (gallery[0].match(/class="report-shot"/g) || []).length : 0;
    if (shots !== 11) problems.push(`${file}: expected 11 report screenshots, found ${shots}`);
    if (!html.includes('data-collage')) problems.push(`${file}: missing collage backdrop`);
    for (const layer of [
      '00_backdrop.svg', '01_torn_paper.svg', '02_stripes_tl.svg', '03_stripes_tr.svg',
      '04_polka_right.svg', '05_brush_left.svg', '06_brush_br.svg', '07_squiggle_left.svg',
      '08_squiggle_right.svg', '09_speckles.svg', 'grain.webp',
    ]) {
      if (!fs.existsSync(path.join(root, 'assets', 'collage', layer))) {
        problems.push(`missing collage asset ${layer}`);
      }
    }
    const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!ld) {
      problems.push(`${file}: missing JSON-LD`);
    } else {
      try {
        const data = JSON.parse(ld[1]);
        if (data.inLanguage !== lang) problems.push(`${file}: JSON-LD language ${data.inLanguage}`);
        const faqCount = (dict[lang].faq || []).length;
        if ((data.mainEntity || []).length !== faqCount) problems.push(`${file}: expected ${faqCount} FAQ schema entries`);
      } catch (error) {
        problems.push(`${file}: invalid JSON-LD`);
      }
    }
    const faqItems = (html.match(/<details class="faq-item">/g) || []).length;
    const faqCount = (dict[lang].faq || []).length;
    if (faqItems !== faqCount) problems.push(`${file}: expected ${faqCount} FAQ items, found ${faqItems}`);
  }
  if (!html.includes('<h1')) problems.push(`${file}: no h1`);
}

if (/^[a-z]+:\/\//i.test(release) || release.startsWith('/')) {
  problems.push(`release url should be a site-relative path: ${release}`);
} else if (!fs.existsSync(path.join(root, release))) {
  problems.push(`missing release file ${release}`);
}

const releaseBase = context.window.LANDING_RELEASE_BASE || '';

for (const lang of ['ar', 'en']) {
  for (const item of dict[lang].faq || []) {
    for (const m of String(item.a).matchAll(/href="\{\{root\}\}(downloads\/[^"]+)"/g)) {
      if (!fs.existsSync(path.join(root, m[1]))) problems.push(`i18n ${lang}: missing download ${m[1]}`);
    }
    for (const m of String(item.a).matchAll(/href="\{\{release\}\}([^"]+)"/g)) {
      if (!/^mero-focus-[\d.]+-[a-z0-9_-]+\.apk$/.test(m[1])) {
        problems.push(`i18n ${lang}: unexpected release asset ${m[1]}`);
      }
    }
  }
}
if (!/^https:\/\/github\.com\/SlemanDayoub7\/mero_focus\/releases\/download\/v[\d.]+\/$/.test(releaseBase)) {
  problems.push(`unexpected LANDING_RELEASE_BASE: ${releaseBase}`);
}

if (/\bdemo\b|تجريبي/i.test(JSON.stringify(dict))) {
  problems.push('landing copy still mentions demo or experimental data');
}

if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('landing validation passed');
