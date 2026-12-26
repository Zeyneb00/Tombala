import { useState } from 'react'
import { useParams } from 'react-router-dom'
import Sesler from '../agac/Sesler'
import Agac from '../components/Agac'
import Durum from '../components/Durum'
import { Alan, AnaDugme, KirmiziForm } from '../components/Form'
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

  if (durum === 'yukleniyor') return <Durum>Yükleniyor…</Durum>
  if (durum === 'yok') return <Durum>Bu grubu bulamadık</Durum>
  if (durum === 'hata')
    return (
      <div className="mx-auto w-full max-w-md space-y-4">
        <Durum>Bağlanamadık.</Durum>
        <AnaDugme onClick={yenile}>Tekrar dene</AnaDugme>
      </div>
    )
  if (durum === 'katil') return <Katil kod={kod} grupAdi={grupAdi} bitti={yenile} />

  const benim = tahminler.filter((t) => t.sahibi === kullaniciId)
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <Agac tahminler={benim} />
      <div className="min-w-0 space-y-5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h1 className="min-w-0 font-baslik text-4xl font-extrabold wrap-anywhere">{grupAdi}</h1>
            <Sesler tahminler={tahminler} kullaniciId={kullaniciId} />
          </div>
          <p>{uyeler.map((u) => u.ad).join(', ')}</p>
          {uyeler.length === 1 && <p>Henüz kimse yok, linki gruba at.</p>}
        </div>
        <Kart
          tahminler={tahminler}
          uyeler={uyeler}
          kullaniciId={kullaniciId}
          kilitZamani={grup.kilit_zamani}
          yenile={yenile}
          onSec={(t) => setSeciliTahminId(t.id)}
        />
        <div className="rounded-3xl bg-[#14324c] p-4 empty:hidden">
          <OnayAlani
            tahminler={tahminler}
            uyeler={uyeler}
            kullaniciId={kullaniciId}
            seciliId={seciliTahminId}
            onSec={setSeciliTahminId}
            yenile={yenile}
          />
        </div>
        <LinkKopyala />
      </div>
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
    <div className="mx-auto w-full max-w-md">
      <KirmiziForm onSubmit={gonder}>
        <h1 className="font-baslik text-3xl font-extrabold wrap-anywhere">{grupAdi}</h1>
        <Alan etiket="Adın" value={ad} maxLength={30} onChange={(e) => setAd(e.target.value)} />
        {hata && <p role="alert">{hata}</p>}
        <AnaDugme disabled={bekliyor}>Gruba katıl</AnaDugme>
        <p className="text-sm">
          Kartını kaybetmemek için bu linki hep aynı tarayıcıda aç (iPhone’da Safari).
        </p>
      </KirmiziForm>
    </div>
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
      {mesaj && <p className="rounded-xl bg-[#14324c] px-4 py-2 text-sm break-all">{mesaj}</p>}
    </div>
  )
}
