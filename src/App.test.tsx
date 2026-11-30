// @vitest-environment jsdom

import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import App from './App'
import { ProjetosProvider } from './ProjetosContext'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function prepararAplicacao() {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => []
  }))

  render(
    <ProjetosProvider>
      <App />
    </ProjetosProvider>
  )
}

describe('Componente App', () => {
  it('Deve apresentar o dashboard', async () => {
    prepararAplicacao()

    expect(screen.getByText('Dashboard')).toBeTruthy()

    await screen.findByRole('button', {
      name: 'Adicionar Projeto'
    })
  })

  it('Deve validar os campos obrigatórios', async () => {
    prepararAplicacao()

    const botao = screen.getByRole('button', {
      name: 'Adicionar Projeto'
    })

    await vi.waitFor(() => {
      expect(botao.hasAttribute('disabled')).toBe(false)
    })

    fireEvent.click(botao)

    expect(screen.getByRole('alert').textContent)
      .toContain('Preencha o nome e a descrição')
  })
})