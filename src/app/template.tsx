'use client';
import { useEffect, useState } from 'react';

/** Falso só na primeira página aberta: ela nunca é animada (para não atrasar a pintura). */
let navigated = false;

/** Troca de página dentro do site: o conteúdo novo surge em um dissolver curto. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [enter] = useState(() => navigated);
  useEffect(() => { navigated = true; }, []);
  return <div className={enter ? 'page-enter' : undefined}>{children}</div>;
}
