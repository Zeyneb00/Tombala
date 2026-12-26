// Görev 3: ağaç, süsler, Noel Baba, yıldız
// Çizimler ve animasyonlar src/agac klasöründe. Kar, Sahne.jsx içinde yağıyor.
import AgacCizimi from '../agac/Agac'
import Kutlama from '../agac/Kutlama'

// Geniş ekranda ağaç, alttaki karlı tepelere oturur ve sayfa kayarken yerinde kalır.
export default function Agac({ tahminler }) {
  return (
    <div className="md:sticky md:top-8 md:flex md:h-[calc(100dvh-4rem)] md:flex-col md:justify-end md:pb-[max(0px,calc(8vh-2rem))] md:[&_.agac]:max-h-[80dvh]">
      <AgacCizimi tahminler={tahminler} />
      <Kutlama tahminler={tahminler} />
    </div>
  )
}
