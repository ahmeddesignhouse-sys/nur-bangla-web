/* Nur Bangla Web — Phase 2 (Quran) data layer.
 *
 * Loads the four Quran data files (copied as-is from the Android app),
 * merges the Bangla + English surah files, picks the deterministic daily
 * ayah from the 1,095-ayah catalog, and builds passages from the
 * expansion file. No external libraries, no network calls beyond the
 * local data files.
 *
 * DATA LIMITS (honest, by design):
 * - Only 18 surahs are bundled (Al-Fatiha, Ayat al-Kursi only from
 *   Al-Baqarah, Al-Mulk first 5, and short surahs 93-114). This is NOT
 *   the full 114-surah Quran; the UI says so.
 * - Hindi translations for the surah reader come from the catalog /
 *   expansion files (Item 3, Dec 2026): 91 of the 96 reader ayahs carry
 *   a real Hindi translation. The 5 that do not (93:1, 93:2, 103:1,
 *   106:1, 109:1) fall back to English with the "Translation: English"
 *   label. No Hindi translation is ever invented.
 * - The expansion file holds NEIGHBOURING ayahs around catalog ayahs,
 *   not the catalog ayah itself (verified: 0 of 1,095 catalog ayahs
 *   appear in it). A passage is therefore the catalog ayah plus the
 *   contiguous run of expansion neighbours around it.
 *
 * Works in the browser (window.NurQuran) and in Node (module.exports).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NurQuran = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DATA_FILES = {
    bangla: 'data/quran_bangla.json',
    english: 'data/quran_english.json',
    catalog: 'data/ayahs_catalog.json',
    expansion: 'data/quran_passage_expansion.json'
  };

  var surahs = [];            // merged: {number, nameArabic, nameBangla, nameEnglish,
                               //  revelationTypeBn, revelationTypeEn, totalAyahs,
                               //  ayahs: [{number, arabic, bangla, english}]}
  var catalog = [];            // 1,095 catalog ayahs (id a001..a1095)
  var expansionBySurah = {};   // surah -> { ayahNum: normalized entry }
  var catalogBySurah = {};     // surah -> { ayahNum: normalized entry }
  var loaded = false;
  var loadPromise = null;

  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('Failed to load ' + url + ' (' + r.status + ')');
      return r.json();
    });
  }

  // Normalize a catalog or expansion entry to one shape.
  function normalize(entry, surahNum, ayahNum) {
    return {
      surah: surahNum,
      ayah: ayahNum,
      arabic: entry.arabic || '',
      bangla: entry.bangla || '',
      english: entry.english || '',
      hindi: entry.hindi || '',
      sourceBn: entry.sourceBn || '',
      sourceEn: entry.sourceEn || '',
      sourceHi: entry.sourceHi || ''
    };
  }

  // ---- Quran audio (EveryAyah, Mishary Rashid Alafasy) --------------------
  // Same reciter as the Android app's Quran Audio. File pattern verified
  // live (HTTP 200, audio/mpeg): {surah:03d}{ayah:03d}.mp3, e.g. 049003.mp3
  // is Surah 49, Ayah 3. Only the 18 bundled surahs have reader content.
  var EVERYAYAH_BASE = 'https://everyayah.com/data/Alafasy_128kbps/';

  function pad3(n) {
    n = parseInt(n, 10);
    return ('00' + n).slice(-3);
  }

  function audioUrl(surah, ayah) {
    return EVERYAYAH_BASE + pad3(surah) + pad3(ayah) + '.mp3';
  }

  // "Quran — Surah Al-Jumu'a 62:9" -> { surah: 62, ayah: 9 }
  function parseRef(sourceEn) {
    var m = /(\d+)\s*:\s*(\d+)\s*$/.exec(sourceEn || '');
    return m ? { surah: parseInt(m[1], 10), ayah: parseInt(m[2], 10) } : null;
  }

  // Hindi translation for a reader ayah, if one exists in the catalog or
  // the expansion file (Item 3, Dec 2026). Catalog first (parsed
  // "Surah Name S:A" from sourceEn), then expansion (numeric surah/ayah).
  // '' when none exists — the reader then falls back to English with the
  // "Translation: English" label. Nothing is invented.
  function hindiForReader(surahNum, ayahNum) {
    var cat = (catalogBySurah[surahNum] || {})[ayahNum];
    if (cat && cat.hindi) return cat.hindi;
    var exp = (expansionBySurah[surahNum] || {})[ayahNum];
    if (exp && exp.hindi) return exp.hindi;
    return '';
  }

  function mergeSurahs(bnData, enData, hindiFor) {
    var enByNumber = {};
    (enData.surahs || []).forEach(function (s) { enByNumber[s.number] = s; });
    return (bnData.surahs || []).map(function (bnSurah) {
      var enSurah = enByNumber[bnSurah.number] || { nameEnglish: '', revelationTypeEn: '', ayahs: [] };
      var enAyahByNumber = {};
      (enSurah.ayahs || []).forEach(function (a) { enAyahByNumber[a.number] = a; });
      var ayahs = (bnSurah.ayahs || []).map(function (a) {
        var enAyah = enAyahByNumber[a.number] || {};
        return {
          number: a.number,
          arabic: a.arabic || '',
          bangla: a.bangla || '',
          english: enAyah.english || '',
          hindi: hindiFor ? (hindiFor(bnSurah.number, a.number) || '') : ''
        };
      });
      return {
        number: bnSurah.number,
        nameArabic: bnSurah.nameArabic || '',
        nameBangla: bnSurah.nameBangla || '',
        nameEnglish: enSurah.nameEnglish || '',
        revelationTypeBn: bnSurah.revelationTypeBn || '',
        revelationTypeEn: enSurah.revelationTypeEn || '',
        totalAyahs: bnSurah.totalAyahs || ayahs.length,
        ayahs: ayahs
      };
    });
  }

  function load() {
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all([
      fetchJson(DATA_FILES.bangla),
      fetchJson(DATA_FILES.english),
      fetchJson(DATA_FILES.catalog),
      fetchJson(DATA_FILES.expansion)
    ]).then(function (results) {
      catalog = results[2] || [];
      var expansion = results[3] || [];

      catalogBySurah = {};
      catalog.forEach(function (entry) {
        var ref = parseRef(entry.sourceEn);
        if (!ref) return;
        if (!catalogBySurah[ref.surah]) catalogBySurah[ref.surah] = {};
        catalogBySurah[ref.surah][ref.ayah] = normalize(entry, ref.surah, ref.ayah);
      });

      expansionBySurah = {};
      expansion.forEach(function (entry) {
        var s = entry.surah, a = entry.ayah;
        if (typeof s !== 'number' || typeof a !== 'number') return;
        if (!expansionBySurah[s]) expansionBySurah[s] = {};
        expansionBySurah[s][a] = normalize(entry, s, a);
      });

      // Reader surahs merge LAST so their ayahs can carry the real Hindi
      // translation from the catalog / expansion indexes above (Item 3).
      surahs = mergeSurahs(results[0], results[1], hindiForReader);

      loaded = true;
      return api;
    });
    return loadPromise;
  }

  // ---- Daily ayah ----------------------------------------------------------

  // Day of year, 1-based, DST-safe (UTC-based).
  function dayOfYear(date) {
    var d = date || new Date();
    var start = Date.UTC(d.getFullYear(), 0, 1);
    var today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor((today - start) / 86400000) + 1;
  }

  // Deterministic by date: same ayah all day, rotates by day-of-year.
  function dailyAyah(date) {
    if (!catalog.length) return null;
    var idx = (dayOfYear(date) - 1) % catalog.length;
    return catalog[idx];
  }

  // ---- Passages ------------------------------------------------------------

  // All ayahs available for a surah: catalog ayahs + expansion neighbours,
  // keyed by ayah number. (Catalog wins on overlap; none is expected.)
  function combinedMap(surahNum) {
    var map = {};
    var exp = expansionBySurah[surahNum] || {};
    var cat = catalogBySurah[surahNum] || {};
    Object.keys(exp).forEach(function (k) { map[k] = exp[k]; });
    Object.keys(cat).forEach(function (k) { map[k] = cat[k]; });
    return map;
  }

  // Build the passage around a catalog ayah.
  // length: 1 | 3 | 5 | 'full'
  // Returns { ayahs, requested, complete, hasExpansion, runLength }.
  // - 1: just the ayah itself.
  // - 3 / 5: the ayah +/-1 / +/-2 from the contiguous available run.
  // - 'full': the whole contiguous run of available ayahs around it.
  // If no expansion neighbours exist at all (runLength 1), hasExpansion is
  // false and the caller shows just the ayah with a note.
  function passageFor(entry, length) {
    var ref = parseRef(entry.sourceEn);
    var self = normalize(entry, ref ? ref.surah : 0, ref ? ref.ayah : 0);
    if (!ref) {
      return { ayahs: [self], requested: 1, complete: true, hasExpansion: false, runLength: 1 };
    }
    var map = combinedMap(ref.surah);
    var start = ref.ayah, end = ref.ayah;
    while (map[start - 1]) start--;
    while (map[end + 1]) end++;
    var run = [];
    for (var n = start; n <= end; n++) run.push(map[n]);

    var picked;
    var requested;
    if (length === 1) {
      picked = [map[ref.ayah] || self];
      requested = 1;
    } else if (length === 3) {
      picked = run.filter(function (a) { return a.ayah >= ref.ayah - 1 && a.ayah <= ref.ayah + 1; });
      requested = 3;
    } else if (length === 5) {
      picked = run.filter(function (a) { return a.ayah >= ref.ayah - 2 && a.ayah <= ref.ayah + 2; });
      requested = 5;
    } else { // 'full'
      picked = run;
      requested = run.length;
    }
    return {
      ayahs: picked,
      requested: requested,
      complete: picked.length >= requested,
      hasExpansion: run.length > 1,
      runLength: run.length
    };
  }

  // ---- Language helpers ----------------------------------------------------

  // Surah name in the UI language. No Hindi surah names in the data, so
  // Hindi falls back to English (same precedent as district names).
  function surahName(surah, lang) {
    if (lang === 'bn') return surah.nameBangla;
    return surah.nameEnglish;
  }

  function revelationType(surah, lang) {
    if (lang === 'bn') return surah.revelationTypeBn;
    return surah.revelationTypeEn;
  }

  // Translation for an ayah entry in the UI language.
  // Hindi: catalog/expansion ayahs carry a real Hindi translation — use
  // it. Reader entries now carry one too where it exists (Item 3); the
  // few without fall back to English with fallback=true so the UI labels
  // them "Translation: English". Nothing is invented.
  function translationFor(entry, lang) {
    if (lang === 'bn') return { text: entry.bangla || '', langUsed: 'bn', fallback: false };
    if (lang === 'en') return { text: entry.english || '', langUsed: 'en', fallback: false };
    // Hindi: use the real translation where the entry carries one
    // (catalog/expansion ayahs and, since Item 3, reader ayahs too);
    // otherwise fall back to English with fallback=true (labelled).
    if (entry.hindi) return { text: entry.hindi, langUsed: 'hi', fallback: false };
    return { text: entry.english || '', langUsed: 'en', fallback: true };
  }

  // Source citation in the UI language ("Quran — Surah Al-Jumu'a 62:9").
  function sourceFor(entry, lang) {
    if (lang === 'bn') return entry.sourceBn || entry.sourceEn;
    if (lang === 'hi') return entry.sourceHi || entry.sourceEn;
    return entry.sourceEn;
  }

  // "Surah Al-Jumu'a 62:9" — the part after the "Quran — " prefix.
  function surahRefText(source) {
    var parts = (source || '').split('—');
    return parts.length > 1 ? parts[1].trim() : (source || '').trim();
  }

  // Reader Hindi coverage (Item 3, for the Node harness): total reader
  // ayahs, how many carry a real Hindi translation, and the exact
  // (surah, ayah) pairs that fall back to English.
  function hindiCoverage() {
    var total = 0, withHindi = 0, missing = [];
    surahs.forEach(function (s) {
      s.ayahs.forEach(function (a) {
        total++;
        if (a.hindi) withHindi++;
        else missing.push({ surah: s.number, ayah: a.number });
      });
    });
    return { total: total, withHindi: withHindi, missing: missing };
  }

  function getSurah(number) {
    for (var i = 0; i < surahs.length; i++) {
      if (surahs[i].number === number) return surahs[i];
    }
    return null;
  }

  var api = {
    load: load,
    isLoaded: function () { return loaded; },
    surahs: function () { return surahs; },
    catalog: function () { return catalog; },
    getSurah: getSurah,
    dayOfYear: dayOfYear,
    dailyAyah: dailyAyah,
    passageFor: passageFor,
    parseRef: parseRef,
    audioUrl: audioUrl,
    surahName: surahName,
    revelationType: revelationType,
    translationFor: translationFor,
    sourceFor: sourceFor,
    surahRefText: surahRefText,
    hindiCoverage: hindiCoverage
  };

  return api;
});
