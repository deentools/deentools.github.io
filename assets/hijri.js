/* Deen Tools — Hijri date converter (Kuwaiti / tabular Islamic calendar). */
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

  function showToday(){
    var el = document.getElementById('today-hijri');
    if (!el) return;
    var now = new Date();
    var h = gregorianToHijri(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var lang = currentLang();
    el.textContent = formatHijri(h, lang) + '  •  ' + formatGregorian({year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate()}, lang);
  }

  function init(){
    showToday();
    window.onLangChange = function(){ showToday(); };

    var gBtn = document.getElementById('convert-g2h');
    if (gBtn) gBtn.addEventListener('click', function(){
      var inp = document.getElementById('greg-date');
      var out = document.getElementById('g2h-result');
      var err = document.getElementById('g2h-error');
      if (err) err.classList.add('hidden');
      if (!inp || !inp.value){ if (err){ err.classList.remove('hidden'); } return; }
      var parts = inp.value.split('-');
      var h = gregorianToHijri(parseInt(parts[0], 10), parseInt(parts[1], 10), parseInt(parts[2], 10));
      var lang = currentLang();
      if (out) out.innerHTML = '<div class="big">' + formatHijri(h, lang) + '</div>';
      var wrap = document.getElementById('g2h-result-wrap');
      if (wrap) wrap.classList.remove('hidden');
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
      var lang = currentLang();
      if (out) out.innerHTML = '<div class="big">' + formatGregorian(g, lang) + '</div>';
      var wrap = document.getElementById('h2g-result-wrap');
      if (wrap) wrap.classList.remove('hidden');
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
    formatHijri: formatHijri
  };
})();
