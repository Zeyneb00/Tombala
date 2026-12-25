import { useEffect, useRef, useState } from 'react';
import { hesapla } from './hesapla';
import './Kutlama.css';

const RENKLER = ['#f2b632', '#e2404d', '#b388eb', '#7cc4ea', '#f48fb1', '#f0843f', '#ffffff'];

// Konfetilerin yeri, rengi ve düşme zamanı
const KONFETILER = Array.from({ length: 48 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: RENKLER[i % RENKLER.length],
  animationDelay: `${(i % 12) * 0.18}s`,
  animationDuration: `${2.6 + (i % 5) * 0.4}s`,
}));

// Son tahmin de tutunca açılır. Sayfa açılırken tombala zaten yapılmışsa çıkmaz.
export default function Kutlama({ tahminler }) {
  const { tombala } = hesapla(tahminler);
  const onceki = useRef(tombala);
  const [acik, setAcik] = useState(false);

  useEffect(() => {
    if (tombala === onceki.current) return;
    // Önce Noel Baba son süsü assın, sonra kutlama başlasın
    const zamanlayici = setTimeout(() => {
      onceki.current = tombala;
      setAcik(tombala);
    }, tombala ? 2000 : 0);
    return () => clearTimeout(zamanlayici);
  }, [tombala]);

  return acik ? <Pencere onKapat={() => setAcik(false)} /> : null;
}

function Pencere({ onKapat }) {
  const pencere = useRef(null);
  const [mesaj, setMesaj] = useState('');

  useEffect(() => {
    const kutu = pencere.current;
    kutu.showModal();
    // Sayfa aşağıdaysa yukarı kaydır, yanan yıldız görünsün
    document.querySelector('.agac')?.scrollIntoView({ block: 'start' });
    return () => kutu.close();
  }, []);

  async function paylas() {
    const yazi = 'Tombala! 2027 tahminlerimin 9’u da tuttu.';
    const adres = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: '2027 Tombalası', text: yazi, url: adres });
        return;
      } catch (hata) {
        if (hata.name === 'AbortError') return; // kullanıcı vazgeçti
      }
    }
    try {
      await navigator.clipboard.writeText(`${yazi} ${adres}`);
      setMesaj('Kopyalandı, istediğin yere yapıştır.');
    } catch {
      setMesaj('Paylaşılamadı. Ekran görüntüsü alabilirsin.');
    }
  }

  return (
    <dialog ref={pencere} className="kutlama" aria-labelledby="kutlama-baslik" onCancel={onKapat}>
      <div className="kutlama-konfeti" aria-hidden="true">
        {KONFETILER.map((stil, i) => <i key={i} style={stil} />)}
      </div>
      <div className="kutlama-kart">
        <h2 id="kutlama-baslik">Tombala!</h2>
        <p>9 tahminin 9’unu da tutturdun.</p>
        <p>2027’yi önceden gördün!</p>
        <button type="button" className="kutlama-paylas" onClick={paylas}>Paylaş</button>
        <button type="button" className="kutlama-kapat" onClick={onKapat}>Ağacıma dön</button>
        <p className="kutlama-mesaj" role="status">{mesaj}</p>
      </div>
    </dialog>
  );
}
