/** @type {import('next').NextConfig} */
// Em teste (GitHub Pages) use NEXT_PUBLIC_BASE_PATH=/site-eletrix. Em eletrix.mobi deixe vazio.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const nextConfig = {
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
  output: 'export',
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  // um arquivo de CSS só: o agrupador do Next separa as fontes quando a folha global passa do limite dele,
  // e o segundo pedido bloqueia a primeira pintura no celular
  experimental: { cssChunking: false },
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: false },
};

export default nextConfig;
