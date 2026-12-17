/* Başvuru formu (#basvuru) ve BMI / günlük kalori hesaplayıcı (#hesapla)
   Her şey tarayıcıda çalışır. Hesaplayıcı hiçbir veriyi sunucuya göndermez;
   form yalnızca "Başvuruyu Gönder" ile FormSubmit'e gönderilir. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ AYAR
     FormSubmit aktivasyonundan sonra, gelen e-postadaki gizli kodu
     (ör. "a1b2c3d4e5f6...") e-posta adresinin yerine yazın:
       https://formsubmit.co/ajax/a1b2c3d4e5f6...
     Böylece e-posta adresi sayfanın kaynak kodunda görünmez. */
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/dytmuntehabastem@gmail.com';

  var MSG_OK = 'Başvurunuz alındı, en kısa sürede sizinle iletişime geçeceğiz.';
  var MSG_ERR = 'Gönderilemedi, lütfen tekrar deneyin.';

  var PROGRAMS = {
    vip: 'VIP Zayıflama',
    mix: 'Mix Danışmanlık',
    sporcu: 'Sporcu',
    emzirme: 'Emzirme',
    gebelik: 'Gebelik',
    hastalik: 'Hastalıkta Beslenme',
    detoks: 'Detoks'
  };

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function num(v) { return parseFloat(String(v).replace(',', '.')); }
  function fmt(n, d) { return n.toLocaleString('tr-TR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }

  function setError(field, msg) {
    var box = field.closest('.mbx-field');
    if (!box) return;
    var err = box.querySelector('.mbx-error');
    box.classList.toggle('is-invalid', !!msg);
    if (err) err.textContent = msg || '';
    $all('input, select, textarea', box).forEach(function (el) {
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    });
  }

  function focusFirstError(form) {
    var bad = $('.mbx-field.is-invalid', form);
    if (!bad) return;
    var el = $('input, select, textarea', bad);
    bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (el) setTimeout(function () { el.focus({ preventScroll: true }); }, 300);
  }

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ======================================================= HESAPLAYICI */
  var BMI_CATS = [
    { max: 18.5, name: 'Zayıf', color: '#4aa3df', text: 'Kilonuz boyunuza göre düşük görünüyor. Dengeli ve yeterli beslenmeyle sağlıklı kilo almak mümkün.' },
    { max: 25, name: 'Normal', color: '#2fb380', text: 'Kilonuz sağlıklı aralıkta. Dengeli beslenmeyle bu durumu korumak en önemli hedefiniz.' },
    { max: 30, name: 'Fazla kilolu', color: '#f2a33a', text: 'Kilonuz sağlıklı aralığın biraz üzerinde. Küçük ve sürdürülebilir değişikliklerle hedefe ulaşabilirsiniz.' },
    { max: Infinity, name: 'Obez', color: '#e5484d', text: 'Kilonuz sağlık riskleri açısından takip edilmeli. Uzman desteğiyle, adım adım ilerlemeniz önerilir.' }
  ];
  var BAR_MIN = 15, BAR_MAX = 40;

  var ACTIVITY = {
    '1.2': 'Hareketsiz',
    '1.375': 'Az aktif',
    '1.55': 'Orta aktif',
    '1.725': 'Çok aktif',
    '1.9': 'Aşırı aktif'
  };

  function bmiCategory(bmi) {
    for (var i = 0; i < BMI_CATS.length; i++) if (bmi < BMI_CATS[i].max) return BMI_CATS[i];
    return BMI_CATS[BMI_CATS.length - 1];
  }

  function initCalc() {
    var form = $('#mbx-hesap-form');
    if (!form) return;
    var out = $('#mbx-sonuc');
    var last = null;

    function validate() {
      var ok = true;
      var g = $('input[name="cinsiyet"]:checked', form);
      var gField = $('input[name="cinsiyet"]', form);
      setError(gField, g ? '' : 'Lütfen cinsiyet seçin.');
      if (!g) ok = false;

      [['h_yas', 18, 100, 'Yaş 18 ile 100 arasında olmalıdır.'],
       ['h_boy', 120, 230, 'Boy 120 ile 230 cm arasında olmalıdır.'],
       ['h_kilo', 30, 300, 'Kilo 30 ile 300 kg arasında olmalıdır.']].forEach(function (r) {
        var el = form.elements[r[0]];
        var v = num(el.value);
        var msg = '';
        if (el.value.trim() === '') msg = 'Bu alan zorunludur.';
        else if (isNaN(v) || v < r[1] || v > r[2]) msg = r[3];
        setError(el, msg);
        if (msg) ok = false;
      });

      var act = form.elements.h_aktivite;
      setError(act, act.value ? '' : 'Lütfen aktivite düzeyinizi seçin.');
      if (!act.value) ok = false;
      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.dataset.tried = '1';
      if (!validate()) { focusFirstError(form); return; }

      var male = $('input[name="cinsiyet"]:checked', form).value === 'erkek';
      var age = num(form.elements.h_yas.value);
      var h = num(form.elements.h_boy.value);
      var w = num(form.elements.h_kilo.value);
      var factor = num(form.elements.h_aktivite.value);

      // kategori, ekranda görünen (1 ondalığa yuvarlanmış) değere göre belirlenir
      var bmi = Math.round(w / Math.pow(h / 100, 2) * 10) / 10;
      // Mifflin-St Jeor
      var bmr = 10 * w + 6.25 * h - 5 * age + (male ? 5 : -161);
      var tdee = bmr * factor;
      var cat = bmiCategory(bmi);

      var minW = 18.5 * Math.pow(h / 100, 2);
      var maxW = 24.9 * Math.pow(h / 100, 2);

      $('#mbx-bmi-val').textContent = fmt(bmi, 1);
      var badge = $('#mbx-bmi-badge');
      badge.textContent = cat.name;
      badge.style.background = cat.color;
      $('#mbx-bmi-text').textContent = cat.text + ' Boyunuz için sağlıklı kilo aralığı yaklaşık ' + fmt(minW) + '–' + fmt(maxW) + ' kg.';
      var pos = Math.min(Math.max((bmi - BAR_MIN) / (BAR_MAX - BAR_MIN), 0), 1) * 100;
      var marker = $('#mbx-bmi-marker');
      marker.style.left = pos + '%';
      marker.style.borderColor = cat.color;
      $('#mbx-bar').setAttribute('aria-valuenow', bmi.toFixed(1));
      $('#mbx-bar').setAttribute('aria-valuetext', 'BMI ' + fmt(bmi, 1) + ', ' + cat.name);

      $('#mbx-bmr-val').textContent = fmt(Math.round(bmr));
      $('#mbx-tdee-val').textContent = fmt(Math.round(tdee));
      $('#mbx-tdee-note').textContent = (ACTIVITY[form.elements.h_aktivite.value] || '') + ' yaşam tarzına göre kilonuzu korumak için gereken yaklaşık enerji.';

      last = { yas: Math.round(age), boy: Math.round(h), kilo: Math.round(w * 10) / 10 };
      out.classList.add('is-visible');
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $all('input, select', form).forEach(function (el) {
      el.addEventListener('change', function () { if (form.dataset.tried) validate(); });
    });

    // "Kişisel programını almak için başvur": boy, kilo ve yaşı forma taşı
    var cta = $('#mbx-hesap-cta');
    if (cta) cta.addEventListener('click', function (e) {
      if (!last) return;
      var bf = $('#mbx-basvuru-form');
      if (!bf) {
        // form iletişim sayfasında: değerleri adres parametresiyle gönder
        e.preventDefault();
        var url = new URL(cta.getAttribute('href'), location.href);
        url.searchParams.set('yas', last.yas);
        url.searchParams.set('boy', last.boy);
        url.searchParams.set('kilo', last.kilo);
        location.href = url.toString();
        return;
      }
      e.preventDefault();
      bf.elements.yas.value = last.yas;
      bf.elements.boy.value = last.boy;
      bf.elements.kilo.value = String(last.kilo).replace('.', ',');
      scrollToId('basvuru');
      setTimeout(function () { bf.elements.ad_soyad.focus({ preventScroll: true }); }, 600);
    });
  }

  /* ======================================================= BAŞVURU FORMU */
  function formatPhone(value) {
    var d = value.replace(/\D/g, '');
    if (d.indexOf('90') === 0 && d.length > 10) d = d.slice(2); // +90 ile yazılırsa
    if (d && d[0] !== '0') d = '0' + d;
    d = d.slice(0, 11);
    var parts = [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
    return parts.filter(Boolean).join(' ');
  }

  function initForm() {
    var form = $('#mbx-basvuru-form');
    if (!form) return;
    var btn = $('#mbx-gonder', form);
    var status = $('#mbx-form-status');
    var btnText = btn.innerHTML;
    var sending = false;

    var phone = form.elements.telefon;
    phone.addEventListener('input', function () {
      var atEnd = phone.selectionStart === phone.value.length;
      phone.value = formatPhone(phone.value);
      if (atEnd) phone.setSelectionRange(phone.value.length, phone.value.length);
    });

    // ?program=vip gibi gelen programı seç; ?yas=&boy=&kilo= varsa doldur
    var params = new URLSearchParams(location.search);
    var p = (params.get('program') || '').toLowerCase();
    if (PROGRAMS[p]) form.elements.program.value = p;
    ['yas', 'boy', 'kilo'].forEach(function (k) {
      var v = num(params.get(k));
      if (!isNaN(v) && v > 0) form.elements[k].value = String(v).replace('.', ',');
    });

    function validate() {
      var ok = true;
      function check(el, msg) { setError(el, msg); if (msg) ok = false; }

      var name = form.elements.ad_soyad.value.trim();
      check(form.elements.ad_soyad, !name ? 'Lütfen adınızı ve soyadınızı yazın.'
        : name.length < 3 || name.indexOf(' ') < 0 ? 'Lütfen adınızı ve soyadınızı birlikte yazın.' : '');

      var tel = form.elements.telefon.value.trim();
      check(form.elements.telefon, !tel ? 'Lütfen telefon numaranızı yazın.'
        : !/^05\d{2} \d{3} \d{2} \d{2}$/.test(tel) ? 'Telefon 05XX XXX XX XX biçiminde olmalıdır.' : '');

      var mail = form.elements.email.value.trim();
      check(form.elements.email, !mail ? 'Lütfen e-posta adresinizi yazın.'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) ? 'Lütfen geçerli bir e-posta adresi yazın.' : '');

      [['yas', 10, 100, 'Yaş 10 ile 100 arasında olmalıdır.'],
       ['boy', 100, 250, 'Boy 100 ile 250 cm arasında olmalıdır.'],
       ['kilo', 25, 350, 'Kilo 25 ile 350 kg arasında olmalıdır.']].forEach(function (r) {
        var el = form.elements[r[0]];
        var raw = el.value.trim();
        var v = num(raw);
        check(el, raw && (isNaN(v) || v < r[1] || v > r[2]) ? r[3] : '');
      });

      check(form.elements.kvkk, form.elements.kvkk.checked ? '' : 'Devam etmek için KVKK onayını vermeniz gerekir.');
      if (form.elements.saglik_riza) {
        check(form.elements.saglik_riza, form.elements.saglik_riza.checked ? '' : 'Devam etmek için sağlık verilerinizin işlenmesine açık rıza vermeniz gerekir.');
      }
      return ok;
    }

    $all('input, select, textarea', form).forEach(function (el) {
      el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur', function () {
        if (form.dataset.tried) validate();
      });
    });

    function checkedValues(name) {
      return $all('input[name="' + name + '"]:checked', form).map(function (el) { return el.value; });
    }
    function optionText(sel) {
      return sel.value ? sel.options[sel.selectedIndex].text : '';
    }

    function done(ok) {
      sending = false;
      btn.disabled = false;
      btn.innerHTML = btnText;
      status.className = 'mbx-status ' + (ok ? 'is-ok' : 'is-err');
      status.textContent = ok ? MSG_OK : MSG_ERR;
      status.focus();
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      form.dataset.tried = '1';
      status.className = 'mbx-status';
      status.textContent = '';
      if (!validate()) { focusFirstError(form); return; }

      sending = true;
      btn.disabled = true;
      btn.textContent = 'Gönderiliyor...';

      // honeypot doluysa bot: hiçbir şey gönderme, başarılı gibi davran
      if (form.elements._honey.value) {
        form.reset();
        setTimeout(function () { done(true); }, 800);
        return;
      }

      var name = form.elements.ad_soyad.value.trim();
      var mail = form.elements.email.value.trim();
      var program = optionText(form.elements.program);
      var days = checkedValues('gunler');

      var data = {
        'Ad Soyad': name,
        'Telefon': form.elements.telefon.value.trim(),
        'email': mail,
        'Yaş': form.elements.yas.value.trim() || '-',
        'Boy (cm)': form.elements.boy.value.trim() || '-',
        'Kilo (kg)': form.elements.kilo.value.trim() || '-',
        'Hedef': optionText(form.elements.hedef) || '-',
        'Program': program || '-',
        'Görüşme Tercihi': checkedValues('gorusme').join(', ') || '-',
        'Uygun Günler': days.length ? days.join(', ') : '-',
        'Uygun Saat Aralığı': optionText(form.elements.saat) || '-',
        'Mesaj / Not': form.elements.mesaj.value.trim() || '-',
        'KVKK Onayı': 'Verildi (' + new Date().toLocaleString('tr-TR') + ')',
        'Sağlık Verisi Açık Rızası': form.elements.saglik_riza ? (form.elements.saglik_riza.checked ? 'Verildi' : 'Verilmedi') : '-',
        'Kaynak Sayfa': location.origin + location.pathname,
        _subject: 'Yeni Başvuru – ' + name + ' – ' + (program || 'Program seçilmedi'),
        _template: 'table',
        _captcha: 'false',
        _replyto: mail
      };

      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (res) {
          var ok = res && String(res.success) === 'true';
          if (ok) {
            form.reset();
            delete form.dataset.tried;
            $all('.mbx-field.is-invalid', form).forEach(function (b) { b.classList.remove('is-invalid'); });
          }
          done(ok);
        })
        .catch(function () { done(false); });
    });
  }

  /* Sayfa ?program=…#basvuru gibi bir adresle açıldıysa, görseller yüklenip
     sayfa uzadıktan sonra bölüme yeniden kaydır. */
  function fixHashScroll() {
    var id = location.hash.slice(1);
    if (id !== 'basvuru' && id !== 'hesapla') return;
    window.addEventListener('load', function () {
      setTimeout(function () {
        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ block: 'start' });
      }, 150);
    });
  }

  function start() { initCalc(); initForm(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  fixHashScroll();
})();
