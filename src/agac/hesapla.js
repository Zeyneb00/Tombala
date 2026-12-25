// Tahminlere bakıp ağacın nasıl görüneceğini hesaplar.
export function hesapla(tahminler) {
  const tutan = new Set(
    tahminler.filter((t) => t.durum === 'tuttu').map((t) => t.sira)
  );
  // Kartın her satırı ağacın bir katı: 0-1-2 üst, 3-4-5 orta, 6-7-8 alt
  const katlar = [0, 1, 2].map((kat) =>
    [0, 1, 2].every((sutun) => tutan.has(kat * 3 + sutun))
  );
  return {
    tutan,
    katlar, // hangi katın ışıkları yanacak
    cinko: katlar.filter(Boolean).length, // kaç çinko var
    tombala: katlar.every(Boolean), // yıldız yanacak mı
  };
}
