# 🎯 Criar Adotante + Pet pela Plataforma (UI)

## ✅ Opção: Criar via Interface (SEM SQL)

Se você prefere criar tudo pela plataforma usando a UI, aqui está o passo-a-passo completo.

---

## 🚀 PASSO 1: Criar Adotante (Signup)

### 1.1 Ir para Signup

```
URL: http://localhost:5173/signup
ou
Clique em "Não tem conta? Cadastre-se"
```

### 1.2 Preencher Formulário de Signup

**Dados para usar:**

```
Email:              adopter.plataforma@test.com
Senha:              Senha123!
Confirmar Senha:    Senha123!
Nome Completo:      João Silva Adotante
Tipo de Usuário:    ADOPTER (selecione na dropdown)
```

**Clique em:** "Cadastrar"

---

## 📋 PASSO 2: Completar Perfil do Adotante (5 Steps)

Após signup, você será redirecionado para um **onboarding com 5 passos**. Preencha todos:

### PASSO 2.1: Moradia

```
Tipo de Moradia:      Casa
Espaço (m²):          120
```

### PASSO 2.2: Rotina & Orçamento

```
Horas Fora de Casa:   1 hora por dia
Orçamento Mensal:     R$ 2.000
Tem Crianças?:        ❌ NÃO
Tem Idosos?:          ❌ NÃO
Alguém tem alergia?:  ❌ NÃO
```

### PASSO 2.3: Cuidados & Veterinário (CRÍTICO PARA SCORE!)

```
Tempo para Exercícios:     4 horas/dia
Tolerância a Latidos:      Alta
Tolerância a Pelos:        Alta
Veterinário Próximo?:      ✅ SIM
Seguro Pet?:               ✅ SIM
```

### PASSO 2.4: Motivação & Ambiente (Usado pela IA)

```
Por que quer adotar?:      Busco companhia para corridas
Ambiente Social?:          Agitado - Muitas visitas
```

### PASSO 2.5: Preferências (CRÍTICO PARA SCORE!)

**Porte Preferido (selecione múltiplos):**

```
✅ Pequeno
✅ Médio
✅ Grande
```

**Nível de Energia (selecione múltiplos):**

```
✅ Baixa
✅ Média
✅ Alta (IMPORTANTE!)
```

**Personalidade (selecione múltiplos):**

```
✅ Calmo
✅ Brincalhão
✅ Independente
✅ Afetuoso
✅ Protetor
✅ Sociável
```

⚠️ **NOTA IMPORTANTE:**

- Este é o **PASSO 5** (último) do onboarding
- Selecione **múltiplas opções** em todos os checkboxes
- Isso garante overlap com pets
- **TODOS estes campos impactam o score de 70%**

---

## 🐾 PASSO 3: Criar Instituição (Para criar Pet)

### 3.1 Abrir Nova Aba e Ir para Signup

```
URL: http://localhost:5173/signup
```

### 3.2 Preencher Signup como INSTITUIÇÃO

```
Email:              instituicao.teste@example.com
Senha:              Senha123!
Confirmar Senha:    Senha123!
Nome:               Abrigo Animais Felizes
Tipo de Usuário:    INSTITUTION (dropdown)
Telefone:           (11) 98888-8888
```

**Clique:** "Cadastrar"

### 3.3 Completar Perfil da Instituição

```
Nome da Instituição:  Abrigo Animais Felizes
Descrição:            Somos um abrigo dedicado a salvar animais
Website:              www.abrigofelizes.com.br
Endereço:             Rua do Abrigo, 100
Cidade:               São Paulo
Estado:               SP
CEP:                  01234-567
```

**Clique:** "Salvar"

---

## ✨ PASSO 4: Criar Pet (Como Instituição)

### 4.1 Login como Instituição

Se você saiu, faça login novamente:

```
Email:    instituicao.teste@example.com
Senha:    Senha123!
```

### 4.2 Ir para Dashboard da Instituição

```
Clique em: "Dashboard" ou "Meus Pets"
Você verá a aba "Meus Pets"
```

### 4.3 Clique em "Adicionar Novo Pet"

### 4.4 Preencher Formulário do Pet

**Seção 1: Informações Básicas**

```
Nome do Pet:           Bob
Espécie:               Cachorro
Raça:                  Labrador Retriever
Tamanho:               Grande
Gênero:                Macho
Idade (Anos):          2
Idade (Meses):         6
Cor/Marcações:         Preto
Peso (kg):             32
```

**Seção 2: Saúde**

```
Status de Vacinação:           Completo
Castrado/Esterilizado?:        ✅ SIM
Microchip ID:                  CHIP123456
Histórico Médico:              Saudável, vem de lar que não podia cuidar
```

**Seção 3: Personalidade (CRÍTICO PARA MATCHING!)**

```
Energia do Pet:                Alta
Temperamento:                  Dócil
Personalidades (selecione múltiplas):
  ✅ Amigável
  ✅ Ativo
  ✅ Brincalhão
  ✅ Obediente

Descrição Completa:
"Bob é um Labrador super amigável, adora brincar e correr.
Perfeito para famílias ativas que adoram exercício.
Bom com crianças e outros pets."
```

**Seção 4: Compatibilidade**

```
Bom com Crianças?:             ✅ SIM
Bom com Outros Pets?:          ✅ SIM
Requer Experiência Avançada?:  ❌ NÃO
Necessidades Especiais:        Nenhuma
```

**Seção 5: Foto (IMPORTANTE!)**

```
Clique em: "Fazer Upload de Foto"
Selecione uma foto de cachorro
(ou use: https://via.placeholder.com/400?text=Dog+Bob)
```

**Seção 6: Adoção**

```
Taxa de Adoção:       R$ 500
Requisitos Adoção:    Precisa de espaço e atividades físicas diárias
```

### 4.5 Clique em "Salvar Pet"

---

## 🧪 PASSO 5: Testar o Matching

### 5.1 Fazer Logout

```
Clique em seu avatar/nome → "Logout"
```

### 5.2 Fazer Login como ADOTANTE

```
Email:    adopter.plataforma@test.com
Senha:    Senha123!
```

### 5.3 Ir para "Procurar Pets"

```
Clique em: "Procurar Pets" ou "Descobrir Pets"
```

### 5.4 VER O RESULTADO

🎉 **VOCÊ DEVE VER:**

- Pet "Bob" com informações
- **Score de compatibilidade: ~100%** ✅
- Botão "Quero Adotar"

---

## ✅ Se o Pet Não Aparecer

Se o pet **NÃO** aparecer:

### Checklist:

```
1. ❓ Score é < 70%?
   ✅ Solução: Ajustar dados do adotante/pet

2. ❓ Dados do adotante estão vazios?
   ✅ Solução: Voltar e preencher "Preferências de Pet"

3. ❓ Pet status = 'available'?
   ✅ Solução: Verificar no dashboard da instituição

4. ❓ Raça existe?
   ✅ Solução: Se raça "Labrador" não existir, criar durante signup
```

### Debug (DevTools)

```javascript
// Abra F12 → Console
// Digite:

const { data } = await supabase.functions.invoke("calculate-match", {
  body: { adopter_email: "adopter.plataforma@test.com" },
});

console.log("Matches:", data.matches);
console.log("Primeiro score:", data.matches[0]?.compatibility_score);
```

---

## 📊 Score Esperado

Com os dados fornecidos:

```
✅ Space:       100% (casa 120m² > 100m² necessário)
✅ Energy:      100% (muito-ativo + alta = perfeito)
✅ Personality: 100% (todas as traits combinam)
✅ Time:        100% (1h ausência < 8h necessário)
✅ Budget:      100% (R$ 2000 > R$ 600 necessário)

TOTAL = 100% ✅ (APARECE!)
```

---

## 🎬 Fluxo Visual

```
PASSO 1: Signup Adotante
   ↓
PASSO 2: Completar Perfil Adotante
   ↓ (IMPORTANTE: Preencher preferências!)
   ↓
PASSO 3: Signup Instituição (nova aba)
   ↓
PASSO 4: Completar Perfil Instituição
   ↓
PASSO 5: Criar Pet (como instituição)
   ↓ (IMPORTANTE: Personalidade + Energia!)
   ↓
PASSO 6: Logout
   ↓
PASSO 7: Login como Adotante
   ↓
PASSO 8: Ir para "Procurar Pets"
   ↓
✅ VER BOB COM 100% SCORE!
```

---

## ⚠️ Erros Comuns

### ❌ Erro 1: "Preferências não salvaram"

```
Solução: Verificar se há erro em vermelho no formulário
- Preencher todos os campos obrigatórios
- Clicar "Salvar" novamente
```

### ❌ Erro 2: "Pet criado mas não aparece"

```
Solução: Score < 70%
- Verificar dados do adotante (F12 → Console)
- Usar dados fornecidos neste guia
```

### ❌ Erro 3: "Raça 'Labrador' não existe"

```
Solução: Criar raça durante signup do pet
- Na dropdown "Raça", selecione uma existente
- Ou crie "Labrador Retriever" como nova raça
```

---

## 📱 Campos Que Mais Importam (Para Score 70%+)

### ⭐ Campos CRÍTICOS (Afetam DIRETAMENTE Score de 70%)

**Adotante (IMPACTAM NA FÓRMULA - 100% CRÍTICOS):**

- ✅ **Tipo de Moradia:** Casa (ou Apartamento/Sítio)
- ✅ **Espaço (m²):** 120+ m²
- ✅ **Estilo de Vida:** Muito Ativo
- ✅ **Horas Fora:** 0-2 horas/dia
- ✅ **Orçamento:** 1500+ reais
- ✅ **Energia Preferida:** ✅ Marque "Alta"
- ✅ **Personalidades:** ✅ Marque múltiplas (Amigável, Ativo, etc)
- ✅ **Temperamento:** Dócil

**Adotante (IMPACTAM EM PENALIDADES - CRÍTICOS):**

- ✅ **Tempo para Exercícios:** 4+ horas/dia
- ✅ **Tolerância a Latidos:** Alta
- ✅ **Tolerância a Pelos:** Alta
- ✅ **Tem Crianças?:** ❌ NÃO (penalidade se sim)
- ✅ **Tem Outros Pets?:** ❌ NÃO (penalidade se sim)
- ✅ **Ambiente Social:** Agitado (importa para raça)

**Pet (DEVE ser):**

- ✅ **Energia:** Alta
- ✅ **Temperamento:** Dócil
- ✅ **Personalidades:** Amigável, Ativo, Brincalhão
- ✅ **Bom com Crianças:** ✅ SIM
- ✅ **Bom com Pets:** ✅ SIM

### 📝 Campos que NÃO impactam Score (Informativos apenas)

- 💬 **Por que quer adotar?** - Usado APENAS pela IA
- 🏥 **Veterinário Próximo?** - Informativo (não afeta score)
- 🛡️ **Seguro Pet?** - Informativo (não afeta score)
- 👴 **Tem Idosos?** - Informativo (não afeta score)
- 🤧 **Alergia a Pelos?** - Informativo (não afeta score)

---

## 💡 Dica: Copiar para Rápido

Abra este arquivo em outra aba e mantenha aberto enquanto preenche o formulário. Copie os dados direto!

---

## 🎯 Tempo Estimado

```
Criar Adotante:       ~5 minutos
Criar Instituição:    ~3 minutos
Criar Pet:            ~5 minutos
Testar Matching:      ~2 minutos
─────────────────────────────
TOTAL:               ~15 minutos ✅
```

---

## ✅ Próximos Passos

1. ✅ Abra http://localhost:5173
2. ✅ Clique em "Cadastre-se"
3. ✅ Siga PASSO 1-2 (Adotante)
4. ✅ Siga PASSO 3-4 (Instituição + Pet)
5. ✅ Siga PASSO 5 (Teste)

**Sucesso! 🎉**

---

**Última atualização:** 19 de outubro de 2025
