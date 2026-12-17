/* Münteha Bastem sitesi – sayfa üretici.
 *
 * Çalıştırma (proje kökünden):  node scripts/olustur.mjs
 * Vercel her yayında bunu otomatik çalıştırır (vercel.json → buildCommand).
 *
 * Yaptıkları:
 *  1) data/tarifler.json  → tarifler.html ve tarifler/<slug>.html
 *  2) data/besinler.json  → kalori-cetveli.html ve kalori-cetveli/<slug>.html
 *  3) kvkk.html, cerez-politikasi.html, gizlilik.html
 *  4) Ana sayfadaki "Son Tarifler" bloğu
 *  5) TÜM sayfalarda menü, footer, çerez onay sistemi, site.css/site.js, tembel görsel yükleme
 *  6) sitemap.xml'e yeni sayfaların adresleri
 *
 * Tekrar tekrar çalıştırılabilir; her seferinde aynı sonucu üretir.
 * Not: tools/seo.py sitemap.xml'i baştan yazar; onu çalıştırdıysanız ardından bu betiği de çalıştırın.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, statSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const B = require(path.join(ROOT, 'app/Themes/default/js/besin.js'));

const SITE = 'https://muntehabastem.com.tr';
const BRAND = 'Münteha Bastem';
const BRAND_TITLE = 'Diyetisyen Münteha Bastem';
const V = '20261217d'; // CSS/JS önbellek sürümü
const YASAL_TARIH = '17 Aralık 2026';
const YASAL_TARIH_ISO = '2026-12-17';
const VERI_SORUMLUSU_EPOSTA = 'dytmuntehabastem@gmail.com';
const IG = 'https://www.instagram.com/dyt.muntehabastem/';
const SITE_EPOSTA = 'info@muntehabastem.com.tr';
const VARSAYILAN_GORSEL = 'app/Images/munteha-slider-2.jpg';
const UYARI_GENEL = 'Değerler yaklaşıktır, genel bilgi amaçlıdır. Kişisel beslenme planı için diyetisyeninize danışın.';

/* ------------------------------------------------------------------ yardımcılar */
// Satır sonları her zaman LF'ye çevrilir (yaz() dosya CRLF ise geri çevirir); başıboş \r birikmez.
const oku = rel => readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r+\n/g, '\n');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const trKucuk = s => String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('tr-TR');
const ilkKucuk = s => s ? trKucuk(s[0]) + s.slice(1) : s;
const trBuyuk = s => String(s).toLocaleUpperCase('tr-TR');
const sayi = (n, d = 0) => B.sayi(n, d);
const yuvarla = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const TR_MAP = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'Ç': 'c', 'Ğ': 'g', 'İ': 'i', 'Ö': 'o', 'Ş': 's', 'Ü': 'u' };
const slugify = s => String(s).replace(/[çğıöşüÇĞİÖŞÜ]/g, c => TR_MAP[c]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

let yazilan = 0, degismeyen = 0;
function yaz(rel, icerik) {
  const tam = path.join(ROOT, rel);
  mkdirSync(path.dirname(tam), { recursive: true });
  let eski = null;
  if (existsSync(tam)) eski = readFileSync(tam, 'utf8');
  let metin = icerik.replace(/\r+\n/g, '\n');
  if (eski !== null && eski.includes('\r\n')) metin = metin.replace(/\n/g, '\r\n');
  if (eski === metin) { degismeyen++; return; }
  writeFileSync(tam, metin, 'utf8');
  yazilan++;
}

function htmlDosyalari(dir = '') {
  const out = [];
  for (const ad of readdirSync(path.join(ROOT, dir))) {
    const rel = dir ? `${dir}/${ad}` : ad;
    if (['app', 'tools', 'scripts', 'data', 'node_modules', '.git', '.vercel', 'resim'].includes(rel)) continue;
    const st = statSync(path.join(ROOT, rel));
    if (st.isDirectory()) out.push(...htmlDosyalari(rel));
    else if (ad.endsWith('.html')) out.push(rel);
  }
  return out;
}

/* ------------------------------------------------------------------ veri */
const besinDoc = JSON.parse(oku('data/besinler.json'));
const tarifDoc = JSON.parse(oku('data/tarifler.json'));
const BESINLER = besinDoc.besinler;
const BESIN_ID = Object.fromEntries(BESINLER.map(b => [b.id, b]));
const TARIFLER = tarifDoc.tarifler;

// veri doğrulama: hatalı kayıt varsa anlaşılır bir mesajla dur
(function dogrula() {
  const hatalar = [];
  const slugs = new Set();
  for (const b of BESINLER) {
    if (!b.slug || slugs.has(b.slug)) hatalar.push(`Besin slug eksik ya da tekrar ediyor: ${b.ad} (${b.slug})`);
    slugs.add(b.slug);
    for (const k of ['kalori', 'protein', 'karbonhidrat', 'yag', 'lif']) if (typeof b[k] !== 'number') hatalar.push(`Besin "${b.ad}": ${k} sayı olmalı`);
    if (!besinDoc.kategoriler.includes(b.kategori)) hatalar.push(`Besin "${b.ad}": bilinmeyen kategori "${b.kategori}"`);
  }
  const ts = new Set();
  for (const t of TARIFLER) {
    if (!t.slug || ts.has(t.slug)) hatalar.push(`Tarif slug eksik ya da tekrar ediyor: ${t.baslik}`);
    ts.add(t.slug);
    if (!tarifDoc.kategoriler.includes(t.kategori)) hatalar.push(`Tarif "${t.baslik}": bilinmeyen kategori "${t.kategori}"`);
    for (const e of t.etiketler || []) if (!tarifDoc.etiketler.includes(e)) hatalar.push(`Tarif "${t.baslik}": bilinmeyen etiket "${e}"`);
    for (const m of t.malzemeler) {
      if (m.besinId == null) { if (!m.ad) hatalar.push(`Tarif "${t.baslik}": besinId'siz malzemede "ad" olmalı`); continue; }
      const b = BESIN_ID[m.besinId];
      if (!b) hatalar.push(`Tarif "${t.baslik}": ${m.besinId} numaralı besin yok`);
      else if (B.gram(b, m.miktar, m.birim) == null) hatalar.push(`Tarif "${t.baslik}": "${b.ad}" için "${m.birim}" birimi tanımlı değil`);
    }
  }
  if (hatalar.length) { console.error('VERİ HATASI:\n - ' + hatalar.join('\n - ')); process.exit(1); }
})();

const tarifDeger = t => B.tarifDegeri(t.malzemeler, BESIN_ID);
const porsiyonDeger = t => { const d = tarifDeger(t); const o = {}; for (const k in d) o[k] = d[k] / t.porsiyon; return o; };

/* ------------------------------------------------------------------ menü & footer */
const MENU = [
  ['ana', 'ANA SAYFA', p => p.home],
  ['hakkimda', 'HAKKIMDA', p => p.d + 'hakkimda'],
  ['programlar', 'PROGRAMLAR', p => p.d + 'beslenme-programlari'],
  ['tarifler', 'TARİFLER', p => p.d + 'tarifler'],
  ['kalori', 'KALORİ CETVELİ', p => p.d + 'kalori-cetveli'],
  ['araclar', 'ARAÇLAR', p => p.home + '#araclar'],
  ['blog', 'BLOG', p => p.d + 'blog'],
  ['basvuru', 'BAŞVURU', p => p.d + 'iletisim#basvuru'],
  ['iletisim', 'İLETİŞİM', p => p.d + 'iletisim'],
];

function aktifMenu(rel) {
  if (rel === 'index.html') return 'ana';
  if (rel === 'hakkimda.html') return 'hakkimda';
  if (rel.startsWith('beslenme-programlari')) return 'programlar';
  if (rel.startsWith('tarifler')) return 'tarifler';
  if (rel.startsWith('kalori-cetveli')) return 'kalori';
  if (rel.startsWith('blog')) return 'blog';
  if (rel === 'iletisim.html') return 'iletisim';
  return '';
}

function onek(rel) {
  const derin = rel.includes('/');
  return { home: derin ? '../' : './', d: derin ? '../' : '' };
}

function menuHtml(rel) {
  const p = onek(rel), aktif = aktifMenu(rel);
  const ind = '\n                                                            ';
  return MENU.map(([k, ad, href]) =>
    `${ind}<li class="dropdown${k === 'basvuru' ? ' mbx-nav-cta' : ''}"> <a class="dropdown-item${k === aktif ? ' active' : ''}" href="${href(p)}"${k === aktif ? ' aria-current="page"' : ''}>${ad}</a> </li>`
  ).join('') + '\n                                                        ';
}

function footerHtml(rel) {
  const p = onek(rel), d = p.d, home = p.home;
  const li = (href, txt) => `                        <li><a href="${href}">${txt}</a></li>`;
  const pd = d + 'beslenme-programlari-detay/';
  const menu = [li(home, 'Ana Sayfa'), li(d + 'hakkimda', 'Hakkımda'), li(d + 'beslenme-programlari', 'Programlar'), li(d + 'tarifler', 'Tarifler'),
    li(d + 'kalori-cetveli', 'Kalori Cetveli'), li(home + '#araclar', 'Sağlıklı Yaşam Araçları'), li(d + 'blog', 'Blog'), li(d + 'iletisim', 'İletişim')].join('\n');
  const progs = [li(pd + 'kilo-vermek-isteyenler', 'VIP Kilo Verme'), li(pd + 'mix-karma-danismanlik', 'Mix (Karma) Danışmanlık'),
    li(pd + 'sporcu-beslenmesi', 'Sporcu Beslenmesi'), li(pd + 'beslenme-programi-3-864', 'Gebelikte Beslenme'),
    li(pd + 'hastaliklarda-beslenme', 'Hastalıklarda Beslenme'), li(pd + 'detoks-programi', 'Detoks Programı')].join('\n');
  return `<footer id="footer" class="mbx-footer border-0 mt-0">
        <div class="container">
            <div class="row mbx-footer-top">
                <div class="col-12 col-lg-4 mbx-footer-col">
                    <a href="${home}" class="mbx-footer-brand" aria-label="Münteha Bastem - Ana Sayfa">
                        <span class="mbx-footer-mark" aria-hidden="true">MB</span>
                        <span class="mbx-footer-name"><strong>MÜNTEHA BASTEM</strong><small>UZMAN DİYETİSYEN</small></span>
                    </a>
                    <p class="mbx-footer-about">Kişiye özel, bilimsel ve sürdürülebilir beslenme programlarıyla sağlıklı yaşam yolculuğunuzda yanınızdayız.</p>
                    <a href="${IG}" target="_blank" rel="noopener" class="mbx-footer-social" aria-label="Instagram (yeni sekmede açılır)"><i class="fab fa-instagram" aria-hidden="true"></i></a>
                </div>
                <div class="col-6 col-lg-2 mbx-footer-col">
                    <h2 class="mbx-footer-title">Menü</h2>
                    <ul class="mbx-footer-links">
${menu}
                    </ul>
                </div>
                <div class="col-6 col-lg-3 mbx-footer-col">
                    <h2 class="mbx-footer-title">Programlar</h2>
                    <ul class="mbx-footer-links">
${progs}
                    </ul>
                </div>
                <div class="col-12 col-lg-3 mbx-footer-col">
                    <h2 class="mbx-footer-title">İletişim</h2>
                    <ul class="mbx-footer-contact">
                        <li><i class="far fa-envelope" aria-hidden="true"></i><a href="mailto:${SITE_EPOSTA}">${SITE_EPOSTA}</a></li>
                        <li><i class="fab fa-instagram" aria-hidden="true"></i><a href="${IG}" target="_blank" rel="noopener">@dyt.muntehabastem</a></li>
                        <li><i class="fas fa-laptop-medical" aria-hidden="true"></i><span>Online ve yüz yüze danışmanlık</span></li>
                    </ul>
                    <a href="${d}iletisim#basvuru" class="mbx-footer-btn"><i class="fas fa-paper-plane" aria-hidden="true"></i> Online Başvuru</a>
                </div>
            </div>
        </div>
        <div class="mbx-footer-bottom">
            <div class="container">
                <p>© <span class="mbx-yil">2026</span><script>document.currentScript.previousElementSibling.textContent=new Date().getFullYear()</script> <a href="${home}">MuntehaBastem.com.tr</a> · Tüm hakları saklıdır.</p>
                <ul class="mbx-footer-legal">
                    <li><a href="${d}kvkk">KVKK Aydınlatma Metni</a></li>
                    <li><a href="${d}cerez-politikasi">Çerez Politikası</a></li>
                    <li><a href="${d}gizlilik">Gizlilik Politikası</a></li>
                    <li><button type="button" class="mbx-cerez-ac" data-cerez-tercih>Çerez Tercihleri</button></li>
                </ul>
                <p>Web Design: <a href="https://harpglobal.com.tr" target="_blank" rel="noopener">harpglobal.com.tr</a></p>
            </div>
        </div>
    </footer>`;
}

/* ------------------------------------------------------------------ SEO başlığı */
function seoBlok({ baslik, aciklama, url, gorsel = VARSAYILAN_GORSEL, ogType = 'website', ld = [], kw = [] }) {
  const g = gorsel.startsWith('http') ? gorsel : `${SITE}/${gorsel}`;
  const kws = [...new Set([...kw, 'Münteha Bastem', 'diyetisyen Münteha Bastem', 'uzman diyetisyen', 'diyetisyen'])].join(', ');
  const satir = [
    '<!-- SEO -->',
    `    <title>${esc(baslik)}</title>`,
    `    <meta name="description" content="${esc(aciklama)}">`,
    `    <meta name="keywords" content="${esc(kws)}">`,
    `    <meta name="author" content="${BRAND}">`,
    `    <meta name="publisher" content="${BRAND_TITLE}">`,
    '    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">',
    '    <meta name="language" content="Turkish">',
    '    <meta name="geo.region" content="TR">',
    `    <link rel="canonical" href="${url}">`,
    `    <link rel="alternate" hreflang="tr" href="${url}">`,
    '    <meta property="og:locale" content="tr_TR">',
    `    <meta property="og:type" content="${ogType}">`,
    `    <meta property="og:site_name" content="${BRAND_TITLE}">`,
    `    <meta property="og:title" content="${esc(baslik)}">`,
    `    <meta property="og:description" content="${esc(aciklama)}">`,
    `    <meta property="og:url" content="${url}">`,
    `    <meta property="og:image" content="${g}">`,
    `    <meta property="og:image:alt" content="${esc(baslik)}">`,
    '    <meta name="twitter:card" content="summary_large_image">',
    `    <meta name="twitter:title" content="${esc(baslik)}">`,
    `    <meta name="twitter:description" content="${esc(aciklama)}">`,
    `    <meta name="twitter:image" content="${g}">`,
  ];
  if (ld.length) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }, null, 1).replace(/<\//g, '<\\/');
    satir.push(`    <script type="application/ld+json">\n${json}\n    </script>`);
  }
  satir.push('    <!-- /SEO -->');
  return satir.join('\n');
}

const kirinti = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u }))
});
const ANA = ['Ana Sayfa', SITE + '/'];

/* ------------------------------------------------------------------ sayfa şablonu */
const SABLON = { 0: oku('hakkimda.html'), 1: oku('blog-detay/zerdecal-367.html') };

function sayfaUret(rel, { seo, govde, css = [], js = [] }) {
  const derin = rel.includes('/') ? 1 : 0;
  const p = derin ? '../' : '';
  let s = SABLON[derin];
  s = s.replace(/<!-- SEO -->[\s\S]*?<!-- \/SEO -->/, () => seoBlok(seo));
  // ana içerik: <div role="main" class="main"> … <footer öncesi
  const basM = /<div role="main" class="main"[^>]*>/.exec(s);
  const bas = basM ? basM.index : -1;
  const son = s.indexOf('<footer id="footer"');
  if (bas < 0 || son < 0) throw new Error('Şablonda ana içerik bulunamadı');
  const eski = s.slice(bas, son);
  const fazla = (eski.match(/<\/div>/g) || []).length - (eski.match(/<div[\s>]/g) || []).length;
  const kapanis = '</div>'.repeat(Math.max(0, fazla));
  s = s.slice(0, bas) + `<div role="main" class="main" id="icerik">\n${govde}\n</div>${kapanis}\n\n    ` + s.slice(son);
  // sayfaya özel CSS / JS
  const cssEtiket = css.map(c => `    <link rel="stylesheet" href="${p}app/Themes/default/css/${c}?v=${V}">`).join('\n');
  if (cssEtiket) s = s.replace(/(<link rel="stylesheet" href="[^"]*custom\.css">)/, `$1\n${cssEtiket}`);
  s = s.replace(/\n\s*<link rel="stylesheet" href="[^"]*(?:basvuru-hesapla|icerik)\.css[^"]*">(?=[\s\S]*<\/head>)/g, m => cssEtiket.includes(m.trim()) ? m : '');
  const jsEtiket = js.map(j => `<script src="${p}app/Themes/default/js/${j}?v=${V}"></script>`).join('\n');
  s = s.replace(/\n<script src="[^"]*basvuru-hesapla\.js[^"]*"><\/script>/g, '');
  if (jsEtiket) s = s.replace('</body>', `${jsEtiket}\n</body>`);
  return s;
}

const sayfaBasligi = (baslik, kirintiHtml = '') => `\t<section class="page-header page-header-classic page-header-sm mb-0">
		<div class="container">
			<div class="row">
				<div class="col-md-12 order-2 order-md-1 text-center p-static">
					<h1 data-title-border>${esc(baslik)}</h1>${kirintiHtml}</div>
			</div>
		</div>
	</section>`;

function kirintiNav(p, items) {
  return `\n\t\t\t\t\t<nav class="mb-kirinti" aria-label="Sayfa yolu"><ol>${items.map(([ad, href], i) =>
    i === items.length - 1 ? `<li aria-current="page">${esc(ad)}</li>` : `<li><a href="${href}">${esc(ad)}</a></li>`).join('')}</ol></nav>\n\t\t\t\t`;
}

/* ------------------------------------------------------------------ tarif parçaları */
const KAT_IKON = { 'Kahvaltı': 'coffee', 'Ara öğün': 'apple-alt', 'Ana yemek': 'drumstick-bite', 'Çorba': 'mug-hot', 'Salata': 'leaf', 'Tatlı': 'ice-cream' };

function tarifGorsel(t, p, buyuk = false) {
  if (t.gorsel) {
    return `<img src="${p}${esc(t.gorsel)}" alt="${esc(t.baslik)}" loading="${buyuk ? 'eager' : 'lazy'}" decoding="async" width="800" height="600">`;
  }
  return `<div class="mbt-ph mbt-ph-${slugify(t.kategori)}" role="img" aria-label="${esc(t.baslik)} – ${esc(t.kategori)} tarifi görseli">` +
    `<i class="fas fa-${KAT_IKON[t.kategori] || 'utensils'}" aria-hidden="true"></i><span>${esc(t.kategori)}</span></div>`;
}

function tarifKarti(t, p, hTag = 'h3') {
  const d = porsiyonDeger(t);
  const sure = t.hazirlamaSuresi + t.pisirmeSuresi;
  const ara = B.sadeleştir([t.baslik, t.kisaAciklama, ...t.malzemeler.map(m => m.besinId != null ? BESIN_ID[m.besinId].ad : m.ad)].join(' '));
  return `<article class="mbt-kart" data-id="${t.id}" data-kat="${esc(t.kategori)}" data-etiket="${esc(t.etiketler.join('|'))}" data-kcal="${Math.round(d.kalori)}" data-sure="${sure}" data-ara="${esc(ara)}">
  <a class="mbt-kart-link" href="${p}tarifler/${t.slug}">
    <div class="mbt-kart-gorsel">${tarifGorsel(t, p)}</div>
    <div class="mbt-kart-govde">
      <span class="mbt-kat">${esc(t.kategori)}</span>
      <${hTag} class="mbt-kart-baslik">${esc(t.baslik)}</${hTag}>
      <p class="mbt-meta"><span><i class="fas fa-fire" aria-hidden="true"></i> ${sayi(d.kalori)} kcal <small>/ porsiyon</small></span><span><i class="far fa-clock" aria-hidden="true"></i> ${sure} dk</span></p>
      ${t.etiketler.length ? `<ul class="mbt-rozetler" aria-label="Etiketler">${t.etiketler.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
    </div>
  </a>
</article>`;
}

function malzemeMetni(m, carpan = 1) {
  if (m.besinId == null) return m.ad;
  const b = BESIN_ID[m.besinId];
  const mik = m.miktar * carpan;
  return `${B.miktarYaz(mik)} ${B.BIRIM_AD[m.birim]} ${ilkKucuk(b.ad)}${m.not ? ` (${m.not})` : ''}`;
}

/* ------------------------------------------------------------------ tarifler liste */
function tariflerListe() {
  const rel = 'tarifler.html';
  const url = SITE + '/tarifler';
  const sirali = [...TARIFLER].sort((a, b) => b.id - a.id);
  const chip = (ad, tip, deger, secili) =>
    `<label class="mb-chip"><input type="${tip}" name="${ad}" value="${esc(deger)}"${secili ? ' checked' : ''}><span>${esc(deger || 'Tümü')}</span></label>`;
  const govde = `${sayfaBasligi('TARİFLER', kirintiNav('', [['Ana Sayfa', './'], ['Tarifler']]))}
	<section class="mb-sayfa">
		<div class="container">
			<p class="mb-giris">Diyetisyen onaylı, sade ve dengeli tarifler. Her tarifin kalori ve besin değerleri malzemelerinden otomatik hesaplanır.</p>
			<div class="mbt-arac" role="search">
				<label class="mb-arama"><span class="sr-only">Tariflerde ara</span><i class="fas fa-search" aria-hidden="true"></i>
					<input id="mbt-ara" type="search" placeholder="Tarif ya da malzeme ara" autocomplete="off" enterkeyhint="search"></label>
				<label class="mb-sirala"><span class="sr-only">Sırala</span>
					<select id="mbt-sirala" class="mb-input">
						<option value="yeni">En yeni</option>
						<option value="kalori">En düşük kalori</option>
						<option value="sure">En kısa süre</option>
					</select></label>
				<button type="button" class="mb-btn mb-btn-ikincil mbt-filtre-ac" aria-controls="mbt-filtre" aria-expanded="false"><i class="fas fa-sliders-h" aria-hidden="true"></i> Filtrele <span class="mbt-filtre-sayi" hidden></span></button>
			</div>
			<div class="mbt-duzen">
				<aside id="mbt-filtre" class="mb-panel mbt-filtre" aria-label="Tarif filtreleri">
					<div class="mb-panel-bas"><h2>Filtrele</h2><button type="button" class="mb-panel-kapat" aria-label="Filtreleri kapat"><i class="fas fa-times" aria-hidden="true"></i></button></div>
					<div class="mb-panel-govde">
						<fieldset><legend>Kategori</legend><div class="mb-chips">${chip('kategori', 'radio', '', true)}${tarifDoc.kategoriler.map(k => chip('kategori', 'radio', k)).join('')}</div></fieldset>
						<fieldset><legend>Etiket</legend><div class="mb-chips">${tarifDoc.etiketler.map(e => chip('etiket', 'checkbox', e)).join('')}</div></fieldset>
						<fieldset><legend>Kalori (porsiyon)</legend><div class="mb-chips">
							<label class="mb-chip"><input type="radio" name="kalori" value="" checked><span>Tümü</span></label>
							<label class="mb-chip"><input type="radio" name="kalori" value="0-200"><span>0–200</span></label>
							<label class="mb-chip"><input type="radio" name="kalori" value="200-400"><span>200–400</span></label>
							<label class="mb-chip"><input type="radio" name="kalori" value="400-99999"><span>400+</span></label></div></fieldset>
					</div>
					<div class="mb-panel-alt"><button type="button" class="mb-btn mb-btn-ikincil mbt-temizle">Temizle</button><button type="button" class="mb-btn mbt-uygula">Sonuçları göster</button></div>
				</aside>
				<div class="mbt-sonuclar">
					<p class="mbt-sayac" aria-live="polite"><span id="mbt-sayi">${TARIFLER.length}</span> tarif</p>
					<div class="mbt-grid" id="mbt-grid">
${sirali.map(t => tarifKarti(t, '', 'h2')).join('\n')}
					</div>
					<p class="mbt-bos" hidden>Aramanıza uygun tarif bulunamadı. Filtreleri temizleyip tekrar deneyin.</p>
				</div>
			</div>
			<p class="mb-not"><i class="fas fa-info-circle" aria-hidden="true"></i> ${UYARI_GENEL}</p>
		</div>
	</section>`;
  const ld = [
    { '@type': 'CollectionPage', '@id': url, url, name: 'Sağlıklı Tarifler', inLanguage: 'tr-TR', isPartOf: { '@id': SITE + '/#website' },
      mainEntity: { '@type': 'ItemList', itemListElement: sirali.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/tarifler/${t.slug}`, name: t.baslik })) } },
    kirinti([ANA, ['Tarifler', url]])
  ];
  duzenle(rel, sayfaUret(rel, {
    seo: { baslik: 'Sağlıklı Tarifler | Kalorili ve Besin Değerli Diyet Tarifleri – Münteha Bastem', url, ld,
      aciklama: 'Diyetisyen Münteha Bastem\'den kalori ve besin değerleri hesaplanmış sağlıklı tarifler: kahvaltı, ara öğün, ana yemek, çorba, salata ve tatlı.',
      kw: ['sağlıklı tarifler', 'diyet tarifleri', 'kalorili tarifler', 'fit tarifler', 'glutensiz tarif', 'vegan tarif'] },
    govde, css: ['icerik.css'], js: ['besin.js', 'tarifler.js']
  }));
}

/* ------------------------------------------------------------------ tarif detay */
function benzerTarifler(t) {
  const puan = x => (x.kategori === t.kategori ? 3 : 0) + x.etiketler.filter(e => t.etiketler.includes(e)).length;
  return TARIFLER.filter(x => x.id !== t.id).sort((a, b) => puan(b) - puan(a) || b.id - a.id).slice(0, 3);
}

const isoSure = dk => `PT${dk}M`;

function tarifDetay(t) {
  const rel = `tarifler/${t.slug}.html`;
  const url = `${SITE}/tarifler/${t.slug}`;
  const p = '../';
  const top = tarifDeger(t), por = porsiyonDeger(t);
  const sure = t.hazirlamaSuresi + t.pisirmeSuresi;
  const kullanilan = {};
  t.malzemeler.forEach(m => { if (m.besinId != null) { const b = BESIN_ID[m.besinId]; kullanilan[b.id] = { ad: b.ad, kalori: b.kalori, protein: b.protein, karbonhidrat: b.karbonhidrat, yag: b.yag, lif: b.lif, birimler: b.birimler }; } });
  const veri = { porsiyon: t.porsiyon, malzemeler: t.malzemeler, besinler: kullanilan };
  const satir = (ad, k, birim, ond = 1) => `<tr><th scope="row">${ad}</th><td data-alan="${k}" data-tip="porsiyon">${sayi(por[k], ond)} ${birim}</td><td data-alan="${k}" data-tip="toplam">${sayi(top[k], ond)} ${birim}</td></tr>`;
  const malzemeLi = t.malzemeler.map((m, i) => {
    if (m.besinId == null) return `<li data-i="${i}" class="mbt-serbest">${esc(m.ad)}</li>`;
    const b = BESIN_ID[m.besinId];
    const g = B.gram(b, m.miktar, m.birim);
    const gramNot = (m.birim === 'g' || m.birim === 'ml') ? '' : ` <small class="mbt-gram">(≈ <span>${sayi(g)}</span> g)</small>`;
    return `<li data-i="${i}"><span class="mbt-mik">${B.miktarYaz(m.miktar)}</span> ${B.BIRIM_AD[m.birim]} <a href="${p}kalori-cetveli/${b.slug}">${esc(ilkKucuk(b.ad))}</a>${m.not ? ` <span class="mbt-mnot">(${esc(m.not)})</span>` : ''}${gramNot}</li>`;
  }).join('\n\t\t\t\t\t\t\t');
  const diyet = { 'Vegan': 'https://schema.org/VeganDiet', 'Glutensiz': 'https://schema.org/GlutenFreeDiet', 'Düşük kalori': 'https://schema.org/LowCalorieDiet' };
  const recipe = {
    '@type': 'Recipe', '@id': url + '#tarif', name: t.baslik, description: t.kisaAciklama,
    image: [t.gorsel ? `${SITE}/${t.gorsel}` : `${SITE}/${VARSAYILAN_GORSEL}`],
    author: { '@type': 'Person', '@id': SITE + '/#munteha-bastem', name: BRAND, url: SITE + '/hakkimda' },
    publisher: { '@id': SITE + '/#isletme' }, inLanguage: 'tr-TR',
    prepTime: isoSure(t.hazirlamaSuresi), ...(t.pisirmeSuresi ? { cookTime: isoSure(t.pisirmeSuresi) } : {}), totalTime: isoSure(sure),
    recipeYield: `${t.porsiyon} porsiyon`, recipeCategory: t.kategori, recipeCuisine: 'Türk', keywords: [t.kategori, ...t.etiketler, 'sağlıklı tarif'].join(', '),
    recipeIngredient: t.malzemeler.map(m => malzemeMetni(m)),
    recipeInstructions: t.yapilis.map((x, i) => ({ '@type': 'HowToStep', position: i + 1, text: x })),
    nutrition: { '@type': 'NutritionInformation', servingSize: '1 porsiyon', calories: `${Math.round(por.kalori)} kcal`,
      proteinContent: `${yuvarla(por.protein)} g`, carbohydrateContent: `${yuvarla(por.karbonhidrat)} g`, fatContent: `${yuvarla(por.yag)} g`, fiberContent: `${yuvarla(por.lif)} g` },
  };
  const sd = t.etiketler.map(e => diyet[e]).filter(Boolean);
  if (sd.length) recipe.suitableForDiet = sd;
  const govde = `${sayfaBasligi(trBuyuk(t.baslik), kirintiNav(p, [['Ana Sayfa', p], ['Tarifler', p + 'tarifler'], [t.baslik]]))}
	<article class="mb-sayfa mbt-detay">
		<div class="container">
			<div class="mbt-ust">
				<div class="mbt-ust-metin">
					<span class="mbt-kat">${esc(t.kategori)}</span>
					<p class="mbt-ozet">${esc(t.kisaAciklama)}</p>
					<ul class="mbt-bilgi">
						<li><i class="far fa-clock" aria-hidden="true"></i><span>Hazırlama</span><strong>${t.hazirlamaSuresi} dk</strong></li>
						<li><i class="fas fa-fire-alt" aria-hidden="true"></i><span>Pişirme</span><strong>${t.pisirmeSuresi ? t.pisirmeSuresi + ' dk' : 'Yok'}</strong></li>
						<li><i class="fas fa-hourglass-half" aria-hidden="true"></i><span>Toplam</span><strong>${sure} dk</strong></li>
						<li><i class="fas fa-fire" aria-hidden="true"></i><span>Porsiyon</span><strong>${sayi(por.kalori)} kcal</strong></li>
					</ul>
					${t.etiketler.length ? `<ul class="mbt-rozetler" aria-label="Etiketler">${t.etiketler.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
				</div>
				<div class="mbt-ust-gorsel">${tarifGorsel(t, p, true)}</div>
			</div>
			<div class="mbt-izgara">
				<div class="mbt-sol">
					<section class="mb-kart mbt-malzeme" aria-labelledby="mbt-malzeme-baslik">
						<div class="mbt-malzeme-bas">
							<h2 id="mbt-malzeme-baslik">Malzemeler</h2>
							<div class="mbt-porsiyon" role="group" aria-label="Porsiyon sayısı">
								<button type="button" class="mbt-azalt" aria-label="Porsiyonu azalt"><i class="fas fa-minus" aria-hidden="true"></i></button>
								<output id="mbt-porsiyon" aria-live="polite">${t.porsiyon}</output><span class="mbt-porsiyon-yazi">porsiyon</span>
								<button type="button" class="mbt-artir" aria-label="Porsiyonu artır"><i class="fas fa-plus" aria-hidden="true"></i></button>
							</div>
						</div>
						<ul class="mbt-malzemeler">
							${malzemeLi}
						</ul>
					</section>
					<section class="mb-kart mbt-yapilis" aria-labelledby="mbt-yapilis-baslik">
						<h2 id="mbt-yapilis-baslik">Yapılışı</h2>
						<ol>${t.yapilis.map(x => `\n\t\t\t\t\t\t\t<li>${esc(x)}</li>`).join('')}
						</ol>
					</section>
					<aside class="mbt-not" aria-label="Diyetisyen notu">
						<div class="mbt-not-ikon" aria-hidden="true">MB</div>
						<div><h2>Diyetisyen Notu</h2><p>${esc(t.diyetisyenNotu)}</p></div>
					</aside>
				</div>
				<div class="mbt-sag">
					<section class="mb-kart mbt-deger" aria-labelledby="mbt-deger-baslik">
						<h2 id="mbt-deger-baslik">Besin Değerleri</h2>
						<div class="mbt-donut" id="mbt-donut">${B.donut(por.protein, por.karbonhidrat, por.yag, sayi(por.kalori), 'kcal / porsiyon')}${B.lejant(por.protein, por.karbonhidrat, por.yag)}</div>
						<table class="mb-tablo">
							<caption class="sr-only">${esc(t.baslik)} besin değerleri</caption>
							<thead><tr><th scope="col">Değer</th><th scope="col">Porsiyon başına</th><th scope="col">Toplam (<span class="mbt-top-pors">${t.porsiyon}</span> porsiyon)</th></tr></thead>
							<tbody>
								${satir('Kalori', 'kalori', 'kcal', 0)}
								${satir('Protein', 'protein', 'g')}
								${satir('Karbonhidrat', 'karbonhidrat', 'g')}
								${satir('Yağ', 'yag', 'g')}
								${satir('Lif', 'lif', 'g')}
							</tbody>
						</table>
						<p class="mb-kucuk">Değerler malzemelerden yaklaşık olarak hesaplanmıştır.</p>
					</section>
					<section class="mbt-cta">
						<h2>Bu tarif programına uygun mu?</h2>
						<p>Size özel beslenme programında bu tarifi nasıl kullanabileceğinizi birlikte planlayalım.</p>
						<a class="mb-btn mb-btn-acik" href="${p}iletisim#basvuru">Başvur <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
					</section>
				</div>
			</div>
			<section class="mbt-benzer" aria-labelledby="mbt-benzer-baslik">
				<h2 id="mbt-benzer-baslik">Benzer Tarifler</h2>
				<div class="mbt-grid">
${benzerTarifler(t).map(x => tarifKarti(x, p)).join('\n')}
				</div>
			</section>
			<p class="mb-not"><i class="fas fa-info-circle" aria-hidden="true"></i> ${UYARI_GENEL}</p>
		</div>
		<script type="application/json" id="tarif-veri">${JSON.stringify(veri).replace(/</g, '\\u003c')}</script>
	</article>`;
  duzenle(rel, sayfaUret(rel, {
    seo: { baslik: `${t.baslik} Tarifi (${Math.round(por.kalori)} kcal) | Münteha Bastem`, url, ogType: 'article', gorsel: t.gorsel || VARSAYILAN_GORSEL,
      aciklama: `${t.kisaAciklama} Porsiyonu ${Math.round(por.kalori)} kcal, ${yuvarla(por.protein)} g protein. ${sure} dakikada hazır.`.slice(0, 200),
      kw: [trKucuk(t.baslik), trKucuk(t.baslik) + ' tarifi', t.kategori.toLocaleLowerCase('tr-TR') + ' tarifleri', ...t.etiketler.map(e => trKucuk(e) + ' tarif'), 'sağlıklı tarif'],
      ld: [recipe, kirinti([ANA, ['Tarifler', SITE + '/tarifler'], [t.baslik, url]])] },
    govde, css: ['icerik.css'], js: ['besin.js', 'tarifler.js']
  }));
}

/* ------------------------------------------------------------------ kalori cetveli */
const TR_ALFABE = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
const ilkHarf = ad => trBuyuk(ad[0]);
const besinVeri = b => ({ id: b.id, slug: b.slug, ad: b.ad, kategori: b.kategori, kalori: b.kalori, protein: b.protein, karbonhidrat: b.karbonhidrat, yag: b.yag, lif: b.lif, birimler: b.birimler });

function besinKarti(b, p) {
  return `<article class="mbk-kart" data-id="${b.id}" data-kat="${esc(b.kategori)}" data-harf="${ilkHarf(b.ad)}" data-ara="${esc(B.sadeleştir(b.ad + ' ' + b.kategori))}">
  <div class="mbk-kart-bas"><h2 class="mbk-ad"><a href="${p}kalori-cetveli/${b.slug}">${esc(b.ad)}</a></h2><span class="mbk-kat">${esc(b.kategori)}</span></div>
  <p class="mbk-kcal"><strong>${sayi(b.kalori)}</strong> kcal <small>/ 100 g</small></p>
  <dl class="mbk-makro"><div><dt>Protein</dt><dd>${sayi(b.protein, 1)} g</dd></div><div><dt>Karb.</dt><dd>${sayi(b.karbonhidrat, 1)} g</dd></div><div><dt>Yağ</dt><dd>${sayi(b.yag, 1)} g</dd></div><div><dt>Lif</dt><dd>${sayi(b.lif, 1)} g</dd></div></dl>
  <button type="button" class="mbk-hesapla" aria-expanded="false">Miktar hesapla / öğüne ekle</button>
</article>`;
}

function kaloriListe() {
  const rel = 'kalori-cetveli.html';
  const url = SITE + '/kalori-cetveli';
  const sirali = [...BESINLER].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  const harfler = TR_ALFABE.filter(h => sirali.some(b => ilkHarf(b.ad) === h));
  const govde = `${sayfaBasligi('KALORİ CETVELİ', kirintiNav('', [['Ana Sayfa', './'], ['Kalori Cetveli']]))}
	<section class="mb-sayfa mbk-sayfa">
		<div class="container">
			<p class="mb-giris">${BESINLER.length} yaygın besinin 100 gramdaki kalori, protein, karbonhidrat, yağ ve lif değerleri. Miktar ve ölçü seçerek hesaplayın, öğün listenize ekleyerek toplamı görün.</p>
			<div class="mbk-arama" role="search">
				<label class="mb-arama"><span class="sr-only">Besin ara</span><i class="fas fa-search" aria-hidden="true"></i>
					<input id="mbk-ara" type="search" placeholder="Besin ara (ör. yoğurt, simit, mercimek)" autocomplete="off" enterkeyhint="search"></label>
				<span class="mbk-sayac" aria-live="polite"><span id="mbk-sayi">${BESINLER.length}</span> besin</span>
			</div>
			<div class="mb-chips mb-kaydir mbk-katlar" role="radiogroup" aria-label="Kategori">
				<label class="mb-chip"><input type="radio" name="mbk-kat" value="" checked><span>Tümü</span></label>
				${besinDoc.kategoriler.map(k => `<label class="mb-chip"><input type="radio" name="mbk-kat" value="${esc(k)}"><span>${esc(k)}</span></label>`).join('\n\t\t\t\t')}
			</div>
			<div class="mb-chips mb-kaydir mbk-harfler" role="radiogroup" aria-label="Baş harf">
				<label class="mb-chip mb-chip-harf"><input type="radio" name="mbk-harf" value="" checked><span>Tümü</span></label>
				${harfler.map(h => `<label class="mb-chip mb-chip-harf"><input type="radio" name="mbk-harf" value="${h}"><span>${h}</span></label>`).join('')}
			</div>
			<div class="mbk-duzen">
				<div class="mbk-liste" id="mbk-liste">
${sirali.map(b => besinKarti(b, '')).join('\n')}
				</div>
				<p class="mbk-bos" hidden>Aradığınız besin bulunamadı. Farklı bir yazımla deneyin.</p>
				<aside id="mbk-ogun" class="mb-panel mbk-ogun" aria-labelledby="mbk-ogun-baslik">
					<div class="mb-panel-bas"><h2 id="mbk-ogun-baslik">Öğün Hesapla</h2><button type="button" class="mb-panel-kapat" aria-label="Öğün listesini kapat"><i class="fas fa-times" aria-hidden="true"></i></button></div>
					<div class="mb-panel-govde">
						<p class="mbk-ogun-bos">Listeniz boş. Besin kartlarındaki <strong>Miktar hesapla / öğüne ekle</strong> düğmesiyle besin ekleyin.</p>
						<ul class="mbk-ogun-liste" id="mbk-ogun-liste"></ul>
						<div class="mbk-ogun-toplam" id="mbk-ogun-toplam" hidden></div>
					</div>
					<div class="mb-panel-alt"><button type="button" class="mb-btn mb-btn-ikincil mbk-temizle">Temizle</button></div>
				</aside>
			</div>
			<button type="button" class="mbk-ogun-cubuk" aria-controls="mbk-ogun" aria-expanded="false"><span><i class="fas fa-utensils" aria-hidden="true"></i> Öğünüm: <strong id="mbk-cubuk-sayi">0</strong> besin</span><span><strong id="mbk-cubuk-kcal">0</strong> kcal <i class="fas fa-chevron-up" aria-hidden="true"></i></span></button>
			<p class="mb-not"><i class="fas fa-info-circle" aria-hidden="true"></i> ${UYARI_GENEL}</p>
		</div>
		<script type="application/json" id="besin-veri">${JSON.stringify(sirali.map(besinVeri)).replace(/</g, '\\u003c')}</script>
	</section>`;
  const ld = [
    { '@type': 'CollectionPage', '@id': url, url, name: 'Kalori Cetveli', inLanguage: 'tr-TR', isPartOf: { '@id': SITE + '/#website' },
      description: 'Yaygın besinlerin 100 gramdaki kalori ve makro besin değerleri.' },
    kirinti([ANA, ['Kalori Cetveli', url]])
  ];
  duzenle(rel, sayfaUret(rel, {
    seo: { baslik: 'Kalori Cetveli | Besinlerin Kalori ve Besin Değerleri – Münteha Bastem', url, ld,
      aciklama: `${BESINLER.length} yaygın besinin kalori, protein, karbonhidrat, yağ ve lif değerleri. Ölçüye göre hesaplayın, öğününüzün toplam kalorisini görün.`,
      kw: ['kalori cetveli', 'besinlerin kalorileri', 'kalori tablosu', 'kaç kalori', 'besin değerleri', 'öğün kalori hesaplama'] },
    govde, css: ['icerik.css'], js: ['besin.js', 'kalori.js']
  }));
}

function besinDetay(b) {
  const rel = `kalori-cetveli/${b.slug}.html`;
  const url = `${SITE}/kalori-cetveli/${b.slug}`;
  const p = '../';
  const olculer = Object.entries(b.birimler).filter(([, g]) => g);
  const ayni = BESINLER.filter(x => x.kategori === b.kategori && x.id !== b.id).slice(0, 8);
  const tarifte = TARIFLER.filter(t => t.malzemeler.some(m => m.besinId === b.id));
  const satir = (ad, v, birim, ond = 1) => `<tr><th scope="row">${ad}</th><td>${sayi(v, ond)} ${birim}</td></tr>`;
  const govde = `${sayfaBasligi(trBuyuk(b.ad), kirintiNav(p, [['Ana Sayfa', p], ['Kalori Cetveli', p + 'kalori-cetveli'], [b.ad]]))}
	<article class="mb-sayfa mbk-detay">
		<div class="container">
			<p class="mb-giris"><strong>100 gram ${esc(ilkKucuk(b.ad))}</strong> yaklaşık <strong>${sayi(b.kalori)} kcal</strong> enerji, ${sayi(b.protein, 1)} g protein, ${sayi(b.karbonhidrat, 1)} g karbonhidrat, ${sayi(b.yag, 1)} g yağ ve ${sayi(b.lif, 1)} g lif içerir. Kategori: ${esc(b.kategori)}.</p>
			<div class="mbk-detay-izgara">
				<section class="mb-kart" aria-labelledby="mbk-100">
					<h2 id="mbk-100">100 g için besin değerleri</h2>
					<div class="mbt-donut">${B.donut(b.protein, b.karbonhidrat, b.yag, sayi(b.kalori), 'kcal / 100 g')}${B.lejant(b.protein, b.karbonhidrat, b.yag)}</div>
					<table class="mb-tablo"><caption class="sr-only">${esc(b.ad)} – 100 g besin değerleri</caption><tbody>
						${satir('Kalori', b.kalori, 'kcal', 0)}${satir('Protein', b.protein, 'g')}${satir('Karbonhidrat', b.karbonhidrat, 'g')}${satir('Yağ', b.yag, 'g')}${satir('Lif', b.lif, 'g')}
					</tbody></table>
				</section>
				<section class="mb-kart mbk-tekli" aria-labelledby="mbk-hesap-baslik" data-besin-id="${b.id}">
					<h2 id="mbk-hesap-baslik">Miktara göre hesapla</h2>
					<div class="mbk-hesap-form">
						<label class="mb-alan"><span>Miktar</span><input class="mb-input mbk-miktar" type="text" inputmode="decimal" value="100" autocomplete="off"></label>
						<label class="mb-alan"><span>Ölçü</span><select class="mb-input mbk-birim"><option value="g">gram</option>${olculer.map(([k, g]) => `<option value="${k}">${B.BIRIM_AD[k]} (≈ ${sayi(g, 1)} g)</option>`).join('')}</select></label>
					</div>
					<div class="mbk-sonuc" aria-live="polite"></div>
					<div class="mbk-tekli-alt"><button type="button" class="mb-btn mbk-ekle-tekli"><i class="fas fa-plus" aria-hidden="true"></i> Öğüne ekle</button><a class="mb-link" href="${p}kalori-cetveli#mbk-ogun">Öğün listeme git</a></div>
					<p class="mbk-eklendi" role="status"></p>
					${olculer.length ? `<h3>Ölçü karşılıkları</h3><table class="mb-tablo"><caption class="sr-only">Ölçü karşılıkları</caption><thead><tr><th scope="col">Ölçü</th><th scope="col">Gram</th><th scope="col">Kalori</th></tr></thead><tbody>${olculer.map(([k, g]) => `<tr><th scope="row">1 ${B.BIRIM_AD[k]}</th><td>${sayi(g, 1)} g</td><td>${sayi(b.kalori * g / 100)} kcal</td></tr>`).join('')}</tbody></table>` : ''}
				</section>
			</div>
			${tarifte.length ? `<section class="mbk-ilgili" aria-labelledby="mbk-tarifte"><h2 id="mbk-tarifte">Bu besinle hazırlanan tarifler</h2><ul class="mbk-link-liste">${tarifte.map(t => `<li><a href="${p}tarifler/${t.slug}">${esc(t.baslik)}</a></li>`).join('')}</ul></section>` : ''}
			<section class="mbk-ilgili" aria-labelledby="mbk-benzer"><h2 id="mbk-benzer">${esc(b.kategori)} kategorisindeki diğer besinler</h2>
				<ul class="mbk-link-liste">${ayni.map(x => `<li><a href="${p}kalori-cetveli/${x.slug}">${esc(x.ad)} <small>${sayi(x.kalori)} kcal</small></a></li>`).join('')}</ul></section>
			<p class="mb-not"><i class="fas fa-info-circle" aria-hidden="true"></i> ${UYARI_GENEL}</p>
		</div>
		<script type="application/json" id="besin-veri">${JSON.stringify([besinVeri(b)]).replace(/</g, '\\u003c')}</script>
	</article>`;
  const ld = [
    { '@type': 'WebPage', '@id': url, url, name: `${b.ad} kaç kalori? Besin değerleri`, inLanguage: 'tr-TR', isPartOf: { '@id': SITE + '/#website' },
      about: { '@type': 'Thing', name: b.ad },
      mainEntity: { '@type': 'NutritionInformation', name: `${b.ad} – 100 g besin değerleri`, servingSize: '100 g', calories: `${b.kalori} kcal`,
        proteinContent: `${b.protein} g`, carbohydrateContent: `${b.karbonhidrat} g`, fatContent: `${b.yag} g`, fiberContent: `${b.lif} g` } },
    kirinti([ANA, ['Kalori Cetveli', SITE + '/kalori-cetveli'], [b.ad, url]])
  ];
  duzenle(rel, sayfaUret(rel, {
    seo: { baslik: `${b.ad} Kaç Kalori? Besin Değerleri | Kalori Cetveli`, url, ld,
      aciklama: `100 gram ${ilkKucuk(b.ad)} ${sayi(b.kalori)} kalori, ${sayi(b.protein, 1)} g protein, ${sayi(b.karbonhidrat, 1)} g karbonhidrat ve ${sayi(b.yag, 1)} g yağ içerir. Ölçü karşılıkları ve miktara göre hesaplama.`,
      kw: [`${trKucuk(b.ad)} kaç kalori`, `${trKucuk(b.ad)} kalori`, `${trKucuk(b.ad)} besin değerleri`, 'kalori cetveli'] },
    govde, css: ['icerik.css'], js: ['besin.js', 'kalori.js']
  }));
}

/* ------------------------------------------------------------------ yasal sayfalar */
function yasalSayfa(rel, h1, baslik, aciklama, icerik) {
  const url = `${SITE}/${rel.replace(/\.html$/, '')}`;
  const govde = `${sayfaBasligi(h1, kirintiNav('', [['Ana Sayfa', './'], [baslik]]))}
	<section class="mb-sayfa">
		<div class="container">
			<div class="mb-yasal">
				<p class="mb-yasal-tarih">Son güncelleme: <time datetime="${YASAL_TARIH_ISO}">${YASAL_TARIH}</time></p>
${icerik}
			</div>
		</div>
	</section>`;
  duzenle(rel, sayfaUret(rel, {
    seo: { baslik: `${baslik} | ${BRAND_TITLE}`, aciklama, url,
      ld: [{ '@type': 'WebPage', '@id': url, url, name: baslik, inLanguage: 'tr-TR', dateModified: YASAL_TARIH_ISO, isPartOf: { '@id': SITE + '/#website' } },
        kirinti([ANA, [baslik, url]])] },
    govde, css: ['icerik.css']
  }));
}

function yasalSayfalar() {
  const vs = `<p><strong>Veri sorumlusu:</strong> Münteha Bastem (Uzman Diyetisyen)<br><strong>İletişim:</strong> <a href="mailto:${VERI_SORUMLUSU_EPOSTA}">${VERI_SORUMLUSU_EPOSTA}</a><br><strong>İnternet sitesi:</strong> muntehabastem.com.tr</p>`;
  yasalSayfa('kvkk.html', 'KVKK AYDINLATMA METNİ', 'KVKK Aydınlatma Metni',
    '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında Diyetisyen Münteha Bastem tarafından kişisel ve sağlık verilerinizin işlenmesine ilişkin aydınlatma metni.', `
				<p>Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (“KVKK”) 10. maddesi ve Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca, internet sitemizi ziyaret eden ve başvuru formunu dolduran kişileri bilgilendirmek amacıyla hazırlanmıştır.</p>
				<h2>1. Veri sorumlusu</h2>
				${vs}
				<h2>2. İşlenen kişisel veriler</h2>
				<ul>
					<li><strong>Kimlik ve iletişim:</strong> ad soyad, telefon numarası, e-posta adresi.</li>
					<li><strong>Başvuru bilgileri:</strong> yaş, hedef, program tercihi, görüşme tercihi, uygun gün ve saat aralığı, mesaj alanına yazdıklarınız.</li>
					<li><strong>Sağlık verileri (özel nitelikli kişisel veri):</strong> boy, kilo ve mesaj alanında paylaşabileceğiniz hastalık, ilaç kullanımı, gebelik/emzirme gibi bilgiler.</li>
					<li><strong>İşlem güvenliği ve tercih bilgileri:</strong> çerez tercihiniz ve onay tarihi; açık rızanız olması halinde anonim kullanım istatistikleri.</li>
				</ul>
				<p>Sitedeki BMI, kalori, su ihtiyacı, ideal kilo ve makro hesaplayıcılarına girdiğiniz değerler <strong>yalnızca tarayıcınızda işlenir</strong>, bize veya üçüncü kişilere gönderilmez. Kalori cetvelindeki öğün listeniz yalnızca kendi cihazınızda (tarayıcı depolamasında) tutulur.</p>
				<h2>3. İşleme amaçları</h2>
				<ul>
					<li>Başvurunuzun değerlendirilmesi ve sizinle iletişime geçilmesi,</li>
					<li>Randevu planlanması ve size uygun beslenme danışmanlığı hizmetinin belirlenmesi,</li>
					<li>Taleplerinizin yanıtlanması ve hizmet kalitesinin sağlanması,</li>
					<li>Açık rızanız olması halinde sitenin kullanımının istatistiksel olarak analiz edilmesi,</li>
					<li>Hukuki yükümlülüklerin yerine getirilmesi.</li>
				</ul>
				<h2>4. Hukuki sebepler</h2>
				<p>Kimlik, iletişim ve başvuru bilgileriniz KVKK m.5/2-c (bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması) ve m.5/2-f (ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru menfaati) hukuki sebeplerine dayanılarak işlenir. Sağlık verileriniz KVKK m.6 uyarınca yalnızca <strong>açık rızanıza</strong> dayanılarak işlenir. Analitik çerezler yalnızca açık rızanızla kullanılır.</p>
				<h2>5. Toplama yöntemi</h2>
				<p>Kişisel verileriniz, internet sitemizdeki başvuru formu, e-posta ve sosyal medya üzerinden ilettiğiniz mesajlar aracılığıyla elektronik ortamda, tamamen veya kısmen otomatik yollarla toplanır.</p>
				<h2>6. Saklama süresi</h2>
				<p>Başvurunuza ilişkin veriler, amacın gerektirdiği süre boyunca saklanır. Danışmanlık hizmeti başlamazsa başvuru verileri en geç 1 yıl içinde silinir veya anonim hale getirilir. Danışmanlık hizmeti başlarsa veriler, ilgili mevzuatta öngörülen süreler boyunca saklanır.</p>
				<h2 id="ozel-nitelikli">7. Özel nitelikli kişisel veriler ve açık rıza</h2>
				<p>Boy, kilo ve sağlık durumunuza ilişkin bilgiler KVKK m.6 kapsamında <strong>sağlık verisi</strong> olup özel nitelikli kişisel veridir. Bu veriler; yalnızca başvurunuzun değerlendirilmesi ve size uygun beslenme programının belirlenmesi amacıyla, açık rızanıza dayanılarak ve Kişisel Verileri Koruma Kurulu'nun özel nitelikli kişisel veriler için öngördüğü yeterli önlemler alınarak işlenir.</p>
				<p>Başvuru formunda yer alan <em>“Sağlık verilerimin işlenmesine açık rıza veriyorum”</em> kutusunu işaretlemeniz, bu verilerin yukarıdaki amaçla işlenmesine açık rıza verdiğiniz anlamına gelir. Açık rıza vermemeniz halinde form gönderilemez; ancak bizimle e-posta yoluyla sağlık verisi paylaşmadan iletişime geçebilirsiniz. Açık rızanızı dilediğiniz zaman aşağıdaki iletişim adresine yazarak geri alabilirsiniz; geri alma, o tarihten önceki işlemlerin hukuka uygunluğunu etkilemez.</p>
				<h2>8. Haklarınız</h2>
				<p>KVKK m.11 uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme, yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini isteme, KVKK m.7 çerçevesinde silinmesini veya yok edilmesini isteme, bu işlemlerin aktarıldığı üçüncü kişilere bildirilmesini isteme, münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonucun ortaya çıkmasına itiraz etme ve kanuna aykırı işleme sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme haklarına sahipsiniz.</p>
				<h2>9. Başvuru yöntemi</h2>
				<p>Haklarınıza ilişkin taleplerinizi, Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ'e uygun olarak kimliğinizi doğrulayan bilgilerle birlikte <a href="mailto:${VERI_SORUMLUSU_EPOSTA}">${VERI_SORUMLUSU_EPOSTA}</a> adresine iletebilirsiniz. Talepleriniz en geç 30 gün içinde ücretsiz olarak sonuçlandırılır.</p>
				<p class="mb-kucuk">İlgili metinler: <a href="cerez-politikasi">Çerez Politikası</a> · <a href="gizlilik">Gizlilik Politikası</a></p>`);

  yasalSayfa('cerez-politikasi.html', 'ÇEREZ POLİTİKASI', 'Çerez Politikası',
    'Diyetisyen Münteha Bastem internet sitesinde kullanılan çerezler, tarayıcı depolaması ve çerez tercihlerinizi nasıl yönetebileceğiniz hakkında bilgi.', `
				<p>Bu politika, muntehabastem.com.tr internet sitesinde kullanılan çerezleri ve benzeri teknolojileri (tarayıcı depolaması) açıklar. Kişisel verilerinizin işlenmesine ilişkin ayrıntılar için <a href="kvkk">KVKK Aydınlatma Metni</a>'ni inceleyebilirsiniz.</p>
				<h2>Çerez nedir?</h2>
				<p>Çerezler, bir internet sitesini ziyaret ettiğinizde tarayıcınıza kaydedilen küçük metin dosyalarıdır. Benzer şekilde tarayıcı depolaması (localStorage) da bazı bilgilerin cihazınızda tutulmasını sağlar.</p>
				<h2>Kullandığımız çerez türleri</h2>
				<div class="mb-tablo-kap"><table class="mb-tablo">
					<caption class="sr-only">Sitede kullanılan çerezler ve depolama anahtarları</caption>
					<thead><tr><th scope="col">Ad</th><th scope="col">Tür</th><th scope="col">Amaç</th><th scope="col">Süre</th></tr></thead>
					<tbody>
						<tr><th scope="row"><code>cerez_onayi</code></th><td>Zorunlu (tarayıcı depolaması)</td><td>Çerez tercihlerinizi, onay tarihini ve sürümünü saklar.</td><td>12 ay</td></tr>
						<tr><th scope="row"><code>mbx_ogun</code></th><td>Zorunlu / işlevsel (tarayıcı depolaması)</td><td>Kalori cetvelinde oluşturduğunuz öğün listesini yalnızca cihazınızda tutar.</td><td>Siz silene kadar</td></tr>
						<tr><th scope="row"><code>_ga</code>, <code>_ga_*</code>, <code>_gid</code></th><td>Analitik (Google Analytics)</td><td>Sitenin nasıl kullanıldığını anonim istatistiklerle ölçer. <strong>Yalnızca onay verirseniz</strong> yüklenir.</td><td>24 saat – 2 yıl</td></tr>
						<tr><th scope="row">–</th><td>Pazarlama</td><td>Şu anda pazarlama çerezi kullanılmamaktadır. İleride kullanılırsa yalnızca onayınızla etkinleşir.</td><td>–</td></tr>
					</tbody>
				</table></div>
				<h2>Tercihlerinizi nasıl yönetirsiniz?</h2>
				<p>İlk ziyaretinizde görünen çerez bandından tüm çerezleri kabul edebilir, reddedebilir veya kategorileri tek tek seçebilirsiniz. Tercihinizi istediğiniz zaman sayfanın altındaki <button type="button" class="mb-link-btn" data-cerez-tercih>Çerez Tercihleri</button> bağlantısından değiştirebilirsiniz. Zorunlu çerezler sitenin çalışması için gereklidir ve kapatılamaz.</p>
				<p>Ayrıca tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz. Bu durumda sitenin bazı özellikleri beklendiği gibi çalışmayabilir.</p>
				<h2>İletişim</h2>
				${vs}`);

  yasalSayfa('gizlilik.html', 'GİZLİLİK POLİTİKASI', 'Gizlilik Politikası',
    'Diyetisyen Münteha Bastem internet sitesinde gizliliğinizi nasıl koruduğumuz, hangi verileri neden topladığımız ve haklarınız hakkında bilgi.', `
				<p>Gizliliğiniz bizim için önemlidir. Bu politika, muntehabastem.com.tr internet sitesini kullanırken hangi bilgilerin toplandığını ve nasıl korunduğunu sade bir dille açıklar.</p>
				<h2>Hangi bilgileri topluyoruz?</h2>
				<ul>
					<li><strong>Başvuru formu:</strong> Formu gönderdiğinizde paylaştığınız bilgiler (ad soyad, iletişim bilgileri, boy-kilo ve sağlıkla ilgili notlar) e-posta olarak bize ulaşır.</li>
					<li><strong>Hesaplayıcılar:</strong> BMI, kalori, su ihtiyacı, ideal kilo ve makro hesaplayıcıları tamamen tarayıcınızda çalışır; girdiğiniz değerler kaydedilmez ve gönderilmez.</li>
					<li><strong>Kalori cetveli öğün listesi:</strong> Yalnızca cihazınızda saklanır, “Temizle” düğmesiyle silebilirsiniz.</li>
					<li><strong>Kullanım istatistikleri:</strong> Yalnızca analitik çerezlere onay verirseniz anonim ziyaret istatistikleri toplanır.</li>
				</ul>
				<h2>Üçüncü taraf hizmetler</h2>
				<p>Site; barındırma için Vercel, form e-postaları için FormSubmit, yazı tipleri için Google Fonts ve onay vermeniz halinde Google Analytics hizmetlerinden yararlanır. Bu hizmetler, teknik olarak gerekli olan IP adresi gibi bilgileri kendi gizlilik politikalarına göre işleyebilir.</p>
				<h2>Bilgilerinizi nasıl koruyoruz?</h2>
				<p>Site HTTPS ile şifreli bağlantı üzerinden sunulur. Başvuru e-postalarına yalnızca diyetisyen erişir. Sağlık verileriniz yalnızca açık rızanızla ve danışmanlık amacıyla kullanılır, reklam veya pazarlama amacıyla kullanılmaz.</p>
				<h2>Çocukların gizliliği</h2>
				<p>18 yaşından küçükler için başvuruların ebeveyn veya yasal temsilci tarafından yapılmasını rica ederiz.</p>
				<h2>Haklarınız</h2>
				<p>Kişisel verilerinizle ilgili haklarınız ve başvuru yöntemi <a href="kvkk">KVKK Aydınlatma Metni</a>'nde, çerezlerle ilgili ayrıntılar <a href="cerez-politikasi">Çerez Politikası</a>'nda yer alır.</p>
				<h2>Değişiklikler</h2>
				<p>Bu politika gerektiğinde güncellenebilir. Güncel sürüm her zaman bu sayfada yayımlanır; sayfanın başındaki “Son güncelleme” tarihi değişikliği gösterir.</p>
				<h2>İletişim</h2>
				${vs}`);
}

/* ------------------------------------------------------------------ ana sayfa: son 3 tarif */
function anaSayfaTarifler() {
  const rel = 'index.html';
  let s = oku(rel);
  const son3 = [...TARIFLER].sort((a, b) => b.id - a.id).slice(0, 3);
  const blok = `<!-- SON-TARIFLER: scripts/olustur.mjs üretir, elle değiştirmeyin -->
            <section id="son-tarifler" class="mbx-section mb-son-tarifler" aria-labelledby="son-tarifler-baslik">
                <div class="container">
                    <div class="mbx-head">
                        <span class="mbx-eyebrow">SAĞLIKLI TARİFLER</span>
                        <h2 id="son-tarifler-baslik">Son Eklenen Tarifler</h2>
                        <p>Kalori ve besin değerleri hesaplanmış, diyetisyen notlu pratik tarifler.</p>
                    </div>
                    <div class="mbt-grid">
${son3.map(t => tarifKarti(t, '')).join('\n')}
                    </div>
                    <div class="mbx-actions"><a href="tarifler" class="mbx-btn">Tüm Tarifler <i class="fas fa-arrow-right" aria-hidden="true"></i></a></div>
                </div>
            </section>
            <!-- /SON-TARIFLER -->`;
  if (!/<!-- SON-TARIFLER[\s\S]*?<!-- \/SON-TARIFLER -->/.test(s)) throw new Error('index.html içinde SON-TARIFLER işaretleri yok');
  s = s.replace(/<!-- SON-TARIFLER[\s\S]*?<!-- \/SON-TARIFLER -->/, () => blok);
  duzenle(rel, s);
}

/* ------------------------------------------------------------------ tüm sayfaları düzenle */
const ALT_METIN = {
  'play-icon.png': 'Videoyu oynat', 'iletisime-gec.png': 'Şimdi iletişime geç', 'baslangic.png': 'Başlangıç',
  'olcumler.png': 'Ölçümler', 'motivasyon.png': 'Motivasyon', 'hedefe-varis.png': 'Hedefe varış',
};

// resim/webp/liste.json: WebP sürümleri olan görseller (bkz. README notu). Varsa <picture> ile sunulur.
const WEBP = existsSync(path.join(ROOT, 'resim/webp/liste.json')) ? JSON.parse(oku('resim/webp/liste.json')) : {};

function gorselDuzenle(s) {
  return s.replace(/(<picture class="mb-pic">\s*<source type="image\/webp"[^>]*>\s*)?(<img\b[^>]*>)(\s*<\/picture>)?/g, (m, pOnce, tag, pSon) => {
    let t = tag;
    if (!/\sloading=/.test(t) && !/rev-slidebg/.test(t)) t = t.replace(/<img\b/, '<img loading="lazy"');
    if (!/\sdecoding=/.test(t)) t = t.replace(/<img\b/, '<img decoding="async"');
    const src = (t.match(/\ssrc="([^"]*)"/) || [])[1] || '';
    const dosya = decodeURIComponent(src.split('?')[0].split('/').pop() || '');
    if (/\salt=""/.test(t) || !/\salt=/.test(t)) {
      const alt = ALT_METIN[dosya] || 'Diyetisyen Münteha Bastem';
      t = /\salt=/.test(t) ? t.replace(/\salt=""/, ` alt="${alt}"`) : t.replace(/<img\b/, `<img alt="${alt}"`);
    }
    // WebP + srcset (yalnızca listede olan görseller; slider görselleri hariç)
    const onek = (src.match(/^((?:\.\.\/)*)/) || ['', ''])[1];
    const anahtar = decodeURIComponent(src.slice(onek.length).split('?')[0]);
    const w = WEBP[anahtar];
    if (w && !/rev-slidebg|data-lazyload/.test(t)) {
      const genislik = (t.match(/style="[^"]*\bwidth:\s*(\d+)px/) || [])[1];
      const sizes = genislik ? `${genislik}px` : '(max-width: 767px) 100vw, 40vw';
      const srcset = w.kaynaklar.map(k => `${onek}${k.dosya} ${k.w}w`).join(', ');
      return `<picture class="mb-pic"><source type="image/webp" srcset="${srcset}" sizes="${sizes}">${t}</picture>`;
    }
    return (pOnce && pSon) ? t : m.replace(tag, t);
  });
}

const islenen = new Set();
function duzenle(rel, s = oku(rel)) {
  islenen.add(rel);
  const p = rel.includes('/') ? '../' : '';
  // 1) menü
  s = s.replace(/(<ul class="nav nav-pills flex-column flex-lg-row" id="mainNav">)[\s\S]*?(<\/ul>)/, (m, a, b) => a + menuHtml(rel) + b);
  // 2) footer
  s = s.replace(/<footer id="footer"[\s\S]*?<\/footer>/, () => footerHtml(rel));
  // 3) eski Google Analytics kodları (artık yalnızca çerez onayıyla site.js yükler)
  s = s.replace(/[ \t]*<!-- Global site tag \(gtag\.js\) - Google Analytics -->\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[^"]+"><\/script>\s*<script>[\s\S]*?<\/script>\n?/g, '');
  // 4) eski, işlevsiz çerez popup kodu
  s = s.replace(/[ \t]*<script>\s*if\(GetCookie\('cerez'\) !== 'popup' \)[\s\S]*?<\/script>\n?/g, '');
  // 4b) HTTrack kalıntısı: JS yerine HTML dosyası yükleyen etiket (konsolda SyntaxError veriyordu)
  s = s.replace(/\n?[ \t]*<script src="[^"]*js\/costum\.html"><\/script>/g, '');
  // 4c) Revolution Slider dosyaları yalnızca slider olan sayfada (ana sayfa) yüklensin
  if (!s.includes('rev_slider')) s = s.replace(/\n?[ \t]*<(?:link rel="stylesheet" href|script src)="[^"]*vendor\/rs-plugin\/[^"]*">(?:<\/script>)?/g, '');
  // 4d) Google Fonts: render'ı engellemesin (önbağlantı + eşzamansız yükleme + display=swap)
  for (let i = 0; i < 5; i++) s = s.replace(/<noscript><link href="([^"]*)" rel="stylesheet" media="print" onload="this\.media='all'"><noscript>(<link href="[^"]*" rel="stylesheet">)<\/noscript><\/noscript>/g, '<noscript>$2</noscript>');
  s = s.replace(/(?<!<noscript>)<link href="(https:\/\/fonts\.googleapis\.com\/css\?[^"]*)" rel="stylesheet"(?: type="text\/css")?>/g, (m, url) => {
    const u = /display=swap/.test(url) ? url : url + '&amp;display=swap';
    return `<link href="${u}" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="${u}" rel="stylesheet"></noscript>`;
  });
  if (!s.includes('href="https://fonts.gstatic.com" crossorigin')) s = s.replace(/(\n[ \t]*)(<link href="https:\/\/fonts\.googleapis\.com)/, '$1<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>$1$2');
  // 5) site.css ve site.js
  s = s.replace(/\n\s*<link rel="stylesheet" href="[^"]*site\.css[^"]*">/g, '');
  s = s.replace(/(<link rel="stylesheet" href="[^"]*custom\.css">)/, `$1\n    <link rel="stylesheet" href="${p}app/Themes/default/css/site.css?v=${V}">`);
  s = s.replace(/\n?<script src="[^"]*js\/site\.js[^"]*"[^>]*><\/script>/g, '');
  s = s.replace('</body>', `<script src="${p}app/Themes/default/js/site.js?v=${V}"></script>\n</body>`);
  // sayfaya özel dosyaların sürüm numarası
  s = s.replace(/((?:basvuru-hesapla|icerik|besin|tarifler|kalori|araclar|bki-panel)\.(?:css|js))(?:\?v=[\w]+)?"/g, `$1?v=${V}"`);
  // 6) ana içeriğe atlama bağlantısı ve kimlik
  if (!s.includes('class="mb-atla"')) s = s.replace(/(<body[^>]*>)/, `$1\n<a class="mb-atla" href="#icerik">İçeriğe geç</a>`);
  if (!/<div role="main" class="main" id="icerik">/.test(s)) s = s.replace('<div role="main" class="main">', '<div role="main" class="main" id="icerik">');
  // 7) görseller
  s = gorselDuzenle(s);
  // 8) liste sayfalarında tablet için 2 sütun
  if (/^blog(\.html|\/)/.test(rel)) s = s.replace(/<div class="row mt-5">/g, '<div class="row mt-5 mb-liste-izgara">');
  if (rel === 'beslenme-programlari.html') s = s.replace(/<div class="row">(\s*<div class="col-md-4 mb-3">)/, '<div class="row mb-liste-izgara">$1');
  yaz(rel, s);
}

/* ------------------------------------------------------------------ sitemap */
function sitemapGuncelle() {
  const rel = 'sitemap.xml';
  let s = oku(rel).replace(/\r\n/g, '\n');
  const onekler = ['tarifler', 'kalori-cetveli', 'kvkk', 'cerez-politikasi', 'gizlilik'];
  s = s.split('\n').filter(l => !onekler.some(o => l.includes(`<loc>${SITE}/${o}<`) || l.includes(`<loc>${SITE}/${o}/`))).join('\n');
  const satir = (u, pr) => `  <url><loc>${u}</loc><priority>${pr}</priority></url>`;
  const yeni = [satir(SITE + '/tarifler', '0.8'), ...TARIFLER.map(t => satir(`${SITE}/tarifler/${t.slug}`, '0.7')),
    satir(SITE + '/kalori-cetveli', '0.8'), ...BESINLER.map(b => satir(`${SITE}/kalori-cetveli/${b.slug}`, '0.5')),
    satir(SITE + '/kvkk', '0.3'), satir(SITE + '/cerez-politikasi', '0.3'), satir(SITE + '/gizlilik', '0.3')];
  s = s.replace('</urlset>', yeni.join('\n') + '\n</urlset>');
  yaz(rel, s);
}

/* ------------------------------------------------------------------ eski üretilmiş sayfaları temizle */
function eskileriSil(klasor, gecerli) {
  const dir = path.join(ROOT, klasor);
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    if (f.endsWith('.html') && !gecerli.has(f.slice(0, -5))) { unlinkSync(path.join(dir, f)); console.log('silindi:', `${klasor}/${f}`); }
  }
}

/* ------------------------------------------------------------------ çalıştır */
tariflerListe();
TARIFLER.forEach(tarifDetay);
eskileriSil('tarifler', new Set(TARIFLER.map(t => t.slug)));
kaloriListe();
BESINLER.forEach(besinDetay);
eskileriSil('kalori-cetveli', new Set(BESINLER.map(b => b.slug)));
yasalSayfalar();
anaSayfaTarifler();
htmlDosyalari().filter(r => !islenen.has(r)).forEach(r => duzenle(r));
sitemapGuncelle();
console.log(`Tamam: ${yazilan} dosya yazıldı, ${degismeyen} dosya zaten günceldi. (${TARIFLER.length} tarif, ${BESINLER.length} besin)`);
