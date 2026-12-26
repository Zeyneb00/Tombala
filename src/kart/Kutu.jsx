const GORUNUM = {
  yazilmamis: 'border-dashed border-red-300 bg-red-100 text-red-900',
  bos: 'border-amber-100 bg-amber-50 text-red-950',
  bekliyor: 'border-dashed border-amber-600 bg-amber-200 text-red-950',
  tuttu: 'border-amber-300 bg-emerald-950 text-amber-50 shadow-inner shadow-amber-300/40',
}

// Kartın tek kutusu. onDokun yoksa kutuya basılamaz.
export default function Kutu({ tahmin, secili, bosYazi, onDokun }) {
  const yazilmamis = tahmin.durum === 'bos' && !tahmin.metin
  const Etiket = onDokun ? 'button' : 'div'
  return (
    <Etiket
      {...(onDokun && { type: 'button', onClick: onDokun })}
      className={`flex min-h-28 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border-2 p-1.5 text-center text-xs leading-snug ${
        GORUNUM[yazilmamis ? 'yazilmamis' : tahmin.durum]
      } ${onDokun ? 'cursor-pointer hover:brightness-95' : ''} ${
        secili ? 'ring-3 ring-amber-300' : ''
      }`}
    >
      <span className="sr-only">{tahmin.sira + 1}. tahmin:</span>
      {tahmin.durum === 'tuttu' && (
        <span className="text-base leading-none text-amber-300" aria-hidden="true">★</span>
      )}
      <span className="w-full hyphens-auto wrap-anywhere">{tahmin.metin || bosYazi}</span>
      {tahmin.durum === 'bekliyor' && <strong className="text-red-800">Şahit bekliyor</strong>}
      {tahmin.durum === 'tuttu' && <strong className="text-amber-300">Tuttu</strong>}
    </Etiket>
  )
}
