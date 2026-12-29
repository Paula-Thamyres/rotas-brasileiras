import { randomInt } from 'node:crypto'
import { Server } from 'socket.io'
import type {
  EventosDoCliente,
  EventosDoServidor,
  RespostaDaSala,
} from '../src/types/online'
import { criarCodigo, criarRegistroDeSalas } from './salas'

const PORTA = Number(process.env.PORT) || 3001
const ORIGEM_DO_JOGO = process.env.ORIGEM_DO_JOGO ?? 'http://localhost:5173'

const servidor = new Server<EventosDoCliente, EventosDoServidor>(PORTA, {
  cors: { origin: ORIGEM_DO_JOGO },
})

const salas = criarRegistroDeSalas(() => criarCodigo(randomInt))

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

  conexao.on('disconnect', () => {
    const sala = salas.sair(conexao.id)

    if (sala) servidor.to(sala.codigo).emit('sala:atualizada', sala)
  })
})

console.log(`Servidor das salas ligado na porta ${PORTA}`)
