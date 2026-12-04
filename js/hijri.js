/* Nur Bangla Web — Tabular (Kuwaiti) Hijri calendar.
 *
 * Faithful JavaScript port of HijriCalendarEngine.kt from the Android app
 * (gregorianToJdn, jdnToHijri, hijriToJdn). Does NOT use Intl's islamic
 * calendar. Month names come from data/hijri_months.json and are passed in
 * by the caller (see setMonthNames / formatHijriDate).
 *
 * Works in the browser (window.NurHijri) and in Node (module.exports).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NurHijri = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Integer division truncating toward zero (matches Kotlin Long division).
  function div(a, b) { return Math.trunc(a / b); }

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function gregorianToJdn(year, month, day) {
    var a = div(14 - month, 12);
    var y = year + 4800 - a;
    var m = month + 12 * a - 3;
    return day + div(153 * m + 2, 5) + 365 * y + div(y, 4) - div(y, 100) + div(y, 400) - 32045;
  }

  function jdnToGregorian(jdn) {
    var a = jdn + 32044;
    var b = div(4 * a + 3, 146097);
    var c = a - div(146097 * b, 4);
    var d = div(4 * c + 3, 1461);
    var e = c - div(1461 * d, 4);
    var m = div(5 * e + 2, 153);
    var day = e - div(153 * m + 2, 5) + 1;
    var month = m + 3 - 12 * div(m, 10);
    var year = 100 * b + d - 4800 + div(m, 10);
    return { year: year, month: month, day: day };
  }

  function hijriToJdn(year, month, day) {
    var y = year, m = month, d = day;
    return div(11 * y + 3, 30) + 354 * y + 30 * m - div(m - 1, 2) + d + 1948440 - 385;
  }

  function jdnToHijri(jdn) {
    var l = jdn - 1948440 + 10632;
    var n = div(l - 1, 10631);
    l = l - 10631 * n + 354;
    var j = div(10985 - l, 5316) * div(50 * l, 17719) + div(l, 5670) * div(43 * l, 15238);
    l = l - div(30 - j, 15) * div(17719 * j, 50) - div(j, 16) * div(15238 * j, 43) + 29;
    var month = clamp(div(24 * l, 709), 1, 12);
    var day = clamp(l - div(709 * month, 24), 1, 30);
    var year = 30 * n + j - 30;
    return { year: year, month: month, day: day };
  }

  // Gregorian date -> Hijri date. dayOffset is clamped to -1..1 (moon-sighting
  // adjustment, same as the Android engine).
  function fromGregorian(year, month, day, dayOffset) {
    var off = clamp(dayOffset || 0, -1, 1);
    return jdnToHijri(gregorianToJdn(year, month, day) + off);
  }

  function toGregorian(hijriDate, dayOffset) {
    var off = clamp(dayOffset || 0, -1, 1);
    return jdnToGregorian(hijriToJdn(hijriDate.year, hijriDate.month, hijriDate.day) - off);
  }

  function daysInHijriMonth(year, month) {
    var start = hijriToJdn(year, month, 1);
    var ny = month === 12 ? year + 1 : year;
    var nm = month === 12 ? 1 : month + 1;
    return clamp(hijriToJdn(ny, nm, 1) - start, 29, 30);
  }

  // ---- Formatting ---------------------------------------------------------

  var BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  var HI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

  function toDigits(value, lang) {
    var s = String(value);
    if (lang === 'bn') return s.replace(/[0-9]/g, function (ch) { return BN_DIGITS[ch.charCodeAt(0) - 48]; });
    if (lang === 'hi') return s.replace(/[0-9]/g, function (ch) { return HI_DIGITS[ch.charCodeAt(0) - 48]; });
    return s;
  }

  // monthNames: the parsed contents of data/hijri_months.json
  // ({ bn: [...12], en: [...12], hi: [...12] }).
  function monthName(hijriMonth, lang, monthNames) {
    var idx = clamp(hijriMonth - 1, 0, 11);
    var list = (monthNames && monthNames[lang]) || (monthNames && monthNames.en);
    return list ? list[idx] : '';
  }

  // "18 Jumada al-Akhirah 1448 AH" / "১৮ জমাদিউস সানি ১৪৪৮ হিজরি"
  function formatHijriDate(hijriDate, lang, monthNames) {
    var m = monthName(hijriDate.month, lang, monthNames);
    if (lang === 'bn') {
      return toDigits(hijriDate.day, 'bn') + ' ' + m + ' ' + toDigits(hijriDate.year, 'bn') + ' হিজরি';
    }
    if (lang === 'hi') {
      return toDigits(hijriDate.day, 'hi') + ' ' + m + ' ' + toDigits(hijriDate.year, 'hi') + ' हिजरी';
    }
    return hijriDate.day + ' ' + m + ' ' + hijriDate.year + ' AH';
  }

  return {
    gregorianToJdn: gregorianToJdn,
    jdnToGregorian: jdnToGregorian,
    hijriToJdn: hijriToJdn,
    jdnToHijri: jdnToHijri,
    fromGregorian: fromGregorian,
    toGregorian: toGregorian,
    daysInHijriMonth: daysInHijriMonth,
    monthName: monthName,
    formatHijriDate: formatHijriDate,
    toDigits: toDigits
  };
});
