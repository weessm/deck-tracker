(() => {
  "use strict";
  const STORAGE_KEY = "deckPerformanceTracker.v1";
  const SITE_URL = "https://deck-tracker.pages.dev/";
  const SITE_HOST = "deck-tracker.pages.dev";
  const PENCIL_ICON = "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z\"/></svg>";
  // Logotipo embutido para a exportação em PNG (evita "canvas contaminado" ao abrir via file://). O texto muda de cor conforme o tema.
  const LOGO_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 540 140\" width=\"540\" height=\"140\"><defs><linearGradient id=\"mainGrad\" x1=\"0%\" y1=\"100%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#00F2FE\" /><stop offset=\"50%\" stop-color=\"#4FACFE\" /><stop offset=\"100%\" stop-color=\"#A18CD1\" /></linearGradient><linearGradient id=\"cardBg\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1E2235\" /><stop offset=\"100%\" stop-color=\"#121420\" /></linearGradient><linearGradient id=\"chartGrad\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#00F2FE\" /><stop offset=\"100%\" stop-color=\"#00E676\" /></linearGradient><filter id=\"dropShadow\" x=\"-15%\" y=\"-15%\" width=\"130%\" height=\"130%\"><feDropShadow dx=\"0\" dy=\"6\" stdDeviation=\"6\" flood-color=\"#000000\" flood-opacity=\"0.35\" /></filter></defs><g transform=\"translate(25, 15)\" filter=\"url(#dropShadow)\"><rect x=\"12\" y=\"18\" width=\"56\" height=\"80\" rx=\"8\" fill=\"url(#cardBg)\" stroke=\"#4FACFE\" stroke-width=\"2\" stroke-opacity=\"0.4\" transform=\"rotate(-18 40 58)\" /><rect x=\"42\" y=\"18\" width=\"56\" height=\"80\" rx=\"8\" fill=\"url(#cardBg)\" stroke=\"#A18CD1\" stroke-width=\"2\" stroke-opacity=\"0.4\" transform=\"rotate(18 70 58)\" /><rect x=\"27\" y=\"12\" width=\"56\" height=\"82\" rx=\"8\" fill=\"url(#cardBg)\" stroke=\"url(#mainGrad)\" stroke-width=\"3\" /><circle cx=\"71\" cy=\"24\" r=\"4\" fill=\"#00F2FE\" opacity=\"0.8\" /><line x1=\"36\" y1=\"24\" x2=\"58\" y2=\"24\" stroke=\"#4FACFE\" stroke-width=\"2.5\" stroke-linecap=\"round\" opacity=\"0.6\" /><rect x=\"37\" y=\"64\" width=\"6\" height=\"18\" rx=\"2\" fill=\"#4FACFE\" opacity=\"0.3\" /><rect x=\"47\" y=\"54\" width=\"6\" height=\"28\" rx=\"2\" fill=\"#4FACFE\" opacity=\"0.5\" /><rect x=\"57\" y=\"58\" width=\"6\" height=\"24\" rx=\"2\" fill=\"#4FACFE\" opacity=\"0.4\" /><rect x=\"67\" y=\"42\" width=\"6\" height=\"40\" rx=\"2\" fill=\"#00E676\" opacity=\"0.6\" /><polyline points=\"36,62 49,49 60,54 74,34\" fill=\"none\" stroke=\"url(#chartGrad)\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><circle cx=\"36\" cy=\"62\" r=\"2.5\" fill=\"#FFFFFF\" /><circle cx=\"49\" cy=\"49\" r=\"2.5\" fill=\"#FFFFFF\" /><circle cx=\"60\" cy=\"54\" r=\"2.5\" fill=\"#FFFFFF\" /><circle cx=\"74\" cy=\"34\" r=\"3.5\" fill=\"#00E676\" stroke=\"#121420\" stroke-width=\"1.5\" /></g><g transform=\"translate(155, 62)\"><text x=\"0\" y=\"0\" font-family=\"&#39;Segoe UI&#39;, Roboto, Helvetica, Arial, sans-serif\" font-weight=\"800\" font-size=\"38\" letter-spacing=\"1\" fill=\"#F8FAFC\">\n      DECK<tspan fill=\"url(#mainGrad)\">TRACKER</tspan></text><rect x=\"2\" y=\"36\" width=\"45\" height=\"3\" rx=\"1.5\" fill=\"url(#chartGrad)\" /></g></svg>";
  function logoSrc(light){const s=light?LOGO_SVG.replace("#F8FAFC","#1E2235").replace('flood-opacity="0.35"','flood-opacity="0.18"'):LOGO_SVG;return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);}
  const $ = (id) => document.getElementById(id);
  const translations = {
    "pt-BR": {
      eyebrow:"SEU LABORATÓRIO DE DECKS",welcomeTitle:"Cada partida conta.<br><span>Acompanhe sua evolução.</span>",welcomeCopy:"Registre resultados, descubra seus melhores matchups e transforme sessões de jogo em decisões melhores.",deckName:"Nome do Deck",startTest:"Iniciar Teste de Deck",localNote:"Seus dados ficam salvos somente neste navegador.",activeTest:"TESTE EM ANDAMENTO",finishTest:"Finalizar Teste do Deck",addBattle:"Adicionar Batalha",quickHint:"Registre um resultado em poucos segundos.",deckSummary:"RESUMO DO DECK",newDeck:"Testar Novo Deck",deckImage:"Imagem do Deck (opcional)",imageHelp:"Adicione uma imagem para identificar este deck no histórico.",addImage:"Adicionar imagem",changeImage:"Alterar imagem",removeImage:"Remover imagem",archive:"ARQUIVO",history:"Histórico",footerNote:"Dados armazenados localmente · Sem conta, sem backend",newMatch:"NOVA PARTIDA",recordBattle:"Registrar batalha",opponentDeck:"Deck oponente",result:"Resultado",victory:"Vitória",draw:"Empate",defeat:"Derrota",cancel:"Cancelar",confirmBattle:"Confirmar Batalha",total:"Partidas jogadas",winRate:"Taxa de vitórias",drawRate:"Taxa de empates",lossRate:"Taxa de derrotas",best:"MELHOR TAXA DE VITÓRIAS",reliable:"CONFIÁVEL (≥ 3 PARTIDAS)",worst:"PIORES MATCHUPS",bestTip:"Ranking pela taxa de vitórias. Poucas partidas podem distorcer o resultado.",reliableTip:"Só decks com 3+ partidas. Amostras pequenas pesam menos.",worstTip:"Decks com 3+ partidas, ordenados pela maior taxa de derrotas.",noReliable:"Ainda não há matchups com 3+ partidas para ranquear como confiável.",noData:"Nenhuma batalha registrada ainda. Adicione a primeira partida para ver suas estatísticas.",noWorst:"Ainda não há matchups com 3+ partidas para avaliar.",matches:"partidas",score:"Score",undo:"Desfazer última batalha",undoAsk:"Desfazer a última batalha",undoDone:"Última batalha desfeita.",finishTitle:"Finalizar teste?",finishAsk:"Tem certeza que deseja finalizar o teste deste deck? Você poderá reabri-lo depois pelo histórico.",leaveAsk:"O teste em andamento será finalizado e salvo. Você poderá reabri-lo pelo histórico. Deseja continuar?",leaveYes:"Finalizar e continuar",yesFinish:"Sim, finalizar",undoYes:"Sim, desfazer",delete:"Excluir",deleteAsk:"Excluir este deck finalizado do histórico? Se foi por engano, use o botão Desfazer que aparece logo em seguida, por alguns segundos.",yesDelete:"Sim, excluir",finishToast:"Teste finalizado.",battleToast:"Batalha registrada.",emptyHistory:"Seus decks finalizados aparecerão aqui.",noOpponent:"Informe o nome do deck oponente.",noResult:"Selecione um resultado.",imageTooBig:"A imagem deve ter no máximo 2 MB.",imageType:"Formato não suportado. Use JPG, PNG, WEBP ou GIF.",imageQuota:"Não foi possível salvar a imagem (armazenamento cheio). Tente uma imagem menor ou exclua decks antigos.",imageError:"Não foi possível processar esta imagem.",started:"Iniciado em",finished:"Finalizado em",readOnly:"Resumo somente leitura",streak:"Sequência de vitórias",streakTip:"Maior número de vitórias consecutivas. Empates não influenciam.",exportStats:"Exportar estatísticas",exportToast:"Estatísticas exportadas.",exportError:"Não foi possível exportar a imagem.",distribution:"Distribuição de resultados",showOpponents:"Mostrar decks anteriores",winInitial:"V",drawInitial:"E",lossInitial:"D",match:"partida",renameDeck:"Renomear deck",save:"Salvar",noName:"Informe o nome do deck.",renameToast:"Nome atualizado.",reopenTest:"Reabrir teste",reopenToast:"Teste reaberto. Você já pode adicionar novas batalhas.",reopenBlocked:"Finalize o teste em andamento antes de reabrir outro deck.",evolution:"Evolução dos resultados",battleNo:"Partida",cumulative:"Acumulado",sumTitle:"Resumo do desempenho",lvl5:"excelente",lvl4:"boa",lvl3:"equilibrada",lvl2:"abaixo do esperado",lvl1:"fraca",evolutionSub:"Saldo acumulado: vitórias − derrotas a cada partida.",legendUp:"Vitória (sobe)",legendFlat:"Empate (estável)",legendDown:"Derrota (desce)",balanceAxis:"Vitórias − Derrotas",balanceLabel:"Saldo",start:"Início",dataTitle:"Backup e armazenamento",yourData:"SEUS DADOS",dataIntro:"Seus dados ficam salvos apenas neste navegador. Exporte um backup para não perdê-los ao limpar o navegador ou trocar de aparelho.",storageUsed:"Espaço usado",storageImages:"Imagens de decks: {n} ({mb} MB). Remover imagens libera espaço.",storageNoImages:"Nenhuma imagem de deck salva.",storageNote:"Valor estimado; o limite real varia conforme o navegador.",lastBackup:"Último backup",neverBackedUp:"Você ainda não exportou nenhum backup.",exportBackup:"Exportar backup",importBackup:"Importar backup",backupExported:"Backup exportado.",importInvalid:"Arquivo inválido. Escolha um backup .json exportado pelo DeckTracker.",importEmpty:"O arquivo não contém decks para importar.",importTitle:"Importar backup",importSummary:"Backup com {decks} e {matches} no total{active}.",deckDone:"deck finalizado",decksDone:"decks finalizados",importActive:", além de 1 teste em andamento",importHelp:"Mesclar adiciona os decks do arquivo aos seus; decks que você já tem são ignorados. Substituir troca todos os dados deste navegador pelos do arquivo. Você poderá desfazer por alguns segundos.",importMerge:"Mesclar",importReplace:"Substituir tudo",importMerged:"Backup mesclado: {added} adicionado(s), {skipped} já existente(s).",importReplaced:"Dados substituídos pelo backup.",importNothing:"Nada novo para importar: esses decks já estão aqui.",importUndone:"Importação desfeita.",undoAction:"Desfazer",deckDeleted:"Deck excluído.",deckRestored:"Deck restaurado.",storageWarn1:"O armazenamento do navegador está em {pct}% da capacidade estimada. Exporte um backup e libere espaço removendo imagens ou decks antigos.",storageWarn2:"Armazenamento quase cheio ({pct}%). Novos dados podem não ser salvos. Exporte um backup agora.",storageFull:"Não foi possível salvar o último registro: armazenamento cheio. Exporte um backup e libere espaço.",openBackup:"Abrir backup",closeLabel:"Fechar",saveFailed:"Não foi possível salvar: o armazenamento do navegador está cheio. Exporte um backup e libere espaço (remova imagens ou decks antigos).",battleLog:"Batalhas registradas",editBattle:"Editar batalha",editMatch:"EDITAR PARTIDA",saveChanges:"Salvar alterações",battleUpdated:"Batalha atualizada.",deleteBattleTitle:"Excluir batalha",deleteBattleAsk:"Excluir a batalha {info}? Se foi por engano, use o botão Desfazer que aparece logo em seguida, por alguns segundos.",battleDeleted:"Batalha excluída.",battleRestored:"Batalha restaurada.",whoStarted:"Quem começou?",optional:"(opcional)",turnFirst:"Eu comecei",turnSecond:"Oponente começou",turnTitle:"Quem começou",turnSub:"Taxa de vitórias quando você começa e quando o oponente começa.",turnBoxFirst:"Quando eu começo",turnBoxSecond:"Quando o oponente começa",turnNoGames:"Sem partidas",turnNoData:"Marque quem começou ao registrar uma batalha para comparar o desempenho nos dois casos.",turnUnknown:"{matches} sem essa informação.",turnBadgeFirst:"Comecei",turnBadgeSecond:"Oponente começou",oppTitle:"Decks oponentes",manageOpp:"Gerenciar decks oponentes",oppDataHint:"Corrija nomes digitados errado ou junte decks repetidos.",oppIntro:"Corrija nomes digitados errado ou junte decks repetidos. Se o novo nome já existir, as partidas são somadas. A busca e o agrupamento ignoram maiúsculas, espaços extras e acentos.",oppRename:"Renomear",oppRemove:"Remover da lista",oppNewName:"Novo nome para {name}",oppMergeTitle:"Juntar decks",oppMergeAsk:"Já existe um deck chamado «{to}». Juntar «{from}» com ele? As partidas serão somadas e você poderá desfazer logo em seguida.",oppMergeYes:"Juntar",oppRenamed:"Deck renomeado.",oppMerged:"Decks juntados.",oppRemoved:"Removido da lista.",oppNone:"Nenhum deck oponente registrado ainda.",oppUndone:"Alteração desfeita.",newVersion:"Nova versão",versionBlocked:"Finalize o teste em andamento antes de iniciar uma nova versão.",versionStarted:"Versão {v} iniciada. A lista de cartas foi copiada; altere se mudou algo.",versionsTitle:"Versões do deck",versionsSub:"Compare a lista 1 com a lista 2 do mesmo deck para saber se a mudança funcionou.",inProgress:"Em andamento",openVersion:"Abrir",resumeVersion:"Retomar",compareTitle:"Comparar versões",cmpDiff:"De {a} para {b}, a taxa de vitórias mudou {d} pontos percentuais.",cmpNoMatches:"Uma das versões ainda não tem partidas para comparar.",cmpSmall:"A versão {v} tem menos de 10 partidas: interprete com cautela.",cmpCardsTitle:"Mudanças nas cartas",cmpNoCardsBoth:"Nenhuma das duas versões tem lista de cartas registrada.",cmpNoCardsOne:"A versão {v} não tem lista de cartas registrada, então não dá para comparar as cartas.",cmpSameCards:"As listas de cartas são idênticas.",cmpAdded:"Adicionadas",cmpRemoved:"Removidas",cmpChanged:"Quantidade alterada",cardsWord:"cartas",noCardsShort:"sem lista",startHintExisting:"Já existe um deck com este nome ({versions}). Ao iniciar, será criada a versão {v}, copiando a lista de cartas da {from}.",startHintResume:"Ou retome:",renameNote:"O nome será alterado em todas as versões deste deck.",cardsTitle:"Lista de cartas",cardsEmpty:"Nenhuma carta registrada. Adicione a lista para comparar o que mudou entre versões.",cardsEdit:"Editar lista",cardsAdd:"Adicionar lista",cardsDialogTitle:"Cartas usadas neste teste",cardsEyebrow:"LISTA DE CARTAS",cardsHelp:"Uma carta por linha, com a quantidade antes do nome. Exemplo: 4 Lucario ex. Você pode colar uma lista pronta.",cardsPreview:"{distinct} · {total} no total",cardsDistinct1:"1 carta distinta",cardsDistinctN:"{n} cartas distintas",cardsSave:"Salvar lista",cardsSkip:"Pular por enquanto",cardsSaved:"Lista de cartas salva.",cardsTooMany:"Máximo de 150 cartas distintas.",streakLoss:"Sequência de derrotas",streakLossTip:"Maior número de derrotas consecutivas. Empates não influenciam.",turnTip:"Opcional. Partidas sem essa informação ficam fora desta análise. Registre sempre que puder para um resultado mais completo.",handTip:"Opcional. Partidas sem essa informação ficam fora desta análise. Registre sempre que puder para um resultado mais completo.",handLegend:"Mão inicial",badHandTag:"Mão ruim",handTitle:"Mão inicial",handSub:"Taxa de vitórias com mão inicial normal e com mão ruim (brick).",handBoxOk:"Mão normal",handBoxBad:"Mão ruim",handFreq:"Mão ruim em {pct}% das partidas com essa informação ({n} de {m}).",handNoData:"Marque «Mão inicial ruim» ao registrar uma batalha para ver o impacto da mão inicial.",openBlocked:"Finalize o teste em andamento antes de abrir outro deck ou versão.",deleteVersionAsk:"Excluir a versão {v} de «{name}»? Se foi por engano, use o botão Desfazer que aparece logo em seguida, por alguns segundos.",discardTitle:"Descartar teste em andamento",discardAsk:"Descartar a versão {v} de «{name}», que está em andamento? As {n} batalhas registradas nela serão perdidas, mas você poderá desfazer logo em seguida.",yesDiscard:"Sim, descartar",testDiscarded:"Teste descartado.",testRestored:"Teste restaurado.",searchDecks:"Buscar por nome ou versão",searchLabel:"Buscar no histórico",sortLabel:"Ordenar histórico",minLabel:"Mínimo de partidas",sortRecent:"Mais recentes",sortOldest:"Mais antigos",sortRate:"Maior taxa de vitórias",sortRateAsc:"Menor taxa de vitórias",sortMatches:"Mais partidas",sortName:"Nome (A–Z)",minAll:"Todas as partidas",min10:"10+ partidas",min20:"20+ partidas",min30:"30+ partidas",noResults:"Nenhum deck encontrado com esses filtros.",clearFilters:"Limpar filtros",dangerTitle:"Zona de perigo",clearHint:"Apaga todos os decks, batalhas, cartas, imagens e a lista de oponentes deste navegador.",clearData:"Limpar todos os dados",clearTitle:"Limpar todos os dados?",clearAsk:"Isso apagará TODAS as informações deste navegador: decks, versões, batalhas, listas de cartas, imagens e a lista de oponentes. Esta ação não pode ser desfeita, e a única forma de recuperar os dados é importando um backup exportado antes. Deseja continuar?",clearYes:"Sim, apagar tudo",dataCleared:"Todos os dados foram apagados.",handNormal:"Mão normal",handBad:"Mão ruim (brick)",handTagOk:"Mão normal",smOverview:"Visão geral",smStreaks:"Sequências",smEvolution:"Evolução",smVersion:"Versões",smTurn:"Quem começou",smHand:"Mão inicial",smMatchups:"Matchups",smEmpty:"Nenhuma batalha foi registrada neste teste, então ainda não há desempenho para resumir.",smOverviewText:"{matches}: {rec}, com {rate}% de vitórias. Avaliação: {level} ({range}). {faced}",smFaced1:"1 deck diferente enfrentado.",smFacedN:"{n} decks diferentes enfrentados.",lvlRange5:"65% ou mais",lvlRange4:"de 55% a menos de 65%",lvlRange3:"de 45% a menos de 55%",lvlRange2:"de 35% a menos de 45%",lvlRange1:"menos de 35%",smSmall:"Amostra pequena (menos de 10 partidas): interprete com cautela.",smStreaksText:"Maior sequência de vitórias: {w}. Maior sequência de derrotas: {l}. {cmp}",smStreakWin:"As vitórias vieram em sequências maiores que as derrotas.",smStreakLoss:"As derrotas vieram em sequências maiores que as vitórias.",smStreakEven:"As sequências de vitórias e de derrotas foram equivalentes.",smEvolutionHalves:"Taxa de vitórias de {a}% na primeira metade e {b}% na segunda ({trend}).",smTrendUp:"melhora de {d} pontos",smTrendDown:"queda de {d} pontos",smTrendFlat:"estável, variação de {d} pontos",smBalance:"Saldo final (vitórias − derrotas): {final}. Maior saldo: {peak} ({pw}); menor saldo: {valley} ({vw}).",smStart:"no início",smAt:"partida {i}",smVersionText:"Taxa de {rate}% contra {prevRate}% da {prev} ({d} pontos).",smVersionSmall:"Amostras pequenas: interprete com cautela.",smCardsDiff:"Cartas: {a} adicionada(s), {r} removida(s), {c} com quantidade alterada.",smCardsSame:"Cartas: lista idêntica.",smSide:"{rate}% em {matches} ({rec})",smNoMatches:"sem partidas",smTurnText:"Começando: {first}. Jogando depois: {second}. {cmp} Informado em {known} de {total} partidas.",smTurnFirst:"Diferença de {d} pontos a favor de começar.",smTurnSecond:"Diferença de {d} pontos a favor de jogar depois.",smTurnEven:"Diferença pequena ({d} pontos).",smTurnOne:"Comparação indisponível: há dados de apenas um dos lados.",smSideSmall:"Poucas partidas em um dos lados (menos de 5): interprete com cautela.",smHandText:"Mão normal: {ok}. Mão ruim: {bad}. {freq} {cmp} Informado em {known} de {total} partidas.",smHandFreq:"A mão foi ruim em {pct}% das partidas informadas ({n} de {m}).",smHandDrop:"Uma mão ruim reduziu a taxa de vitórias em cerca de {d} pontos.",smHandRaise:"A taxa com mão ruim foi {d} pontos maior; confira se a amostra é suficiente.",smHandEven:"Diferença pequena ({d} pontos).",smHandOne:"Comparação indisponível: há dados de apenas um dos lados.",smMatchupsCount:"Matchups com 3+ partidas: {r}.",smBest:"Melhor: {name} ({rate}% em {matches}; {d} pontos em relação à média do deck).",smWorst:"Pior: {name} ({rate}% em {matches}; {d} pontos em relação à média do deck).",smOnly:"Único com 3+ partidas: {name} ({rate}% em {matches}; {d} pontos em relação à média do deck).",smNoReliable:"Ainda não há matchups com 3+ partidas.",smNote:"Observação do jogador",smNoteAdd:"Adicionar observação",smNoteEdit:"Editar observação",smNotePlaceholder:"Ex.: troquei 2 energias; contra Lost Zone depende de quem começa.",smNoteSaved:"Observação salva.",smNoteHint:"Fica só neste navegador, junto do resumo.",exportEyebrow:"COMPARTILHAR",exportTitle:"Exportar estatísticas",exportHelp:"Escolha o formato da imagem. Ela usa o tema atual (claro ou escuro).",exportDownload:"Baixar PNG",exportPreparing:"Preparando imagem…",fmtPortrait:"Retrato 4:5",fmtPortraitSub:"1080×1350 · feed",fmtSquare:"Quadrado",fmtSquareSub:"1080×1080 · feed",fmtStory:"Vertical 9:16",fmtStorySub:"1080×1920 · stories",fmtFull:"Completo",fmtFullSub:"tudo, altura variável",shareCtaTitle:"Teste seus decks também",shareCtaCopy:"Registre partidas, compare versões e descubra seus melhores matchups. Grátis e sem cadastro.",shareBest:"Melhor matchup",shareWorst:"Pior matchup",shareBalance:"Evolução do saldo",shareFinal:"Saldo final",shareDist:"Distribuição",shareMore:"+{n} outros",allMatchups:"Todos os matchups",language:"Idioma",theme:"Alternar tema"
    },
    "en-US": {
      eyebrow:"YOUR DECK LAB",welcomeTitle:"Every match counts.<br><span>Track your progress.</span>",welcomeCopy:"Record results, discover your strongest matchups, and turn play sessions into better decisions.",deckName:"Deck Name",startTest:"Start Deck Test",localNote:"Your data is saved only in this browser.",activeTest:"TEST IN PROGRESS",finishTest:"Finish Deck Test",addBattle:"Add Battle",quickHint:"Record a result in just a few seconds.",deckSummary:"DECK SUMMARY",newDeck:"Test a New Deck",deckImage:"Deck Image (optional)",imageHelp:"Add an image to identify this deck in your history.",addImage:"Add image",changeImage:"Change image",removeImage:"Remove image",archive:"ARCHIVE",history:"History",footerNote:"Stored locally · No account, no backend",newMatch:"NEW MATCH",recordBattle:"Record battle",opponentDeck:"Opponent deck",result:"Result",victory:"Win",draw:"Draw",defeat:"Loss",cancel:"Cancel",confirmBattle:"Confirm Battle",total:"Matches played",winRate:"Win rate",drawRate:"Draw rate",lossRate:"Loss rate",best:"BEST WIN RATE",reliable:"RELIABLE (3+ MATCHES)",worst:"WORST MATCHUPS",bestTip:"Ranked by win rate. Few matches can skew the result.",reliableTip:"Only decks with 3+ matches. Small samples weigh less.",worstTip:"Decks with 3+ matches, ranked by highest loss rate.",noReliable:"There are no matchups with 3+ matches to rank as reliable yet.",noData:"No battles recorded yet. Add your first match to see your stats.",noWorst:"There are no matchups with 3+ matches to evaluate yet.",matches:"matches",score:"Score",undo:"Undo last battle",undoAsk:"Undo the last battle",undoDone:"Last battle undone.",finishTitle:"Finish this test?",finishAsk:"Are you sure you want to finish this deck test? You can reopen it later from the history.",leaveAsk:"The test in progress will be finished and saved. You can reopen it from history. Continue?",leaveYes:"Finish and continue",yesFinish:"Yes, finish",undoYes:"Yes, undo",delete:"Delete",deleteAsk:"Delete this finished deck from history? If it was a mistake, use the Undo button that appears right after, for a few seconds.",yesDelete:"Yes, delete",finishToast:"Test finished.",battleToast:"Battle recorded.",emptyHistory:"Your finished decks will appear here.",noOpponent:"Enter the opponent deck name.",noResult:"Select a result.",imageTooBig:"Image must be 2 MB or smaller.",imageType:"Unsupported format. Use JPG, PNG, WEBP, or GIF.",imageQuota:"Could not save image (storage is full). Try a smaller image or delete older decks.",imageError:"Could not process this image.",started:"Started",finished:"Finished",readOnly:"Read-only summary",streak:"Win streak",streakTip:"Most consecutive wins. Draws do not affect it.",exportStats:"Export stats",exportToast:"Stats exported.",exportError:"Could not export the image.",distribution:"Result distribution",showOpponents:"Show previous decks",winInitial:"W",drawInitial:"D",lossInitial:"L",match:"match",renameDeck:"Rename deck",save:"Save",noName:"Enter the deck name.",renameToast:"Name updated.",reopenTest:"Reopen test",reopenToast:"Test reopened. You can add new battles now.",reopenBlocked:"Finish the test in progress before reopening another deck.",evolution:"Results over time",battleNo:"Match",cumulative:"Cumulative",sumTitle:"Performance summary",lvl5:"excellent",lvl4:"good",lvl3:"balanced",lvl2:"below expectations",lvl1:"weak",evolutionSub:"Running balance: wins − losses after each match.",legendUp:"Win (up)",legendFlat:"Draw (flat)",legendDown:"Loss (down)",balanceAxis:"Wins − Losses",balanceLabel:"Balance",start:"Start",dataTitle:"Backup & storage",yourData:"YOUR DATA",dataIntro:"Your data is saved only in this browser. Export a backup so you do not lose it when clearing the browser or switching devices.",storageUsed:"Space used",storageImages:"Deck images: {n} ({mb} MB). Removing images frees up space.",storageNoImages:"No deck images saved.",storageNote:"Estimated value; the real limit varies by browser.",lastBackup:"Last backup",neverBackedUp:"You have not exported a backup yet.",exportBackup:"Export backup",importBackup:"Import backup",backupExported:"Backup exported.",importInvalid:"Invalid file. Choose a .json backup exported by DeckTracker.",importEmpty:"The file has no decks to import.",importTitle:"Import backup",importSummary:"Backup with {decks} and {matches} in total{active}.",deckDone:"finished deck",decksDone:"finished decks",importActive:", plus 1 test in progress",importHelp:"Merge adds the decks in the file to yours; decks you already have are skipped. Replace swaps all data in this browser for the file's data. You can undo for a few seconds.",importMerge:"Merge",importReplace:"Replace all",importMerged:"Backup merged: {added} added, {skipped} already present.",importReplaced:"Data replaced by the backup.",importNothing:"Nothing new to import: these decks are already here.",importUndone:"Import undone.",undoAction:"Undo",deckDeleted:"Deck deleted.",deckRestored:"Deck restored.",storageWarn1:"Browser storage is at {pct}% of the estimated capacity. Export a backup and free up space by removing images or old decks.",storageWarn2:"Storage almost full ({pct}%). New data may not be saved. Export a backup now.",storageFull:"Could not save the last entry: storage is full. Export a backup and free up space.",openBackup:"Open backup",closeLabel:"Close",saveFailed:"Could not save: browser storage is full. Export a backup and free up space (remove images or old decks).",battleLog:"Recorded battles",editBattle:"Edit battle",editMatch:"EDIT MATCH",saveChanges:"Save changes",battleUpdated:"Battle updated.",deleteBattleTitle:"Delete battle",deleteBattleAsk:"Delete battle {info}? If it was a mistake, use the Undo button that appears right after, for a few seconds.",battleDeleted:"Battle deleted.",battleRestored:"Battle restored.",whoStarted:"Who went first?",optional:"(optional)",turnFirst:"I went first",turnSecond:"Opponent went first",turnTitle:"Who went first",turnSub:"Win rate when you go first and when the opponent goes first.",turnBoxFirst:"When I go first",turnBoxSecond:"When the opponent goes first",turnNoGames:"No matches",turnNoData:"Mark who went first when recording a battle to compare performance in both cases.",turnUnknown:"{matches} without this info.",turnBadgeFirst:"Went first",turnBadgeSecond:"Opp. went first",oppTitle:"Opponent decks",manageOpp:"Manage opponent decks",oppDataHint:"Fix misspelled names or merge duplicate decks.",oppIntro:"Fix misspelled names or merge duplicate decks. If the new name already exists, the matches are combined. Search and grouping ignore capitalization, extra spaces and accents.",oppRename:"Rename",oppRemove:"Remove from list",oppNewName:"New name for {name}",oppMergeTitle:"Merge decks",oppMergeAsk:"A deck named «{to}» already exists. Merge «{from}» into it? The matches will be combined and you can undo right after.",oppMergeYes:"Merge",oppRenamed:"Deck renamed.",oppMerged:"Decks merged.",oppRemoved:"Removed from list.",oppNone:"No opponent decks recorded yet.",oppUndone:"Change undone.",newVersion:"New version",versionBlocked:"Finish the test in progress before starting a new version.",versionStarted:"Version {v} started. The card list was copied; edit it if anything changed.",versionsTitle:"Deck versions",versionsSub:"Compare list 1 with list 2 of the same deck to see whether the change worked.",inProgress:"In progress",openVersion:"Open",resumeVersion:"Resume",compareTitle:"Compare versions",cmpDiff:"From {a} to {b}, the win rate changed by {d} percentage points.",cmpNoMatches:"One of the versions has no matches to compare yet.",cmpSmall:"Version {v} has fewer than 10 matches: interpret with caution.",cmpCardsTitle:"Card changes",cmpNoCardsBoth:"Neither version has a card list recorded.",cmpNoCardsOne:"Version {v} has no card list recorded, so the cards cannot be compared.",cmpSameCards:"The card lists are identical.",cmpAdded:"Added",cmpRemoved:"Removed",cmpChanged:"Quantity changed",cardsWord:"cards",noCardsShort:"no list",startHintExisting:"A deck with this name already exists ({versions}). Starting will create version {v}, copying the card list from {from}.",startHintResume:"Or resume:",renameNote:"The name will be changed in all versions of this deck.",cardsTitle:"Card list",cardsEmpty:"No cards recorded. Add the list to compare what changed between versions.",cardsEdit:"Edit list",cardsAdd:"Add list",cardsDialogTitle:"Cards used in this test",cardsEyebrow:"CARD LIST",cardsHelp:"One card per line, with the quantity before the name. Example: 4 Lucario ex. You can paste a ready-made list.",cardsPreview:"{distinct} · {total} in total",cardsDistinct1:"1 distinct card",cardsDistinctN:"{n} distinct cards",cardsSave:"Save list",cardsSkip:"Skip for now",cardsSaved:"Card list saved.",cardsTooMany:"Maximum of 150 distinct cards.",streakLoss:"Loss streak",streakLossTip:"Most consecutive losses. Draws do not affect it.",turnTip:"Optional. Matches without this info are left out of this analysis. Record it whenever you can for a more complete result.",handTip:"Optional. Matches without this info are left out of this analysis. Record it whenever you can for a more complete result.",handLegend:"Opening hand",badHandTag:"Bad hand",handTitle:"Opening hand",handSub:"Win rate with a normal opening hand and with a bad hand (brick).",handBoxOk:"Normal hand",handBoxBad:"Bad hand",handFreq:"Bad hand in {pct}% of the matches with this info ({n} of {m}).",handNoData:"Mark «Bad opening hand» when recording a battle to see the impact of the opening hand.",openBlocked:"Finish the test in progress before opening another deck or version.",deleteVersionAsk:"Delete version {v} of «{name}»? If it was a mistake, use the Undo button that appears right after, for a few seconds.",discardTitle:"Discard test in progress",discardAsk:"Discard version {v} of «{name}», which is in progress? The {n} battles recorded in it will be lost, but you can undo right after.",yesDiscard:"Yes, discard",testDiscarded:"Test discarded.",testRestored:"Test restored.",searchDecks:"Search by name or version",searchLabel:"Search history",sortLabel:"Sort history",minLabel:"Minimum matches",sortRecent:"Most recent",sortOldest:"Oldest",sortRate:"Highest win rate",sortRateAsc:"Lowest win rate",sortMatches:"Most matches",sortName:"Name (A–Z)",minAll:"All matches",min10:"10+ matches",min20:"20+ matches",min30:"30+ matches",noResults:"No decks found with these filters.",clearFilters:"Clear filters",dangerTitle:"Danger zone",clearHint:"Erases all decks, battles, cards, images and the opponent list in this browser.",clearData:"Clear all data",clearTitle:"Clear all data?",clearAsk:"This will erase ALL information in this browser: decks, versions, battles, card lists, images and the opponent list. This cannot be undone, and the only way to recover the data is to import a backup exported earlier. Do you want to continue?",clearYes:"Yes, erase everything",dataCleared:"All data has been erased.",handNormal:"Normal hand",handBad:"Bad hand (brick)",handTagOk:"Normal hand",smOverview:"Overview",smStreaks:"Streaks",smEvolution:"Progress",smVersion:"Versions",smTurn:"Who went first",smHand:"Opening hand",smMatchups:"Matchups",smEmpty:"No battles were recorded in this test, so there is no performance to summarize yet.",smOverviewText:"{matches}: {rec}, with a {rate}% win rate. Rating: {level} ({range}). {faced}",smFaced1:"1 different deck faced.",smFacedN:"{n} different decks faced.",lvlRange5:"65% or more",lvlRange4:"55% to under 65%",lvlRange3:"45% to under 55%",lvlRange2:"35% to under 45%",lvlRange1:"under 35%",smSmall:"Small sample (fewer than 10 matches): interpret with caution.",smStreaksText:"Longest win streak: {w}. Longest loss streak: {l}. {cmp}",smStreakWin:"Wins came in longer streaks than losses.",smStreakLoss:"Losses came in longer streaks than wins.",smStreakEven:"Win and loss streaks were equivalent.",smEvolutionHalves:"Win rate of {a}% in the first half and {b}% in the second ({trend}).",smTrendUp:"up {d} points",smTrendDown:"down {d} points",smTrendFlat:"steady, a {d}-point change",smBalance:"Final balance (wins − losses): {final}. Highest balance: {peak} ({pw}); lowest balance: {valley} ({vw}).",smStart:"at the start",smAt:"match {i}",smVersionText:"{rate}% against {prevRate}% in {prev} ({d} points).",smVersionSmall:"Small samples: interpret with caution.",smCardsDiff:"Cards: {a} added, {r} removed, {c} with changed quantity.",smCardsSame:"Cards: identical list.",smSide:"{rate}% in {matches} ({rec})",smNoMatches:"no matches",smTurnText:"Going first: {first}. Going second: {second}. {cmp} Recorded in {known} of {total} matches.",smTurnFirst:"A {d}-point difference in favor of going first.",smTurnSecond:"A {d}-point difference in favor of going second.",smTurnEven:"Small difference ({d} points).",smTurnOne:"Comparison unavailable: only one side has data.",smSideSmall:"Few matches on one side (fewer than 5): interpret with caution.",smHandText:"Normal hand: {ok}. Bad hand: {bad}. {freq} {cmp} Recorded in {known} of {total} matches.",smHandFreq:"The hand was bad in {pct}% of the recorded matches ({n} of {m}).",smHandDrop:"A bad hand lowered the win rate by about {d} points.",smHandRaise:"The win rate with a bad hand was {d} points higher; check whether the sample is large enough.",smHandEven:"Small difference ({d} points).",smHandOne:"Comparison unavailable: only one side has data.",smMatchupsCount:"Matchups with 3+ matches: {r}.",smBest:"Best: {name} ({rate}% in {matches}; {d} points vs. the deck average).",smWorst:"Worst: {name} ({rate}% in {matches}; {d} points vs. the deck average).",smOnly:"Only one with 3+ matches: {name} ({rate}% in {matches}; {d} points vs. the deck average).",smNoReliable:"No matchups with 3+ matches yet.",smNote:"Player's note",smNoteAdd:"Add note",smNoteEdit:"Edit note",smNotePlaceholder:"E.g.: swapped 2 energies; vs Lost Zone it depends on who goes first.",smNoteSaved:"Note saved.",smNoteHint:"Stays in this browser only, next to the summary.",exportEyebrow:"SHARE",exportTitle:"Export stats",exportHelp:"Choose the image format. It uses the current theme (light or dark).",exportDownload:"Download PNG",exportPreparing:"Preparing image…",fmtPortrait:"Portrait 4:5",fmtPortraitSub:"1080×1350 · feed",fmtSquare:"Square",fmtSquareSub:"1080×1080 · feed",fmtStory:"Vertical 9:16",fmtStorySub:"1080×1920 · stories",fmtFull:"Full",fmtFullSub:"everything, variable height",shareCtaTitle:"Track your decks too",shareCtaCopy:"Log matches, compare versions and find your best matchups. Free, no sign-up.",shareBest:"Best matchup",shareWorst:"Worst matchup",shareBalance:"Balance over time",shareFinal:"Final balance",shareDist:"Distribution",shareMore:"+{n} more",allMatchups:"All matchups",language:"Language",theme:"Toggle theme"
    }
  };
  const freshState = () => ({active:null,finished:[],opponents:[],language:null,theme:null,lastBackupAt:null});
  const STORAGE_LIMIT = 5000000; // estimativa (~5 MB); o limite real varia por navegador
  const BACKUP_VERSION = 2;
  let state = loadState(), selectedResult = null, currentSummaryId = null, charts = {}, toastTimer, storageFailed = false, dismissedStorageLevel = 0, pendingImport = null, editingBattle = null, selectedTurn = null, pendingBattleDelete = null, pendingMerge = null, editingOpponent = null, lastOppUndo = null, battlesOpen = {}, selectedHand = null, cardsOpen = {}, editingCards = null, versionCmp = {}, summaryOpen = {}, editingNote = null, noteDraft = "", modalCombo = null, versionsOpen = {}, historyView = {query:"",sort:"recent",min:0}, pendingNavigation = null;
  function loadState(){try{return {...freshState(),...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")};}catch(e){return freshState();}}
  function saveState(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageFailed=false;updateStorageUI();return true;}catch(e){storageFailed=true;updateStorageUI();showToast(t("saveFailed"),{duration:7000});return false;}}
  function t(key){return translations[state.language||"pt-BR"][key]||key;}
  function dateText(value){return new Intl.DateTimeFormat(state.language||"pt-BR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));}
  function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function init(){
    state.language ||= (navigator.language||"").toLowerCase().startsWith("en")?"en-US":"pt-BR";
    state.theme ||= (matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
    if(normalizeData())saveState();
    $("language").value=state.language; applyTheme(); applyLanguage();
    $("themeToggle").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";applyTheme();renderAll();saveState();});
    $("language").addEventListener("change",e=>{state.language=e.target.value;applyLanguage();renderAll();saveState();});
    $("startForm").addEventListener("submit",startDeck);
    document.querySelectorAll("a[href]").forEach(link=>link.addEventListener("click",guardNavigation));
    $("deckName").addEventListener("input",renderStartHint);
    $("finishButton").addEventListener("click",confirmFinish);
    $("newDeckButton").addEventListener("click",()=>{currentSummaryId=null;renderAll();window.scrollTo({top:0,behavior:"smooth"});});
    $("exportStatsButton").addEventListener("click",openExport);
    document.querySelectorAll(".format-choice").forEach(b=>b.addEventListener("click",()=>{exportFormat=b.dataset.format;syncFormats();updateExportPreview();}));
    $("exportDownload").addEventListener("click",downloadExport);$("exportDialog").addEventListener("close",()=>{exportState=null;});
    $("reopenButton").addEventListener("click",()=>reopenDeck(currentSummaryId));
    $("newVersionButton").addEventListener("click",startNewVersion);
    $("renameActiveButton").addEventListener("click",()=>openRename("active"));
    $("renameSummaryButton").addEventListener("click",()=>openRename(currentSummaryId));
    $("renameForm").addEventListener("submit",submitRename);
    const openData=()=>{$("dataError").textContent="";$("dataStatus").textContent="";updateStorageUI();$("dataDialog").showModal();};
    $("dataButton").addEventListener("click",openData);$("bannerBackup").addEventListener("click",openData);
    $("bannerClose").addEventListener("click",()=>{dismissedStorageLevel=storageInfo().level;updateStorageUI();});
    $("exportBackupButton").addEventListener("click",exportBackup);
    $("importBackupButton").addEventListener("click",()=>$("importBackupInput").click());
    $("importBackupInput").addEventListener("change",handleImportFile);
    $("importMerge").addEventListener("click",()=>applyImport("merge"));$("importReplace").addEventListener("click",()=>applyImport("replace"));
    $("importDialog").addEventListener("close",()=>{pendingImport=null;});
    $("battleForm").addEventListener("submit",submitBattle);
    modalCombo=makeCombo("opponentInput","opponentOptions","opponentToggle");
    $("addBattleButton").addEventListener("click",openBattle);
    $("battleDialog").addEventListener("close",()=>setOpponentOptions(false));
    $("historySearch").addEventListener("input",e=>{historyView.query=e.target.value;renderHistory();});
    $("historySort").addEventListener("change",e=>{historyView.sort=e.target.value;renderHistory();});
    $("historyMin").addEventListener("change",e=>{historyView.min=+e.target.value;renderHistory();});
    $("clearDataButton").addEventListener("click",()=>confirmAction(t("clearTitle"),t("clearAsk"),t("clearYes"),"clearAll"));
    document.querySelectorAll(".result-choice").forEach(b=>b.addEventListener("click",()=>chooseResult(b.dataset.result)));
    document.querySelectorAll(".turn-choice").forEach(b=>b.addEventListener("click",()=>chooseTurn(b.dataset.turn)));
    document.querySelectorAll(".hand-choice").forEach(b=>b.addEventListener("click",()=>{selectedHand=selectedHand===b.dataset.hand?null:b.dataset.hand;syncChoices();}));
    $("battleDialog").addEventListener("close",()=>{editingBattle=null;});
    $("manageOpponentsLink").addEventListener("click",openOpponents);$("manageOppFromData").addEventListener("click",openOpponents);
    $("opponentsDialog").addEventListener("close",()=>{editingOpponent=null;lastOppUndo=null;});
    $("cardsForm").addEventListener("submit",submitCards);$("cardsInput").addEventListener("input",updateCardsPreview);$("cardsDialog").addEventListener("close",()=>{editingCards=null;});
    document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.close).close()));
    $("confirmAccept").addEventListener("click",e=>{e.preventDefault();const action=$("confirmDialog").dataset.action;$("confirmDialog").close();if(action==="undo")undoBattle();if(action==="finish")finishDeck();if(action==="delete")deleteDeck($("confirmDialog").dataset.id);if(action==="deleteBattle")deleteBattle();if(action==="discardActive")discardActive();if(action==="clearAll")clearAllData();if(action==="mergeOpponent"&&pendingMerge)applyOpponentRename(pendingMerge.from,pendingMerge.to,true);if(action==="navigate"){const destination=pendingNavigation||"index.html";pendingNavigation=null;finishActiveAndNavigate(destination);}});
    $("deckPhoto").addEventListener("click",()=>$("deckImageInput").click());
    $("deckImageInput").addEventListener("change",handleImage);
    $("removeImageButton").addEventListener("click",removeImage);
    renderAll();
  }
  function applyTheme(){document.documentElement.dataset.theme=state.theme;$("themeToggle").textContent=state.theme==="dark"?"☼":"☾";$("themeToggle").setAttribute("aria-label",t("theme"));}
  function applyLanguage(){
    document.documentElement.lang=state.language;
    document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[state.language][key])el.innerHTML=translations[state.language][key];});
    document.querySelectorAll("[data-i18n-aria]").forEach(el=>el.setAttribute("aria-label",t(el.dataset.i18nAria)));
    document.querySelectorAll("[data-i18n-label]").forEach(el=>{const l=t(el.dataset.i18nLabel);el.setAttribute("aria-label",l);el.title=l;});
    $("language").setAttribute("aria-label",t("language"));$("opponentToggle").setAttribute("aria-label",t("showOpponents"));document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{el.placeholder=t(el.dataset.i18nPlaceholder);});applyTheme();
  }
  function startDeck(e){
    e.preventDefault();const typed=$("deckName").value.trim().replace(/\s+/g," ");if(!typed)return;
    const fam=allDecks().filter(x=>normKey(x.name)===normKey(typed)).sort((x,y)=>x.version-y.version),last=fam[fam.length-1];
    state.active={id:makeId(),name:last?last.name:typed,version:last?nextVersion(typed):1,cards:last?(last.cards||[]).map(c=>({...c})):[],battles:[],startedAt:Date.now(),image:null};
    currentSummaryId=null;if(last)cardsOpen.active=true;saveState();$("deckName").value="";renderAll();
    if(last)showToast(fmt("versionStarted",{v:`v${state.active.version}`}),{duration:6000});
  }
  function storageInfo(){
    let used=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);used+=k.length+(localStorage.getItem(k)||"").length;}}catch(e){}
    const withImage=[...state.finished,...(state.active?[state.active]:[])].filter(d=>d.image),imageChars=withImage.reduce((n,d)=>n+d.image.length,0),pct=Math.min(100,used/STORAGE_LIMIT*100);
    return {used,pct,images:withImage.length,imageChars,level:storageFailed||pct>=95?2:pct>=80?1:0};
  }
  function mbText(chars){return (chars/1e6).toLocaleString(state.language||"pt-BR",{minimumFractionDigits:1,maximumFractionDigits:2});}
  function updateStorageUI(){
    if(!$("storageBanner"))return;
    const info=storageInfo();if(info.level<dismissedStorageLevel)dismissedStorageLevel=info.level;
    $("dataButton").classList.toggle("has-alert",info.level>0);
    const show=info.level>dismissedStorageLevel;$("storageBanner").classList.toggle("hidden",!show);
    if(show)$("storageBannerText").textContent=storageFailed?t("storageFull"):fmt(info.level===2?"storageWarn2":"storageWarn1",{pct:Math.round(info.pct)});
    $("storageText").textContent=`${mbText(info.used)} MB / ~${mbText(STORAGE_LIMIT)} MB (${Math.round(info.pct)}%)`;
    $("storageBar").style.width=`${info.pct}%`;$("storageMeter").dataset.level=info.level;
    $("storageDetail").textContent=`${info.images?fmt("storageImages",{n:info.images,mb:mbText(info.imageChars)}):t("storageNoImages")} ${t("storageNote")}`;
    $("lastBackup").textContent=state.lastBackupAt?`${t("lastBackup")}: ${dateText(state.lastBackupAt)}`:t("neverBackedUp");
  }
  function exportBackup(){
    const payload={app:"DeckTracker",version:BACKUP_VERSION,exportedAt:new Date().toISOString(),data:{active:state.active,finished:state.finished,opponents:state.opponents}};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:"application/json"})),a=document.createElement("a"),d=new Date(),p2=n=>String(n).padStart(2,"0");
    a.href=url;a.download=`decktracker-backup-${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    state.lastBackupAt=Date.now();saveState();updateStorageUI();$("dataStatus").textContent=t("backupExported");showToast(t("backupExported"));
  }
  function cleanDeck(d,usedIds,isFinished,legacy){
    if(!d||typeof d!=="object"||typeof d.name!=="string"||!Array.isArray(d.battles))return null;
    const name=d.name.trim().slice(0,80);if(!name)return null;
    let id=typeof d.id==="string"&&/^[\w-]{1,64}$/.test(d.id)?d.id:makeId();while(usedIds.has(id))id=makeId();usedIds.add(id);
    const num=v=>Number.isFinite(v)?v:Date.now();
    const battles=d.battles.map(b=>b&&typeof b==="object"&&["win","draw","loss"].includes(b.result)&&typeof b.opponent==="string"&&b.opponent.trim()?{opponent:b.opponent.trim().slice(0,80),result:b.result,at:num(b.at),...(b.first==="first"||b.first==="second"?{first:b.first}:{}),...(typeof b.badHand==="boolean"&&!(legacy&&b.badHand===false)?{badHand:b.badHand}:{})}:null).filter(Boolean);
    const image=typeof d.image==="string"&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(d.image)?d.image:null;
    const version=Number.isInteger(d.version)&&d.version>0&&d.version<1000?d.version:0;
    const cards=Array.isArray(d.cards)?d.cards.filter(c=>c&&typeof c.name==="string"&&c.name.trim()&&Number.isInteger(c.qty)&&c.qty>0&&c.qty<=99).slice(0,150).map(c=>({name:c.name.trim().replace(/\s+/g," ").slice(0,60),qty:c.qty})):[];
    const note=typeof d.note==="string"?d.note.trim().slice(0,600):"";
    const deck={id,name,version,cards,battles,startedAt:num(d.startedAt),image,...(note?{note}:{})};if(isFinished)deck.finishedAt=num(d.finishedAt);return deck;
  }
  function parseBackup(raw){
    const src=raw&&typeof raw==="object"&&raw.data&&typeof raw.data==="object"?raw.data:raw;
    if(!src||typeof src!=="object"||!Array.isArray(src.finished)||(raw.app&&raw.app!=="DeckTracker"))throw new Error("format");
    const legacy=!(raw&&raw.version>=2),usedIds=new Set(),finished=src.finished.map(d=>cleanDeck(d,usedIds,true,legacy)).filter(Boolean),active=src.active?cleanDeck(src.active,usedIds,false,legacy):null;
    const opponents=Array.isArray(src.opponents)?[...new Set(src.opponents.filter(s=>typeof s==="string").map(s=>s.trim().slice(0,80)).filter(Boolean))].slice(0,500):[];
    return {finished,active,opponents};
  }
  function handleImportFile(e){
    const file=e.target.files[0];e.target.value="";if(!file)return;
    const fail=key=>{$("dataStatus").textContent="";$("dataError").textContent=t(key);};
    if(file.size>12*1024*1024){fail("importInvalid");return;}
    const reader=new FileReader();reader.onerror=()=>fail("importInvalid");
    reader.onload=()=>{
      let imp;try{imp=parseBackup(JSON.parse(reader.result));}catch(err){fail("importInvalid");return;}
      if(!imp.finished.length&&!imp.active){fail("importEmpty");return;}
      pendingImport=imp;$("dataError").textContent="";$("dataDialog").close();
      const n=imp.finished.length,total=imp.finished.reduce((s,d)=>s+d.battles.length,0)+(imp.active?imp.active.battles.length:0);
      $("importSummary").textContent=fmt("importSummary",{decks:`${n} ${t(n===1?"deckDone":"decksDone")}`,matches:matchesLabel(total),active:imp.active?t("importActive"):""});
      $("importDialog").showModal();
    };
    reader.readAsText(file);
  }
  function restoreSnapshot(json){const o=JSON.parse(json);state.active=o.active;state.finished=o.finished;state.opponents=o.opponents;}
  function applyImport(mode){
    const imp=pendingImport;if(!imp)return;pendingImport=null;$("importDialog").close();
    const before=JSON.stringify({active:state.active,finished:state.finished,opponents:state.opponents});let added=imp.finished.length,skipped=0,adoptedActive=false;
    if(mode==="replace"){state.finished=imp.finished;state.active=imp.active;state.opponents=imp.opponents;}
    else{
      const ids=new Set(state.finished.map(d=>d.id));if(state.active)ids.add(state.active.id);
      const fresh=imp.finished.filter(d=>!ids.has(d.id));added=fresh.length;skipped=imp.finished.length-added;
      adoptedActive=!state.active&&!!imp.active&&!ids.has(imp.active.id);
      if(!added&&!adoptedActive){showToast(t("importNothing"));return;}
      state.finished=[...state.finished,...fresh].sort((a,b)=>(b.finishedAt||0)-(a.finishedAt||0));if(adoptedActive)state.active=imp.active;
      imp.opponents.forEach(n=>{if(!state.opponents.some(o=>normKey(o)===normKey(n)))state.opponents.push(n);});
    }
    normalizeData();currentSummaryId=null;
    if(!saveState()){restoreSnapshot(before);renderAll();return;}
    renderAll();
    showToast(mode==="replace"?t("importReplaced"):fmt("importMerged",{added,skipped}),{label:t("undoAction"),duration:9000,onAction:()=>{restoreSnapshot(before);const ok=saveState();renderAll();if(ok)showToast(t("importUndone"));}});
  }
  /* ---------- nomes de oponentes (normalização) ---------- */
  function normKey(name){return String(name).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().replace(/\s+/g," ").toLocaleLowerCase();}
  function allDecks(){return [...state.finished,...(state.active?[state.active]:[])];}
  function snapshot(){return JSON.stringify({active:state.active,finished:state.finished,opponents:state.opponents});}
  function canonicalOpponent(name){const clean=name.trim().replace(/\s+/g," "),key=normKey(clean);return state.opponents.find(n=>normKey(n)===key)||clean;}
  function registerOpponent(name){const c=canonicalOpponent(name);if(!state.opponents.includes(c))state.opponents.push(c);return c;}
  function normalizeData(){
    const before=snapshot(),canon=new Map();let migrated=false;
    if(!(state.schema>=2)){allDecks().forEach(d=>d.battles.forEach(b=>{if(b.badHand===false)delete b.badHand;}));state.schema=2;migrated=true;}
    state.opponents=state.opponents.filter(n=>{const k=normKey(n);if(canon.has(k))return false;canon.set(k,n);return true;});
    allDecks().forEach(d=>d.battles.forEach(b=>{const k=normKey(b.opponent);if(!canon.has(k)){const c=b.opponent.trim().replace(/\s+/g," ");canon.set(k,c);state.opponents.push(c);}b.opponent=canon.get(k);}));
    normalizeVersions();
    return migrated||snapshot()!==before;
  }
  /* ---------- quem começou ---------- */
  function turnStats(battles){
    const g=()=>({win:0,draw:0,loss:0,total:0,winRate:0}),r={first:g(),second:g(),unknown:0};
    battles.forEach(b=>{if(b.first!=="first"&&b.first!=="second"){r.unknown++;return;}r[b.first][b.result]++;r[b.first].total++;});
    ["first","second"].forEach(k=>{r[k].winRate=r[k].total?r[k].win/r[k].total*100:0;});return r;
  }
  function handStats(battles){
    const g=()=>({win:0,draw:0,loss:0,total:0,winRate:0}),r={ok:g(),bad:g(),unknown:0};
    battles.forEach(b=>{if(typeof b.badHand!=="boolean"){r.unknown++;return;}const k=b.badHand?"bad":"ok";r[k][b.result]++;r[k].total++;});
    ["ok","bad"].forEach(k=>{r[k].winRate=r[k].total?r[k].win/r[k].total*100:0;});return r;
  }
  let tipSeq=0;
  function helpTip(key,labelKey){const id="tip-x"+(++tipSeq);return `<button class="help-tip" type="button" aria-label="${escapeHTML(t(labelKey))}" aria-describedby="${id}">?<span class="tooltip" role="tooltip" id="${id}">${escapeHTML(t(key))}</span></button>`;}
  function pairCard(o){
    const [a,b]=o.boxes,has=a.g.total||b.g.total;if(!has&&!o.showEmpty)return "";
    const lead=a.g.total&&b.g.total&&a.g.winRate!==b.g.winRate?(a.g.winRate>b.g.winRate?a.k:b.k):null;
    const box=x=>`<div class="turn-box${x.g.total?"":" empty"}${lead===x.k?" lead":""}"><span class="turn-label">${t(x.label)}</span><strong class="turn-rate">${x.g.total?x.g.winRate.toFixed(1)+"%":"—"}</strong><span class="turn-meta">${x.g.total?`${matchesLabel(x.g.total)} · <span class="rec win">${x.g.win}${t("winInitial")}</span> / <span class="rec draw">${x.g.draw}${t("drawInitial")}</span> / <span class="rec loss">${x.g.loss}${t("lossInitial")}</span>`:t("turnNoGames")}</span></div>`;
    return `<section class="card turn-card"><h2>${t(o.title)}${helpTip(o.tip,o.title)}</h2><p class="muted line-sub">${t(o.sub)}</p>${has?`<div class="turn-grid">${box(a)}${box(b)}</div>${o.note?`<p class="muted turn-note">${o.note}</p>`:""}`:`<div class="empty-state">${t(o.empty)}</div>`}</section>`;
  }
  function turnCard(battles,active){
    if(!battles.length)return "";const tr=turnStats(battles);
    return pairCard({tip:"turnTip",title:"turnTitle",sub:"turnSub",empty:"turnNoData",showEmpty:active,boxes:[{k:"first",label:"turnBoxFirst",g:tr.first},{k:"second",label:"turnBoxSecond",g:tr.second}],note:tr.unknown?fmt("turnUnknown",{matches:matchesLabel(tr.unknown)}):""});
  }
  function handCard(battles,active){
    if(!battles.length)return "";const h=handStats(battles),known=h.ok.total+h.bad.total;
    const note=[known?fmt("handFreq",{pct:Math.round(h.bad.total/known*100),n:h.bad.total,m:known}):"",known&&h.unknown?fmt("turnUnknown",{matches:matchesLabel(h.unknown)}):""].filter(Boolean).join(" ");
    return pairCard({tip:"handTip",title:"handTitle",sub:"handSub",empty:"handNoData",showEmpty:active,boxes:[{k:"ok",label:"handBoxOk",g:h.ok},{k:"bad",label:"handBoxBad",g:h.bad}],note});
  }
  /* ---------- lista de batalhas (editar / excluir) ---------- */
  function battleListCard(battles,target){
    if(!battles.length)return "";
    const resLabel=r=>t(r==="win"?"victory":r==="draw"?"draw":"defeat");
    const rows=battles.map((b,i)=>`<li class="battle-row"><span class="battle-no">#${i+1}</span><span class="battle-main"><strong class="battle-opp">${escapeHTML(b.opponent)}</strong><span class="battle-meta">${b.first?`<span class="battle-tag">${t(b.first==="first"?"turnBadgeFirst":"turnBadgeSecond")}</span>`:""}${b.badHand===true?`<span class="battle-tag bad">${t("badHandTag")}</span>`:b.badHand===false?`<span class="battle-tag ok">${t("handTagOk")}</span>`:""}<span>${dateText(b.at)}</span></span></span><span class="battle-result ${b.result}">${resLabel(b.result)}</span><span class="battle-actions"><button class="history-action" type="button" data-battle-edit="${i}" aria-label="${escapeHTML(t("editBattle"))} #${i+1}" title="${escapeHTML(t("editBattle"))}">${PENCIL_ICON}</button><button class="delete-history" type="button" data-battle-del="${i}" aria-label="${escapeHTML(t("deleteBattleTitle"))} #${i+1}" title="${escapeHTML(t("deleteBattleTitle"))}">×</button></span></li>`).reverse().join("");
    return `<details class="card battles-card"${battlesOpen[target]?" open":""}><summary><h2>${t("battleLog")} <span class="count-pill">${battles.length}</span></h2></summary><ul class="battle-list">${rows}</ul></details>`;
  }
  function confirmBattleDelete(target,index){
    const deck=findDeck(target),b=deck&&deck.battles[index];if(!b)return;pendingBattleDelete={target,index};
    const info=`#${index+1} (${b.opponent} — ${t(b.result==="win"?"victory":b.result==="draw"?"draw":"defeat")})`;
    confirmAction(t("deleteBattleTitle"),fmt("deleteBattleAsk",{info}),t("yesDelete"),"deleteBattle");
  }
  function deleteBattle(){
    const p=pendingBattleDelete;pendingBattleDelete=null;if(!p)return;const deck=findDeck(p.target);if(!deck||!deck.battles[p.index])return;
    const [removed]=deck.battles.splice(p.index,1),ok=saveState();renderAll();
    if(ok)showToast(t("battleDeleted"),{label:t("undoAction"),duration:8000,onAction:()=>{const d=findDeck(p.target);if(!d)return;d.battles.splice(Math.min(p.index,d.battles.length),0,removed);const ok2=saveState();renderAll();if(ok2)showToast(t("battleRestored"));}});
  }
  /* ---------- gerenciar decks oponentes ---------- */
  function opponentCounts(){
    const map=new Map();state.opponents.forEach(n=>map.set(normKey(n),{name:n,total:0}));
    allDecks().forEach(d=>d.battles.forEach(b=>{const k=normKey(b.opponent);if(!map.has(k))map.set(k,{name:b.opponent,total:0});map.get(k).total++;}));
    return [...map.values()].sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name));
  }
  function openOpponents(){editingOpponent=null;lastOppUndo=null;renderOpponentManager();$("opponentsDialog").showModal();}
  function renderOpponentManager(){
    const list=$("opponentsList"),rows=opponentCounts();
    $("oppStatus").innerHTML=lastOppUndo?`<span>${escapeHTML(lastOppUndo.msg)}</span><button class="button text-button" type="button" data-opp-undo>${t("undoAction")}</button>`:"";
    list.innerHTML=rows.length?rows.map((o,i)=>o.name===editingOpponent
      ?`<div class="opp-row"><input data-opp-input maxlength="80" value="${escapeHTML(o.name)}" aria-label="${escapeHTML(fmt("oppNewName",{name:o.name}))}"><button class="button primary" type="button" data-opp-save="${i}">${t("save")}</button><button class="button secondary" type="button" data-opp-cancel>${t("cancel")}</button></div>`
      :`<div class="opp-row"><span class="opp-name">${escapeHTML(o.name)}</span><span class="opp-count muted">${matchesLabel(o.total)}</span><button class="history-action" type="button" data-opp-rename="${i}" aria-label="${escapeHTML(t("oppRename"))}: ${escapeHTML(o.name)}" title="${escapeHTML(t("oppRename"))}">${PENCIL_ICON}</button>${o.total===0?`<button class="delete-history" type="button" data-opp-remove="${i}" aria-label="${escapeHTML(t("oppRemove"))}: ${escapeHTML(o.name)}" title="${escapeHTML(t("oppRemove"))}">×</button>`:""}</div>`).join(""):`<div class="empty-state">${t("oppNone")}</div>`;
    const undo=$("oppStatus").querySelector("[data-opp-undo]");if(undo)undo.addEventListener("click",()=>{restoreSnapshot(lastOppUndo.before);lastOppUndo=null;saveState();renderAll();renderOpponentManager();});
    list.querySelectorAll("[data-opp-rename]").forEach(b=>b.addEventListener("click",()=>{editingOpponent=rows[+b.dataset.oppRename].name;renderOpponentManager();const i=list.querySelector("[data-opp-input]");i.focus();i.select();}));
    list.querySelectorAll("[data-opp-cancel]").forEach(b=>b.addEventListener("click",()=>{editingOpponent=null;renderOpponentManager();}));
    list.querySelectorAll("[data-opp-save]").forEach(b=>b.addEventListener("click",()=>submitOpponentRename(rows[+b.dataset.oppSave].name,list.querySelector("[data-opp-input]").value)));
    list.querySelectorAll("[data-opp-remove]").forEach(b=>b.addEventListener("click",()=>{const k=normKey(rows[+b.dataset.oppRemove].name);state.opponents=state.opponents.filter(n=>normKey(n)!==k);lastOppUndo=null;saveState();renderOpponentManager();}));
    const input=list.querySelector("[data-opp-input]");
    if(input)input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();submitOpponentRename(editingOpponent,input.value);}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();editingOpponent=null;renderOpponentManager();}});
  }
  function submitOpponentRename(from,raw){
    const to=raw.trim().replace(/\s+/g," ").slice(0,80);if(!to)return;
    const fromKey=normKey(from),toKey=normKey(to);
    if(to===from){editingOpponent=null;renderOpponentManager();return;}
    const target=toKey!==fromKey?state.opponents.find(n=>normKey(n)===toKey):null;
    if(target){pendingMerge={from,to:target};confirmAction(t("oppMergeTitle"),fmt("oppMergeAsk",{from,to:target}),t("oppMergeYes"),"mergeOpponent");return;}
    applyOpponentRename(from,to,false);
  }
  function applyOpponentRename(from,to,merged){
    const before=snapshot(),fromKey=normKey(from);pendingMerge=null;
    allDecks().forEach(d=>d.battles.forEach(b=>{if(normKey(b.opponent)===fromKey)b.opponent=to;}));
    state.opponents=state.opponents.filter(n=>normKey(n)!==fromKey);if(!state.opponents.some(n=>normKey(n)===normKey(to)))state.opponents.push(to);
    editingOpponent=null;lastOppUndo={before,msg:t(merged?"oppMerged":"oppRenamed")};
    saveState();renderAll();renderOpponentManager();
  }
  /* ---------- versões do deck ---------- */
  function familyDecks(d){const k=normKey(d.name);return allDecks().filter(x=>normKey(x.name)===k).sort((a,b)=>a.version-b.version);}
  function nextVersion(name){const k=normKey(name);return allDecks().filter(x=>normKey(x.name)===k).reduce((m,x)=>Math.max(m,x.version||0),0)+1;}
  function deckImage(d){if(d.image)return d.image;const withImg=familyDecks(d).filter(x=>x.image);return withImg.length?withImg[withImg.length-1].image:null;}
  function versionTag(d,large){return familyDecks(d).length>1?`<span class="version-tag${large?" version-lg":""}">v${d.version}</span>`:"";}
  function setVersionTag(id,deck){const el=$(id);el.textContent=`v${deck.version}`;el.classList.toggle("hidden",familyDecks(deck).length<2);}
  function normalizeVersions(){
    const fams=new Map();
    allDecks().forEach(d=>{const k=normKey(d.name);if(!fams.has(k))fams.set(k,[]);fams.get(k).push(d);if(!Array.isArray(d.cards))d.cards=[];});
    fams.forEach(list=>{
      const used=new Set();list.sort((a,b)=>(a.startedAt||0)-(b.startedAt||0));
      const famName=list[0].name.trim().replace(/\s+/g," ");list.forEach(d=>{d.name=famName;});
      list.forEach(d=>{if(Number.isInteger(d.version)&&d.version>0&&!used.has(d.version))used.add(d.version);else d.version=0;});
      let n=1;list.forEach(d=>{if(!d.version){while(used.has(n))n++;d.version=n;used.add(n);}});
    });
  }
  function renderStartHint(){
    const box=$("startHint"),typed=$("deckName").value.trim(),fam=typed?allDecks().filter(x=>normKey(x.name)===normKey(typed)).sort((a,b)=>a.version-b.version):[];
    if(!fam.length){box.classList.add("hidden");box.innerHTML="";return;}
    const last=fam[fam.length-1],resumable=fam.filter(x=>state.finished.includes(x));
    box.innerHTML=`<strong>${escapeHTML(last.name)}</strong> · ${fmt("startHintExisting",{versions:fam.map(x=>"v"+x.version).join(", "),v:"v"+nextVersion(typed),from:"v"+last.version})}${resumable.length?`<div class="start-resume"><span>${t("startHintResume")}</span>${resumable.map(x=>`<button type="button" class="link-button" data-resume="${x.id}">${t("resumeVersion")} v${x.version}</button>`).join("")}</div>`:""}`;
    box.classList.remove("hidden");
    box.querySelectorAll("[data-resume]").forEach(b=>b.addEventListener("click",()=>reopenDeck(b.dataset.resume)));
  }
  function startNewVersion(){
    const src=state.finished.find(d=>d.id===currentSummaryId);if(!src)return;
    if(state.active){showToast(t("versionBlocked"));return;}
    state.active={id:makeId(),name:src.name,version:nextVersion(src.name),cards:(src.cards||[]).map(c=>({...c})),battles:[],startedAt:Date.now(),image:null};
    currentSummaryId=null;cardsOpen.active=true;saveState();renderAll();window.scrollTo({top:0,behavior:"smooth"});showToast(fmt("versionStarted",{v:`v${state.active.version}`}),{duration:6000});
  }
  function cardsDiff(a,b){
    const ma=new Map(a.map(c=>[normKey(c.name),c])),mb=new Map(b.map(c=>[normKey(c.name),c])),added=[],removed=[],changed=[];
    b.forEach(c=>{const o=ma.get(normKey(c.name));if(!o)added.push(c);else if(o.qty!==c.qty)changed.push({name:c.name,from:o.qty,to:c.qty});});
    a.forEach(c=>{if(!mb.has(normKey(c.name)))removed.push(c);});
    return {added,removed,changed};
  }
  function diffBlock(A,B){
    const ca=A.cards||[],cb=B.cards||[];
    if(!ca.length&&!cb.length)return `<p class="muted turn-note">${t("cmpNoCardsBoth")}</p>`;
    if(!ca.length||!cb.length)return `<p class="muted turn-note">${fmt("cmpNoCardsOne",{v:"v"+(ca.length?B.version:A.version)})}</p>`;
    const d=cardsDiff(ca,cb);if(!d.added.length&&!d.removed.length&&!d.changed.length)return `<p class="muted turn-note">${t("cmpSameCards")}</p>`;
    const group=(key,cls,items)=>items.length?`<div class="diff-group"><h4>${t(key)} (${items.length})</h4><div class="diff-items">${items.map(x=>`<span class="diff-chip ${cls}">${x}</span>`).join("")}</div></div>`:"";
    return group("cmpAdded","add",d.added.map(c=>`+${c.qty}× ${escapeHTML(c.name)}`))+group("cmpRemoved","rem",d.removed.map(c=>`−${c.qty}× ${escapeHTML(c.name)}`))+group("cmpChanged","chg",d.changed.map(c=>`${escapeHTML(c.name)} ${c.from}→${c.to}`));
  }
  function renderVersionsCard(boxId,deck){
    const box=$(boxId),fam=deck?familyDecks(deck):[];
    if(!deck||fam.length<2){box.innerHTML="";return;}
    const key=normKey(deck.name),valid=id=>fam.some(x=>x.id===id);let cmp=versionCmp[key];
    if(!cmp||cmp.forDeck!==deck.id||!valid(cmp.a)||!valid(cmp.b)||cmp.a===cmp.b){const i=fam.findIndex(x=>x.id===deck.id),prev=fam[i-1]||fam.find(x=>x.id!==deck.id);cmp=versionCmp[key]={a:prev.id,b:deck.id,forDeck:deck.id};}
    const A=fam.find(x=>x.id===cmp.a),B=fam.find(x=>x.id===cmp.b),sa=stats(A.battles),sb=stats(B.battles),blocked=!!state.active;
    const rec=s=>`<span class="rec win">${s.win}${t("winInitial")}</span> / <span class="rec draw">${s.draw}${t("drawInitial")}</span> / <span class="rec loss">${s.loss}${t("lossInitial")}</span>`;
    const rows=fam.map(d=>{const s=stats(d.battles),isActive=d===state.active,current=d.id===deck.id,lock=blocked&&!isActive?' aria-disabled="true"':"";
      return `<li class="version-row${current?" current":""}"><span class="version-tag">v${d.version}</span><span class="version-info"><strong class="version-rate">${s.total?s.winRate.toFixed(1)+"%":"—"}</strong><span class="version-meta">${matchesLabel(s.total)} · ${rec(s)} · ${(d.cards||[]).length?`${cardsTotal(d.cards)} ${t("cardsWord")}`:t("noCardsShort")} · ${isActive?t("inProgress"):dateText(d.finishedAt)}</span></span><span class="version-actions">${current?"":`<button class="button secondary" type="button" data-version-open="${d.id}"${lock}>${t("openVersion")}</button>`}${isActive||current?"":`<button class="button secondary" type="button" data-version-resume="${d.id}"${lock}>${t("resumeVersion")}</button>`}<button class="button secondary danger-outline" type="button" data-version-delete="${d.id}">${t("delete")}</button></span></li>`;}).join("");
    const opts=sel=>fam.map(d=>`<option value="${d.id}"${d.id===sel?" selected":""}>v${d.version}${d===state.active?` (${t("inProgress")})`:""}</option>`).join("");
    const pane=(d,s)=>`<div class="turn-box${s.total?"":" empty"}"><span class="turn-label">v${d.version}</span><strong class="turn-rate">${s.total?s.winRate.toFixed(1)+"%":"—"}</strong><span class="turn-meta">${s.total?`${matchesLabel(s.total)} · ${rec(s)}`:t("turnNoGames")}</span></div>`;
    const delta=sb.winRate-sa.winRate,cls=Math.abs(delta)<0.05?"flat":delta>0?"up":"down";
    const deltaText=sa.total&&sb.total?`<p class="compare-delta ${cls}">${fmt("cmpDiff",{a:"v"+A.version,b:"v"+B.version,d:(delta>0?"+":"")+delta.toFixed(1)})}</p>`:`<p class="muted turn-note">${t("cmpNoMatches")}</p>`;
    const small=[[A,sa],[B,sb]].filter(([,s])=>s.total>0&&s.total<10).map(([d])=>`<p class="muted turn-note">${fmt("cmpSmall",{v:"v"+d.version})}</p>`).join("");
    const compare=deck.battles.length?`<div class="compare-box"><div class="compare-head"><strong>${t("compareTitle")}</strong><select class="header-select" data-cmp="a" aria-label="${escapeHTML(t("compareTitle"))} A">${opts(cmp.a)}</select><span aria-hidden="true">→</span><select class="header-select" data-cmp="b" aria-label="${escapeHTML(t("compareTitle"))} B">${opts(cmp.b)}</select></div><div class="turn-grid">${pane(A,sa)}${pane(B,sb)}</div>${deltaText}${small}<h3 class="compare-sub">${t("cmpCardsTitle")}</h3>${diffBlock(A,B)}</div>`:"";
    box.innerHTML=`<details class="card battles-card versions-card"${versionsOpen[key]?" open":""}><summary><h2>${t("versionsTitle")} <span class="count-pill">${fam.length}</span></h2></summary><div class="versions-body"><p class="muted line-sub">${t("versionsSub")}</p><ul class="version-list">${rows}</ul>${compare}</div></details>`;
    const det=box.querySelector("details");det.addEventListener("toggle",()=>{versionsOpen[key]=det.open;});
    box.querySelectorAll("[data-cmp]").forEach(sel=>sel.addEventListener("change",()=>{versionCmp[key]={...versionCmp[key],[sel.dataset.cmp]:sel.value,forDeck:deck.id};renderVersionsCard(boxId,deck);}));
    box.querySelectorAll("[data-version-open]").forEach(b=>b.addEventListener("click",()=>{if(state.active){showToast(t("openBlocked"));return;}currentSummaryId=b.dataset.versionOpen;renderAll();window.scrollTo({top:0,behavior:"smooth"});}));
    box.querySelectorAll("[data-version-resume]").forEach(b=>b.addEventListener("click",()=>reopenDeck(b.dataset.versionResume)));
    box.querySelectorAll("[data-version-delete]").forEach(b=>b.addEventListener("click",()=>deleteVersion(b.dataset.versionDelete)));
  }
  /* ---------- cartas do deck ---------- */
  function cardsSummary(cards){return fmt("cardsPreview",{distinct:cards.length===1?t("cardsDistinct1"):fmt("cardsDistinctN",{n:cards.length}),total:cardsTotal(cards)});}
  function cardsTotal(cards){return (cards||[]).reduce((n,c)=>n+c.qty,0);}
  function cardsToText(cards){return (cards||[]).map(c=>`${c.qty} ${c.name}`).join("\n");}
  function parseCards(text){
    const map=new Map();
    text.split(/\r?\n/).forEach(raw=>{
      const line=raw.replace(/^[\s\-*•]+/,"").trim().replace(/\s+/g," ");if(!line)return;
      let qty=1,name=line,m;
      if((m=line.match(/^(\d{1,3})\s*[x×]?\s+(.+)$/i))){qty=+m[1];name=m[2];}
      else if((m=line.match(/^(.+?)\s+[x×]\s*(\d{1,3})$/i))){name=m[1];qty=+m[2];}
      name=name.trim().slice(0,60);if(!name)return;qty=Math.min(99,Math.max(1,qty));
      const k=normKey(name),o=map.get(k);if(o)o.qty=Math.min(99,o.qty+qty);else map.set(k,{name,qty});
    });
    return [...map.values()];
  }
  function updateCardsPreview(){const cards=parseCards($("cardsInput").value);$("cardsPreview").textContent=cards.length?cardsSummary(cards):"";}
  function openCards(target,afterFinish){
    const deck=findDeck(target);if(!deck)return;editingCards=target;
    $("cardsInput").value=cardsToText(deck.cards);$("cardsError").textContent="";$("cardsCancel").textContent=t(afterFinish?"cardsSkip":"cancel");updateCardsPreview();
    $("cardsDialog").showModal();$("cardsInput").focus();
  }
  function submitCards(e){
    e.preventDefault();const cards=parseCards($("cardsInput").value);
    if(cards.length>150){$("cardsError").textContent=t("cardsTooMany");return;}
    const deck=findDeck(editingCards);if(!deck){$("cardsDialog").close();return;}
    deck.cards=cards;saveState();$("cardsDialog").close();renderAll();showToast(t("cardsSaved"));
  }
  function renderCardsCard(boxId,deck,target,active){
    const box=$(boxId);if(!deck){box.innerHTML="";return;}
    const cards=deck.cards||[],total=cardsTotal(cards),open=cardsOpen[target]??(active&&!deck.battles.length&&cards.length>0);
    box.innerHTML=`<details class="card battles-card cards-card"${open?" open":""}><summary><h2>${t("cardsTitle")} <span class="count-pill">${total}</span></h2></summary><div class="cards-body"><div class="cards-actions"><span class="muted">${cards.length?cardsSummary(cards):t("cardsEmpty")}</span><button class="button secondary" type="button" data-edit-cards>${t(cards.length?"cardsEdit":"cardsAdd")}</button></div>${cards.length?`<ul class="card-list">${cards.map(c=>`<li><span class="card-qty">${c.qty}×</span><span>${escapeHTML(c.name)}</span></li>`).join("")}</ul>`:""}</div></details>`;
    const det=box.querySelector("details");det.addEventListener("toggle",()=>{cardsOpen[target]=det.open;});
    box.querySelector("[data-edit-cards]").addEventListener("click",()=>openCards(target,false));
  }
  /* ---------- excluir / descartar versão, limpar dados ---------- */
  function deleteVersion(id){
    const d=allDecks().find(x=>x.id===id);if(!d)return;
    if(d===state.active)confirmAction(t("discardTitle"),fmt("discardAsk",{v:"v"+d.version,name:d.name,n:d.battles.length}),t("yesDiscard"),"discardActive");
    else confirmAction(t("delete"),fmt("deleteVersionAsk",{v:"v"+d.version,name:d.name}),t("yesDelete"),"delete",d.id);
  }
  function discardActive(){
    const deck=state.active;if(!deck)return;state.active=null;const ok=saveState();renderAll();
    if(ok)showToast(t("testDiscarded"),{label:t("undoAction"),duration:8000,onAction:()=>{if(state.active){showToast(t("reopenBlocked"));return;}state.active=deck;const ok2=saveState();renderAll();if(ok2)showToast(t("testRestored"));}});
  }
  function clearAllData(){
    state.active=null;state.finished=[];state.opponents=[];state.lastBackupAt=null;currentSummaryId=null;pendingImport=null;storageFailed=false;dismissedStorageLevel=0;
    [cardsOpen,battlesOpen,versionsOpen,versionCmp].forEach(o=>Object.keys(o).forEach(k=>delete o[k]));
    historyView={query:"",sort:"recent",min:0};$("historySearch").value="";$("historySort").value="recent";$("historyMin").value="0";
    saveState();if($("dataDialog").open)$("dataDialog").close();renderAll();showToast(t("dataCleared"));
  }
  function findDeck(target){return target==="active"?state.active:state.finished.find(d=>d.id===target);}
  function openRename(target){const deck=findDeck(target);if(!deck)return;$("renameDialog").dataset.target=target;$("renameInput").value=deck.name;$("renameNote").classList.toggle("hidden",familyDecks(deck).length<2);$("renameError").textContent="";$("renameDialog").showModal();$("renameInput").focus();$("renameInput").select();}
  function submitRename(e){e.preventDefault();const name=$("renameInput").value.trim();if(!name){$("renameError").textContent=t("noName");return;}const deck=findDeck($("renameDialog").dataset.target);if(!deck){$("renameDialog").close();return;}const oldKey=normKey(deck.name);allDecks().filter(x=>normKey(x.name)===oldKey).forEach(x=>{x.name=name;});normalizeVersions();saveState();$("renameDialog").close();renderAll();showToast(t("renameToast"));}
  function reopenDeck(id){const index=state.finished.findIndex(d=>d.id===id);if(index<0)return;if(state.active){showToast(t("reopenBlocked"));return;}const [deck]=state.finished.splice(index,1);delete deck.finishedAt;state.active=deck;currentSummaryId=null;saveState();renderAll();window.scrollTo({top:0,behavior:"smooth"});showToast(t("reopenToast"));}
  function fmt(key,vars){return t(key).replace(/\{(\w+)\}/g,(_,k)=>vars[k]??"");}
  /* ---------- resumo do deck ---------- */
  const NOTE_ICON='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  function ratingLevel(rate){return rate>=65?5:rate>=55?4:rate>=45?3:rate>=35?2:1;}
  function summaryRows(deck){
    const b=deck.battles,s=stats(b),rows=[];
    if(!s.total)return {rows:[{label:"smOverview",html:escapeHTML(t("smEmpty"))}],level:0};
    const rec=x=>`<span class="rec win">${x.win}${t("winInitial")}</span> / <span class="rec draw">${x.draw}${t("drawInitial")}</span> / <span class="rec loss">${x.loss}${t("lossInitial")}</span>`;
    const bold=v=>`<strong>${v}</strong>`,signed=n=>n>0?`+${n}`:n<0?`−${Math.abs(n)}`:"0",pts=x=>`${x>0?"+":x<0?"−":""}${Math.abs(x).toFixed(1)}`,ptsI=x=>`${x>0?"+":x<0?"−":""}${Math.abs(Math.round(x))}`;
    const m=matchupData(b),level=ratingLevel(s.winRate),faced=m.best.length,warn=k=>` <span class="sum-warn">${t(k)}</span>`;
    rows.push({label:"smOverview",html:fmt("smOverviewText",{matches:matchesLabel(s.total),rec:rec(s),rate:s.winRate.toFixed(1),level:bold(t("lvl"+level)),range:t("lvlRange"+level),faced:faced===1?t("smFaced1"):fmt("smFacedN",{n:faced})})+(s.total<10?warn("smSmall"):"")});
    const cmpKey=s.maxStreak>s.maxLossStreak?"smStreakWin":s.maxLossStreak>s.maxStreak?"smStreakLoss":"smStreakEven";
    rows.push({label:"smStreaks",html:fmt("smStreaksText",{w:bold(s.maxStreak),l:bold(s.maxLossStreak),cmp:t(cmpKey)})});
    const evo=[];
    if(s.total>=10){const half=Math.floor(s.total/2),rate=a=>a.filter(x=>x.result==="win").length/a.length*100,r1=rate(b.slice(0,half)),r2=rate(b.slice(half)),diff=r2-r1;
      evo.push(fmt("smEvolutionHalves",{a:r1.toFixed(0),b:r2.toFixed(0),trend:fmt(diff>=10?"smTrendUp":diff<=-10?"smTrendDown":"smTrendFlat",{d:Math.abs(diff).toFixed(0)})}));}
    if(s.total>=3){let bal=0,peak={v:0,i:0},low={v:0,i:0};b.forEach((x,i)=>{bal+=x.result==="win"?1:x.result==="loss"?-1:0;if(bal>peak.v)peak={v:bal,i:i+1};if(bal<low.v)low={v:bal,i:i+1};});
      const where=i=>i?fmt("smAt",{i}):t("smStart");evo.push(fmt("smBalance",{final:bold(signed(bal)),peak:signed(peak.v),pw:where(peak.i),valley:signed(low.v),vw:where(low.i)}));}
    if(evo.length)rows.push({label:"smEvolution",html:evo.join(" ")});
    const prev=familyDecks(deck).filter(x=>x.version<deck.version).pop();
    if(prev&&prev.battles.length){const ps=stats(prev.battles);let html=fmt("smVersionText",{rate:s.winRate.toFixed(1),prevRate:ps.winRate.toFixed(1),prev:"v"+prev.version,d:pts(s.winRate-ps.winRate)});
      const ca=prev.cards||[],cb=deck.cards||[];if(ca.length&&cb.length){const df=cardsDiff(ca,cb);html+=" "+((df.added.length||df.removed.length||df.changed.length)?fmt("smCardsDiff",{a:df.added.length,r:df.removed.length,c:df.changed.length}):t("smCardsSame"));}
      if(Math.min(s.total,ps.total)<10)html+=warn("smVersionSmall");rows.push({label:"smVersion",html});}
    const side=g=>g.total?fmt("smSide",{rate:g.winRate.toFixed(0),matches:matchesLabel(g.total),rec:rec(g)}):t("smNoMatches");
    const tr=turnStats(b),tk=tr.first.total+tr.second.total;
    if(tk){let cmp;if(tr.first.total&&tr.second.total){const d=tr.first.winRate-tr.second.winRate,big=Math.abs(d)>=15,ad=Math.abs(d).toFixed(0);cmp=big?fmt(d>0?"smTurnFirst":"smTurnSecond",{d:ad}):fmt("smTurnEven",{d:ad});if(big&&Math.min(tr.first.total,tr.second.total)<5)cmp+=warn("smSideSmall");}else cmp=t("smTurnOne");
      rows.push({label:"smTurn",html:fmt("smTurnText",{first:side(tr.first),second:side(tr.second),cmp,known:tk,total:s.total})});}
    const hd=handStats(b),hk=hd.ok.total+hd.bad.total;
    if(hk){let cmp;if(hd.ok.total&&hd.bad.total){const d=hd.ok.winRate-hd.bad.winRate,ad=Math.abs(d).toFixed(0),big=Math.abs(d)>=15;cmp=big?fmt(d>0?"smHandDrop":"smHandRaise",{d:ad}):fmt("smHandEven",{d:ad});if(big&&Math.min(hd.ok.total,hd.bad.total)<5)cmp+=warn("smSideSmall");}else cmp=t("smHandOne");
      rows.push({label:"smHand",html:fmt("smHandText",{ok:side(hd.ok),bad:side(hd.bad),freq:hd.bad.total?fmt("smHandFreq",{pct:Math.round(hd.bad.total/hk*100),n:hd.bad.total,m:hk}):"",cmp,known:hk,total:s.total})});}
    const rel=m.reliable;let mu=fmt("smMatchupsCount",{r:rel.length});
    const line=(key,x)=>fmt(key,{name:bold(escapeHTML(x.name)),rate:x.rate.toFixed(0),matches:matchesLabel(x.total),d:ptsI(x.rate-s.winRate)});
    if(rel.length===1)mu+=" "+line("smOnly",rel[0]);
    else if(rel.length>1){mu+=" "+line("smBest",rel[0]);const worst=m.worst.find(x=>normKey(x.name)!==normKey(rel[0].name));if(worst)mu+=" "+line("smWorst",worst);}
    else mu+=" "+t("smNoReliable");
    rows.push({label:"smMatchups",html:mu});
    return {rows,level};
  }
  function noteBlock(deck){
    const label=`<span class="note-label">${NOTE_ICON} ${t("smNote")}</span>`;
    if(editingNote===deck.id)return `<div class="player-note">${`<div class="note-head">${label}</div>`}<textarea id="noteInput" maxlength="600" rows="4" placeholder="${escapeHTML(t("smNotePlaceholder"))}" aria-label="${escapeHTML(t("smNote"))}">${escapeHTML(noteDraft)}</textarea><div class="note-actions"><span class="muted" id="noteCount"></span><button class="button secondary" type="button" data-note-cancel>${t("cancel")}</button><button class="button primary" type="button" data-note-save>${t("save")}</button></div></div>`;
    if(deck.note)return `<div class="player-note"><div class="note-head">${label}<button class="history-action" type="button" data-note-edit aria-label="${escapeHTML(t("smNoteEdit"))}" title="${escapeHTML(t("smNoteEdit"))}">${PENCIL_ICON}</button></div><p class="note-text">${escapeHTML(deck.note)}</p></div>`;
    return `<button class="note-add" type="button" data-note-edit>＋ ${t("smNoteAdd")}</button>`;
  }
  function renderSummary(deck){
    const box=$("performanceSummary");if(editingNote&&editingNote!==deck.id)editingNote=null;
    const {rows,level}=summaryRows(deck),open=summaryOpen[deck.id]??true,chip=level?`<span class="rating-chip lvl${level}">${escapeHTML(t("lvl"+level))}</span>`:"";
    box.innerHTML=`<details class="card battles-card summary-card"${open?" open":""}><summary><h2>${t("sumTitle")}${chip}</h2></summary><div class="summary-body"><dl class="sum-list">${rows.map(r=>`<div class="sum-row"><dt>${t(r.label)}</dt><dd>${r.html}</dd></div>`).join("")}</dl>${noteBlock(deck)}</div></details>`;
    const det=box.querySelector("details");det.addEventListener("toggle",()=>{summaryOpen[deck.id]=det.open;});
    box.querySelectorAll("[data-note-edit]").forEach(b=>b.addEventListener("click",()=>{editingNote=deck.id;noteDraft=deck.note||"";summaryOpen[deck.id]=true;renderSummary(deck);const ta=$("noteInput");ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);}));
    const ta=$("noteInput");
    if(ta){const count=()=>{$("noteCount").textContent=`${ta.value.length}/600`;};count();ta.addEventListener("input",()=>{noteDraft=ta.value;count();});
      box.querySelector("[data-note-cancel]").addEventListener("click",()=>{editingNote=null;renderSummary(deck);});
      box.querySelector("[data-note-save]").addEventListener("click",()=>{const text=ta.value.trim().slice(0,600);if(text)deck.note=text;else delete deck.note;editingNote=null;const ok=saveState();renderSummary(deck);if(ok)showToast(t("smNoteSaved"));});}
  }
  function matchesLabel(n){return `${n} ${t(n===1?"match":"matches")}`;}
  function makeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
  function syncChoices(){document.querySelectorAll(".result-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.result===selectedResult)));document.querySelectorAll(".turn-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.turn===selectedTurn)));document.querySelectorAll(".hand-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.hand===selectedHand)));}
  function setBattleMode(editing){$("battleEyebrow").textContent=t(editing?"editMatch":"newMatch");$("battleTitle").textContent=t(editing?"editBattle":"recordBattle");$("confirmBattle").textContent=t(editing?"saveChanges":"confirmBattle");}
  function openBattle(){editingBattle=null;selectedResult=null;selectedTurn=null;selectedHand=null;setBattleMode(false);$("battleError").textContent="";$("opponentInput").value="";syncChoices();setOpponentOptions(false);$("battleDialog").showModal();$("opponentInput").focus();}
  function openBattleEdit(target,index){const deck=findDeck(target),b=deck&&deck.battles[index];if(!b)return;editingBattle={target,index};selectedResult=b.result;selectedTurn=b.first||null;selectedHand=b.badHand===true?"bad":b.badHand===false?"ok":null;setBattleMode(true);$("battleError").textContent="";$("opponentInput").value=b.opponent;syncChoices();setOpponentOptions(false);$("battleDialog").showModal();$("opponentInput").focus();}
  function chooseResult(result){selectedResult=result;syncChoices();}
  function chooseTurn(turn){selectedTurn=selectedTurn===turn?null:turn;syncChoices();}
  function makeCombo(inputId,optionsId,toggleId){
    const input=$(inputId),box=$(optionsId),wrap=input.closest(".combo-wrap");
    const set=open=>{box.classList.toggle("hidden",!open);input.setAttribute("aria-expanded",String(open));wrap.classList.toggle("open",open);};
    const render=showAll=>{
      const query=showAll?"":normKey(input.value),matches=state.opponents.filter(n=>normKey(n).includes(query)).slice(0,8);
      box.innerHTML=matches.map(n=>`<button type="button" class="combo-option" role="option">${escapeHTML(n)}</button>`).join("");
      box.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{input.value=b.textContent;set(false);input.focus();input.dispatchEvent(new Event("input"));}));
      set(matches.length>0);
    };
    input.addEventListener("input",()=>render(false));input.addEventListener("click",()=>render(false));
    input.addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();render(false);const first=box.querySelector("button");if(first)first.focus();}});
    $(toggleId).addEventListener("click",()=>{if(box.classList.contains("hidden")){render(true);input.focus();}else set(false);});
    wrap.addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.classList.contains("hidden")){e.preventDefault();e.stopPropagation();set(false);input.focus();}});
    document.addEventListener("click",e=>{if(!wrap.contains(e.target))set(false);});
    return {set,render};
  }
  function setOpponentOptions(open){if(modalCombo)modalCombo.set(open);}
  function submitBattle(e){
    e.preventDefault();const raw=$("opponentInput").value.trim();$("battleError").textContent="";
    if(!raw){$("battleError").textContent=t("noOpponent");return;}if(!selectedResult){$("battleError").textContent=t("noResult");return;}
    const opponent=registerOpponent(raw);
    if(editingBattle){
      const deck=findDeck(editingBattle.target),b=deck&&deck.battles[editingBattle.index];if(!b){$("battleDialog").close();return;}
      b.opponent=opponent;b.result=selectedResult;if(selectedTurn)b.first=selectedTurn;else delete b.first;if(selectedHand)b.badHand=selectedHand==="bad";else delete b.badHand;
      saveState();$("battleDialog").close();renderAll();showToast(t("battleUpdated"));return;
    }
    const battle={opponent,result:selectedResult,at:Date.now()};if(selectedTurn)battle.first=selectedTurn;if(selectedHand)battle.badHand=selectedHand==="bad";
    state.active.battles.push(battle);saveState();$("battleDialog").close();renderAll();showToast(t("battleToast"));
  }
  function confirmAction(title,message,button,action,id){$("confirmTitle").textContent=title;$("confirmMessage").textContent=message;$("confirmAccept").textContent=button;$("confirmDialog").dataset.action=action;if(id)$("confirmDialog").dataset.id=id;$("confirmDialog").showModal();}
  function confirmFinish(){confirmAction(t("finishTitle"),t("finishAsk"),t("yesFinish"),"finish");}
  function finishDeck(){const d=state.active;if(!d)return;d.finishedAt=Date.now();state.finished.unshift(d);state.active=null;currentSummaryId=d.id;saveState();renderAll();showToast(t("finishToast"));if(!(d.cards||[]).length)openCards(d.id,true);}
  function undoPrompt(){const b=state.active.battles.at(-1);if(!b)return;const resultLabel=t(b.result==="win"?"victory":b.result==="draw"?"draw":"defeat");confirmAction(t("undo"),`${t("undoAsk")} (${b.opponent} — ${resultLabel})?`,t("undoYes"),"undo");}
  function undoBattle(){if(!state.active?.battles.length)return;state.active.battles.pop();saveState();renderAll();showToast(t("undoDone"));}
  function stats(battles){const s={win:0,draw:0,loss:0};let cur=0,maxStreak=0,curLoss=0,maxLossStreak=0;battles.forEach(b=>{s[b.result]++;if(b.result==="win"){cur++;curLoss=0;if(cur>maxStreak)maxStreak=cur;}else if(b.result==="loss"){cur=0;curLoss++;if(curLoss>maxLossStreak)maxLossStreak=curLoss;}});const total=battles.length;return {...s,total,maxStreak,maxLossStreak,winRate:total?s.win/total*100:0,drawRate:total?s.draw/total*100:0,lossRate:total?s.loss/total*100:0};}
  function matchupData(battles){const map=new Map();battles.forEach(b=>{const k=normKey(b.opponent);if(!map.has(k))map.set(k,{name:b.opponent,win:0,draw:0,loss:0,total:0});const m=map.get(k);m[b.result]++;m.total++;});
    const all=[...map.values()].map(m=>({...m,rate:m.win/m.total*100,score:(m.win+1)/(m.total+2)*100,lossScore:(m.loss+1)/(m.total+2)*100}));
    return {best:[...all].sort((a,b)=>b.rate-a.rate||b.total-a.total),reliable:all.filter(m=>m.total>=3).sort((a,b)=>b.score-a.score||b.total-a.total),worst:all.filter(m=>m.total>=3).sort((a,b)=>b.lossScore-a.lossScore||b.total-a.total)};
  }
  function guardNavigation(event){
    const link=event.currentTarget,href=link.getAttribute("href");
    if(!href)return;
    if(href==="#"){
      event.preventDefault();
      if(state.active){pendingNavigation="index.html";confirmAction(t("finishTitle"),t("leaveAsk"),t("leaveYes"),"navigate");}
      else{currentSummaryId=null;renderAll();window.scrollTo({top:0,behavior:"smooth"});}
      return;
    }
    if(!state.active)return;
    event.preventDefault();
    pendingNavigation=href;
    confirmAction(t("finishTitle"),t("leaveAsk"),t("leaveYes"),"navigate");
  }
  function finishActiveAndNavigate(destination){
    const d=state.active;if(!d)return;
    d.finishedAt=Date.now();state.finished.unshift(d);state.active=null;currentSummaryId=null;saveState();
    window.location.href=destination||"index.html";
  }
  function renderAll(){
    if(state.active)currentSummaryId=null;
    const inToolView=!!state.active||!!currentSummaryId;
    $("welcomeView").classList.toggle("hidden",inToolView);
    $("activeView").classList.toggle("hidden",!state.active);
    $("summaryView").classList.toggle("hidden",!currentSummaryId);
    $("editorialHome").classList.toggle("hidden",inToolView);
    $("historySection").classList.toggle("hidden",inToolView);
    if(state.active){$("activeDeckName").textContent=state.active.name;$("sessionMeta").textContent=`${t("started")} ${dateText(state.active.startedAt)}`;renderStats($("activeStats"),state.active.battles,true,"active");setVersionTag("activeVersion",state.active);renderCardsCard("activeCards",state.active,"active",true);renderVersionsCard("activeVersions",state.active);}
    if(currentSummaryId){const d=state.finished.find(x=>x.id===currentSummaryId);if(d){$("summaryDeckName").textContent=d.name;$("summaryMeta").textContent=`${t("finished")} ${dateText(d.finishedAt)}`;renderImage(d);renderSummary(d);$("reopenButton").setAttribute("aria-disabled",String(!!state.active));renderStats($("summaryStats"),d.battles,false,d.id);$("newVersionButton").setAttribute("aria-disabled",String(!!state.active));setVersionTag("summaryVersion",d);renderCardsCard("summaryCards",d,d.id,false);renderVersionsCard("summaryVersions",d);}else currentSummaryId=null;}
    renderHistory();updateStorageUI();renderStartHint();
  }
  function renderStats(target,battles,active,deckTarget){
    const s=stats(battles),m=matchupData(battles),p=target.id;for(const k of [p,p+"-line"])if(charts[k]){charts[k].destroy();delete charts[k];}
    target.innerHTML=`${active&&s.total?`<div class="undo-row"><button class="button text-button" id="undoButton">↶ ${t("undo")}</button></div>`:""}
      <div class="stats-grid">
      ${statCard(t("total"),s.total,"")}${statCard(t("winRate"),s.winRate.toFixed(1)+"%","win")}${statCard(t("drawRate"),s.drawRate.toFixed(1)+"%","draw")}${statCard(t("lossRate"),s.lossRate.toFixed(1)+"%","loss")}${statCard(t("streak"),s.maxStreak,"streak",`tip-${p}-streak`,t("streakTip"))}${statCard(t("streakLoss"),s.maxLossStreak,"streakloss",`tip-${p}-streakloss`,t("streakLossTip"))}
      </div>
      <div class="analytics-grid"><section class="card chart-card"><h2>${t("distribution")}</h2>${s.total?`<div class="chart-wrap"><canvas class="result-chart" role="img" aria-label="${escapeHTML(t("distribution"))}"></canvas></div>${chartLegend(s)}`:`<div class="empty-state">${t("noData")}</div>`}</section>
      <section class="card matchup-card"><div class="matchup-block">${matchupHeading(p+"-best",t("best"),t("bestTip"))}${matchupRows(m.best,"best")}</div>
      <div class="matchup-block">${matchupHeading(p+"-reliable",t("reliable"),t("reliableTip"))}${m.reliable.length?matchupRows(m.reliable,"reliable"):`<div class="empty-state">${t("noReliable")}</div>`}</div>
      <div class="matchup-block">${matchupHeading(p+"-worst",t("worst"),t("worstTip"))}${m.worst.length?matchupRows(m.worst,"worst"):`<div class="empty-state">${t("noWorst")}</div>`}</div></section></div>${turnCard(battles,active)}${handCard(battles,active)}${s.total?`<section class="card line-card"><h2>${t("evolution")}</h2><p class="muted line-sub">${t("evolutionSub")}</p>${lineLegend()}<div class="line-wrap"><canvas class="evolution-chart" role="img" aria-label="${escapeHTML(t("evolution"))}"></canvas></div></section>`:""}${battleListCard(battles,deckTarget)}`;
    if(active&&s.total)$("undoButton").addEventListener("click",undoPrompt);
    const log=target.querySelector(".battles-card");
    if(log){log.addEventListener("toggle",()=>{battlesOpen[deckTarget]=log.open;});log.querySelectorAll("[data-battle-edit]").forEach(b=>b.addEventListener("click",()=>openBattleEdit(deckTarget,+b.dataset.battleEdit)));log.querySelectorAll("[data-battle-del]").forEach(b=>b.addEventListener("click",()=>confirmBattleDelete(deckTarget,+b.dataset.battleDel)));}
    if(s.total){const lineCanvas=target.querySelector(".evolution-chart");if(lineCanvas)evolutionChart(lineCanvas,battles,p+"-line");}
    if(s.total){const canvas=target.querySelector(".result-chart");if(canvas){const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();charts[p]=new Chart(canvas,{type:"doughnut",data:{labels:[t("victory"),t("draw"),t("defeat")],datasets:[{data:[s.win,s.draw,s.loss],backgroundColor:[v("--win"),v("--draw"),v("--loss")],borderColor:v("--surface"),borderWidth:3,hoverOffset:5}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}}});}}
  }
  function evolutionChart(canvas,battles,key){
    const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim(),muted=v("--muted"),grid=v("--border"),col={win:v("--win"),draw:v("--draw"),loss:v("--loss")};
    const balance=[0];battles.forEach(x=>balance.push(balance[balance.length-1]+(x.result==="win"?1:x.result==="loss"?-1:0)));
    const stepColor=(from,to)=>to>from?col.win:to<from?col.loss:col.draw,signed=n=>n>0?`+${n}`:`${n}`,pointColors=balance.map((y,i)=>i?stepColor(balance[i-1],y):muted);
    charts[key]=new Chart(canvas,{type:"line",data:{labels:balance.map((_,i)=>i),datasets:[{data:balance,borderWidth:3,borderColor:col.draw,borderJoinStyle:"round",segment:{borderColor:c=>stepColor(c.p0.parsed.y,c.p1.parsed.y)},pointRadius:battles.length>30?0:3.5,pointHoverRadius:6,pointBackgroundColor:pointColors,pointBorderColor:pointColors}]},
      options:{responsive:true,maintainAspectRatio:false,interaction:{mode:"index",intersect:false},
        scales:{x:{title:{display:true,text:t("battleNo"),color:muted},ticks:{color:muted},grid:{color:grid}},y:{suggestedMin:-1,suggestedMax:1,title:{display:true,text:t("balanceAxis"),color:muted},ticks:{precision:0,color:muted},grid:{color:c=>c.tick.value===0?muted:grid,lineWidth:c=>c.tick.value===0?2:1}}},
        plugins:{legend:{display:false},tooltip:{displayColors:false,callbacks:{title:i=>i[0].dataIndex?`${t("battleNo")} ${i[0].dataIndex}`:t("start"),afterTitle:i=>i[0].dataIndex?battles[i[0].dataIndex-1].opponent:[],label:c=>`${t("balanceLabel")}: ${signed(c.parsed.y)}`,afterLabel:c=>c.dataIndex?t({win:"victory",draw:"draw",loss:"defeat"}[battles[c.dataIndex-1].result]):[]}}}}});
  }
  function lineLegend(){return `<ul class="line-legend"><li class="win"><span class="legend-dot" aria-hidden="true"></span>${t("legendUp")}</li><li class="draw"><span class="legend-dot" aria-hidden="true"></span>${t("legendFlat")}</li><li class="loss"><span class="legend-dot" aria-hidden="true"></span>${t("legendDown")}</li></ul>`;}
  function chartLegend(s){return `<ul class="chart-legend">${[["win","victory",s.win],["draw","draw",s.draw],["loss","defeat",s.loss]].map(([kind,label,n])=>`<li class="legend-item ${kind}"><span class="legend-name"><span class="legend-dot" aria-hidden="true"></span>${escapeHTML(t(label))}</span><strong class="legend-count">${n}</strong></li>`).join("")}</ul>`;}
  function statCard(label,value,kind,tipId,tipText){const tip=tipId?`<button class="help-tip" type="button" aria-label="${escapeHTML(label)}" aria-describedby="${tipId}">?<span class="tooltip" role="tooltip" id="${tipId}">${escapeHTML(tipText)}</span></button>`:"";return `<div class="stat-card"><div class="stat-label"><span>${escapeHTML(label)}</span>${tip}</div><div class="stat-value ${kind}">${value}</div></div>`;}
  function matchupHeading(id,title,tip){return `<div class="matchup-title"><h3>${escapeHTML(title)}</h3><button class="help-tip" type="button" aria-label="${escapeHTML(title)}" aria-describedby="tip-${id}">?<span class="tooltip" role="tooltip" id="tip-${id}">${escapeHTML(tip)}</span></button></div>`;}
  function matchupRows(items,kind){if(!items.length)return `<div class="empty-state">${t("noData")}</div>`;return `<div class="matchup-list">${items.map(m=>{const value=kind==="reliable"?m.rate:kind==="worst"?m.lossScore:m.rate;const extra=kind==="reliable"?` · ${t("score")}: ${m.score.toFixed(1)}%`:kind==="worst"?` · ${t("score")}: ${m.lossScore.toFixed(1)}%`:"";return `<div class="matchup-row"><span class="matchup-name">${escapeHTML(m.name)}</span><span class="matchup-rate${kind==="worst"?" loss":""}">${value.toFixed(1)}%</span><span class="matchup-detail">${matchesLabel(m.total)} · <span class="rec win">${m.win}${t("winInitial")}</span> / <span class="rec draw">${m.draw}${t("drawInitial")}</span> / <span class="rec loss">${m.loss}${t("lossInitial")}</span>${extra}</span></div>`;}).join("")}</div>`;}
  function renderHistory(){
    const list=$("historyList"),total=state.finished.length;
    if(total<2){historyView={query:"",sort:"recent",min:0};$("historySearch").value="";$("historySort").value="recent";$("historyMin").value="0";}
    $("historyTools").classList.toggle("hidden",total<2);
    const q=normKey(historyView.query),rate=d=>stats(d.battles).winRate,cnt=d=>d.battles.length;
    const order={recent:(a,b)=>(b.finishedAt||0)-(a.finishedAt||0),oldest:(a,b)=>(a.finishedAt||0)-(b.finishedAt||0),rate:(a,b)=>rate(b)-rate(a)||cnt(b)-cnt(a),rateAsc:(a,b)=>rate(a)-rate(b)||cnt(b)-cnt(a),matches:(a,b)=>cnt(b)-cnt(a)||rate(b)-rate(a),name:(a,b)=>a.name.localeCompare(b.name)||a.version-b.version}[historyView.sort]||((a,b)=>0);
    const shown=state.finished.filter(d=>(!q||normKey(`${d.name} v${d.version}`).includes(q))&&cnt(d)>=historyView.min).sort(order);
    $("historyCount").textContent=shown.length===total?total:`${shown.length}/${total}`;
    if(total&&!shown.length){list.innerHTML=`<div class="empty-state">${t("noResults")} <button type="button" class="link-button" id="clearHistoryFilters">${t("clearFilters")}</button></div>`;$("clearHistoryFilters").addEventListener("click",()=>{historyView={query:"",sort:"recent",min:0};$("historySearch").value="";$("historySort").value="recent";$("historyMin").value="0";renderHistory();});return;}
    if(!state.finished.length){list.innerHTML=`<div class="empty-state">${t("emptyHistory")}</div>`;return;}
    list.innerHTML=shown.map(d=>{
      const s=stats(d.battles),img=deckImage(d),locked=!!state.active;
      const thumb=img?`<img class="history-thumb" src="${img}" alt="">`:`<span class="history-thumb history-placeholder" aria-hidden="true">${escapeHTML(d.name.slice(0,1).toUpperCase())}</span>`;
      return `<article class="history-item${locked?" locked":""}">${thumb}<div class="history-body"><div class="history-title"><button class="history-open" type="button" data-open="${d.id}"${locked?' aria-disabled="true"':""}><span class="history-name">${escapeHTML(d.name)}</span></button>${versionTag(d)}<button class="history-action" type="button" data-rename="${d.id}" aria-label="${t("renameDeck")}: ${escapeHTML(d.name)}" title="${t("renameDeck")}">${PENCIL_ICON}</button></div><span class="history-meta">${matchesLabel(s.total)} · <span class="rec-group"><span class="rec win">${s.win}${t("winInitial")}</span> / <span class="rec draw">${s.draw}${t("drawInitial")}</span> / <span class="rec loss">${s.loss}${t("lossInitial")}</span></span></span><span class="history-date">${dateText(d.finishedAt)}</span></div><strong class="history-rate">${s.winRate.toFixed(1)}%</strong><button class="delete-history" type="button" data-delete="${d.id}" aria-label="${t("delete")} ${escapeHTML(d.name)}" title="${t("delete")}">×</button></article>`;
    }).join("");
    list.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>{if(state.active){showToast(t("openBlocked"));return;}currentSummaryId=b.dataset.open;renderAll();window.scrollTo({top:0,behavior:"smooth"});}));
    list.querySelectorAll("[data-rename]").forEach(b=>b.addEventListener("click",()=>openRename(b.dataset.rename)));
    list.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>confirmAction(t("delete"),t("deleteAsk"),t("yesDelete"),"delete",b.dataset.delete)));
  }
  function renderImage(deck){
    const img=deckImage(deck),el=$("summaryImage"),label=t(img?"changeImage":"addImage");
    el.classList.toggle("hidden",!img);if(img)el.src=img;else el.removeAttribute("src");
    $("photoPlaceholder").classList.toggle("hidden",!!img);$("photoPlaceholder").textContent=deck.name.slice(0,1).toUpperCase();
    $("photoLabel").textContent=label;$("deckPhoto").setAttribute("aria-label",label);$("deckPhoto").title=label;
    $("removeImageButton").classList.toggle("hidden",!deck.image);$("imageError").textContent="";
  }
  function handleImage(e){
    const file=e.target.files[0];e.target.value="";if(!file)return;const deck=state.finished.find(d=>d.id===currentSummaryId);if(!deck)return;
    if(file.size>2*1024*1024){$("imageError").textContent=t("imageTooBig");return;}
    if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)){ $("imageError").textContent=t("imageType");return;}
    const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{try{const scale=Math.min(1,800/img.width),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,canvas.width,canvas.height);const data=canvas.toDataURL("image/jpeg",.8);const old=deck.image;deck.image=data;if(!saveState()){deck.image=old;return;}renderAll();showToast(state.language==="pt-BR"?"Imagem salva.":"Image saved.");}catch(err){$("imageError").textContent=t("imageError");}};img.onerror=()=>$("imageError").textContent=t("imageError");img.src=reader.result;};reader.onerror=()=>$("imageError").textContent=t("imageError");reader.readAsDataURL(file);
  }
  function removeImage(){const deck=state.finished.find(d=>d.id===currentSummaryId);if(!deck)return;deck.image=null;saveState();renderAll();}
  function deleteDeck(id){
    const index=state.finished.findIndex(d=>d.id===id);if(index<0)return;
    const [deck]=state.finished.splice(index,1);if(currentSummaryId===id)currentSummaryId=null;const saved=saveState();renderAll();
    if(saved)showToast(t("deckDeleted"),{label:t("undoAction"),duration:8000,onAction:()=>{if(state.finished.some(d=>d.id===deck.id))return;state.finished.splice(Math.min(index,state.finished.length),0,deck);const ok=saveState();renderAll();if(ok)showToast(t("deckRestored"));}});
  }
  function showToast(message,opts={}){
    const el=$("toast"),msg=document.createElement("span");msg.textContent=message;el.replaceChildren(msg);el.classList.toggle("has-action",!!opts.label);
    if(opts.label){const b=document.createElement("button");b.type="button";b.className="toast-action";b.textContent=opts.label;b.addEventListener("click",()=>{clearTimeout(toastTimer);el.classList.remove("show");if(opts.onAction)opts.onAction();});el.append(b);}
    el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),opts.duration||2400);
  }
  function loadImg(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error("image"));img.src=src;});}
  function roundPath(ctx,x,y,w,h,r){const rr=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath();}
  function fillRound(ctx,x,y,w,h,r){roundPath(ctx,x,y,w,h,r);ctx.fill();}
  function wrapLines(ctx,text,maxWidth){
    const words=String(text).split(/\s+/).filter(Boolean);const lines=[];let line="";
    const pushWord=word=>{
      if(ctx.measureText(word).width<=maxWidth){const next=line?line+" "+word:word;if(ctx.measureText(next).width<=maxWidth)line=next;else{if(line)lines.push(line);line=word;}return;}
      if(line){lines.push(line);line="";}
      let buf="";for(const ch of word){if(ctx.measureText(buf+ch).width>maxWidth&&buf){lines.push(buf);buf=ch;}else buf+=ch;}line=buf;
    };
    words.forEach(pushWord);if(line)lines.push(line);return lines.length?lines:[""];
  }
  function drawLines(ctx,lines,x,y,lineHeight){lines.forEach((line,i)=>ctx.fillText(line,x,y+i*lineHeight));return lines.length*lineHeight;}
  function exportFont(weight,size){return `${weight} ${size}px Inter, "Segoe UI", sans-serif`;}
  function drawSegments(ctx,segs,x,y,size,align){
    const widths=segs.map(s=>{ctx.font=exportFont(s[2]||500,size);return ctx.measureText(s[0]).width;});
    const total=widths.reduce((a,b)=>a+b,0),prev=ctx.textAlign;let cx=align==="center"?x-total/2:x;ctx.textAlign="left";
    segs.forEach((s,i)=>{if(s[0]){ctx.font=exportFont(s[2]||500,size);ctx.fillStyle=s[1];ctx.fillText(s[0],cx,y);}cx+=widths[i];});ctx.textAlign=prev;
  }
  function exportTheme(){const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();return {bg:v("--bg"),surface:v("--surface"),surface2:v("--surface-2"),accent2:v("--accent-2"),text:v("--text"),muted:v("--muted"),border:v("--border"),accent:v("--accent"),win:v("--win"),draw:v("--draw"),loss:v("--loss")};}
  /* ---------- exportação em PNG (formatos para redes sociais) ---------- */
  const SHARE_FORMATS={portrait:{w:1080,h:1350,rows:5,chart:250},square:{w:1080,h:1080,rows:4,chart:200},story:{w:1080,h:1920,rows:5,chart:330},full:{w:1080,h:0,rows:999,chart:280}};
  let exportFormat="portrait",exportState=null;
  function hexA(hex,a){const m=/^#?([0-9a-f]{6})$/i.exec(String(hex).trim());if(!m)return hex;const n=parseInt(m[1],16);return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;}
  function ellipsize(ctx,text,maxW){text=String(text);if(ctx.measureText(text).width<=maxW)return text;let s=text;while(s.length>1&&ctx.measureText(s+"…").width>maxW)s=s.slice(0,-1);return s.trimEnd()+"…";}
  function textAt(ctx,str,x,y,size,weight,color,align){ctx.font=exportFont(weight,size);ctx.fillStyle=color;ctx.textAlign=align||"left";ctx.textBaseline="top";ctx.fillText(str,x,y);ctx.textAlign="left";}
  function segWidth(ctx,segs,size){return segs.reduce((n,s)=>{ctx.font=exportFont(s[2]||500,size);return n+ctx.measureText(s[0]).width;},0);}
  function shareLists(battles,rows){
    const m=matchupData(battles),all=m.best,used=new Set(),k=x=>normKey(x.name),lists=[];
    if(rows>=900)return {lists:all.length?[{key:"all",items:all.slice().sort((a,b)=>b.win/b.total-a.win/a.total||b.total-a.total),more:0}]:[],m};
    const make=(key,pool)=>{const free=pool.filter(x=>!used.has(k(x))),shown=free.slice(0,rows);shown.forEach(x=>used.add(k(x)));lists.push({key,items:shown,more:free.length-shown.length});};
    make("best",all.filter(x=>x.total>=2).slice().sort((a,b)=>b.win/b.total-a.win/a.total||b.total-a.total));
    make("worst",all.filter(x=>x.total>=2).slice().sort((a,b)=>(b.loss+1)/(b.total+2)-(a.loss+1)/(a.total+2)||b.total-a.total));
    make("reliable",m.reliable);
    const order=["best","reliable","worst"];
    return {lists:lists.filter(l=>l.items.length).sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key)),m};
  }
  function drawBalance(ctx,x,y,w,h,battles,theme){
    const bal=[0];battles.forEach(b=>bal.push(bal[bal.length-1]+(b.result==="win"?1:b.result==="loss"?-1:0)));
    const N=bal.length-1,mx=Math.max(...bal),mn=Math.min(...bal);let top=mx,low=mn;if(top-low<2)top=low+2;
    const padT=26,padB=22,padX=8,cw=w-padX*2,chh=h-padT-padB,X=i=>x+padX+(N?i/N*cw:cw/2),Y=v=>y+padT+(top-v)/(top-low)*chh;
    ctx.save();ctx.strokeStyle=hexA(theme.muted,.55);ctx.lineWidth=1.5;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(x+padX,Y(0));ctx.lineTo(x+w-padX,Y(0));ctx.stroke();ctx.restore();
    ctx.lineWidth=4;ctx.lineJoin="round";ctx.lineCap="round";
    for(let i=1;i<=N;i++){const d=bal[i]-bal[i-1];ctx.strokeStyle=d>0?theme.win:d<0?theme.loss:theme.draw;ctx.beginPath();ctx.moveTo(X(i-1),Y(bal[i-1]));ctx.lineTo(X(i),Y(bal[i]));ctx.stroke();}
    if(N<=40)for(let i=1;i<=N;i++){const d=bal[i]-bal[i-1];ctx.fillStyle=d>0?theme.win:d<0?theme.loss:theme.draw;ctx.beginPath();ctx.arc(X(i),Y(bal[i]),3.5,0,Math.PI*2);ctx.fill();}
    const signed=n=>n>0?`+${n}`:n<0?`−${Math.abs(n)}`:"0",mark=(i,v,above,color)=>{
      ctx.fillStyle=theme.surface;ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(X(i),Y(v),6,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.font=exportFont(800,13);const lw=ctx.measureText(signed(v)).width;
      if(above){const lx=Math.min(Math.max(X(i),x+padX+lw/2),x+w-padX-lw/2);textAt(ctx,signed(v),lx,Y(v)-24,13,800,color,"center");}
      else{const lx=Math.min(Math.max(X(i),x+padX+lw/2),x+w-padX-lw/2);textAt(ctx,signed(v),lx,Y(v)+9,13,800,color,"center");}};
    if(mx>0)mark(bal.indexOf(mx),mx,true,theme.win);if(mn<0)mark(bal.indexOf(mn),mn,false,theme.loss);
  }
  function drawDonut(ctx,cx,cy,r,s,theme){
    const parts=[[s.win,theme.win],[s.draw,theme.draw],[s.loss,theme.loss]];let a=-Math.PI/2;ctx.lineWidth=r*0.36;ctx.lineCap="butt";
    parts.forEach(([n,color])=>{if(!n)return;const ang=n/s.total*Math.PI*2;ctx.strokeStyle=color;ctx.beginPath();ctx.arc(cx,cy,r*0.82,a,a+ang);ctx.stroke();a+=ang;});
  }
  function layoutShare(ctx,deck,imgs,theme,F,cfg,draw,H){
    const W=F.w,pad=cfg.pad,inner=W-pad*2,gap=cfg.gap,s=stats(deck.battles),level=s.total?ratingLevel(s.winRate):0;
    const lvlColor=level>=4?theme.win:level===3?theme.draw:theme.loss,L=shareLists(deck.battles,cfg.rows),m=L.m;
    const rateColor=r=>r>=55?theme.win:r>=45?theme.draw:theme.loss,rate=x=>x.total?x.win/x.total*100:0;
    const recSegs=g=>[[`${g.win}${t("winInitial")}`,theme.win,700],[" / ",theme.muted],[`${g.draw}${t("drawInitial")}`,theme.draw,700],[" / ",theme.muted],[`${g.loss}${t("lossInitial")}`,theme.loss,700]];
    const card=(x,yy,w,h,r,fill)=>{ctx.fillStyle=fill||theme.surface;fillRound(ctx,x,yy,w,h,r||16);};
    ctx.textBaseline="top";ctx.textAlign="left";let y=cfg.top,blocks=0;const next=h=>{y+=h+gap;blocks++;};
    // cabeçalho
    {const hh=cfg.headerH,logoH=58,logoW=logoH*540/140;
      if(draw){if(imgs.logo)ctx.drawImage(imgs.logo,pad-12,y+(hh-logoH)/2,logoW,logoH);else textAt(ctx,"DECKTRACKER",pad,y+hh/2-12,24,800,theme.accent);
        ctx.font=exportFont(700,17);const pw=ctx.measureText(SITE_HOST).width+36,ph=40,px=W-pad-pw,py=y+(hh-ph)/2;
        ctx.strokeStyle=hexA(theme.accent,.75);ctx.lineWidth=2;roundPath(ctx,px,py,pw,ph,20);ctx.stroke();textAt(ctx,SITE_HOST,px+18,py+11,17,700,theme.accent);}
      next(hh);}
    // título
    {const hasImg=!!imgs.deck,imgSize=cfg.compact?92:108,rw=250,fam=familyDecks(deck).length>1,nameSize=cfg.compact?38:42,lineH=Math.round(nameSize*1.19),vtxt="v"+deck.version;
      ctx.font=exportFont(800,16);const pillW=fam?ctx.measureText(vtxt).width+24:0;
      const tx=pad+28+(hasImg?imgSize+24:0),nameW=W-pad-28-rw-16-tx-(fam?pillW+14:0);
      ctx.font=exportFont(800,nameSize);let lines=wrapLines(ctx,deck.name,nameW);if(lines.length>2)lines=[lines[0],ellipsize(ctx,lines.slice(1).join(" "),nameW)];
      const nameH=lines.length*lineH,textH=nameH+8+22+4+18,rightH=cfg.compact?104:124,hp=cfg.compact?18:24,h=Math.max(textH,rightH,hasImg?imgSize:0)+hp*2;
      if(draw){card(pad,y,inner,h,20);const cy=y+(h-textH)/2;
        if(hasImg){const ix=pad+28,iy=y+(h-imgSize)/2,im=imgs.deck,sc=Math.max(imgSize/im.width,imgSize/im.height);ctx.save();roundPath(ctx,ix,iy,imgSize,imgSize,18);ctx.clip();ctx.drawImage(im,ix+(imgSize-im.width*sc)/2,iy+(imgSize-im.height*sc)/2,im.width*sc,im.height*sc);ctx.restore();}
        lines.forEach((ln,i)=>textAt(ctx,ln,tx,cy+i*lineH,nameSize,800,theme.text));
        if(fam){ctx.font=exportFont(800,nameSize);const lw=ctx.measureText(lines[lines.length-1]).width,py=cy+(lines.length-1)*lineH+(lineH-30)/2+2;ctx.fillStyle=hexA(theme.accent2,.22);fillRound(ctx,tx+lw+14,py,pillW,30,15);textAt(ctx,vtxt,tx+lw+14+12,py+6,16,800,theme.accent2);}
        drawSegments(ctx,[[`${matchesLabel(s.total)} · `,theme.muted,500],...recSegs(s)],tx,cy+nameH+8,17,"left");
        textAt(ctx,dateText(deck.finishedAt),tx,cy+nameH+8+22+4,13,500,theme.muted);
        const rx=W-pad-28,ry=y+(h-rightH)/2,rs=cfg.compact?54:64;
        textAt(ctx,s.winRate.toFixed(1)+"%",rx,ry,rs,800,lvlColor,"right");
        textAt(ctx,t("winRate"),rx,ry+rs+8,14,600,theme.muted,"right");
        if(level){const chip=t("lvl"+level).toUpperCase();ctx.font=exportFont(800,13);const cw=ctx.measureText(chip).width+26,cy2=ry+rs+32;ctx.strokeStyle=lvlColor;ctx.lineWidth=2;roundPath(ctx,rx-cw,cy2,cw,28,14);ctx.stroke();textAt(ctx,chip,rx-cw/2,cy2+7,13,800,lvlColor,"center");}}
      next(h);}
    // destaques
    const reliable=m.reliable,hiBest=reliable[0]||null,hiWorst=m.worst.find(x=>!hiBest||normKey(x.name)!==normKey(hiBest.name))||null;
    if(cfg.hi&&s.total&&(hiBest||hiWorst)){const hh=64,chips=[hiBest&&{label:t("shareBest"),x:hiBest,c:theme.win},hiWorst&&{label:t("shareWorst"),x:hiWorst,c:theme.loss}].filter(Boolean),cw=(inner-gap*(chips.length-1))/chips.length;
      if(draw)chips.forEach((c,i)=>{const cx=pad+i*(cw+gap);ctx.fillStyle=hexA(c.c,.12);fillRound(ctx,cx,y,cw,hh,14);ctx.strokeStyle=hexA(c.c,.55);ctx.lineWidth=1.5;roundPath(ctx,cx,y,cw,hh,14);ctx.stroke();
        textAt(ctx,c.label.toUpperCase(),cx+18,y+10,11,800,c.c);textAt(ctx,matchesLabel(c.x.total),cx+cw-18,y+10,11,600,theme.muted,"right");
        const pct=rate(c.x).toFixed(0)+"%";ctx.font=exportFont(800,22);const pw=ctx.measureText(pct).width;ctx.font=exportFont(700,18);
        textAt(ctx,ellipsize(ctx,c.x.name,cw-36-pw-12),cx+18,y+31,18,700,theme.text);textAt(ctx,pct,cx+cw-18,y+28,22,800,c.c,"right");});
      next(hh);}
    // indicadores
    {const cols=cfg.kpiCols,rows=Math.ceil(6/cols),tg=12,tw=(inner-tg*(cols-1))/cols,th=cfg.kpiH,total=rows*th+(rows-1)*tg;
      const items=[[t("total"),String(s.total),theme.text],[t("winRate"),s.winRate.toFixed(1)+"%",theme.win],[t("drawRate"),s.drawRate.toFixed(1)+"%",theme.draw],[t("lossRate"),s.lossRate.toFixed(1)+"%",theme.loss],[t("streak"),String(s.maxStreak),theme.accent],[t("streakLoss"),String(s.maxLossStreak),theme.loss]];
      if(draw)items.forEach(([label,val,color],i)=>{const cx=pad+(i%cols)*(tw+tg),cy=y+Math.floor(i/cols)*(th+tg);card(cx,cy,tw,th,14);ctx.font=exportFont(600,12.5);
        wrapLines(ctx,label,tw-26).slice(0,2).forEach((ln,k)=>textAt(ctx,ln,cx+14,cy+12+k*16,12.5,600,theme.muted));textAt(ctx,val,cx+14,cy+th-12-30,30,800,color);});
      next(total);}
    // gráficos
    if(s.total>=1){const ch=cfg.chart,balText=(()=>{let b=0;deck.battles.forEach(x=>{b+=x.result==="win"?1:x.result==="loss"?-1:0;});return b;})(),signed=n=>n>0?`+${n}`:n<0?`−${Math.abs(n)}`:"0";
      const balanceCard=(x,yy,w,h)=>{card(x,yy,w,h);textAt(ctx,t("shareBalance"),x+20,yy+16,15,700,theme.text);ctx.font=exportFont(700,15);textAt(ctx,"· "+matchesLabel(deck.battles.length),x+20+ctx.measureText(t("shareBalance")).width+8,yy+17,13,500,theme.muted);textAt(ctx,`${t("shareFinal")}: ${signed(balText)}`,x+w-20,yy+17,13,700,balText>0?theme.win:balText<0?theme.loss:theme.muted,"right");drawBalance(ctx,x+14,yy+34,w-28,h-44,deck.battles,theme);};
      const distCard=(x,yy,w,h)=>{card(x,yy,w,h);textAt(ctx,t("shareDist"),x+20,yy+16,15,700,theme.text);
        const r=Math.min(66,(h-64)/2),cx=x+24+r,cy=yy+46+(h-46-14)/2;drawDonut(ctx,cx,cy,r,s,theme);
        textAt(ctx,String(s.total),cx,cy-17,26,800,theme.text,"center");textAt(ctx,matchesLabel(s.total).replace(/^\d+\s*/,""),cx,cy+11,11,600,theme.muted,"center");
        const lx=cx+r+30,rows=[[t("victory"),s.win,theme.win,s.winRate],[t("draw"),s.draw,theme.draw,s.drawRate],[t("defeat"),s.loss,theme.loss,s.lossRate]],ry0=cy-48;
        rows.forEach(([label,n,color,pct],i)=>{const ry=ry0+i*34;ctx.fillStyle=color;ctx.beginPath();ctx.arc(lx+6,ry+10,6,0,Math.PI*2);ctx.fill();textAt(ctx,label,lx+22,ry+2,14,600,theme.text);textAt(ctx,`${n} (${pct.toFixed(0)}%)`,x+w-20,ry+2,14,700,theme.text,"right");});};
      if(cfg.chartStack){if(draw)balanceCard(pad,y,inner,ch);next(ch);if(draw)distCard(pad,y,inner,190);next(190);}
      else{const lw=Math.round(inner*0.6),rw2=inner-lw-gap;if(draw){balanceCard(pad,y,lw,ch);distCard(pad+lw+gap,y,rw2,ch);}next(ch);}}
    // quem começou / mão inicial
    if(cfg.ins){const turn=turnStats(deck.battles),hand=handStats(deck.battles),groups=[];
      if(turn.first.total||turn.second.total)groups.push({title:t("turnTitle"),boxes:[[t("turnBoxFirst"),turn.first],[t("turnBoxSecond"),turn.second]]});
      if(hand.ok.total||hand.bad.total)groups.push({title:t("handTitle"),boxes:[[t("handBoxOk"),hand.ok],[t("handBoxBad"),hand.bad]]});
      if(groups.length){const n=groups.length,cw=(inner-gap*(n-1))/n,ih=122;
        if(draw)groups.forEach((g,i)=>{const cx=pad+i*(cw+gap);card(cx,y,cw,ih);textAt(ctx,g.title,cx+20,y+14,15,700,theme.text);const tw=(cw-40)/2;
          g.boxes.forEach(([label,gg],k)=>{const bx=cx+20+k*tw;ctx.font=exportFont(600,12);textAt(ctx,ellipsize(ctx,label,tw-12),bx,y+44,12,600,theme.muted);
            if(gg.total){textAt(ctx,gg.winRate.toFixed(1)+"%",bx,y+60,28,800,rateColor(gg.winRate));drawSegments(ctx,[[`${matchesLabel(gg.total)} · `,theme.muted,500],...recSegs(gg)],bx,y+96,12,"left");}
            else{textAt(ctx,"—",bx,y+60,28,800,theme.muted);textAt(ctx,t("turnNoGames"),bx,y+96,12,500,theme.muted);}});});
        next(ih);}}
    // matchups
    {const lists=L.lists;if(lists.length){const rowH=34;
      const drawRow=(left,right,ry,k,x)=>{const r=rate(x),pctTxt=r.toFixed(0)+"%";if(k)ctx.fillStyle=hexA(theme.border,.7),ctx.fillRect(left,ry-3,right-left,1);
        ctx.font=exportFont(800,15);const pw=Math.max(ctx.measureText(pctTxt).width,38),segs=recSegs(x),rw=segWidth(ctx,segs,12.5),rx=right-pw-12-rw;
        textAt(ctx,pctTxt,right,ry+6,15,800,rateColor(r),"right");drawSegments(ctx,segs,rx,ry+8,12.5,"left");
        ctx.font=exportFont(600,15);textAt(ctx,ellipsize(ctx,x.name,Math.max(40,rx-left-10)),left,ry+6,15,600,theme.text);};
      if(lists[0].key==="all"){const items=lists[0].items,half=Math.ceil(items.length/2),mh=18+22+8+half*rowH+14,colW=(inner-36-28)/2;
        if(draw){card(pad,y,inner,mh);textAt(ctx,t("allMatchups").toUpperCase(),pad+18,y+18,12.5,800,theme.muted);
          items.forEach((x,i)=>{const col=i<half?0:1,k=col?i-half:i,left=pad+18+col*(colW+28);drawRow(left,left+colW,y+18+22+8+k*rowH,k,x);});}
        next(mh);}
      else{const n=lists.length,cw=(inner-gap*(n-1))/n,maxItems=Math.max(...lists.map(l=>l.items.length)),anyMore=lists.some(l=>l.more>0),mh=18+22+8+maxItems*rowH+(anyMore?26:0)+14;
        if(draw)lists.forEach((list,i)=>{const cx=pad+i*(cw+gap);card(cx,y,cw,mh);ctx.font=exportFont(800,12.5);textAt(ctx,ellipsize(ctx,t(list.key).toUpperCase(),cw-36),cx+18,y+18,12.5,800,theme.muted);
          list.items.forEach((x,k)=>drawRow(cx+18,cx+cw-18,y+18+22+8+k*rowH,k,x));
          if(list.more>0)textAt(ctx,fmt("shareMore",{n:list.more}),cx+18,y+18+22+8+maxItems*rowH+4,12,600,theme.muted);});
        next(mh);}}}
    // chamada para o site
    {const ch=cfg.ctaH,k=cfg.story?1.25:1;let cy=y;if(draw&&H)cy=Math.max(y,H-cfg.bottom-ch);
      if(draw){ctx.fillStyle=hexA(theme.accent,.16);fillRound(ctx,pad,cy,inner,ch,22);ctx.strokeStyle=hexA(theme.accent,.65);ctx.lineWidth=2;roundPath(ctx,pad,cy,inner,ch,22);ctx.stroke();
        const bs=Math.round(22*k),bh=Math.round(58*k);ctx.font=exportFont(800,bs);const label=SITE_HOST+"  →",bw=ctx.measureText(label).width+48,bx=pad+inner-28-bw,by=cy+(ch-bh)/2;
        ctx.fillStyle=theme.accent;fillRound(ctx,bx,by,bw,bh,bh/2);textAt(ctx,label,bx+24,by+(bh-bs*1.2)/2,bs,800,"#132522");
        const tw=bx-(pad+28)-24,ts=Math.round(28*k),cs=Math.round(15*k);ctx.font=exportFont(800,ts);const tl=wrapLines(ctx,t("shareCtaTitle"),tw).slice(0,2);ctx.font=exportFont(500,cs);const cl=wrapLines(ctx,t("shareCtaCopy"),tw).slice(0,3);
        const th=tl.length*Math.round(ts*1.2)+8+cl.length*Math.round(cs*1.45),ty=cy+(ch-th)/2;
        tl.forEach((ln,i)=>textAt(ctx,ln,pad+28,ty+i*Math.round(ts*1.2),ts,800,theme.text));cl.forEach((ln,i)=>textAt(ctx,ln,pad+28,ty+tl.length*Math.round(ts*1.2)+8+i*Math.round(cs*1.45),cs,500,theme.muted));}
      y+=ch;}
    return {end:y,blocks};
  }
  function chooseShareCfg(ctx,deck,imgs,theme,F,key){
    const story=key==="story",base={pad:48,gap:16,top:36,bottom:36,headerH:story?100:84,kpiCols:story?3:6,kpiH:story?104:94,chartStack:story,ctaH:story?200:key==="square"?104:120,story,rows:F.rows,chart:F.chart,ins:true,hi:true,compact:false};
    if(!F.h){const r=layoutShare(ctx,deck,imgs,theme,F,base,false);return {cfg:base,height:Math.ceil(r.end+base.bottom)};}
    const mk=(o)=>({...base,...o,...(o.compact?{headerH:72,kpiH:story?104:88,gap:14}:{})});
    const R=F.rows,attempts=[{},{compact:true},{compact:true,rows:Math.min(R,4)},{compact:true,rows:3},{compact:true,rows:3,chart:Math.round(F.chart*.85)},{compact:true,rows:3,hi:false},{compact:true,rows:3,hi:false,chart:Math.round(F.chart*.85)},{compact:true,rows:3,hi:false,ins:false},{compact:true,rows:2,hi:false,ins:false,chart:Math.round(F.chart*.8)}].map(mk);
    let cfg=attempts[attempts.length-1];for(const a of attempts){const r=layoutShare(ctx,deck,imgs,theme,F,a,false);if(r.end+a.bottom<=F.h){cfg=a;break;}}
    let r=layoutShare(ctx,deck,imgs,theme,F,cfg,false),left=F.h-cfg.bottom-r.end;
    if(left>0&&r.blocks>1){const boost=Math.min(Math.floor(left/(r.blocks-1)),story?48:32);cfg={...cfg,gap:cfg.gap+boost};r=layoutShare(ctx,deck,imgs,theme,F,cfg,false);left=F.h-cfg.bottom-r.end;}
    if(left>0)cfg={...cfg,chart:cfg.chart+Math.min(left,story?280:190)};
    return {cfg,height:F.h};
  }
  function renderSharePng(deck,imgs,key,scale){
    const F=SHARE_FORMATS[key],theme=exportTheme(),scratch=document.createElement("canvas").getContext("2d"),{cfg,height}=chooseShareCfg(scratch,deck,imgs,theme,F,key);
    const canvas=document.createElement("canvas");canvas.width=F.w*scale;canvas.height=height*scale;const ctx=canvas.getContext("2d");ctx.scale(scale,scale);
    ctx.fillStyle=theme.bg;ctx.fillRect(0,0,F.w,height);const g=ctx.createRadialGradient(F.w*.85,0,0,F.w*.85,0,F.w*.95);g.addColorStop(0,hexA(theme.accent,.16));g.addColorStop(1,hexA(theme.accent,0));ctx.fillStyle=g;ctx.fillRect(0,0,F.w,height);
    layoutShare(ctx,deck,imgs,theme,F,cfg,true,F.h?height:0);return canvas.toDataURL("image/png");
  }
  function syncFormats(){document.querySelectorAll(".format-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.format===exportFormat)));}
  function updateExportPreview(){
    if(!exportState||!exportState.imgs)return;const deck=state.finished.find(d=>d.id===exportState.deckId);if(!deck)return;
    try{$("exportPreview").src=renderSharePng(deck,exportState.imgs,exportFormat,1);$("exportPreview").classList.remove("hidden");$("exportPreparing").classList.add("hidden");$("exportDownload").disabled=false;}catch(e){showToast(t("exportError"));}
  }
  async function openExport(){
    const deck=state.finished.find(d=>d.id===currentSummaryId);if(!deck)return;
    exportState={deckId:deck.id,imgs:null};const mine=exportState;$("exportPreview").classList.add("hidden");$("exportPreparing").classList.remove("hidden");$("exportDownload").disabled=true;syncFormats();$("exportDialog").showModal();
    try{await document.fonts.ready;let deckImg=null;if(deck.image){try{deckImg=await loadImg(deck.image);}catch(e){}}
      let logo=null;try{logo=await loadImg(logoSrc(document.documentElement.dataset.theme==="light"));}catch(e){}
      if(exportState!==mine)return;mine.imgs={deck:deckImg,logo};updateExportPreview();}
    catch(e){showToast(t("exportError"));}
  }
  function downloadExport(){
    if(!exportState||!exportState.imgs)return;const deck=state.finished.find(d=>d.id===exportState.deckId);if(!deck)return;
    try{const url=renderSharePng(deck,exportState.imgs,exportFormat,2),a=document.createElement("a");
      const slug=((familyDecks(deck).length>1?`${deck.name}-v${deck.version}`:deck.name).trim()||"deck").replace(/[<>:"/\\|?*\u0000-\u001F]/g,"").replace(/\s+/g,"-").slice(0,80);
      a.href=url;a.download=`${slug||"deck"}-${exportFormat}.png`;document.body.appendChild(a);a.click();a.remove();$("exportDialog").close();showToast(t("exportToast"));}
    catch(e){showToast(t("exportError"));}
  }
  init();
})();