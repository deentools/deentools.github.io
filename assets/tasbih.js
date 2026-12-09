/* Deen Tools — Tasbih counter. Count saved in localStorage key 'deen-tasbih'. */
(function(){
  'use strict';

  var STORAGE_KEY = 'deen-tasbih';
  var PHRASES = {
    subhanallah: { ar: 'سُبْحَانَ اللهِ', bn: 'সুবহানাল্লাহ', en: 'SubhanAllah', es: 'SubhanAllah', fa: 'سبحان‌الله', fr: 'SubhanAllah', id: 'SubhanAllah', ms: 'SubhanAllah', tr: 'SubhanAllah', ur: 'سبحان اللہ' },
    alhamdulillah: { ar: 'الْحَمْدُ لِلَّهِ', bn: 'আলহামদুলিল্লাহ', en: 'Alhamdulillah', es: 'Alhamdulillah', fa: 'الحمدلله', fr: 'Alhamdulillah', id: 'Alhamdulillah', ms: 'Alhamdulillah', tr: 'Alhamdulillah', ur: 'الحمد للہ' },
    allahuakbar: { ar: 'اللهُ أَكْبَر', bn: 'আল্লাহু আকবর', en: 'Allahu Akbar', es: 'Allahu Akbar', fa: 'الله‌اکبر', fr: 'Allahu Akbar', id: 'Allahu Akbar', ms: 'Allahu Akbar', tr: 'Allahu Akbar', ur: 'اللہ اکبر' },
    lailaha: { ar: 'لَا إِلَهَ إِلَّا اللهُ', bn: 'লা ইলাহা ইল্লাল্লাহ', en: 'La ilaha illallah', es: 'La ilaha illallah', fa: 'لااله‌الاالله', fr: 'La ilaha illallah', id: 'La ilaha illallah', ms: 'La ilaha illallah', tr: 'La ilahe illallah', ur: 'لا الہ الا اللہ' }
  };
  var TARGETS = [33, 99, 500];

  function loadState(){
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw){
        var s = JSON.parse(raw);
        if (s && typeof s === 'object') return normalize(s);
      }
    } catch(e){}
    return { phrase: 'subhanallah', target: 33, count: 0, total: 0, daily: {}, date: todayKey() };
  }

  function normalize(s){
    return {
      phrase: PHRASES[s.phrase] ? s.phrase : 'subhanallah',
      target: TARGETS.indexOf(s.target) !== -1 ? s.target : 33,
      count: Math.max(0, parseInt(s.count, 10) || 0),
      total: Math.max(0, parseInt(s.total, 10) || 0),
      daily: (s.daily && typeof s.daily === 'object') ? s.daily : {},
      date: s.date || todayKey()
    };
  }

  function todayKey(){
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function saveState(s){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch(e){}
  }

  function tap(state){
    state.count += 1;
    state.total += 1;
    var key = todayKey();
    state.daily[key] = (state.daily[key] || 0) + 1;
    state.date = key;
    saveState(state);
    return state;
  }

  function setPhrase(state, phrase){
    if (!PHRASES[phrase]) return state;
    state.phrase = phrase;
    state.count = 0;
    saveState(state);
    return state;
  }

  function setTarget(state, target){
    if (TARGETS.indexOf(target) === -1) return state;
    state.target = target;
    state.count = 0;
    saveState(state);
    return state;
  }

  function resetCount(state){
    state.count = 0;
    saveState(state);
    return state;
  }

  function isComplete(state){
    return state.target > 0 && state.count >= state.target;
  }

  function dailyTotal(state){
    return state.daily[todayKey()] || 0;
  }

  /* ---- DOM wiring ---- */
  var state = null;

  function currentLang(){
    try { return localStorage.getItem('deen-lang') || 'ur'; } catch(e){ return 'ur'; }
  }

  function render(){
    if (!state) return;
    var lang = currentLang();
    var countEl = document.getElementById('tasbih-count');
    if (countEl) countEl.textContent = state.count;
    var phraseEl = document.getElementById('tasbih-phrase');
    if (phraseEl) phraseEl.textContent = PHRASES[state.phrase][lang] || PHRASES[state.phrase].en;
    var totalEl = document.getElementById('tasbih-total');
    if (totalEl) totalEl.textContent = state.total;
    var dailyEl = document.getElementById('tasbih-daily');
    if (dailyEl) dailyEl.textContent = dailyTotal(state);
    var targetEl = document.getElementById('tasbih-target-label');
    if (targetEl) targetEl.textContent = state.target;
    var bar = document.getElementById('tasbih-progress');
    if (bar){
      var pct = Math.min(100, Math.round((state.count / state.target) * 100));
      bar.style.width = pct + '%';
      bar.setAttribute('aria-valuenow', String(state.count));
    }
    var msg = document.getElementById('tasbih-message');
    if (msg){
      if (isComplete(state)){
        msg.classList.remove('hidden');
      } else {
        msg.classList.add('hidden');
      }
    }
    document.querySelectorAll('[data-phrase]').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-phrase') === state.phrase);
    });
    document.querySelectorAll('[data-target]').forEach(function(b){
      b.classList.toggle('active', parseInt(b.getAttribute('data-target'), 10) === state.target);
    });
  }

  function init(){
    state = loadState();
    render();
    window.onLangChange = function(){ render(); };

    var tapBtn = document.getElementById('tasbih-tap');
    if (tapBtn) tapBtn.addEventListener('click', function(){
      tap(state);
      try { if (navigator.vibrate) navigator.vibrate(15); } catch(e){}
      render();
    });
    document.querySelectorAll('[data-phrase]').forEach(function(b){
      b.addEventListener('click', function(){ setPhrase(state, b.getAttribute('data-phrase')); render(); });
    });
    document.querySelectorAll('[data-target]').forEach(function(b){
      b.addEventListener('click', function(){ setTarget(state, parseInt(b.getAttribute('data-target'), 10)); render(); });
    });
    var resetBtn = document.getElementById('tasbih-reset');
    if (resetBtn) resetBtn.addEventListener('click', function(){ resetCount(state); render(); });
  }

  if (typeof document !== 'undefined' && document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else if (typeof document !== 'undefined'){
    init();
  }

  window.__TEST__ = window.__TEST__ || {};
  window.__TEST__.tasbih = {
    loadState: loadState, saveState: saveState, tap: tap,
    setPhrase: setPhrase, setTarget: setTarget, resetCount: resetCount,
    isComplete: isComplete, dailyTotal: dailyTotal,
    STORAGE_KEY: STORAGE_KEY, PHRASES: PHRASES, TARGETS: TARGETS
  };
})();
