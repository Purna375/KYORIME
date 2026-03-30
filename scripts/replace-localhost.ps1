$ErrorActionPreference = 'Stop'

$root = 'c:\Users\gidut\OneDrive\html files\Projects\Kyorime'
$excludeDirs = @('node_modules', '.next', '.git', 'logs', 'dist', 'build')

# Keep replacements explicit to avoid damaging unrelated content.
$replacements = [ordered]@{
  'ws://localhost:5000' = 'wss://kyorime.vercel.app'
  'http://localhost:5000/api' = 'https://kyorime.vercel.app/api'
  'http://localhost:5000' = 'https://kyorime.vercel.app'
  'http://localhost:3000' = 'https://kyorime-app.vercel.app'
  'http://localhost:3001' = 'https://kyorime-tnze.vercel.app'
  'http://localhost:3002' = 'https://kyorime-tnze.vercel.app'
  'redis://localhost:6379' = 'redis://your-redis-host:6379'
  '@localhost:' = '@your-db-host:'
  'JUDGE0_API_HOST=localhost' = 'JUDGE0_API_HOST=your-judge0-host'
}

$allowedFileNames = @('.env', '.env.example', '.env.local.example', '.env.interview.example', '.env.coding-practice.template')
$allowedExtensions = @('.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '.md', '.txt', '.yml', '.yaml', '.sh', '.bat')

$files = Get-ChildItem -Path $root -Recurse -File | Where-Object {
  $full = $_.FullName.ToLowerInvariant()
  -not ($excludeDirs | ForEach-Object { $full -like ('*\' + $_ + '\*') } | Where-Object { $_ })
} | Where-Object {
  $name = $_.Name.ToLowerInvariant()
  $ext = $_.Extension.ToLowerInvariant()
  $allowedFileNames -contains $name -or $allowedExtensions -contains $ext
}

$changed = New-Object System.Collections.Generic.List[string]

foreach ($file in $files) {
  try {
    $content = Get-Content -Path $file.FullName -Raw
  } catch {
    continue
  }

  $newContent = $content
  foreach ($from in $replacements.Keys) {
    $newContent = $newContent.Replace($from, $replacements[$from])
  }

  if ($newContent -ne $content) {
    Set-Content -Path $file.FullName -Value $newContent -NoNewline
    $changed.Add($file.FullName)
  }
}

Write-Output ('Changed files: ' + $changed.Count)
$changed | Select-Object -First 300
