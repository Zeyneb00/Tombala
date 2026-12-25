// Görev 3: ağaç, süsler, Noel Baba, kar, yıldız
export default function Agac({ tahminler }) {
  const tutan = tahminler.filter((t) => t.durum === 'tuttu').length
  return <div className="rounded-xl border border-amber-50/30 p-6">Ağaç ({tutan}/9)</div>
}
