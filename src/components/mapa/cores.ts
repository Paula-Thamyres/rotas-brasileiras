import type { CodigoCor } from '../../types/mapa'

export const COR_DA_ROTA: Readonly<Record<CodigoCor, string>> = {
  AM: '#34D399',
  CE: '#FBBF24',
  PA: '#22D3EE',
  CA: '#FB923C',
  MA: '#A3E635',
  PM: '#A78BFA',
  LI: '#60A5FA',
  SE: '#F472B6',
  GR: '#B4B2A9',
}

export const TEMA_DO_MAPA = {
  fundo: 'var(--color-mapa-fundo)',
  terra: 'var(--color-mapa-terra)',
  estrada: 'var(--color-mapa-estrada)',
} as const
