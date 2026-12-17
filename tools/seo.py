# -*- coding: utf-8 -*-
"""Münteha Bastem sitesi için sayfa sayfa SEO etiketlerini üretir.

Çalıştırma (proje kökünden):  python tools/seo.py
Tekrar çalıştırılabilir: <!-- SEO --> ... <!-- /SEO --> bloğunu yeniler,
ayrıca sitemap.xml ve robots.txt dosyalarını yeniden yazar.

ÖNEMLİ: Bu betikten sonra mutlaka  node scripts/olustur.mjs  çalıştırın;
tarif / kalori cetveli / yasal sayfaları ve sitemap'teki adreslerini o ekler.
(Vercel her dağıtımda olustur.mjs'yi zaten çalıştırır.)
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://muntehabastem.com.tr"
BRAND = "Münteha Bastem"
BRAND_TITLE = "Diyetisyen Münteha Bastem"
DEFAULT_IMG = "app/Images/munteha-hakkimda-1.jpg"
LOGO_IMG = "app/Images/munteha-slider-2.jpg"
LOGO_PNG = "app/Images/29.07.2019-bb83076b64db1add12230cad4cb6c2a75d3.png"
INSTAGRAM = "https://www.instagram.com/dyt.muntehabastem/"
EMAIL = "info@muntehabastem.com.tr"
BASE_KW = ["Münteha Bastem", "diyetisyen Münteha Bastem", "uzman diyetisyen", "diyetisyen"]

# ---------------------------------------------------------------- ana sayfalar
PAGES = {
    "index.html": dict(
        title="Diyetisyen Münteha Bastem | Kişiye Özel Beslenme ve Diyet Programları",
        desc="Uzman Diyetisyen Münteha Bastem ile kişiye özel beslenme programları ve online başvuru. Ücretsiz BMI ve günlük kalori hesaplama aracıyla ideal kilonuzu öğrenin.",
        kw=["BMI hesaplama", "günlük kalori hesaplama", "online diyetisyen", "diyet programı", "kişiye özel beslenme programı", "kilo verme",
            "sağlıklı beslenme", "beslenme danışmanlığı", "online diyet", "detoks programı",
            "sporcu beslenmesi", "diyabet beslenmesi"],
        type="home"),
    "hakkimda.html": dict(
        title="Hakkımda | Diyetisyen Münteha Bastem Kimdir?",
        desc="Atatürk Üniversitesi mezunu Diyetisyen Münteha Bastem; sürdürülebilir, bilimsel ve pratik beslenme alışkanlıklarıyla kilo yönetimi ve sağlıklı yaşamda birebir rehberlik eder.",
        kw=["Münteha Bastem kimdir", "Münteha Bastem hakkında", "diyetisyen özgeçmiş",
            "Atatürk Üniversitesi beslenme ve diyetetik", "beslenme danışmanı", "kilo yönetimi",
            "bölgesel yağlanma"],
        type="about"),
    "beslenme-programlari.html": dict(
        title="Beslenme Programları | Diyetisyen Münteha Bastem",
        desc="Kilo verme, detoks, bağırsak sağlığı, sporcu, gebelik, emzirme, menopoz, diyabet, çocuk ve vegan beslenme programları. Size en uygun kişiye özel programı keşfedin.",
        kw=["beslenme programları", "diyet programları", "kişiye özel diyet", "kilo verme programı",
            "detoks programı", "bağırsak sağlığı programı", "gebelikte beslenme", "menopoz beslenmesi",
            "çocuk beslenmesi", "vegan beslenme"],
        type="collection"),
    "blog.html": dict(
        title="Blog | Sağlıklı Beslenme Yazıları – Diyetisyen Münteha Bastem",
        desc="Diyetisyen Münteha Bastem'in blogunda sağlıklı beslenme, besinlerin faydaları, diyet türleri, hastalıklarda beslenme ve sağlıklı tarifler üzerine güncel yazılar.",
        kw=["beslenme blogu", "diyetisyen blog", "sağlıklı beslenme yazıları", "besinlerin faydaları",
            "diyet önerileri", "sağlıklı tarifler", "beslenme ipuçları"],
        type="blog"),
    "iletisim.html": dict(
        title="İletişim | Diyetisyen Münteha Bastem – Randevu ve Danışmanlık",
        desc="Diyetisyen Münteha Bastem ile iletişime geçin: online başvuru ve randevu formu, e-posta ve Instagram ile beslenme programları, online ve yüz yüze danışmanlık için ulaşın.",
        kw=["diyetisyen iletişim", "diyetisyen randevu", "online diyetisyen randevu",
            "Münteha Bastem iletişim", "diyet danışmanlığı randevu", "beslenme danışmanlığı"],
        type="contact"),
    "instagram.html": dict(
        title="Instagram | @dyt.muntehabastem – Diyetisyen Münteha Bastem",
        desc="Diyetisyen Münteha Bastem'in Instagram paylaşımları: sağlıklı tarifler, beslenme ipuçları, danışan başarı hikâyeleri ve güncel diyet önerileri @dyt.muntehabastem hesabında.",
        kw=["dyt.muntehabastem", "Münteha Bastem Instagram", "diyetisyen Instagram",
            "sağlıklı tarifler", "beslenme ipuçları"],
        type="page"),
}

# --------------------------------------------------------- beslenme programları
PROGRAMS = {
    "bagirsak-sagligi-programi": dict(
        name="Bağırsak Sağlığı Programı",
        desc="Bağırsak mikrobiyotasını destekleyen, şişkinlik, kabızlık ve sindirim sorunlarına yönelik kişiye özel bağırsak sağlığı beslenme programı – Diyetisyen Münteha Bastem.",
        kw=["bağırsak sağlığı programı", "bağırsak dostu beslenme", "mikrobiyota", "probiyotik",
            "prebiyotik", "şişkinlik", "kabızlık", "sindirim sorunları", "sızdıran bağırsak"]),
    "beslenme-programi-3-864": dict(
        name="Gebelik Döneminde Beslenme",
        desc="Anne ve bebek sağlığı için gebelik döneminde sağlıklı kilo alımı, yeterli vitamin-mineral ve dengeli beslenme sağlayan kişiye özel gebelik beslenme programı.",
        kw=["gebelikte beslenme", "hamilelikte beslenme", "hamilelik diyeti", "gebelikte kilo kontrolü",
            "folik asit", "gebelik diyetisyeni", "anne adayı beslenmesi"]),
    "cocuk-ve-ergen-beslenmesi": dict(
        name="Çocuk ve Ergen Beslenmesi",
        desc="Büyüme ve gelişmeyi destekleyen, okul çağı ve ergenlik dönemine uygun, çocuklarda obezite ve iştahsızlığa yönelik kişiye özel çocuk ve ergen beslenme programı.",
        kw=["çocuk beslenmesi", "ergen beslenmesi", "çocuk diyetisyeni", "okul çağı beslenme",
            "çocuklarda obezite", "iştahsız çocuk", "büyüme ve gelişme"]),
    "detoks-programi": dict(
        name="Detoks Programı",
        desc="Bilimsel olarak detoks etkisi gösterdiği kanıtlanmış sıvı, katı veya sıvı-katı besinlerle hazırlanan, vücudun doğal arınmasını destekleyen kişiye özel detoks programı.",
        kw=["detoks programı", "detoks diyeti", "detoks nasıl yapılır", "sıvı detoks", "arınma diyeti",
            "ödem atma", "karaciğer detoksu"]),
    "diyabet-ve-insulin-direnci": dict(
        name="Diyabet ve İnsülin Direncinde Beslenme",
        desc="Kan şekerini dengeleyen, insülin direncini kırmaya yardımcı, glisemik indeksi düşük besinlerle hazırlanan kişiye özel diyabet ve insülin direnci beslenme programı.",
        kw=["insülin direnci diyeti", "diyabet beslenmesi", "insülin direnci beslenme programı",
            "kan şekeri dengesi", "glisemik indeks", "tip 2 diyabet diyeti", "prediyabet"]),
    "emzirme-doneminde-beslenme": dict(
        name="Emzirme Döneminde Beslenme",
        desc="Anne sütünü destekleyen, doğum sonrası sağlıklı kilo vermeye yardımcı ve bebeğin ihtiyaçlarını gözeten kişiye özel emzirme dönemi beslenme programı.",
        kw=["emzirme döneminde beslenme", "lohusa beslenmesi", "anne sütünü artıran besinler",
            "doğum sonrası kilo verme", "emziren anne diyeti"]),
    "hastaliklarda-beslenme": dict(
        name="Hastalıklarda Beslenme",
        desc="Hipertansiyon, kolesterol, tiroid, PCOS, gut, böbrek ve sindirim sistemi hastalıklarına uygun, tıbbi beslenme tedavisine dayalı kişiye özel diyet programı.",
        kw=["hastalıklarda beslenme", "tıbbi beslenme tedavisi", "hipertansiyon diyeti", "kolesterol diyeti",
            "tiroid beslenmesi", "PCOS diyeti", "gut diyeti", "böbrek hastalığında beslenme"]),
    "kilo-vermek-isteyenler": dict(
        name="VIP Kilo Verme Programı",
        desc="Aç kalmadan, sürdürülebilir ve kalıcı kilo vermek isteyenler için yakın takipli, kişiye özel VIP kilo verme programı – Diyetisyen Münteha Bastem.",
        kw=["kilo verme programı", "VIP diyet programı", "sağlıklı kilo verme", "zayıflama programı",
            "kalıcı kilo verme", "aç kalmadan kilo verme", "bölgesel incelme", "online diyet"]),
    "menopoz-doneminde-beslenme": dict(
        name="Menopoz Döneminde Beslenme",
        desc="Menopozda kilo artışı, sıcak basması, kemik erimesi ve hormonal değişimlere karşı kişiye özel menopoz dönemi beslenme programı.",
        kw=["menopoz beslenmesi", "menopoz diyeti", "menopozda kilo verme", "sıcak basması",
            "kemik erimesi", "osteoporoz", "hormonal denge"]),
    "mix-karma-danismanlik": dict(
        name="Mix (Karma) Danışmanlık",
        desc="Yüz yüze ve online görüşmeleri birleştiren, esnek takipli Mix (karma) beslenme danışmanlığı ile hedefinize uygun kişiye özel diyet programı.",
        kw=["karma danışmanlık", "mix danışmanlık", "online diyet danışmanlığı", "yüz yüze diyetisyen",
            "online diyetisyen", "diyet takibi"]),
    "sporcu-beslenmesi": dict(
        name="Sporcu Beslenmesi",
        desc="Performansı artıran, kas kazanımı ve yağ yakımını destekleyen, antrenman ve müsabaka dönemlerine göre planlanan kişiye özel sporcu beslenme programı.",
        kw=["sporcu beslenmesi", "sporcu diyeti", "kas kazanımı", "performans beslenmesi",
            "spor öncesi ve sonrası beslenme", "fitness diyeti", "protein ihtiyacı"]),
    "vejetaryen-ve-vegan-beslenme": dict(
        name="Vejetaryen ve Vegan Beslenme",
        desc="Bitkisel protein, B12, demir ve omega-3 ihtiyacını eksiksiz karşılayan, dengeli ve sürdürülebilir kişiye özel vejetaryen ve vegan beslenme programı.",
        kw=["vegan beslenme", "vejetaryen beslenme", "vegan diyet programı", "bitkisel protein",
            "B12 eksikliği", "vegan diyetisyen"]),
}

# ------------------------------------------- blog yazıları için ek anahtar kelimeler
BLOG_KW = {
    "14-kasim-dunya-diyabet-gunu-583": ["Dünya Diyabet Günü", "diyabet", "kan şekeri", "diyabette beslenme"],
    "14-subat-390": ["Sevgililer Günü", "14 Şubat beslenme", "sağlıklı tatlı", "çikolata"],
    "17-mayis-dunya-hipertansiyon-gunu-854": ["hipertansiyon", "yüksek tansiyon", "Dünya Hipertansiyon Günü", "tuz tüketimi", "DASH diyeti"],
    "acil-durum-cantasi-414": ["acil durum çantası", "deprem çantası", "afet beslenmesi", "dayanıklı gıdalar"],
    "akdeniz-anemisi-287": ["Akdeniz anemisi", "talasemi", "kansızlık", "talasemide beslenme"],
    "amarant-244": ["amarant", "glutensiz tahıl", "bitkisel protein", "süper besin"],
    "ambalajin-gramajini-ve-icerigini-kontrol-edin-440": ["etiket okuma", "besin etiketi", "ambalaj içeriği", "bilinçli tüketici"],
    "ananas-926": ["ananas", "ananasın faydaları", "bromelain", "ödem"],
    "anne-sutunu-artiran-besinler-593": ["anne sütünü artıran besinler", "emzirme", "süt arttırma", "lohusa beslenmesi"],
    "anti-inflamatuar-besinler-ile-dost-kalin-167": ["anti-inflamatuar beslenme", "ödem", "kronik inflamasyon", "omega-3"],
    "aralikli-oruc-25": ["aralıklı oruç", "intermittent fasting", "16:8 diyeti", "aralıklı oruç nasıl yapılır"],
    "arilardan-bir-mucize-propolis-675": ["propolis", "propolisin faydaları", "bağışıklık", "arı ürünleri"],
    "asure-gunu-379": ["aşure", "aşure kalorisi", "aşure faydaları", "sağlıklı aşure"],
    "avokado-271": ["avokado", "avokadonun faydaları", "avokado kalorisi", "sağlıklı yağlar"],
    "b12-vitamini-kobalamin-990": ["B12 vitamini", "kobalamin", "B12 eksikliği", "B12 içeren besinler"],
    "badem-935": ["badem", "bademin faydaları", "badem kalorisi", "kuruyemiş"],
    "bagirsak-onarimina-yardimci-besinler-715": ["bağırsak onarımı", "bağırsak sağlığı", "sızdıran bağırsak", "probiyotik"],
    "baharda-beslenme-onerileri-581": ["baharda beslenme", "bahar yorgunluğu", "mevsimsel beslenme"],
    "balkabagi-457": ["bal kabağı", "bal kabağının faydaları", "beta karoten", "kabak tatlısı"],
    "bayramda-beslenme-749": ["bayramda beslenme", "bayram tatlıları", "bayramda kilo almamak"],
    "berberin-ile-kan-sekeri-dengesi-dogadan-gelen-destek-853": ["berberin", "kan şekeri dengesi", "insülin direnci", "berberin takviyesi"],
    "besin-takviyesi-gerekli-mi-537": ["besin takviyesi", "vitamin takviyesi", "takviye kullanımı", "supplement"],
    "beslenmenin-de-rengi-vardir-934": ["renkli beslenme", "fitokimyasallar", "antioksidan", "sebze ve meyve"],
    "beyaz-cay-669": ["beyaz çay", "beyaz çayın faydaları", "antioksidan", "zayıflatan çay"],
    "beyin-sisi-ve-beslenme-858": ["beyin sisi", "odaklanma sorunu", "beyin sağlığı", "zihinsel yorgunluk"],
    "bir-turlu-doymak-bilmiyor-musunuz-77": ["doymama hissi", "sürekli acıkma", "tokluk hissi", "iştah kontrolü"],
    "bitkisel-proteinler-et-yerine-ne-koyabiliriz-880": ["bitkisel protein", "et alternatifi", "baklagiller", "vegan protein"],
    "bobrek-hastaliklari-515": ["böbrek hastalıkları", "böbrek hastalığında beslenme", "böbrek yetmezliği", "protein kısıtlaması"],
    "bogurtlen-371": ["böğürtlen", "böğürtlenin faydaları", "antioksidan", "orman meyveleri"],
    "brokoli-477": ["brokoli", "brokolinin faydaları", "sülforafan", "turpgiller"],
    "bruksel-lahanasi-362": ["Brüksel lahanası", "Brüksel lahanasının faydaları", "lif", "C vitamini"],
    "carkifelek-meyvesi-59": ["çarkıfelek meyvesi", "passion fruit", "tropikal meyve", "çarkıfelek faydaları"],
    "carnivore-diyeti-353": ["carnivore diyeti", "etçil diyet", "hayvansal beslenme", "carnivore diyeti zararları"],
    "cay-270": ["bitki çayları", "ıhlamur", "adaçayı", "bitki çaylarının faydaları"],
    "cikolata-degil-meyve-218": ["kakao meyvesi", "çikolata", "kakao", "sağlıklı atıştırmalık"],
    "cikolata-gercekleri-131": ["bitter çikolata", "çikolata gerçekleri", "kakao", "çikolatanın faydaları"],
    "cilek-832": ["çilek", "çileğin faydaları", "C vitamini", "çilek kalorisi"],
    "cinselligi-arttiran-6-besin-661": ["afrodizyak besinler", "cinselliği artıran besinler", "libido", "hormon sağlığı"],
    "dash-diyeti-991": ["DASH diyeti", "tansiyon diyeti", "hipertansiyon", "kalp sağlığı"],
    "demir-eksikligi-anemisi-907": ["demir eksikliği", "anemi", "kansızlık", "demir içeren besinler"],
    "denizlerden-sofralara-989": ["balık tüketimi", "omega-3", "haftada 2-3 balık", "deniz ürünleri"],
    "depremin-hamilelikte-yarattigi-stres-49": ["hamilelikte stres", "deprem stresi", "gebelikte beslenme", "travma ve beslenme"],
    "dijital-kusak-z-kusagi-299": ["Z kuşağı beslenme", "dijital kuşak", "gençlerde beslenme", "fast food"],
    "diyabet-750": ["diyabet", "şeker hastalığı", "diyabette beslenme", "kan şekeri"],
    "dogal-tatlandiricilar-561": ["doğal tatlandırıcılar", "stevia", "şeker yerine ne kullanılır", "bal ve pekmez"],
    "dondurma-441": ["dondurma", "sağlıklı dondurma", "dondurma kalorisi", "ev yapımı dondurma"],
    "eliminasyon-diyeti-932": ["eliminasyon diyeti", "besin intoleransı", "besin alerjisi", "eliminasyon diyeti nasıl yapılır"],
    "en-sagliksiz-5-yiyecek-90": ["sağlıksız yiyecekler", "işlenmiş gıdalar", "zararlı besinler", "trans yağ"],
    "farkimiz-farkliliklarimiz-190": ["kişiye özel beslenme", "bireysel farklılıklar", "beslenme danışmanlığı"],
    "fasting-mimicking-diet-615": ["fasting mimicking diet", "orucu taklit eden diyet", "FMD diyeti", "uzun yaşam"],
    "findik-973": ["fındık", "fındığın faydaları", "fındık kalorisi", "kuruyemiş"],
    "fit-pizza-846": ["fit pizza", "fit pizza tarifi", "sağlıklı pizza", "diyet tarifler"],
    "gaba-takviyesi-daha-huzurlu-bir-zihin-mumkun-mu-41": ["GABA", "GABA takviyesi", "stres ve kaygı", "uyku kalitesi"],
    "gebelikte-beslenme-91": ["gebelikte beslenme", "hamilelikte beslenme", "hamilelikte kilo", "folik asit"],
    "gida-israfi": ["gıda israfı", "israfı önleme", "sürdürülebilir beslenme", "ekmek israfı"],
    "glutatyon-153": ["glutatyon", "glutatyon takviyesi", "antioksidan", "detoks"],
    "glutensiz-beslenme-8": ["glutensiz beslenme", "çölyak", "gluten intoleransı", "glutensiz diyet"],
    "gut-hastaligi-382": ["gut hastalığı", "ürik asit", "pürin", "gut diyeti"],
    "hardal-tozu-11": ["hardal tozu", "hardal tohumu", "hardalın faydaları", "baharat"],
    "hayatimizin-kaynagi-su-707": ["su tüketimi", "günde kaç litre su", "su içmenin faydaları", "hidrasyon"],
    "her-derde-deva-sarimsak-826": ["sarımsak", "sarımsağın faydaları", "allisin", "bağışıklık"],
    "histamin-intoleransi-442": ["histamin intoleransı", "histamin içeren besinler", "düşük histamin diyeti", "alerji"],
    "hurma-403": ["hurma", "hurmanın faydaları", "hurma kalorisi", "doğal şeker"],
    "ictiginiz-sut-sut-olmayabilir-mi-416": ["süt", "sahte süt", "süt içeriği", "etiket okuma"],
    "ideal-kahvati-gune-saglikli-bir-baslangicin-formulu-19": ["ideal kahvaltı", "sağlıklı kahvaltı", "kahvaltı önerileri", "protein kahvaltı"],
    "ilk-sifa-anne-sutu-972": ["anne sütü", "emzirme", "kolostrum", "anne sütünün faydaları"],
    "incir-106": ["incir", "incirin faydaları", "kuru incir", "lif"],
    "insulin-direnci-tatli-isteklerinin-nedeni-66": ["insülin direnci", "tatlı krizi", "şeker isteği", "insülin direnci belirtileri"],
    "isgin-otu-279": ["ışgın otu", "ışgının faydaları", "yabani bitkiler", "Doğu Anadolu"],
    "iyilesme-spirali-492": ["iyileşme spirali", "sağlıklı alışkanlıklar", "motivasyon", "davranış değişikliği"],
    "kabizlikla-dogal-mucadele-bagirsak-dostu-beslenme-531": ["kabızlık", "kabızlığa iyi gelen besinler", "lifli besinler", "bağırsak dostu beslenme"],
    "kafein-890": ["kafein", "günlük kafein miktarı", "kafeinin etkileri", "kahve"],
    "kahve-244": ["kahve", "kahvenin faydaları", "türk kahvesi", "kafein"],
    "kanser-haftasi-455": ["kanser haftası", "kanserden korunma", "kanser ve beslenme", "antioksidan"],
    "kavun-183": ["kavun", "kavunun faydaları", "kavun kalorisi", "yaz meyveleri"],
    "kayisi-261": ["kayısı", "kayısının faydaları", "kuru kayısı", "Malatya kayısısı"],
    "ketofasting-75": ["ketofasting", "ketojenik diyet", "aralıklı oruç", "ketozis"],
    "kilo-alma-814": ["kilo alma", "sağlıklı kilo alma", "kilo almak için beslenme", "zayıflık"],
    "kilo-almadan-bir-ramazan-28": ["ramazanda kilo almamak", "ramazan diyeti", "sahur", "iftar"],
    "kiraz-928": ["kiraz", "kirazın faydaları", "kiraz sapı", "kiraz kalorisi"],
    "kirmizi-pancar-816": ["kırmızı pancar", "pancarın faydaları", "nitrat", "pancar suyu"],
    "kivi-293": ["kivi", "kivinin faydaları", "C vitamini", "kabızlık"],
    "kolajen-62": ["kolajen", "kolajen takviyesi", "cilt sağlığı", "eklem sağlığı"],
    "kurban-bayrami-nda-beslenme-onerileri-967": ["Kurban Bayramı beslenme", "et tüketimi", "kırmızı et", "bayramda beslenme"],
    "kurban-bayraminda-beslenme-dengeli-sofralar-270": ["Kurban Bayramı beslenme", "dengeli sofra", "et pişirme", "bayramda kilo almamak"],
    "kuskonmaz-669": ["kuşkonmaz", "kuşkonmazın faydaları", "folat", "ödem söktürücü"],
    "lipodem-660": ["lipödem", "lipödem beslenmesi", "bacakta yağlanma", "lipödem diyeti"],
    "makarna-853": ["makarna", "tam buğday makarna", "makarna kilo aldırır mı", "karbonhidrat"],
    "mandalina-405": ["mandalina", "mandalinanın faydaları", "C vitamini", "kış meyveleri"],
    "matcha-792": ["matcha", "matcha çayı", "matcha faydaları", "yeşil çay"],
    "maydanoz-893": ["maydanoz", "maydanozun faydaları", "ödem", "K vitamini"],
    "metabolizma-994": ["metabolizma", "metabolizma hızlandırma", "bazal metabolizma", "yavaş metabolizma"],
    "mind-diyeti-154": ["MIND diyeti", "beyin sağlığı", "Alzheimer", "Akdeniz diyeti"],
    "ms-hastaligi-324": ["MS hastalığı", "multipl skleroz", "MS ve beslenme", "D vitamini"],
    "mutluluk-getiren-besinler-462": ["mutluluk veren besinler", "serotonin", "triptofan", "ruh hali ve beslenme"],
    "muz-917": ["muz", "muzun faydaları", "potasyum", "muz kalorisi"],
    "nar-102": ["nar", "narın faydaları", "nar ekşisi", "antioksidan"],
    "nash-hastaligi-100": ["NASH", "karaciğer yağlanması", "yağlı karaciğer", "karaciğer diyeti"],
    "nedir-bu-pestisit-333": ["pestisit", "tarım ilacı", "organik beslenme", "pestisitten arındırma"],
    "obezite-834": ["obezite", "obezite tedavisi", "kilo verme", "beden kitle indeksi"],
    "odem-hakkinda-her-sey-139": ["ödem", "ödem atma", "ödem söktüren besinler", "vücutta su tutulması"],
    "okul-cagi-cocuklarinda-beslenme-800": ["okul çağı beslenme", "çocuk beslenmesi", "beslenme çantası", "okul öncesi kahvaltı"],
    "olumsuzlugun-sirri-nad-olabilir-mi-340": ["NAD+", "NAD takviyesi", "yaşlanma karşıtı", "uzun yaşam"],
    "omega-3-mu-omega-6-mi-870": ["omega-3", "omega-6", "omega dengesi", "yağ asitleri"],
    "palm-oil-783": ["palm yağı", "palm oil", "palm yağı zararları", "trans yağ"],
    "pancar-tursusu-probiyotik-guc-ve-dogal-performans-destegi-707": ["pancar turşusu", "probiyotik", "fermente gıdalar", "sporcu performansı"],
    "papaya-29": ["papaya", "papayanın faydaları", "papain", "tropikal meyve"],
    "pepino-190": ["pepino", "pepino meyvesi", "pepino faydaları", "egzotik meyve"],
    "pithaya-406": ["pitaya", "ejder meyvesi", "dragon fruit", "pitaya faydaları"],
    "polifenoller-bagirsak-mikrobiyatasi-ve-yaslanma-bilim-ne-diyor-939": ["polifenoller", "bağırsak mikrobiyotası", "yaşlanma", "antioksidan"],
    "polikistik-over-sendromu-147": ["polikistik over sendromu", "PCOS", "PCOS diyeti", "insülin direnci"],
    "protein-tozlari-gercekten-gerekli-mi-570": ["protein tozu", "whey protein", "protein takviyesi", "kas gelişimi"],
    "ramazan-sonrasi-beslenme-705": ["Ramazan sonrası beslenme", "bayram sonrası", "beslenme düzeni", "sindirim"],
    "ramazanda-beslenme-271": ["Ramazanda beslenme", "sahur önerileri", "iftar menüsü", "orucu sağlıklı geçirmek"],
    "reefeding-sendromu-639": ["refeeding sendromu", "yeniden beslenme sendromu", "malnütrisyon", "klinik beslenme"],
    "resveratrol-737": ["resveratrol", "resveratrol takviyesi", "üzüm", "antioksidan"],
    "sac-dokulmesi-57": ["saç dökülmesi", "saç dökülmesine iyi gelen besinler", "biotin", "demir eksikliği"],
    "saglikli-beslen-uzun-yasa-886": ["uzun yaşam", "sağlıklı beslenme", "mavi bölgeler", "yaşam kalitesi"],
    "saglikli-yaglar-777": ["sağlıklı yağlar", "zeytinyağı", "doymamış yağ", "omega-3"],
    "seftali-397": ["şeftali", "şeftalinin faydaları", "şeftali kalorisi", "yaz meyveleri"],
    "sinav-doneminde-beslenme-155": ["sınav döneminde beslenme", "öğrenci beslenmesi", "konsantrasyon", "beyin gücü"],
    "sirtfood-diyeti-611": ["Sirtfood diyeti", "sirtuin", "Sirtfood diyeti listesi", "Adele diyeti"],
    "sogan-277": ["soğan", "soğanın faydaları", "kuersetin", "bağışıklık"],
    "sokaklardan-saraylara-bir-lezzet-657": ["geleneksel lezzetler", "Türk mutfağı", "sağlıklı tarif", "simit"],
    "sonbaharda-beslenme-tuyolari-888": ["sonbaharda beslenme", "bağışıklık", "mevsim geçişi", "sonbahar sebzeleri"],
    "sporcu-beslenmesi-592": ["sporcu beslenmesi", "antrenman öncesi beslenme", "antrenman sonrası beslenme", "protein"],
    "sporcu-beslenmesinde-dogru-bilinen-yanlislar-338": ["sporcu beslenmesi yanlışları", "spor ve beslenme mitleri", "protein", "karbonhidrat"],
    "sporcularda-ceviz-tuketimi-713": ["ceviz", "sporcularda ceviz", "cevizin faydaları", "omega-3"],
    "surdurulebilir-beslenme-618": ["sürdürülebilir beslenme", "çevre dostu beslenme", "karbon ayak izi", "gıda israfı"],
    "sut-747": ["süt", "sütün faydaları", "kalsiyum", "laktoz intoleransı"],
    "tatli-patates-renkli-tabagin-sifali-gucu-853": ["tatlı patates", "tatlı patatesin faydaları", "beta karoten", "lif"],
    "tavuklar-hormonlu-mu-560": ["tavuk hormonlu mu", "beyaz et", "tavuk eti", "gıda güvenliği"],
    "tuz-hakkinda-her-sey-432": ["tuz", "günlük tuz tüketimi", "sodyum", "tansiyon"],
    "ulser-hastaligi-931": ["ülser", "ülser diyeti", "mide ülseri", "helikobakter pilori"],
    "uyku-kalitenizi-bazi-besinlerle-artirabileceginizi-biliyor-muydunuz-844": ["uyku kalitesi", "uyku getiren besinler", "melatonin", "triptofan"],
    "uzun-yasamanin-sirlari-97": ["uzun yaşamın sırları", "uzun yaşam", "sağlıklı yaşlanma", "mavi bölgeler"],
    "vegan-mutfagin-yapitaslari-135": ["vegan mutfak", "vegan beslenme", "bitkisel protein", "vegan tarifler"],
    "yaban-mersini-884": ["yaban mersini", "blueberry", "yaban mersininin faydaları", "antioksidan"],
    "yapay-et-300": ["yapay et", "laboratuvar eti", "bitkisel et", "geleceğin gıdaları"],
    "yapay-tatlandiricilar-58": ["yapay tatlandırıcılar", "aspartam", "tatlandırıcı zararları", "şekersiz ürünler"],
    "yasayan-sivi-579": ["kefir", "probiyotik içecek", "fermente içecek", "bağırsak sağlığı"],
    "yeme-bozukluklari-240": ["yeme bozuklukları", "anoreksiya", "bulimiya", "tıkınırcasına yeme"],
    "yeni-yila-formda-girmenin-sirlari-521": ["yeni yılda formda kalmak", "yılbaşı diyeti", "kilo verme", "yılbaşı sofrası"],
    "yulaf-758": ["yulaf", "yulafın faydaları", "yulaf ezmesi", "beta glukan"],
    "zayiflama-igneleri-891": ["zayıflama iğnesi", "Ozempic", "semaglutid", "kilo verme iğnesi"],
    "zayiflama-igneleri-moda-mi-medikal-destek-mi-537": ["zayıflama iğneleri", "Ozempic", "GLP-1", "obezite tedavisi"],
    "zerdecal-367": ["zerdeçal", "kurkumin", "zerdeçalın faydaları", "anti-inflamatuar"],
}

LOWER_WORDS = {"ve", "ile", "mi", "mı", "mu", "mü", "de", "da", "veya"}
UPPER_WORDS = {"dash", "ms", "nash", "nad", "gaba", "mind", "b12", "pcos", "vip", "dna"}


def tr_lower(s):
    return s.replace("I", "ı").replace("İ", "i").lower()


def tr_cap(w):
    if not w:
        return w
    first = {"i": "İ", "ı": "I"}.get(w[0], w[0].upper())
    return first + w[1:]


def nice_title(raw):
    t = html.unescape(raw).strip()
    t = re.sub(r"\s+", " ", t)
    t = re.sub(r"\s+([?!:,])", r"\1", t)
    t = re.sub(r":(?=\S)", ": ", t)
    letters = [c for c in t if c.isalpha()]
    if letters and sum(c.isupper() for c in letters) / len(letters) > 0.8:
        out = []
        for i, w in enumerate(tr_lower(t).split(" ")):
            core = w.strip("?!:,()")
            if core in UPPER_WORDS:
                w = w.replace(core, core.upper())
            elif i > 0 and core in LOWER_WORDS and not out[-1].endswith(":"):
                pass
            else:
                w = tr_cap(w)
            out.append(w)
        t = " ".join(out)
    t = t.replace("Kahvatı", "Kahvaltı")
    return t


def text_of(fragment):
    s = re.sub(r"<br\s*/?>", " ", fragment)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s).replace("\xa0", " ")
    return re.sub(r"\s+", " ", s).strip()


def clip(s, n=158):
    s = s.strip()
    if len(s) <= n:
        return s
    cut = s[: n - 1]
    cut = cut[: cut.rfind(" ")] if " " in cut else cut
    return cut.rstrip(" ,;:-–") + "…"


def uniq(items):
    seen, out = set(), []
    for x in items:
        k = tr_lower(x)
        if x and k not in seen:
            seen.add(k)
            out.append(x)
    return out


def url_of(rel):
    rel = rel.replace("\\", "/")
    if rel == "index.html":
        return SITE + "/"
    return SITE + "/" + rel[:-5]


def esc(s):
    return html.escape(s, quote=False).replace('"', "&quot;")


# ------------------------------------------------------------- JSON-LD parçaları
def person():
    return {
        "@type": "Person", "@id": SITE + "/#munteha-bastem", "name": BRAND,
        "jobTitle": "Uzman Diyetisyen", "url": SITE + "/hakkimda",
        "image": SITE + "/" + DEFAULT_IMG, "email": EMAIL, "sameAs": [INSTAGRAM],
        "alumniOf": {"@type": "CollegeOrUniversity", "name": "Atatürk Üniversitesi"},
        "knowsAbout": ["Beslenme ve Diyetetik", "Kilo Yönetimi", "Sporcu Beslenmesi",
                       "Detoks", "Diyabet ve İnsülin Direnci", "Gebelikte Beslenme"],
    }


def business():
    return {
        "@type": ["ProfessionalService", "LocalBusiness"], "@id": SITE + "/#isletme",
        "name": BRAND_TITLE, "url": SITE + "/", "image": SITE + "/" + LOGO_IMG,
        "logo": SITE + "/" + LOGO_PNG, "email": EMAIL, "sameAs": [INSTAGRAM],
        "description": PAGES["index.html"]["desc"], "founder": {"@id": SITE + "/#munteha-bastem"},
        "areaServed": {"@type": "Country", "name": "Türkiye"}, "priceRange": "₺₺",
        "knowsLanguage": "tr",
    }


def breadcrumb(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}


def build_head(title, desc, kw, url, img, og_type="website", extra=None, ld=None, robots="index, follow"):
    kw_s = ", ".join(uniq(kw + BASE_KW))
    img_abs = SITE + "/" + img
    lines = [
        "<!-- SEO -->",
        f"    <title>{esc(title)}</title>",
        f'    <meta name="description" content="{esc(desc)}">',
        f'    <meta name="keywords" content="{esc(kw_s)}">',
        f'    <meta name="author" content="{BRAND}">',
        f'    <meta name="publisher" content="{BRAND_TITLE}">',
        f'    <meta name="robots" content="{robots}, max-image-preview:large, max-snippet:-1, max-video-preview:-1">',
        '    <meta name="language" content="Turkish">',
        '    <meta name="geo.region" content="TR">',
        f'    <link rel="canonical" href="{url}">',
        f'    <link rel="alternate" hreflang="tr" href="{url}">',
        '    <meta property="og:locale" content="tr_TR">',
        f'    <meta property="og:type" content="{og_type}">',
        f'    <meta property="og:site_name" content="{BRAND_TITLE}">',
        f'    <meta property="og:title" content="{esc(title)}">',
        f'    <meta property="og:description" content="{esc(desc)}">',
        f'    <meta property="og:url" content="{url}">',
        f'    <meta property="og:image" content="{img_abs}">',
        f'    <meta property="og:image:alt" content="{esc(title)}">',
    ]
    lines += ["    " + e for e in (extra or [])]
    lines += [
        '    <meta name="twitter:card" content="summary_large_image">',
        f'    <meta name="twitter:title" content="{esc(title)}">',
        f'    <meta name="twitter:description" content="{esc(desc)}">',
        f'    <meta name="twitter:image" content="{img_abs}">',
    ]
    if ld:
        data = json.dumps({"@context": "https://schema.org", "@graph": ld}, ensure_ascii=False, indent=1)
        lines.append('    <script type="application/ld+json">\n' + data.replace("</", "<\\/") + "\n    </script>")
    lines.append("    <!-- /SEO -->")
    return "\n".join(lines)


HEAD_RE = re.compile(r"<!-- SEO -->.*?<!-- /SEO -->", re.S)
OLD_RE = re.compile(r"[ \t]*<title>.*?</title>\s*<meta name=\"keywords\"[^>]*>\s*<meta name=\"description\"[^>]*>\s*<meta name=\"author\"[^>]*>", re.S)


def write_head(path, block):
    s = path.read_text(encoding="utf-8")
    if HEAD_RE.search(s):
        s = HEAD_RE.sub(lambda m: block.lstrip(), s, count=1)
    else:
        s, n = OLD_RE.subn(lambda m: "    " + block, s, count=1)
        if n != 1:
            raise SystemExit(f"Baş bölümü bulunamadı: {path}")
    s = re.sub(r"<html>", '<html lang="tr">', s, count=1)
    path.write_text(s, encoding="utf-8")


def main():
    sitemap = []  # (url, lastmod, priority)
    home = ("Ana Sayfa", SITE + "/")

    # ana sayfalar
    for rel, p in PAGES.items():
        url = url_of(rel)
        ld = []
        if p["type"] == "home":
            ld = [{"@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": BRAND_TITLE,
                   "inLanguage": "tr-TR", "publisher": {"@id": SITE + "/#isletme"}}, business(), person(),
                  {"@type": "WebApplication", "@id": SITE + "/#hesapla", "url": SITE + "/#hesapla",
                   "name": "BMI ve Günlük Kalori Hesaplama",
                   "description": "Beden kitle indeksi (BMI), bazal metabolizma hızı (Mifflin-St Jeor) ve günlük kalori ihtiyacını tarayıcıda hesaplayan ücretsiz araç.",
                   "applicationCategory": "HealthApplication", "operatingSystem": "Tüm cihazlar (web tarayıcısı)",
                   "browserRequirements": "JavaScript gerektirir", "inLanguage": "tr-TR", "isAccessibleForFree": True,
                   "offers": {"@type": "Offer", "price": "0", "priceCurrency": "TRY"},
                   "provider": {"@id": SITE + "/#isletme"}}]
        else:
            kind = {"about": "AboutPage", "contact": "ContactPage", "collection": "CollectionPage",
                    "blog": "Blog", "page": "WebPage"}[p["type"]]
            page = {"@type": kind, "@id": url, "url": url, "name": p["title"], "description": p["desc"],
                    "inLanguage": "tr-TR", "isPartOf": {"@id": SITE + "/#website"}}
            if kind == "AboutPage":
                page["mainEntity"] = person()
            if kind == "ContactPage":
                page["mainEntity"] = business()
            if kind == "Blog":
                page["author"] = {"@id": SITE + "/#munteha-bastem"}
            ld = [page, breadcrumb([home, (p["title"].split(" |")[0], url)])]
        img = LOGO_IMG if p["type"] in ("home", "collection") else DEFAULT_IMG
        write_head(ROOT / rel, build_head(p["title"], p["desc"], p["kw"], url, img, ld=ld))
        sitemap.append((url, None, "1.0" if p["type"] == "home" else "0.8"))

    # programlar
    for slug, p in PROGRAMS.items():
        rel = f"beslenme-programlari-detay/{slug}.html"
        url = url_of(rel)
        title = f"{p['name']} | Diyetisyen Münteha Bastem"
        ld = [{"@type": "Service", "@id": url + "#hizmet", "name": p["name"], "serviceType": "Beslenme Danışmanlığı",
               "description": p["desc"], "url": url, "provider": {"@id": SITE + "/#isletme"},
               "areaServed": {"@type": "Country", "name": "Türkiye"}},
              breadcrumb([home, ("Beslenme Programları", SITE + "/beslenme-programlari"), (p["name"], url)])]
        kw = p["kw"] + [p["name"].lower(), "kişiye özel beslenme programı", "online diyetisyen"]
        write_head(ROOT / rel, build_head(title, p["desc"], kw, url, LOGO_IMG, ld=ld))
        sitemap.append((url, None, "0.9"))

    # blog sayfalama
    for f in sorted((ROOT / "blog").glob("*.html"), key=lambda x: int(x.stem)):
        n = int(f.stem)
        url = url_of(f"blog/{n}.html")
        title = f"Blog – Sayfa {n} | Sağlıklı Beslenme Yazıları – {BRAND}"
        desc = f"Diyetisyen Münteha Bastem'in sağlıklı beslenme, diyet ve besinler üzerine blog yazıları – sayfa {n}."
        canon = SITE + "/blog" if n == 1 else url
        ld = [{"@type": "CollectionPage", "@id": canon, "url": canon, "name": title, "inLanguage": "tr-TR",
               "isPartOf": {"@id": SITE + "/blog"}},
              breadcrumb([home, ("Blog", SITE + "/blog"), (f"Sayfa {n}", canon)])]
        robots = "index, follow"
        write_head(f, build_head(title, desc, PAGES["blog.html"]["kw"], canon, DEFAULT_IMG, ld=ld, robots=robots))
        if n != 1:
            sitemap.append((url, None, "0.4"))

    # blog yazıları
    for f in sorted((ROOT / "blog-detay").glob("*.html")):
        s = f.read_text(encoding="utf-8")
        m = re.search(r'<h2 class="text-color-dark line-height-4[^"]*">(.*?)</h2>(.*?)(?:<div class="col-md-4|</section>)', s, re.S)
        if not m:
            raise SystemExit(f"Yazı başlığı bulunamadı: {f}")
        name = nice_title(m.group(1))
        body = text_of(m.group(2))
        im = re.search(r'src="\.\./(app/Images/[^"]+\.(?:jpe?g|png|webp))"', s[max(0, m.start() - 800): m.start()])
        img = im.group(1) if im else DEFAULT_IMG
        dm = re.search(r"(\d{2})\.(\d{2})\.(\d{4})-", img)
        date = f"{dm.group(3)}-{dm.group(2)}-{dm.group(1)}" if dm else None
        url = url_of(f"blog-detay/{f.name}")
        title = f"{name} | {BRAND_TITLE}"
        if len(title) > 70:
            title = f"{name} | {BRAND}"
        desc = clip(body) if len(body) > 60 else clip(f"{name} hakkında bilmeniz gerekenler: faydaları, besin değeri ve sağlıklı beslenme önerileri – Diyetisyen Münteha Bastem.")
        kw = [tr_lower(name).strip("?! ")] + BLOG_KW.get(f.stem, []) + ["sağlıklı beslenme", "diyetisyen önerileri", "beslenme blogu"]
        art = {"@type": "BlogPosting", "@id": url + "#yazi", "mainEntityOfPage": url, "headline": name[:110],
               "description": desc, "image": SITE + "/" + img, "inLanguage": "tr-TR",
               "keywords": ", ".join(uniq(kw)), "articleSection": "Beslenme",
               "author": {"@type": "Person", "@id": SITE + "/#munteha-bastem", "name": BRAND, "url": SITE + "/hakkimda"},
               "publisher": {"@type": "Organization", "name": BRAND_TITLE,
                             "logo": {"@type": "ImageObject", "url": SITE + "/" + LOGO_PNG}}}
        extra = [f'<meta property="article:author" content="{BRAND}">', '<meta property="article:section" content="Beslenme">']
        if date:
            art["datePublished"] = date
            art["dateModified"] = date
            extra.insert(0, f'<meta property="article:published_time" content="{date}">')
        extra += [f'<meta property="article:tag" content="{esc(k)}">' for k in BLOG_KW.get(f.stem, [])[:4]]
        ld = [art, breadcrumb([home, ("Blog", SITE + "/blog"), (name, url)])]
        write_head(f, build_head(title, desc, kw, url, img, og_type="article", extra=extra, ld=ld))
        sitemap.append((url, date, "0.7"))

    # sitemap.xml ve robots.txt
    rows = []
    for u, d, pr in sitemap:
        lm = f"<lastmod>{d}</lastmod>" if d else ""
        rows.append(f"  <url><loc>{u}</loc>{lm}<priority>{pr}</priority></url>")
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(rows) + "\n</urlset>\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(
        "User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: " + SITE + "/sitemap.xml\n", encoding="utf-8")
    missing = [f.stem for f in (ROOT / "blog-detay").glob("*.html") if f.stem not in BLOG_KW]
    print(f"{len(sitemap)} adres sitemap'e yazıldı. Ek anahtar kelimesi olmayan yazılar: {missing or 'yok'}")


if __name__ == "__main__":
    main()
