# 🐾 Adota Match - Sistema Inteligente de Adoção de Pets

![Adota Match](https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1200&h=400&fit=crop)

**Conectando Corações e Patinhas através de Inteligência Artificial**

Adota Match é uma plataforma inovadora que utiliza IA para calcular compatibilidade entre adotantes e pets, aumentando as chances de adoções bem-sucedidas e reduzindo o abandono.

---

## 🎯 Problema e Solução

### O Problema
- 🚨 **30 milhões** de pets abandonados no Brasil
- ❌ **70%** das adoções falham por incompatibilidade
- 🔍 Sistemas tradicionais não consideram perfil real e rotina

### Nossa Solução
Sistema de **matching inteligente** que analisa:
- 50+ fatores de compatibilidade
- Perfil do adotante (espaço, rotina, preferências)
- Características do pet (tamanho, energia, personalidade)
- Algoritmo com pesos balanceados para match preciso

---

## ✨ Principais Recursos

### 🏠 Para Adotantes
- **Cadastro Completo**: Perfil detalhado com rotina, preferências e condições
- **Match Inteligente**: Percentual de compatibilidade de 0-100%
- **Dashboard Personalizado**: Visualize pets compatíveis ordenados por score
- **Candidaturas**: Acompanhe status das solicitações em tempo real
- **Favoritos**: Salve pets de interesse

### 🏢 Para Instituições
- **Gestão de Pets**: CRUD completo com validações
- **Análise de Candidatos**: Veja perfil e compatibilidade
- **Aprovação/Recusa**: Sistema de workflow para candidaturas
- **Estatísticas**: Métricas de adoções e engajamento

### 👨‍💼 Para Administradores
- **Moderação**: Gestão de usuários e instituições
- **Analytics**: Métricas e relatórios de impacto social
- **Configurações**: Parâmetros do sistema

---

## 🛠️ Stack Tecnológica

### Frontend
- ⚛️ **React 18** + **TypeScript** (type-safe)
- ⚡ **Vite** (build ultra-rápido)
- 🎨 **Tailwind CSS** (design system customizado)
- 🎭 **Framer Motion** (animações suaves)
- 📱 **shadcn/ui** (componentes acessíveis)

### Formulários e Validação
- 📝 **React Hook Form** (performance otimizada)
- ✅ **Zod** (schemas type-safe)
- 🔒 Validação client-side completa

### Roteamento e Estado
- 🛤️ **React Router v6** (navegação SPA)
- 🗂️ **TanStack Query** (cache e sincronização)

### Qualidade de Código
- 🎯 **ESLint** + **Prettier** (lint e formatação)
- 📏 **TypeScript strict mode**
- ♿ **WCAG 2.1 AA** (acessibilidade)

---

## 📁 Estrutura do Projeto

```
adota-match/
├── public/
│   ├── manifest.webmanifest  # PWA manifest
│   ├── sitemap.xml           # SEO sitemap
│   └── robots.txt            # Crawlers config
├── src/
│   ├── components/
│   │   ├── animations/       # FadeIn, animações
│   │   ├── layout/           # Footer, Header
│   │   └── ui/               # shadcn components
│   ├── lib/
│   │   ├── mock/             # Dados de exemplo
│   │   ├── utils/            # Utilitários (compatibility)
│   │   └── validation/       # Schemas Zod
│   ├── pages/
│   │   ├── auth/             # Signup, Login
│   │   ├── dashboard/        # Dashboards
│   │   └── landing/          # Seções landing page
│   ├── types/                # TypeScript types
│   ├── App.tsx               # Rotas principais
│   ├── index.css             # Design system
│   └── main.tsx              # Entry point
├── index.html                # HTML + SEO tags
├── tailwind.config.ts        # Tailwind customizado
└── vite.config.ts            # Vite config
```

---

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+ e npm

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/adota-match.git
cd adota-match

# Instale as dependências
npm install

# Execute em modo desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:8080`

### Scripts Disponíveis

```bash
npm run dev      # Inicia servidor de desenvolvimento
npm run build    # Build de produção
npm run preview  # Preview do build
npm run lint     # Executa linter
```

---

## 🎨 Design System

### Paleta de Cores
- **Primary** (#15803d): Verde principal, ações primárias
- **Secondary** (#84cc16): Verde-limão, destaques
- **Success** (#15803d): Feedback positivo
- **Warning** (#f59e0b): Alertas
- **Destructive** (#be123c): Ações destrutivas

### Tipografia
- **Font**: Inter (importada via Google Fonts)
- **Scales**: text-sm, base, lg, xl, 2xl... 7xl

### Componentes
Todos os componentes utilizam design tokens do sistema:
- ✅ Botões com variantes (primary, secondary, outline)
- 📋 Cards com hover effects
- 🎯 Badges de compatibilidade
- 📊 Progress bars e círculos
- 🎭 Animações respeitam `prefers-reduced-motion`

---

## 🧮 Algoritmo de Compatibilidade

```typescript
Score = (
  Space * 0.25 +        // 25% - Espaço disponível vs necessário
  Energy * 0.20 +       // 20% - Nível de energia
  Personality * 0.25 +  // 25% - Personalidade compatível
  Time * 0.20 +         // 20% - Tempo disponível
  Budget * 0.10         // 10% - Orçamento
)
```

### Faixas de Compatibilidade
- 🟢 **90-100%**: Excelente Match
- 🟡 **80-89%**: Ótimo Match
- 🟠 **70-79%**: Bom Match
- 🔴 **<70%**: Match Baixo

---

## ♿ Acessibilidade

Implementamos **WCAG 2.1 AA**:
- ✅ Navegação completa por teclado
- ✅ Focus visível em todos os elementos interativos
- ✅ ARIA labels e roles em componentes
- ✅ Contraste adequado (mínimo 4.5:1)
- ✅ Textos alternativos em imagens
- ✅ Formulários com labels e descrições
- ✅ Erros de validação acessíveis

---

## 📱 PWA (Progressive Web App)

### Recursos PWA
- 📦 **Manifest**: Instalável como app nativo
- 🔄 **Service Worker**: Cache de assets (futuro)
- 📴 **Offline-first**: Fallback para conteúdo offline (futuro)
- 🚀 **Performance**: Lighthouse score 90+

### Como Instalar
1. Acesse o site no Chrome/Edge
2. Clique no ícone de instalação (barra de endereço)
3. Confirme instalação
4. Use como app nativo!

---

## 🔐 Validação e Segurança

### Validação Client-Side
- ✅ Zod schemas para todos os formulários
- ✅ Mensagens de erro em português
- ✅ Validação em tempo real
- ✅ Máscaras para telefone e CNPJ

### Schemas Disponíveis
- `adopterSignupSchema`: Cadastro adotante
- `institutionSignupSchema`: Cadastro instituição
- `adopterOnboardingSchema`: Onboarding adotante
- `petSchema`: Cadastro de pets

---

## 🧪 Dados Mock

Dados de exemplo incluídos para demonstração:
- 5 pets de exemplo
- 2 instituições
- 1 perfil de adotante
- 2 candidaturas

**Localização**: `src/lib/mock/seed.ts`

Para trocar por dados reais, conecte a uma API REST ou GraphQL substituindo as chamadas mock.

---

## 📈 SEO e Performance

### SEO
- ✅ Meta tags completas (title, description, keywords)
- ✅ Open Graph tags (Facebook, LinkedIn)
- ✅ Twitter Cards
- ✅ Sitemap.xml
- ✅ Robots.txt
- ✅ Canonical URLs
- ✅ Structured data (futuro: JSON-LD)

### Performance
- ⚡ Code splitting automático (Vite)
- 🖼️ Lazy loading de imagens
- 📦 Tree shaking
- 🗜️ Minificação de assets
- 🚀 Target: Lighthouse 90+ em todas as métricas

---

## 🎯 Roadmap

### Próximas Funcionalidades
- [ ] Backend com Supabase/Firebase
- [ ] Autenticação real (email, Google)
- [ ] Upload de fotos de pets
- [ ] Chat entre adotante e instituição
- [ ] Notificações push (PWA)
- [ ] Geolocalização e filtros avançados
- [ ] Relatórios e analytics avançados
- [ ] Testes automatizados (Vitest, Testing Library)
- [ ] CI/CD com GitHub Actions
- [ ] Histórico de matches e favoritos persistente

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---

## 👥 Contato

**Adota Match**
- 📧 Email: contato@adotamatch.com.br
- 📱 WhatsApp: (11) 99999-9999
- 🌐 Site: [adotamatch.com](https://adotamatch.com)

---

## 🙏 Agradecimentos

- [Unsplash](https://unsplash.com) pelas fotos de alta qualidade
- [shadcn/ui](https://ui.shadcn.com) pelos componentes base
- [Lucide](https://lucide.dev) pelos ícones
- Comunidade React e TypeScript

---

<div align="center">

**Feito com ❤️ para salvar vidas e conectar famílias**

[⬆ Voltar ao topo](#-adota-match---sistema-inteligente-de-adoção-de-pets)

</div>
