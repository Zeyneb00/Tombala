import Kar from '../agac/Kar'

// Bütün sayfaların arkasındaki kış gecesi: gökyüzü, kar ve karlı tepeler.
// Tepeler telefonda yok, kaydırınca yazıların arkasına denk geliyor.
export default function Sahne() {
  return (
    <div aria-hidden="true" className="fixed inset-0 bg-linear-to-b from-[#14324c] to-[#3f7596]">
      <svg
        viewBox="0 0 1280 220"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 hidden h-[26vh] w-full md:block"
      >
        <path d="M0 90C220 20 420 60 640 80S1080 10 1280 70V220H0Z" fill="#9cc3d8" />
        <path d="M0 130C260 80 480 100 720 120S1120 90 1280 120V220H0Z" fill="#eef6fa" />
      </svg>
      <Kar />
    </div>
  )
}
