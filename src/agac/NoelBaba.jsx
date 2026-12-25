// Noel Baba, merdiveniyle birlikte yeni takılan süsün yanına gider.
// x, y: ayaklarının yeri. yon: 1 sağa, -1 sola bakar.
// merdiven: false ise yerde, ayakta durur.
// asiyor: true iken kolu yukarıda, süsü asınca iner.
export default function NoelBaba({ x, y, yon, merdiven, asiyor }) {
  const basamaklar = Array.from({ length: 15 }, (_, i) => i * 24);
  const yer = `translate(${x}px, ${y}px)`;

  return (
    <g aria-hidden="true">
      <defs>
        {/* Merdivenin yere kadar olan kısmı görünsün */}
        <clipPath id="merdiven-siniri">
          <rect x="0" y="0" width="600" height="652" />
        </clipPath>
      </defs>

      <g clipPath="url(#merdiven-siniri)">
        <g className="noel-baba" style={{ transform: yer, opacity: merdiven ? 1 : 0 }}>
          {basamaklar.map((b) => (
            <rect key={b} x="-17" y={b} width="34" height="5" fill="#d9a066" />
          ))}
          <rect x="-21" y="-46" width="6" height="420" rx="2" fill="#b57a45" />
          <rect x="15" y="-46" width="6" height="420" rx="2" fill="#b57a45" />
        </g>
      </g>

      <g className="noel-baba" style={{ transform: yer }}>
        <g transform={`scale(${yon} 1)`}>
          {/* Arkadaki kol */}
          <path d="M-22 -62L-35 -42" stroke="#a81c2a" strokeWidth="14" strokeLinecap="round" />
          <circle cx="-36" cy="-39" r="8" fill="#23404f" />
          {/* Bacaklar ve botlar */}
          <rect x="-20" y="-24" width="17" height="18" fill="#a81c2a" />
          <rect x="4" y="-24" width="17" height="18" fill="#a81c2a" />
          <path d="M-22 0V-12H-2V0ZM3 0V-12H20Q28 -8 27 0Z" fill="#1d2b35" />
          {/* Gövde ve kemer */}
          <path d="M-31 -20 C-37 -60 -22 -80 0 -80 C22 -80 37 -60 31 -20Z" fill="#d8323f" />
          <path d="M-31 -20 C-37 -60 -22 -80 -4 -80 C-18 -66 -20 -40 -16 -20Z" fill="#b92533" />
          <rect x="-33" y="-27" width="66" height="11" rx="5.5" fill="#fff" />
          <rect x="-33" y="-47" width="66" height="8" fill="#1d2b35" />
          <rect x="-7" y="-50" width="14" height="14" rx="3" fill="none" stroke="#f2b632" strokeWidth="4" />
          {/* Süsü takan kol */}
          <g className="noel-baba-kol" style={{ transform: `rotate(${asiyor ? 0 : 82}deg)` }}>
            <path d="M18 -62L40 -75" stroke="#d8323f" strokeWidth="15" strokeLinecap="round" />
            <path d="M39 -83L45 -70" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
            <circle cx="50" cy="-79" r="8" fill="#23404f" />
          </g>
          {/* Yüz ve sakal */}
          <circle cx="2" cy="-94" r="18" fill="#f3c3a0" />
          <path d="M-17 -98 C-22 -60 26 -58 21 -98 C14 -84 -8 -84 -17 -98Z" fill="#fff" />
          <path d="M4 -88 C-6 -94 -12 -86 -14 -83 C-6 -80 2 -82 4 -86 C8 -82 16 -80 22 -84 C18 -92 10 -93 4 -88Z" fill="#e6eef3" />
          <circle cx="5" cy="-92" r="4" fill="#e08a72" />
          <circle cx="-3" cy="-99" r="2.2" fill="#1d2b35" />
          <circle cx="11" cy="-99" r="2.2" fill="#1d2b35" />
          {/* Şapka */}
          <path d="M-17 -106 C-14 -136 -30 -134 -34 -116 C-32 -146 14 -146 21 -106Z" fill="#d8323f" />
          <rect x="-20" y="-112" width="44" height="11" rx="5.5" fill="#fff" />
          <circle cx="-34" cy="-112" r="7" fill="#fff" />
        </g>
      </g>
    </g>
  );
}
