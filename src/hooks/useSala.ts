import { useEffect, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type {
  EventosDoCliente,
  EventosDoServidor,
  Jogada,
  RespostaDaSala,
  Sala,
  VisaoDaPartida,
} from '../types/online'
import type { DuracaoDaPartida } from '../ui/duracao'

const URL_DO_SERVIDOR =
  import.meta.env.VITE_URL_DO_SERVIDOR ?? 'http://localhost:3001'
const ESPERA_MAXIMA_EM_MS = 5000
const ERRO_SEM_SERVIDOR = 'Não foi possível falar com o servidor.'

type Conexao = Socket<EventosDoServidor, EventosDoCliente>

export function useSala() {
  const [conexao] = useState<Conexao>(() =>
    io(URL_DO_SERVIDOR, { autoConnect: false }),
  )
  const [sala, setSala] = useState<Sala | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [visao, setVisao] = useState<VisaoDaPartida | null>(null)

  useEffect(() => {
    conexao.on('sala:atualizada', setSala)
    conexao.on('partida:atualizada', setVisao)
    conexao.on('partida:encerrada', (motivo) => {
      setVisao(null)
      setErro(motivo)
    })
    conexao.on('connect', () => setErro(null))
    conexao.on('connect_error', () => setErro(ERRO_SEM_SERVIDOR))
    conexao.on('disconnect', () => {
      setSala(null)
      setVisao(null)
      setErro('A conexão caiu. Entre na sala de novo.')
    })
    conexao.connect()

    return () => {
      conexao.removeAllListeners()
      conexao.disconnect()
    }
  }, [conexao])

  async function pedir(enviar: () => Promise<RespostaDaSala>) {
    if (!conexao.connected) {
      setErro(ERRO_SEM_SERVIDOR)
      return
    }

    try {
      const resposta = await enviar()

      if (resposta.ok) setSala(resposta.sala)
      setErro(resposta.ok ? null : resposta.erro)
    } catch {
      setErro(ERRO_SEM_SERVIDOR)
    }
  }

  function criar(nome: string) {
    return pedir(() =>
      conexao.timeout(ESPERA_MAXIMA_EM_MS).emitWithAck('sala:criar', nome),
    )
  }

  function entrar(nome: string, codigo: string) {
    return pedir(() =>
      conexao
        .timeout(ESPERA_MAXIMA_EM_MS)
        .emitWithAck('sala:entrar', { nome, codigo }),
    )
  }

  function comecar(duracao: DuracaoDaPartida) {
    return pedir(() =>
      conexao
        .timeout(ESPERA_MAXIMA_EM_MS)
        .emitWithAck('sala:comecar', duracao),
    )
  }

  async function jogar(jogada: Jogada) {
    try {
      const resposta = await conexao
        .timeout(ESPERA_MAXIMA_EM_MS)
        .emitWithAck('partida:jogar', jogada)

      setErro(resposta.ok ? null : resposta.erro)
    } catch {
      setErro(ERRO_SEM_SERVIDOR)
    }
  }

  const souDono = sala !== null && sala.jogadores[0].id === conexao.id

  return { sala, visao, erro, souDono, criar, entrar, comecar, jogar }
}
