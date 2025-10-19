# ⚡ TLDR: Limpar Banco em 30 Segundos

## 🎯 O Que Você Quer

Limpar todos os **pets** e **candidaturas (applications)** do banco.

---

## ✂️ O Script

```sql
DELETE FROM public.applications;
DELETE FROM public.pets;
ALTER SEQUENCE public.applications_id_seq RESTART WITH 1;
ALTER SEQUENCE public.pets_id_seq RESTART WITH 1;
```

---

## 📋 Como Fazer

1. Abra: https://app.supabase.com/
2. Projeto: `zcuuogfjcttxwkwerhwb`
3. Menu: SQL Editor
4. Cole o script acima
5. Click: Run (ou Ctrl+Enter)
6. Pronto! ✅

---

## ✅ Resultado

```
Pets: 0
Applications: 0
```

---

## 🚨 Cuidados

- ⚠️ Isto DELETA permanentemente!
- ⚠️ Não pode desfazer!
- ✅ Faça backup se quiser: `supabase db pull --linked`

---

## 📖 Mais Opções?

Veja: `OPCOES_LIMPEZA_BANCO.md`

- Limpar apenas applications
- Limpar apenas pets
- Limpar por instituição
- Limpar por data
- Limpar por status
- Etc.

---

**Tempo:** 30 segundos  
**Dificuldade:** ⭐ Fácil  
**Risco:** 🔴 Alto (deleta tudo)
