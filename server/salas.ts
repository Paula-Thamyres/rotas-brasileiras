import { MAXIMO_DE_JOGADORES } from '../src/engine/constantes'
import type { RespostaDaSala, Sala } from '../src/types/online'
import { TAMANHO_MAXIMO_DO_NOME } from '../src/ui/nomes'

export const TAMANHO_DO_CODIGO = 5

const LETRAS_DO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function criarCodigo(sortear: (limite: number) => number): string {
  return Array.from(
    { length: TAMANHO_DO_CODIGO },
    () => LETRAS_DO_CODIGO[sortear(LETRAS_DO_CODIGO.length)],
  ).join('')
}

function recusar(erro: string): RespostaDaSala {
  return { ok: false, erro }
}

function motivoDeNomeInvalido(nome: string): string | null {
  if (nome === '') return 'Digite o seu nome.'

  if (nome.length > TAMANHO_MAXIMO_DO_NOME) {
    return `Use no máximo ${TAMANHO_MAXIMO_DO_NOME} letras no nome.`
  }

  return null
}

export function criarRegistroDeSalas(gerarCodigo: () => string) {
  const salas = new Map<string, Sala>()

  function salaDoJogador(id: string): Sala | undefined {
    return [...salas.values()].find((sala) =>
      sala.jogadores.some((jogador) => jogador.id === id),
    )
  }

  function guardar(sala: Sala): RespostaDaSala {
    salas.set(sala.codigo, sala)
    return { ok: true, sala }
  }

  function criar(id: string, nomeDigitado: string): RespostaDaSala {
    const nome = nomeDigitado.trim()
    const motivo = motivoDeNomeInvalido(nome)

    if (motivo !== null) return recusar(motivo)
    if (salaDoJogador(id)) return recusar('Você já está em uma sala.')

    let codigo = gerarCodigo()
    while (salas.has(codigo)) codigo = gerarCodigo()

    return guardar({ codigo, jogadores: [{ id, nome }] })
  }

  function entrar(
    id: string,
    nomeDigitado: string,
    codigoDigitado: string,
  ): RespostaDaSala {
    const nome = nomeDigitado.trim()
    const motivo = motivoDeNomeInvalido(nome)

    if (motivo !== null) return recusar(motivo)
    if (salaDoJogador(id)) return recusar('Você já está em uma sala.')

    const sala = salas.get(codigoDigitado.trim().toUpperCase())

    if (!sala) return recusar('Sala não encontrada. Confira o código.')

    if (sala.jogadores.length >= MAXIMO_DE_JOGADORES) {
      return recusar('Essa sala já está cheia.')
    }

    const nomeRepetido = sala.jogadores.some(
      (jogador) => jogador.nome.toLowerCase() === nome.toLowerCase(),
    )

    if (nomeRepetido) return recusar('Já existe alguém com esse nome na sala.')

    return guardar({ ...sala, jogadores: [...sala.jogadores, { id, nome }] })
  }

  function sair(id: string): Sala | null {
    const sala = salaDoJogador(id)

    if (!sala) return null

    const jogadores = sala.jogadores.filter((jogador) => jogador.id !== id)

    if (jogadores.length === 0) {
      salas.delete(sala.codigo)
      return null
    }

    const atualizada = { ...sala, jogadores }
    salas.set(sala.codigo, atualizada)
    return atualizada
  }

  return { criar, entrar, sair }
}
