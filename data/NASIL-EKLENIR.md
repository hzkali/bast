# Tarif ve besin nasıl eklenir?

Bu klasördeki iki dosya sitenin **Tarifler** ve **Kalori Cetveli** sayfalarını besler.
Kod bilmeden GitHub üzerinden düzenleyebilirsiniz. Kaydettiğinizde Vercel siteyi
kendiliğinden yeniden oluşturur (1–2 dakika).

## GitHub'da düzenleme

1. GitHub'da depoyu açın → `data` klasörü → dosyaya tıklayın.
2. Sağ üstteki **kalem** simgesine (Edit) basın.
3. Değişikliği yapın → alttaki **Commit changes** düğmesine basın.
4. Vercel'de yeni dağıtım "Ready" olunca site güncellenmiş olur.
   Dağıtım **Error** verirse, hata kaydında hangi kaydın hatalı olduğu Türkçe yazar;
   site bu arada eski hâliyle açık kalır.

> JSON kuralları: metinler çift tırnak içinde, kayıtlar arasında virgül var,
> **son kayıttan sonra virgül yok**. Emin olamazsanız var olan bir kaydı kopyalayıp değiştirin.

## Yeni besin (`besinler.json`)

`"besinler": [ ... ]` listesinin sonuna ekleyin:

```json
{
  "id": 218,
  "slug": "karabugday",
  "ad": "Karabuğday",
  "kategori": "Tahıl-Bakliyat",
  "kalori": 343, "protein": 13.3, "karbonhidrat": 71.5, "yag": 3.4, "lif": 10,
  "birimler": { "yemekKasigi": 12, "suBardagi": 170, "porsiyon": 60 }
}
```

- `id`: listede kullanılmamış bir sayı (en büyük id + 1).
- `slug`: adres için Türkçe karaktersiz, küçük harf, boşluk yerine tire. Sayfa adresi `/kalori-cetveli/karabugday` olur.
- `kategori`: `kategoriler` listesindeki adlardan biri, aynen yazılmalı.
- Değerler **100 g** içindir. `birimler` gram karşılığıdır; olmayan birimi yazmayın
  (`adet`, `yemekKasigi`, `tatliKasigi`, `suBardagi`, `porsiyon`).
- Değerler diyetisyen tarafından kontrol edilmelidir.

## Yeni tarif (`tarifler.json`)

`"tarifler": [ ... ]` listesinin sonuna ekleyin:

```json
{
  "id": 11,
  "slug": "yesil-mercimek-salatasi",
  "baslik": "Yeşil Mercimek Salatası",
  "gorsel": "resim/tarifler/yesil-mercimek-salatasi.jpg",
  "kisaAciklama": "Bir iki cümlelik özet.",
  "hazirlamaSuresi": 15,
  "pisirmeSuresi": 25,
  "porsiyon": 4,
  "kategori": "Salata",
  "etiketler": ["Vegan", "Glutensiz"],
  "malzemeler": [
    { "besinId": 109, "miktar": 2, "birim": "suBardagi" },
    { "besinId": null, "ad": "Tuz, karabiber", "miktar": null, "birim": null }
  ],
  "yapilis": ["Birinci adım.", "İkinci adım."],
  "diyetisyenNotu": "Kısa bir not."
}
```

- `besinId`: `besinler.json` içindeki besinin `id` değeri. Kalori ve besin değerleri
  bu malzemelerden **otomatik** hesaplanır. Listede olmayan bir malzemeyi önce besin olarak ekleyin.
- Baharat gibi hesaba girmeyen malzemeler için `besinId: null` ve `ad` kullanın.
- `birim`: `g`, `adet`, `yemekKasigi`, `tatliKasigi`, `suBardagi`, `porsiyon` (besinde tanımlı olmalı).
- `kategori`: Kahvaltı, Ara öğün, Ana yemek, Çorba, Salata, Tatlı.
- `etiketler`: Glutensiz, Vegan, Yüksek protein, Düşük kalori.
  Öneri: *Düşük kalori* = porsiyon başına ≤ 200 kcal, *Yüksek protein* = porsiyon başına ≥ 20 g protein.
- `gorsel`: görseli `resim/tarifler/` klasörüne yükleyin (yatay, en az 1200 px, .jpg veya .webp).
  Boş bırakırsanız (`""`) kategoriye göre renkli bir kapak gösterilir.
- "En yeni" sıralaması ve ana sayfadaki son 3 tarif `id` değerine göredir: yeni tarife her zaman en büyük `id` + 1 verin.
