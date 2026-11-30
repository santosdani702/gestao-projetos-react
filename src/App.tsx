import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:3001/projetos'

interface Tarefa {
  id: number
  titulo: string
  prioridade: 'Alta' | 'Média' | 'Baixa'
  concluida: boolean
}

interface Projeto {
  id: string
  nome: string
  tarefas: Tarefa[]
}

async function pedidoAPI<T>(
  url: string,
  metodo = 'GET',
  dados?: unknown
): Promise<T> {
  const resposta = await fetch(url, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json'
    },
    body: dados === undefined
      ? undefined
      : JSON.stringify(dados)
  })

  if (!resposta.ok) {
    throw new Error(`Erro na API: ${resposta.status}`)
  }

  if (metodo === 'DELETE') {
    return undefined as T
  }

  return resposta.json()
}

function App() {
  const [projetos, setProjetos] = useState<Projeto[]>([])
  const [nome, setNome] = useState('')
  const [tituloTarefa, setTituloTarefa] = useState('')
  const [prioridade, setPrioridade] =
    useState<Tarefa['prioridade']>('Média')
  const [projetoSelecionado, setProjetoSelecionado] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(true)

  useEffect(() => {
    pedidoAPI<Projeto[]>(API_URL)
      .then(dados => setProjetos(dados))
      .catch(() => {
        setErro('Não foi possível consultar a API.')
      })
      .finally(() => setOcupado(false))
  }, [])

  async function executar(acao: () => Promise<void>) {
    setOcupado(true)
    setErro('')

    try {
      await acao()
    } catch (erro) {
      console.error(erro)
      setErro('Erro na comunicação com a API. Verifique o servidor.')
    } finally {
      setOcupado(false)
    }
  }

  async function adicionarProjeto() {
    if (!nome.trim()) return

    await executar(async () => {
      const novoProjeto = await pedidoAPI<Projeto>(
        API_URL,
        'POST',
        {
          nome: nome.trim(),
          tarefas: []
        }
      )

      setProjetos(anteriores => [
        ...anteriores,
        novoProjeto
      ])

      setNome('')
    })
  }

  async function atualizarProjeto(projeto: Projeto) {
    const atualizado = await pedidoAPI<Projeto>(
      `${API_URL}/${projeto.id}`,
      'PUT',
      projeto
    )

    setProjetos(anteriores =>
      anteriores.map(p =>
        p.id === atualizado.id ? atualizado : p
      )
    )
  }

  async function editarProjeto(id: string) {
    const projeto = projetos.find(p => p.id === id)
    if (!projeto) return

    const novoNome = window.prompt(
      'Novo nome do projeto:',
      projeto.nome
    )

    if (!novoNome?.trim()) return

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        nome: novoNome.trim()
      })
    })
  }

  async function excluirProjeto(id: string) {
    if (!window.confirm(
      'Deseja excluir este projeto e as suas tarefas?'
    )) return

    await executar(async () => {
      await pedidoAPI<void>(
        `${API_URL}/${id}`,
        'DELETE'
      )

      setProjetos(anteriores =>
        anteriores.filter(p => p.id !== id)
      )

      if (projetoSelecionado === id) {
        setProjetoSelecionado('')
      }
    })
  }

  async function adicionarTarefa() {
    if (!tituloTarefa.trim() || !projetoSelecionado) return

    const projeto = projetos.find(
      p => p.id === projetoSelecionado
    )

    if (!projeto) return

    const novaTarefa: Tarefa = {
      id: Date.now(),
      titulo: tituloTarefa.trim(),
      prioridade,
      concluida: false
    }

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        tarefas: [...projeto.tarefas, novaTarefa]
      })

      setTituloTarefa('')
    })
  }

  async function editarTarefa(
    projetoId: string,
    tarefaId: number
  ) {
    const projeto = projetos.find(p => p.id === projetoId)
    if (!projeto) return

    const tarefa = projeto.tarefas.find(t => t.id === tarefaId)
    if (!tarefa) return

    const novoTitulo = window.prompt(
      'Novo título da tarefa:',
      tarefa.titulo
    )

    if (!novoTitulo?.trim()) return

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        tarefas: projeto.tarefas.map(t =>
          t.id === tarefaId
            ? { ...t, titulo: novoTitulo.trim() }
            : t
        )
      })
    })
  }

  async function excluirTarefa(
    projetoId: string,
    tarefaId: number
  ) {
    if (!window.confirm('Deseja excluir esta tarefa?')) return

    const projeto = projetos.find(p => p.id === projetoId)
    if (!projeto) return

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        tarefas: projeto.tarefas.filter(
          t => t.id !== tarefaId
        )
      })
    })
  }

  async function concluirTarefa(
    projetoId: string,
    tarefaId: number
  ) {
    const projeto = projetos.find(p => p.id === projetoId)
    if (!projeto) return

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        tarefas: projeto.tarefas.map(t =>
          t.id === tarefaId
            ? { ...t, concluida: !t.concluida }
            : t
        )
      })
    })
  }

  const totalProjetos = projetos.length

  const todasTarefas = projetos.flatMap(
    projeto => projeto.tarefas
  )

  const totalTarefas = todasTarefas.length

  const tarefasConcluidas = todasTarefas.filter(
    tarefa => tarefa.concluida
  ).length

  const tarefasPendentes = totalTarefas - tarefasConcluidas

  const progresso = totalTarefas === 0
    ? 0
    : Math.round((tarefasConcluidas / totalTarefas) * 100)

  return (
    <main>
      <h1>Sistema de Gestão de Projetos</h1>

      {erro && <p role="alert">{erro}</p>}
      {ocupado && <p>A comunicar com a API...</p>}

      <h2>Dashboard</h2>

      <section>
        <p>Total de projetos: {totalProjetos}</p>
        <p>Total de tarefas: {totalTarefas}</p>
        <p>Tarefas concluídas: {tarefasConcluidas}</p>
        <p>Tarefas pendentes: {tarefasPendentes}</p>
        <p>Progresso geral: {progresso}%</p>

        <progress value={progresso} max={100} />
      </section>

      <h2>Adicionar Projeto</h2>

      <input
        placeholder="Nome do projeto"
        value={nome}
        onChange={e => setNome(e.target.value)}
      />

      <button
        disabled={ocupado}
        onClick={adicionarProjeto}
      >
        Adicionar Projeto
      </button>

      <h2>Adicionar Tarefa</h2>

      <input
        placeholder="Título da tarefa"
        value={tituloTarefa}
        onChange={e => setTituloTarefa(e.target.value)}
      />

      <select
        value={prioridade}
        onChange={e =>
          setPrioridade(e.target.value as Tarefa['prioridade'])
        }
      >
        <option value="Alta">Alta</option>
        <option value="Média">Média</option>
        <option value="Baixa">Baixa</option>
      </select>

      <select
        value={projetoSelecionado}
        onChange={e => setProjetoSelecionado(e.target.value)}
      >
        <option value="">Selecionar projeto</option>

        {projetos.map(projeto => (
          <option key={projeto.id} value={projeto.id}>
            {projeto.nome}
          </option>
        ))}
      </select>

      <button
        disabled={ocupado}
        onClick={adicionarTarefa}
      >
        Adicionar Tarefa
      </button>

      <h2>Lista de Projetos</h2>

      {projetos.map(projeto => (
        <section key={projeto.id}>
          <h3>{projeto.nome}</h3>

          <button
            disabled={ocupado}
            onClick={() => editarProjeto(projeto.id)}
          >
            Editar Projeto
          </button>

          <button
            disabled={ocupado}
            onClick={() => excluirProjeto(projeto.id)}
          >
            Excluir Projeto
          </button>

          {projeto.tarefas.map(tarefa => (
            <p key={tarefa.id}>
              {tarefa.titulo} — {tarefa.prioridade}{' '}

              <button
                disabled={ocupado}
                onClick={() =>
                  concluirTarefa(projeto.id, tarefa.id)
                }
              >
                {tarefa.concluida ? 'Reabrir' : 'Concluir'}
              </button>

              <button
                disabled={ocupado}
                onClick={() =>
                  editarTarefa(projeto.id, tarefa.id)
                }
              >
                Editar
              </button>

              <button
                disabled={ocupado}
                onClick={() =>
                  excluirTarefa(projeto.id, tarefa.id)
                }
              >
                Excluir
              </button>

              {tarefa.concluida && ' ✅'}
            </p>
          ))}
        </section>
      ))}
    </main>
  )
}

export default App