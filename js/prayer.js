/* Nur Bangla Web — Prayer time calculator.
 *
 * Faithful JavaScript port of PrayerTimeCalculator.kt + MakruhRules
 * (PrayerModels.kt) from the Android app. Same formulas: julianDate,
 * sunPosition, hourAngle, transit, sunrise/sunset angle 0.8333, method
 * resolution by lat/lon, Hanafi Asr shadow factor 2 by default.
 *
 * Works in the browser (window.NurPrayer) and in Node (module.exports).
 *
 * All times are minutes of day (0..1439) in the target timezone.
 * calculateForDate() takes timeZoneHours explicitly: Bangladesh districts
 * always use 6 (Asia/Dhaka); GPS locations use the browser's local offset.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NurPrayer = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SUNRISE_SUNSET_ANGLE = 0.8333;

  // Makruh durations (minutes), single canonical definition — MakruhRules.
  var SUNRISE_MAKRUH_MINUTES = 15;
  var ZAWAL_MAKRUH_MINUTES = 10;
  var SUNSET_MAKRUH_MINUTES = 15;

  var METHODS = {
    BANGLADESH_KARACHI: { key: 'BANGLADESH_KARACHI', fajrAngle: 18, ishaAngle: 18, ishaIntervalMinutes: null },
    MWL: { key: 'MWL', fajrAngle: 18, ishaAngle: 17, ishaIntervalMinutes: null },
    ISNA: { key: 'ISNA', fajrAngle: 15, ishaAngle: 15, ishaIntervalMinutes: null },
    UMM_AL_QURA: { key: 'UMM_AL_QURA', fajrAngle: 18.5, ishaAngle: 0, ishaIntervalMinutes: 90 },
    EGYPT: { key: 'EGYPT', fajrAngle: 19.5, ishaAngle: 17.5, ishaIntervalMinutes: null }
  };

  var ASR_METHODS = {
    hanafi: { key: 'hanafi', shadowFactor: 2 },
    shafi: { key: 'shafi', shadowFactor: 1 }
  };

  function isInsideBangladesh(lat, lon) {
    return lat >= 20.3 && lat <= 26.7 && lon >= 88.0 && lon <= 92.7;
  }

  function resolveCalculationMethod(lat, lon, preferred) {
    if (preferred && preferred !== 'auto' && METHODS[preferred]) return METHODS[preferred];
    if (lat >= 5.0 && lat <= 37.0 && lon >= 60.0 && lon <= 98.0) return METHODS.BANGLADESH_KARACHI;
    if (lat >= 12.0 && lat <= 32.0 && lon >= 34.0 && lon <= 60.0) return METHODS.UMM_AL_QURA;
    if (lon < -50.0) return METHODS.ISNA;
    if (lat >= -35.0 && lat <= 32.0 && lon >= -18.0 && lon <= 35.0) return METHODS.EGYPT;
    return METHODS.MWL;
  }

  // ---- Astronomy (identical to the Kotlin originals) -----------------------

  function julianDate(year, month, day) {
    var y = year, m = month;
    if (m <= 2) { y -= 1; m += 12; }
    var a = Math.floor(y / 100);
    var b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
  }

  function fixAngle(a) { return ((a % 360) + 360) % 360; }
  function fixHour(a) { return ((a % 24) + 24) % 24; }

  function sunPosition(jd) {
    var d = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * d);
    var q = fixAngle(280.459 + 0.98564736 * d);
    var l = fixAngle(q + 1.915 * Math.sin(g * Math.PI / 180) + 0.020 * Math.sin(2 * g * Math.PI / 180));
    var e = 23.439 - 0.00000036 * d;
    var ra = Math.atan2(
      Math.cos(e * Math.PI / 180) * Math.sin(l * Math.PI / 180),
      Math.cos(l * Math.PI / 180)
    ) * 180 / Math.PI / 15.0;
    var eqT = q / 15.0 - fixHour(ra);
    var decl = Math.asin(Math.sin(e * Math.PI / 180) * Math.sin(l * Math.PI / 180)) * 180 / Math.PI;
    return { decl: decl, eqT: eqT };
  }

  function hourAngleOrNull(lat, decl, angle) {
    var latRad = lat * Math.PI / 180;
    var declRad = decl * Math.PI / 180;
    var num = -Math.sin(angle * Math.PI / 180) - Math.sin(latRad) * Math.sin(declRad);
    var den = Math.cos(latRad) * Math.cos(declRad);
    if (Math.abs(den) < 1e-9) return null;
    var ratio = num / den;
    if (ratio <= -0.999 || ratio >= 0.999) return null;
    return Math.acos(ratio) * 180 / Math.PI / 15.0;
  }

  function hourAngle(lat, decl, angle) {
    var latRad = lat * Math.PI / 180;
    var declRad = decl * Math.PI / 180;
    var num = -Math.sin(angle * Math.PI / 180) - Math.sin(latRad) * Math.sin(declRad);
    var den = Math.cos(latRad) * Math.cos(declRad);
    var ratio = Math.min(0.9999, Math.max(-0.9999, num / den));
    return Math.acos(ratio) * 180 / Math.PI / 15.0;
  }

  function toMinutes(hours) {
    var total = Math.round(hours * 60);
    return ((total % 1440) + 1440) % 1440;
  }

  function wrapMinute(minute) { return ((minute % 1440) + 1440) % 1440; }

  // ---- Makruh windows (MakruhRules, single canonical definition) ----------

  function buildForbiddenWindows(sunriseMinute, solarNoonMinute, sunsetMinute) {
    return [
      {
        kind: 'SUNRISE',
        startMinute: wrapMinute(sunriseMinute),
        endMinute: wrapMinute(sunriseMinute + SUNRISE_MAKRUH_MINUTES)
      },
      {
        kind: 'ZAWAL',
        startMinute: wrapMinute(solarNoonMinute - ZAWAL_MAKRUH_MINUTES),
        endMinute: wrapMinute(solarNoonMinute)
      },
      {
        kind: 'SUNSET',
        startMinute: wrapMinute(sunsetMinute - SUNSET_MAKRUH_MINUTES),
        endMinute: wrapMinute(sunsetMinute)
      }
    ];
  }

  function windowContains(window, minuteOfDay) {
    var m = wrapMinute(minuteOfDay);
    if (window.startMinute <= window.endMinute) {
      return m >= window.startMinute && m < window.endMinute;
    }
    return m >= window.startMinute || m < window.endMinute;
  }

  // ---- Main calculation ----------------------------------------------------

  // date: { year, month (1..12), day }
  // options: { asrMethod: 'hanafi' | 'shafi' (default 'hanafi'),
  //            method: 'auto' | method key (default 'auto'),
  //            timeZoneHours: number (default 6 = Asia/Dhaka) }
  function calculateForDate(date, lat, lon, options) {
    var opts = options || {};
    var asr = ASR_METHODS[opts.asrMethod] || ASR_METHODS.hanafi;
    var method = resolveCalculationMethod(lat, lon, opts.method || 'auto');
    var tzHours = (typeof opts.timeZoneHours === 'number') ? opts.timeZoneHours : 6;

    var jd = julianDate(date.year, date.month, date.day) - lon / (15.0 * 24.0);
    var sp = sunPosition(jd + 0.5);
    var decl = sp.decl, eqT = sp.eqT;

    var transit = 12.0 + tzHours - lon / 15.0 - eqT;
    var sunriseHours = transit - hourAngle(lat, decl, SUNRISE_SUNSET_ANGLE);
    var sunsetHours = transit + hourAngle(lat, decl, SUNRISE_SUNSET_ANGLE);
    var nightDurationHours = Math.max(1.0, 24.0 - (sunsetHours - sunriseHours));

    // Angle-based high-latitude fallback (MWL/ISNA), leaves normal latitudes unchanged.
    var fajrAngleHours = hourAngleOrNull(lat, decl, method.fajrAngle);
    var fajrHours = fajrAngleHours !== null
      ? transit - fajrAngleHours
      : sunriseHours - (method.fajrAngle / 60.0) * nightDurationHours;

    var asrShadow = asr.shadowFactor;
    var asrAngle = -Math.atan(1.0 / (asrShadow + Math.tan(Math.abs(lat - decl) * Math.PI / 180))) * 180 / Math.PI;
    var asrHours = transit + hourAngle(lat, decl, asrAngle);

    var sunriseMin = toMinutes(sunriseHours);
    var sunsetMin = toMinutes(sunsetHours);
    var solarNoonMin = toMinutes(transit);

    var forbidden = buildForbiddenWindows(sunriseMin, solarNoonMin, sunsetMin);
    var zawalMakruh = forbidden[1]; // ZAWAL
    var sunsetMakruh = forbidden[2]; // SUNSET

    var fajrMin = toMinutes(fajrHours);
    // Dhuhr begins strictly when the Zawal makruh window ends (= solar noon).
    var dhuhrMin = zawalMakruh.endMinute;
    var asrMin = toMinutes(asrHours);
    // Maghrib and Iftar begin strictly at sunset (= end of sunset makruh).
    var maghribMin = sunsetMakruh.endMinute;
    var ishaMin;
    if (method.ishaIntervalMinutes !== null && method.ishaIntervalMinutes !== undefined) {
      ishaMin = (maghribMin + method.ishaIntervalMinutes) % 1440;
    } else {
      var ishaAngleHours = hourAngleOrNull(lat, decl, method.ishaAngle);
      var ishaHours = ishaAngleHours !== null
        ? transit + ishaAngleHours
        : sunsetHours + (method.ishaAngle / 60.0) * nightDurationHours;
      ishaMin = toMinutes(ishaHours);
    }
    var sehriEndMin = (((fajrMin - 5) % 1440) + 1440) % 1440;
    var iftarMin = maghribMin;

    return {
      fajr: fajrMin,
      sunrise: sunriseMin,
      dhuhr: dhuhrMin,
      asr: asrMin,
      sunset: sunsetMin,
      maghrib: maghribMin,
      isha: ishaMin,
      sehriEnd: sehriEndMin,
      iftar: iftarMin,
      forbidden: forbidden,
      appliedMethod: method.key,
      timeZoneHours: tzHours
    };
  }

  // ---- Waqt helpers (mirror the Kotlin originals) --------------------------

  function getActiveForbiddenWindow(minuteOfDay, schedule) {
    for (var i = 0; i < schedule.forbidden.length; i++) {
      if (windowContains(schedule.forbidden[i], minuteOfDay)) return schedule.forbidden[i];
    }
    return null;
  }

  // End minute of a waqt's validity window (DailyPrayerSchedule.endMinuteFor).
  function endMinuteFor(waqt, schedule) {
    switch (waqt) {
      case 'fajr': return schedule.forbidden[0].startMinute; // sunrise makruh start
      case 'dhuhr': return schedule.asr;
      case 'asr': return schedule.forbidden[2].startMinute; // sunset makruh start
      case 'maghrib': return schedule.isha;
      case 'isha': return schedule.fajr; // ishaEndMinute defaults to fajr
      default: return schedule.fajr;
    }
  }

  // Returns 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', or null during a
  // makruh window (and in the sunrise->zawal gap, exactly like the app).
  function getCurrentWaqt(minuteOfDay, schedule) {
    if (getActiveForbiddenWindow(minuteOfDay, schedule) !== null) return null;
    var m = wrapMinute(minuteOfDay);
    var fajrEnd = endMinuteFor('fajr', schedule);
    var asrEnd = endMinuteFor('asr', schedule);
    if (m >= schedule.fajr && m < fajrEnd) return 'fajr';
    if (m >= schedule.dhuhr && m < schedule.asr) return 'dhuhr';
    if (m >= schedule.asr && m < asrEnd) return 'asr';
    if (m >= schedule.maghrib && m < schedule.isha) return 'maghrib';
    if (m >= schedule.isha || m < schedule.fajr) return 'isha';
    return null;
  }

  // nowSeconds: seconds since local midnight. Returns
  // { waqt, targetMinuteOfDay, remainingSeconds, isTomorrow }.
  function computeNextWaqt(nowSeconds, todaySchedule, tomorrowFajrMinute) {
    var candidates = [
      ['fajr', todaySchedule.fajr],
      ['dhuhr', todaySchedule.dhuhr],
      ['asr', todaySchedule.asr],
      ['maghrib', todaySchedule.maghrib],
      ['isha', todaySchedule.isha]
    ];
    for (var i = 0; i < candidates.length; i++) {
      var targetSec = candidates[i][1] * 60;
      if (targetSec > nowSeconds) {
        return { waqt: candidates[i][0], targetMinuteOfDay: candidates[i][1], remainingSeconds: targetSec - nowSeconds, isTomorrow: false };
      }
    }
    var tomorrowTargetSec = (1440 + tomorrowFajrMinute) * 60;
    return {
      waqt: 'fajr',
      targetMinuteOfDay: tomorrowFajrMinute,
      remainingSeconds: Math.max(0, tomorrowTargetSec - nowSeconds),
      isTomorrow: true
    };
  }

  return {
    METHODS: METHODS,
    ASR_METHODS: ASR_METHODS,
    SUNRISE_MAKRUH_MINUTES: SUNRISE_MAKRUH_MINUTES,
    ZAWAL_MAKRUH_MINUTES: ZAWAL_MAKRUH_MINUTES,
    SUNSET_MAKRUH_MINUTES: SUNSET_MAKRUH_MINUTES,
    isInsideBangladesh: isInsideBangladesh,
    resolveCalculationMethod: resolveCalculationMethod,
    calculateForDate: calculateForDate,
    getActiveForbiddenWindow: getActiveForbiddenWindow,
    getCurrentWaqt: getCurrentWaqt,
    computeNextWaqt: computeNextWaqt,
    endMinuteFor: endMinuteFor
  };
});
