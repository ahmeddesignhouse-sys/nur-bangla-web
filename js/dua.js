/* Nur Bangla Web — Phase 4 (Dua) data layer.
 *
 * Loads data/duas_catalog.json (copied as-is from the Android app:
 * 101 duas, 22 categories, 9 of them the Inside Salah stages), groups
 * them by category, renders the detail view in the Android v1.20
 * section order (heading -> benefit -> translation -> transliteration
 * -> Arabic -> when/how -> reference), and builds the single-item
 * share text.
 *
 * BENEFIT RULE: exactly one dua (family_4) has NO verified benefit in
 * any language. Its detail view omits the benefit section entirely —
 * a benefit is never invented. hasBenefit() / detailSections() encode
 * this; the Node test asserts it.
 *
 * Works in the browser (window.NurDua) and in Node (module.exports).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NurDua = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DATA_FILE = 'data/duas_catalog.json';
  var HASHTAGS = '#নূরবাংলা #NurBangla #দোয়া #Dua #IslamicReminder';

  // The web app's own link, shared in every share text and used by the
  // share sheet's per-platform intents (Item 4, Dec 2026). Single
  // definition — app.js reads it as NurDua.appLink.
  var WEB_APP_LINK = 'https://ahmeddesignhouse-sys.github.io/nur-bangla-web/';

  // Canonical display order of the 22 categories.
  var CATEGORY_ORDER = [
    'morning', 'evening', 'before_sleep', 'after_prayer', 'wudu',
    'inside_salah', 'mosque', 'home', 'eating', 'travel', 'family',
    'study_exam', 'health_rain', 'hardship', 'gratitude', 'ramadan',
    'jumuah', 'laylatul_qadr', 'eid_fitr', 'eid_adha', 'hajj_umrah',
    'special_days'
  ];

  // Category display names in the three UI languages.
  var CATEGORY_NAMES = {
    morning:      { bn: 'সকাল',            en: 'Morning',        hi: 'सुबह' },
    evening:      { bn: 'সন্ধ্যা',          en: 'Evening',        hi: 'शाम' },
    before_sleep: { bn: 'ঘুমানোর আগে',     en: 'Before Sleep',   hi: 'सोने से पहले' },
    after_prayer: { bn: 'নামাজের পর',      en: 'After Prayer',   hi: 'नमाज़ के बाद' },
    wudu:         { bn: 'ওযু',             en: 'Wudu',           hi: 'वुज़ू' },
    inside_salah: { bn: 'নামাজের ভিতরে',   en: 'Inside Salah',   hi: 'नमाज़ के अंदर' },
    mosque:       { bn: 'মসজিদ',           en: 'Mosque',         hi: 'मस्जिद' },
    home:         { bn: 'বাড়ি',            en: 'Home',           hi: 'घर' },
    eating:       { bn: 'খাওয়া',           en: 'Eating',         hi: 'खाना' },
    travel:       { bn: 'ভ্রমণ',            en: 'Travel',         hi: 'सफ़र' },
    family:       { bn: 'পরিবার',           en: 'Family',         hi: 'परिवार' },
    study_exam:   { bn: 'পড়াশোনা ও পরীক্ষা', en: 'Study & Exams', hi: 'पढ़ाई और परीक्षा' },
    health_rain:  { bn: 'স্বাস্থ্য ও বৃষ্টি', en: 'Health & Rain', hi: 'सेहत और बारिश' },
    hardship:     { bn: 'কষ্ট ও বিপদ',      en: 'Hardship',       hi: 'मुश्किल' },
    gratitude:    { bn: 'কৃতজ্ঞতা',         en: 'Gratitude',      hi: 'शुक्रगुज़ारी' },
    ramadan:      { bn: 'রমজান',            en: 'Ramadan',        hi: 'रमज़ान' },
    jumuah:       { bn: 'জুমআ',             en: "Jumu'ah",        hi: 'जुमआ' },
    laylatul_qadr:{ bn: 'লাইলাতুল কদর',    en: 'Laylatul Qadr',  hi: 'लैलतुल क़द्र' },
    eid_fitr:     { bn: 'ঈদুল ফিতর',        en: 'Eid al-Fitr',    hi: 'ईद-उल-फ़ित्र' },
    eid_adha:     { bn: 'ঈদুল আজহা',        en: 'Eid al-Adha',    hi: 'ईद-उल-अज़हा' },
    hajj_umrah:   { bn: 'হজ ও ওমরাহ',       en: 'Hajj & Umrah',   hi: 'हज और उमराह' },
    special_days: { bn: 'বিশেষ দিন',        en: 'Special Days',   hi: 'ख़ास दिन' }
  };

  var catalog = [];            // 101 raw entries
  var byId = {};               // id -> entry
  var groups = [];             // [{key, nameBn, nameEn, nameHi, count, duas}]
  var loaded = false;
  var loadPromise = null;

  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('Failed to load ' + url + ' (' + r.status + ')');
      return r.json();
    });
  }

  // Group a raw catalog array by category, in CATEGORY_ORDER. Pure
  // function so the grouping can be unit-tested in Node without fetch.
  function parseCatalog(data) {
    var grouped = {};
    var seenOrder = [];
    (data || []).forEach(function (entry) {
      var key = entry.category || 'special_days';
      if (!grouped[key]) { grouped[key] = []; seenOrder.push(key); }
      grouped[key].push(entry);
    });
    function makeGroup(key) {
      var names = CATEGORY_NAMES[key] || { bn: key, en: key, hi: key };
      return {
        key: key,
        nameBn: names.bn,
        nameEn: names.en,
        nameHi: names.hi,
        count: grouped[key].length,
        duas: grouped[key]
      };
    }
    var result = [];
    CATEGORY_ORDER.forEach(function (key) {
      if (grouped[key]) result.push(makeGroup(key));
    });
    // Any category not in the canonical order still shows up (never dropped).
    seenOrder.forEach(function (key) {
      if (CATEGORY_ORDER.indexOf(key) !== -1) return;
      result.push(makeGroup(key));
    });
    return result;
  }

  function load() {
    if (loadPromise) return loadPromise;
    loadPromise = fetchJson(DATA_FILE).then(function (data) {
      catalog = data || [];
      byId = {};
      catalog.forEach(function (entry) { byId[entry.id] = entry; });
      groups = parseCatalog(catalog);
      loaded = true;
      return api;
    });
    return loadPromise;
  }

  // ---- Language helpers -----------------------------------------------------

  function fieldFor(entry, lang, base) {
    // base e.g. 'title' -> titleBn / titleHi / titleEn
    if (lang === 'bn') return entry[base + 'Bn'] || entry[base + 'En'] || '';
    if (lang === 'hi') return entry[base + 'Hi'] || entry[base + 'En'] || '';
    return entry[base + 'En'] || '';
  }

  function titleFor(entry, lang) { return fieldFor(entry, lang, 'title'); }

  function benefitFor(entry, lang) { return fieldFor(entry, lang, 'benefit'); }

  // Translation (meaning) in the UI language.
  function meaningFor(entry, lang) { return fieldFor(entry, lang, 'meaning'); }

  // Transliteration in the UI language's script. The Latin
  // transliteration is the base field; Bangla/Hindi have their own.
  function transliterationFor(entry, lang) {
    if (lang === 'bn') return entry.transliterationBn || entry.transliteration || '';
    if (lang === 'hi') return entry.transliterationHi || entry.transliteration || '';
    return entry.transliteration || '';
  }

  function referenceFor(entry, lang) { return fieldFor(entry, lang, 'reference'); }

  function whenFor(entry, lang) { return fieldFor(entry, lang, 'whenToRead'); }

  function howFor(entry, lang) { return fieldFor(entry, lang, 'howToDo'); }

  function categoryName(group, lang) {
    if (lang === 'bn') return group.nameBn || group.nameEn;
    if (lang === 'hi') return group.nameHi || group.nameEn;
    return group.nameEn;
  }

  // True when the dua has a verified benefit in ANY language. Exactly
  // one dua (family_4) has none — never invent one for it.
  function hasBenefit(entry) {
    return !!(entry && (entry.benefitBn || entry.benefitEn || entry.benefitHi));
  }

  // ---- Search ---------------------------------------------------------------

  // Free-text search on the dua TITLE in the selected language only.
  function search(query, lang) {
    var q = (query || '').trim().toLowerCase();
    if (!q) return [];
    return catalog.filter(function (entry) {
      return titleFor(entry, lang).toLowerCase().indexOf(q) !== -1;
    });
  }

  // ---- Detail view ----------------------------------------------------------

  // Section keys in the Android v1.20 display order:
  // heading -> benefit -> translation -> transliteration -> arabic ->
  // when/how -> reference. The benefit section is omitted entirely when
  // the dua has no verified benefit (family_4).
  function detailSections(entry, lang) {
    var sections = ['heading'];
    if (hasBenefit(entry)) sections.push('benefit');
    sections.push('translation', 'transliteration', 'arabic', 'whenhow', 'reference');
    return sections;
  }

  // ---- Share ----------------------------------------------------------------

  // Share title (single-item rule): app name first, then the dua title
  // in the selected language, then the Hijri date — never Gregorian.
  function shareTitle(entry, lang, hijriText) {
    return 'নূর বাংলা দোয়া — ' + titleFor(entry, lang) + ' • ' + hijriText;
  }

  // Share text for EXACTLY ONE dua (the single-item rule): title,
  // Arabic, transliteration, translation, reference, app link, hashtags.
  // Text share only — no image/video rendering on the web.
  function buildShareText(entry, lang, hijriText) {
    return [
      shareTitle(entry, lang, hijriText),
      '',
      entry.arabic || '',
      transliterationFor(entry, lang),
      meaningFor(entry, lang),
      referenceFor(entry, lang),
      '',
      WEB_APP_LINK,
      HASHTAGS
    ].join('\n');
  }

  function getCategory(key) {
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].key === key) return groups[i];
    }
    return null;
  }

  var api = {
    load: load,
    isLoaded: function () { return loaded; },
    parseCatalog: parseCatalog,
    all: function () { return catalog; },
    categories: function () { return groups; },
    getCategory: getCategory,
    getById: function (id) { return byId[id] || null; },
    search: search,
    categoryName: categoryName,
    titleFor: titleFor,
    benefitFor: benefitFor,
    meaningFor: meaningFor,
    transliterationFor: transliterationFor,
    referenceFor: referenceFor,
    whenFor: whenFor,
    howFor: howFor,
    hasBenefit: hasBenefit,
    detailSections: detailSections,
    shareTitle: shareTitle,
    buildShareText: buildShareText,
    appLink: WEB_APP_LINK,
    hashtags: HASHTAGS
  };

  return api;
});
