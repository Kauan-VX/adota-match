$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    breedName = "Poodle"
    species = "dog"
} | ConvertTo-Json

Write-Host "🧪 Testando função complete-breed-info..." -ForegroundColor Cyan
Write-Host "Enviando: $body" -ForegroundColor Gray

try {
    $response = Invoke-RestMethod -Uri "https://zcuuogfjcttxwkwerhwb.supabase.co/functions/v1/complete-breed-info" `
        -Method Post `
        -Headers $headers `
        -Body $body `
        -TimeoutSec 30
    
    Write-Host "`n✅ SUCESSO!" -ForegroundColor Green
    Write-Host "Resposta da IA:" -ForegroundColor Yellow
    $response | ConvertTo-Json -Depth 10 | Write-Host
    
} catch {
    Write-Host "`n❌ ERRO!" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    
    if ($_.ErrorDetails) {
        Write-Host "Detalhes:" -ForegroundColor Yellow
        Write-Host $_.ErrorDetails.Message -ForegroundColor Yellow
    }
}
