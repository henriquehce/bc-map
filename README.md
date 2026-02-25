# 🌊 BC Map — Mapa Interativo de Balneário Camboriú

Mapa interativo para encontrar restaurantes, postos, hospitais, praias e muito mais em BC.

## ✨ Funcionalidades

- **Mapa interativo** com OpenStreetMap (100% gratuito)
- **Filtro por categoria** com contadores em tempo real
- **Modal de detalhes** ao clicar em um pin (endereço, telefone, horário, link Google Maps)
- **Formulário de sugestão** pública com geocoding automático
- **Painel admin** com autenticação para aprovar/rejeitar sugestões e gerenciar locais
- **Modo demo** — funciona sem Supabase configurado (ótimo para testar localmente)

---

## 🚀 Rodando localmente

### Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn

### 1. Instale as dependências

```bash
npm install
```

### 2. Rode em modo demo (sem banco de dados)

Basta rodar sem configurar nada:

```bash
npm run dev
```

Acesse `http://localhost:3000` — o mapa já vai carregar com dados de exemplo.

O painel admin em `http://localhost:3000/admin` aceita qualquer email e senha no modo demo.

---

## ⚙️ Configuração completa com Supabase

Para ter banco de dados real, autenticação e dados persistentes:

### 1. Crie uma conta no Supabase

Acesse [supabase.com](https://supabase.com) e crie um projeto gratuito.

### 2. Configure o banco de dados

No painel do Supabase, vá em **SQL Editor** e execute o conteúdo do arquivo:

```
supabase-setup.sql
```

Isso cria as tabelas `places` e `suggestions` com as políticas de segurança corretas.

### 3. Crie o usuário admin

No Supabase, vá em **Authentication → Users → Add user** e crie seu usuário admin.

### 4. Configure as variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.local.example .env.local
```

Edite `.env.local` com suas credenciais (encontradas em **Settings → API** no Supabase):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. Rode o projeto

```bash
npm run dev
```

---

## 📁 Estrutura do projeto

```
src/
├── app/
│   ├── page.tsx          # Página principal com o mapa
│   ├── sugerir/
│   │   └── page.tsx      # Formulário de sugestão pública
│   └── admin/
│       └── page.tsx      # Painel de administração
├── components/
│   ├── Map.tsx           # Componente do mapa (Leaflet)
│   ├── PlaceModal.tsx    # Modal de detalhes do local
│   └── CategoryFilter.tsx # Barra de filtros por categoria
├── lib/
│   ├── supabase.ts       # Client do Supabase
│   └── demo-data.ts      # Dados de exemplo para modo demo
└── types/
    └── index.ts          # Tipos TypeScript e categorias
```

---

## 🗂️ Categorias disponíveis

| Emoji | Categoria |
|-------|-----------|
| 🍽️ | Restaurante |
| ⛽ | Posto |
| 🚒 | Bombeiros |
| 🏥 | Hospital |
| 💊 | Farmácia |
| 🏨 | Hotel |
| 🏦 | Banco |
| 🛒 | Supermercado |
| 🏖️ | Praia |
| 📍 | Outro |

---

## 🌐 Deploy (produção)

### Vercel (recomendado — grátis)

1. Faça push para um repositório GitHub
2. Importe no [vercel.com](https://vercel.com)
3. Configure as variáveis de ambiente no painel da Vercel
4. Deploy automático a cada push!

---

## 💡 Próximos passos sugeridos

- [ ] Adicionar fotos dos locais (Supabase Storage)
- [ ] Busca por nome
- [ ] Clustering de marcadores para muitos pontos
- [ ] Compartilhar link direto para um local
- [ ] Versão PWA para instalar no celular
