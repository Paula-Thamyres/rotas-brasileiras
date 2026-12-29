import { describe, expect, it } from 'vitest'
import { curiosidades, eventos, missoes } from '../src/data'
import { criarPartida, type Partida } from '../src/engine/partida'
import { aplicarJogada } from './jogada'

const inicio = criarPartida(['Ana', 'Bia'], {
  missoes,
  eventos,
  curiosidades,
})

function escolherTudo(partida: Partida): Partida {
  const nomes = partida.oferta?.missoes.map((missao) => missao.nome)
  const resultado = aplicarJogada(partida, partida.indiceDaVez, {
    tipo: 'ESCOLHER_MISSOES',
    nomes,
  })

  if (!resultado.ok) throw new Error(resultado.erro)

  return resultado.partida
}

describe('jogada online', () => {
  it('recusa quem não está na vez', () => {
    expect(aplicarJogada(inicio, 1, { tipo: 'COMPRAR_DO_MONTE' }).ok).toBe(
      false,
    )
  })

  it.each([
    ['vazia', null],
    ['de tipo desconhecido', { tipo: 'VENCER' }],
    ['com carta inexistente', { tipo: 'COMPRAR_ABERTA', indice: 99 }],
    ['com missão não oferecida', { tipo: 'ESCOLHER_MISSOES', nomes: ['x'] }],
  ])('recusa jogada %s', (_caso, jogada) => {
    expect(aplicarJogada(inicio, 0, jogada).ok).toBe(false)
  })

  it('deixa comprar carta depois das missões escolhidas', () => {
    const emJogo = escolherTudo(escolherTudo(inicio))
    const resultado = aplicarJogada(emJogo, 0, { tipo: 'COMPRAR_DO_MONTE' })

    expect(resultado.ok && resultado.partida.jogadores[0].mao).toHaveLength(
      emJogo.jogadores[0].mao.length + 1,
    )
  })
})
