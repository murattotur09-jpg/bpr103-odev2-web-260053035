import confetti from "canvas-confetti";
import { DEPOLAMA } from "./config.js";
import { urunleriGetir, siparisOlustur, siparisGetir } from "./api.js";
import { dovizKurlariniGetir } from "./doviz.js";
import {
  urunKartlariniCiz,
  sepetiCiz,
  hataListesiCiz,
  siparisOnayiCiz,
  takipSonucuCiz
} from "./ekran.js";

function sepetOku() {
  try {
    const ham = localStorage.getItem(DEPOLAMA.SEPET);
    return ham ? JSON.parse(ham) : [];
  } catch {
    return [];
  }
}

function sepetKaydet(sepet) {
  localStorage.setItem(DEPOLAMA.SEPET, JSON.stringify(sepet));
}

export function musteriBaslat() {
  const kategorilerEl = document.getElementById("musteri-kategoriler");
  const aramaForm = document.getElementById("musteri-arama-form");
  const aramaInput = document.getElementById("musteri-arama-input");
  const araBtn = document.getElementById("musteri-ara-btn");
  const vejetaryenCheck = document.getElementById("filtre-vejetaryen");
  const stoktaCheck = document.getElementById("filtre-stokta");
  const siralaArtanBtn = document.getElementById("sirala-artan-btn");
  const siralaAzalanBtn = document.getElementById("sirala-azalan-btn");
  const dovizBilgiEl = document.getElementById("doviz-bilgi");
  const istekYoluEl = document.getElementById("istek-yolu");
  const durumMesajEl = document.getElementById("musteri-durum-mesaj");
  const urunListesiEl = document.getElementById("musteri-urun-listesi");

  const sepetListesiEl = document.getElementById("sepet-listesi");
  const sepetToplamEl = document.getElementById("sepet-toplam-bilgi");
  const siparisForm = document.getElementById("siparis-gonder-form");
  const siparisMasaInput = document.getElementById("siparis-masa-no");
  const siparisBtn = document.getElementById("siparis-gonder-btn");
  const siparisHatalarEl = document.getElementById("siparis-hata-listesi");
  const siparisOnayEl = document.getElementById("siparis-onay-kutusu");

  const takipForm = document.getElementById("takip-form");
  const takipIdInput = document.getElementById("takip-siparis-id");
  const takipBtn = document.getElementById("takip-sorgula-btn");
  const takipSonucEl = document.getElementById("takip-sonuc");

  const filtre = {
    kategori: "",
    ara: "",
    vejetaryen: false,
    stokta: false,
    sirala: ""
  };

  let tumUrunler = [];
  let kurlar = null;
  let sepet = sepetOku();

  const sonSiparis = localStorage.getItem(DEPOLAMA.SON_SIPARIS);
  if (sonSiparis) {
    takipIdInput.value = sonSiparis;
  }

  async function ilkYukleme() {
    durumMesajEl.textContent = "Yükleniyor...";
    urunListesiEl.textContent = "";
    const urunSorgu = urunleriGetir();
    istekYoluEl.textContent = `İstek: ${urunSorgu.yol}`;

    try {
      const [urunler, dovizSonuc] = await Promise.all([
        urunSorgu.istek,
        dovizKurlariniGetir()
      ]);

      tumUrunler = urunler;
      kurlar = dovizSonuc;

      if (kurlar) {
        dovizBilgiEl.textContent = `Döviz kurları tarihi: ${kurlar.tarih} (Frankfurter API)`;
      } else {
        dovizBilgiEl.textContent = "Döviz kurları şu an alınamıyor.";
      }

      if (urunler.length === 0) {
        durumMesajEl.textContent = "Aradığınız özelliklerde ürün bulunamadı.";
      } else {
        durumMesajEl.textContent = "";
        urunKartlariniCiz(urunListesiEl, urunler, kurlar);
      }

      sepetiCiz(sepetListesiEl, sepetToplamEl, sepet, tumUrunler);
    } catch (hata) {
      durumMesajEl.textContent = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
    }
  }

  async function filtreliGetir() {
    durumMesajEl.textContent = "Yükleniyor...";
    araBtn.disabled = true;
    const sonucSorgu = urunleriGetir(filtre);
    istekYoluEl.textContent = `İstek: ${sonucSorgu.yol}`;

    try {
      const urunler = await sonucSorgu.istek;
      urunListesiEl.textContent = "";
      if (urunler.length === 0) {
        durumMesajEl.textContent = "Aradığınız özelliklerde ürün bulunamadı.";
      } else {
        durumMesajEl.textContent = "";
        urunKartlariniCiz(urunListesiEl, urunler, kurlar);
      }
    } catch (hata) {
      urunListesiEl.textContent = "";
      durumMesajEl.textContent = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
    } finally {
      araBtn.disabled = false;
    }
  }

  kategorilerEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-kategori]");
    if (!btn) return;
    filtre.kategori = btn.dataset.kategori;
    for (const b of kategorilerEl.querySelectorAll("button")) {
      b.classList.toggle("secili", b === btn);
    }
    filtreliGetir();
  });

  aramaForm.addEventListener("submit", (e) => {
    e.preventDefault();
    filtre.ara = aramaInput.value.trim();
    filtreliGetir();
  });

  vejetaryenCheck.addEventListener("change", () => {
    filtre.vejetaryen = vejetaryenCheck.checked;
    filtreliGetir();
  });

  stoktaCheck.addEventListener("change", () => {
    filtre.stokta = stoktaCheck.checked;
    filtreliGetir();
  });

  siralaArtanBtn.addEventListener("click", () => {
    filtre.sirala = filtre.sirala === "fiyat-artan" ? "" : "fiyat-artan";
    siralaArtanBtn.classList.toggle("secili", filtre.sirala === "fiyat-artan");
    siralaAzalanBtn.classList.remove("secili");
    filtreliGetir();
  });

  siralaAzalanBtn.addEventListener("click", () => {
    filtre.sirala = filtre.sirala === "fiyat-azalan" ? "" : "fiyat-azalan";
    siralaAzalanBtn.classList.toggle("secili", filtre.sirala === "fiyat-azalan");
    siralaArtanBtn.classList.remove("secili");
    filtreliGetir();
  });

  urunListesiEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-urun-id]");
    if (!btn || btn.disabled) return;
    const urunId = Number(btn.dataset.urunId);
    const mevcut = sepet.find((k) => k.urunId === urunId);
    if (mevcut) {
      if (mevcut.adet >= 10) return;
      sepet = sepet.map((k) => (k.urunId === urunId ? { ...k, adet: k.adet + 1 } : k));
    } else {
      sepet = [...sepet, { urunId, adet: 1 }];
    }
    sepetKaydet(sepet);
    sepetiCiz(sepetListesiEl, sepetToplamEl, sepet, tumUrunler);
  });

  sepetListesiEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-islem]");
    if (!btn) return;
    const urunId = Number(btn.dataset.urunId);
    const islem = btn.dataset.islem;

    if (islem === "artir") {
      sepet = sepet.map((k) =>
        k.urunId === urunId && k.adet < 10 ? { ...k, adet: k.adet + 1 } : k
      );
    } else if (islem === "azalt") {
      const hedef = sepet.find((k) => k.urunId === urunId);
      if (hedef && hedef.adet <= 1) {
        sepet = sepet.filter((k) => k.urunId !== urunId);
      } else {
        sepet = sepet.map((k) => (k.urunId === urunId ? { ...k, adet: k.adet - 1 } : k));
      }
    } else if (islem === "cikar") {
      sepet = sepet.filter((k) => k.urunId !== urunId);
    }

    sepetKaydet(sepet);
    sepetiCiz(sepetListesiEl, sepetToplamEl, sepet, tumUrunler);
  });

  siparisForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    siparisHatalarEl.textContent = "";
    siparisOnayEl.classList.add("gizli");

    const siparisVerisi = {
      masaNo: Number(siparisMasaInput.value),
      kalemler: sepet.map((k) => ({ urunId: Number(k.urunId), adet: Number(k.adet) }))
    };

    siparisBtn.disabled = true;
    try {
      const sonuc = await siparisOlustur(siparisVerisi);
      siparisOnayiCiz(siparisOnayEl, sonuc);
      sepet = [];
      sepetKaydet(sepet);
      sepetiCiz(sepetListesiEl, sepetToplamEl, sepet, tumUrunler);
      localStorage.setItem(DEPOLAMA.SON_SIPARIS, String(sonuc.id));
      takipIdInput.value = String(sonuc.id);
      confetti({ particleCount: 90, spread: 65, origin: { y: 0.6 } });
    } catch (hata) {
      const mesaj = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
      hataListesiCiz(siparisHatalarEl, mesaj, hata.ayrintilar);
    } finally {
      siparisBtn.disabled = false;
    }
  });

  takipForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = Number(takipIdInput.value);
    takipSonucEl.textContent = "Yükleniyor...";
    takipBtn.disabled = true;
    try {
      const siparis = await siparisGetir(id);
      takipSonucuCiz(takipSonucEl, siparis);
    } catch (hata) {
      takipSonucEl.textContent = hata.durumKodu
        ? hata.message
        : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
    } finally {
      takipBtn.disabled = false;
    }
  });

  ilkYukleme();

  return {
    yenile: ilkYukleme
  };
}
