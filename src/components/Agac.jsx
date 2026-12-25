// Görev 3: ağaç, süsler, Noel Baba, kar, yıldız
// Çizimler ve animasyonlar src/agac klasöründe.
import AgacCizimi from '../agac/Agac'
import Kar from '../agac/Kar'
import Kutlama from '../agac/Kutlama'

export default function Agac({ tahminler }) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-linear-to-b from-[#14324c] to-[#3f7596] p-4">
      <Kar />
      <div className="relative">
        <AgacCizimi tahminler={tahminler} />
      </div>
      <Kutlama tahminler={tahminler} />
    </div>
  )
}
