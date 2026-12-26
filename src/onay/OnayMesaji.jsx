import { useState } from 'react'
import { supabase } from '../lib/supabase'

function tarihiGoster(tarih) {
  if (!tarih) return ''
  // T12:00:00 saat dilimi yüzünden günün bir gün kaymasını önler.
  const d = new Date(`${tarih}T12:00:00`)
  if (Number.isNaN(d.getTime())) return tarih
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function guvenliLink(link) {
  if (!link) return null
  return /^https?:\/\//i.test(link) ? link : null
}

export default function OnayMesaji({
  tahmin,
  sahipAdi,
  kullaniciId,
  onIslem,
  onVazgec,
}) {
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')

  const benimMi = tahmin.sahibi === kullaniciId
  const kisiAdi = sahipAdi || 'Bir arkadaşın'
  const link = guvenliLink(tahmin.kanit_linki)
  const sayfaLinki = typeof window !== 'undefined' ? window.location.href : ''

  const whatsappMetni =
    `${kisiAdi} diyor ki: "${tahmin.metin}" tuttu!\n` +
    `Kanıt: ${tahmin.kanit_notu || ''}\n` +
    `Şahit olmak için aç: ${sayfaLinki}`
  const whatsappLinki = `https://wa.me/?text=${encodeURIComponent(whatsappMetni)}`

  async function sahitlikGonder(onayMi) {
    if (bekliyor) return
    setBekliyor(true)
    setHata('')
    try {
      if (onIslem) {
        await onIslem(onayMi)
      } else {
        const { error } = await supabase.rpc('sahit_ol', {
          p_tahmin_id: tahmin.id,
          p_onay: onayMi,
        })
        if (error) throw error
      }
    } catch (err) {
      console.error(err)
      setHata(err.message || 'İşlem yapılamadı, tekrar dene.')
    } finally {
      setBekliyor(false)
    }
  }

  async function vazgec() {
    if (bekliyor) return
    setBekliyor(true)
    setHata('')
    try {
      if (onVazgec) {
        await onVazgec()
      } else {
        const { error } = await supabase.rpc('kanit_iptal', {
          p_tahmin_id: tahmin.id,
        })
        if (error) throw error
      }
    } catch (err) {
      console.error(err)
      setHata(err.message || 'Kanıt iptal edilemedi, tekrar dene.')
    } finally {
      setBekliyor(false)
    }
  }

  return (
    <article className="space-y-3 rounded-xl border border-amber-50/30 bg-emerald-900/60 p-4">
      <div className="space-y-1">
        <p className="text-sm text-amber-100/90">
          <strong className="font-semibold text-amber-50">{kisiAdi}</strong>{' '}
          şu tahmininin tuttuğunu söylüyor:
        </p>
        <p className="text-base font-semibold text-amber-50">
          “{tahmin.metin}”
        </p>
      </div>

      <div className="space-y-1 rounded-lg bg-emerald-950/60 p-3 text-sm">
        {tahmin.kanit_tarihi && (
          <p className="text-amber-100/80">
            Tarih: <span className="text-amber-50">{tarihiGoster(tahmin.kanit_tarihi)}</span>
          </p>
        )}
        <p className="text-amber-50">{tahmin.kanit_notu}</p>
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block break-all text-amber-300 underline"
          >
            Kanıt linkini aç
          </a>
        )}
      </div>

      {hata && (
        <p role="alert" className="text-sm text-red-200">
          {hata}
        </p>
      )}

      <div className="space-y-2">
        {benimMi ? (
          <button
            type="button"
            onClick={vazgec}
            disabled={bekliyor}
            className="min-h-11 w-full rounded-lg border border-amber-50/40 px-4 font-semibold text-amber-50 disabled:opacity-50"
          >
            {bekliyor ? 'İptal ediliyor…' : 'Vazgeç'}
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => sahitlikGonder(true)}
              disabled={bekliyor}
              className="min-h-11 rounded-lg bg-emerald-600 px-3 font-semibold text-white disabled:opacity-50"
            >
              Şahidim
            </button>
            <button
              type="button"
              onClick={() => sahitlikGonder(false)}
              disabled={bekliyor}
              className="min-h-11 rounded-lg bg-red-600 px-3 font-semibold text-white disabled:opacity-50"
            >
              Yok öyle bir şey
            </button>
          </div>
        )}

        <a
          href={whatsappLinki}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 w-full items-center justify-center rounded-lg bg-[#25D366] px-4 text-sm font-semibold text-emerald-950"
        >
          WhatsApp&apos;tan şahit çağır
        </a>
      </div>
    </article>
  )
}
