import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ayarEksik, oturumAc } from './lib/supabase'
import GrupKur from './pages/GrupKur'
import Oyun from './pages/Oyun'

export default function App() {
  const [oturum, setOturum] = useState(null)
  const [hata, setHata] = useState(false)

  useEffect(() => {
    if (ayarEksik) return
    oturumAc().then(setOturum, (h) => {
      console.error(h)
      setHata(true)
    })
  }, [])

  let icerik
  if (ayarEksik) icerik = <p>Supabase ayarı eksik (.env.local veya Vercel ortam değişkenleri).</p>
  else if (hata) icerik = <p>Giriş yapılamadı. Sayfayı yenile.</p>
  else if (!oturum) icerik = <p>Yükleniyor…</p>
  else
    icerik = (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GrupKur />} />
          <Route path="/g/:kod" element={<Oyun kullaniciId={oturum.user.id} />} />
          <Route path="*" element={<p>Bu sayfayı bulamadık</p>} />
        </Routes>
      </BrowserRouter>
    )

  return <main className="mx-auto max-w-3xl p-4">{icerik}</main>
}
