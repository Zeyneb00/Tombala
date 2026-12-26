// Görev 2: 9 tahmin yazma ve hazır fikirler
export default function Kart({ tahminler, onSec }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {tahminler.map((t) => {
        const tiklanabilir =
          Boolean(onSec) &&
          ((t.durum === 'bos' && Boolean(t.metin?.trim())) || t.durum === 'bekliyor')
        return (
          <div
            key={t.id}
            role={tiklanabilir ? 'button' : undefined}
            tabIndex={tiklanabilir ? 0 : undefined}
            onClick={tiklanabilir ? () => onSec(t) : undefined}
            onKeyDown={
              tiklanabilir
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSec(t)
                    }
                  }
                : undefined
            }
            className={`aspect-square rounded-lg border border-amber-50/30 p-2 text-sm ${
              tiklanabilir ? 'cursor-pointer hover:border-amber-200' : ''
            }`}
          >
            {t.metin || 'Boş'}
            {t.durum === 'bekliyor' && (
              <span className="mt-1 block text-xs text-amber-300">Onay bekliyor</span>
            )}
            {t.durum === 'tuttu' && (
              <span className="mt-1 block text-xs text-emerald-300">Tuttu</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
