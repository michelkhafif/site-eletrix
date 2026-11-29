import { Picture } from '@/components/ui/Picture';
import { LedRunner } from './LedRunner';
import { preload } from 'react-dom';
import { imageInfo, imagePath } from '@/lib/images';
import { withBase } from '@/config/site';

const SIZES = '(max-width: 767px) 80vw, 780px';

/**
 * Foto do hero com a "cobrinha de luz": um segmento curto de LED azul, com rastro que esmaece,
 * que percorre os contornos reais dos objetos (cabo, plugue, carro, orelhões, carregador e prédio).
 *
 * A foto e o SVG ficam em molduras idênticas (.cover-frame), com a proporção exata da foto original,
 * recortadas por CSS (unidades de container). Assim a luz fica em cima das bordas em qualquer tela.
 * O desenho da luz (src/lib/heroLed.ts) chega depois do carregamento, em um arquivo à parte (ver LedRunner).
 * Só stroke-dashoffset e opacity mudam, e só nos trechos acesos. Com movimento reduzido, nada aparece.
 */
export function HeroScene() {
  const widths = imageInfo('totem-orelhao').widths;
  preload(withBase(imagePath('totem-orelhao', widths[0], 'avif')), {
    as: 'image', type: 'image/avif', fetchPriority: 'high', imageSizes: SIZES,
    imageSrcSet: widths.map((w) => `${withBase(imagePath('totem-orelhao', w, 'avif'))} ${w}w`).join(', '),
  });
  return (
    <div className="hero-media" aria-hidden="true">
      {/* foto e luz ficam no mesmo contêiner: na rolagem as duas se aproximam juntas, sem desalinhar */}
      <div className="hero-zoom">
        <div className="hero-photo">
          <div className="cover-frame">
            <Picture name="totem-orelhao" alt="" priority fill sizes={SIZES} />
          </div>
          <div className="hero-shade" />
        </div>
        {/* escurece a foto conforme a página desce; a luz fica por cima e continua acesa */}
        <div className="hero-dim" />
        <div className="hero-led">
          <div className="cover-frame led-frame" />
        </div>
      </div>
      <LedRunner />
    </div>
  );
}
