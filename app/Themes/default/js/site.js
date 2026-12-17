/* Site geneli: çerez onayı (KVKK), onaya bağlı analitik, mobil menü, alt panel yardımcısı. */
(function () {
  'use strict';

  /* ================================================== AYARLAR */
  var CEREZ_ANAHTAR = 'cerez_onayi';
  var CEREZ_SURUM = '1.0';          // metin veya kategoriler değişirse artırın; herkese yeniden sorulur
  var GECERLILIK_GUN = 365;
  // Google Analytics ölçüm kimlikleri. Not: "UA-" ile başlayan Universal Analytics kimlikleri
  // Google tarafından kapatılmıştır; yeni bir GA4 kimliği ("G-XXXX") alındığında buraya yazın.
  var ANALITIK_KIMLIKLER = ['UA-143011005-1', 'UA-155075059-1'];

  var betik = document.currentScript;
  var KOK = betik ? betik.src.replace(/app\/Themes\/default\/js\/site\.js.*$/, '') : '/';

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  var html = document.documentElement;

  /* ================================================== ODAK YARDIMCILARI */
  var ODAKLANABILIR = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function odakTuzagi(kap, e) {
    if (e.key !== 'Tab') return;
    var l = $$(ODAKLANABILIR, kap).filter(function (x) { return x.offsetParent !== null; });
    if (!l.length) return;
    var ilk = l[0], son = l[l.length - 1];
    if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
    else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
  }

  /* ================================================== KAYDIRMA KİLİDİ */
  var kilitSayisi = 0, kayitliY = 0;
  function kilitle() {
    if (kilitSayisi++ > 0) return;
    kayitliY = window.scrollY;
    html.classList.add('mb-kilit');
    document.body.style.top = -kayitliY + 'px';
  }
  function kilitAc() {
    if (kilitSayisi === 0 || --kilitSayisi > 0) return;
    html.classList.remove('mb-kilit');
    document.body.style.top = '';
    window.scrollTo(0, kayitliY);
  }

  /* ================================================== ALT PANEL (mobilde tam ekran / alttan) */
  var perde = null, aktifPanel = null, panelTetik = null;
  function mobilMi() { return window.matchMedia('(max-width: 991.98px)').matches; }
  window.MBPanel = {
    ac: function (panel, tetik) {
      if (!mobilMi()) { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (aktifPanel) this.kapat(aktifPanel);
      if (!perde) {
        perde = document.createElement('div');
        perde.className = 'mb-perde';
        perde.addEventListener('click', function () { if (aktifPanel) window.MBPanel.kapat(aktifPanel); });
        document.body.appendChild(perde);
      }
      aktifPanel = panel; panelTetik = tetik || null;
      panel.classList.add('is-open');
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      perde.classList.add('is-open');
      if (tetik) tetik.setAttribute('aria-expanded', 'true');
      kilitle();
      var k = $('.mb-panel-kapat', panel);
      setTimeout(function () { (k || panel).focus(); }, 50);
    },
    kapat: function (panel) {
      if (!panel.classList.contains('is-open')) return;
      panel.classList.remove('is-open');
      panel.removeAttribute('role');
      panel.removeAttribute('aria-modal');
      if (perde) perde.classList.remove('is-open');
      if (panelTetik) { panelTetik.setAttribute('aria-expanded', 'false'); panelTetik.focus(); }
      aktifPanel = null; panelTetik = null;
      kilitAc();
    }
  };
  document.addEventListener('keydown', function (e) {
    if (!aktifPanel) return;
    if (e.key === 'Escape') window.MBPanel.kapat(aktifPanel);
    else odakTuzagi(aktifPanel, e);
  });
  window.addEventListener('resize', function () { if (aktifPanel && !mobilMi()) window.MBPanel.kapat(aktifPanel); });

  /* ================================================== ÇEREZ ONAYI */
  function tercihOku() {
    try {
      var t = JSON.parse(localStorage.getItem(CEREZ_ANAHTAR) || 'null');
      if (!t || t.surum !== CEREZ_SURUM) return null;
      if (Date.now() - new Date(t.tarih).getTime() > GECERLILIK_GUN * 864e5) return null;
      return t;
    } catch (e) { return null; }
  }
  function tercihYaz(analitik, pazarlama) {
    var t = { surum: CEREZ_SURUM, tarih: new Date().toISOString(), zorunlu: true, analitik: !!analitik, pazarlama: !!pazarlama };
    try { localStorage.setItem(CEREZ_ANAHTAR, JSON.stringify(t)); } catch (e) { /* depolama kapalı */ }
    return t;
  }

  var bekleyen = { analitik: [], pazarlama: [] };
  var yuklendi = { analitik: false, pazarlama: false };

  function analitikYukle() {
    if (yuklendi.analitik || !ANALITIK_KIMLIKLER.length) return;
    yuklendi.analitik = true;
    ANALITIK_KIMLIKLER.forEach(function (id) { window['ga-disable-' + id] = false; });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ANALITIK_KIMLIKLER[0]);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    ANALITIK_KIMLIKLER.forEach(function (id) { window.gtag('config', id, { anonymize_ip: true }); });
  }
  function analitikDurdur() {
    ANALITIK_KIMLIKLER.forEach(function (id) { window['ga-disable-' + id] = true; });
    // Daha önce oluşmuş Google Analytics çerezlerini sil
    document.cookie.split(';').forEach(function (c) {
      var ad = c.split('=')[0].trim();
      if (/^_ga|^_gid|^_gat/.test(ad)) {
        var alan = location.hostname.split('.');
        for (var i = 0; i < alan.length - 1; i++) {
          document.cookie = ad + '=; Max-Age=0; path=/; domain=.' + alan.slice(i).join('.');
        }
        document.cookie = ad + '=; Max-Age=0; path=/';
      }
    });
  }
  function uygula(t) {
    if (t && t.analitik) { analitikYukle(); bekleyen.analitik.splice(0).forEach(function (f) { f(); }); }
    else analitikDurdur();
    if (t && t.pazarlama) { yuklendi.pazarlama = true; bekleyen.pazarlama.splice(0).forEach(function (f) { f(); }); }
  }

  /* İleride eklenecek pazarlama/analitik betikleri için: MBCerez.onayla('pazarlama', function(){ ...yükle... }) */
  window.MBCerez = {
    tercih: tercihOku,
    ac: function () { modalAc(); },
    onayla: function (tur, fn) {
      var t = tercihOku();
      if (t && t[tur]) fn(); else bekleyen[tur] && bekleyen[tur].push(fn);
    }
  };

  var bant = null, modal = null, modalTetik = null;
  function bantGoster() {
    if (bant) return;
    bant = document.createElement('section');
    bant.className = 'mbc-bant';
    bant.setAttribute('aria-labelledby', 'mbc-bant-baslik');
    bant.innerHTML =
      '<h2 id="mbc-bant-baslik" class="mbc-baslik"><i class="fas fa-cookie-bite" aria-hidden="true"></i> Çerez bildirimi</h2>' +
      '<p>Sitemizde deneyiminizi iyileştirmek için çerezler kullanıyoruz. Detaylar için <a href="' + KOK + 'cerez-politikasi">Çerez Politikası</a>\'nı inceleyebilirsiniz.</p>' +
      '<div class="mbc-butonlar"><button type="button" class="mbc-btn mbc-esit" data-mbc="reddet">Reddet</button>' +
      '<button type="button" class="mbc-btn mbc-esit" data-mbc="kabul">Tümünü Kabul Et</button></div>' +
      '<button type="button" class="mbc-link" data-mbc="yonet">Tercihleri Yönet</button>';
    document.body.appendChild(bant);
    requestAnimationFrame(function () { bant.classList.add('is-visible'); });
  }
  function bantKapat() {
    if (!bant) return;
    var b = bant; bant = null;
    b.classList.remove('is-visible');
    setTimeout(function () { b.remove(); }, 300);
  }

  function modalOlustur() {
    modal = document.createElement('div');
    modal.className = 'mbc-modal';
    modal.hidden = true;
    var satir = function (ad, baslik, aciklama, kilitli) {
      return '<div class="mbc-satir"><div class="mbc-satir-metin"><h3 id="mbc-' + ad + '-b">' + baslik + '</h3><p id="mbc-' + ad + '-a">' + aciklama + '</p></div>' +
        '<label class="mbc-anahtar"><input type="checkbox" role="switch" name="' + ad + '"' + (kilitli ? ' checked disabled' : '') +
        ' aria-labelledby="mbc-' + ad + '-b" aria-describedby="mbc-' + ad + '-a"><span aria-hidden="true"></span>' +
        (kilitli ? '<em>Her zaman açık</em>' : '') + '</label></div>';
    };
    modal.innerHTML =
      '<div class="mbc-modal-kutu" role="dialog" aria-modal="true" aria-labelledby="mbc-modal-baslik" tabindex="-1">' +
      '<div class="mbc-modal-bas"><h2 id="mbc-modal-baslik">Çerez Tercihleri</h2><button type="button" class="mbc-kapat" data-mbc="kapat" aria-label="Kapat"><i class="fas fa-times" aria-hidden="true"></i></button></div>' +
      '<div class="mbc-modal-govde"><p>Hangi çerez türlerine izin verdiğinizi seçin. Ayrıntılar için <a href="' + KOK + 'cerez-politikasi">Çerez Politikası</a> ve <a href="' + KOK + 'kvkk">KVKK Aydınlatma Metni</a>\'ni inceleyebilirsiniz.</p>' +
      satir('zorunlu', 'Zorunlu', 'Sitenin çalışması ve tercihlerinizin hatırlanması için gereklidir. Kapatılamaz.', true) +
      satir('analitik', 'Analitik', 'Ziyaretleri anonim olarak sayarak siteyi geliştirmemize yardımcı olur (Google Analytics).') +
      satir('pazarlama', 'Pazarlama', 'İlgi alanlarınıza göre içerik ve reklam gösterilmesini sağlar. Şu anda kullanılmamaktadır.') +
      '</div><div class="mbc-modal-alt"><button type="button" class="mbc-btn mbc-btn-ikincil" data-mbc="reddet">Tümünü Reddet</button>' +
      '<button type="button" class="mbc-btn" data-mbc="kaydet">Seçimleri Kaydet</button></div></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modalKapat(); });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); modalKapat(); }
      else odakTuzagi($('.mbc-modal-kutu', modal), e);
    });
  }
  function modalAc(tetik) {
    if (!modal) modalOlustur();
    var t = tercihOku() || { analitik: false, pazarlama: false };
    $('input[name="analitik"]', modal).checked = !!t.analitik;
    $('input[name="pazarlama"]', modal).checked = !!t.pazarlama;
    modalTetik = tetik || document.activeElement;
    modal.hidden = false;
    kilitle();
    requestAnimationFrame(function () { modal.classList.add('is-visible'); $('.mbc-modal-kutu', modal).focus(); });
  }
  function modalKapat() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-visible');
    modal.hidden = true;
    kilitAc();
    if (modalTetik && modalTetik.focus && document.contains(modalTetik)) modalTetik.focus();
  }

  function kaydet(analitik, pazarlama) {
    var onceki = tercihOku();
    var t = tercihYaz(analitik, pazarlama);
    uygula(t);
    bantKapat();
    modalKapat();
    // Analitik izni geri alındıysa, yüklenmiş betiğin tamamen durması için sayfa yenilenmeli
    if (onceki && onceki.analitik && !t.analitik && yuklendi.analitik) location.reload();
  }

  document.addEventListener('click', function (e) {
    var tercihBtn = e.target.closest('[data-cerez-tercih]');
    if (tercihBtn) { e.preventDefault(); modalAc(tercihBtn); return; }
    var b = e.target.closest('[data-mbc]');
    if (!b) return;
    var is = b.getAttribute('data-mbc');
    if (is === 'kabul') kaydet(true, true);
    else if (is === 'reddet') kaydet(false, false);
    else if (is === 'yonet') modalAc(b);
    else if (is === 'kapat') modalKapat();
    else if (is === 'kaydet') kaydet($('input[name="analitik"]', modal).checked, $('input[name="pazarlama"]', modal).checked);
  });

  /* ================================================== MOBİL MENÜ */
  function menu() {
    var btn = $('.header-btn-collapse-nav');
    var nav = $('.header-nav-main nav');
    if (!btn || !nav) return;
    nav.id = nav.id || 'mb-ana-menu';
    btn.setAttribute('aria-controls', nav.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Menüyü aç');
    var acik = false;
    function durum(a) {
      if (a === acik) return;
      acik = a;
      btn.setAttribute('aria-expanded', a ? 'true' : 'false');
      btn.setAttribute('aria-label', a ? 'Menüyü kapat' : 'Menüyü aç');
      html.classList.toggle('mb-menu-acik', a);
      if (a) kilitle(); else kilitAc();
    }
    var $j = window.jQuery;
    if ($j) {
      $j(nav).on('show.bs.collapse', function () { durum(true); }).on('hide.bs.collapse', function () { durum(false); });
    }
    function kapat() { if ($j && acik) $j(nav).collapse('hide'); }
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && mobilMi()) kapat(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && acik) { kapat(); btn.focus(); } });
    window.addEventListener('resize', function () { if (!mobilMi() && acik) { kapat(); durum(false); } });
  }

  /* ================================================== HEADER YÜKSEKLİĞİ (yapışkan öğeler için) */
  function headerOlc() {
    var h = $('#header');
    if (!h) return;
    var ayarla = function () { html.style.setProperty('--mb-header-h', h.offsetHeight + 'px'); };
    ayarla();
    window.addEventListener('resize', ayarla);
    var golge = function () { html.classList.toggle('mb-kaydi', window.scrollY > 8); };
    window.addEventListener('scroll', golge, { passive: true });
    golge();
  }

  function basla() {
    menu();
    headerOlc();
    var t = tercihOku();
    if (t) uygula(t);
    else bantGoster();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
