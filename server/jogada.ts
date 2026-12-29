import {
  comprarCartaAberta,
  comprarCartaDoMonte,
  comprarMissoes,
  escolherMissoes,
  type Partida,
  type ResultadoDaAcao,
} from '../src/engine/partida'
import { MENSAGENS_DE_RECUSA } from '../src/ui/mensagens'

export type ResultadoDaJogada =
  | { readonly ok: true; readonly partida: Partida }
  | { readonly ok: false; readonly erro: string }

const JOGADA_INVALIDA = 'Jogada inválida.'

function indiceValido(partida: Partida, indice: unknown): indice is number {
  return (
    typeof indice === 'number' &&
    Number.isInteger(indice) &&
    indice >= 0 &&
    indice < partida.baralho.abertas.length
  )
}

function nomesValidos(partida: Partida, nomes: unknown): nomes is string[] {
  const oferecidas = partida.oferta?.missoes.map((missao) => missao.nome) ?? []

  return (
    Array.isArray(nomes) &&
    new Set(nomes).size === nomes.length &&
    nomes.every((nome) => oferecidas.includes(nome))
  )
}

function executar(
  partida: Partida,
  pedido: Record<string, unknown>,
): ResultadoDaAcao | null {
  switch (pedido.tipo) {
    case 'COMPRAR_DO_MONTE':
      return comprarCartaDoMonte(partida)
    case 'COMPRAR_ABERTA':
      return indiceValido(partida, pedido.indice)
        ? comprarCartaAberta(partida, pedido.indice)
        : null
    case 'COMPRAR_MISSOES':
      return comprarMissoes(partida)
    case 'ESCOLHER_MISSOES':
      return nomesValidos(partida, pedido.nomes)
        ? escolherMissoes(partida, pedido.nomes)
        : null
    default:
      return null
  }
}

export function aplicarJogada(
  partida: Partida,
  indiceDoJogador: number,
  jogada: unknown,
): ResultadoDaJogada {
  if (indiceDoJogador !== partida.indiceDaVez) {
    return { ok: false, erro: 'Não é a sua vez.' }
  }

  if (typeof jogada !== 'object' || jogada === null) {
    return { ok: false, erro: JOGADA_INVALIDA }
  }

  const resultado = executar(partida, jogada as Record<string, unknown>)

  if (resultado === null) return { ok: false, erro: JOGADA_INVALIDA }

  if (!resultado.valida) {
    return { ok: false, erro: MENSAGENS_DE_RECUSA[resultado.motivo] }
  }

  return { ok: true, partida: resultado.partida }
}
