import { useState } from 'react'
import { AnaDugme } from '../components/Form'
import { supabase } from '../lib/supabase'

const EN_FAZLA_KARAKTER = 200

export default function KanitFormu({ tahmin, onGonder, onVazgec }) {
  const [tarih, setTarih] = useState('')
  const [kanit, setKanit] = useState('')
  const [link, setLink] = useState('')
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')

  const kalan = EN_FAZLA_KARAKTER - kanit.length
  const eksik = !tarih || !kanit.trim()

  async function gonder(e) {
    e.preventDefault()
    if (eksik || bekliyor) return

    setBekliyor(true)
    setHata('')

    const veri = {
      tarih,
      not: kanit.trim(),
      link: link.trim() || null,
    }

    try {
      if (onGonder) {
        await onGonder(veri)
      } else {
        const { error } = await supabase.rpc('kanit_gonder', {
          p_tahmin_id: tahmin.id,
          p_tarih: veri.tarih,
          p_not: veri.not,
          p_link: veri.link,
        })
        if (error) throw error
      }
      setTarih('')
      setKanit('')
      setLink('')
    } catch (err) {
      console.error(err)
      setHata(err.message || 'Kanıt gönderilemedi, tekrar dene.')
    } finally {
      setBekliyor(false)
    }
  }

  return (
    <form
      onSubmit={gonder}
      className="space-y-4 rounded-xl border border-amber-50/30 bg-emerald-900/60 p-4"
    >
      {tahmin?.metin && (
        <p className="text-sm text-amber-100/90">
          Tahmin: <strong className="font-semibold text-amber-50">{tahmin.metin}</strong>
        </p>
      )}

      <label className="block space-y-1">
        <span>Ne zaman oldu?</span>
        <input
          type="date"
          value={tarih}
          onChange={(e) => setTarih(e.target.value)}
          required
          className="block min-h-11 w-full rounded-lg bg-white px-3 text-base text-gray-900"
        />
      </label>

      <label className="block space-y-1">
        <span>Kanıtın ne?</span>
        <textarea
          value={kanit}
          maxLength={EN_FAZLA_KARAKTER}
          rows={3}
          onChange={(e) => setKanit(e.target.value)}
          placeholder="Kısaca ne olduğunu anlat…"
          required
          className="block w-full rounded-lg bg-white p-3 text-base text-gray-900"
        />
        <span className="block text-right text-xs text-amber-100/80">
          {kalan} karakter kaldı
        </span>
      </label>

      <label className="block space-y-1">
        <span>Link (isteğe bağlı)</span>
        <input
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://..."
          className="block min-h-11 w-full rounded-lg bg-white px-3 text-base text-gray-900"
        />
      </label>

      {hata && (
        <p role="alert" className="text-sm text-red-200">
          {hata}
        </p>
      )}

      <div className="space-y-2">
        <AnaDugme type="submit" disabled={eksik || bekliyor}>
          {bekliyor ? 'Gönderiliyor…' : 'Bu tuttu!'}
        </AnaDugme>

        {onVazgec && (
          <button
            type="button"
            onClick={onVazgec}
            disabled={bekliyor}
            className="min-h-11 w-full rounded-lg border border-amber-50/40 px-4 text-sm font-medium text-amber-50 disabled:opacity-50"
          >
            Vazgeç
          </button>
        )}
      </div>
    </form>
  )
}
