// Görev 2: 9 tahmin yazma, hazır fikirler ve kilit
// Kutu, yazma alanı ve kaydetme src/kart klasöründe.
import { useState } from 'react'
import { FIKIRLER } from '../kart/fikirler'
import Kutu from '../kart/Kutu'
import { metinKaydet } from '../kart/metinKaydet'
import { useKilitli } from '../kart/useKilitli'
import YazmaAlani from '../kart/YazmaAlani'

// tahminler: gruptaki herkesin tahminleri. Arkadaşların kartı yalnızca okunur.
export default function Kart({ tahminler, uyeler, kullaniciId, kilitZamani, yenile, onSec }) {
  const [bakilanId, setBakilanId] = useState(kullaniciId)
  const [yazilanId, setYazilanId] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')
  const kilitli = useKilitli(kilitZamani)

  const benimMi = bakilanId === kullaniciId
  const kart = tahminler.filter((t) => t.sahibi === bakilanId)
  const dolu = kart.filter((t) => t.metin).length
  const yazabilir = benimMi && !kilitli
  const yazilan = yazabilir && kart.find((t) => t.id === yazilanId && t.durum === 'bos')
  const siradaki = kart.find((t) => t.durum === 'bos' && !t.metin)
  const fikirler = FIKIRLER.filter((f) => !kart.some((t) => t.metin === f))

  function dokunma(t) {
    // Onay bekleyen kutu kimin olursa olsun onay mesajını açar.
    if (t.durum === 'bekliyor') return () => onSec(t)
    if (!benimMi || t.durum !== 'bos') return undefined
    if (yazabilir) {
      return () => {
        setHata('')
        setYazilanId(t.id)
      }
    }
    return t.metin ? () => onSec(t) : undefined // kanıt formu
  }

  async function yazilaniKaydet(metin) {
    const { id } = yazilan
    await metinKaydet(id, metin)
    await yenile()
    setYazilanId((simdiki) => (simdiki === id ? null : simdiki))
  }

  async function fikirEkle(fikir) {
    setBekliyor(true)
    setHata('')
    try {
      await metinKaydet(siradaki.id, fikir, { yalnizBos: true })
    } catch (err) {
      setHata(err.message)
    }
    await yenile()
    setBekliyor(false)
  }

  return (
    <section className="space-y-3 rounded-3xl bg-[#b3202c] p-4 shadow-[0_8px_0_#7d1220]">
      {uyeler.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kimin kartı">
          {[...uyeler]
            .sort((a, b) => (b.kullanici_id === kullaniciId) - (a.kullanici_id === kullaniciId))
            .map((u) => (
              <button
                key={u.kullanici_id}
                type="button"
                aria-pressed={u.kullanici_id === bakilanId}
                onClick={() => {
                  setBakilanId(u.kullanici_id)
                  setYazilanId(null)
                  setHata('')
                }}
                className={`min-h-11 max-w-full truncate rounded-full border border-amber-50/50 px-4 text-sm ${
                  u.kullanici_id === bakilanId ? 'bg-amber-50 font-semibold text-red-900' : ''
                }`}
              >
                {u.kullanici_id === kullaniciId ? 'Kartım' : u.ad}
              </button>
            ))}
        </div>
      )}

      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm">{kilitli ? 'Kart kilitlendi' : kilitYazisi(kilitZamani)}</p>
        <p className="shrink-0 font-bold">{dolu} / 9</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {kart.map((t) => (
          <Kutu
            key={t.id}
            tahmin={t}
            secili={t.id === yazilan?.id}
            bosYazi={yazabilir ? '+ Tahmin yaz' : 'Boş'}
            onDokun={dokunma(t)}
          />
        ))}
      </div>

      {benimMi && kilitli && kart.some((t) => t.durum === 'bos' && t.metin) && (
        <p className="text-sm">Tahminin tuttuysa kutusuna dokun, kanıtını yaz.</p>
      )}

      {hata && <p role="alert">{hata}</p>}

      {yazilan && (
        <YazmaAlani
          key={yazilan.id}
          tahmin={yazilan}
          onKaydet={yazilaniKaydet}
          onVazgec={() => setYazilanId(null)}
        />
      )}

      {yazabilir && !yazilan && siradaki && (
        <div className="space-y-2">
          <p className="text-sm">Kutuya dokunup yaz ya da hazır bir fikir seç:</p>
          <div className="flex flex-wrap gap-2">
            {fikirler.map((f) => (
              <button
                key={f}
                type="button"
                disabled={bekliyor}
                onClick={() => fikirEkle(f)}
                className="min-h-11 rounded-full bg-red-950/50 px-4 text-left text-sm disabled:opacity-50"
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function kilitYazisi(kilitZamani) {
  const tarih = new Date(kilitZamani).toLocaleString('tr-TR', {
    day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul',
  })
  return `Kilitlenme: ${tarih}`
}
