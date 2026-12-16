import '@google/model-viewer'
import { createElement } from 'react'
import type { BrumaPose } from './Bruma'

/** Nombre de la animación dentro del GLB para cada momento de marca. */
const ANIMATIONS: Record<BrumaPose, string> = {
  saludo: 'Saludo',
  explora: 'Explora',
  celebra: 'Celebra',
}

export default function BrumaModel({ src, pose }: { src: string; pose: BrumaPose }) {
  return createElement('model-viewer', {
    src,
    'animation-name': ANIMATIONS[pose],
    autoplay: true,
    'camera-orbit': '0deg 80deg auto',
    'interaction-prompt': 'none',
    'disable-zoom': true,
    'shadow-intensity': '0.6',
    exposure: '1.05',
    style: { width: '100%', height: '100%', background: 'transparent' },
  })
}
