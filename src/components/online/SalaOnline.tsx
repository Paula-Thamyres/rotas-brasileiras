import { useState, type SyntheticEvent } from 'react'
import { useSala } from '../../hooks/useSala'
import { TAMANHO_MAXIMO_DO_NOME } from '../../ui/nomes'

const CAMPO = 'w-full rounded-lg border border-borda bg-interno px-3 py-2'
const BOTAO =
  'w-full cursor-pointer rounded-lg bg-destaque px-4 py-2 font-bold text-sobre-destaque'

export function SalaOnline() {
  const { sala, erro, criar, entrar } = useSala()
  const [nome, setNome] = useState('')
  const [codigo, setCodigo] = useState('')

  function enviar(evento: SyntheticEvent<HTMLFormElement>) {
    evento.preventDefault()
    void (codigo.trim() === '' ? criar(nome) : entrar(nome, codigo))
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-fundo p-4 text-texto">
      <section className="w-full max-w-md space-y-4 rounded-2xl border border-borda bg-painel p-6">
        <h1 className="text-3xl font-bold">Jogar online</h1>
        {sala === null ? (
          <form onSubmit={enviar} className="space-y-3">
            <input
              value={nome}
              maxLength={TAMANHO_MAXIMO_DO_NOME}
              placeholder="Seu nome"
              aria-label="Seu nome"
              onChange={(evento) => setNome(evento.target.value)}
              className={CAMPO}
            />
            <input
              value={codigo}
              placeholder="Código da sala (vazio para criar)"
              aria-label="Código da sala"
              onChange={(evento) => setCodigo(evento.target.value)}
              className={`${CAMPO} uppercase placeholder:normal-case`}
            />
            <button type="submit" className={BOTAO}>
              {codigo.trim() === '' ? 'Criar sala' : 'Entrar na sala'}
            </button>
          </form>
        ) : (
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
          </>
        )}
        {erro !== null && (
          <p role="alert" className="rounded-lg bg-red-950 p-2 text-sm text-red-200">
            {erro}
          </p>
        )}
      </section>
    </main>
  )
}
