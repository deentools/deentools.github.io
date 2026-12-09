/* Deen Tools — Hijri date converter (Umm al-Qura via the Aladhan API, the
   same source as Prayer Times; Kuwaiti / tabular Islamic calendar as the
   offline fallback). */
(function(){
  'use strict';

  function gmod(n, m){ return ((n % m) + m) % m; }

  /* Gregorian date -> Julian Day Number (integer). */
  function gregorianToJD(y, m, d){
    if (m < 3){ y -= 1; m += 12; }
    var a = Math.floor(y / 100);
    var b = 2 - a + Math.floor(a / 4);
    if (y < 1583) b = 0;
    if (y === 1582){
      if (m > 10) b = -10;
      if (m === 10){ b = 0; if (d > 4) b = -10; }
    }
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524;
  }

  /* Julian Day Number -> Gregorian date. */
  function jdToGregorian(jd){
    var l = jd + 68569;
    var n = Math.floor((4 * l) / 146097);
    l = l - Math.floor((146097 * n + 3) / 4);
    var i = Math.floor((4000 * (l + 1)) / 1461001);
    l = l - Math.floor((1461 * i) / 4) + 31;
    var j = Math.floor((80 * l) / 2447);
    var day = l - Math.floor((2447 * j) / 80);
    l = Math.floor(j / 11);
    var month = j + 2 - 12 * l;
    var year = 100 * (n - 49) + i + l;
    return { year: year, month: month, day: day };
  }

  /* Hijri date -> Julian Day Number (Kuwaiti algorithm, epoch 1948440). */
  function hijriToJD(y, m, d){
    return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 +
      Math.floor((3 + 11 * y) / 30) + 1948440 - 1;
  }

  /* Julian Day Number -> Hijri date (Kuwaiti algorithm). */
  function jdToHijri(jd){
    var b = jd - 1948440 + 10632;
    var n = Math.floor((b - 1) / 10631);
    b = b - 10631 * n + 354;
    var j = (Math.floor((10985 - b) / 5316)) * (Math.floor((50 * b) / 17719)) +
      (Math.floor(b / 5670)) * (Math.floor((43 * b) / 15238));
    b = b - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) -
      (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    var month = Math.floor((24 * b) / 709);
    var day = b - Math.floor((709 * month) / 24);
    var year = 30 * n + j - 30;
    return { year: year, month: month, day: day };
  }

  function gregorianToHijri(y, m, d){
    return jdToHijri(gregorianToJD(y, m, d));
  }

  function hijriToGregorian(y, m, d){
    return jdToGregorian(hijriToJD(y, m, d));
  }

  function addDays(g, n){
    return jdToGregorian(gregorianToJD(g.year, g.month, g.day) + n);
  }

  var MONTHS_UR = ['محرم','صفر','ربیع الاول','ربیع الثانی','جمادی الاولیٰ','جمادی الثانیہ','رجب','شعبان','رمضان','شوال','ذوالقعدہ','ذوالحجہ'];
  var MONTHS_EN = ['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Akhirah','Rajab','Shaban','Ramadan','Shawwal','Dhul-Qadah','Dhul-Hijjah'];

  function hijriMonthName(m, lang){
    if (m < 1 || m > 12) return '';
    return (lang === 'ar' || lang === 'fa' || lang === 'ur') ? MONTHS_UR[m - 1] : MONTHS_EN[m - 1];
  }

  function formatHijri(h, lang){
    if (lang === 'ar' || lang === 'fa' || lang === 'ur') return h.day + ' ' + hijriMonthName(h.month, lang) + ' ' + h.year + 'ھ';
    return h.day + ' ' + hijriMonthName(h.month, lang) + ' ' + h.year + ' AH';
  }

  function formatGregorian(g, lang){
    var monthsEn = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    if (lang === 'en') return g.day + ' ' + monthsEn[g.month - 1] + ' ' + g.year;
    return g.day + '/' + g.month + '/' + g.year;
  }

  function currentLang(){
    try { return localStorage.getItem('deen-lang') || 'ur'; } catch(e){ return 'ur'; }
  }

  /* --- Aladhan API (Umm al-Qura calendar, the same source Prayer Times uses) --- */

  var API = 'https://api.aladhan.com/v1';

  function pad2(n){ return (n < 10 ? '0' : '') + n; }

  function apiDateStr(d, m, y){ return pad2(d) + '-' + pad2(m) + '-' + y; }

  function fetchJSON(url){
    if (typeof fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
    return fetch(url).then(function(res){ return res.json(); });
  }

  /* Map an Aladhan English month name (e.g. "Jumādá al-ākhirah",
     "Dhū al-Qaʿdah") to its number, so display keeps using MONTHS_EN. */
  var API_MONTHS = {
    'muharram': 1, 'safar': 2,
    'rabi al awwal': 3, 'rabi al thani': 4,
    'jumada al ula': 5, 'jumada al akhirah': 6,
    'rajab': 7, 'shaban': 8, 'ramadan': 9, 'shawwal': 10,
    'dhu al qadah': 11, 'dhul qadah': 11,
    'dhu al hijjah': 12, 'dhul hijjah': 12
  };

  function normalizeName(s){
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u02bf'\u2019]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function apiMonthToNumber(name){
    if (typeof name === 'number') return name;
    return API_MONTHS[normalizeName(name)] || 0;
  }

  function parseHijriData(h){
    if (!h) return null;
    var month = (h.month && typeof h.month.number === 'number')
      ? h.month.number : apiMonthToNumber(h.month && h.month.en);
    var day = parseInt(h.day, 10);
    var year = parseInt(h.year, 10);
    if (!month || !day || !year) return null;
    return { year: year, month: month, day: day };
  }

  function parseGregorianData(g){
    if (!g) return null;
    var month = (g.month && typeof g.month.number === 'number') ? g.month.number : 0;
    var day = parseInt(g.day, 10);
    var year = parseInt(g.year, 10);
    if (!month || !day || !year) return null;
    return { year: year, month: month, day: day };
  }

  function sameHijri(a, b){
    return !!(a && b && a.year === b.year && a.month === b.month && a.day === b.day);
  }

  /* Gregorian -> Hijri via Aladhan gToH (Umm al-Qura). Resolves null on any
     failure, so the caller can keep the tabular result. */
  function fetchGToH(y, m, d){
    return fetchJSON(API + '/gToH?date=' + apiDateStr(d, m, y)).then(function(json){
      if (!json || json.code !== 200 || !json.data) return null;
      return parseHijriData(json.data.hijri);
    }).catch(function(){ return null; });
  }

  /* Hijri -> Gregorian via Aladhan hToG, verified against gToH.
     hToG does not always invert gToH (verified live 9 Dec 2026: it returns
     10 Dec 2026 for 29 Jumada al-Akhirah 1448, while gToH says that date is
     9 Dec 2026), so the candidate is checked with gToH — the same source
     Prayer Times uses — and corrected by a day or two when needed. If no
     nearby date matches (e.g. a day that does not exist in that Hijri
     month), the hToG answer is kept. Resolves null on any failure. */
  function fetchHToG(y, m, d){
    var target = { year: y, month: m, day: d };
    return fetchJSON(API + '/hToG?date=' + apiDateStr(d, m, y)).then(function(json){
      if (!json || json.code !== 200 || !json.data) return null;
      return parseGregorianData(json.data.gregorian);
    }).then(function(candidate){
      if (!candidate) return null;
      return fetchGToH(candidate.year, candidate.month, candidate.day).then(function(check){
        if (sameHijri(check, target)) return candidate;
        var offsets = [-1, 1, -2, 2];
        return Promise.all(offsets.map(function(off){
          var g = addDays(candidate, off);
          return fetchGToH(g.year, g.month, g.day).then(function(h){
            return sameHijri(h, target) ? g : null;
          });
        })).then(function(results){
          for (var i = 0; i < results.length; i++){ if (results[i]) return results[i]; }
          return candidate;
        });
      });
    }).catch(function(){ return null; });
  }

  /* --- Page --- */

  var todayCache = { greg: null, tabular: null, api: null };

  function renderToday(){
    var el = document.getElementById('today-hijri');
    if (!el || !todayCache.greg) return;
    var lang = currentLang();
    var h = todayCache.api || todayCache.tabular;
    el.textContent = formatHijri(h, lang) + '  •  ' + formatGregorian(todayCache.greg, lang);
  }

  function showToday(){
    var now = new Date();
    var g = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    todayCache.greg = g;
    todayCache.tabular = gregorianToHijri(g.year, g.month, g.day);
    todayCache.api = null;
    renderToday();
    fetchGToH(g.year, g.month, g.day).then(function(h){
      if (h && todayCache.greg.year === g.year && todayCache.greg.month === g.month && todayCache.greg.day === g.day){
        todayCache.api = h;
        renderToday();
      }
    });
  }

  function init(){
    showToday();
    window.onLangChange = function(){ renderToday(); };

    var gBtn = document.getElementById('convert-g2h');
    if (gBtn) gBtn.addEventListener('click', function(){
      var inp = document.getElementById('greg-date');
      var out = document.getElementById('g2h-result');
      var err = document.getElementById('g2h-error');
      if (err) err.classList.add('hidden');
      if (!inp || !inp.value){ if (err){ err.classList.remove('hidden'); } return; }
      var parts = inp.value.split('-');
      var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
      var h = gregorianToHijri(y, m, d);
      if (out) out.innerHTML = '<div class="big">' + formatHijri(h, currentLang()) + '</div>';
      var wrap = document.getElementById('g2h-result-wrap');
      if (wrap) wrap.classList.remove('hidden');
      fetchGToH(y, m, d).then(function(apiH){
        if (apiH && out) out.innerHTML = '<div class="big">' + formatHijri(apiH, currentLang()) + '</div>';
      });
    });

    var hBtn = document.getElementById('convert-h2g');
    if (hBtn) hBtn.addEventListener('click', function(){
      var d = parseInt(document.getElementById('hijri-day').value, 10);
      var m = parseInt(document.getElementById('hijri-month').value, 10);
      var y = parseInt(document.getElementById('hijri-year').value, 10);
      var out = document.getElementById('h2g-result');
      var err = document.getElementById('h2g-error');
      if (err) err.classList.add('hidden');
      if (!d || !m || !y || d < 1 || d > 30 || m < 1 || m > 12){
        if (err) err.classList.remove('hidden');
        return;
      }
      var g = hijriToGregorian(y, m, d);
      if (out) out.innerHTML = '<div class="big">' + formatGregorian(g, currentLang()) + '</div>';
      var wrap = document.getElementById('h2g-result-wrap');
      if (wrap) wrap.classList.remove('hidden');
      fetchHToG(y, m, d).then(function(apiG){
        if (apiG && out) out.innerHTML = '<div class="big">' + formatGregorian(apiG, currentLang()) + '</div>';
      });
    });
  }

  if (typeof document !== 'undefined' && document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else if (typeof document !== 'undefined'){
    init();
  }

  window.__TEST__ = window.__TEST__ || {};
  window.__TEST__.hijri = {
    gregorianToHijri: gregorianToHijri,
    hijriToGregorian: hijriToGregorian,
    gregorianToJD: gregorianToJD,
    jdToGregorian: jdToGregorian,
    hijriToJD: hijriToJD,
    jdToHijri: jdToHijri,
    hijriMonthName: hijriMonthName,
    formatHijri: formatHijri,
    fetchGToH: fetchGToH,
    fetchHToG: fetchHToG,
    apiMonthToNumber: apiMonthToNumber,
    addDays: addDays
  };
})();
