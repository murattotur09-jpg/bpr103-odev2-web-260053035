import { API_ADRESI } from "./config.js";

async function istekGonder(yol, secenekler = {}) {
  const ayarlar = {
    ...secenekler,
    headers: {
      ...(secenekler.body ? { "Content-Type": "application/json" } : {}),
      ...(secenekler.headers || {})
    }
  };

  const cevap = await fetch(`${API_ADRESI}${yol}`, ayarlar);

  if (cevap.status === 204) {
    return null;
  }

  let veri = {};
  try {
    veri = await cevap.json();
  } catch {
    veri = {};
  }

  if (!cevap.ok) {
    const hata = new Error(veri.hata || "Sunucu hatası oluştu.");
    hata.durumKodu = cevap.status;
    hata.ayrintilar = veri.ayrintilar || [];
    throw hata;
  }

  return veri;
}

export function urunleriGetir(filtreler = {}) {
  const parametreler = new URLSearchParams();
  if (filtreler.kategori) parametreler.append("kategori", filtreler.kategori);
  if (filtreler.ara) parametreler.append("ara", filtreler.ara);
  if (filtreler.vejetaryen) parametreler.append("vejetaryen", "true");
  if (filtreler.stokta) parametreler.append("stokta", "true");
  if (filtreler.sirala) parametreler.append("sirala", filtreler.sirala);

  const sorgu = parametreler.toString();
  const yol = sorgu ? `/api/urunler?${sorgu}` : "/api/urunler";
  return { yol, istek: istekGonder(yol) };
}

export function istatistikleriGetir() {
  return istekGonder("/api/urunler/istatistik");
}

export function urunEkle(urun) {
  return istekGonder("/api/urunler", {
    method: "POST",
    body: JSON.stringify(urun)
  });
}

export function urunGuncelle(id, urun) {
  return istekGonder(`/api/urunler/${id}`, {
    method: "PUT",
    body: JSON.stringify(urun)
  });
}

export function urunSil(id) {
  return istekGonder(`/api/urunler/${id}`, {
    method: "DELETE"
  });
}

export function siparisleriGetir(durum = "") {
  const parametreler = new URLSearchParams();
  if (durum) parametreler.append("durum", durum);
  const sorgu = parametreler.toString();
  const yol = sorgu ? `/api/siparisler?${sorgu}` : "/api/siparisler";
  return istekGonder(yol);
}

export function siparisGetir(id) {
  return istekGonder(`/api/siparisler/${id}`);
}

export function siparisOlustur(siparisVerisi) {
  return istekGonder("/api/siparisler", {
    method: "POST",
    body: JSON.stringify(siparisVerisi)
  });
}

export function siparisDurumGuncelle(id, durum) {
  return istekGonder(`/api/siparisler/${id}`, {
    method: "PUT",
    body: JSON.stringify({ durum })
  });
}

export function siparisIptal(id) {
  return istekGonder(`/api/siparisler/${id}`, {
    method: "DELETE"
  });
}
