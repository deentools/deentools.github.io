/* Deen Tools — Islamic Inheritance Calculator (Faraid).
   Simplified but correct for the common cases it covers:
   husband, wife/wives, father, mother, sons, daughters only.
   Uses exact rational arithmetic (no float drift), handles 'awl
   (proportional reduction) and radd (redistribution), and rounds
   amounts to 2 decimals with the remainder put on the largest share
   so the displayed amounts sum exactly to the estate. */
(function(){
'use strict';

/* ---------- exact fractions ---------- */
function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while (b){ var t = a % b; a = b; b = t; } return a || 1; }
function F(n, d){
  d = d || 1;
  var g = gcd(n, d); n /= g; d /= g;
  if (d < 0){ n = -n; d = -d; }
  return { n: n, d: d };
}
function fAdd(a, b){ return F(a.n * b.d + b.n * a.d, a.d * b.d); }
function fSub(a, b){ return F(a.n * b.d - b.n * a.d, a.d * b.d); }
function fMul(a, b){ return F(a.n * b.n, a.d * b.d); }
function fDiv(a, b){ return F(a.n * b.d, a.d * b.n); }
function fVal(f){ return f.n / f.d; }
function fStr(f){ return f.d === 1 ? String(f.n) : (f.n + '/' + f.d); }
var ONE = F(1, 1), ZERO = F(0, 1);

function clampInt(v, min, max){
  var n = parseInt(v, 10);
  if (isNaN(n)) n = 0;
  if (n < min) n = min;
  if (max !== undefined && n > max) n = max;
  return n;
}

/* heirs: {husband:0|1, wives:0-4, father:0|1, mother:0|1, sons:n, daughters:n}
   Returns {estate, rows:[{key,count,fraction,amount,perPerson}], total,
            awl:bool, radd:bool, residuary:string|null, error:string|null} */
function calculateInheritance(estate, heirs){
  estate = Number(estate);
  var h = {
    husband: clampInt(heirs.husband, 0, 1),
    wives: clampInt(heirs.wives, 0, 4),
    father: clampInt(heirs.father, 0, 1),
    mother: clampInt(heirs.mother, 0, 1),
    sons: clampInt(heirs.sons, 0),
    daughters: clampInt(heirs.daughters, 0)
  };
  if (!(estate > 0)) return { estate: estate, rows: [], total: 0, awl: false, radd: false, residuary: null, error: 'bad_estate' };
  var heirCount = h.husband + h.wives + h.father + h.mother + h.sons + h.daughters;
  if (heirCount === 0) return { estate: estate, rows: [], total: 0, awl: false, radd: false, residuary: null, error: 'no_heirs' };

  var children = (h.sons + h.daughters) > 0;
  var fixed = {}; /* key -> fraction of estate (total for that heir type) */
  if (h.husband) fixed.husband = children ? F(1, 4) : F(1, 2);
  if (h.wives) fixed.wives = children ? F(1, 8) : F(1, 4);
  if (h.mother) fixed.mother = children ? F(1, 6) : F(1, 3);
  if (h.father) fixed.father = F(1, 6);
  /* Daughters take a fixed share only when there is no son. */
  if (h.daughters && !h.sons) fixed.daughters = (h.daughters === 1) ? F(1, 2) : F(2, 3);

  var sumFixed = ZERO;
  Object.keys(fixed).forEach(function(k){ sumFixed = fAdd(sumFixed, fixed[k]); });

  var shares = {}; /* key -> fraction (total for that heir type) */
  Object.keys(fixed).forEach(function(k){ shares[k] = fixed[k]; });
  var awl = false, radd = false, residuary = null;

  if (fVal(sumFixed) > 1){
    /* 'Awl: reduce every fixed share proportionally so they sum to 1. */
    awl = true;
    Object.keys(shares).forEach(function(k){ shares[k] = fDiv(shares[k], sumFixed); });
  } else {
    var residue = fSub(ONE, sumFixed);
    if (fVal(residue) > 0){
      if (h.sons){
        /* Sons + daughters share the residue 2:1. */
        residuary = 'children';
        var parts = 2 * h.sons + h.daughters;
        shares.sons = fMul(residue, F(2 * h.sons, parts));
        if (h.daughters) shares.daughters = fMul(residue, F(h.daughters, parts));
      } else if (h.father){
        /* Father is residuary ('asaba): fixed 1/6 plus the residue. */
        residuary = 'father';
        shares.father = fAdd(shares.father, residue);
      } else {
        /* Radd: redistribute the residue proportionally among the
           fixed-share heirs except the spouse. */
        var raddHeirs = Object.keys(fixed).filter(function(k){ return k !== 'husband' && k !== 'wives'; });
        if (raddHeirs.length){
          radd = true;
          var raddBase = ZERO;
          raddHeirs.forEach(function(k){ raddBase = fAdd(raddBase, fixed[k]); });
          raddHeirs.forEach(function(k){
            shares[k] = fAdd(shares[k], fMul(residue, fDiv(fixed[k], raddBase)));
          });
        } else {
          /* Only a spouse exists: the spouse takes the whole estate. */
          residuary = 'spouse';
          var spouseKey = h.husband ? 'husband' : 'wives';
          shares[spouseKey] = fAdd(shares[spouseKey], residue);
        }
      }
    }
  }

  /* Build rows, round to 2 decimals, fix rounding remainder on the largest share. */
  var order = ['husband', 'wives', 'father', 'mother', 'sons', 'daughters'];
  var counts = { husband: h.husband, wives: h.wives, father: h.father, mother: h.mother, sons: h.sons, daughters: h.daughters };
  var rows = [];
  order.forEach(function(key){
    if (!shares[key] || fVal(shares[key]) <= 0 || !counts[key]) return;
    var raw = estate * fVal(shares[key]);
    rows.push({
      key: key,
      count: counts[key],
      fraction: fStr(shares[key]),
      amount: Math.round(raw * 100) / 100,
      perPerson: counts[key] > 1 ? Math.round((raw / counts[key]) * 100) / 100 : null
    });
  });
  var shown = rows.reduce(function(s, r){ return s + r.amount; }, 0);
  var diff = Math.round((estate - shown) * 100) / 100;
  if (diff !== 0 && rows.length){
    var largest = rows[0];
    rows.forEach(function(r){ if (r.amount > largest.amount) largest = r; });
    largest.amount = Math.round((largest.amount + diff) * 100) / 100;
    if (largest.perPerson !== null){
      largest.perPerson = Math.round((largest.amount / largest.count) * 100) / 100;
    }
  }
  var total = rows.reduce(function(s, r){ return s + r.amount; }, 0);
  return { estate: estate, rows: rows, total: Math.round(total * 100) / 100,
           awl: awl, radd: radd, residuary: residuary, error: null };
}

/* ---------- UI ---------- */
function $(id){ return document.getElementById(id); }
function t(key){
  var lang = (document.documentElement.lang === 'en') ? 'en' : 'ur';
  var dict = (window.I18N && window.I18N[lang]) || {};
  return dict[key] || key;
}
function fmt(n){
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
var lastResult = null;

function readInputs(){
  return {
    estate: parseFloat(($('inh-estate') || {}).value),
    husband: parseInt(($('inh-husband') || {}).value, 10) || 0,
    wives: parseInt(($('inh-wives') || {}).value, 10) || 0,
    father: parseInt(($('inh-father') || {}).value, 10) || 0,
    mother: parseInt(($('inh-mother') || {}).value, 10) || 0,
    sons: parseInt(($('inh-sons') || {}).value, 10) || 0,
    daughters: parseInt(($('inh-daughters') || {}).value, 10) || 0
  };
}

function renderResult(){
  var out = $('inh-result');
  if (!out || !lastResult) return;
  var r = lastResult;
  if (r.error){
    out.classList.remove('hidden');
    out.innerHTML = '';
    var e = document.createElement('p');
    e.className = 'error';
    e.textContent = t(r.error === 'no_heirs' ? 'inh_no_heirs' : 'inh_bad_estate');
    out.appendChild(e);
    return;
  }
  var html = '<table><thead><tr><th>' + t('inh_heir') + '</th><th>' + t('inh_share') +
    '</th><th>' + t('inh_amount') + '</th></tr></thead><tbody>';
  r.rows.forEach(function(row){
    var label = t('inh_n_' + row.key);
    if (label === 'inh_n_' + row.key) label = t('inh_' + row.key);
    if (row.count > 1) label += ' (' + row.count + ')';
    if (row.perPerson !== null){
      label += ' — ' + t('inh_each') + ' ' + fmt(row.perPerson);
    }
    html += '<tr><td>' + label + '</td><td>' + row.fraction + '</td><td>' + fmt(row.amount) + '</td></tr>';
  });
  html += '</tbody><tfoot><tr><td><strong>' + t('inh_total') + '</strong></td><td></td><td><strong>' +
    fmt(r.total) + '</strong></td></tr></tfoot></table>';
  if (r.awl) html += '<p class="note">' + t('inh_awl_note') + '</p>';
  if (r.radd) html += '<p class="note">' + t('inh_radd_note') + '</p>';
  out.classList.remove('hidden');
  out.innerHTML = html;
}

function calculate(){
  var inp = readInputs();
  lastResult = calculateInheritance(inp.estate, inp);
  renderResult();
}

function init(){
  var btn = $('inh-calc');
  if (btn && !btn.dataset.bound){
    btn.dataset.bound = '1';
    btn.addEventListener('click', calculate);
  }
  var form = $('inh-form');
  if (form && !form.dataset.bound){
    form.dataset.bound = '1';
    form.addEventListener('submit', function(ev){ ev.preventDefault(); calculate(); });
  }
}

window.onLangChange = function(){ renderResult(); };
document.addEventListener('DOMContentLoaded', init);

window.__TEST__ = window.__TEST__ || {};
window.__TEST__.inheritance = {
  calculateInheritance: calculateInheritance,
  fractionString: fStr
};
})();
