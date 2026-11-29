import { heroLedSvg } from '@/lib/heroLed';

/** Gera /hero-led.svg no build (exportação estática). */
export const dynamic = 'force-static';

export function GET() {
  return new Response(heroLedSvg(), { headers: { 'Content-Type': 'image/svg+xml' } });
}
