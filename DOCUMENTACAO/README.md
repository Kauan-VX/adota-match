# 📚 Bem-vindo à Documentação Adopt Spark

Olá! Esta é a documentação centralizada do projeto **Adopt Spark**.

Se você é um **novo agent/desenvolvedor**, comece por aqui! 👇

---

## 🚀 Como Começar (5 minutos)

### 1️⃣ Entenda o que é Adopt Spark

```
Adopt Spark é uma plataforma de adoção de pets.
- Instituições registram pets
- Adotantes buscam e adotam pets
- Admin gerencia todo o sistema
```

**Arquivo:** [`01_ARQUITETURA.md`](./01_ARQUITETURA.md)

### 2️⃣ Conheça seus 3 tipos de usuário

```
👤 ADMIN
   - Gerencia tudo
   - Vê todos os dados
   - Pode fazer qualquer coisa

🐕 ADOPTER (Adotante)
   - Busca pets
   - Faz pedido de adoção
   - Vê seus pedidos

🏢 INSTITUTION (Instituição)
   - Registra pets
   - Analisa pedidos
   - Vê seus pets
```

**Arquivo:** [`04_TIPOS_USUARIOS.md`](./04_TIPOS_USUARIOS.md)

### 3️⃣ Localize-se na estrutura do código

```
src/
├── components/     → Componentes React
├── pages/          → Páginas/rotas
├── hooks/          → Lógica reutilizável
├── integrations/   → Supabase client
└── types/          → Tipos TypeScript
```

**Arquivo:** [`02_ESTRUTURA_PROJETO.md`](./02_ESTRUTURA_PROJETO.md)

### 4️⃣ Tenha comandos úteis na mão

```bash
npm run dev          # Inicia dev server
npm run build        # Build para produção
npm run lint         # Verifica qualidade
```

**Arquivo:** [`22_REFERENCIA_RAPIDA.md`](./22_REFERENCIA_RAPIDA.md)

### 5️⃣ Saiba termos técnicos

```
RLS = Row Level Security (permissões por row)
JWT = Token de autenticação
UUID = ID único
Supabase = Backend (banco + auth)
```

**Arquivo:** [`24_GLOSSARIO.md`](./24_GLOSSARIO.md)

---

## 🎯 Por Onde Começar Conforme sua Tarefa

### ❓ "Não entendo o projeto"

Leia nesta ordem:

1. [`01_ARQUITETURA.md`](./01_ARQUITETURA.md) - Visão geral
2. [`04_TIPOS_USUARIOS.md`](./04_TIPOS_USUARIOS.md) - Quem faz o que
3. [`21_GUIA_NOVO_AGENTE.md`](./21_GUIA_NOVO_AGENTE.md) - Checklist completo

### 🔧 "Preciso fazer uma mudança no código"

1. [`02_ESTRUTURA_PROJETO.md`](./02_ESTRUTURA_PROJETO.md) - Onde está?
2. [`03_TIPOS_DADOS.md`](./03_TIPOS_DADOS.md) - Qual é a estrutura?
3. [`06_PERMISSOES.md`](./06_PERMISSOES.md) - Tenho permissão?

### 🐛 "Algo não está funcionando"

1. [`23_TROUBLESHOOTING.md`](./23_TROUBLESHOOTING.md) - Problema conhecido?
2. [`22_REFERENCIA_RAPIDA.md`](./22_REFERENCIA_RAPIDA.md) - Commands úteis
3. [`06_PERMISSOES.md`](./06_PERMISSOES.md) - É problema de permissão?

### 🆕 "Quero adicionar um novo pet"

1. [`07_PETS.md`](./07_PETS.md) - Como funcionam pets
2. [`02_ESTRUTURA_PROJETO.md`](./02_ESTRUTURA_PROJETO.md) - Onde criar componente
3. [`03_TIPOS_DADOS.md`](./03_TIPOS_DADOS.md) - Tipos TypeScript

### 👤 "Como gerenciar adotantes?"

1. [`04_TIPOS_USUARIOS.md`](./04_TIPOS_USUARIOS.md) - Que é um adotante
2. [`05_AUTENTICACAO.md`](./05_AUTENTICACAO.md) - Como fazem login
3. [`11_ADMIN_PANEL.md`](./11_ADMIN_PANEL.md) - Dashboard admin

### 🔐 "Tenho erro de permissão/RLS"

**OBRIGATÓRIO:** [`06_PERMISSOES.md`](./06_PERMISSOES.md)

Este é o arquivo mais crítico quando algo não funciona.

---

## 📂 Todos os Documentos

### 🏗️ Fundação (Deve ler primeiro)

- **01_ARQUITETURA.md** - Stack, database, fluxos gerais
- **02_ESTRUTURA_PROJETO.md** - Organização do código
- **03_TIPOS_DADOS.md** - Interfaces TypeScript
- **04_TIPOS_USUARIOS.md** - Admin, Adopter, Institution
- **05_AUTENTICACAO.md** - Login, signup, JWT

### 🔐 Crítico para Problemas

- **06_PERMISSOES.md** - RLS, policies, acesso
- **23_TROUBLESHOOTING.md** - Resolvendo problemas

### 🎯 Funcionalidades

- **07_PETS.md** - Gestão de pets
- **08_ADOCOES.md** - Fluxo de adoção (⏳ em breve)
- **09_ADOTANTES.md** - Perfil de adotante (⏳ em breve)
- **10_INSTITUICOES.md** - Gestão de instituição (⏳ em breve)
- **11_ADMIN_PANEL.md** - Dashboard admin
- **12_ANALYTICS.md** - Métricas (⏳ em breve)

### 🛠️ Técnico

- **14_DATABASE.md** - Schema SQL completo (⏳ em breve)
- **15_API_ROUTES.md** - Edge Functions (⏳ em breve)
- **16_PERFORMANCE.md** - Otimizações (⏳ em breve)
- **17_SEGURANCA.md** - Boas práticas (⏳ em breve)

### 📖 Referência Rápida

- **21_GUIA_NOVO_AGENTE.md** - Checklist completo
- **22_REFERENCIA_RAPIDA.md** - Comandos, queries, snippets
- **24_GLOSSARIO.md** - Termos técnicos

---

## ✅ Checklist para Novo Dev

- ⬜ Li [`01_ARQUITETURA.md`](./01_ARQUITETURA.md)
- ⬜ Entendi [`04_TIPOS_USUARIOS.md`](./04_TIPOS_USUARIOS.md)
- ⬜ Achei a pasta certa em [`02_ESTRUTURA_PROJETO.md`](./02_ESTRUTURA_PROJETO.md)
- ⬜ Entendi tipos de dados [`03_TIPOS_DADOS.md`](./03_TIPOS_DADOS.md)
- ⬜ Testei login [`05_AUTENTICACAO.md`](./05_AUTENTICACAO.md)
- ⬜ Salvei RLS em favoritos [`06_PERMISSOES.md`](./06_PERMISSOES.md)
- ⬜ Rodei `npm run dev` com sucesso
- ⬜ Criei um conta de teste

---

## 🆘 Precisa de Ajuda Agora?

| Problema                    | Arquivo                 | Seção                 |
| --------------------------- | ----------------------- | --------------------- |
| Não consigo fazer login     | 05_AUTENTICACAO.md      | "Problemas Comuns"    |
| Erro de permissão           | 06_PERMISSOES.md        | "RLS Bloqueando"      |
| Componente não renderiza    | 23_TROUBLESHOOTING.md   | "Problemas Frontend"  |
| Database erro               | 23_TROUBLESHOOTING.md   | "Verificações Gerais" |
| Query SQL lenta             | 16_PERFORMANCE.md       | (em breve)            |
| Não sei onde colocar código | 02_ESTRUTURA_PROJETO.md | "Como Navegar"        |

---

## 🔑 3 Coisas Que Você PRECISA Saber

### 1️⃣ RLS (Row Level Security)

```
Se algo retorna vazio ou "sem permissão":
→ Procure em 06_PERMISSOES.md
→ Copie a query SQL de debug
→ Execute no Supabase SQL Editor
```

### 2️⃣ Tipos TypeScript

```
Se typescript reclama do tipo:
→ Procure em 03_TIPOS_DADOS.md
→ Copie a interface
→ Use no seu código
```

### 3️⃣ Comando Mágico

```bash
npm run build  # Se quebrou, tenta isso
```

---

## 📊 Status da Documentação

**9 de 23** documentos prontos ✅

| Categoria       | Pronto | Total | %       |
| --------------- | ------ | ----- | ------- |
| Fundação        | 5      | 5     | 100% ✅ |
| Crítico         | 2      | 2     | 100% ✅ |
| Funcionalidades | 1      | 4     | 25% ⏳  |
| Técnico         | 1      | 4     | 25% ⏳  |
| Referência      | 3      | 3     | 100% ✅ |

---

## 🚀 Próximos Passos para o Time

Documentos que serão criados em breve:

- ⏳ 08_ADOCOES.md - Como funciona adoção
- ⏳ 14_DATABASE.md - Schema SQL completo
- ⏳ 11_ADMIN_PANEL.md - Dashboard admin detalhado

---

## 💡 Dicas de Ouro

### Sempre fazer isso:

✅ Procurar em TROUBLESHOOTING antes de desistir
✅ Copiar SQL de debug dos docs
✅ Ler comentários no código
✅ Testar com nova aba no navegador

### Nunca fazer isso:

❌ Debugar sem abrir DevTools (F12)
❌ Acreditar em "funciona aqui" sem RLS
❌ Modificar RLS sem testes
❌ Fazer upload sem validação

---

## 📝 Mantendo Documentação Atualizada

**Quando você muda algo:**

1. Procure a seção relevante em um documento
2. Atualize com a nova informação
3. Atualize "Última atualização" no fim
4. Avise o time

**Exemplo:**

```
Você mudou a tabela 'pets'
→ Vá em 14_DATABASE.md (será criado)
→ Atualize o schema
→ Coloque data de hoje
```

---

## 🎓 Aprendendo

### Recomendado ler em ordem:

1. Este arquivo (README)
2. 01_ARQUITETURA.md
3. 04_TIPOS_USUARIOS.md
4. 05_AUTENTICACAO.md
5. 06_PERMISSOES.md (⭐ crucial)
6. 07_PETS.md (exemplo prático)
7. 02_ESTRUTURA_PROJETO.md
8. 03_TIPOS_DADOS.md
9. 22_REFERENCIA_RAPIDA.md (bookmark!)

---

## 🔗 Links Rápidos

- 🏠 [Arquitetura](./01_ARQUITETURA.md)
- 👥 [Tipos de Usuário](./04_TIPOS_USUARIOS.md)
- 🔐 [Permissões RLS](./06_PERMISSOES.md) ⭐
- 🐾 [Pets](./07_PETS.md)
- 🔍 [Referência Rápida](./22_REFERENCIA_RAPIDA.md)
- 🆘 [Troubleshooting](./23_TROUBLESHOOTING.md)
- 📖 [Glossário](./24_GLOSSARIO.md)

---

## 💬 Feedback

Se algum documento:

- Está confuso
- Tem erro
- Precisa de exemplo
- Está desatualizado

**Avise no Discord/Slack ou crie issue no GitHub!**

---

**Bem-vindo ao Adopt Spark! 🎉**

Qualquer dúvida, procure por aqui primeiro. Boa sorte! 🚀

---

_Documentação atualizada em: 19 de outubro de 2025_
_Versão: 1.0_
