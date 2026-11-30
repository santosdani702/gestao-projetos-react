import { createContext, useContext, useState } from 'react'
import type { ReactNode, Dispatch, SetStateAction } from 'react'
import type { IProjeto } from './models'

interface ProjetosContextType {
  projetos: IProjeto[]
  setProjetos: Dispatch<SetStateAction<IProjeto[]>>
}

const ProjetosContext = createContext<ProjetosContextType | undefined>(
  undefined
)

export function ProjetosProvider({ children }: { children: ReactNode }) {
  const [projetos, setProjetos] = useState<IProjeto[]>([])

  return (
    <ProjetosContext.Provider value={{ projetos, setProjetos }}>
      {children}
    </ProjetosContext.Provider>
  )
}

export function useProjetos() {
  const context = useContext(ProjetosContext)

  if (!context) {
    throw new Error('ProjetosProvider não encontrado.')
  }

  return context
}