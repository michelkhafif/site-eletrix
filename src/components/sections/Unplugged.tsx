/** Desenho da página 404: o plugue solto se aproxima da tomada e solta uma faísca. Só transform e opacidade. */
export function Unplugged() {
  return (
    <svg viewBox="0 0 400 220" className="unplugged mx-auto w-full max-w-md" aria-hidden="true" focusable="false" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* tomada, à direita */}
      <rect x="282" y="62" width="86" height="96" rx="22" stroke="#10b7ff" strokeWidth="4" fill="#0a1220" />
      <circle cx="308" cy="94" r="7" fill="#10b7ff" />
      <circle cx="308" cy="126" r="7" fill="#10b7ff" />
      <path d="M368 110h30" stroke="#1d3050" strokeWidth="10" />
      <g className="spark" stroke="#bdeeff" strokeWidth="4">
        <path d="M262 78l-8-14M270 110h-18M262 142l-8 14" />
      </g>
      {/* plugue e cabo, à esquerda */}
      <g className="plug">
        <path d="M-40 190C40 190 20 110 96 110" stroke="#1d3050" strokeWidth="12" />
        <rect x="96" y="78" width="78" height="64" rx="20" fill="#10b7ff" />
        <path d="M174 94h40M174 126h40" stroke="#eefaff" strokeWidth="9" />
        <circle cx="128" cy="110" r="11" stroke="#050b14" strokeWidth="5" />
        <path d="M106 110h11M139 110h14" stroke="#050b14" strokeWidth="5" />
      </g>
    </svg>
  );
}
