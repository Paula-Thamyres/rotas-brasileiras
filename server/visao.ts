import type { Partida } from '../src/engine/partida'
import type { VisaoDaPartida } from '../src/types/online'

export function visaoDoJogador(
  partida: Partida,
  meuIndice: number,
): VisaoDaPartida {
  const eu = partida.jogadores[meuIndice]
  const ehMinhaVez = partida.indiceDaVez === meuIndice

  return {
    fase: partida.fase,
    indiceDaVez: partida.indiceDaVez,
    meuIndice,
    jogadores: partida.jogadores.map((jogador) => ({
      nome: jogador.nome,
      pontos: jogador.pontos,
      caminhoes: jogador.caminhoes,
      totalDeCartas: jogador.mao.length,
      totalDeMissoes: jogador.missoes.length,
    })),
    mao: eu.mao,
    missoes: eu.missoes,
    oferta: ehMinhaVez ? partida.oferta : null,
    cartasAbertas: partida.baralho.abertas,
    cartasNoMonte: partida.baralho.monte.length,
  }
}
