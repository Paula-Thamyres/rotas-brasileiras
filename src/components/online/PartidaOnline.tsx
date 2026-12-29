import { cartasAbertasViradas, cartasPorCompra } from '../../engine/eventos'
import type { Jogada, VisaoDaPartida } from '../../types/online'
import { corDoJogador } from '../../ui/jogadores'
import { instrucaoDaVez } from '../../ui/vez'
import { Mapa } from '../mapa/Mapa'
import { BarraDoDia } from '../mesa/BarraDoDia'
import { CartasDaMesa } from '../mesa/CartasDaMesa'
import { EscolhaDeMissoes } from '../mesa/EscolhaDeMissoes'
import { MaoDoJogador } from '../mesa/MaoDoJogador'
import { MissoesDoJogador } from '../mesa/MissoesDoJogador'
import { JogadoresOnline } from './JogadoresOnline'

interface PartidaOnlineProps {
  readonly visao: VisaoDaPartida
  readonly erro: string | null
  readonly onJogar: (jogada: Jogada) => void
}

const PAINEL = 'rounded-xl border border-borda bg-painel p-3'

function instrucao(visao: VisaoDaPartida): string {
  if (visao.oferta !== null) return 'Escolha suas missões.'

  const porCompra = cartasPorCompra(visao.evento)

  return visao.cartasCompradasNoTurno === 0
    ? `Compre ${porCompra} cartas ou compre missões.`
    : instrucaoDaVez(visao.cartasCompradasNoTurno, porCompra)
}

export function PartidaOnline({ visao, erro, onJogar }: PartidaOnlineProps) {
  const ehMinhaVez = visao.indiceDaVez === visao.meuIndice
  const eu = visao.jogadores[visao.meuIndice]
  const daVez = visao.jogadores[visao.indiceDaVez]

  return (
    <main className="mx-auto flex min-h-screen max-w-[1400px] flex-col gap-3 bg-fundo p-3 text-texto">
      <BarraDoDia
        rodada={visao.rodada}
        periodo={visao.periodo}
        evento={visao.evento}
        avisoDaUltimaRodada={null}
      />
      <section
        role="status"
        className={`rounded-xl border-2 bg-painel px-4 py-3 ${ehMinhaVez ? 'border-destaque' : 'border-borda'}`}
      >
        <p className="flex items-center gap-2 text-lg font-bold">
          <span
            aria-hidden="true"
            className="h-4 w-4 rounded-full"
            style={{ background: corDoJogador(visao.indiceDaVez) }}
          />
          {ehMinhaVez ? `Sua vez, ${eu.nome}!` : `Vez de ${daVez.nome}.`}
        </p>
        <p className="text-sm">
          {ehMinhaVez ? instrucao(visao) : 'Aguarde a sua vez.'}
        </p>
        {erro !== null && (
          <p role="alert" className="mt-2 rounded-lg bg-red-950 p-2 text-sm text-red-200">
            {erro}
          </p>
        )}
      </section>
      <div className="grid gap-3 min-[900px]:grid-cols-[200px_1fr_200px]">
        <aside className={PAINEL}>
          <JogadoresOnline visao={visao} />
        </aside>
        <section className="overflow-hidden rounded-xl border border-borda bg-painel p-2">
          <Mapa donosDasRotas={{}} jogadores={[]} />
        </section>
        <aside className={PAINEL}>
          <MissoesDoJogador missoes={visao.missoes} />
        </aside>
      </div>
      <div className={`${PAINEL} flex flex-wrap items-start gap-x-8 gap-y-4`}>
        <CartasDaMesa
          abertas={visao.cartasAbertas}
          cartasNoMonte={visao.cartasNoMonte}
          abertasViradas={cartasAbertasViradas(visao.evento)}
          onComprarDoMonte={() => onJogar({ tipo: 'COMPRAR_DO_MONTE' })}
          onComprarAberta={(indice) =>
            onJogar({ tipo: 'COMPRAR_ABERTA', indice })
          }
        />
        <MaoDoJogador mao={visao.mao} />
        <button
          type="button"
          disabled={!ehMinhaVez}
          onClick={() => onJogar({ tipo: 'COMPRAR_MISSOES' })}
          className="cursor-pointer rounded-lg bg-botao px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          Comprar missões
        </button>
      </div>
      {visao.oferta !== null && (
        <EscolhaDeMissoes
          key={visao.oferta.missoes.map((missao) => missao.nome).join('|')}
          nomeDoJogador={eu.nome}
          oferta={visao.oferta}
          onVoltarAoInicio={() => window.location.reload()}
          onConfirmar={(nomes) => onJogar({ tipo: 'ESCOLHER_MISSOES', nomes })}
        />
      )}
    </main>
  )
}
