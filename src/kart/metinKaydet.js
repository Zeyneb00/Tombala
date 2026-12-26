import { supabase } from '../lib/supabase'

export const EN_FAZLA_KARAKTER = 80

// 9 satır gruba katılınca açılıyor, burada yalnızca metin güncellenir.
// yalnizBos: kutu bu arada dolduysa üstüne yazma.
export async function metinKaydet(id, metin, { yalnizBos = false } = {}) {
  let istek = supabase
    .from('tahminler')
    .update({ metin: metin.replace(/\s+/g, ' ').trim() })
    .eq('id', id)
  if (yalnizBos) istek = istek.eq('metin', '')
  const { data, error } = await istek.select('id')
  if (error) {
    console.error(error)
    throw new Error('Kaydedilemedi, tekrar dene.')
  }
  // Güvenlik kuralı izin vermezse hata gelmez, hiçbir satır değişmez.
  if (data.length === 0) {
    throw new Error('Kaydedilmedi. Kart kilitlenmiş ya da kutu değişmiş olabilir.')
  }
}
