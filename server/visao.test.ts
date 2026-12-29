import { describe, expect, it } from 'vitest'
import { curiosidades, eventos, missoes } from '../src/data'
import { criarPartida } from '../src/engine/partida'
import { visaoDoJogador } from './visao'

const partida = criarPartida(['Ana', 'Bia'], {
  missoes,
  eventos,
  curiosidades,
})

describe('visão do jogador', () => {
  it('entrega só a mão de quem pediu', () => {
    const visao = visaoDoJogador(partida, 1)

    expect(visao.mao).toEqual(partida.jogadores[1].mao)
    expect(visao.jogadores[0]).not.toHaveProperty('mao')
  })

  it('não entrega os montes escondidos', () => {
    const visao = visaoDoJogador(partida, 0)

    expect(visao).not.toHaveProperty('baralho')
    expect(visao).not.toHaveProperty('monteDeMissoes')
    expect(visao).not.toHaveProperty('ordemDosEventos')
  })

  it('mostra a oferta de missões só para quem está na vez', () => {
    expect(visaoDoJogador(partida, 0).oferta).not.toBeNull()
    expect(visaoDoJogador(partida, 1).oferta).toBeNull()
  })
})
