import type { VisaoDaPartida } from '../../types/online'
import { descricaoDaMissao } from '../../ui/missoes'
import { CartaNaMesa } from '../cartas/CartaNaMesa'
import { MaoDoJogador } from '../mesa/MaoDoJogador'

const TITULO = 'mb-2 text-xs font-semibold tracking-wider text-suave uppercase'

export function PartidaOnline({ visao }: { readonly visao: VisaoDaPartida }) {
  const daVez = visao.jogadores[visao.indiceDaVez]
  const missoes = visao.oferta?.missoes ?? visao.missoes

  return (
    <div className="space-y-5">
      <p className="font-semibold">
        {visao.indiceDaVez === visao.meuIndice
          ? 'É a sua vez.'
          : `Vez de ${daVez.nome}.`}
      </p>
      <ul className="space-y-1">
        {visao.jogadores.map((jogador, indice) => (
          <li key={jogador.nome} className="rounded-lg bg-interno px-3 py-2">
            {jogador.nome}
            {indice === visao.meuIndice && ' (você)'}
            <span className="block text-xs text-suave">
              {jogador.totalDeCartas} cartas · {jogador.caminhoes} caminhões ·{' '}
              {jogador.pontos} pontos
            </span>
          </li>
        ))}
      </ul>
      <section>
        <h2 className={TITULO}>Cartas abertas</h2>
        <div className="flex flex-wrap gap-2">
          {visao.cartasAbertas.map((carta, indice) => (
            <CartaNaMesa key={indice} carta={carta} />
          ))}
        </div>
      </section>
      <MaoDoJogador mao={visao.mao} />
      {missoes.length > 0 && (
        <section>
          <h2 className={TITULO}>
            {visao.oferta ? 'Missões oferecidas a você' : 'Suas missões'}
          </h2>
          <ul className="space-y-1">
            {missoes.map((missao) => (
              <li key={missao.nome} className="rounded-lg bg-interno px-3 py-2">
                {missao.nome}
                <span className="block text-xs text-suave">
                  {descricaoDaMissao(missao)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
