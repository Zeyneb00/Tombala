import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anahtar = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const ayarEksik = !url || !anahtar
export const supabase = ayarEksik ? null : createClient(url, anahtar)

let girisSozu = null

// Oturum varsa onu kullanır, yoksa anonim hesap açar. Aynı anda iki kez
// çağrılsa da (React StrictMode) tek hesap açılır.
export function oturumAc() {
  girisSozu ??= (async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    if (data.session) return data.session
    const giris = await supabase.auth.signInAnonymously()
    if (giris.error) throw giris.error
    return giris.data.session
  })().catch((hata) => {
    girisSozu = null
    throw hata
  })
  return girisSozu
}
