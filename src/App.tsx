import { useProjetos } from './ProjetosContext'
import { useEffect, useState } from 'react'
import { Project, Task } from './models'
import type {
  IProjeto as Projeto,
  ITarefa as Tarefa,
  Status,
  Prioridade
} from './models'
import './App.css'

const API_URL = 'http://localhost:3001/projetos'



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

function calcularProgresso(tarefas: Tarefa[]) {
  if (tarefas.length === 0) return 0

  return Math.round(
    tarefas.filter(t => t.concluida).length /
    tarefas.length * 100
  )
}

function dataValida(valor: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false

  const data = new Date(valor + 'T00:00:00Z')

  return !Number.isNaN(data.getTime()) &&
    data.toISOString().slice(0, 10) === valor
}

function App() {
  const { projetos, setProjetos } = useProjetos()
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [tituloTarefa, setTituloTarefa] = useState('')
  const [descricaoTarefa, setDescricaoTarefa] = useState('')
  const [dataConclusao, setDataConclusao] = useState('')
  const [prioridade, setPrioridade] =
    useState<Prioridade>('Média')
  const [projetoSelecionado, setProjetoSelecionado] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(true)

  useEffect(() => {
    pedidoAPI<Projeto[]>(API_URL)
      .then(dados => {
        setProjetos(dados.map(p => ({
          ...p,
          descricao: p.descricao ?? '',
          tarefas: p.tarefas.map(t => ({
            ...t,
            descricao: t.descricao ?? '',
            dataConclusao: t.dataConclusao ?? '',
            status: t.status ??
              (t.concluida ? 'Concluída' : 'Pendente')
          }))
        })))
      })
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
    if (!nome.trim() || !descricao.trim()) {
      setErro('Preencha o nome e a descrição do projeto.')
      return
    }

    await executar(async () => {
      const novoProjeto = await pedidoAPI<Projeto>(
        API_URL,
        'POST',
       new Project(nome.trim(), descricao.trim())
      )

      setProjetos(anteriores => [
        ...anteriores,
        novoProjeto
      ])

      setNome('')
      setDescricao('')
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

    if (novoNome === null) return

    const novaDescricao = window.prompt(
      'Nova descrição do projeto:',
      projeto.descricao
    )

    if (novaDescricao === null) return

    if (!novoNome.trim() || !novaDescricao.trim()) {
      setErro('O nome e a descrição são obrigatórios.')
      return
    }

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        nome: novoNome.trim(),
        descricao: novaDescricao.trim()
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
    if (
      !tituloTarefa.trim() ||
      !descricaoTarefa.trim() ||
      !dataValida(dataConclusao) ||
      !projetoSelecionado
    ) {
      setErro('Preencha todos os campos da tarefa com dados válidos.')
      return
    }

    const projeto = projetos.find(
      p => p.id === projetoSelecionado
    )

    if (!projeto) return

   const novaTarefa = new Task(
  tituloTarefa.trim(),
  descricaoTarefa.trim(),
  dataConclusao,
  prioridade
)
    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        tarefas: [...projeto.tarefas, novaTarefa]
      })

      setTituloTarefa('')
      setDescricaoTarefa('')
      setDataConclusao('')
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

    if (novoTitulo === null) return

    const novaDescricao = window.prompt(
      'Nova descrição da tarefa:',
      tarefa.descricao
    )

    if (novaDescricao === null) return

    const novaData = window.prompt(
      'Nova data de conclusão (AAAA-MM-DD):',
      tarefa.dataConclusao
    )

    if (novaData === null) return

    if (
      !novoTitulo.trim() ||
      !novaDescricao.trim() ||
      !dataValida(novaData)
    ) {
      setErro('Introduza dados válidos para a tarefa.')
      return
    }

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        tarefas: projeto.tarefas.map(t =>
          t.id === tarefaId
            ? {
                ...t,
                titulo: novoTitulo.trim(),
                descricao: novaDescricao.trim(),
                dataConclusao: novaData
              }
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

  async function alterarStatus(
    projetoId: string,
    tarefaId: number,
    status: Status
  ) {
    const projeto = projetos.find(p => p.id === projetoId)
    if (!projeto) return

    await executar(async () => {
      await atualizarProjeto({
        ...projeto,
        tarefas: projeto.tarefas.map(t =>
          t.id === tarefaId
            ? {
                ...t,
                status,
                concluida: status === 'Concluída'
              }
            : t
        )
      })
    })
  }

  const totalProjetos = projetos.length
  const todasTarefas = projetos.flatMap(p => p.tarefas)
  const totalTarefas = todasTarefas.length

  const tarefasConcluidas = todasTarefas.filter(
    t => t.concluida
  ).length

  const tarefasPendentes = todasTarefas.filter(
    t => t.status === 'Pendente'
  ).length

  const tarefasEmProgresso = todasTarefas.filter(
    t => t.status === 'Em progresso'
  ).length

  const progresso = calcularProgresso(todasTarefas)

  return (
    <main>
      <h1>Sistema de Gestão de Projetos</h1>

      {erro && (
        <p role="alert" style={{ color: 'red' }}>
          {erro}
        </p>
      )}

      {ocupado && <p>A comunicar com a API...</p>}

      <h2>Dashboard</h2>

      <section>
        <p>Total de projetos: {totalProjetos}</p>
        <p>Total de tarefas: {totalTarefas}</p>
        <p>Tarefas concluídas: {tarefasConcluidas}</p>
        <p>Tarefas pendentes: {tarefasPendentes}</p>
        <p>Tarefas em progresso: {tarefasEmProgresso}</p>
        <p>Progresso geral: {progresso}%</p>

        <progress value={progresso} max={100} />
      </section>

      <h2>Adicionar Projeto</h2>

      <input
        placeholder="Nome do projeto"
        value={nome}
        onChange={e => setNome(e.target.value)}
      />

      <textarea
        placeholder="Descrição do projeto"
        value={descricao}
        onChange={e => setDescricao(e.target.value)}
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

      <textarea
        placeholder="Descrição da tarefa"
        value={descricaoTarefa}
        onChange={e => setDescricaoTarefa(e.target.value)}
      />

      <label>
        Data prevista de conclusão:
        <input
          type="date"
          value={dataConclusao}
          onChange={e => setDataConclusao(e.target.value)}
        />
      </label>

      <select
        value={prioridade}
        onChange={e =>
          setPrioridade(e.target.value as Prioridade)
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
          <p>{projeto.descricao}</p>

          <p>Total de tarefas: {projeto.tarefas.length}</p>
          <p>
            Progresso: {calcularProgresso(projeto.tarefas)}%
          </p>

          <progress
            value={calcularProgresso(projeto.tarefas)}
            max={100}
          />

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
            <div
              key={tarefa.id}
              style={{
                borderLeft: `4px solid ${
                  tarefa.concluida
                    ? '#28a745'
                    : tarefa.status === 'Em progresso'
                      ? '#e5a000'
                      : '#3265b8'
                }`,
                padding: '12px',
                marginTop: '15px'
              }}
            >
              <h4>{tarefa.titulo}</h4>
              <p>{tarefa.descricao}</p>
              <p>Prioridade: {tarefa.prioridade}</p>
              <p>Data prevista: {tarefa.dataConclusao || 'Não definida'}</p>
              <p>Status: {tarefa.status}</p>

              <select
                disabled={ocupado}
                value={tarefa.status}
                onChange={e =>
                  alterarStatus(
                    projeto.id,
                    tarefa.id,
                    e.target.value as Status
                  )
                }
              >
                <option value="Pendente">Pendente</option>
                <option value="Em progresso">Em progresso</option>
                <option value="Concluída">Concluída</option>
              </select>

              <button
                disabled={ocupado}
                onClick={() =>
                  alterarStatus(
                    projeto.id,
                    tarefa.id,
                    tarefa.concluida ? 'Pendente' : 'Concluída'
                  )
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
            </div>
          ))}
        </section>
      ))}
    </main>
  )
}

export default App