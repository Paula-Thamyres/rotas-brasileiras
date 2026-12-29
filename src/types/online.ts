export interface JogadorDaSala {
  readonly id: string
  readonly nome: string
}

export interface Sala {
  readonly codigo: string
  readonly jogadores: readonly JogadorDaSala[]
}

export type RespostaDaSala =
  | { readonly ok: true; readonly sala: Sala }
  | { readonly ok: false; readonly erro: string }

export interface PedidoDeEntrada {
  readonly nome: string
  readonly codigo: string
}

export interface EventosDoCliente {
  'sala:criar': (nome: string, responder: (resposta: RespostaDaSala) => void) => void
  'sala:entrar': (
    pedido: PedidoDeEntrada,
    responder: (resposta: RespostaDaSala) => void,
  ) => void
}

export interface EventosDoServidor {
  'sala:atualizada': (sala: Sala) => void
}
