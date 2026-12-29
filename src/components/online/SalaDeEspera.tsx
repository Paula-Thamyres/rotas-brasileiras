import { useState } from 'react'
import { MINIMO_DE_JOGADORES } from '../../engine/constantes'
import type { Sala } from '../../types/online'
import {
  DURACAO_PADRAO,
  DURACOES_DA_PARTIDA,
  NOME_DA_DURACAO,
  type DuracaoDaPartida,
} from '../../ui/duracao'

interface SalaDeEsperaProps {
  readonly sala: Sala
  readonly souDono: boolean
  readonly onComecar: (duracao: DuracaoDaPartida) => void
}

export function SalaDeEspera({ sala, souDono, onComecar }: SalaDeEsperaProps) {
  const [duracao, setDuracao] = useState<DuracaoDaPartida>(DURACAO_PADRAO)
  const faltamJogadores = sala.jogadores.length < MINIMO_DE_JOGADORES

  return (
    <>
      <p>
        Código da sala:{' '}
        <strong className="text-2xl tracking-widest text-destaque-texto">
          {sala.codigo}
        </strong>
      </p>
      <ul className="space-y-1">
        {sala.jogadores.map((jogador) => (
          <li key={jogador.id} className="rounded-lg bg-interno px-3 py-2">
            {jogador.nome}
          </li>
        ))}
      </ul>
      {souDono ? (
        <>
          <div className="flex gap-2">
            {DURACOES_DA_PARTIDA.map((opcao) => (
              <button
                key={opcao}
                type="button"
                aria-pressed={opcao === duracao}
                onClick={() => setDuracao(opcao)}
                className="flex-1 cursor-pointer rounded-lg border border-borda px-3 py-2 aria-pressed:border-destaque"
              >
                {NOME_DA_DURACAO[opcao]}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={faltamJogadores}
            onClick={() => onComecar(duracao)}
            className="w-full cursor-pointer rounded-lg bg-destaque px-4 py-2 font-bold text-sobre-destaque disabled:cursor-not-allowed disabled:bg-borda disabled:text-suave"
          >
            {faltamJogadores ? 'Aguardando jogadores' : 'Começar partida'}
          </button>
        </>
      ) : (
        <p className="text-sm text-suave">
          Aguardando {sala.jogadores[0].nome} começar a partida.
        </p>
      )}
    </>
  )
}
