/* Deen Tools — Zakat calculator. Nisab: gold 87.48 g, silver 612.36 g.
   Zakat is due if total zakatable wealth >= the LOWER nisab (silver).
   Rate 2.5% of total wealth. Currency: PKR. */
(function(){
  'use strict';

  var GOLD_NISAB_GRAMS = 87.48;
  var SILVER_NISAB_GRAMS = 612.36;
  var ZAKAT_RATE = 0.025;

  function num(v){
    var n = parseFloat(v);
    return isFinite(n) && n > 0 ? n : 0;
  }

  function calculateZakat(input){
    var cash = num(input.cash);
    var goldGrams = num(input.goldGrams);
    var silverGrams = num(input.silverGrams);
    var business = num(input.business);
    var investments = num(input.investments);
    var lent = num(input.lent);
    var debts = num(input.debts);
    var goldPrice = num(input.goldPrice);
    var silverPrice = num(input.silverPrice);

    var goldValue = goldGrams * goldPrice;
    var silverValue = silverGrams * silverPrice;
    var gross = cash + goldValue + silverValue + business + investments + lent;
    var total = gross - debts;
    if (total < 0) total = 0;

    var goldNisab = GOLD_NISAB_GRAMS * goldPrice;
    var silverNisab = SILVER_NISAB_GRAMS * silverPrice;
    var nisab = Math.min(goldNisab, silverNisab);
    var nisabBasis = (silverNisab <= goldNisab) ? 'silver' : 'gold';

    var due = total >= nisab && nisab > 0;
    var zakat = due ? total * ZAKAT_RATE : 0;

    return {
      breakdown: { cash: cash, goldValue: goldValue, silverValue: silverValue,
        business: business, investments: investments, lent: lent, debts: debts },
      gross: gross, total: total,
      goldNisab: goldNisab, silverNisab: silverNisab,
      nisab: nisab, nisabBasis: nisabBasis,
      due: due, zakat: zakat, rate: ZAKAT_RATE
    };
  }

  function fmt(n){
    return 'PKR ' + Math.round(n).toLocaleString('en-US');
  }

  function currentLang(){
    try { return localStorage.getItem('deen-lang') || 'ur'; } catch(e){ return 'ur'; }
  }

  function t(key){
    var dict = (window.I18N && window.I18N[currentLang()]) || {};
    return dict[key] || key;
  }

  function init(){
    var btn = document.getElementById('calc-zakat');
    if (!btn) return;
    btn.addEventListener('click', function(){
      var r = calculateZakat({
        cash: document.getElementById('z-cash').value,
        goldGrams: document.getElementById('z-gold').value,
        silverGrams: document.getElementById('z-silver').value,
        business: document.getElementById('z-business').value,
        investments: document.getElementById('z-invest').value,
        lent: document.getElementById('z-lent').value,
        debts: document.getElementById('z-debts').value,
        goldPrice: document.getElementById('z-gold-price').value,
        silverPrice: document.getElementById('z-silver-price').value
      });
      var out = document.getElementById('zakat-result');
      if (!out) return;
      var rows = '';
      var items = [
        ['r_cash', r.breakdown.cash], ['r_gold', r.breakdown.goldValue],
        ['r_silver', r.breakdown.silverValue], ['r_business', r.breakdown.business],
        ['r_invest', r.breakdown.investments], ['r_lent', r.breakdown.lent],
        ['r_debts', -r.breakdown.debts]
      ];
      items.forEach(function(it){
        rows += '<tr><td>' + t(it[0]) + '</td><td>' + fmt(it[1]) + '</td></tr>';
      });
      var dueText = r.due
        ? '<p><strong>' + t('due_yes') + '</strong></p>'
        : '<p><strong>' + t('due_no') + '</strong></p>';
      out.innerHTML =
        '<table><tbody>' + rows + '</tbody></table>' +
        '<p>' + t('r_total') + ': <strong>' + fmt(r.total) + '</strong></p>' +
        '<p>' + t('r_nisab') + ' (' + t(r.nisabBasis === 'silver' ? 'r_nisab_silver' : 'r_nisab_gold') + '): <strong>' + fmt(r.nisab) + '</strong></p>' +
        dueText +
        '<p class="big">' + t('r_zakat') + ': ' + fmt(r.zakat) + '</p>';
      out.classList.remove('hidden');
    });
  }

  if (typeof document !== 'undefined' && document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else if (typeof document !== 'undefined'){
    init();
  }

  window.__TEST__ = window.__TEST__ || {};
  window.__TEST__.zakat = {
    calculateZakat: calculateZakat,
    GOLD_NISAB_GRAMS: GOLD_NISAB_GRAMS,
    SILVER_NISAB_GRAMS: SILVER_NISAB_GRAMS,
    ZAKAT_RATE: ZAKAT_RATE
  };
})();
