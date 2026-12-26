import { useState } from 'react'
import { AnaDugme } from '../components/Form'
import { EN_FAZLA_KARAKTER } from './metinKaydet'

// onKaydet hata fırlatırsa yazı kaybolmaz, hata burada görünür.
export default function YazmaAlani({ tahmin, onKaydet, onVazgec }) {
  const [metin, setMetin] = useState(tahmin.metin)
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')
  const siliniyor = Boolean(tahmin.metin) && !metin.trim()

  async function gonder(e) {
    e.preventDefault()
    setBekliyor(true)
    setHata('')
    try {
      await onKaydet(metin)
    } catch (err) {
      setHata(err.message)
      setBekliyor(false)
    }
  }

  return (
    <form onSubmit={gonder} className="space-y-2">
      <label className="block space-y-1">
        <span>{tahmin.sira + 1}. tahminin</span>
        <textarea
          autoFocus
          rows={2}
          value={metin}
          maxLength={EN_FAZLA_KARAKTER}
          onChange={(e) => setMetin(e.target.value)}
          placeholder="2027’de ne olacak?"
          className="block w-full rounded-lg bg-white p-3 text-base text-gray-900"
        />
      </label>
      <p className="text-right text-xs">{metin.length} / {EN_FAZLA_KARAKTER}</p>
      {hata && <p role="alert">{hata}</p>}
      <AnaDugme disabled={bekliyor || (!metin.trim() && !tahmin.metin)}>
        {siliniyor ? 'Kutuyu boşalt' : 'Kaydet'}
      </AnaDugme>
      <button
        type="button"
        onClick={onVazgec}
        disabled={bekliyor}
        className="min-h-11 w-full rounded-lg border border-amber-50/40 px-4 text-sm"
      >
        Vazgeç
      </button>
    </form>
  )
}
