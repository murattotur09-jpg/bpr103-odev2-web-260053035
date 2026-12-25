import { KATEGORI_ETIKETLERI, DURUM_ETIKETLERI } from "./config.js";

function fiyatMetni(tl, kurlar) {
  if (!kurlar) {
    return `${tl} TL`;
  }
  const eur = (tl * kurlar.eur).toFixed(2).replace(".", ",");
  const usd = (tl * kurlar.usd).toFixed(2).replace(".", ",");
  return `${tl} TL · ≈ ${eur} € · ≈ ${usd} $`;
}

export function urunKartlariniCiz(kapsayici, urunler, kurlar) {
  kapsayici.textContent = "";

  for (const urun of urunler) {
    const kart = document.createElement("article");
    kart.classList.add("urun-karti");
    if (!urun.stokta) {
      kart.classList.add("stok-yok");
    }

    const baslik = document.createElement("h3");
    baslik.textContent = urun.ad;

    const etiketSatir = document.createElement("div");
    etiketSatir.classList.add("etiket-satir");

    const katEtiket = document.createElement("span");
    katEtiket.classList.add("etiket");
    katEtiket.textContent = KATEGORI_ETIKETLERI[urun.kategori] || urun.kategori;
    etiketSatir.append(katEtiket);

    if (urun.vejetaryen) {
      const vej = document.createElement("span");
      vej.classList.add("etiket", "etiket-vej");
      vej.textContent = "Vejetaryen";
      etiketSatir.append(vej);
    }

    if (!urun.stokta) {
      const tukendi = document.createElement("span");
      tukendi.classList.add("etiket", "etiket-tukendi");
      tukendi.textContent = "Tükendi";
      etiketSatir.append(tukendi);
    }

    const aciklama = document.createElement("p");
    aciklama.classList.add("urun-aciklama");
    aciklama.textContent = urun.aciklama;

    const fiyat = document.createElement("p");
    fiyat.classList.add("urun-fiyat");
    fiyat.textContent = fiyatMetni(urun.fiyat, kurlar);

    const ekleBtn = document.createElement("button");
    ekleBtn.type = "button";
    ekleBtn.classList.add("btn", "btn-birincil");
    ekleBtn.textContent = urun.stokta ? "Sepete ekle" : "Tükendi";
    ekleBtn.disabled = !urun.stokta;
    ekleBtn.dataset.urunId = String(urun.id);

    kart.append(baslik, etiketSatir, aciklama, fiyat, ekleBtn);
    kapsayici.append(kart);
  }
}

export function sepetiCiz(kapsayici, toplamEl, sepet, tumUrunler) {
  kapsayici.textContent = "";

  if (sepet.length === 0) {
    const bos = document.createElement("p");
    bos.textContent = "Sepetiniz boş.";
    kapsayici.append(bos);
    toplamEl.textContent = "Bilgi amaçlı toplam: 0 TL";
    return;
  }

  let bilgiToplam = 0;

  for (const kalem of sepet) {
    const urun = tumUrunler.find((u) => u.id === kalem.urunId);
    const ad = urun ? urun.ad : `Ürün #${kalem.urunId}`;
    const birimFiyat = urun ? urun.fiyat : 0;
    const araToplam = birimFiyat * kalem.adet;
    bilgiToplam += araToplam;

    const satir = document.createElement("div");
    satir.classList.add("sepet-satir");

    const ust = document.createElement("div");
    ust.classList.add("sepet-ust");
    const adSpan = document.createElement("span");
    adSpan.textContent = ad;
    const fiyatSpan = document.createElement("span");
    fiyatSpan.textContent = `${araToplam} TL`;
    ust.append(adSpan, fiyatSpan);

    const alt = document.createElement("div");
    alt.classList.add("sepet-alt");

    const adetGrup = document.createElement("div");
    adetGrup.classList.add("adet-grup");

    const azaltBtn = document.createElement("button");
    azaltBtn.type = "button";
    azaltBtn.classList.add("kucuk-btn");
    azaltBtn.textContent = "−";
    azaltBtn.dataset.islem = "azalt";
    azaltBtn.dataset.urunId = String(kalem.urunId);

    const adetSpan = document.createElement("span");
    adetSpan.textContent = String(kalem.adet);

    const artirBtn = document.createElement("button");
    artirBtn.type = "button";
    artirBtn.classList.add("kucuk-btn");
    artirBtn.textContent = "+";
    artirBtn.dataset.islem = "artir";
    artirBtn.dataset.urunId = String(kalem.urunId);

    adetGrup.append(azaltBtn, adetSpan, artirBtn);

    const cikarBtn = document.createElement("button");
    cikarBtn.type = "button";
    cikarBtn.classList.add("kucuk-btn");
    cikarBtn.textContent = "Çıkar";
    cikarBtn.dataset.islem = "cikar";
    cikarBtn.dataset.urunId = String(kalem.urunId);

    alt.append(adetGrup, cikarBtn);
    satir.append(ust, alt);
    kapsayici.append(satir);
  }

  toplamEl.textContent = `Bilgi amaçlı toplam: ${bilgiToplam} TL`;
}

export function hataListesiCiz(listeEl, anaMesaj, ayrintilar = []) {
  listeEl.textContent = "";
  const satirlar = ayrintilar.length > 0 ? ayrintilar : [anaMesaj];
  for (const mesaj of satirlar) {
    const li = document.createElement("li");
    li.textContent = mesaj;
    listeEl.append(li);
  }
}

export function siparisOnayiCiz(kutuEl, siparis) {
  kutuEl.textContent = "";
  kutuEl.classList.remove("gizli");

  const baslik = document.createElement("h3");
  baslik.textContent = `Sipariş #${siparis.id} alındı`;

  const detay = document.createElement("p");
  detay.textContent = `Masa ${siparis.masaNo} · Durum: ${DURUM_ETIKETLERI[siparis.durum] || siparis.durum}`;

  const kalemListe = document.createElement("ul");
  for (const k of siparis.kalemler) {
    const li = document.createElement("li");
    li.textContent = `${k.ad} × ${k.adet} = ${k.araToplam} TL`;
    kalemListe.append(li);
  }

  const toplam = document.createElement("p");
  toplam.classList.add("kalin");
  toplam.textContent = `Kesin Toplam (Sunucu): ${siparis.toplam} TL`;

  kutuEl.append(baslik, detay, kalemListe, toplam);
}

export function takipSonucuCiz(kapsayici, siparis) {
  kapsayici.textContent = "";

  const kart = document.createElement("div");
  kart.classList.add("takip-kart");

  const baslik = document.createElement("p");
  baslik.classList.add("kalin");
  baslik.textContent = `Sipariş #${siparis.id} (Masa ${siparis.masaNo})`;

  const rozet = document.createElement("span");
  rozet.classList.add("durum-rozet", `durum-${siparis.durum}`);
  rozet.textContent = DURUM_ETIKETLERI[siparis.durum] || siparis.durum;

  const toplam = document.createElement("p");
  toplam.textContent = `Toplam: ${siparis.toplam} TL`;

  kart.append(baslik, rozet, toplam);
  kapsayici.append(kart);
}

export function istatistikleriCiz(kapsayici, veri) {
  kapsayici.textContent = "";

  const kartVerileri = [
    { baslik: "Toplam Ürün", deger: String(veri.urunSayisi) },
    { baslik: "Ortalama Fiyat", deger: `${veri.ortalamaFiyat} TL` },
    { baslik: "Stokta Olmayan", deger: String(veri.stoktaOlmayan) }
  ];

  for (const [kat, sayi] of Object.entries(veri.kategoriler)) {
    kartVerileri.push({
      baslik: KATEGORI_ETIKETLERI[kat] || kat,
      deger: String(sayi)
    });
  }

  for (const oge of kartVerileri) {
    const kart = document.createElement("article");
    kart.classList.add("istatistik-kart");
    const etiket = document.createElement("p");
    etiket.classList.add("istatistik-etiket");
    etiket.textContent = oge.baslik;
    const deger = document.createElement("p");
    deger.classList.add("istatistik-deger");
    deger.textContent = oge.deger;
    kart.append(etiket, deger);
    kapsayici.append(kart);
  }
}

export function yonetimUrunleriniCiz(kapsayici, urunler) {
  kapsayici.textContent = "";

  for (const urun of urunler) {
    const satir = document.createElement("div");
    satir.classList.add("yonetim-satir");

    const bilgi = document.createElement("div");
    const ad = document.createElement("p");
    ad.classList.add("kalin");
    ad.textContent = `${urun.ad} (${urun.fiyat} TL)`;

    const alt = document.createElement("p");
    alt.classList.add("kucuk-bilgi");
    const katAd = KATEGORI_ETIKETLERI[urun.kategori] || urun.kategori;
    const stokText = urun.stokta ? "Stokta" : "Tükendi";
    alt.textContent = `${katAd} · ${stokText}`;

    bilgi.append(ad, alt);

    const butonlar = document.createElement("div");
    butonlar.classList.add("buton-satir");

    const duzenleBtn = document.createElement("button");
    duzenleBtn.type = "button";
    duzenleBtn.classList.add("kucuk-btn");
    duzenleBtn.textContent = "Düzenle";
    duzenleBtn.dataset.islem = "duzenle";
    duzenleBtn.dataset.id = String(urun.id);

    const silBtn = document.createElement("button");
    silBtn.type = "button";
    silBtn.classList.add("kucuk-btn", "tehlike-btn");
    silBtn.textContent = "Sil";
    silBtn.dataset.islem = "sil";
    silBtn.dataset.id = String(urun.id);

    butonlar.append(duzenleBtn, silBtn);
    satir.append(bilgi, butonlar);
    kapsayici.append(satir);
  }
}

export function yonetimSiparisleriniCiz(kapsayici, siparisler) {
  kapsayici.textContent = "";

  for (const s of siparisler) {
    const kart = document.createElement("article");
    kart.classList.add("yonetim-satir");

    const bilgi = document.createElement("div");
    const baslik = document.createElement("p");
    baslik.classList.add("kalin");
    const saat = new Date(s.olusturmaTarihi).toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit"
    });
    baslik.textContent = `Sipariş #${s.id} · Masa ${s.masaNo} · ${s.toplam} TL · ${saat}`;

    const kalemMetin = document.createElement("p");
    kalemMetin.classList.add("kucuk-bilgi");
    kalemMetin.textContent = s.kalemler.map((k) => `${k.ad} (${k.adet})`).join(", ");

    const rozet = document.createElement("span");
    rozet.classList.add("durum-rozet", `durum-${s.durum}`);
    rozet.textContent = DURUM_ETIKETLERI[s.durum] || s.durum;

    bilgi.append(baslik, kalemMetin, rozet);

    const butonlar = document.createElement("div");
    butonlar.classList.add("buton-satir");

    if (s.durum === "hazirlaniyor") {
      const hazirBtn = document.createElement("button");
      hazirBtn.type = "button";
      hazirBtn.classList.add("kucuk-btn");
      hazirBtn.textContent = "Hazır";
      hazirBtn.dataset.islem = "hazir";
      hazirBtn.dataset.id = String(s.id);
      butonlar.append(hazirBtn);

      const iptalBtn = document.createElement("button");
      iptalBtn.type = "button";
      iptalBtn.classList.add("kucuk-btn", "tehlike-btn");
      iptalBtn.textContent = "İptal et";
      iptalBtn.dataset.islem = "iptal";
      iptalBtn.dataset.id = String(s.id);
      butonlar.append(iptalBtn);
    } else if (s.durum === "hazir") {
      const teslimBtn = document.createElement("button");
      teslimBtn.type = "button";
      teslimBtn.classList.add("kucuk-btn");
      teslimBtn.textContent = "Teslim edildi";
      teslimBtn.dataset.islem = "teslim-edildi";
      teslimBtn.dataset.id = String(s.id);
      butonlar.append(teslimBtn);
    }

    kart.append(bilgi, butonlar);
    kapsayici.append(kart);
  }
}
