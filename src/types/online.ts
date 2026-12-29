import type { FaseDaPartida, PeriodoDoDia } from '../engine/partida'
import type { OfertaDeMissoes } from '../engine/ofertaDeMissoes'
import type { DuracaoDaPartida } from '../ui/duracao'
import type { Carta } from './cartas'
import type { Evento } from './eventos'
import type { Missao } from './missoes'

export interface JogadorDaSala {
  readonly id: string
  readonly nome: string
}

export interface Sala {
  readonly codigo: string
  readonly jogadores: readonly JogadorDaSala[]
  readonly iniciada: boolean
}

export interface JogadorNaMesa {
  readonly nome: string
  readonly pontos: number
  readonly caminhoes: number
  readonly totalDeCartas: number
  readonly totalDeMissoes: number
}

export interface VisaoDaPartida {
  readonly fase: FaseDaPartida
  readonly indiceDaVez: number
  readonly meuIndice: number
  readonly jogadores: readonly JogadorNaMesa[]
  readonly mao: readonly Carta[]
  readonly missoes: readonly Missao[]
  readonly oferta: OfertaDeMissoes | null
  readonly cartasAbertas: readonly Carta[]
  readonly cartasNoMonte: number
  readonly cartasCompradasNoTurno: number
  readonly rodada: number
  readonly periodo: PeriodoDoDia
  readonly evento: Evento
}

export type Jogada =
  | { readonly tipo: 'COMPRAR_DO_MONTE' }
  | { readonly tipo: 'COMPRAR_ABERTA'; readonly indice: number }
  | { readonly tipo: 'COMPRAR_MISSOES' }
  | { readonly tipo: 'ESCOLHER_MISSOES'; readonly nomes: readonly string[] }

export type RespostaDaJogada =
  | { readonly ok: true }
  | { readonly ok: false; readonly erro: string }

export type RespostaDaSala =
  | { readonly ok: true; readonly sala: Sala }
  | { readonly ok: false; readonly erro: string }

export interface PedidoDeEntrada {
  readonly nome: string
  readonly codigo: string
}

export interface EventosDoCliente {
  'sala:criar': (
    nome: string,
    responder: (resposta: RespostaDaSala) => void,
  ) => void
  'sala:entrar': (
    pedido: PedidoDeEntrada,
    responder: (resposta: RespostaDaSala) => void,
  ) => void
  'sala:comecar': (
    duracao: DuracaoDaPartida,
    responder: (resposta: RespostaDaSala) => void,
  ) => void
  'partida:jogar': (
    jogada: Jogada,
    responder: (resposta: RespostaDaJogada) => void,
  ) => void
}

export interface EventosDoServidor {
  'sala:atualizada': (sala: Sala) => void
  'partida:atualizada': (visao: VisaoDaPartida) => void
  'partida:encerrada': (motivo: string) => void
}
