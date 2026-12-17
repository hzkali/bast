/* Ortak besin hesaplama yardımcıları (tarifler, kalori cetveli, araçlar).
   Hem tarayıcıda (window.MBBesin) hem de sayfa üretici betikte (Node) kullanılır. */
(function (root, factory) {
  var lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.MBBesin = lib;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var BIRIM_AD = {
    g: 'g', ml: 'ml', adet: 'adet', yemekKasigi: 'yemek kaşığı', tatliKasigi: 'tatlı kaşığı',
    suBardagi: 'su bardağı', porsiyon: 'porsiyon'
  };
  var RENK = { protein: '#c2185b', karbonhidrat: '#b26a00', yag: '#1f7a55' };

  /* Türkçe karakterleri esnek eşleştirmek için sadeleştirme: ı/i, ş/s, ğ/g, ç/c, ö/o, ü/u */
  function sadeleştir(s) {
    return String(s || '')
      .replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase()
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c')
      .replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/[âàá]/g, 'a').replace(/[îí]/g, 'i').replace(/[ûú]/g, 'u')
      .replace(/\s+/g, ' ').trim();
  }

  /* Bir miktarın gram karşılığı (birim yoksa null) */
  function gram(besin, miktar, birim) {
    if (miktar == null || !besin) return null;
    if (birim === 'g' || birim === 'ml') return miktar;
    var g = besin.birimler && besin.birimler[birim];
    return g ? miktar * g : null;
  }

  /* Verilen gram için besin değerleri */
  function degerler(besin, g) {
    var k = (g || 0) / 100;
    return {
      kalori: besin.kalori * k, protein: besin.protein * k, karbonhidrat: besin.karbonhidrat * k,
      yag: besin.yag * k, lif: besin.lif * k
    };
  }

  function topla(liste) {
    var t = { kalori: 0, protein: 0, karbonhidrat: 0, yag: 0, lif: 0 };
    liste.forEach(function (d) { for (var k in t) t[k] += d[k] || 0; });
    return t;
  }

  /* Tarif malzemelerinden toplam değer. besinById: {id: besin} */
  function tarifDegeri(malzemeler, besinById, carpan) {
    carpan = carpan || 1;
    return topla(malzemeler.map(function (m) {
      var b = m.besinId != null ? besinById[m.besinId] : null;
      var g = b ? gram(b, m.miktar * carpan, m.birim) : null;
      return g ? degerler(b, g) : {};
    }));
  }

  /* Sayı biçimlendirme (Türkçe) */
  function sayi(n, ondalik) {
    ondalik = ondalik || 0;
    return Number(n || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: ondalik });
  }

  /* Malzeme miktarını okunur yaz: 0,5 -> ½ ; 1,5 -> 1½ */
  function miktarYaz(n) {
    if (n == null) return '';
    var tam = Math.floor(n + 1e-9), kesir = n - tam;
    var K = [[0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.66, '⅔'], [0.75, '¾']];
    for (var i = 0; i < K.length; i++) {
      if (Math.abs(kesir - K[i][0]) < 0.02) return (tam ? tam : '') + K[i][1];
    }
    return sayi(n, n >= 10 ? 0 : 1);
  }

  /* Makrolardan kalori yüzdeleri */
  function yuzdeler(p, c, f) {
    var pk = p * 4, ck = c * 4, fk = f * 9, t = pk + ck + fk || 1;
    return { protein: pk / t * 100, karbonhidrat: ck / t * 100, yag: fk / t * 100 };
  }

  /* Kütüphanesiz SVG donut grafik. merkez: ortadaki büyük yazı, altMetin: küçük yazı */
  function donut(p, c, f, merkez, altMetin) {
    var y = yuzdeler(p, c, f), r = 42, C = 2 * Math.PI * r, ofs = 0;
    var parca = [['protein', y.protein], ['karbonhidrat', y.karbonhidrat], ['yag', y.yag]];
    var halkalar = parca.map(function (x) {
      var uz = C * x[1] / 100;
      var s = '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + RENK[x[0]] + '" stroke-width="16" ' +
        'stroke-dasharray="' + uz.toFixed(2) + ' ' + (C - uz).toFixed(2) + '" stroke-dashoffset="' + (-ofs).toFixed(2) + '"/>';
      ofs += uz;
      return s;
    }).join('');
    var etiket = 'Makro dağılımı: protein %' + Math.round(y.protein) + ', karbonhidrat %' + Math.round(y.karbonhidrat) + ', yağ %' + Math.round(y.yag);
    return '<svg class="mb-donut" viewBox="0 0 120 120" role="img" aria-label="' + etiket + '">' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#f1e6ec" stroke-width="16"/>' +
      '<g transform="rotate(-90 60 60)">' + halkalar + '</g>' +
      (merkez != null ? '<text x="60" y="58" text-anchor="middle" class="mb-donut-big">' + merkez + '</text>' : '') +
      (altMetin ? '<text x="60" y="76" text-anchor="middle" class="mb-donut-small">' + altMetin + '</text>' : '') +
      '</svg>';
  }

  function lejant(p, c, f) {
    var y = yuzdeler(p, c, f);
    var sat = function (ad, g, yz, renk) {
      return '<li><b style="background:' + renk + '"></b><span>' + ad + '</span><strong>' + sayi(g, 1) + ' g</strong><em>%' + Math.round(yz) + '</em></li>';
    };
    return '<ul class="mb-lejant">' + sat('Protein', p, y.protein, RENK.protein) + sat('Karbonhidrat', c, y.karbonhidrat, RENK.karbonhidrat) +
      sat('Yağ', f, y.yag, RENK.yag) + '</ul>';
  }

  return {
    BIRIM_AD: BIRIM_AD, RENK: RENK, sadeleştir: sadeleştir, sadelestir: sadeleştir, gram: gram, degerler: degerler,
    topla: topla, tarifDegeri: tarifDegeri, sayi: sayi, miktarYaz: miktarYaz, yuzdeler: yuzdeler, donut: donut, lejant: lejant
  };
});
