// Görev 2: 9 tahmin yazma ve hazır fikirler
export default function Kart({ tahminler }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {tahminler.map((t) => (
        <div key={t.id} className="aspect-square rounded-lg border border-amber-50/30 p-2 text-sm">
          {t.metin || 'Boş'}
        </div>
      ))}
    </div>
  )
}
