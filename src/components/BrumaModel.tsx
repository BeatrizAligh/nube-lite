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
    poster: '/bruma/bruma.webp',
    alt: '',
    'animation-name': ANIMATIONS[pose],
    autoplay: true,
    'camera-orbit': '0deg 82deg 2.5m',
    'camera-target': '0m 0.6m 0m',
    'field-of-view': '30deg',
    'interaction-prompt': 'none',
    'disable-zoom': true,
    'shadow-intensity': '0.6',
    exposure: '1.05',
    style: {
      width: '100%',
      aspectRatio: '1 / 1',
      background: 'transparent',
      '--poster-color': 'transparent',
    },
  })
}
