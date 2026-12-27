import { useEffect, useRef, useState } from 'react'
import { hesapla } from './hesapla'
import { cal, sesiAyarla, sesiHazirla, sesKapaliMi } from './ses'

// Önceki ve yeni tahminlere bakıp çalınacak sesleri seçer: [efekt, gecikme]
function sesleriSec(eski, yeni, kullaniciId) {
  const benimMi = (t) => t.sahibi === kullaniciId
  // Biri gruba yeni katıldıysa eski hâli yoktur, onun kutuları ses çıkarmaz
  const degisen = (kosul) =>
    yeni.some((t) => {
      const once = eski.find((e) => e.id === t.id)
      return once && kosul(t, once)
    })
  const oldu = (durum) => (t, once) => t.durum === durum && once.durum !== durum

  if (degisen((t, once) => benimMi(t) && oldu('tuttu')(t, once))) {
    const a = hesapla(eski.filter(benimMi))
    const b = hesapla(yeni.filter(benimMi))
    const sesler = [['sus', 0.75]] // Noel Baba süsü asarken
    if (b.tombala && !a.tombala) sesler.push(['tombala', 2]) // kutlama ekranı açılırken
    else if (b.cinko > a.cinko) sesler.push(['cinko', 1.2])
    return sesler
  }
  if (degisen((t, once) => benimMi(t) && oldu('bekliyor')(t, once))) return [['gonder', 0]]
  if (degisen((t, once) => !benimMi(t) && oldu('bekliyor')(t, once))) return [['cagri', 0]]
  if (degisen((t, once) => !benimMi(t) && oldu('tuttu')(t, once))) return [['sus', 0]]
  if (degisen((t, once) => t.durum === 'bos' && once.durum === 'bekliyor')) return [['geri', 0]]
  if (degisen((t, once) => benimMi(t) && t.metin && t.metin !== once.metin)) return [['yaz', 0]]
  return []
}

// Oyundaki değişikliklerde ses çalar. Ekranda yalnızca aç/kapat düğmesi görünür.
// tahminler: gruptaki herkesin tahminleri
export default function Sesler({ tahminler, kullaniciId }) {
  const [kapali, setKapali] = useState(sesKapaliMi)
  const onceki = useRef(tahminler)

  useEffect(() => {
    window.addEventListener('pointerup', sesiHazirla)
    window.addEventListener('keydown', sesiHazirla)
    return () => {
      window.removeEventListener('pointerup', sesiHazirla)
      window.removeEventListener('keydown', sesiHazirla)
    }
  }, [])

  useEffect(() => {
    const eski = onceki.current
    onceki.current = tahminler
    for (const [efekt, gecikme] of sesleriSec(eski, tahminler, kullaniciId)) cal(efekt, gecikme)
  }, [tahminler, kullaniciId])

  function degistir() {
    sesiAyarla(!kapali)
    setKapali(!kapali)
    if (kapali) {
      sesiHazirla()
      cal('sus', 0.1)
    }
  }

  return (
    <button
      type="button"
      onClick={degistir}
      aria-pressed={!kapali}
      aria-label="Ses efektleri"
      title={kapali ? 'Sesi aç' : 'Sesi kapat'}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#14324c] text-amber-50 hover:bg-[#24506f]"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5V14.5H8L13 19V5L8 9.5Z" fill="currentColor" />
        {kapali ? <path d="M17 9.5L22 14.5M22 9.5L17 14.5" /> : <path d="M16.5 9Q18.5 12 16.5 15M19 6.5Q23 12 19 17.5" />}
      </svg>
    </button>
  )
}
