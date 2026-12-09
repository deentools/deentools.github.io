/* Deen Tools — shared language system. Default Urdu, persisted in localStorage 'deen-lang'. */
(function(){
  window.I18N = window.I18N || { ur:{}, en:{} };
  window.addI18n = function(keys){
    for (var l in keys){ for (var k in keys[l]){ window.I18N[l][k] = keys[l][k]; } }
  };
  function currentLang(){
    try { return localStorage.getItem('deen-lang') || 'ur'; } catch(e){ return 'ur'; }
  }
  window.applyLang = function(lang){
    var dict = window.I18N[lang] || window.I18N.ur;
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var v = dict[el.getAttribute('data-i18n')];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function(el){
      var v = dict[el.getAttribute('data-i18n-ph')];
      if (v !== undefined) el.setAttribute('placeholder', v);
    });
    document.documentElement.lang = (lang === 'ur') ? 'ur' : 'en';
    document.body.classList.toggle('lang-en', lang === 'en');
    document.querySelectorAll('.lang-toggle button').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
    try { localStorage.setItem('deen-lang', lang); } catch(e){}
    if (window.onLangChange) window.onLangChange(lang);
  };
  window.setLang = function(lang){ window.applyLang(lang); };
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('.lang-toggle button').forEach(function(b){
      b.addEventListener('click', function(){ window.setLang(b.getAttribute('data-lang')); });
    });
    window.applyLang(currentLang());
  });
})();
/* Shared keys: navigation, homepage, common labels. Tool pages add their own keys via addI18n(). */
addI18n({
ur:{
  site_name:"دین ٹولز", tagline:"اسلامی ٹولز — مفت، آسان، موبائل پر",
  home:"ہوم", how_to_use:"استعمال کا طریقہ", faq:"اکثر پوچھے گئے سوالات",
  back_home:"← ہوم پیج پر واپس جائیں", contact:"رابطہ",
  home_intro:"روزمرہ اسلامی ضروریات کے لیے مفت ٹولز — نماز کے اوقات، قبلہ، ہجری تاریخ، زکوٰۃ، تسبیح، رمضان اور وراثت۔",
  t_prayer:"نماز کے اوقات", d_prayer:"اپنے شہر کی آج کی نمازوں کے اوقات اور ہجری تاریخ دیکھیں۔",
  t_qibla:"قبلہ فائنڈر", d_qibla:"اپنی جگہ سے قبلے کی سمت اور ڈگری معلوم کریں۔",
  t_hijri:"ہجری تاریخ کنورٹر", d_hijri:"عیسوی تاریخ کو ہجری میں اور ہجری کو عیسوی میں بدلیں۔",
  t_zakat:"زکوٰۃ کیلکولیٹر", d_zakat:"اپنی زکوٰۃ 2.5٪ کے حساب سے آسانی سے نکالیں۔",
  t_tasbih:"تسبیح کاؤنٹر", d_tasbih:"ڈیجیٹل تسبیح — اذکار گنیں اور ہدف پورا کریں۔",
  t_ramadan:"رمضان کاؤنٹ ڈاؤن", d_ramadan:"اگلے رمضان تک کاؤنٹ ڈاؤن، اور رمضان میں سحری و افطاری کا وقت۔",
  t_inherit:"وراثت کیلکولیٹر", d_inherit:"شرعی حصوں کے مطابق وراثت کی تقسیم معلوم کریں۔",
  loading:"لوڈ ہو رہا ہے…", error_try:"دوبارہ کوشش کریں"
},
en:{
  site_name:"Deen Tools", tagline:"Islamic tools — free, easy, mobile-friendly",
  home:"Home", how_to_use:"How to use", faq:"Frequently asked questions",
  back_home:"← Back to Home", contact:"Contact",
  home_intro:"Free tools for everyday Islamic needs — prayer times, qibla, Hijri date, zakat, tasbih, Ramadan and inheritance.",
  t_prayer:"Prayer Times", d_prayer:"Today's prayer times for your city, plus the Hijri date.",
  t_qibla:"Qibla Finder", d_qibla:"Find the qibla direction and bearing from your location.",
  t_hijri:"Hijri Date Converter", d_hijri:"Convert Gregorian dates to Hijri and Hijri to Gregorian.",
  t_zakat:"Zakat Calculator", d_zakat:"Work out your zakat at 2.5% in a few simple steps.",
  t_tasbih:"Tasbih Counter", d_tasbih:"Digital tasbih — count your dhikr and reach your target.",
  t_ramadan:"Ramadan Countdown", d_ramadan:"Countdown to the next Ramadan, and Sehri & Iftar times in Ramadan.",
  t_inherit:"Inheritance Calculator", d_inherit:"Work out shares of an estate under Islamic faraid rules.",
  loading:"Loading…", error_try:"Try again"
}});
