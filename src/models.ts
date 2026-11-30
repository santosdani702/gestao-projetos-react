export type Status = 'Pendente' | 'Em progresso' | 'Concluída'

export type Prioridade = 'Alta' | 'Média' | 'Baixa'

export interface ITarefa {
  id: number
  titulo: string
  descricao: string
  dataConclusao: string
  prioridade: Prioridade
  status: Status
  concluida: boolean
}

export class Task implements ITarefa {
  id = Date.now()
  status: Status = 'Pendente'
  concluida = false

  titulo: string
  descricao: string
  dataConclusao: string
  prioridade: Prioridade

  constructor(
    titulo: string,
    descricao: string,
    dataConclusao: string,
    prioridade: Prioridade
  ) {
    this.titulo = titulo
    this.descricao = descricao
    this.dataConclusao = dataConclusao
    this.prioridade = prioridade
  }
}

export interface IProjeto {
  id: string
  nome: string
  descricao: string
  tarefas: ITarefa[]
}

export class Project implements IProjeto {
  id = crypto.randomUUID()
  tarefas: ITarefa[] = []

  nome: string
  descricao: string

  constructor(nome: string, descricao: string) {
    this.nome = nome
    this.descricao = descricao
  }
}