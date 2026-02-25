import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'BC Map — Mapa de Balneário Camboriú',
  description: 'Encontre restaurantes, postos, hospitais, praias e muito mais em Balneário Camboriú.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
