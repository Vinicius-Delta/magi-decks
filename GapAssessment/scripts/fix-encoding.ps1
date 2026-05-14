$files = @(
  'C:\Users\Public\.delta\jimo\GapAssessment\src\screens\HomeScreen.tsx',
  'C:\Users\Public\.delta\jimo\GapAssessment\src\screens\CardScreen.tsx',
  'C:\Users\Public\.delta\jimo\GapAssessment\src\screens\ReviewScreen.tsx',
  'C:\Users\Public\.delta\jimo\GapAssessment\src\screens\__tests__\criticalPath.test.tsx'
)

$replacements = [ordered]@{
  'Nao encontramos este deck. Volte para a tela inicial e tente novamente.' = 'Não encontramos este deck. Volte para a tela inicial e tente novamente.'
  'Nao foi possivel carregar seu progresso agora.' = 'Não foi possível carregar seu progresso agora.'
  'Nao foi possivel abrir este deck agora. Tente novamente.' = 'Não foi possível abrir este deck agora. Tente novamente.'
  'Nao foi possivel retomar este deck agora.' = 'Não foi possível retomar este deck agora.'
  'Nao foi possivel carregar este deck agora.' = 'Não foi possível carregar este deck agora.'
  'Nao foi possivel salvar sua resposta. Tente novamente.' = 'Não foi possível salvar sua resposta. Tente novamente.'
  'Nao foi possivel desfazer sua resposta. Tente novamente.' = 'Não foi possível desfazer sua resposta. Tente novamente.'
  'Nao foi possivel abrir este deck' = 'Não foi possível abrir este deck'
  'Nao foi possivel reiniciar esta avaliacao agora. Tente novamente em instantes.' = 'Não foi possível reiniciar esta avaliação agora. Tente novamente em instantes.'
  'Nao foi possivel carregar o resumo desta avaliacao.' = 'Não foi possível carregar o resumo desta avaliação.'
  'Nao foi possivel carregar seus itens para revisar agora.' = 'Não foi possível carregar seus itens para revisar agora.'
  'Nao foi possivel abrir a revisao' = 'Não foi possível abrir a revisão'
  'Deck nao encontrado' = 'Deck não encontrado'
  'Voltar ao inicio' = 'Voltar ao início'
  'Revisao' = 'Revisão'
  'revisao' = 'revisão'
  'avaliacao' = 'avaliação'
  'ultima' = 'última'
  'inicio' = 'início'
  'ja foram' = 'já foram'
  'proximo' = 'próximo'
  'avanca' = 'avança'
  'Desfazer ultima resposta' = 'Desfazer última resposta'
  'Toque em um botão para responder. Deslize se preferir.' = 'Toque para responder. Deslize se preferir.'
  'ComeÃ§ar' = 'Começar'
  'CurrÃ­culo' = 'Currículo'
  'diagnÃ³stico' = 'diagnóstico'
  'NÃ£o foi possÃ­vel carregar os decks' = 'Não foi possível carregar os decks'
  'Decks de diagnÃ³stico' = 'Decks de diagnóstico'
}

foreach ($path in $files) {
  $content = Get-Content -LiteralPath $path -Raw
  foreach ($entry in $replacements.GetEnumerator()) {
    $content = $content.Replace($entry.Key, $entry.Value)
  }

  $tmp = "$path.tmp"
  [System.IO.File]::WriteAllText($tmp, $content, [System.Text.UTF8Encoding]::new($false))
  Move-Item -LiteralPath $tmp -Destination $path -Force
}
