
# AutoBio - Micro-SaaS de Vitrine Automotiva

Aplicação moderna para vendedores de carros criarem vitrines digitais focadas no Instagram Bio.

## Tecnologias
- React + TypeScript (Vite)
- Tailwind CSS (Dark Mode Premium)
- Supabase (Auth, DB, Storage)
- Lucide React (Ícones)
- React Router Dom (Navegação)

## Comandos para Instalação

```bash
npm install @supabase/supabase-js react-router-dom lucide-react
```

## Configuração do Supabase

### 1. Criar Tabelas (SQL Editor)
Copie e cole o SQL abaixo no painel SQL do seu projeto Supabase:

```sql
-- Tabela de Perfis
create table perfis (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  nome_loja text not null,
  whatsapp text not null,
  logo_url text,
  bio text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabela de Veículos
create table veiculos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  marca text not null,
  modelo text not null,
  ano integer not null,
  preco decimal(12, 2) not null,
  quilometragem integer not null,
  foto_url text not null,
  status text check (status in ('disponível', 'reservado', 'vendido')) default 'disponível' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar RLS e Criar Políticas
alter table perfis enable row level security;
create policy "Public profiles are viewable by everyone" on perfis for select using (true);
create policy "Users can update their own profile" on perfis for update using (auth.uid() = id);

alter table veiculos enable row level security;
create policy "Public vehicles are viewable by everyone" on veiculos for select using (true);
create policy "Users can manage their own vehicles" on veiculos for all using (auth.uid() = user_id);
```

### 2. Configurar Storage
No Supabase Storage, crie um bucket chamado `images` e marque-o como **Public**.

### 3. Configurar Variáveis de Ambiente
Atualize o arquivo `lib/supabase.ts` com o seu `supabaseUrl` e `supabaseAnonKey`.

## Estrutura de Rotas
- `/admin`: Dashboard privado para o vendedor.
- `/v/[username]`: Página pública da vitrine.
- `/login` / `/register`: Autenticação.
