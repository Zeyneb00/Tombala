import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Agac from '../components/Agac'
import { Alan, AnaDugme, KirmiziForm } from '../components/Form'
import { supabase } from '../lib/supabase'

// Giriş sayfasındaki örnek ağaç
const ORNEK = [0, 1, 2, 3, 4, 7].map((sira) => ({ sira, durum: 'tuttu' }))

export default function GrupKur() {
  const [grupAdi, setGrupAdi] = useState('')
  const [ad, setAd] = useState('')
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')
  const git = useNavigate()

  async function gonder(e) {
    e.preventDefault()
    setBekliyor(true)
    setHata('')
    const { data: kod, error } = await supabase.rpc('grup_kur', { p_grup_adi: grupAdi, p_ad: ad })
    if (error) {
      console.error(error)
      setHata('Grup kurulamadı, tekrar dene.')
      setBekliyor(false)
      return
    }
    git(`/g/${kod}`)
  }

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6 md:order-2">
        <div className="space-y-3">
          <h1 className="font-baslik text-5xl leading-none font-extrabold">2027 Tombalası</h1>
          <p className="text-lg">
            Arkadaşlarınla 2027’yi tahmin et, tutan her tahmin ağacına süs olsun.
          </p>
        </div>
        <KirmiziForm onSubmit={gonder}>
          <Alan etiket="Grup adı" value={grupAdi} maxLength={40} onChange={(e) => setGrupAdi(e.target.value)} />
          <Alan etiket="Senin adın" value={ad} maxLength={30} onChange={(e) => setAd(e.target.value)} />
          {hata && <p role="alert">{hata}</p>}
          <AnaDugme disabled={bekliyor}>Grubu kur</AnaDugme>
        </KirmiziForm>
      </div>
      <Agac tahminler={ORNEK} />
    </div>
  )
}
