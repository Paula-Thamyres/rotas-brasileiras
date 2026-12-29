import type { VisaoDaPartida } from '../../types/online'
import { corDoJogador } from '../../ui/jogadores'

export function JogadoresOnline({ visao }: { readonly visao: VisaoDaPartida }) {
  return (
    <section aria-label="Jogadores">
      <h2 className="mb-2 text-xs font-semibold tracking-wider text-suave uppercase">
        Jogadores
      </h2>
      <ul className="space-y-2">
        {visao.jogadores.map((jogador, indice) => (
          <li
            key={jogador.nome}
            aria-current={indice === visao.indiceDaVez ? 'true' : undefined}
            className="rounded-lg bg-interno p-2 text-sm aria-[current]:outline-2 aria-[current]:outline-destaque"
          >
            <p className="flex items-center gap-2 font-semibold">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full"
                style={{ background: corDoJogador(indice) }}
              />
              {jogador.nome}
              {indice === visao.meuIndice && ' (você)'}
            </p>
            <p className="mt-1 text-suave">
              {jogador.pontos} pts · {jogador.caminhoes} caminhões ·{' '}
              {jogador.totalDeCartas} cartas · {jogador.totalDeMissoes} missões
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
