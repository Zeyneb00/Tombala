import { useState } from 'react'
import { useParams } from 'react-router-dom'
import Agac from '../components/Agac'
import { Alan, AnaDugme } from '../components/Form'
import Kart from '../components/Kart'
import OnayAlani from '../onay/OnayAlani'
import { supabase } from '../lib/supabase'
import { useGrup } from '../lib/useGrup'

export default function Oyun({ kullaniciId }) {
  const { kod } = useParams()
  // key: başka gruba geçince eski grubun verisi ekranda kalmasın
  return <Grup key={kod} kod={kod} kullaniciId={kullaniciId} />
}

function Grup({ kod, kullaniciId }) {
  const { durum, grup, grupAdi, uyeler, tahminler, yenile } = useGrup(kod)
  const [seciliTahminId, setSeciliTahminId] = useState(null)

  if (durum === 'yukleniyor') return <p>Yükleniyor…</p>
  if (durum === 'yok') return <p>Bu grubu bulamadık</p>
  if (durum === 'hata')
    return (
      <div className="space-y-4">
        <p>Bağlanamadık.</p>
        <AnaDugme onClick={yenile}>Tekrar dene</AnaDugme>
      </div>
    )
  if (durum === 'katil') return <Katil kod={kod} grupAdi={grupAdi} bitti={yenile} />

  const benim = tahminler.filter((t) => t.sahibi === kullaniciId)
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{grupAdi}</h1>
      <p>{uyeler.map((u) => u.ad).join(', ')}</p>
      {uyeler.length === 1 && <p>Henüz kimse yok, linki gruba at.</p>}
      <LinkKopyala />
      <div className="grid gap-4 md:grid-cols-2">
        <Agac tahminler={benim} />
        <Kart
          tahminler={tahminler}
          uyeler={uyeler}
          kullaniciId={kullaniciId}
          kilitZamani={grup.kilit_zamani}
          yenile={yenile}
          onSec={(t) => setSeciliTahminId(t.id)}
        />
      </div>
      <OnayAlani
        tahminler={tahminler}
        uyeler={uyeler}
        kullaniciId={kullaniciId}
        seciliId={seciliTahminId}
        onSec={setSeciliTahminId}
        yenile={yenile}
      />
    </div>
  )
}

function Katil({ kod, grupAdi, bitti }) {
  const [ad, setAd] = useState('')
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')

  async function gonder(e) {
    e.preventDefault()
    setBekliyor(true)
    setHata('')
    const { error } = await supabase.rpc('gruba_katil', { p_kod: kod, p_ad: ad })
    if (error) {
      console.error(error)
      setHata(error.message.startsWith('Bu adla')
        ? error.message
        : 'Katılamadın, tekrar dene.')
      setBekliyor(false)
      return
    }
    await bitti()
  }

  return (
    <form onSubmit={gonder} className="space-y-4">
      <h1 className="text-2xl font-bold">{grupAdi}</h1>
      <Alan etiket="Adın" value={ad} maxLength={30} onChange={(e) => setAd(e.target.value)} />
      {hata && <p role="alert">{hata}</p>}
      <AnaDugme disabled={bekliyor}>Gruba katıl</AnaDugme>
      <p className="text-sm">
        Kartını kaybetmemek için bu linki hep aynı tarayıcıda aç (iPhone’da Safari).
      </p>
    </form>
  )
}

function LinkKopyala() {
  const [mesaj, setMesaj] = useState('')

  async function kopyala() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setMesaj('Kopyalandı')
    } catch {
      setMesaj(window.location.href)
    }
  }

  return (
    <div className="space-y-1">
      <AnaDugme onClick={kopyala}>Linki kopyala</AnaDugme>
      {mesaj && <p className="break-all text-sm">{mesaj}</p>}
    </div>
  )
}
