import {
  urunleriGetir,
  istatistikleriGetir,
  urunEkle,
  urunGuncelle,
  urunSil,
  siparisleriGetir,
  siparisDurumGuncelle,
  siparisIptal
} from "./api.js";
import {
  istatistikleriCiz,
  yonetimUrunleriniCiz,
  yonetimSiparisleriniCiz,
  hataListesiCiz
} from "./ekran.js";

export function yonetimBaslat(onUrunDegisti) {
  const istatistikDurumEl = document.getElementById("istatistik-durum");
  const istatistikKartlariEl = document.getElementById("istatistik-kartlari");

  const formBaslikEl = document.getElementById("urun-form-baslik");
  const form = document.getElementById("urun-yonetim-form");
  const formHatalarEl = document.getElementById("urun-form-hatalar");
  const formBasariEl = document.getElementById("urun-form-basari");
  const adEl = document.getElementById("urun-ad");
  const kategoriEl = document.getElementById("urun-kategori");
  const fiyatEl = document.getElementById("urun-fiyat");
  const aciklamaEl = document.getElementById("urun-aciklama");
  const vejetaryenEl = document.getElementById("urun-vejetaryen");
  const stoktaEl = document.getElementById("urun-stokta");
  const kaydetBtn = document.getElementById("urun-kaydet-btn");
  const vazgecBtn = document.getElementById("urun-vazgec-btn");

  const urunDurumEl = document.getElementById("yonetim-urun-durum");
  const urunListesiEl = document.getElementById("yonetim-urun-listesi");

  const siparisDurumFiltreler = document.getElementById("siparis-durum-filtreler");
  const siparisYenileBtn = document.getElementById("siparis-yenile-btn");
  const siparisDurumEl = document.getElementById("yonetim-siparis-durum");
  const siparisListesiEl = document.getElementById("yonetim-siparis-listesi");

  let duzenlenenId = null;
  let urunler = [];
  let seciliDurum = "";

  function formuSifirla() {
    duzenlenenId = null;
    form.reset();
    vejetaryenEl.checked = true;
    stoktaEl.checked = true;
    formBaslikEl.textContent = "Yeni Ürün Ekle";
    kaydetBtn.textContent = "Ekle";
    vazgecBtn.classList.add("gizli");
    formHatalarEl.textContent = "";
  }

  async function istatistikYukle() {
    istatistikDurumEl.textContent = "Yükleniyor...";
    try {
      const veri = await istatistikleriGetir();
      istatistikDurumEl.textContent = "";
      istatistikleriCiz(istatistikKartlariEl, veri);
    } catch (hata) {
      istatistikKartlariEl.textContent = "";
      istatistikDurumEl.textContent = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
    }
  }

  async function urunleriYukle() {
    urunDurumEl.textContent = "Yükleniyor...";
    try {
      urunler = await urunleriGetir().istek;
      if (urunler.length === 0) {
        urunListesiEl.textContent = "";
        urunDurumEl.textContent = "Henüz ürün yok.";
      } else {
        urunDurumEl.textContent = "";
        yonetimUrunleriniCiz(urunListesiEl, urunler);
      }
    } catch (hata) {
      urunListesiEl.textContent = "";
      urunDurumEl.textContent = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
    }
  }

  async function siparisleriYukle() {
    siparisDurumEl.textContent = "Yükleniyor...";
    siparisYenileBtn.disabled = true;
    try {
      const siparisler = await siparisleriGetir(seciliDurum);
      if (siparisler.length === 0) {
        siparisListesiEl.textContent = "";
        siparisDurumEl.textContent = "Henüz sipariş yok.";
      } else {
        siparisDurumEl.textContent = "";
        yonetimSiparisleriniCiz(siparisListesiEl, siparisler);
      }
    } catch (hata) {
      siparisListesiEl.textContent = "";
      siparisDurumEl.textContent = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
    } finally {
      siparisYenileBtn.disabled = false;
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formHatalarEl.textContent = "";
    formBasariEl.textContent = "";

    const urunVerisi = {
      ad: adEl.value,
      kategori: kategoriEl.value,
      fiyat: Number(fiyatEl.value),
      aciklama: aciklamaEl.value,
      vejetaryen: vejetaryenEl.checked,
      stokta: stoktaEl.checked
    };

    kaydetBtn.disabled = true;
    try {
      if (duzenlenenId === null) {
        await urunEkle(urunVerisi);
        formBasariEl.textContent = "Ürün başarıyla eklendi.";
      } else {
        await urunGuncelle(duzenlenenId, urunVerisi);
        formBasariEl.textContent = "Ürün başarıyla güncellendi.";
      }
      formuSifirla();
      await Promise.all([urunleriYukle(), istatistikYukle()]);
      if (onUrunDegisti) onUrunDegisti();
    } catch (hata) {
      const mesaj = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
      hataListesiCiz(formHatalarEl, mesaj, hata.ayrintilar);
    } finally {
      kaydetBtn.disabled = false;
    }
  });

  vazgecBtn.addEventListener("click", formuSifirla);

  urunListesiEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-islem]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const islem = btn.dataset.islem;

    if (islem === "duzenle") {
      const urun = urunler.find((u) => u.id === id);
      if (!urun) return;
      duzenlenenId = urun.id;
      adEl.value = urun.ad;
      kategoriEl.value = urun.kategori;
      fiyatEl.value = String(urun.fiyat);
      aciklamaEl.value = urun.aciklama;
      vejetaryenEl.checked = urun.vejetaryen;
      stoktaEl.checked = urun.stokta;
      formBaslikEl.textContent = `Ürünü Düzenle (#${urun.id})`;
      kaydetBtn.textContent = "Güncelle";
      vazgecBtn.classList.remove("gizli");
      formHatalarEl.textContent = "";
      formBasariEl.textContent = "";
    } else if (islem === "sil") {
      if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;
      btn.disabled = true;
      try {
        await urunSil(id);
        formBasariEl.textContent = "Ürün silindi.";
        await Promise.all([urunleriYukle(), istatistikYukle()]);
        if (onUrunDegisti) onUrunDegisti();
      } catch (hata) {
        hataListesiCiz(formHatalarEl, hata.message, hata.ayrintilar);
      } finally {
        btn.disabled = false;
      }
    }
  });

  siparisDurumFiltreler.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-durum]");
    if (!btn) return;
    seciliDurum = btn.dataset.durum;
    for (const b of siparisDurumFiltreler.querySelectorAll("button")) {
      b.classList.toggle("secili", b === btn);
    }
    siparisleriYukle();
  });

  siparisYenileBtn.addEventListener("click", siparisleriYukle);

  siparisListesiEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-islem]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const islem = btn.dataset.islem;
    btn.disabled = true;

    try {
      if (islem === "iptal") {
        await siparisIptal(id);
      } else {
        await siparisDurumGuncelle(id, islem);
      }
      await siparisleriYukle();
    } catch (hata) {
      siparisDurumEl.textContent = hata.message;
    } finally {
      btn.disabled = false;
    }
  });

  return {
    yukle: async () => {
      await Promise.all([istatistikYukle(), urunleriYukle(), siparisleriYukle()]);
    }
  };
}
