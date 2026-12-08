import Link from 'next/link';
import { Fragment } from 'react';

const CLASS = 'font-medium text-accent underline underline-offset-4 hover:no-underline';

/** Texto de artigo: [rótulo](/endereco/) ou [rótulo](https://…) vira link. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/\[([^\]]+)\]\(([^)]+)\)/);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 3 === 0) return <Fragment key={i}>{part}</Fragment>;
        if (i % 3 === 2) return null;
        const href = parts[i + 1];
        return href.startsWith('/')
          ? <Link key={i} href={href} prefetch={false} className={CLASS}>{part}</Link>
          : <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={CLASS}>{part}</a>;
      })}
    </>
  );
}
