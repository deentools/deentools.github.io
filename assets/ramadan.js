/* Deen Tools — Ramadan Countdown.
   Self-contained Kuwaiti (tabular Islamic calendar) algorithm.
   1 Ramadan is computed from the calendar — never hardcoded.
   In Ramadan, Sehri (Fajr) / Iftar (Maghrib) times come from the
   free Aladhan API (timingsByCity, method=3, no key). */
(function(){
'use strict';

/* ---------- Kuwaiti / tabular Islamic calendar ---------- */
function gregorianToJD(y, m, d){
  if (m <= 2){ y -= 1; m += 12; }
  var a = Math.floor(y / 100);
  var b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}
function islamicToJD(y, m, d){
  return (d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 +
    Math.floor((3 + 11 * y) / 30) + 1948439.5) - 1;
}
function jdToIslamic(jd){
  jd = Math.floor(jd) + 0.5;
  var year = Math.floor(((30 * (jd - 1948439.5)) + 10646) / 10631);
  var month = Math.min(12, Math.ceil((jd - (29 + islamicToJD(year, 1, 1))) / 29.5) + 1);
  var day = Math.floor(jd - islamicToJD(year, month, 1)) + 1;
  return { year: year, month: month, day: day };
}
function gregorianToHijri(date){
  return jdToIslamic(gregorianToJD(date.getFullYear(), date.getMonth() + 1, date.getDate()));
}
/* Returns a local-midnight Date for a Hijri Y/M/D. */
function hijriToGregorian(y, m, d){
  var jd = islamicToJD(y, m, d);
  var ms = (jd - 2440587.5) * 86400000; /* JD 2440587.5 = 1970-01-01 00:00 UTC */
  var utc = new Date(ms);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 0, 0, 0, 0);
}
function isRamadan(date){ return gregorianToHijri(date || new Date()).month === 9; }
/* Next 1 Ramadan strictly after today (if today is in Ramadan, next year's). */
function nextRamadan(fromDate){
  var from = fromDate || new Date();
  var h = gregorianToHijri(from);
  var year = (h.month < 9) ? h.year : h.year + 1;
  return { hijriYear: year, date: hijriToGregorian(year, 9, 1) };
}

var HIJRI_MONTHS = {
  ur: ['محرم','صفر','ربیع الاول','ربیع الثانی','جمادی الاول','جمادی الثانی','رجب','شعبان','رمضان','شوال','ذوالقعدہ','ذوالحجہ'],
  en: ['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Akhirah','Rajab','Sha\u2019ban','Ramadan','Shawwal','Dhul-Qa\u2019dah','Dhul-Hijjah']
};
function hijriDateString(date, lang){
  var h = gregorianToHijri(date || new Date());
  var names = (lang === 'ar' || lang === 'fa' || lang === 'ur') ? HIJRI_MONTHS.ur : HIJRI_MONTHS.en;
  return h.day + ' ' + names[h.month - 1] + ' ' + h.year;
}

/* ---------- helpers ---------- */
function $(id){ return document.getElementById(id); }
function t(key){
  var lang = document.documentElement.lang || 'ur';
  var dict = (window.I18N && window.I18N[lang]) || {};
  return dict[key] || key;
}
function pad(n){ return (n < 10 ? '0' : '') + n; }
function cleanTime(s){ return String(s || '').split(' ')[0]; } /* "05:12 (PKT)" -> "05:12" */
function timeOnDate(date, hhmm){
  var p = String(hhmm).split(':');
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(),
    parseInt(p[0], 10), parseInt(p[1], 10), 0, 0);
}
function countdownParts(target, now){
  var diff = Math.max(0, target.getTime() - (now || new Date()).getTime());
  var s = Math.floor(diff / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60
  };
}

/* ---------- Aladhan timings ---------- */
function normalizeMock(mock){
  var tim = mock.timings || mock;
  return { fajr: cleanTime(tim.Fajr), maghrib: cleanTime(tim.Maghrib) };
}
function fetchTimings(city, country, dateObj){
  if (window.__MOCK_TIMINGS__){
    try { return Promise.resolve(normalizeMock(window.__MOCK_TIMINGS__)); }
    catch (e){ return Promise.reject(e); }
  }
  var dd = pad(dateObj.getDate()), mm = pad(dateObj.getMonth() + 1), yyyy = dateObj.getFullYear();
  var url = 'https://api.aladhan.com/v1/timingsByCity/' + dd + '-' + mm + '-' + yyyy +
    '?city=' + encodeURIComponent(city) + '&country=' + encodeURIComponent(country) + '&method=3';
  return fetch(url).then(function(r){
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function(j){
    if (!j || j.code !== 200 || !j.data || !j.data.timings) throw new Error('Bad API response');
    return { fajr: cleanTime(j.data.timings.Fajr), maghrib: cleanTime(j.data.timings.Maghrib) };
  });
}

/* ---------- rendering ---------- */
var timerId = null;
var ramadanTarget = null;   /* Date of next 1 Ramadan (countdown view) */
var nextEvent = null;       /* {labelKey, at: Date} (Ramadan view) */

function renderHijriDate(){
  var el = $('hijri-date');
  if (el) el.textContent = hijriDateString(new Date(), document.documentElement.lang || 'ur');
}
function renderCountdown(){
  var el = $('cd-days'); if (!el || !ramadanTarget) return;
  var p = countdownParts(ramadanTarget, new Date());
  $('cd-days').textContent = p.days;
  $('cd-hours').textContent = pad(p.hours);
  $('cd-minutes').textContent = pad(p.minutes);
  $('cd-seconds').textContent = pad(p.seconds);
}
function renderNextEvent(){
  var label = $('next-event-label'), cd = $('next-event-cd');
  if (!label || !cd || !nextEvent) return;
  label.textContent = t(nextEvent.labelKey);
  var p = countdownParts(nextEvent.at, new Date());
  cd.textContent = p.days > 0
    ? (p.days + ' ' + t('ram_days') + ' ' + pad(p.hours) + ':' + pad(p.minutes) + ':' + pad(p.seconds))
    : (pad(p.hours) + ':' + pad(p.minutes) + ':' + pad(p.seconds));
}

var lastErrorKey = null;
function showError(key){
  lastErrorKey = key;
  var el = $('ram-error');
  if (el){ el.textContent = t(key); el.classList.remove('hidden'); }
}
function hideError(){
  lastErrorKey = null;
  var el = $('ram-error');
  if (el) el.classList.add('hidden');
}

function loadTimings(){
  var city = ($('ram-city') && $('ram-city').value.trim()) || 'Johannesburg';
  var country = ($('ram-country') && $('ram-country').value.trim()) || 'South Africa';
  var btn = $('ram-get-times');
  hideError();
  var res = $('ram-timings'); if (res) res.classList.add('hidden');
  var loading = $('ram-loading'); if (loading) loading.classList.remove('hidden');
  if (btn) btn.disabled = true;
  var today = new Date();
  var tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  Promise.all([fetchTimings(city, country, today), fetchTimings(city, country, tomorrow)])
    .then(function(pair){
      if (loading) loading.classList.add('hidden');
      if (btn) btn.disabled = false;
      var now = new Date();
      var fajrToday = timeOnDate(today, pair[0].fajr);
      var maghribToday = timeOnDate(today, pair[0].maghrib);
      var fajrTomorrow = timeOnDate(tomorrow, pair[1].fajr);
      $('ram-sehri-time').textContent = pair[0].fajr;
      $('ram-iftar-time').textContent = pair[0].maghrib;
      $('ram-city-name').textContent = city + ', ' + country;
      if (res) res.classList.remove('hidden');
      if (now < fajrToday){
        nextEvent = { labelKey: 'ram_next_sehri', at: fajrToday };
      } else if (now < maghribToday){
        nextEvent = { labelKey: 'ram_next_iftar', at: maghribToday };
      } else {
        nextEvent = { labelKey: 'ram_next_sehri_tomorrow', at: fajrTomorrow };
      }
      renderNextEvent();
    })
    .catch(function(){
      if (loading) loading.classList.add('hidden');
      if (btn) btn.disabled = false;
      showError('ram_error');
    });
}

function renderTargetDate(){
  if (!ramadanTarget) return;
  var targetEl = $('ramadan-date');
  if (targetEl){
    var LOCALES = { ar:'ar', bn:'bn', en:'en-GB', es:'es', fa:'fa', fr:'fr', id:'id', ms:'ms', tr:'tr', ur:'ur-PK' };
    var loc = LOCALES[document.documentElement.lang] || 'ur-PK';
    targetEl.textContent = ramadanTarget.toLocaleDateString(
      loc,
      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
}

function init(){
  renderHijriDate();
  var inRam = isRamadan(new Date());
  var cdView = $('countdown-view'), ramView = $('ramadan-view');
  if (timerId) clearInterval(timerId);
  if (inRam){
    if (cdView) cdView.classList.add('hidden');
    if (ramView) ramView.classList.remove('hidden');
    var banner = $('ram-in-ramadan'); if (banner) banner.classList.remove('hidden');
    timerId = setInterval(renderNextEvent, 1000);
    loadTimings();
  } else {
    if (ramView) ramView.classList.add('hidden');
    if (cdView) cdView.classList.remove('hidden');
    var next = nextRamadan(new Date());
    ramadanTarget = next.date;
    renderTargetDate();
    var yearEl = $('ramadan-year');
    if (yearEl) yearEl.textContent = String(next.hijriYear);
    renderCountdown();
    timerId = setInterval(renderCountdown, 1000);
  }
  var btn = $('ram-get-times');
  if (btn && !btn.dataset.bound){ btn.dataset.bound = '1'; btn.addEventListener('click', loadTimings); }
}

/* Re-render text when the language changes (no API refetch). */
window.onLangChange = function(){
  renderHijriDate();
  renderTargetDate();
  renderCountdown();
  renderNextEvent();
  if (lastErrorKey) showError(lastErrorKey);
};
document.addEventListener('DOMContentLoaded', init);

/* Pure functions exposed for testing. */
window.__TEST__ = window.__TEST__ || {};
window.__TEST__.ramadan = {
  gregorianToHijri: gregorianToHijri,
  hijriToGregorian: hijriToGregorian,
  nextRamadan: nextRamadan,
  isRamadan: isRamadan,
  hijriDateString: hijriDateString,
  countdownParts: countdownParts,
  cleanTime: cleanTime,
  timeOnDate: timeOnDate,
  fetchTimings: fetchTimings
};
})();
