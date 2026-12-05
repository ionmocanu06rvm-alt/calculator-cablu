# =========================================================
# Generează verificare-carti.md din carti.js
# Pornire (din folderul tablou-sigurante):
#   powershell -ExecutionPolicy Bypass -File unelte\genereaza-verificare.ps1
# =========================================================

$folder = Split-Path -Parent $PSScriptRoot
$sursa = Join-Path $folder "carti.js"
$destinatie = Join-Path $folder "verificare-carti.md"

# Citim carti.js și păstrăm doar lista dintre „const CARTI = [” și ultimul „]”
$text = [IO.File]::ReadAllText($sursa, [Text.Encoding]::UTF8)
$inceput = $text.IndexOf("const CARTI = [")
if ($inceput -lt 0) { throw 'Nu găsesc „const CARTI = [” în carti.js' }
$inceput = $text.IndexOf("[", $inceput)
$sfarsit = $text.LastIndexOf("]")
$carti = $text.Substring($inceput, $sfarsit - $inceput + 1) | ConvertFrom-Json

$numeSigurante = @{
  1 = "Corelație luată drept cauză"
  2 = "Cherry-picking"
  3 = "Argumentul autorității"
  4 = '„Nu poate fi o coincidență”'   # apostrofuri, pentru că PowerShell ia „ ” drept ghilimele
  5 = "Raționament circular"
  6 = "Mutarea țintei"
  7 = "Briciul lui Occam ignorat"
}

function Format-Celula([string]$s) {
  return ($s -replace '\|', '\|' -replace "`r?`n", ' ')
}

$linii = New-Object System.Collections.Generic.List[string]
$linii.Add("# Verificarea cărților")
$linii.Add("")
$linii.Add("Fișier generat automat din ``carti.js`` de ``unelte/genereaza-verificare.ps1``. Nu-l modifica de mână.")
$linii.Add("")
$linii.Add("Cum verifici: citește fiecare carte, răspunsul și explicația. Dacă e bună, pune ``""verificat"": true`` la cartea respectivă în ``carti.js``.")
$linii.Add("Cărțile marcate cu ⚠️ sunt cele la care răspunsul poate fi discutabil.")
$linii.Add("")

$nesigure = @($carti | Where-Object { $_.nesigur }).Count
$verificate = @($carti | Where-Object { $_.verificat }).Count
$linii.Add("**Total:** $($carti.Count) cărți · **de discutat (⚠️):** $nesigure · **verificate:** $verificate")
$linii.Add("")
$linii.Add("| # | ID | Tip | Nivel | Domeniu | Afirmația (și variantele) | Răspuns corect | Explicație | Siguranță | Verificat |")
$linii.Add("|---|---|---|---|---|---|---|---|---|---|")

$nr = 0
foreach ($c in $carti) {
  $nr++
  $afirmatie = Format-Celula $c.text
  if ($c.variante) {
    foreach ($v in $c.variante) { $afirmatie += "<br>**$($v.id).** " + (Format-Celula $v.text) }
  }

  if ($c.corect -is [array] -or $c.corect -is [int] -or $c.corect -is [long]) {
    $raspuns = (@($c.corect) | ForEach-Object { "C$_ · " + $numeSigurante[[int]$_] }) -join " + "
  } elseif ($c.corect -eq "curat") {
    $raspuns = "Argument curat (Q0)"
  } else {
    $raspuns = "Varianta $($c.corect)"
  }

  $sigur = if ($c.nesigur) { "⚠️ " + (Format-Celula $c.nesigur) } else { "✓" }
  $bifat = if ($c.verificat) { "da" } else { "nu" }

  $linii.Add("| $nr | $($c.id) | $($c.tip) | $($c.nivel) | $($c.domeniu) | $afirmatie | $raspuns | $(Format-Celula $c.explicatie) | $sigur | $bifat |")
}

[IO.File]::WriteAllLines($destinatie, $linii, (New-Object Text.UTF8Encoding $false))
Write-Host "Gata: $destinatie ($($carti.Count) cărți)"
