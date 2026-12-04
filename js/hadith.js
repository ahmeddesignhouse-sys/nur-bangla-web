/* Nur Bangla Web — Phase 3 (Hadith) data layer.
 *
 * Loads data/hadiths_catalog.json (copied as-is from the Android app:
 * 1,095 hadiths, id h001..h1095), groups them into the 7 books derived
 * from the source fields, picks the deterministic daily hadith, searches
 * across Bangla/English/Hindi text, and builds the audio URLs for the
 * already-hosted GitHub Release audio files.
 *
 * AUDIO HOSTING (live, from the Android workstream):
 * - hadith-audio-v1 holds h001-h904 + h1000-h1095 (1,000 files)
 * - hadith-audio-v2 holds h905-h999 (95 files)
 * GitHub caps a release at 1,000 assets, hence the split. The app tries
 * the v1 URL first and retries ONCE with v2 on error; if both fail the
 * UI shows "audio coming soon".
 *
 * Works in the browser (window.NurHadith) and in Node (module.exports).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NurHadith = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DATA_FILE = 'data/hadiths_catalog.json';
  var AUDIO_V1 = 'https://github.com/ahmeddesignhouse-sys/nur-bangla-updates/releases/download/hadith-audio-v1/';
  var AUDIO_V2 = 'https://github.com/ahmeddesignhouse-sys/nur-bangla-updates/releases/download/hadith-audio-v2/';

  // Canonical display order of the 7 books (keyed by the English book name
  // as it appears in sourceEn, e.g. "Sahih al-Bukhari 935").
  var BOOK_ORDER = [
    'Sahih al-Bukhari',
    'Sahih Muslim',
    'Sunan Abu Dawud',
    'Jami at-Tirmidhi',
    "Sunan an-Nasa'i",
    'Sunan Ibn Majah',
    'Muwatta Malik'
  ];

  // Topic chips: search terms in each language. A hadith matches a topic
  // if ANY term appears in ANY of its text fields (OR across languages).
  var TOPICS = [
    { key: 'prayer', bn: ['নামাজ', 'সালাত', 'সালাহ'], en: ['prayer', 'pray'], hi: ['नमाज़', 'नमाज'] },
    { key: 'fasting', bn: ['রোজা', 'সিয়াম', 'রমজান'], en: ['fast', 'ramadan'], hi: ['रोज़ा', 'रोजा', 'रमज़ान'] },
    { key: 'charity', bn: ['সদকা', 'যাকাত', 'দান'], en: ['charity', 'zakat', 'sadaqah'], hi: ['सदक़ा', 'ज़कात', 'दान'] },
    { key: 'patience', bn: ['সবর', 'ধৈর্য'], en: ['patience', 'patient'], hi: ['सब्र', 'धैर्य'] },
    { key: 'parents', bn: ['পিতা', 'মাতা', 'বাবা', 'মা'], en: ['parent', 'father', 'mother'], hi: ['माता', 'पिता'] },
    { key: 'forgiveness', bn: ['ক্ষমা', 'মাফ'], en: ['forgiv'], hi: ['माफ़ी', 'माफ'] },
    { key: 'mercy', bn: ['রহমত', 'দয়া'], en: ['mercy', 'merciful'], hi: ['रहमत', 'दया'] },
    { key: 'knowledge', bn: ['জ্ঞান', 'ইলম', 'শিক্ষা'], en: ['knowledge'], hi: ['इल्म', 'ज्ञान', 'शिक्षा'] }
  ];

  var catalog = [];            // 1,095 raw entries, id h001..h1095
  var byId = {};               // id -> entry
  var books = [];              // [{key, nameBn, nameEn, nameHi, count, hadiths}]
  var loaded = false;
  var loadPromise = null;

  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('Failed to load ' + url + ' (' + r.status + ')');
      return r.json();
    });
  }

  // "Sahih al-Bukhari 935" -> "Sahih al-Bukhari"
  // (same regex works for Bangla/Hindi digits: "সহীহ বুখারী ৯৩৫",
  // "सहीह अल-बुख़ारी ९३५").
  function stripNumber(source) {
    var m = /^(.+?)\s+[0-9\u09E6-\u09EF\u0966-\u096F]+\s*$/.exec(source || '');
    return m ? m[1].trim() : (source || '').trim();
  }

  // Group a raw catalog array into the 7 books. Pure function so the
  // grouping can be unit-tested in Node without fetch.
  function parseCatalog(data) {
    var grouped = {};
    (data || []).forEach(function (entry) {
      var key = stripNumber(entry.sourceEn);
      if (!key) return;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(entry);
    });
    var result = [];
    BOOK_ORDER.forEach(function (key) {
      var list = grouped[key] || [];
      if (!list.length) return;
      var first = list[0];
      result.push({
        key: key,
        nameBn: stripNumber(first.sourceBn),
        nameEn: stripNumber(first.sourceEn),
        nameHi: stripNumber(first.sourceHi),
        count: list.length,
        hadiths: list
      });
    });
    // Any book not in the canonical order still shows up (never dropped).
    Object.keys(grouped).forEach(function (key) {
      if (BOOK_ORDER.indexOf(key) !== -1) return;
      var list = grouped[key];
      var first = list[0];
      result.push({
        key: key,
        nameBn: stripNumber(first.sourceBn),
        nameEn: stripNumber(first.sourceEn),
        nameHi: stripNumber(first.sourceHi),
        count: list.length,
        hadiths: list
      });
    });
    return result;
  }

  function load() {
    if (loadPromise) return loadPromise;
    loadPromise = fetchJson(DATA_FILE).then(function (data) {
      catalog = data || [];
      byId = {};
      catalog.forEach(function (entry) { byId[entry.id] = entry; });
      books = parseCatalog(catalog);
      loaded = true;
      return api;
    });
    return loadPromise;
  }

  // ---- Daily hadith ---------------------------------------------------------

  // Day of year, 1-based, DST-safe (UTC-based) — same as NurQuran.
  function dayOfYear(date) {
    var d = date || new Date();
    var start = Date.UTC(d.getFullYear(), 0, 1);
    var today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor((today - start) / 86400000) + 1;
  }

  // Deterministic by date: same hadith all day, rotates by day-of-year.
  function dailyHadith(date) {
    if (!catalog.length) return null;
    var idx = (dayOfYear(date) - 1) % catalog.length;
    return catalog[idx];
  }

  // ---- Language helpers -----------------------------------------------------

  function bookName(book, lang) {
    if (lang === 'bn') return book.nameBn || book.nameEn;
    if (lang === 'hi') return book.nameHi || book.nameEn;
    return book.nameEn;
  }

  // Translation in the UI language (all three exist in the catalog).
  function translationFor(entry, lang) {
    if (lang === 'bn') return entry.bangla || '';
    if (lang === 'hi') return entry.hindi || '';
    return entry.english || '';
  }

  function sourceFor(entry, lang) {
    if (lang === 'bn') return entry.sourceBn || entry.sourceEn;
    if (lang === 'hi') return entry.sourceHi || entry.sourceEn;
    return entry.sourceEn;
  }

  function narratorFor(entry, lang) {
    if (lang === 'bn') return entry.narratorBn || entry.narratorEn;
    if (lang === 'hi') return entry.narratorHi || entry.narratorEn;
    return entry.narratorEn;
  }

  // ---- Search ---------------------------------------------------------------

  function haystack(entry) {
    return [
      entry.arabic, entry.bangla, entry.english, entry.hindi,
      entry.sourceBn, entry.sourceEn, entry.sourceHi,
      entry.narratorBn, entry.narratorEn, entry.narratorHi
    ].join(' ').toLowerCase();
  }

  // Free-text search across all 1,095 hadiths (Bangla/English/Hindi/Arabic).
  function search(query) {
    var q = (query || '').trim().toLowerCase();
    if (!q) return [];
    return catalog.filter(function (entry) {
      return haystack(entry).indexOf(q) !== -1;
    });
  }

  // Topic-chip search: match if ANY term appears in the hadith text.
  function searchTopic(topicKey) {
    var topic = null;
    TOPICS.forEach(function (t) { if (t.key === topicKey) topic = t; });
    if (!topic) return [];
    var terms = [];
    ['bn', 'en', 'hi'].forEach(function (lang) {
      (topic[lang] || []).forEach(function (term) {
        terms.push(term.toLowerCase());
      });
    });
    return catalog.filter(function (entry) {
      var text = haystack(entry);
      for (var i = 0; i < terms.length; i++) {
        if (text.indexOf(terms[i]) !== -1) return true;
      }
      return false;
    });
  }

  // ---- Audio ----------------------------------------------------------------

  // v1 URL for an id, e.g. h001 -> .../hadith-audio-v1/h001.opus
  function audioUrlV1(id) { return AUDIO_V1 + id + '.opus'; }

  // v2 URL for an id (h905-h999 live here).
  function audioUrlV2(id) { return AUDIO_V2 + id + '.opus'; }

  // Default (first-try) URL: always v1; the caller retries with v2 on error.
  function audioUrl(id) { return audioUrlV1(id); }

  function getBook(key) {
    for (var i = 0; i < books.length; i++) {
      if (books[i].key === key) return books[i];
    }
    return null;
  }

  var api = {
    load: load,
    isLoaded: function () { return loaded; },
    parseCatalog: parseCatalog,
    all: function () { return catalog; },
    books: function () { return books; },
    getBook: getBook,
    getById: function (id) { return byId[id] || null; },
    dayOfYear: dayOfYear,
    dailyHadith: dailyHadith,
    topics: function () { return TOPICS; },
    search: search,
    searchTopic: searchTopic,
    bookName: bookName,
    translationFor: translationFor,
    sourceFor: sourceFor,
    narratorFor: narratorFor,
    audioUrl: audioUrl,
    audioUrlV1: audioUrlV1,
    audioUrlV2: audioUrlV2,
    audioBaseV1: AUDIO_V1,
    audioBaseV2: AUDIO_V2
  };

  return api;
});
