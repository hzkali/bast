/* Sağlıklı yaşam araçları (#araclar): su ihtiyacı, ideal kilo aralığı, makro hesaplayıcı.
   Hesaplamalar tamamen tarayıcıda yapılır; hiçbir değer gönderilmez veya kaydedilmez. */
(function () {
  'use strict';
  var kok = document.getElementById('araclar');
  if (!kok) return;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function sayiOku(v) { var s = String(v == null ? '' : v).trim().replace(/\s/g, '').replace(',', '.'); return s === '' ? NaN : Number(s); }
  function yaz(n, d) { return Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: d || 0 }); }

  function hata(el, msg) {
    var kutu = el.closest('.mbx-field');
    if (!kutu) return;
    kutu.classList.toggle('is-invalid', !!msg);
    var e = $('.mbx-error', kutu);
    if (e) e.textContent = msg || '';
    $$('input, select', kutu).forEach(function (i) { if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
  }
  function sayiAlan(form, ad, min, max, etiket, birim) {
    var el = form.elements[ad], v = sayiOku(el.value), msg = '';
    if (el.value.trim() === '') msg = 'Bu alan zorunludur.';
    else if (isNaN(v)) msg = 'Lütfen yalnızca sayı girin.';
    else if (v < min || v > max) msg = etiket + ' ' + yaz(min) + ' ile ' + yaz(max) + (birim ? ' ' + birim : '') + ' arasında olmalıdır.';
    hata(el, msg);
    return msg ? null : v;
  }
  function ilkHatayaGit(form) {
    var k = $('.mbx-field.is-invalid', form);
    if (!k) return;
    var i = $('input, select', k);
    if (i) i.focus();
  }
  function sonucGoster(form) {
    var s = $('.mba-sonuc', form);
    s.hidden = false;
    var r = s.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.75 || r.bottom < 0) s.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* -------------------------------------------------- sekmeler */
  var sekmeler = $$('[role="tab"]', kok);
  function sekmeSec(t, odak) {
    sekmeler.forEach(function (x) {
      var secili = x === t;
      x.setAttribute('aria-selected', secili ? 'true' : 'false');
      x.tabIndex = secili ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !secili;
    });
    if (odak) t.focus();
    t.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  sekmeler.forEach(function (t, i) {
    t.addEventListener('click', function () { sekmeSec(t); });
    t.addEventListener('keydown', function (e) {
      var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: sekmeler.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      sekmeSec(sekmeler[(j + sekmeler.length) % sekmeler.length], true);
    });
  });

  /* -------------------------------------------------- ortak alanlar (BMI formundan da dolar) */
  // Bir alana değer girilince, aynı türdeki boş ya da otomatik doldurulmuş alanlar güncellenir.
  function ortakYay(kaynak) {
    var tur = kaynak.getAttribute('data-ortak');
    if (kaynak.type === 'radio') {
      if (!kaynak.checked) return;
      $$('input[type="radio"][data-ortak="' + tur + '"][value="' + kaynak.value + '"]').forEach(function (r) {
        if (r.form === kaynak.form) return;
        var secili = $$('input[name="' + r.name + '"]', r.form).filter(function (g) { return g.checked; })[0];
        if (secili && secili.dataset.oto !== '1') return; // kullanıcı orada kendisi seçmiş
        if (secili) delete secili.dataset.oto;
        r.checked = true;
        r.dataset.oto = '1';
      });
      return;
    }
    $$('[data-ortak="' + tur + '"]').forEach(function (el) {
      if (el === kaynak || el.type === 'radio') return;
      if (el.value === '' || el.dataset.oto === '1') { el.value = kaynak.value; el.dataset.oto = '1'; }
    });
  }
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('[data-ortak]')) return;
    if (el.type === 'radio') $$('input[name="' + el.name + '"]', el.form).forEach(function (g) { delete g.dataset.oto; });
    else delete el.dataset.oto;
    ortakYay(el);
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.matches && el.matches('select[data-ortak], input[type="radio"][data-ortak]')) {
      if (el.tagName === 'SELECT') delete el.dataset.oto;
      ortakYay(el);
    }
  });

  /* -------------------------------------------------- 1) su ihtiyacı */
  var BARDAK = '<svg viewBox="0 0 24 32" width="22" height="30"><path d="M3 2h18l-2.2 27a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z" fill="#fff" stroke="#2b8fd6" stroke-width="1.6"/><path class="mba-dolu" d="M5.2 10h13.6l-1.6 18.6a1 1 0 0 1-1 .9H7.8a1 1 0 0 1-1-.9z" fill="#4aa3df"/></svg>';
  var suForm = $('#mba-su');
  suForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var kilo = sayiAlan(suForm, 'kilo', 20, 300, 'Kilo', 'kg');
    if (kilo == null) { ilkHatayaGit(suForm); return; }
    var ml = kilo * 33 + Number($('input[name="aktivite"]:checked', suForm).value) + Number($('input[name="hava"]:checked', suForm).value);
    var bardak = Math.ceil(ml / 200);
    $('[data-su="litre"]', suForm).textContent = yaz(ml / 1000, 2);
    $('[data-su="bardak"]', suForm).textContent = bardak;
    var ikon = '';
    for (var i = 0; i < Math.min(bardak, 24); i++) ikon += '<span style="animation-delay:' + (i * 40) + 'ms">' + BARDAK + '</span>';
    $('[data-su="ikonlar"]', suForm).innerHTML = ikon;
    $('[data-su="not"]', suForm).textContent = 'Hesap: ' + yaz(kilo, 1) + ' kg × 33 ml' +
      (ml - kilo * 33 > 0 ? ' + aktivite ve hava için ' + yaz(ml - kilo * 33) + ' ml' : '') +
      '. Böbrek veya kalp hastalığınız varsa sıvı miktarını doktorunuza danışın.';
    sonucGoster(suForm);
  });

  /* -------------------------------------------------- 2) ideal kilo aralığı */
  var idealForm = $('#mba-ideal');
  idealForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var boy = sayiAlan(idealForm, 'boy', 120, 230, 'Boy', 'cm');
    var kilo = sayiAlan(idealForm, 'kilo', 30, 300, 'Kilo', 'kg');
    if (boy == null || kilo == null) { ilkHatayaGit(idealForm); return; }
    var m2 = Math.pow(boy / 100, 2), alt = 18.5 * m2, ust = 24.9 * m2;
    $('[data-ideal="aralik"]', idealForm).textContent = yaz(alt, 1) + ' – ' + yaz(ust, 1) + ' kg';
    var fark = $('[data-ideal="fark"]', idealForm);
    if (kilo < alt) fark.innerHTML = 'Mevcut kilonuz aralığın <strong>' + yaz(alt - kilo, 1) + ' kg altında</strong>.';
    else if (kilo > ust) fark.innerHTML = 'Mevcut kilonuz aralığın <strong>' + yaz(kilo - ust, 1) + ' kg üzerinde</strong>.';
    else fark.innerHTML = 'Mevcut kilonuz <strong>sağlıklı aralıkta</strong>.';
    // gösterge: aralığın %25 sağına/soluna kadar
    var genis = ust - alt, min = alt - genis, max = ust + genis;
    var konum = Math.min(Math.max((kilo - min) / (max - min), 0), 1) * 100;
    $('[data-ideal="isaret"]', idealForm).style.left = konum + '%';
    sonucGoster(idealForm);
  });

  /* -------------------------------------------------- 3) makro hesaplayıcı */
  var makroForm = $('#mba-makro');
  makroForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var c = $('input[name="cinsiyet"]:checked', makroForm);
    hata($('input[name="cinsiyet"]', makroForm), c ? '' : 'Lütfen cinsiyet seçin.');
    var yas = sayiAlan(makroForm, 'yas', 18, 100, 'Yaş');
    var boy = sayiAlan(makroForm, 'boy', 120, 230, 'Boy', 'cm');
    var kilo = sayiAlan(makroForm, 'kilo', 30, 300, 'Kilo', 'kg');
    var akt = makroForm.elements.aktivite;
    hata(akt, akt.value ? '' : 'Lütfen aktivite düzeyinizi seçin.');
    if (!c || yas == null || boy == null || kilo == null || !akt.value) { ilkHatayaGit(makroForm); return; }

    var bmr = 10 * kilo + 6.25 * boy - 5 * yas + (c.value === 'erkek' ? 5 : -161);
    var tdee = bmr * Number(akt.value);
    var hedefEl = $('input[name="hedef"]:checked', makroForm);
    var kcal = tdee * Number(hedefEl.value);
    var p = kcal * 0.30 / 4, k = kcal * 0.40 / 4, y = kcal * 0.30 / 9;

    $('[data-makro="kalori"]', makroForm).textContent = yaz(Math.round(kcal));
    var hedefAd = { '0.85': 'kilo vermek', '1': 'kilonuzu korumak', '1.10': 'kilo almak' }[hedefEl.value];
    $('[data-makro="aciklama"]', makroForm).textContent = 'BMR ' + yaz(Math.round(bmr)) + ' kcal, günlük harcama ' + yaz(Math.round(tdee)) +
      ' kcal. Hedefiniz ' + hedefAd + ' olduğu için ' + (hedefEl.value === '1' ? 'harcamanız kadar' : (hedefEl.value === '0.85' ? '%15 daha az' : '%10 daha fazla')) + ' enerji önerilir.';
    var M = window.MBBesin;
    if (M) {
      $('[data-makro="grafik"]', makroForm).innerHTML = M.donut(p, k, y, yaz(Math.round(kcal)), 'kcal / gün');
      $('[data-makro="lejant"]', makroForm).innerHTML = M.lejant(p, k, y);
    }
    sonucGoster(makroForm);
  });

  /* -------------------------------------------------- başvuru butonu: değerleri forma taşı */
  var cta = $('#mba-cta');
  cta.addEventListener('click', function (e) {
    function ilkDolu(tur) {
      var el = $$('[data-ortak="' + tur + '"]').filter(function (x) { return x.type !== 'radio' && x.value.trim() !== ''; })[0];
      return el ? sayiOku(el.value) : NaN;
    }
    var deg = { yas: ilkDolu('yas'), boy: ilkDolu('boy'), kilo: ilkDolu('kilo') };
    var url = new URL(cta.getAttribute('href'), location.href), var_ = false;
    Object.keys(deg).forEach(function (k) { if (!isNaN(deg[k])) { url.searchParams.set(k, String(deg[k])); var_ = true; } });
    if (var_) { e.preventDefault(); location.href = url.toString(); }
  });
})();
