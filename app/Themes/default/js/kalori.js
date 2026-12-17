/* Kalori cetveli: arama, kategori/harf filtresi, miktara göre hesaplama ve öğün listesi.
   Öğün listesi yalnızca bu cihazda (localStorage "mbx_ogun") tutulur. */
(function () {
  'use strict';
  var M = window.MBBesin;
  var ANAHTAR = 'mbx_ogun';
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function sayiOku(v) { var s = String(v == null ? '' : v).trim().replace(/\s/g, '').replace(',', '.'); return s === '' ? NaN : Number(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var veriEl = $('#besin-veri');
  if (!veriEl) return;
  var BESINLER = JSON.parse(veriEl.textContent);
  var BY = {};
  BESINLER.forEach(function (b) { BY[b.id] = b; });

  /* -------------------------------------------------- öğün deposu */
  var depo = {
    oku: function () {
      try { var x = JSON.parse(localStorage.getItem(ANAHTAR) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; }
    },
    yaz: function (l) { try { localStorage.setItem(ANAHTAR, JSON.stringify(l)); } catch (e) { /* gizli modda depolama kapalı olabilir */ } }
  };
  // Detay sayfalarında yalnızca bir besin gömülüdür; listedeki diğer besinler için tam liste gerekir.
  function besin(id) { return BY[id]; }

  function birimSecenekleri(b, secili) {
    var h = '<option value="g"' + (secili === 'g' ? ' selected' : '') + '>gram</option>';
    Object.keys(b.birimler).forEach(function (k) {
      var g = b.birimler[k];
      if (g) h += '<option value="' + k + '"' + (secili === k ? ' selected' : '') + '>' + M.BIRIM_AD[k] + ' (≈ ' + M.sayi(g, 1) + ' g)</option>';
    });
    return h;
  }

  function sonucHtml(b, miktar, birim) {
    var g = M.gram(b, miktar, birim);
    if (g == null || isNaN(g) || miktar <= 0) return '<p class="mbk-uyari">Lütfen 0\'dan büyük bir miktar girin.</p>';
    var d = M.degerler(b, g);
    return '<p class="mbk-sonuc-kcal"><strong>' + M.sayi(d.kalori) + '</strong> kcal <small>(' + M.sayi(g, 1) + ' g)</small></p>' +
      '<dl class="mbk-makro"><div><dt>Protein</dt><dd>' + M.sayi(d.protein, 1) + ' g</dd></div><div><dt>Karb.</dt><dd>' + M.sayi(d.karbonhidrat, 1) +
      ' g</dd></div><div><dt>Yağ</dt><dd>' + M.sayi(d.yag, 1) + ' g</dd></div><div><dt>Lif</dt><dd>' + M.sayi(d.lif, 1) + ' g</dd></div></dl>';
  }

  function ekle(id, miktar, birim) {
    var l = depo.oku();
    l.push({ id: id, miktar: miktar, birim: birim });
    depo.yaz(l);
    ogunCiz();
    return l.length;
  }

  /* -------------------------------------------------- öğün paneli */
  var ogun = $('#mbk-ogun');
  function ogunCiz() {
    if (!ogun) return;
    var l = depo.oku().filter(function (x) { return BY[x.id]; });
    var liste = $('#mbk-ogun-liste'), toplamEl = $('#mbk-ogun-toplam');
    var degerler = l.map(function (x) { return M.degerler(BY[x.id], M.gram(BY[x.id], x.miktar, x.birim) || 0); });
    liste.innerHTML = l.map(function (x, i) {
      var b = BY[x.id], d = degerler[i];
      return '<li><div><strong>' + esc(b.ad) + '</strong><span>' + M.miktarYaz(x.miktar) + ' ' + M.BIRIM_AD[x.birim] + ' · ' + M.sayi(d.kalori) + ' kcal</span></div>' +
        '<button type="button" class="mbk-sil" data-i="' + i + '" aria-label="' + esc(b.ad) + ' öğeyi listeden çıkar"><i class="fas fa-times" aria-hidden="true"></i></button></li>';
    }).join('');
    var t = M.topla(degerler);
    $('.mbk-ogun-bos', ogun).hidden = l.length > 0;
    toplamEl.hidden = !l.length;
    if (l.length) {
      toplamEl.innerHTML = '<p class="mbk-toplam-kcal">Toplam <strong>' + M.sayi(t.kalori) + '</strong> kcal</p>' +
        '<div class="mbt-donut mbt-donut-kucuk">' + M.donut(t.protein, t.karbonhidrat, t.yag, M.sayi(t.kalori), 'kcal') + M.lejant(t.protein, t.karbonhidrat, t.yag) + '</div>' +
        '<p class="mb-kucuk">Lif: ' + M.sayi(t.lif, 1) + ' g</p>';
    }
    $('.mbk-temizle', ogun).disabled = !l.length;
    var cs = $('#mbk-cubuk-sayi'), ck = $('#mbk-cubuk-kcal');
    if (cs) cs.textContent = l.length;
    if (ck) ck.textContent = M.sayi(t.kalori);
  }
  if (ogun) {
    ogun.addEventListener('click', function (e) {
      var s = e.target.closest('.mbk-sil');
      if (s) {
        var l = depo.oku(); l.splice(Number(s.dataset.i), 1); depo.yaz(l); ogunCiz();
        var sonraki = $('.mbk-sil', ogun) || $('.mbk-ogun-bos', ogun);
        if (sonraki && sonraki.focus) sonraki.focus();
      }
    });
    $('.mbk-temizle', ogun).addEventListener('click', function () { depo.yaz([]); ogunCiz(); });
    var cubuk = $('.mbk-ogun-cubuk');
    if (cubuk) cubuk.addEventListener('click', function () { if (window.MBPanel) window.MBPanel.ac(ogun, cubuk); });
    $('.mb-panel-kapat', ogun).addEventListener('click', function () { if (window.MBPanel) window.MBPanel.kapat(ogun); });
    window.addEventListener('storage', function (e) { if (e.key === ANAHTAR) ogunCiz(); });
    ogunCiz();
    if (location.hash === '#mbk-ogun') setTimeout(function () {
      if (window.matchMedia('(max-width: 991.98px)').matches && window.MBPanel) window.MBPanel.ac(ogun, cubuk);
      else ogun.scrollIntoView();
    }, 300);
  }

  /* -------------------------------------------------- liste sayfası: arama ve filtre */
  var liste = $('#mbk-liste');
  if (liste) {
    var ara = $('#mbk-ara'), kartlar = $$('.mbk-kart', liste), sayi = $('#mbk-sayi'), bos = $('.mbk-bos');
    var filtrele = function () {
      var q = M.sadelestir(ara.value);
      var kat = ($('input[name="mbk-kat"]:checked') || {}).value || '';
      var harf = ($('input[name="mbk-harf"]:checked') || {}).value || '';
      var n = 0;
      kartlar.forEach(function (k) {
        var ok = (!q || q.split(' ').every(function (w) { return k.dataset.ara.indexOf(w) >= 0; })) &&
          (!kat || k.dataset.kat === kat) && (!harf || k.dataset.harf === harf);
        k.hidden = !ok;
        if (ok) n++;
      });
      sayi.textContent = n;
      bos.hidden = n > 0;
    };
    ara.addEventListener('input', filtrele);
    $$('input[name="mbk-kat"], input[name="mbk-harf"]').forEach(function (r) { r.addEventListener('change', filtrele); });
    var q0 = new URLSearchParams(location.search).get('ara');
    if (q0) ara.value = q0;
    filtrele();

    // Kart içi hesaplayıcı: aynı anda tek bir tane açık
    var acik = null;
    liste.addEventListener('click', function (e) {
      var btn = e.target.closest('.mbk-hesapla');
      if (btn) {
        var kart = btn.closest('.mbk-kart');
        if (acik && acik.kart === kart) { kapatHesap(); return; }
        kapatHesap();
        hesapAc(kart, btn);
        return;
      }
      var ek = e.target.closest('.mbk-ekle');
      if (ek && acik) {
        var m = sayiOku($('.mbk-miktar', acik.el).value), br = $('.mbk-birim', acik.el).value;
        if (!(m > 0) || M.gram(acik.b, m, br) == null) { $('.mbk-miktar', acik.el).focus(); return; }
        var n = ekle(acik.b.id, m, br);
        var durum = $('.mbk-eklendi', acik.el);
        durum.textContent = acik.b.ad + ' öğün listenize eklendi. Listede ' + n + ' besin var.';
      }
    });
    function hesapAc(kart, btn) {
      var b = besin(Number(kart.dataset.id));
      var el = document.createElement('div');
      el.className = 'mbk-hesap';
      var id = 'mbk-h-' + b.id;
      el.innerHTML = '<div class="mbk-hesap-form">' +
        '<label class="mb-alan"><span>Miktar</span><input id="' + id + '" class="mb-input mbk-miktar" type="text" inputmode="decimal" value="100" autocomplete="off"></label>' +
        '<label class="mb-alan"><span>Ölçü</span><select class="mb-input mbk-birim">' + birimSecenekleri(b, 'g') + '</select></label></div>' +
        '<div class="mbk-sonuc" aria-live="polite">' + sonucHtml(b, 100, 'g') + '</div>' +
        '<button type="button" class="mb-btn mbk-ekle"><i class="fas fa-plus" aria-hidden="true"></i> Öğüne ekle</button><p class="mbk-eklendi" role="status"></p>';
      kart.appendChild(el);
      btn.setAttribute('aria-expanded', 'true');
      btn.textContent = 'Kapat';
      kart.classList.add('is-acik');
      var guncelle = function () { $('.mbk-sonuc', el).innerHTML = sonucHtml(b, sayiOku($('.mbk-miktar', el).value), $('.mbk-birim', el).value); };
      $('.mbk-miktar', el).addEventListener('input', guncelle);
      $('.mbk-birim', el).addEventListener('change', function () {
        var br = this.value;
        if (br !== 'g') $('.mbk-miktar', el).value = '1'; else $('.mbk-miktar', el).value = '100';
        guncelle();
      });
      acik = { kart: kart, el: el, b: b, btn: btn };
      $('.mbk-miktar', el).focus();
    }
    function kapatHesap() {
      if (!acik) return;
      acik.el.remove();
      acik.btn.setAttribute('aria-expanded', 'false');
      acik.btn.textContent = 'Miktar hesapla / öğüne ekle';
      acik.kart.classList.remove('is-acik');
      acik = null;
    }
  }

  /* -------------------------------------------------- besin detay sayfası */
  var tekli = $('.mbk-tekli');
  if (tekli) {
    var b = besin(Number(tekli.dataset.besinId));
    var mi = $('.mbk-miktar', tekli), bi = $('.mbk-birim', tekli), so = $('.mbk-sonuc', tekli);
    var g2 = function () { so.innerHTML = sonucHtml(b, sayiOku(mi.value), bi.value); };
    mi.addEventListener('input', g2);
    bi.addEventListener('change', function () { mi.value = bi.value === 'g' ? '100' : '1'; g2(); });
    g2();
    $('.mbk-ekle-tekli', tekli).addEventListener('click', function () {
      var m = sayiOku(mi.value);
      if (!(m > 0)) { mi.focus(); return; }
      var n = ekle(b.id, m, bi.value);
      $('.mbk-eklendi', tekli).textContent = b.ad + ' öğün listenize eklendi. Listede ' + n + ' besin var.';
    });
  }
})();
