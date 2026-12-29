import { randomInt } from 'node:crypto'
import { Server } from 'socket.io'
import { curiosidades, eventos, missoes } from '../src/data'
import { criarPartida, type Partida } from '../src/engine/partida'
import type {
  EventosDoCliente,
  EventosDoServidor,
  RespostaDaSala,
  Sala,
} from '../src/types/online'
import {
  caminhoesDaDuracao,
  DURACAO_PADRAO,
  DURACOES_DA_PARTIDA,
  type DuracaoDaPartida,
} from '../src/ui/duracao'
import { aplicarJogada } from './jogada'
import { criarCodigo, criarRegistroDeSalas } from './salas'
import { visaoDoJogador } from './visao'

const PORTA = Number(process.env.PORT) || 3001
const ORIGEM_DO_JOGO = process.env.ORIGEM_DO_JOGO ?? 'http://localhost:5173'

const servidor = new Server<EventosDoCliente, EventosDoServidor>(PORTA, {
  cors: { origin: ORIGEM_DO_JOGO },
})

const salas = criarRegistroDeSalas(() => criarCodigo(randomInt))

const partidas = new Map<string, Partida>()

function iniciarPartida(sala: Sala, duracao: DuracaoDaPartida) {
  const partida = criarPartida(
    sala.jogadores.map((jogador) => jogador.nome),
    { missoes, eventos, curiosidades },
    undefined,
    caminhoesDaDuracao(duracao),
  )

  publicarPartida(sala, partida)
}

function publicarPartida(sala: Sala, partida: Partida) {
  partidas.set(sala.codigo, partida)
  sala.jogadores.forEach((jogador, indice) => {
    servidor
      .to(jogador.id)
      .emit('partida:atualizada', visaoDoJogador(partida, indice))
  })
}

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor : ''
}

servidor.on('connection', (conexao) => {
  function concluir(
    resposta: RespostaDaSala,
    responder: (resposta: RespostaDaSala) => void,
  ) {
    if (typeof responder !== 'function') return

    responder(resposta)

    if (!resposta.ok) return

    void conexao.join(resposta.sala.codigo)
    servidor.to(resposta.sala.codigo).emit('sala:atualizada', resposta.sala)
  }

  conexao.on('sala:criar', (nome, responder) => {
    concluir(salas.criar(conexao.id, texto(nome)), responder)
  })

  conexao.on('sala:entrar', (pedido, responder) => {
    concluir(
      salas.entrar(conexao.id, texto(pedido?.nome), texto(pedido?.codigo)),
      responder,
    )
  })

  conexao.on('sala:comecar', (duracao, responder) => {
    const resposta = salas.comecar(conexao.id)

    concluir(resposta, responder)

    if (!resposta.ok) return

    iniciarPartida(
      resposta.sala,
      DURACOES_DA_PARTIDA.includes(duracao) ? duracao : DURACAO_PADRAO,
    )
  })

  conexao.on('partida:jogar', (jogada, responder) => {
    if (typeof responder !== 'function') return

    const sala = salas.salaDoJogador(conexao.id)
    const partida = sala && partidas.get(sala.codigo)

    if (!sala || !partida) {
      responder({ ok: false, erro: 'Não há partida em andamento.' })
      return
    }

    const indice = sala.jogadores.findIndex(({ id }) => id === conexao.id)
    const resultado = aplicarJogada(partida, indice, jogada)

    if (!resultado.ok) {
      responder(resultado)
      return
    }

    responder({ ok: true })
    publicarPartida(sala, resultado.partida)
  })

  conexao.on('disconnect', () => {
    const estavaJogando = salas.salaDoJogador(conexao.id)?.iniciada
    const sala = salas.sair(conexao.id)

    if (!sala) return

    servidor.to(sala.codigo).emit('sala:atualizada', sala)

    if (!estavaJogando) return

    partidas.delete(sala.codigo)
    servidor
      .to(sala.codigo)
      .emit('partida:encerrada', 'Alguém saiu e a partida foi encerrada.')
  })
})

console.log(`Servidor das salas ligado na porta ${PORTA}`)
