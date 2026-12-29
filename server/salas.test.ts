import { describe, expect, it } from 'vitest'
import { MAXIMO_DE_JOGADORES } from '../src/engine/constantes'
import { criarCodigo, criarRegistroDeSalas, TAMANHO_DO_CODIGO } from './salas'

function registroComSala() {
  const registro = criarRegistroDeSalas(() => 'ABCDE')
  registro.criar('1', 'Ana')
  return registro
}

describe('salas', () => {
  it('gera um código com o tamanho certo', () => {
    expect(criarCodigo(() => 0)).toHaveLength(TAMANHO_DO_CODIGO)
  })

  it('aceita o código em minúsculas e com espaços', () => {
    const resposta = registroComSala().entrar('2', 'Bia', ' abcde ')

    expect(resposta.ok && resposta.sala.jogadores).toHaveLength(2)
  })

  it.each([
    ['nome vazio', '   ', 'ABCDE'],
    ['nome longo', 'a'.repeat(21), 'ABCDE'],
    ['nome repetido', 'ANA', 'ABCDE'],
    ['sala inexistente', 'Bia', 'ZZZZZ'],
  ])('recusa %s', (_caso, nome, codigo) => {
    expect(registroComSala().entrar('2', nome, codigo).ok).toBe(false)
  })

  it('recusa quem já está em uma sala', () => {
    expect(registroComSala().criar('1', 'Ana').ok).toBe(false)
  })

  it('recusa quando a sala está cheia', () => {
    const registro = registroComSala()

    for (let id = 2; id <= MAXIMO_DE_JOGADORES; id++) {
      registro.entrar(String(id), `Jogador ${id}`, 'ABCDE')
    }

    expect(registro.entrar('extra', 'Caio', 'ABCDE').ok).toBe(false)
  })

  it('só começa com quem criou a sala e dois jogadores', () => {
    const registro = registroComSala()

    expect(registro.comecar('1').ok).toBe(false)
    registro.entrar('2', 'Bia', 'ABCDE')
    expect(registro.comecar('2').ok).toBe(false)
    expect(registro.comecar('1').ok).toBe(true)
  })

  it('recusa entrar depois que a partida começou', () => {
    const registro = registroComSala()
    registro.entrar('2', 'Bia', 'ABCDE')
    registro.comecar('1')

    expect(registro.entrar('3', 'Caio', 'ABCDE').ok).toBe(false)
  })

  it('apaga a sala quando o último jogador sai', () => {
    const registro = registroComSala()

    expect(registro.sair('1')).toBeNull()
    expect(registro.entrar('2', 'Bia', 'ABCDE').ok).toBe(false)
  })
})
