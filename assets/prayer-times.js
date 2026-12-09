/* Deen Tools — Prayer Times. Uses the free Aladhan API (no key), method 3 (Muslim World League). */
(function(){
  'use strict';
  var API = 'https://api.aladhan.com/v1/timingsByCity';
  var PRAYERS = ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
  var PRAYER_KEYS = { Fajr:'p_fajr', Sunrise:'p_sunrise', Dhuhr:'p_dhuhr', Asr:'p_asr', Maghrib:'p_maghrib', Isha:'p_isha' };

  function cleanTime(t){
    if (!t) return '';
    return String(t).replace(/\s*\(.*\)\s*$/, '').trim();
  }
  function toMinutes(t){
    var p = cleanTime(t).split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }
  /* Next prayer among Fajr, Dhuhr, Asr, Maghrib, Isha (Sunrise is not a prayer). */
  function nextPrayer(timings, nowMinutes){
    var list = ['Fajr','Dhuhr','Asr','Maghrib','Isha'];
    for (var i = 0; i < list.length; i++){
      if (timings[list[i]] && toMinutes(timings[list[i]]) > nowMinutes) return list[i];
    }
    return 'Fajr'; /* all passed — next is tomorrow's Fajr */
  }
  function formatHijri(h){
    if (!h) return '';
    var en = (h.day || '') + ' ' + ((h.month && h.month.en) || '') + ' ' + (h.year || '');
    var ar = (h.day || '') + ' ' + ((h.month && h.month.ar) || '') + ' ' + (h.year || '');
    return { en: en.trim(), ar: ar.trim() };
  }
  function todayStr(){
    var d = new Date();
    var dd = ('0' + d.getDate()).slice(-2);
    var mm = ('0' + (d.getMonth() + 1)).slice(-2);
    return dd + '-' + mm + '-' + d.getFullYear();
  }

  var lastData = null, lastRequest = null, lastErrorKey = null; /* {type:'city'|'coords'} for retry */

  function t(key){
    var lang = 'ur';
    try { lang = localStorage.getItem('deen-lang') || 'ur'; } catch(e){}
    return (window.I18N && window.I18N[lang] && window.I18N[lang][key]) || key;
  }
  function show(el, on){ if (el) el.classList.toggle('hidden', !on); }

  function showError(key){
    lastErrorKey = key;
    var box = document.getElementById('pt-error');
    var msgEl = document.getElementById('pt-error-msg');
    if (msgEl) msgEl.textContent = t(key);
    show(box, true);
    show(document.getElementById('pt-result'), false);
  }
  function showLoading(on){
    var el = document.getElementById('pt-loading');
    if (el) el.textContent = t('loading');
    show(el, on);
  }

  function render(data){
    lastData = data;
    lastErrorKey = null;
    var timings = data.timings || {};
    var now = new Date();
    var next = nextPrayer(timings, now.getHours() * 60 + now.getMinutes());
    var tbody = document.getElementById('pt-rows');
    if (tbody){
      tbody.innerHTML = '';
      PRAYERS.forEach(function(name){
        var tr = document.createElement('tr');
        if (name === next) tr.className = 'next-prayer';
        var td1 = document.createElement('td');
        td1.setAttribute('data-i18n', PRAYER_KEYS[name]);
        td1.textContent = t(PRAYER_KEYS[name]);
        var td2 = document.createElement('td');
        td2.textContent = cleanTime(timings[name] || '—');
        if (name === next){
          var badge = document.createElement('span');
          badge.className = 'next-badge';
          badge.setAttribute('data-i18n', 'pt_next');
          badge.textContent = ' ← ' + t('pt_next');
          td2.appendChild(badge);
        }
        tr.appendChild(td1); tr.appendChild(td2);
        tbody.appendChild(tr);
      });
    }
    var hijri = formatHijri(data.hijri);
    var hEl = document.getElementById('pt-hijri');
    if (hEl) hEl.textContent = hijri.en + (hijri.ar ? ' — ' + hijri.ar : '');
    var placeEl = document.getElementById('pt-place');
    if (placeEl) placeEl.textContent = data.place || '';
    show(document.getElementById('pt-error'), false);
    show(document.getElementById('pt-result'), true);
  }

  function handleResponse(json, place){
    if (!json || json.code !== 200 || !json.data || !json.data.timings){
      showError('pt_error');
      return;
    }
    render({ timings: json.data.timings, hijri: json.data.date ? json.data.date.hijri : null, place: place });
  }

  function fetchTimings(url, place){
    /* Test hook: if window.__MOCK_TIMINGS__ is set, use it instead of fetch. */
    if (window.__MOCK_TIMINGS__ !== undefined){
      var mock = window.__MOCK_TIMINGS__;
      if (mock && mock.__error){ showError('pt_error'); return Promise.resolve(); }
      handleResponse(mock, place);
      return Promise.resolve();
    }
    showLoading(true);
    show(document.getElementById('pt-error'), false);
    return fetch(url).then(function(r){ return r.json(); }).then(function(json){
      showLoading(false);
      handleResponse(json, place);
    }).catch(function(){
      showLoading(false);
      showError('pt_error');
    });
  }

  function fetchByCity(){
    var city = document.getElementById('pt-city').value.trim();
    var country = document.getElementById('pt-country').value.trim();
    if (!city){ showError('pt_enter_city'); return; }
    lastRequest = { type: 'city' };
    var url = API + '?city=' + encodeURIComponent(city) + '&country=' + encodeURIComponent(country) + '&method=3';
    fetchTimings(url, city + ', ' + country);
  }
  function fetchByCoords(){
    var lat = document.getElementById('pt-lat').value.trim();
    var lon = document.getElementById('pt-lon').value.trim();
    if (lat === '' || lon === ''){ showError('pt_enter_coords'); return; }
    lastRequest = { type: 'coords' };
    var url = 'https://api.aladhan.com/v1/timings/' + todayStr() + '?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&method=3';
    fetchTimings(url, lat + ', ' + lon);
  }

  document.addEventListener('DOMContentLoaded', function(){
    var b1 = document.getElementById('pt-fetch');
    if (b1) b1.addEventListener('click', fetchByCity);
    var b2 = document.getElementById('pt-fetch-coords');
    if (b2) b2.addEventListener('click', fetchByCoords);
    var retry = document.getElementById('pt-retry');
    if (retry) retry.addEventListener('click', function(){
      if (!lastRequest){ fetchByCity(); return; }
      if (lastRequest.type === 'coords') fetchByCoords(); else fetchByCity();
    });
    window.onLangChange = function(){ if (lastData) render(lastData); else if (lastErrorKey) showError(lastErrorKey); };
    fetchByCity(); /* auto-load defaults on open */
  });

  window.__TEST__ = { cleanTime: cleanTime, nextPrayer: nextPrayer, formatHijri: formatHijri, toMinutes: toMinutes };
})();
