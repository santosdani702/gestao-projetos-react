import { describe, it, expect } from 'vitest'
import { Project, Task } from './models'

describe('Gestão de Projetos', () => {
  it('Deve criar um projeto corretamente', () => {
    const projeto = new Project(
      'Website',
      'Desenvolvimento de website'
    )

    expect(projeto.nome).toBe('Website')
    expect(projeto.tarefas).toHaveLength(0)
  })

  it('Deve criar uma tarefa pendente', () => {
    const tarefa = new Task(
      'Criar página',
      'Desenvolver interface',
      '2026-12-10',
      'Alta'
    )

    expect(tarefa.titulo).toBe('Criar página')
    expect(tarefa.status).toBe('Pendente')
    expect(tarefa.concluida).toBe(false)
  })

  it('Deve adicionar uma tarefa ao projeto', () => {
    const projeto = new Project('Website', 'Descrição')

    const tarefa = new Task(
      'Criar página',
      'Interface',
      '2026-12-10',
      'Alta'
    )

    projeto.tarefas.push(tarefa)
    expect(projeto.tarefas).toHaveLength(1)
    expect(projeto.tarefas[0]).toBe(tarefa)
  })
})