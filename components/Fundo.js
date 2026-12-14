// Arte de fundo: gráficos decorativos, só para enfeitar
export default function Fundo() {
  return (
    <svg className="arte" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="gv" x1="0" x2="1"><stop offset="0" stopColor="#7b6cff" stopOpacity="0" /><stop offset="1" stopColor="#7b6cff" /></linearGradient>
        <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b6cff" stopOpacity=".3" /><stop offset="1" stopColor="#7b6cff" stopOpacity="0" /></linearGradient>
      </defs>
      {[160, 300, 440, 580, 720].map((y) => <line key={y} x1="0" x2="1200" y1={y} y2={y} stroke="#fff" strokeOpacity=".05" />)}
      <path d="M0 640 C150 590 260 660 400 560 S640 500 760 430 S980 380 1200 270 L1200 800 L0 800Z" fill="url(#ga)" />
      <path d="M0 640 C150 590 260 660 400 560 S640 500 760 430 S980 380 1200 270" fill="none" stroke="url(#gv)" strokeWidth="3" />
      <path d="M0 730 C200 700 320 745 520 690 S820 640 1200 570" fill="none" stroke="#3ddc97" strokeOpacity=".45" strokeWidth="2" />
      {[40, 70, 55, 95, 80, 120, 105, 150].map((h, i) => <rect key={i} x={50 + i * 28} y={330 - h} width="16" height={h} rx="3" fill="#7b6cff" fillOpacity=".3" />)}
      <g fill="none" strokeWidth="26" transform="rotate(-90 1040 170)">
        <circle cx="1040" cy="170" r="80" stroke="#7b6cff" strokeOpacity=".35" strokeDasharray="190 313" />
        <circle cx="1040" cy="170" r="80" stroke="#3ddc97" strokeOpacity=".3" strokeDasharray="110 393" strokeDashoffset="-190" />
        <circle cx="1040" cy="170" r="80" stroke="#ff6b7a" strokeOpacity=".3" strokeDasharray="70 433" strokeDashoffset="-300" />
      </g>
    </svg>
  );
}
