import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

// durum: 'yukleniyor' | 'uye' | 'katil' | 'yok' | 'hata'
const BOS = { durum: 'yukleniyor', grup: null, grupAdi: '', uyeler: [], tahminler: [] }

export function useGrup(kod) {
  const [veri, setVeri] = useState(BOS)

  const yenile = useCallback(async () => {
    try {
      // Güvenlik kuralı yüzünden grubu yalnızca üyeleri görebilir.
      const { data: grup, error } = await supabase
        .from('gruplar').select('*').eq('kod', kod).maybeSingle()
      if (error) throw error

      if (!grup) {
        const ad = await supabase.rpc('grup_adi', { p_kod: kod })
        if (ad.error) throw ad.error
        setVeri({ ...BOS, durum: ad.data ? 'katil' : 'yok', grupAdi: ad.data ?? '' })
        return
      }

      const [uyeler, tahminler] = await Promise.all([
        supabase.from('uyeler').select('*').eq('grup_id', grup.id).order('katilma_zamani'),
        supabase.from('tahminler').select('*').eq('grup_id', grup.id).order('sira'),
      ])
      if (uyeler.error) throw uyeler.error
      if (tahminler.error) throw tahminler.error
      setVeri({
        durum: 'uye', grup, grupAdi: grup.ad,
        uyeler: uyeler.data, tahminler: tahminler.data,
      })
    } catch (hata) {
      console.error(hata)
      // Ekranda veri varsa bağlantı kesintisinde silme.
      setVeri((eski) => (eski.durum === 'uye' ? eski : { ...BOS, durum: 'hata' }))
    }
  }, [kod])

  useEffect(() => {
    // eslint-disable-next-line
    yenile()
  }, [yenile])

  // Yeni üye veya tahmin değişikliği gelince listeyi tazele.
  const grupId = veri.grup?.id
  useEffect(() => {
    if (!grupId) return
    const filtre = { event: '*', schema: 'public', filter: `grup_id=eq.${grupId}` }
    const kanal = supabase
      .channel(`grup-${grupId}`)
      .on('postgres_changes', { ...filtre, table: 'uyeler' }, yenile)
      .on('postgres_changes', { ...filtre, table: 'tahminler' }, yenile)
      .subscribe()
    return () => {
      supabase.removeChannel(kanal)
    }
  }, [grupId, yenile])

  return { ...veri, yenile }
}
