/* Deen Tools — shared language system. Default Urdu, persisted in localStorage 'deen-lang'. */
(function(){
  window.I18N = window.I18N || { ar:{}, bn:{}, en:{}, es:{}, fa:{}, fr:{}, id:{}, ms:{}, tr:{}, ur:{} };
  window.addI18n = function(keys){
    for (var l in keys){ if (!window.I18N[l]) window.I18N[l] = {}; for (var k in keys[l]){ window.I18N[l][k] = keys[l][k]; } }
  };
  var SUPPORTED = { ar:1, bn:1, en:1, fr:1, id:1, ms:1, fa:1, es:1, tr:1, ur:1 };
  var RTL_LANGS = { ar:1, fa:1, ur:1 };
  function normalizeLang(lang){
    return SUPPORTED[lang] ? lang : 'ur';
  }
  function currentLang(){
    try { return normalizeLang(localStorage.getItem('deen-lang') || 'ur'); } catch(e){ return 'ur'; }
  }
  window.applyLang = function(lang){
    lang = normalizeLang(lang);
    var dict = window.I18N[lang] || window.I18N.ur;
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var v = dict[el.getAttribute('data-i18n')];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function(el){
      var v = dict[el.getAttribute('data-i18n-ph')];
      if (v !== undefined) el.setAttribute('placeholder', v);
    });
    document.documentElement.lang = lang;
    var rtl = !!RTL_LANGS[lang];
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('lang-en', lang === 'en');
    document.body.classList.toggle('lang-rtl', rtl);
    document.querySelectorAll('.lang-toggle select').forEach(function(s){
      s.value = lang;
    });
    try { localStorage.setItem('deen-lang', lang); } catch(e){}
    if (window.onLangChange) window.onLangChange(lang);
  };
  window.setLang = function(lang){ window.applyLang(lang); };
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('.lang-toggle select').forEach(function(s){
      s.addEventListener('change', function(){ window.setLang(s.value); });
    });
    window.applyLang(currentLang());
  });
})();
/* Shared keys: navigation, homepage, common labels. Tool pages add their own keys via addI18n(). */
addI18n({
 "ar": {
  "site_name": "أدوات الدين",
  "tagline": "أدوات إسلامية — مجانية وسهلة ومناسبة للجوال",
  "home": "الرئيسية",
  "how_to_use": "كيفية الاستخدام",
  "faq": "الأسئلة الشائعة",
  "back_home": "← العودة إلى الصفحة الرئيسية",
  "contact": "اتصل بنا",
  "home_intro": "أدوات مجانية للاحتياجات الإسلامية اليومية — أوقات الصلاة، القبلة، التاريخ الهجري، الزكاة، التسبيح، رمضان والميراث.",
  "t_prayer": "أوقات الصلاة",
  "d_prayer": "أوقات صلاة اليوم لمدينتك، بالإضافة إلى التاريخ الهجري.",
  "t_qibla": "محدد القبلة",
  "d_qibla": "اعرف اتجاه القبلة والزاوية من موقعك.",
  "t_hijri": "محول التاريخ الهجري",
  "d_hijri": "حوّل التواريخ الميلادية إلى هجرية والهجرية إلى ميلادية.",
  "t_zakat": "حاسبة الزكاة",
  "d_zakat": "احسب زكاتك بنسبة 2.5% في خطوات بسيطة.",
  "t_tasbih": "عداد التسبيح",
  "d_tasbih": "تسبيح رقمي — عدّ أذكارك وحقق هدفك.",
  "t_ramadan": "العد التنازلي لرمضان",
  "d_ramadan": "العد التنازلي لرمضان القادم، وأوقات السحور والإفطار في رمضان.",
  "t_inherit": "حاسبة الميراث",
  "d_inherit": "اعرف حصص التركة وفق أحكام الفرائض الإسلامية.",
  "loading": "جارٍ التحميل…",
  "error_try": "حاول مرة أخرى"
 },
 "bn": {
  "site_name": "Deen Tools",
  "tagline": "ইসলামিক টুলস — বিনামূল্যে, সহজ, মোবাইল-বান্ধব",
  "home": "হোম",
  "how_to_use": "ব্যবহারের নিয়ম",
  "faq": "প্রায়শই জিজ্ঞাসিত প্রশ্ন",
  "back_home": "← হোমপেজে ফিরে যান",
  "contact": "যোগাযোগ",
  "home_intro": "দৈনন্দিন ইসলামিক প্রয়োজনের জন্য বিনামূল্যের টুলস — নামাজের সময়, কিবলা, হিজরি তারিখ, জাকাত (زکوٰۃ), তাসবিহ, রমজান ও উত্তরাধিকার।",
  "t_prayer": "নামাজের সময়",
  "d_prayer": "আপনার শহরের আজকের নামাজের সময় ও হিজরি তারিখ দেখুন।",
  "t_qibla": "কিবলা ফাইন্ডার",
  "d_qibla": "আপনার অবস্থান থেকে কিবলার দিক ও ডিগ্রি জানুন।",
  "t_hijri": "হিজরি তারিখ কনভার্টার",
  "d_hijri": "গ্রেগরিয়ান তারিখ হিজরিতে এবং হিজরি তারিখ গ্রেগরিয়ানে বদলান।",
  "t_zakat": "জাকাত ক্যালকুলেটর",
  "d_zakat": "কয়েকটি সহজ ধাপে 2.5% হারে আপনার জাকাত বের করুন।",
  "t_tasbih": "তাসবিহ কাউন্টার",
  "d_tasbih": "ডিজিটাল তাসবিহ — জিকির গুনুন ও লক্ষ্য পূরণ করুন।",
  "t_ramadan": "রমজান কাউন্টডাউন",
  "d_ramadan": "পরের রমজান পর্যন্ত কাউন্টডাউন, এবং রমজানে সেহরি ও ইফতারের সময়।",
  "t_inherit": "উত্তরাধিকার ক্যালকুলেটর",
  "d_inherit": "ইসলামি ফারায়েদ (فرائض) নিয়ম অনুযায়ী সম্পত্তির ভাগ বের করুন।",
  "loading": "লোড হচ্ছে…",
  "error_try": "আবার চেষ্টা করুন"
 },
 "en": {
  "site_name": "Deen Tools",
  "tagline": "Islamic tools — free, easy, mobile-friendly",
  "home": "Home",
  "how_to_use": "How to use",
  "faq": "Frequently asked questions",
  "back_home": "← Back to Home",
  "contact": "Contact",
  "home_intro": "13 free tools for everyday Islamic needs — prayer times, qibla, Hijri date, zakat, tasbih, Ramadan, inheritance, 99 Names of Allah, fidyah, daily duas, rakats, Hajj & Umrah checklist and baby names.",
  "t_prayer": "Prayer Times",
  "d_prayer": "Today's prayer times for your city, plus the Hijri date.",
  "t_qibla": "Qibla Finder",
  "d_qibla": "Find the qibla direction and bearing from your location.",
  "t_hijri": "Hijri Date Converter",
  "d_hijri": "Convert Gregorian dates to Hijri and Hijri to Gregorian.",
  "t_zakat": "Zakat Calculator",
  "d_zakat": "Work out your zakat at 2.5% in a few simple steps.",
  "t_tasbih": "Tasbih Counter",
  "d_tasbih": "Digital tasbih — count your dhikr and reach your target.",
  "t_ramadan": "Ramadan Countdown",
  "d_ramadan": "Countdown to the next Ramadan, and Sehri & Iftar times in Ramadan.",
  "t_inherit": "Inheritance Calculator",
  "d_inherit": "Work out shares of an estate under Islamic faraid rules.",
  "loading": "Loading…",
  "error_try": "Try again"
 },
 "es": {
  "site_name": "Deen Tools",
  "tagline": "Herramientas islámicas — gratis, fáciles, para el móvil",
  "home": "Inicio",
  "how_to_use": "Cómo se usa",
  "faq": "Preguntas frecuentes",
  "back_home": "← Volver al inicio",
  "contact": "Contacto",
  "home_intro": "Herramientas gratuitas para las necesidades islámicas de cada día — horarios de oración, qibla, fecha hiyri, zakat, tasbih, Ramadán y herencia.",
  "t_prayer": "Horarios de oración",
  "d_prayer": "Los horarios de oración de hoy para tu ciudad, además de la fecha hiyri.",
  "t_qibla": "Buscador de la Qibla",
  "d_qibla": "Encuentra la dirección de la qibla y su rumbo desde tu ubicación.",
  "t_hijri": "Conversor de fecha hiyri",
  "d_hijri": "Convierte fechas gregorianas a hiyri y de hiyri a gregorianas.",
  "t_zakat": "Calculadora de zakat",
  "d_zakat": "Calcula tu zakat al 2.5% en unos pasos sencillos.",
  "t_tasbih": "Contador de tasbih",
  "d_tasbih": "Tasbih digital — cuenta tus dhikr y alcanza tu objetivo.",
  "t_ramadan": "Cuenta atrás de Ramadán",
  "d_ramadan": "Cuenta atrás hasta el próximo Ramadán, y horarios de Sehri e Iftar durante Ramadán.",
  "t_inherit": "Calculadora de herencia",
  "d_inherit": "Calcula las partes de una herencia según las reglas islámicas de faraid.",
  "loading": "Cargando…",
  "error_try": "Intentar de nuevo"
 },
 "fa": {
  "site_name": "ابزارهای دین",
  "tagline": "ابزارهای اسلامی — رایگان، آسان و مناسب موبایل",
  "home": "خانه",
  "how_to_use": "نحوه استفاده",
  "faq": "سوالات متداول",
  "back_home": "← بازگشت به خانه",
  "contact": "تماس",
  "home_intro": "ابزارهای رایگان برای نیازهای اسلامی روزمره — اوقات نماز، قبله، تاریخ هجری، زکات، تسبیح، رمضان و ارث.",
  "t_prayer": "اوقات نماز",
  "d_prayer": "اوقات نماز امروز شهر شما، به‌همراه تاریخ هجری.",
  "t_qibla": "قبله‌یاب",
  "d_qibla": "جهت قبله و زاویه آن را از موقعیت خود پیدا کنید.",
  "t_hijri": "مبدل تاریخ هجری",
  "d_hijri": "تاریخ‌های میلادی را به هجری و هجری را به میلادی تبدیل کنید.",
  "t_zakat": "ماشین‌حساب زکات",
  "d_zakat": "زکات خود را با نرخ 2.5% در چند قدم ساده حساب کنید.",
  "t_tasbih": "شمارنده تسبیح",
  "d_tasbih": "تسبیح دیجیتال — ذکرهای خود را بشمارید و به هدف برسید.",
  "t_ramadan": "شمارش معکوس رمضان",
  "d_ramadan": "شمارش معکوس تا رمضان آینده، و اوقات سحری و افطار در رمضان.",
  "t_inherit": "ماشین‌حساب ارث",
  "d_inherit": "سهم‌های ارث را طبق احکام فرائض اسلامی حساب کنید.",
  "loading": "در حال بارگذاری…",
  "error_try": "دوباره تلاش کنید"
 },
 "fr": {
  "site_name": "Deen Tools",
  "tagline": "Outils islamiques — gratuits, simples, adaptés au mobile",
  "home": "Accueil",
  "how_to_use": "Mode d'emploi",
  "faq": "Questions fréquentes",
  "back_home": "← Retour à l'accueil",
  "contact": "Contact",
  "home_intro": "Outils gratuits pour les besoins islamiques du quotidien — heures de prière, qibla, date hégirienne, zakat, tasbih, Ramadan et héritage.",
  "t_prayer": "Heures de prière",
  "d_prayer": "Les heures de prière du jour pour votre ville, plus la date hégirienne.",
  "t_qibla": "Recherche de la Qibla",
  "d_qibla": "Trouvez la direction de la qibla et son azimut depuis votre position.",
  "t_hijri": "Convertisseur de date hégirienne",
  "d_hijri": "Convertissez les dates grégoriennes en hégiriennes et inversement.",
  "t_zakat": "Calculateur de zakat",
  "d_zakat": "Calculez votre zakat à 2.5% en quelques étapes simples.",
  "t_tasbih": "Compteur de tasbih",
  "d_tasbih": "Tasbih numérique — comptez vos dhikr et atteignez votre objectif.",
  "t_ramadan": "Compte à rebours du Ramadan",
  "d_ramadan": "Compte à rebours jusqu'au prochain Ramadan, et heures de Sehri et d'Iftar pendant le Ramadan.",
  "t_inherit": "Calculateur d'héritage",
  "d_inherit": "Calculez les parts d'une succession selon les règles islamiques du faraid.",
  "loading": "Chargement…",
  "error_try": "Réessayer"
 },
 "id": {
  "site_name": "Deen Tools",
  "tagline": "Peralatan Islam — gratis, mudah, ramah ponsel",
  "home": "Beranda",
  "how_to_use": "Cara menggunakan",
  "faq": "Pertanyaan yang sering diajukan",
  "back_home": "← Kembali ke Beranda",
  "contact": "Kontak",
  "home_intro": "Peralatan gratis untuk keperluan Islam sehari-hari — waktu salat, kiblat, tanggal Hijriah, zakat (زكاة), tasbih, Ramadan, dan warisan.",
  "t_prayer": "Waktu Salat",
  "d_prayer": "Waktu salat hari ini untuk kota Anda, beserta tanggal Hijriah.",
  "t_qibla": "Pencari Kiblat",
  "d_qibla": "Cari arah kiblat dan derajatnya dari lokasi Anda.",
  "t_hijri": "Konverter Tanggal Hijriah",
  "d_hijri": "Ubah tanggal Gregorian menjadi Hijriah dan Hijriah menjadi Gregorian.",
  "t_zakat": "Kalkulator Zakat",
  "d_zakat": "Hitung zakat Anda sebesar 2.5% dalam beberapa langkah sederhana.",
  "t_tasbih": "Penghitung Tasbih",
  "d_tasbih": "Tasbih digital — hitung zikir Anda dan capai target Anda.",
  "t_ramadan": "Hitung Mundur Ramadan",
  "d_ramadan": "Hitung mundur ke Ramadan berikutnya, serta waktu Sehri & Iftar di bulan Ramadan.",
  "t_inherit": "Kalkulator Warisan",
  "d_inherit": "Hitung bagian harta warisan menurut hukum faraid (فرائض) Islam.",
  "loading": "Memuat…",
  "error_try": "Coba lagi"
 },
 "ms": {
  "site_name": "Deen Tools",
  "tagline": "Alatan Islam — percuma, mudah, mesra telefon bimbit",
  "home": "Laman Utama",
  "how_to_use": "Cara menggunakan",
  "faq": "Soalan lazim",
  "back_home": "← Kembali ke Laman Utama",
  "contact": "Hubungi",
  "home_intro": "Alatan percuma untuk keperluan Islam harian — waktu solat, kiblat, tarikh Hijrah, zakat (زكاة), tasbih, Ramadan dan pusaka.",
  "t_prayer": "Waktu Solat",
  "d_prayer": "Waktu solat hari ini untuk bandar anda, beserta tarikh Hijrah.",
  "t_qibla": "Pencari Kiblat",
  "d_qibla": "Cari arah kiblat dan bearing dari lokasi anda.",
  "t_hijri": "Penukar Tarikh Hijrah",
  "d_hijri": "Tukar tarikh Gregorian kepada Hijrah dan Hijrah kepada Gregorian.",
  "t_zakat": "Kalkulator Zakat",
  "d_zakat": "Kira zakat anda pada kadar 2.5% dalam beberapa langkah mudah.",
  "t_tasbih": "Pembilang Tasbih",
  "d_tasbih": "Tasbih digital — kira zikir anda dan capai sasaran anda.",
  "t_ramadan": "Kira Detik Ramadan",
  "d_ramadan": "Kira detik ke Ramadan seterusnya, serta waktu Sehri & Iftar pada bulan Ramadan.",
  "t_inherit": "Kalkulator Pusaka",
  "d_inherit": "Kira bahagian pusaka mengikut hukum faraid (فرائض) Islam.",
  "loading": "Memuatkan…",
  "error_try": "Cuba lagi"
 },
 "tr": {
  "site_name": "Deen Tools",
  "tagline": "İslami araçlar — ücretsiz, kolay, mobil uyumlu",
  "home": "Ana Sayfa",
  "how_to_use": "Nasıl kullanılır",
  "faq": "Sık sorulan sorular",
  "back_home": "← Ana sayfaya dön",
  "contact": "İletişim",
  "home_intro": "Günlük İslami ihtiyaçlar için ücretsiz araçlar — namaz vakitleri, kıble, Hicri tarih, zekât, tesbih, Ramazan ve miras.",
  "t_prayer": "Namaz Vakitleri",
  "d_prayer": "Şehriniz için bugünün namaz vakitleri ve Hicri tarih.",
  "t_qibla": "Kıble Bulucu",
  "d_qibla": "Bulunduğunuz yerden kıble yönünü ve derecesini bulun.",
  "t_hijri": "Hicri Tarih Çevirici",
  "d_hijri": "Miladi tarihleri Hicriye, Hicri tarihleri Miladiye çevirin.",
  "t_zakat": "Zekât Hesaplayıcı",
  "d_zakat": "Zekâtınızı 2.5% üzerinden birkaç basit adımda hesaplayın.",
  "t_tasbih": "Tesbih Sayacı",
  "d_tasbih": "Dijital tesbih — zikirlerinizi sayın ve hedefinize ulaşın.",
  "t_ramadan": "Ramazan Geri Sayımı",
  "d_ramadan": "Bir sonraki Ramazana geri sayım ve Ramazanda Sahur ile İftar vakitleri.",
  "t_inherit": "Miras Hesaplayıcı",
  "d_inherit": "İslami feraiz kurallarına göre bir mirasın paylarını hesaplayın.",
  "loading": "Yükleniyor…",
  "error_try": "Tekrar deneyin"
 },
 "ur": {
  "site_name": "دین ٹولز",
  "tagline": "اسلامی ٹولز — مفت، آسان، موبائل پر",
  "home": "ہوم",
  "how_to_use": "استعمال کا طریقہ",
  "faq": "اکثر پوچھے گئے سوالات",
  "back_home": "← ہوم پیج پر واپس جائیں",
  "contact": "رابطہ",
  "home_intro": "روزمرہ اسلامی ضروریات کے لیے 13 مفت ٹولز — نماز کے اوقات، قبلہ، ہجری تاریخ، زکوٰۃ، تسبیح، رمضان، وراثت، اللہ کے 99 نام، فدیہ، دعائیں، رکعات، حج و عمرہ چیک لسٹ اور بچوں کے نام۔",
  "t_prayer": "نماز کے اوقات",
  "d_prayer": "اپنے شہر کی آج کی نمازوں کے اوقات اور ہجری تاریخ دیکھیں۔",
  "t_qibla": "قبلہ فائنڈر",
  "d_qibla": "اپنی جگہ سے قبلے کی سمت اور ڈگری معلوم کریں۔",
  "t_hijri": "ہجری تاریخ کنورٹر",
  "d_hijri": "عیسوی تاریخ کو ہجری میں اور ہجری کو عیسوی میں بدلیں۔",
  "t_zakat": "زکوٰۃ کیلکولیٹر",
  "d_zakat": "اپنی زکوٰۃ 2.5٪ کے حساب سے آسانی سے نکالیں۔",
  "t_tasbih": "تسبیح کاؤنٹر",
  "d_tasbih": "ڈیجیٹل تسبیح — اذکار گنیں اور ہدف پورا کریں۔",
  "t_ramadan": "رمضان کاؤنٹ ڈاؤن",
  "d_ramadan": "اگلے رمضان تک کاؤنٹ ڈاؤن، اور رمضان میں سحری و افطاری کا وقت۔",
  "t_inherit": "وراثت کیلکولیٹر",
  "d_inherit": "شرعی حصوں کے مطابق وراثت کی تقسیم معلوم کریں۔",
  "loading": "لوڈ ہو رہا ہے…",
  "error_try": "دوبارہ کوشش کریں"
 }
});
