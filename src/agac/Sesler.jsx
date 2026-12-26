import { useEffect, useRef, useState } from 'react'
import { hesapla } from './hesapla'
import { cal, sesiAyarla, sesiHazirla, sesKapaliMi } from './ses'

// Yeni süs, çinko ve tombalada ses çalar. Ekranda yalnızca aç/kapat düğmesi görünür.
export default function Sesler({ tahminler }) {
  const { tutan, cinko, tombala } = hesapla(tahminler)
  const [kapali, setKapali] = useState(sesKapaliMi)
  const onceki = useRef({ adet: tutan.size, cinko, tombala })

  useEffect(() => {
    window.addEventListener('pointerup', sesiHazirla)
    window.addEventListener('keydown', sesiHazirla)
    return () => {
      window.removeEventListener('pointerup', sesiHazirla)
      window.removeEventListener('keydown', sesiHazirla)
    }
  }, [])

  const adet = tutan.size
  useEffect(() => {
    const eski = onceki.current
    onceki.current = { adet, cinko, tombala }
    if (adet <= eski.adet) return
    cal('sus', 0.75) // Noel Baba süsü asarken
    if (tombala && !eski.tombala) cal('tombala', 2) // kutlama ekranı açılırken
    else if (cinko > eski.cinko) cal('cinko', 1.2)
  }, [adet, cinko, tombala])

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
