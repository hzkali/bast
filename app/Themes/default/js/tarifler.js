/* Tarifler: liste sayfasında filtre/arama/sıralama, detay sayfasında porsiyon hesaplama. */
(function () {
  'use strict';
  var M = window.MBBesin;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ================================================== LİSTE */
  function liste() {
    var grid = $('#mbt-grid'), ara = $('#mbt-ara');
    if (!grid || !ara) return;
    var kartlar = $$('.mbt-kart', grid);
    var panel = $('#mbt-filtre'), acBtn = $('.mbt-filtre-ac'), rozet = $('.mbt-filtre-sayi');
    var sirala = $('#mbt-sirala'), sayac = $('#mbt-sayi'), bos = $('.mbt-bos');

    function secili(ad) { return $$('input[name="' + ad + '"]:checked', panel).map(function (i) { return i.value; }); }

    function uygula() {
      var q = M.sadelestir(ara.value);
      var kat = secili('kategori')[0] || '';
      var etiketler = secili('etiket');
      var kal = (secili('kalori')[0] || '').split('-').map(Number);
      var gorunen = 0;
      kartlar.forEach(function (k) {
        var et = (k.dataset.etiket || '').split('|');
        var kcal = Number(k.dataset.kcal);
        var ok = (!q || q.split(' ').every(function (w) { return k.dataset.ara.indexOf(w) >= 0; })) &&
          (!kat || k.dataset.kat === kat) &&
          etiketler.every(function (e) { return et.indexOf(e) >= 0; }) &&
          (kal.length < 2 || (kcal >= kal[0] && kcal < kal[1]));
        k.hidden = !ok;
        if (ok) gorunen++;
      });
      var tur = sirala.value;
      kartlar.slice().sort(function (a, b) {
        if (tur === 'kalori') return a.dataset.kcal - b.dataset.kcal;
        if (tur === 'sure') return a.dataset.sure - b.dataset.sure;
        return b.dataset.id - a.dataset.id;
      }).forEach(function (k) { grid.appendChild(k); });
      sayac.textContent = gorunen;
      bos.hidden = gorunen > 0;
      var aktif = (kat ? 1 : 0) + etiketler.length + (kal.length === 2 ? 1 : 0);
      rozet.hidden = !aktif;
      rozet.textContent = aktif;
    }

    var zaman;
    ara.addEventListener('input', function () { clearTimeout(zaman); zaman = setTimeout(uygula, 120); });
    sirala.addEventListener('change', uygula);
    panel.addEventListener('change', uygula);
    $('.mbt-temizle', panel).addEventListener('click', function () {
      $$('input[type="checkbox"]', panel).forEach(function (i) { i.checked = false; });
      $$('input[type="radio"][value=""]', panel).forEach(function (i) { i.checked = true; });
      uygula();
    });
    function kapat() { if (window.MBPanel) window.MBPanel.kapat(panel); }
    acBtn.addEventListener('click', function () { if (window.MBPanel) window.MBPanel.ac(panel, acBtn); });
    $('.mbt-uygula', panel).addEventListener('click', kapat);
    $('.mb-panel-kapat', panel).addEventListener('click', kapat);

    // ?kategori=Çorba veya ?etiket=Vegan ile gelinirse
    var pr = new URLSearchParams(location.search);
    if (pr.get('kategori')) $$('input[name="kategori"]', panel).forEach(function (i) { if (i.value === pr.get('kategori')) i.checked = true; });
    if (pr.get('etiket')) $$('input[name="etiket"]', panel).forEach(function (i) { if (i.value === pr.get('etiket')) i.checked = true; });
    if (pr.get('ara')) ara.value = pr.get('ara');
    uygula();
  }

  /* ================================================== DETAY */
  function detay() {
    var veriEl = $('#tarif-veri');
    if (!veriEl) return;
    var v = JSON.parse(veriEl.textContent);
    var n = v.porsiyon, cikti = $('#mbt-porsiyon');
    var lis = $$('.mbt-malzemeler li[data-i]');

    function guncelle() {
      var carpan = n / v.porsiyon;
      cikti.textContent = n;
      lis.forEach(function (li) {
        var m = v.malzemeler[li.dataset.i];
        if (!m || m.besinId == null) return;
        var mik = $('.mbt-mik', li);
        if (mik) mik.textContent = M.miktarYaz(m.miktar * carpan);
        var g = $('.mbt-gram span', li);
        if (g) g.textContent = M.sayi(M.gram(v.besinler[m.besinId], m.miktar * carpan, m.birim));
      });
      var top = M.tarifDegeri(v.malzemeler, v.besinler, carpan);
      $$('td[data-tip="toplam"]').forEach(function (td) {
        var k = td.dataset.alan;
        td.textContent = M.sayi(top[k], k === 'kalori' ? 0 : 1) + (k === 'kalori' ? ' kcal' : ' g');
      });
      var tp = $('.mbt-top-pors');
      if (tp) tp.textContent = n;
      $('.mbt-azalt').disabled = n <= 1;
      $('.mbt-artir').disabled = n >= 24;
    }
    $('.mbt-azalt').addEventListener('click', function () { if (n > 1) { n--; guncelle(); } });
    $('.mbt-artir').addEventListener('click', function () { if (n < 24) { n++; guncelle(); } });
    guncelle();
  }

  function basla() { liste(); detay(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
