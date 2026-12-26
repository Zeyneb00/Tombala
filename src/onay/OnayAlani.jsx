import { supabase } from '../lib/supabase'
import KanitFormu from './KanitFormu'
import OnayMesaji from './OnayMesaji'

export default function OnayAlani({
  tahminler,
  uyeler,
  kullaniciId,
  seciliId,
  onSec,
  yenile,
}) {
  const bekleyenler = tahminler.filter((t) => t.durum === 'bekliyor')
  const secili = tahminler.find((t) => t.id === seciliId) ?? null

  function uyeAdi(id) {
    return uyeler.find((u) => u.kullanici_id === id)?.ad || 'Bir arkadaşın'
  }

  async function kanitGonder(tahmin, veri) {
    const { error } = await supabase.rpc('kanit_gonder', {
      p_tahmin_id: tahmin.id,
      p_tarih: veri.tarih,
      p_not: veri.not,
      p_link: veri.link,
    })
    if (error) throw error
    onSec(null)
    await yenile()
  }

  async function sahitlik(tahmin, onayMi) {
    const { error } = await supabase.rpc('sahit_ol', {
      p_tahmin_id: tahmin.id,
      p_onay: onayMi,
    })
    if (error) throw error
    onSec(null)
    await yenile()
  }

  async function iptal(tahmin) {
    const { error } = await supabase.rpc('kanit_iptal', {
      p_tahmin_id: tahmin.id,
    })
    if (error) throw error
    onSec(null)
    await yenile()
  }

  const formAcik =
    secili &&
    secili.sahibi === kullaniciId &&
    secili.durum === 'bos' &&
    Boolean(secili.metin?.trim())

  const mesajAcik = secili && secili.durum === 'bekliyor'

  if (!formAcik && !mesajAcik && bekleyenler.length === 0) return null

  return (
    <section className="space-y-3">
      {formAcik && (
        <KanitFormu
          key={secili.id}
          tahmin={secili}
          onGonder={(veri) => kanitGonder(secili, veri)}
          onVazgec={() => onSec(null)}
        />
      )}

      {mesajAcik && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-amber-100">Onay mesajı</h2>
            <button
              type="button"
              onClick={() => onSec(null)}
              className="text-xs text-amber-200 underline"
            >
              Kapat
            </button>
          </div>
          <OnayMesaji
            key={secili.id}
            tahmin={secili}
            sahipAdi={uyeAdi(secili.sahibi)}
            kullaniciId={kullaniciId}
            onIslem={(onayMi) => sahitlik(secili, onayMi)}
            onVazgec={() => iptal(secili)}
          />
        </div>
      )}

      {bekleyenler.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-amber-100">
            Onay bekleyenler ({bekleyenler.length})
          </h2>
          <ul className="space-y-2">
            {bekleyenler.map((t) => {
              const aktif = t.id === seciliId
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => onSec(t.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${
                      aktif
                        ? 'border-amber-300 bg-emerald-900'
                        : 'border-amber-50/30 bg-emerald-900/50 hover:border-amber-200'
                    }`}
                  >
                    <span className="font-semibold text-amber-50">
                      {uyeAdi(t.sahibi)}
                    </span>
                    <span className="text-amber-100/90">: {t.metin}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
