#!/bin/bash
# ==========================================
# TESTAR LOGIN DO ADMIN
# ==========================================

echo "🔐 Testando login do admin..."
echo "Email: sayceplayer@gmail.com"
echo "Senha: Kauan2907"
echo ""

response=$(curl -s "https://zcuuogfjcttxwkwerhwb.supabase.co/auth/v1/token?grant_type=password" \
  -H "accept: */*" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjdXVvZ2ZqY3R0eHdrd2VyaHdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzNjI4MzgsImV4cCI6MjA3NDkzODgzOH0.L0lbz-v5rXBodpzdQ5xGZMz3LxtkcBP3cDH7a4QyVDI" \
  -H "content-type: application/json;charset=UTF-8" \
  --data-raw '{"email":"sayceplayer@gmail.com","password":"Kauan2907","gotrue_meta_security":{}}')

echo "📡 Resposta do servidor:"
echo "$response" | jq '.'

# Verificar se login foi bem-sucedido
if echo "$response" | jq -e '.access_token' > /dev/null 2>&1; then
    echo ""
    echo "✅ LOGIN BEM-SUCEDIDO!"
    echo ""
    echo "🎯 Próximos passos:"
    echo "1. Abra: http://localhost:5173/auth/login"
    echo "2. Email: sayceplayer@gmail.com"
    echo "3. Senha: Kauan2907"
    echo "4. Você será redirecionado para o AdminDashboard!"
    echo ""
    echo "💡 No AdminDashboard você pode:"
    echo "   ✅ Criar raças com IA (só nome + espécie = 25 campos!)"
    echo "   ✅ Ver todas instituições e adotantes"
    echo "   ✅ Suspender/reativar contas"
    echo "   ✅ Ver estatísticas completas"
else
    echo ""
    echo "❌ ERRO NO LOGIN!"
    echo "Verifique se:"
    echo "1. O script CRIAR-ADMIN-DIRETO.sql foi executado com sucesso"
    echo "2. A senha está correta: Kauan2907"
    echo "3. O email está correto: sayceplayer@gmail.com"
fi
