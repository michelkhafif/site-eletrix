'use client';
import type { ComponentProps } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { scrollOnHome } from './anchor';

/** Link interno: quando o destino é uma seção da home e já se está nela, rola até lá e leva o foco. */
export function SiteLink({ href, onClick, ...props }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const pathname = usePathname();
  return <Link href={href} {...props} onClick={(e) => { onClick?.(e); scrollOnHome(e, href, pathname); }} />;
}
