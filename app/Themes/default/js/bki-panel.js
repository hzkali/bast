/* Beden Kütle İndeksi – yandan açılan hesaplama paneli */
(function () {
  if (window.__bkiPanel) return;
  window.__bkiPanel = true;

  var script = document.currentScript;
  var root = script ? script.src.replace(/app\/Themes\/default\/js\/bki-panel\.js.*$/, '') : '';

  var CATS = [
    { max: 18.5, name: 'Zayıf', color: '#4aa3df', text: 'Kilonuz boyunuza göre düşük. Yeterli ve dengeli beslenmeyle sağlıklı kilo almanız mümkün.' },
    { max: 25, name: 'Normal', color: '#2fb380', text: 'Tebrikler! Kilonuz sağlıklı aralıkta. Dengeli beslenmeyle bu durumu korumak en önemli hedefiniz.' },
    { max: 30, name: 'Fazla kilolu', color: '#f2a33a', text: 'Kilonuz sağlıklı aralığın biraz üzerinde. Küçük ve sürdürülebilir değişikliklerle hedefe ulaşabilirsiniz.' },
    { max: 35, name: 'Obez (1. derece)', color: '#ef6a3e', text: 'Kilonuz sağlık riskleri açısından takip edilmeli. Size özel bir beslenme planı büyük fark yaratır.' },
    { max: 40, name: 'Obez (2. derece)', color: '#e5484d', text: 'Profesyonel destekle, adım adım ve güvenli bir şekilde kilo vermeniz önerilir.' },
    { max: 999, name: 'Obez (3. derece)', color: '#c62a4f', text: 'Doktor ve diyetisyen takibinde ilerlemeniz sağlığınız için çok önemlidir.' }
  ];
  var MIN = 15, MAX = 40; // gösterge aralığı

  var css = [
    '.bkp-tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:1040;display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px 10px;border:0;border-radius:16px 0 0 16px;background:#fff;color:#c2185b;box-shadow:0 8px 30px rgba(0,0,0,.16);cursor:pointer;font-family:Poppins,sans-serif;transition:padding .25s,box-shadow .25s}',
    '.bkp-tab:hover{padding-right:16px;box-shadow:0 10px 34px rgba(240,72,154,.35)}',
    '.bkp-tab:focus{outline:3px solid rgba(240,72,154,.35);outline-offset:2px}',
    '.bkp-tab-ico{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#d12a72,#ad1457);color:#fff}',
    '.bkp-tab-txt{writing-mode:vertical-rl;transform:rotate(180deg);font-weight:800;font-size:13px;letter-spacing:2px}',
    '.bkp-backdrop{position:fixed;inset:0;z-index:1045;background:rgba(20,10,16,.45);opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s;backdrop-filter:blur(2px)}',
    '.bkp-panel{position:fixed;top:0;right:0;z-index:1050;width:420px;max-width:92vw;height:100%;background:#fff;box-shadow:-20px 0 50px rgba(0,0,0,.18);transform:translateX(105%);transition:transform .38s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column;font-family:Poppins,sans-serif;color:#2a2a2a}',
    '.bkp-open .bkp-panel{transform:none}',
    '.bkp-open .bkp-backdrop{opacity:1;visibility:visible}',
    '.bkp-open .bkp-tab{opacity:0;pointer-events:none}',
    '.bkp-head{padding:26px 26px 20px;background:linear-gradient(140deg,#d12a72 0%,#c2185b 50%,#ad1457 100%);color:#fff;position:relative}',
    '.bkp-head small{display:block;font-size:11px;letter-spacing:2px;font-weight:700;opacity:.9}',
    '.bkp-head h3{color:#fff;margin:4px 0 2px;font-size:22px;font-weight:800;line-height:1.2}',
    '.bkp-head p{margin:0;font-size:13px;opacity:.92;line-height:1.5}',
    '.bkp-x{position:absolute;top:18px;right:18px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.22);color:#fff;font-size:22px;line-height:1;cursor:pointer;transition:background .2s}',
    '.bkp-x:hover{background:rgba(255,255,255,.35)}',
    '.bkp-body{flex:1;overflow-y:auto;padding:22px 26px 26px}',
    '.bkp-gauge{position:relative;width:100%;max-width:260px;margin:0 auto}',
    '.bkp-gauge svg{display:block;width:100%;height:auto}',
    '.bkp-needle{transform-origin:150px 150px;transition:transform .45s cubic-bezier(.3,1.4,.5,1)}',
    '.bkp-read{text-align:center;margin-top:10px;position:relative}',
    '.bkp-val{font-size:44px;font-weight:800;line-height:1}',
    '.bkp-cat{display:inline-block;margin-top:8px;padding:5px 14px;border-radius:30px;color:#fff;font-size:12.5px;font-weight:700}',
    '.bkp-desc{text-align:center;font-size:13px;color:#666;margin:12px 4px 18px;line-height:1.55;min-height:40px}',
    '.bkp-ctrl{background:#fafafa;border:1px solid #f0f0f0;border-radius:16px;padding:14px 16px;margin-bottom:12px}',
    '.bkp-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}',
    '.bkp-row label{margin:0;font-size:12px;font-weight:700;letter-spacing:1px;color:#555}',
    '.bkp-num{display:flex;align-items:center;gap:6px}',
    '.bkp-num button{width:30px;height:30px;border:0;border-radius:9px;background:#fff;color:#c2185b;font-size:18px;font-weight:700;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.08)}',
    '.bkp-num button:hover{background:#ffe9f3}',
    '.bkp-num output{min-width:78px;text-align:center;font-size:18px;font-weight:800;color:#222}',
    '.bkp-num output span{font-size:12px;font-weight:600;color:#999;margin-left:2px}',
    '.bkp-range{-webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:6px;background:#eee;outline:0;margin:4px 0 0}',
    '.bkp-range::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;border:5px solid #c2185b;cursor:pointer;box-shadow:0 2px 8px rgba(240,72,154,.4)}',
    '.bkp-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:5px solid #c2185b;cursor:pointer}',
    '.bkp-info{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0}',
    '.bkp-card{border-radius:14px;padding:12px 14px;background:#fff6fa;border:1px solid #ffe0ee}',
    '.bkp-card small{display:block;font-size:11px;color:#888;font-weight:600;margin-bottom:3px}',
    '.bkp-card strong{font-size:15px;color:#222}',
    '.bkp-cta{display:block;text-align:center;padding:14px;border-radius:30px;background:linear-gradient(140deg,#d12a72,#ad1457);color:#fff!important;font-weight:700;text-decoration:none!important;box-shadow:0 8px 20px rgba(240,72,154,.3);transition:transform .2s}',
    '.bkp-cta:hover{transform:translateY(-2px)}',
    '.bkp-note{font-size:11px;color:#aaa;line-height:1.5;margin:14px 0 0;text-align:center}',
    '@media (max-width:767px){.bkp-tab{padding:12px 7px;gap:8px}.bkp-tab-ico{width:32px;height:32px}.bkp-tab-txt{font-size:11px}.bkp-head{padding:22px 20px 18px}.bkp-body{padding:18px 20px 22px}}',
    '@media (prefers-reduced-motion:reduce){.bkp-panel,.bkp-needle,.bkp-backdrop{transition:none}}'
  ].join('\n');

  // yarım daire gösterge yayları
  function polar(v, r) {
    var a = Math.PI * (1 - (Math.min(MAX, Math.max(MIN, v)) - MIN) / (MAX - MIN));
    return [150 + r * Math.cos(a), 150 - r * Math.sin(a)];
  }
  function arc(from, to, color) {
    var p1 = polar(from, 120), p2 = polar(to, 120);
    return '<path d="M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A120 120 0 0 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + '" stroke="' + color + '" stroke-width="22" fill="none"/>';
  }
  var arcs = '', prev = MIN;
  CATS.forEach(function (c) { var to = Math.min(c.max, MAX); if (to > prev) { arcs += arc(prev, to, c.color); prev = to; } });

  var icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 9.5a6 6 0 0 1 8 0"/><path d="M12 13l1.8-2.8"/></svg>';

  var html =
    '<button type="button" class="bkp-tab" aria-controls="bkpPanel" aria-expanded="false">' +
      '<span class="bkp-tab-ico">' + icon + '</span><span class="bkp-tab-txt">BKİ HESAPLA</span>' +
    '</button>' +
    '<div class="bkp-backdrop"></div>' +
    '<aside class="bkp-panel" id="bkpPanel" role="dialog" aria-modal="true" aria-labelledby="bkpTitle" aria-hidden="true" inert>' +
      '<div class="bkp-head">' +
        '<small>HESAPLAMA ARACI</small>' +
        '<h3 id="bkpTitle">Beden Kütle İndeksi</h3>' +
        '<p>Boyunuzu ve kilonuzu ayarlayın, sonucunuz anında görünsün.</p>' +
        '<button type="button" class="bkp-x" aria-label="Kapat">&times;</button>' +
      '</div>' +
      '<div class="bkp-body">' +
        '<div class="bkp-gauge">' +
          '<svg viewBox="0 0 300 165" role="img" aria-label="BKİ göstergesi">' + arcs +
            '<g class="bkp-needle"><line x1="150" y1="150" x2="150" y2="58" stroke="#2a2a2a" stroke-width="5" stroke-linecap="round"/></g>' +
            '<circle cx="150" cy="150" r="11" fill="#2a2a2a"/><circle cx="150" cy="150" r="4" fill="#fff"/>' +
          '</svg>' +
        '</div>' +
        '<div class="bkp-read" aria-live="polite"><div class="bkp-val">–</div><span class="bkp-cat"></span></div>' +
        '<p class="bkp-desc"></p>' +
        ctrl('boy', 'BOY', 'cm', 120, 220, 1, 165) +
        ctrl('kilo', 'KİLO', 'kg', 30, 200, 0.5, 65) +
        '<div class="bkp-info">' +
          '<div class="bkp-card"><small>Sağlıklı kilo aralığınız</small><strong class="bkp-ideal">–</strong></div>' +
          '<div class="bkp-card"><small>Hedefe uzaklık</small><strong class="bkp-diff">–</strong></div>' +
        '</div>' +
        '<a class="bkp-cta" href="' + root + 'iletisim#basvuru">Kişisel programını almak için başvur</a>' +
        '<p class="bkp-note">BKİ genel bir göstergedir; kas oranı, yaş ve cinsiyet gibi etkenleri yansıtmaz. Hamileler, sporcular ve 18 yaş altı için uygun değildir.</p>' +
      '</div>' +
    '</aside>';

  function ctrl(id, label, unit, min, max, step, val) {
    return '<div class="bkp-ctrl">' +
      '<div class="bkp-row"><label for="bkp-' + id + '">' + label + '</label>' +
        '<div class="bkp-num"><button type="button" data-step="-' + step + '" data-for="' + id + '" aria-label="' + label + ' azalt">−</button>' +
        '<output id="bkp-' + id + '-out">' + val + '<span>' + unit + '</span></output>' +
        '<button type="button" data-step="' + step + '" data-for="' + id + '" aria-label="' + label + ' artır">+</button></div></div>' +
      '<input class="bkp-range" type="range" id="bkp-' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '">' +
    '</div>';
  }

  function fmt(n, d) { return n.toFixed(d).replace('.', ','); }

  function init() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    var wrap = document.createElement('div');
    wrap.className = 'bkp';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    var q = function (s) { return wrap.querySelector(s); };
    var tab = q('.bkp-tab'), panel = q('.bkp-panel'), boy = q('#bkp-boy'), kilo = q('#bkp-kilo');

    function paintRange(el) {
      var p = (el.value - el.min) / (el.max - el.min) * 100;
      el.style.background = 'linear-gradient(90deg,#c2185b ' + p + '%,#eee ' + p + '%)';
    }

    function update() {
      var h = parseFloat(boy.value), w = parseFloat(kilo.value), m = h / 100;
      var v = w / (m * m), c = CATS[CATS.length - 1];
      for (var i = 0; i < CATS.length; i++) if (v < CATS[i].max) { c = CATS[i]; break; }
      q('#bkp-boy-out').innerHTML = fmt(h, 0) + '<span>cm</span>';
      q('#bkp-kilo-out').innerHTML = fmt(w, w % 1 ? 1 : 0) + '<span>kg</span>';
      var val = q('.bkp-val'); val.textContent = fmt(v, 1); val.style.color = c.color;
      var cat = q('.bkp-cat'); cat.textContent = c.name; cat.style.background = c.color;
      q('.bkp-desc').textContent = c.text;
      var ang = (Math.min(MAX, Math.max(MIN, v)) - MIN) / (MAX - MIN) * 180 - 90;
      q('.bkp-needle').style.transform = 'rotate(' + ang + 'deg)';
      var lo = 18.5 * m * m, hi = 24.9 * m * m;
      q('.bkp-ideal').textContent = fmt(lo, 1) + ' – ' + fmt(hi, 1) + ' kg';
      var d = q('.bkp-diff');
      if (w > hi) { d.textContent = fmt(w - hi, 1) + ' kg fazla'; d.style.color = '#e5484d'; }
      else if (w < lo) { d.textContent = fmt(lo - w, 1) + ' kg eksik'; d.style.color = '#4aa3df'; }
      else { d.textContent = 'Hedeftesiniz'; d.style.color = '#2fb380'; }
      paintRange(boy); paintRange(kilo);
    }

    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      document.documentElement.classList.add('bkp-open');
      wrap.classList.add('bkp-open');
      panel.setAttribute('aria-hidden', 'false');
      panel.removeAttribute('inert');
      tab.setAttribute('aria-expanded', 'true');
      setTimeout(function () { boy.focus(); }, 350);
    }
    function close() {
      wrap.classList.remove('bkp-open');
      document.documentElement.classList.remove('bkp-open');
      panel.setAttribute('aria-hidden', 'true');
      panel.setAttribute('inert', '');
      tab.setAttribute('aria-expanded', 'false');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    tab.addEventListener('click', open);
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-bki-open]') : null;
      if (t) { e.preventDefault(); open(); }
    });
    q('.bkp-x').addEventListener('click', close);
    q('.bkp-backdrop').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('bkp-open')) close(); });
    boy.addEventListener('input', update);
    kilo.addEventListener('input', update);
    wrap.querySelectorAll('.bkp-num button').forEach(function (b) {
      b.addEventListener('click', function () {
        var el = q('#bkp-' + b.getAttribute('data-for'));
        var nv = Math.min(parseFloat(el.max), Math.max(parseFloat(el.min), parseFloat(el.value) + parseFloat(b.getAttribute('data-step'))));
        el.value = nv; update();
      });
    });
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
