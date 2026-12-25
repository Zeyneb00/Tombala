import './Agac.css';

// Arka planda yağan kar. İçine konduğu kutuda position: relative olmalı.
export default function Kar() {
  return (
    <div className="kar" aria-hidden="true">
      <div className="kar-uzak" />
      <div className="kar-yakin" />
    </div>
  );
}
