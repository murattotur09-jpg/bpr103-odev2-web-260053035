export async function dovizKurlariniGetir() {
  try {
    const parametreler = new URLSearchParams({
      base: "TRY",
      symbols: "EUR,USD"
    });
    const cevap = await fetch(`https://api.frankfurter.dev/v1/latest?${parametreler.toString()}`);
    if (!cevap.ok) {
      return null;
    }
    const veri = await cevap.json();
    if (!veri || !veri.rates) {
      return null;
    }
    return {
      tarih: veri.date,
      eur: veri.rates.EUR,
      usd: veri.rates.USD
    };
  } catch {
    return null;
  }
}
