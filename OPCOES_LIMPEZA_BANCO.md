# 🧹 Opções de Limpeza - Completa, Parcial ou Seletiva

Escolha a opção que melhor se adequa ao seu caso:

---

## 🔴 OPÇÃO 1: Limpar TUDO (Recomendado para Teste)

**Para:** Limpar completamente pets e applications
**Risco:** Alto - deleta TUDO
**Tempo:** 10 segundos

### Script

```sql
-- Limpar applications
DELETE FROM public.applications;

-- Limpar pets
DELETE FROM public.pets;

-- Resetar IDs
ALTER SEQUENCE public.applications_id_seq RESTART WITH 1;
ALTER SEQUENCE public.pets_id_seq RESTART WITH 1;
```

### Resultado

```
Pets: 0
Applications: 0
```

---

## 🟡 OPÇÃO 2: Limpar Apenas Applications (Manter Pets)

**Para:** Remover candidaturas mas manter os pets
**Risco:** Médio - deleta apenas applications
**Tempo:** 5 segundos

### Script

```sql
-- Limpar APENAS applications
DELETE FROM public.applications;

-- Resetar IDs
ALTER SEQUENCE public.applications_id_seq RESTART WITH 1;
```

### Resultado

```
Pets: 4 (mantém os 4 pets de teste)
Applications: 0 (remove todas as candidaturas)
```

---

## 🟠 OPÇÃO 3: Limpar Apenas Pets (Manter Applications)

**Para:** Remover pets mas manter histórico de candidaturas
**Risco:** Médio - deleta apenas pets
**Tempo:** 5 segundos

### Script

```sql
-- Limpar APENAS pets
DELETE FROM public.pets;

-- Resetar IDs
ALTER SEQUENCE public.pets_id_seq RESTART WITH 1;
```

### Resultado

```
Pets: 0 (remove todos os pets)
Applications: 5 (mantém histórico de candidaturas)
```

**⚠️ Nota:** Applications órfãs sem pet podem causar erro se houver foreign key

---

## 🟢 OPÇÃO 4: Limpeza Seletiva - Por Instituição

**Para:** Limpar apenas pets de uma instituição específica
**Risco:** Baixo - só deleta dados específicos
**Tempo:** 5 segundos

### Script

```sql
-- Remover pets de uma instituição específica
-- Exemplo: Remover pets da instituição "inst-test-001"

DELETE FROM public.applications
WHERE pet_id IN (
  SELECT id FROM public.pets
  WHERE institution_id = 'inst-test-001'
);

DELETE FROM public.pets
WHERE institution_id = 'inst-test-001';
```

### Resultado

```
Pets: 3 (remove 1, mantém 3 de outras instituições)
Applications: 4 (remove candidaturas do pet deletado)
```

---

## 🔵 OPÇÃO 5: Limpeza Seletiva - Por Data

**Para:** Limpar pets criados antes/depois de uma data
**Risco:** Baixo - só deleta dados de um período
**Tempo:** 5 segundos

### Script

```sql
-- Remover pets criados nos últimos 7 dias
DELETE FROM public.applications
WHERE pet_id IN (
  SELECT id FROM public.pets
  WHERE created_at > NOW() - INTERVAL '7 days'
);

DELETE FROM public.pets
WHERE created_at > NOW() - INTERVAL '7 days';
```

### Ou para período específico:

```sql
-- Remover pets criados ANTES de 19 de outubro de 2025
DELETE FROM public.applications
WHERE pet_id IN (
  SELECT id FROM public.pets
  WHERE created_at < '2025-10-19'::timestamp
);

DELETE FROM public.pets
WHERE created_at < '2025-10-19'::timestamp;
```

---

## 🟣 OPÇÃO 6: Limpeza Seletiva - Por Status

**Para:** Remover applications com status específico
**Risco:** Baixo - só deleta dados de um status
**Tempo:** 5 segundos

### Script

```sql
-- Remover APENAS applications rejeitadas (rejected)
DELETE FROM public.applications
WHERE status = 'rejected';

-- Remover APENAS applications pendentes (pending)
DELETE FROM public.applications
WHERE status = 'pending';

-- Remover APENAS applications aprovadas (approved)
DELETE FROM public.applications
WHERE status = 'approved';
```

### Resultado (se remover apenas rejected)

```
Applications: 4 (remove 1 rejected, mantém approved + pending)
```

---

## 🖤 OPÇÃO 7: Limpeza de Teste - Remover Específicos

**Para:** Remover apenas dados de teste
**Risco:** Muito Baixo - só deleta dados marcados
**Tempo:** 5 segundos

### Script

```sql
-- Remover APENAS dados de teste (ID começa com 'test-')
DELETE FROM public.applications
WHERE id LIKE 'test-%' OR pet_id LIKE 'pet-test-%';

DELETE FROM public.pets
WHERE id LIKE 'pet-test-%';
```

### Resultado

```
Pets: 0 (remove 4 pets de teste)
Applications: 0 (remove 5 candidaturas de teste)
Outros dados: Intactos
```

---

## 📊 Tabela Comparativa

| Opção         | Deleta            | Mantém      | Risco          | Para Usar            |
| ------------- | ----------------- | ----------- | -------------- | -------------------- |
| 1️⃣ Tudo       | Apps + Pets       | Nada        | 🔴 Alto        | Limpeza total        |
| 2️⃣ Apps       | Applications      | Pets        | 🟡 Médio       | Resetar candidaturas |
| 3️⃣ Pets       | Pets              | Apps        | 🟡 Médio       | Resetar pets         |
| 4️⃣ Por Inst.  | Dados de 1 inst.  | Resto       | 🟢 Baixo       | Limpeza seletiva     |
| 5️⃣ Por Data   | Dados antigos     | Recentes    | 🟢 Baixo       | Limpeza temporal     |
| 6️⃣ Por Status | Apps rejeitadas   | Resto       | 🟢 Baixo       | Remover rejeitados   |
| 7️⃣ Teste      | Dados com prefixo | Dados reais | 🟢 Muito Baixo | Limpeza de teste     |

---

## 🎯 Recomendações por Cenário

### Cenário A: "Quero limpar TUDO para recomeçar"

→ **OPÇÃO 1: Limpar TUDO**

```sql
DELETE FROM public.applications;
DELETE FROM public.pets;
```

### Cenário B: "Quero remover candidates erradas, manter pets"

→ **OPÇÃO 2: Limpar Applications**

```sql
DELETE FROM public.applications;
```

### Cenário C: "Quero remover pets ruins, manter histórico"

→ **OPÇÃO 4: Limpeza Seletiva por Instituição**

```sql
DELETE FROM public.applications
WHERE pet_id IN (
  SELECT id FROM public.pets
  WHERE institution_id = 'inst-test-001'
);

DELETE FROM public.pets
WHERE institution_id = 'inst-test-001';
```

### Cenário D: "Quero remover dados de teste, manter dados reais"

→ **OPÇÃO 7: Remover Teste**

```sql
DELETE FROM public.applications
WHERE id LIKE 'test-%' OR pet_id LIKE 'pet-test-%';

DELETE FROM public.pets
WHERE id LIKE 'pet-test-%';
```

### Cenário E: "Quero remover candidaturas rejeitadas"

→ **OPÇÃO 6: Limpeza por Status**

```sql
DELETE FROM public.applications
WHERE status = 'rejected';
```

---

## ⚠️ Cuidados Importantes

### Antes de Executar

- [ ] Faça backup (supabase db pull --linked)
- [ ] Verifique os dados que será deletado
- [ ] Teste em development antes de production
- [ ] Confirme que é isso que quer deletar

### Durante Execução

- [ ] Não cancele a query no meio
- [ ] Não feche o navegador
- [ ] Espere até completar

### Depois de Executar

- [ ] Verifique que deletou o correto
- [ ] Se erro, restaure do backup
- [ ] Teste a aplicação funciona normal

---

## 🔄 Como Desfazer (Se Tiver Backup)

```bash
# Se fez backup antes:
supabase db push

# Se não fez backup:
# 😅 Desculpe, não tem como desfazer
# Aprenda com a lição e faça backup próxima vez!
```

---

## ✅ Passo-a-Passo Seguro

1. **Faça Backup**

   ```bash
   supabase db pull --linked
   ```

2. **Escolha a Opção** (veja acima)

3. **Copie o Script** da opção escolhida

4. **Cole no Supabase SQL Editor**

   - https://app.supabase.com
   - Projeto: zcuuogfjcttxwkwerhwb
   - SQL Editor
   - New Query

5. **Revise o Script** (leia antes de executar!)

6. **Execute** (Ctrl+Enter ou botão Run)

7. **Verifique**

   ```sql
   SELECT COUNT(*) FROM public.pets;
   SELECT COUNT(*) FROM public.applications;
   ```

8. **Confirme** que deletou o que esperava

---

**Versão:** 1.0  
**Data:** 19 de outubro de 2025  
**Status:** ✅ Pronto para usar
