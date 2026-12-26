import { useEffect, useState } from 'react'

const EN_UZUN_BEKLEME = 2 ** 31 - 1 // setTimeout daha uzununu kabul etmiyor

// Kilit zamanı sayfa açıkken gelirse de kartı kilitler.
// Bu yalnızca görünüm içindir, asıl kuralı veritabanı uygular.
export function useKilitli(kilitZamani) {
  const [simdi, setSimdi] = useState(() => Date.now())
  const bitis = new Date(kilitZamani).getTime()
  const kilitli = simdi >= bitis

  useEffect(() => {
    if (kilitli) return
    const kalan = Math.max(bitis - Date.now(), 0)
    const zamanlayici = setTimeout(() => setSimdi(Date.now()), Math.min(kalan, EN_UZUN_BEKLEME))
    return () => clearTimeout(zamanlayici)
  }, [bitis, kilitli, simdi])

  return kilitli
}
