# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Murat Totur
- Öğrenci No: 260053035
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: murattotur09-jpg
- GitHub Repo Linki: https://github.com/murattotur09-jpg/bpr103-odev2-api-260053035, https://github.com/murattotur09-jpg/bpr103-odev2-web-260053035
- Yayın Adresi (Ön Yüz): https://murattotur09-jpg.github.io/bpr103-odev2-web-260053035/
- API Adresi: https://bpr103-odev2-api-260053035.onrender.com

## Özellikler

- **Müşteri Sekmesi:** Sunucudan canlı ürün listesi, Frankfurter API ile eş zamanlı (`Promise.all`) EUR/USD fiyat dönüşümü, API tabanlı kategori/arama/vejetaryen/stok/sıralama filtreleri, `localStorage` destekli sepet (`odev2-sepet`), sipariş oluşturma (`canvas-confetti` kutlaması) ve sipariş durumu takibi.
- **Yönetim Sekmesi:** İstatistik kartları, ürün ekleme/düzenleme/silme (`POST`/`PUT`/`DELETE`), sipariş durum paneli (`?durum=` filtresi, ileri geçiş butonları ve iptal).
- **Ekran Durumları:** Tüm API alanlarında yükleniyor, hata, boş sonuç ve başarılı durumları.

## Kullanılan Teknolojiler ve Paketler

- **Ön Yüz:** Vanilla JavaScript, Vite (`base: "./"`, `outDir: "docs"`), HTML5, CSS3.
- **npm Paketi:** `canvas-confetti` — Sipariş sunucuda başarıyla oluşturulduğunda ekranda kutlama konfetisi gösterir.
- **Dış API:** Frankfurter API v1 (`https://www.frankfurter.dev/`), kullanılan uç nokta: `https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD`.

## Yerel Kurulum ve Derleme

```bash
npm install
npm run dev
npm run build
```

`npm run build` komutu GitHub Pages için `docs/` klasörünü üretir.

## Bilinen Sınırlar

Render'ın ücretsiz planında sunucu 15 dakika istek almadığında uyku moduna geçer ve yeniden uyandığında ilk cevap 30–60 saniye sürebilir. Ayrıca ücretsiz planda dosya sistemi kalıcı olmadığı için sunucu uyuyup uyandığında veya yeniden başlatıldığında (`Manual Deploy`) `urunler.json` ve `siparisler.json` dosyalarında çalışma zamanında yapılan değişiklikler sıfırlanır.

*(Ekran görüntülerini `ekran-goruntuleri/` klasörüne ekleyiniz.)*
