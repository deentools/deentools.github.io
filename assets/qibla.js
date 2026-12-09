/* Deen Tools — Qibla Finder. Great-circle bearing from the Kaaba (21.4225, 39.8262). */
(function(){
  'use strict';
  var KAABA_LAT = 21.4225, KAABA_LON = 39.8262, EARTH_R_KM = 6371;
  var CITIES = {
    johannesburg: { lat: -26.2041, lon: 28.0473 },
    karachi: { lat: 24.8607, lon: 67.0011 },
    london: { lat: 51.5074, lon: -0.1278 },
    newyork: { lat: 40.7128, lon: -74.0060 },
    kualalumpur: { lat: 3.1390, lon: 101.6869 }
  };
  function toRad(d){ return d * Math.PI / 180; }
  function toDeg(r){ return r * 180 / Math.PI; }
  function qiblaBearing(lat, lon){
    var phi1 = toRad(lat), phi2 = toRad(KAABA_LAT);
    var dLambda = toRad(KAABA_LON - lon);
    var y = Math.sin(dLambda);
    var x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
    var b = (toDeg(Math.atan2(y, x)) + 360) % 360;
    return b;
  }
  function distanceToMakkah(lat, lon){
    var dPhi = toRad(KAABA_LAT - lat), dLam = toRad(KAABA_LON - lon);
    var a = Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
      Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLam / 2) * Math.sin(dLam / 2);
    return 2 * EARTH_R_KM * Math.asin(Math.sqrt(a));
  }
  function t(key){
    var lang = 'ur';
    try { lang = localStorage.getItem('deen-lang') || 'ur'; } catch(e){}
    return (window.I18N && window.I18N[lang] && window.I18N[lang][key]) || key;
  }
  function show(el, on){ if (el) el.classList.toggle('hidden', !on); }
  var lastBearing = null, lastHeading = null, lastErrorKey = null;

  function renderResult(lat, lon){
    var bearing = qiblaBearing(lat, lon);
    var dist = distanceToMakkah(lat, lon);
    lastBearing = bearing;
    var bEl = document.getElementById('qb-bearing');
    if (bEl) bEl.textContent = bearing.toFixed(1) + '°';
    var dEl = document.getElementById('qb-distance');
    if (dEl) dEl.textContent = Math.round(dist).toLocaleString('en-US') + ' km';
    var needle = document.getElementById('qb-needle');
    if (needle) needle.style.transform = 'rotate(' + bearing + 'deg)';
    updateDial();
    lastErrorKey = null;
    show(document.getElementById('qb-result'), true);
    show(document.getElementById('qb-error'), false);
  }
  function updateDial(){
    var dial = document.getElementById('qb-dial');
    if (!dial) return;
    /* If a live compass heading is known, rotate the dial so it matches the real world;
       otherwise keep north up and the needle at the static bearing. */
    dial.style.transform = (lastHeading === null) ? 'rotate(0deg)' : 'rotate(' + (-lastHeading) + 'deg)';
    var hEl = document.getElementById('qb-heading');
    if (hEl) hEl.textContent = (lastHeading === null) ? '—' : (Math.round(lastHeading) + '°');
  }
  function showError(key){
    lastErrorKey = key;
    var box = document.getElementById('qb-error');
    var msgEl = document.getElementById('qb-error-msg');
    if (msgEl) msgEl.textContent = t(key);
    show(box, true);
  }
  function computeFromInputs(){
    var lat = parseFloat(document.getElementById('qb-lat').value);
    var lon = parseFloat(document.getElementById('qb-lon').value);
    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180){
      showError('qb_enter_coords');
      return;
    }
    renderResult(lat, lon);
  }
  function useMyLocation(){
    if (!navigator.geolocation){ showError('qb_geo_unavailable'); return; }
    navigator.geolocation.getCurrentPosition(function(pos){
      document.getElementById('qb-lat').value = pos.coords.latitude.toFixed(4);
      document.getElementById('qb-lon').value = pos.coords.longitude.toFixed(4);
      renderResult(pos.coords.latitude, pos.coords.longitude);
    }, function(err){
      showError(err && err.code === 1 ? 'qb_geo_denied' : 'qb_geo_unavailable');
    });
  }
  function startCompass(){
    if (typeof DeviceOrientationEvent === 'undefined') return;
    var handler = function(e){
      var heading = null;
      if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
      else if (typeof e.alpha === 'number' && e.alpha !== null) heading = (360 - e.alpha) % 360;
      if (heading !== null){ lastHeading = heading; updateDial(); }
    };
    if (typeof DeviceOrientationEvent.requestPermission === 'function'){
      /* iOS: permission must come from a user gesture — request it on the location button tap. */
      var btn = document.getElementById('qb-locate');
      if (btn) btn.addEventListener('click', function(){
        DeviceOrientationEvent.requestPermission().then(function(s){
          if (s === 'granted') window.addEventListener('deviceorientation', handler);
        }).catch(function(){});
      });
    } else {
      window.addEventListener('deviceorientation', handler);
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    window.onLangChange = function(){ if (lastErrorKey) showError(lastErrorKey); };
    var loc = document.getElementById('qb-locate');
    if (loc) loc.addEventListener('click', useMyLocation);
    var calc = document.getElementById('qb-calc');
    if (calc) calc.addEventListener('click', computeFromInputs);
    document.querySelectorAll('[data-city]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var c = CITIES[btn.getAttribute('data-city')];
        if (!c) return;
        document.getElementById('qb-lat').value = c.lat;
        document.getElementById('qb-lon').value = c.lon;
        renderResult(c.lat, c.lon);
      });
    });
    startCompass();
  });

  window.__TEST__ = { qiblaBearing: qiblaBearing, distanceToMakkah: distanceToMakkah, cities: CITIES };
})();
