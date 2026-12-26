import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Durum from './components/Durum'
import Sahne from './components/Sahne'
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
  if (ayarEksik) icerik = <Durum>Supabase ayarı eksik (.env.local veya Vercel ortam değişkenleri).</Durum>
  else if (hata) icerik = <Durum>Giriş yapılamadı. Sayfayı yenile.</Durum>
  else if (!oturum) icerik = <Durum>Yükleniyor…</Durum>
  else
    icerik = (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GrupKur />} />
          <Route path="/g/:kod" element={<Oyun kullaniciId={oturum.user.id} />} />
          <Route path="*" element={<Durum>Bu sayfayı bulamadık</Durum>} />
        </Routes>
      </BrowserRouter>
    )

  return (
    <>
      <Sahne />
      <main className="relative mx-auto flex min-h-dvh max-w-5xl flex-col justify-center p-4 md:py-8">
        {icerik}
      </main>
    </>
  )
}
