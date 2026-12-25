import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alan, AnaDugme } from '../components/Form'
import { supabase } from '../lib/supabase'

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
    <form onSubmit={gonder} className="space-y-4">
      <h1 className="text-2xl font-bold">2027 Tombalası</h1>
      <Alan etiket="Grup adı" value={grupAdi} maxLength={40} onChange={(e) => setGrupAdi(e.target.value)} />
      <Alan etiket="Senin adın" value={ad} maxLength={30} onChange={(e) => setAd(e.target.value)} />
      {hata && <p role="alert">{hata}</p>}
      <AnaDugme disabled={bekliyor}>Grubu kur</AnaDugme>
    </form>
  )
}
