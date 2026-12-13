(() => {
  "use strict";
  const STORAGE_KEY = "deckPerformanceTracker.v1";
  const SITE_URL = "https://weessm.github.io/deck-tracker/";
  const PENCIL_ICON = "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z\"/></svg>";
  // Logotipo embutido para a exportação em PNG (evita "canvas contaminado" ao abrir via file://). O texto muda de cor conforme o tema.
  const LOGO_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 540 140\" width=\"540\" height=\"140\"><defs><linearGradient id=\"mainGrad\" x1=\"0%\" y1=\"100%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#00F2FE\" /><stop offset=\"50%\" stop-color=\"#4FACFE\" /><stop offset=\"100%\" stop-color=\"#A18CD1\" /></linearGradient><linearGradient id=\"cardBg\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1E2235\" /><stop offset=\"100%\" stop-color=\"#121420\" /></linearGradient><linearGradient id=\"chartGrad\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#00F2FE\" /><stop offset=\"100%\" stop-color=\"#00E676\" /></linearGradient><filter id=\"dropShadow\" x=\"-15%\" y=\"-15%\" width=\"130%\" height=\"130%\"><feDropShadow dx=\"0\" dy=\"6\" stdDeviation=\"6\" flood-color=\"#000000\" flood-opacity=\"0.35\" /></filter></defs><g transform=\"translate(25, 15)\" filter=\"url(#dropShadow)\"><rect x=\"12\" y=\"18\" width=\"56\" height=\"80\" rx=\"8\" fill=\"url(#cardBg)\" stroke=\"#4FACFE\" stroke-width=\"2\" stroke-opacity=\"0.4\" transform=\"rotate(-18 40 58)\" /><rect x=\"42\" y=\"18\" width=\"56\" height=\"80\" rx=\"8\" fill=\"url(#cardBg)\" stroke=\"#A18CD1\" stroke-width=\"2\" stroke-opacity=\"0.4\" transform=\"rotate(18 70 58)\" /><rect x=\"27\" y=\"12\" width=\"56\" height=\"82\" rx=\"8\" fill=\"url(#cardBg)\" stroke=\"url(#mainGrad)\" stroke-width=\"3\" /><circle cx=\"71\" cy=\"24\" r=\"4\" fill=\"#00F2FE\" opacity=\"0.8\" /><line x1=\"36\" y1=\"24\" x2=\"58\" y2=\"24\" stroke=\"#4FACFE\" stroke-width=\"2.5\" stroke-linecap=\"round\" opacity=\"0.6\" /><rect x=\"37\" y=\"64\" width=\"6\" height=\"18\" rx=\"2\" fill=\"#4FACFE\" opacity=\"0.3\" /><rect x=\"47\" y=\"54\" width=\"6\" height=\"28\" rx=\"2\" fill=\"#4FACFE\" opacity=\"0.5\" /><rect x=\"57\" y=\"58\" width=\"6\" height=\"24\" rx=\"2\" fill=\"#4FACFE\" opacity=\"0.4\" /><rect x=\"67\" y=\"42\" width=\"6\" height=\"40\" rx=\"2\" fill=\"#00E676\" opacity=\"0.6\" /><polyline points=\"36,62 49,49 60,54 74,34\" fill=\"none\" stroke=\"url(#chartGrad)\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><circle cx=\"36\" cy=\"62\" r=\"2.5\" fill=\"#FFFFFF\" /><circle cx=\"49\" cy=\"49\" r=\"2.5\" fill=\"#FFFFFF\" /><circle cx=\"60\" cy=\"54\" r=\"2.5\" fill=\"#FFFFFF\" /><circle cx=\"74\" cy=\"34\" r=\"3.5\" fill=\"#00E676\" stroke=\"#121420\" stroke-width=\"1.5\" /></g><g transform=\"translate(155, 62)\"><text x=\"0\" y=\"0\" font-family=\"&#39;Segoe UI&#39;, Roboto, Helvetica, Arial, sans-serif\" font-weight=\"800\" font-size=\"38\" letter-spacing=\"1\" fill=\"#F8FAFC\">\n      DECK<tspan fill=\"url(#mainGrad)\">TRACKER</tspan></text><rect x=\"2\" y=\"36\" width=\"45\" height=\"3\" rx=\"1.5\" fill=\"url(#chartGrad)\" /></g></svg>";
  function logoSrc(light){const s=light?LOGO_SVG.replace("#F8FAFC","#1E2235").replace('flood-opacity="0.35"','flood-opacity="0.18"'):LOGO_SVG;return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);}
  const $ = (id) => document.getElementById(id);
  const translations = {
    "pt-BR": {
      eyebrow:"SEU LABORATÓRIO DE DECKS",welcomeTitle:"Cada partida conta.<br><span>Acompanhe sua evolução.</span>",welcomeCopy:"Registre resultados, descubra seus melhores matchups e transforme sessões de jogo em decisões melhores.",deckName:"Nome do Deck",startTest:"Iniciar Teste de Deck",localNote:"Seus dados ficam salvos somente neste navegador.",activeTest:"TESTE EM ANDAMENTO",finishTest:"Finalizar Teste do Deck",addBattle:"Adicionar Batalha",quickHint:"Registre um resultado em poucos segundos.",deckSummary:"RESUMO DO DECK",newDeck:"Testar Novo Deck",deckImage:"Imagem do Deck (opcional)",imageHelp:"Adicione uma imagem para identificar este deck no histórico.",addImage:"Adicionar imagem",changeImage:"Alterar imagem",removeImage:"Remover imagem",archive:"ARQUIVO",history:"Histórico",footerNote:"Dados armazenados localmente · Sem conta, sem backend",newMatch:"NOVA PARTIDA",recordBattle:"Registrar batalha",opponentDeck:"Deck oponente",result:"Resultado",victory:"Vitória",draw:"Empate",defeat:"Derrota",cancel:"Cancelar",confirmBattle:"Confirmar Batalha",total:"Partidas jogadas",winRate:"Taxa de vitórias",drawRate:"Taxa de empates",lossRate:"Taxa de derrotas",best:"MELHOR TAXA DE VITÓRIAS",reliable:"CONFIÁVEL (≥ 3 PARTIDAS)",worst:"PIORES MATCHUPS",bestTip:"Ranking pela taxa bruta de vitórias. Decks com poucas partidas (ex: 1 vitória em 1 jogo) podem aparecer no topo — interprete com cautela.",reliableTip:"Usa suavização bayesiana (vitórias + 1) / (partidas + 2) para reduzir o peso de amostras pequenas. Considera apenas decks com 3 ou mais partidas.",worstTip:"Ordena decks com 3 ou mais partidas pela maior taxa de derrota suavizada: (derrotas + 1) / (partidas + 2).",noReliable:"Ainda não há matchups com 3+ partidas para ranquear como confiável.",noData:"Nenhuma batalha registrada ainda. Adicione a primeira partida para ver suas estatísticas.",noWorst:"Ainda não há matchups com 3+ partidas para avaliar.",matches:"partidas",score:"Score",undo:"Desfazer última batalha",undoAsk:"Desfazer a última batalha",undoDone:"Última batalha desfeita.",finishTitle:"Finalizar teste?",finishAsk:"Tem certeza que deseja finalizar o teste deste deck? Você poderá reabri-lo depois pelo histórico.",yesFinish:"Sim, finalizar",undoYes:"Sim, desfazer",delete:"Excluir",deleteAsk:"Excluir este deck finalizado do histórico? Se foi por engano, use o botão Desfazer que aparece logo em seguida, por alguns segundos.",yesDelete:"Sim, excluir",finishToast:"Teste finalizado.",battleToast:"Batalha registrada.",emptyHistory:"Seus decks finalizados aparecerão aqui.",noOpponent:"Informe o nome do deck oponente.",noResult:"Selecione um resultado.",imageTooBig:"A imagem deve ter no máximo 2 MB.",imageType:"Formato não suportado. Use JPG, PNG, WEBP ou GIF.",imageQuota:"Não foi possível salvar a imagem (armazenamento cheio). Tente uma imagem menor ou exclua decks antigos.",imageError:"Não foi possível processar esta imagem.",started:"Iniciado em",finished:"Finalizado em",readOnly:"Resumo somente leitura",streak:"Sequência de vitórias",streakTip:"Maior número de vitórias consecutivas. Empates não influenciam.",exportStats:"Exportar estatísticas",exportToast:"Estatísticas exportadas.",exportError:"Não foi possível exportar a imagem.",distribution:"Distribuição de resultados",showOpponents:"Mostrar decks anteriores",winInitial:"V",drawInitial:"E",lossInitial:"D",match:"partida",renameDeck:"Renomear deck",save:"Salvar",noName:"Informe o nome do deck.",renameToast:"Nome atualizado.",reopenTest:"Reabrir teste",reopenToast:"Teste reaberto. Você já pode adicionar novas batalhas.",reopenBlocked:"Finalize o teste em andamento antes de reabrir outro deck.",evolution:"Evolução dos resultados",battleNo:"Partida",cumulative:"Acumulado",sumTitle:"Resumo do desempenho",sumEmpty:"Nenhuma batalha foi registrada neste teste, então ainda não há desempenho para resumir.",sumOverall:"Em {matches}, o deck registrou {rec}, com {rate}% de vitórias.",sumRating:"Avaliação geral: {level}.",lvl5:"excelente",lvl4:"boa",lvl3:"equilibrada",lvl2:"abaixo do esperado",lvl1:"fraca",sumSmall:"Como a amostra é pequena, interprete os números com cautela.",sumStreak:"A maior sequência de vitórias foi de {n}.",sumStreakGood:"A maior sequência de vitórias foi de {n}, o que indica boa consistência.",sumTrendUp:"A taxa de vitórias evoluiu ao longo do teste, de {a}% na primeira metade para {b}% na segunda.",sumTrendDown:"A taxa de vitórias caiu ao longo do teste, de {a}% na primeira metade para {b}% na segunda.",sumTrendFlat:"A taxa de vitórias ficou estável ao longo do teste ({a}% na primeira metade, {b}% na segunda).",sumMatchBest:"Melhor matchup (3+ partidas): {name}, com {rate}% de vitórias ({rec}).",sumMatchWorst:"Matchup mais difícil (3+ partidas): {name}, com {rate}% de vitórias ({rec}).",sumMatchOnly:"Único matchup com 3+ partidas: {name}, com {rate}% de vitórias ({rec}).",sumNoMatch:"Ainda não há matchups com 3+ partidas para uma análise confiável.",evolutionSub:"Saldo acumulado: vitórias − derrotas a cada partida.",legendUp:"Vitória (sobe)",legendFlat:"Empate (estável)",legendDown:"Derrota (desce)",balanceAxis:"Vitórias − Derrotas",balanceLabel:"Saldo",start:"Início",sumDecks:"Foram enfrentados {n} decks diferentes.",sumDecks1:"Foi enfrentado apenas {n} deck.",dataTitle:"Backup e armazenamento",yourData:"SEUS DADOS",dataIntro:"Seus dados ficam salvos apenas neste navegador. Exporte um backup para não perdê-los ao limpar o navegador ou trocar de aparelho.",storageUsed:"Espaço usado",storageImages:"Imagens de decks: {n} ({mb} MB). Remover imagens libera espaço.",storageNoImages:"Nenhuma imagem de deck salva.",storageNote:"Valor estimado; o limite real varia conforme o navegador.",lastBackup:"Último backup",neverBackedUp:"Você ainda não exportou nenhum backup.",exportBackup:"Exportar backup",importBackup:"Importar backup",backupExported:"Backup exportado.",importInvalid:"Arquivo inválido. Escolha um backup .json exportado pelo DeckTracker.",importEmpty:"O arquivo não contém decks para importar.",importTitle:"Importar backup",importSummary:"Backup com {decks} e {matches} no total{active}.",deckDone:"deck finalizado",decksDone:"decks finalizados",importActive:", além de 1 teste em andamento",importHelp:"Mesclar adiciona os decks do arquivo aos seus; decks que você já tem são ignorados. Substituir troca todos os dados deste navegador pelos do arquivo. Você poderá desfazer por alguns segundos.",importMerge:"Mesclar",importReplace:"Substituir tudo",importMerged:"Backup mesclado: {added} adicionado(s), {skipped} já existente(s).",importReplaced:"Dados substituídos pelo backup.",importNothing:"Nada novo para importar: esses decks já estão aqui.",importUndone:"Importação desfeita.",undoAction:"Desfazer",deckDeleted:"Deck excluído.",deckRestored:"Deck restaurado.",storageWarn1:"O armazenamento do navegador está em {pct}% da capacidade estimada. Exporte um backup e libere espaço removendo imagens ou decks antigos.",storageWarn2:"Armazenamento quase cheio ({pct}%). Novos dados podem não ser salvos. Exporte um backup agora.",storageFull:"Não foi possível salvar o último registro: armazenamento cheio. Exporte um backup e libere espaço.",openBackup:"Abrir backup",closeLabel:"Fechar",saveFailed:"Não foi possível salvar: o armazenamento do navegador está cheio. Exporte um backup e libere espaço (remova imagens ou decks antigos).",battleLog:"Batalhas registradas",editBattle:"Editar batalha",editMatch:"EDITAR PARTIDA",saveChanges:"Salvar alterações",battleUpdated:"Batalha atualizada.",deleteBattleTitle:"Excluir batalha",deleteBattleAsk:"Excluir a batalha {info}? Se foi por engano, use o botão Desfazer que aparece logo em seguida, por alguns segundos.",battleDeleted:"Batalha excluída.",battleRestored:"Batalha restaurada.",whoStarted:"Quem começou?",optional:"(opcional)",turnFirst:"Eu comecei",turnSecond:"Oponente começou",turnTitle:"Quem começou",turnSub:"Taxa de vitórias quando você começa e quando o oponente começa.",turnBoxFirst:"Quando eu começo",turnBoxSecond:"Quando o oponente começa",turnNoGames:"Sem partidas",turnNoData:"Marque quem começou ao registrar uma batalha para comparar o desempenho nos dois casos.",turnUnknown:"{matches} sem essa informação.",turnBadgeFirst:"Comecei",turnBadgeSecond:"Oponente começou",turnWhoFirst:"Começando",turnWhoSecond:"Jogando depois",sumTurn:"{who}: {rate}% de vitórias em {matches} ({rec}).",sumTurnBetterFirst:"O deck rende melhor quando você começa.",sumTurnBetterSecond:"O deck rende melhor quando o oponente começa.",sumTurnEven:"A diferença entre começar e jogar depois é pequena.",sumTurnSmall:"Há poucas partidas em um dos lados, então interprete com cautela.",oppTitle:"Decks oponentes",manageOpp:"Gerenciar decks oponentes",oppDataHint:"Corrija nomes digitados errado ou junte decks repetidos.",oppIntro:"Corrija nomes digitados errado ou junte decks repetidos. Se o novo nome já existir, as partidas são somadas. A busca e o agrupamento ignoram maiúsculas, espaços extras e acentos.",oppRename:"Renomear",oppRemove:"Remover da lista",oppNewName:"Novo nome para {name}",oppMergeTitle:"Juntar decks",oppMergeAsk:"Já existe um deck chamado «{to}». Juntar «{from}» com ele? As partidas serão somadas e você poderá desfazer logo em seguida.",oppMergeYes:"Juntar",oppRenamed:"Deck renomeado.",oppMerged:"Decks juntados.",oppRemoved:"Removido da lista.",oppNone:"Nenhum deck oponente registrado ainda.",oppUndone:"Alteração desfeita.",newVersion:"Nova versão",versionBlocked:"Finalize o teste em andamento antes de iniciar uma nova versão.",versionStarted:"Versão {v} iniciada. A lista de cartas foi copiada; altere se mudou algo.",versionsTitle:"Versões do deck",versionsSub:"Compare a lista 1 com a lista 2 do mesmo deck para saber se a mudança funcionou.",inProgress:"Em andamento",openVersion:"Abrir",resumeVersion:"Retomar",compareTitle:"Comparar versões",cmpDiff:"De {a} para {b}, a taxa de vitórias mudou {d} pontos percentuais.",cmpNoMatches:"Uma das versões ainda não tem partidas para comparar.",cmpSmall:"A versão {v} tem menos de 10 partidas: interprete com cautela.",cmpCardsTitle:"Mudanças nas cartas",cmpNoCardsBoth:"Nenhuma das duas versões tem lista de cartas registrada.",cmpNoCardsOne:"A versão {v} não tem lista de cartas registrada, então não dá para comparar as cartas.",cmpSameCards:"As listas de cartas são idênticas.",cmpAdded:"Adicionadas",cmpRemoved:"Removidas",cmpChanged:"Quantidade alterada",cardsWord:"cartas",noCardsShort:"sem lista",startHintExisting:"Já existe um deck com este nome ({versions}). Ao iniciar, será criada a versão {v}, copiando a lista de cartas da {from}.",startHintResume:"Ou retome:",renameNote:"O nome será alterado em todas as versões deste deck.",cardsTitle:"Lista de cartas",cardsEmpty:"Nenhuma carta registrada. Adicione a lista para comparar o que mudou entre versões.",cardsEdit:"Editar lista",cardsAdd:"Adicionar lista",cardsDialogTitle:"Cartas usadas neste teste",cardsEyebrow:"LISTA DE CARTAS",cardsHelp:"Uma carta por linha, com a quantidade antes do nome. Exemplo: 4 Lucario ex. Você pode colar uma lista pronta.",cardsPreview:"{distinct} · {total} no total",cardsDistinct1:"1 carta distinta",cardsDistinctN:"{n} cartas distintas",cardsSave:"Salvar lista",cardsSkip:"Pular por enquanto",cardsSaved:"Lista de cartas salva.",cardsTooMany:"Máximo de 150 cartas distintas.",streakLoss:"Sequência de derrotas",streakLossTip:"Maior número de derrotas consecutivas do deck. Cada derrota soma 1 à sequência atual e uma vitória zera. Empates não somam nem quebram a sequência.",sumLossStreak:"A maior sequência de derrotas foi de {n}.",badHandLabel:"Mão inicial ruim (brick)",handLegend:"Mão inicial",badHandTag:"Mão ruim",handTitle:"Mão inicial",handSub:"Taxa de vitórias com mão inicial normal e com mão ruim (brick).",handBoxOk:"Mão normal",handBoxBad:"Mão ruim",handFreq:"Mão ruim em {pct}% das partidas com essa informação ({n} de {m}).",handNoData:"Marque «Mão inicial ruim» ao registrar uma batalha para ver o impacto da mão inicial.",handWhoOk:"Com mão normal",handWhoBad:"Com mão ruim",sumHandFreq:"A mão inicial foi ruim em {pct}% das partidas ({n} de {m}).",sumHandDrop:"Uma mão ruim reduz a taxa de vitórias em cerca de {d} pontos.",quickHint2:"Escolha o oponente e toque no resultado para registrar.",optionalLabel:"Opcional:",recentOpp:"Recentes:",openBlocked:"Finalize o teste em andamento antes de abrir outro deck ou versão.",deleteVersionAsk:"Excluir a versão {v} de «{name}»? Se foi por engano, use o botão Desfazer que aparece logo em seguida, por alguns segundos.",discardTitle:"Descartar teste em andamento",discardAsk:"Descartar a versão {v} de «{name}», que está em andamento? As {n} batalhas registradas nela serão perdidas, mas você poderá desfazer logo em seguida.",yesDiscard:"Sim, descartar",testDiscarded:"Teste descartado.",testRestored:"Teste restaurado.",searchDecks:"Buscar por nome ou versão",searchLabel:"Buscar no histórico",sortLabel:"Ordenar histórico",minLabel:"Mínimo de partidas",sortRecent:"Mais recentes",sortOldest:"Mais antigos",sortRate:"Maior taxa de vitórias",sortRateAsc:"Menor taxa de vitórias",sortMatches:"Mais partidas",sortName:"Nome (A–Z)",minAll:"Todas as partidas",min10:"10+ partidas",min20:"20+ partidas",min30:"30+ partidas",noResults:"Nenhum deck encontrado com esses filtros.",clearFilters:"Limpar filtros",dangerTitle:"Zona de perigo",clearHint:"Apaga todos os decks, batalhas, cartas, imagens e a lista de oponentes deste navegador.",clearData:"Limpar todos os dados",clearTitle:"Limpar todos os dados?",clearAsk:"Isso apagará TODAS as informações deste navegador: decks, versões, batalhas, listas de cartas, imagens e a lista de oponentes. Esta ação não pode ser desfeita, e a única forma de recuperar os dados é importando um backup exportado antes. Deseja continuar?",clearYes:"Sim, apagar tudo",dataCleared:"Todos os dados foram apagados.",language:"Idioma",theme:"Alternar tema"
    },
    "en-US": {
      eyebrow:"YOUR DECK LAB",welcomeTitle:"Every match counts.<br><span>Track your progress.</span>",welcomeCopy:"Record results, discover your strongest matchups, and turn play sessions into better decisions.",deckName:"Deck Name",startTest:"Start Deck Test",localNote:"Your data is saved only in this browser.",activeTest:"TEST IN PROGRESS",finishTest:"Finish Deck Test",addBattle:"Add Battle",quickHint:"Record a result in just a few seconds.",deckSummary:"DECK SUMMARY",newDeck:"Test a New Deck",deckImage:"Deck Image (optional)",imageHelp:"Add an image to identify this deck in your history.",addImage:"Add image",changeImage:"Change image",removeImage:"Remove image",archive:"ARCHIVE",history:"History",footerNote:"Stored locally · No account, no backend",newMatch:"NEW MATCH",recordBattle:"Record battle",opponentDeck:"Opponent deck",result:"Result",victory:"Win",draw:"Draw",defeat:"Loss",cancel:"Cancel",confirmBattle:"Confirm Battle",total:"Matches played",winRate:"Win rate",drawRate:"Draw rate",lossRate:"Loss rate",best:"BEST WIN RATE",reliable:"RELIABLE (3+ MATCHES)",worst:"WORST MATCHUPS",bestTip:"Ranked by raw win rate. Decks with very few matches (e.g. 1 win in 1 game) may appear at the top — interpret with caution.",reliableTip:"Uses Bayesian smoothing (wins + 1) / (matches + 2) to reduce the weight of small samples. Includes only decks with 3 or more matches.",worstTip:"Ranks decks with 3 or more matches by highest smoothed loss rate: (losses + 1) / (matches + 2).",noReliable:"There are no matchups with 3+ matches to rank as reliable yet.",noData:"No battles recorded yet. Add your first match to see your stats.",noWorst:"There are no matchups with 3+ matches to evaluate yet.",matches:"matches",score:"Score",undo:"Undo last battle",undoAsk:"Undo the last battle",undoDone:"Last battle undone.",finishTitle:"Finish this test?",finishAsk:"Are you sure you want to finish this deck test? You can reopen it later from the history.",yesFinish:"Yes, finish",undoYes:"Yes, undo",delete:"Delete",deleteAsk:"Delete this finished deck from history? If it was a mistake, use the Undo button that appears right after, for a few seconds.",yesDelete:"Yes, delete",finishToast:"Test finished.",battleToast:"Battle recorded.",emptyHistory:"Your finished decks will appear here.",noOpponent:"Enter the opponent deck name.",noResult:"Select a result.",imageTooBig:"Image must be 2 MB or smaller.",imageType:"Unsupported format. Use JPG, PNG, WEBP, or GIF.",imageQuota:"Could not save image (storage is full). Try a smaller image or delete older decks.",imageError:"Could not process this image.",started:"Started",finished:"Finished",readOnly:"Read-only summary",streak:"Win streak",streakTip:"Most consecutive wins. Draws do not affect the streak.",exportStats:"Export stats",exportToast:"Stats exported.",exportError:"Could not export the image.",distribution:"Result distribution",showOpponents:"Show previous decks",winInitial:"W",drawInitial:"D",lossInitial:"L",match:"match",renameDeck:"Rename deck",save:"Save",noName:"Enter the deck name.",renameToast:"Name updated.",reopenTest:"Reopen test",reopenToast:"Test reopened. You can add new battles now.",reopenBlocked:"Finish the test in progress before reopening another deck.",evolution:"Results over time",battleNo:"Match",cumulative:"Cumulative",sumTitle:"Performance summary",sumEmpty:"No battles were recorded in this test, so there is no performance to summarize yet.",sumOverall:"Across {matches}, the deck recorded {rec}, with a {rate}% win rate.",sumRating:"Overall rating: {level}.",lvl5:"excellent",lvl4:"good",lvl3:"balanced",lvl2:"below expectations",lvl1:"weak",sumSmall:"Since the sample is small, interpret these numbers with caution.",sumStreak:"The longest win streak was {n}.",sumStreakGood:"The longest win streak was {n}, which points to good consistency.",sumTrendUp:"The win rate improved over the test, from {a}% in the first half to {b}% in the second.",sumTrendDown:"The win rate dropped over the test, from {a}% in the first half to {b}% in the second.",sumTrendFlat:"The win rate stayed steady throughout the test ({a}% in the first half, {b}% in the second).",sumMatchBest:"Best matchup (3+ matches): {name}, with a {rate}% win rate ({rec}).",sumMatchWorst:"Toughest matchup (3+ matches): {name}, with a {rate}% win rate ({rec}).",sumMatchOnly:"Only matchup with 3+ matches: {name}, with a {rate}% win rate ({rec}).",sumNoMatch:"There are no matchups with 3+ matches yet for a reliable analysis.",evolutionSub:"Running balance: wins − losses after each match.",legendUp:"Win (up)",legendFlat:"Draw (flat)",legendDown:"Loss (down)",balanceAxis:"Wins − Losses",balanceLabel:"Balance",start:"Start",sumDecks:"{n} different decks were faced.",sumDecks1:"Only {n} deck was faced.",dataTitle:"Backup & storage",yourData:"YOUR DATA",dataIntro:"Your data is saved only in this browser. Export a backup so you do not lose it when clearing the browser or switching devices.",storageUsed:"Space used",storageImages:"Deck images: {n} ({mb} MB). Removing images frees up space.",storageNoImages:"No deck images saved.",storageNote:"Estimated value; the real limit varies by browser.",lastBackup:"Last backup",neverBackedUp:"You have not exported a backup yet.",exportBackup:"Export backup",importBackup:"Import backup",backupExported:"Backup exported.",importInvalid:"Invalid file. Choose a .json backup exported by DeckTracker.",importEmpty:"The file has no decks to import.",importTitle:"Import backup",importSummary:"Backup with {decks} and {matches} in total{active}.",deckDone:"finished deck",decksDone:"finished decks",importActive:", plus 1 test in progress",importHelp:"Merge adds the decks in the file to yours; decks you already have are skipped. Replace swaps all data in this browser for the file's data. You can undo for a few seconds.",importMerge:"Merge",importReplace:"Replace all",importMerged:"Backup merged: {added} added, {skipped} already present.",importReplaced:"Data replaced by the backup.",importNothing:"Nothing new to import: these decks are already here.",importUndone:"Import undone.",undoAction:"Undo",deckDeleted:"Deck deleted.",deckRestored:"Deck restored.",storageWarn1:"Browser storage is at {pct}% of the estimated capacity. Export a backup and free up space by removing images or old decks.",storageWarn2:"Storage almost full ({pct}%). New data may not be saved. Export a backup now.",storageFull:"Could not save the last entry: storage is full. Export a backup and free up space.",openBackup:"Open backup",closeLabel:"Close",saveFailed:"Could not save: browser storage is full. Export a backup and free up space (remove images or old decks).",battleLog:"Recorded battles",editBattle:"Edit battle",editMatch:"EDIT MATCH",saveChanges:"Save changes",battleUpdated:"Battle updated.",deleteBattleTitle:"Delete battle",deleteBattleAsk:"Delete battle {info}? If it was a mistake, use the Undo button that appears right after, for a few seconds.",battleDeleted:"Battle deleted.",battleRestored:"Battle restored.",whoStarted:"Who went first?",optional:"(optional)",turnFirst:"I went first",turnSecond:"Opponent went first",turnTitle:"Who went first",turnSub:"Win rate when you go first and when the opponent goes first.",turnBoxFirst:"When I go first",turnBoxSecond:"When the opponent goes first",turnNoGames:"No matches",turnNoData:"Mark who went first when recording a battle to compare performance in both cases.",turnUnknown:"{matches} without this info.",turnBadgeFirst:"Went first",turnBadgeSecond:"Opp. went first",turnWhoFirst:"Going first",turnWhoSecond:"Going second",sumTurn:"{who}: {rate}% win rate in {matches} ({rec}).",sumTurnBetterFirst:"The deck performs better when you go first.",sumTurnBetterSecond:"The deck performs better when the opponent goes first.",sumTurnEven:"The difference between going first and second is small.",sumTurnSmall:"There are few matches on one side, so interpret with caution.",oppTitle:"Opponent decks",manageOpp:"Manage opponent decks",oppDataHint:"Fix misspelled names or merge duplicate decks.",oppIntro:"Fix misspelled names or merge duplicate decks. If the new name already exists, the matches are combined. Search and grouping ignore capitalization, extra spaces and accents.",oppRename:"Rename",oppRemove:"Remove from list",oppNewName:"New name for {name}",oppMergeTitle:"Merge decks",oppMergeAsk:"A deck named «{to}» already exists. Merge «{from}» into it? The matches will be combined and you can undo right after.",oppMergeYes:"Merge",oppRenamed:"Deck renamed.",oppMerged:"Decks merged.",oppRemoved:"Removed from list.",oppNone:"No opponent decks recorded yet.",oppUndone:"Change undone.",newVersion:"New version",versionBlocked:"Finish the test in progress before starting a new version.",versionStarted:"Version {v} started. The card list was copied; edit it if anything changed.",versionsTitle:"Deck versions",versionsSub:"Compare list 1 with list 2 of the same deck to see whether the change worked.",inProgress:"In progress",openVersion:"Open",resumeVersion:"Resume",compareTitle:"Compare versions",cmpDiff:"From {a} to {b}, the win rate changed by {d} percentage points.",cmpNoMatches:"One of the versions has no matches to compare yet.",cmpSmall:"Version {v} has fewer than 10 matches: interpret with caution.",cmpCardsTitle:"Card changes",cmpNoCardsBoth:"Neither version has a card list recorded.",cmpNoCardsOne:"Version {v} has no card list recorded, so the cards cannot be compared.",cmpSameCards:"The card lists are identical.",cmpAdded:"Added",cmpRemoved:"Removed",cmpChanged:"Quantity changed",cardsWord:"cards",noCardsShort:"no list",startHintExisting:"A deck with this name already exists ({versions}). Starting will create version {v}, copying the card list from {from}.",startHintResume:"Or resume:",renameNote:"The name will be changed in all versions of this deck.",cardsTitle:"Card list",cardsEmpty:"No cards recorded. Add the list to compare what changed between versions.",cardsEdit:"Edit list",cardsAdd:"Add list",cardsDialogTitle:"Cards used in this test",cardsEyebrow:"CARD LIST",cardsHelp:"One card per line, with the quantity before the name. Example: 4 Lucario ex. You can paste a ready-made list.",cardsPreview:"{distinct} · {total} in total",cardsDistinct1:"1 distinct card",cardsDistinctN:"{n} distinct cards",cardsSave:"Save list",cardsSkip:"Skip for now",cardsSaved:"Card list saved.",cardsTooMany:"Maximum of 150 distinct cards.",streakLoss:"Loss streak",streakLossTip:"Most consecutive losses with this deck. Each loss adds 1 to the current streak and a win resets it. Draws neither add to nor break the streak.",sumLossStreak:"The longest loss streak was {n}.",badHandLabel:"Bad opening hand (brick)",handLegend:"Opening hand",badHandTag:"Bad hand",handTitle:"Opening hand",handSub:"Win rate with a normal opening hand and with a bad hand (brick).",handBoxOk:"Normal hand",handBoxBad:"Bad hand",handFreq:"Bad hand in {pct}% of the matches with this info ({n} of {m}).",handNoData:"Mark «Bad opening hand» when recording a battle to see the impact of the opening hand.",handWhoOk:"With a normal hand",handWhoBad:"With a bad hand",sumHandFreq:"The opening hand was bad in {pct}% of the matches ({n} of {m}).",sumHandDrop:"A bad hand lowers the win rate by about {d} points.",quickHint2:"Pick the opponent and tap the result to record it.",optionalLabel:"Optional:",recentOpp:"Recent:",openBlocked:"Finish the test in progress before opening another deck or version.",deleteVersionAsk:"Delete version {v} of «{name}»? If it was a mistake, use the Undo button that appears right after, for a few seconds.",discardTitle:"Discard test in progress",discardAsk:"Discard version {v} of «{name}», which is in progress? The {n} battles recorded in it will be lost, but you can undo right after.",yesDiscard:"Yes, discard",testDiscarded:"Test discarded.",testRestored:"Test restored.",searchDecks:"Search by name or version",searchLabel:"Search history",sortLabel:"Sort history",minLabel:"Minimum matches",sortRecent:"Most recent",sortOldest:"Oldest",sortRate:"Highest win rate",sortRateAsc:"Lowest win rate",sortMatches:"Most matches",sortName:"Name (A–Z)",minAll:"All matches",min10:"10+ matches",min20:"20+ matches",min30:"30+ matches",noResults:"No decks found with these filters.",clearFilters:"Clear filters",dangerTitle:"Danger zone",clearHint:"Erases all decks, battles, cards, images and the opponent list in this browser.",clearData:"Clear all data",clearTitle:"Clear all data?",clearAsk:"This will erase ALL information in this browser: decks, versions, battles, card lists, images and the opponent list. This cannot be undone, and the only way to recover the data is to import a backup exported earlier. Do you want to continue?",clearYes:"Yes, erase everything",dataCleared:"All data has been erased.",language:"Language",theme:"Toggle theme"
    }
  };
  const freshState = () => ({active:null,finished:[],opponents:[],language:null,theme:null,lastBackupAt:null});
  const STORAGE_LIMIT = 5000000; // estimativa (~5 MB); o limite real varia por navegador
  const BACKUP_VERSION = 1;
  let state = loadState(), selectedResult = null, currentSummaryId = null, charts = {}, toastTimer, storageFailed = false, dismissedStorageLevel = 0, pendingImport = null, editingBattle = null, selectedTurn = null, pendingBattleDelete = null, pendingMerge = null, editingOpponent = null, lastOppUndo = null, battlesOpen = {}, selectedHand = false, cardsOpen = {}, editingCards = null, versionCmp = {}, modalCombo = null, quickCombo = null, quickTurn = null, quickHand = false, quickRecents = [], quickDeckId = null, versionsOpen = {}, historyView = {query:"",sort:"recent",min:0};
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
    $("deckName").addEventListener("input",renderStartHint);
    $("finishButton").addEventListener("click",confirmFinish);
    $("newDeckButton").addEventListener("click",()=>{currentSummaryId=null;renderAll();window.scrollTo({top:0,behavior:"smooth"});});
    $("exportStatsButton").addEventListener("click",exportStats);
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
    modalCombo=makeCombo("opponentInput","opponentOptions","opponentToggle");quickCombo=makeCombo("quickOpponent","quickOptions","quickToggle");
    $("battleDialog").addEventListener("close",()=>setOpponentOptions(false));
    document.querySelectorAll("[data-quick-turn]").forEach(b=>b.addEventListener("click",()=>{quickTurn=quickTurn===b.dataset.quickTurn?null:b.dataset.quickTurn;syncQuick();}));
    $("quickHand").addEventListener("click",()=>{quickHand=!quickHand;syncQuick();});
    document.querySelectorAll("[data-quick-result]").forEach(b=>b.addEventListener("click",()=>quickRegister(b.dataset.quickResult)));
    $("quickOpponent").addEventListener("input",()=>{$("quickError").textContent="";});
    $("manageOpponentsLink2").addEventListener("click",openOpponents);
    $("historySearch").addEventListener("input",e=>{historyView.query=e.target.value;renderHistory();});
    $("historySort").addEventListener("change",e=>{historyView.sort=e.target.value;renderHistory();});
    $("historyMin").addEventListener("change",e=>{historyView.min=+e.target.value;renderHistory();});
    $("clearDataButton").addEventListener("click",()=>confirmAction(t("clearTitle"),t("clearAsk"),t("clearYes"),"clearAll"));
    document.querySelectorAll(".result-choice").forEach(b=>b.addEventListener("click",()=>chooseResult(b.dataset.result)));
    document.querySelectorAll(".turn-choice").forEach(b=>b.addEventListener("click",()=>chooseTurn(b.dataset.turn)));
    $("badHandChoice").addEventListener("click",()=>{selectedHand=!selectedHand;syncChoices();});
    $("battleDialog").addEventListener("close",()=>{editingBattle=null;});
    $("manageOpponentsLink").addEventListener("click",openOpponents);$("manageOppFromData").addEventListener("click",openOpponents);
    $("opponentsDialog").addEventListener("close",()=>{editingOpponent=null;lastOppUndo=null;});
    $("cardsForm").addEventListener("submit",submitCards);$("cardsInput").addEventListener("input",updateCardsPreview);$("cardsDialog").addEventListener("close",()=>{editingCards=null;});
    document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.close).close()));
    $("confirmAccept").addEventListener("click",e=>{e.preventDefault();const action=$("confirmDialog").dataset.action;$("confirmDialog").close();if(action==="undo")undoBattle();if(action==="finish")finishDeck();if(action==="delete")deleteDeck($("confirmDialog").dataset.id);if(action==="deleteBattle")deleteBattle();if(action==="discardActive")discardActive();if(action==="clearAll")clearAllData();if(action==="mergeOpponent"&&pendingMerge)applyOpponentRename(pendingMerge.from,pendingMerge.to,true);});
    $("deckImageInput").addEventListener("change",handleImage);
    $("removeImageButton").addEventListener("click",removeImage);
    renderAll();
  }
  function applyTheme(){document.documentElement.dataset.theme=state.theme;$("themeToggle").textContent=state.theme==="dark"?"☼":"☾";$("themeToggle").setAttribute("aria-label",t("theme"));}
  function applyLanguage(){
    document.documentElement.lang=state.language;
    document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[state.language][key])el.innerHTML=translations[state.language][key];});
    document.querySelectorAll("[data-i18n-label]").forEach(el=>{const l=t(el.dataset.i18nLabel);el.setAttribute("aria-label",l);el.title=l;});
    $("language").setAttribute("aria-label",t("language"));$("opponentToggle").setAttribute("aria-label",t("showOpponents"));$("quickToggle").setAttribute("aria-label",t("showOpponents"));document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{el.placeholder=t(el.dataset.i18nPlaceholder);});applyTheme();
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
  function cleanDeck(d,usedIds,isFinished){
    if(!d||typeof d!=="object"||typeof d.name!=="string"||!Array.isArray(d.battles))return null;
    const name=d.name.trim().slice(0,80);if(!name)return null;
    let id=typeof d.id==="string"&&/^[\w-]{1,64}$/.test(d.id)?d.id:makeId();while(usedIds.has(id))id=makeId();usedIds.add(id);
    const num=v=>Number.isFinite(v)?v:Date.now();
    const battles=d.battles.map(b=>b&&typeof b==="object"&&["win","draw","loss"].includes(b.result)&&typeof b.opponent==="string"&&b.opponent.trim()?{opponent:b.opponent.trim().slice(0,80),result:b.result,at:num(b.at),...(b.first==="first"||b.first==="second"?{first:b.first}:{}),...(typeof b.badHand==="boolean"?{badHand:b.badHand}:{})}:null).filter(Boolean);
    const image=typeof d.image==="string"&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(d.image)?d.image:null;
    const version=Number.isInteger(d.version)&&d.version>0&&d.version<1000?d.version:0;
    const cards=Array.isArray(d.cards)?d.cards.filter(c=>c&&typeof c.name==="string"&&c.name.trim()&&Number.isInteger(c.qty)&&c.qty>0&&c.qty<=99).slice(0,150).map(c=>({name:c.name.trim().replace(/\s+/g," ").slice(0,60),qty:c.qty})):[];
    const deck={id,name,version,cards,battles,startedAt:num(d.startedAt),image};if(isFinished)deck.finishedAt=num(d.finishedAt);return deck;
  }
  function parseBackup(raw){
    const src=raw&&typeof raw==="object"&&raw.data&&typeof raw.data==="object"?raw.data:raw;
    if(!src||typeof src!=="object"||!Array.isArray(src.finished)||(raw.app&&raw.app!=="DeckTracker"))throw new Error("format");
    const usedIds=new Set(),finished=src.finished.map(d=>cleanDeck(d,usedIds,true)).filter(Boolean),active=src.active?cleanDeck(src.active,usedIds,false):null;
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
    const before=snapshot(),canon=new Map();
    state.opponents=state.opponents.filter(n=>{const k=normKey(n);if(canon.has(k))return false;canon.set(k,n);return true;});
    allDecks().forEach(d=>d.battles.forEach(b=>{const k=normKey(b.opponent);if(!canon.has(k)){const c=b.opponent.trim().replace(/\s+/g," ");canon.set(k,c);state.opponents.push(c);}b.opponent=canon.get(k);}));
    normalizeVersions();
    return snapshot()!==before;
  }
  /* ---------- quem começou ---------- */
  function turnStats(battles){
    const g=()=>({win:0,draw:0,loss:0,total:0,winRate:0}),r={first:g(),second:g(),unknown:0};
    battles.forEach(b=>{if(b.first!=="first"&&b.first!=="second"){r.unknown++;return;}r[b.first][b.result]++;r[b.first].total++;});
    ["first","second"].forEach(k=>{r[k].winRate=r[k].total?r[k].win/r[k].total*100:0;});return r;
  }
  function turnSummary(b,rec){
    const tr=turnStats(b),out=[];
    [["first","turnWhoFirst"],["second","turnWhoSecond"]].forEach(([k,key])=>{if(tr[k].total)out.push(fmt("sumTurn",{who:t(key),rate:Math.round(tr[k].winRate),matches:matchesLabel(tr[k].total),rec:rec(tr[k])}));});
    if(!out.length)return [];
    if(tr.first.total&&tr.second.total){const diff=tr.first.winRate-tr.second.winRate,big=Math.abs(diff)>=15;out.push(big?t(diff>0?"sumTurnBetterFirst":"sumTurnBetterSecond"):t("sumTurnEven"));if(big&&Math.min(tr.first.total,tr.second.total)<5)out.push(t("sumTurnSmall"));}
    return out;
  }
  function handStats(battles){
    const g=()=>({win:0,draw:0,loss:0,total:0,winRate:0}),r={ok:g(),bad:g(),unknown:0};
    battles.forEach(b=>{if(typeof b.badHand!=="boolean"){r.unknown++;return;}const k=b.badHand?"bad":"ok";r[k][b.result]++;r[k].total++;});
    ["ok","bad"].forEach(k=>{r[k].winRate=r[k].total?r[k].win/r[k].total*100:0;});return r;
  }
  function handSummary(b,rec){
    const h=handStats(b),known=h.ok.total+h.bad.total,out=[];if(!known)return out;
    [["ok","handWhoOk"],["bad","handWhoBad"]].forEach(([k,key])=>{if(h[k].total)out.push(fmt("sumTurn",{who:t(key),rate:Math.round(h[k].winRate),matches:matchesLabel(h[k].total),rec:rec(h[k])}));});
    out.push(fmt("sumHandFreq",{pct:Math.round(h.bad.total/known*100),n:h.bad.total,m:known}));
    if(h.ok.total&&h.bad.total){const d=h.ok.winRate-h.bad.winRate;if(d>=15){out.push(fmt("sumHandDrop",{d:Math.round(d)}));if(Math.min(h.ok.total,h.bad.total)<5)out.push(t("sumTurnSmall"));}}
    return out;
  }
  function pairCard(o){
    const [a,b]=o.boxes,has=a.g.total||b.g.total;if(!has&&!o.showEmpty)return "";
    const lead=a.g.total&&b.g.total&&a.g.winRate!==b.g.winRate?(a.g.winRate>b.g.winRate?a.k:b.k):null;
    const box=x=>`<div class="turn-box${x.g.total?"":" empty"}${lead===x.k?" lead":""}"><span class="turn-label">${t(x.label)}</span><strong class="turn-rate">${x.g.total?x.g.winRate.toFixed(1)+"%":"—"}</strong><span class="turn-meta">${x.g.total?`${matchesLabel(x.g.total)} · <span class="rec win">${x.g.win}${t("winInitial")}</span> / <span class="rec draw">${x.g.draw}${t("drawInitial")}</span> / <span class="rec loss">${x.g.loss}${t("lossInitial")}</span>`:t("turnNoGames")}</span></div>`;
    return `<section class="card turn-card"><h2>${t(o.title)}</h2><p class="muted line-sub">${t(o.sub)}</p>${has?`<div class="turn-grid">${box(a)}${box(b)}</div>${o.note?`<p class="muted turn-note">${o.note}</p>`:""}`:`<div class="empty-state">${t(o.empty)}</div>`}</section>`;
  }
  function turnCard(battles,active){
    if(!battles.length)return "";const tr=turnStats(battles);
    return pairCard({title:"turnTitle",sub:"turnSub",empty:"turnNoData",showEmpty:active,boxes:[{k:"first",label:"turnBoxFirst",g:tr.first},{k:"second",label:"turnBoxSecond",g:tr.second}],note:tr.unknown?fmt("turnUnknown",{matches:matchesLabel(tr.unknown)}):""});
  }
  function handCard(battles,active){
    if(!battles.length)return "";const h=handStats(battles),known=h.ok.total+h.bad.total;
    const note=[known?fmt("handFreq",{pct:Math.round(h.bad.total/known*100),n:h.bad.total,m:known}):"",known&&h.unknown?fmt("turnUnknown",{matches:matchesLabel(h.unknown)}):""].filter(Boolean).join(" ");
    return pairCard({title:"handTitle",sub:"handSub",empty:"handNoData",showEmpty:active,boxes:[{k:"ok",label:"handBoxOk",g:h.ok},{k:"bad",label:"handBoxBad",g:h.bad}],note});
  }
  /* ---------- lista de batalhas (editar / excluir) ---------- */
  function battleListCard(battles,target){
    if(!battles.length)return "";
    const resLabel=r=>t(r==="win"?"victory":r==="draw"?"draw":"defeat");
    const rows=battles.map((b,i)=>`<li class="battle-row"><span class="battle-no">#${i+1}</span><span class="battle-main"><strong class="battle-opp">${escapeHTML(b.opponent)}</strong><span class="battle-meta">${b.first?`<span class="battle-tag">${t(b.first==="first"?"turnBadgeFirst":"turnBadgeSecond")}</span>`:""}${b.badHand?`<span class="battle-tag bad">${t("badHandTag")}</span>`:""}<span>${dateText(b.at)}</span></span></span><span class="battle-result ${b.result}">${resLabel(b.result)}</span><span class="battle-actions"><button class="history-action" type="button" data-battle-edit="${i}" aria-label="${escapeHTML(t("editBattle"))} #${i+1}" title="${escapeHTML(t("editBattle"))}">${PENCIL_ICON}</button><button class="delete-history" type="button" data-battle-del="${i}" aria-label="${escapeHTML(t("deleteBattleTitle"))} #${i+1}" title="${escapeHTML(t("deleteBattleTitle"))}">×</button></span></li>`).reverse().join("");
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
  /* ---------- registro rápido ---------- */
  function syncQuick(){document.querySelectorAll("[data-quick-turn]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.quickTurn===quickTurn)));$("quickHand").setAttribute("aria-pressed",String(quickHand));}
  function renderQuick(){
    if(quickDeckId!==state.active.id){quickDeckId=state.active.id;quickTurn=null;quickHand=false;$("quickOpponent").value="";$("quickError").textContent="";}
    quickRecents=[];const seen=new Set(),bs=state.active.battles;
    for(let i=bs.length-1;i>=0&&quickRecents.length<6;i--){const k=normKey(bs[i].opponent);if(!seen.has(k)){seen.add(k);quickRecents.push(bs[i].opponent);}}
    const box=$("recentOpponents");
    box.innerHTML=quickRecents.length?`<span class="muted">${t("recentOpp")}</span>${quickRecents.map((o,i)=>`<button type="button" class="recent-chip" data-recent="${i}">${escapeHTML(o)}</button>`).join("")}`:"";
    box.querySelectorAll("[data-recent]").forEach(b=>b.addEventListener("click",()=>{$("quickOpponent").value=quickRecents[+b.dataset.recent];$("quickError").textContent="";quickCombo.set(false);}));
    syncQuick();
  }
  function quickRegister(result){
    if(!state.active)return;const raw=$("quickOpponent").value.trim();
    if(!raw){$("quickError").textContent=t("noOpponent");$("quickOpponent").focus();return;}
    const battle={opponent:registerOpponent(raw),result,at:Date.now()};if(quickTurn)battle.first=quickTurn;battle.badHand=quickHand;
    state.active.battles.push(battle);$("quickOpponent").value="";quickTurn=null;quickHand=false;$("quickError").textContent="";quickCombo.set(false);
    saveState();renderAll();showToast(t("battleToast"));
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
    historyView={query:"",sort:"recent",min:0};$("historySearch").value="";$("historySort").value="recent";$("historyMin").value="0";quickDeckId=null;
    saveState();if($("dataDialog").open)$("dataDialog").close();renderAll();showToast(t("dataCleared"));
  }
  function findDeck(target){return target==="active"?state.active:state.finished.find(d=>d.id===target);}
  function openRename(target){const deck=findDeck(target);if(!deck)return;$("renameDialog").dataset.target=target;$("renameInput").value=deck.name;$("renameNote").classList.toggle("hidden",familyDecks(deck).length<2);$("renameError").textContent="";$("renameDialog").showModal();$("renameInput").focus();$("renameInput").select();}
  function submitRename(e){e.preventDefault();const name=$("renameInput").value.trim();if(!name){$("renameError").textContent=t("noName");return;}const deck=findDeck($("renameDialog").dataset.target);if(!deck){$("renameDialog").close();return;}const oldKey=normKey(deck.name);allDecks().filter(x=>normKey(x.name)===oldKey).forEach(x=>{x.name=name;});normalizeVersions();saveState();$("renameDialog").close();renderAll();showToast(t("renameToast"));}
  function reopenDeck(id){const index=state.finished.findIndex(d=>d.id===id);if(index<0)return;if(state.active){showToast(t("reopenBlocked"));return;}const [deck]=state.finished.splice(index,1);delete deck.finishedAt;state.active=deck;currentSummaryId=null;saveState();renderAll();window.scrollTo({top:0,behavior:"smooth"});showToast(t("reopenToast"));}
  function fmt(key,vars){return t(key).replace(/\{(\w+)\}/g,(_,k)=>vars[k]??"");}
  function perfSummary(deck){
    const b=deck.battles,s=stats(b);if(!s.total)return `<p>${t("sumEmpty")}</p>`;
    const m=matchupData(b),rec=x=>`${x.win}${t("winInitial")} / ${x.draw}${t("drawInitial")} / ${x.loss}${t("lossInitial")}`;
    const level=s.winRate>=65?5:s.winRate>=55?4:s.winRate>=45?3:s.winRate>=35?2:1;
    const faced=m.best.length,p1=[fmt("sumOverall",{matches:matchesLabel(s.total),rec:rec(s),rate:Math.round(s.winRate)}),fmt(faced===1?"sumDecks1":"sumDecks",{n:`<strong>${faced}</strong>`}),fmt("sumRating",{level:`<strong>${t("lvl"+level)}</strong>`})];
    if(s.total<10)p1.push(t("sumSmall"));
    const p2=[];
    if(s.maxStreak>=2)p2.push(fmt(s.maxStreak>=3?"sumStreakGood":"sumStreak",{n:`<strong>${s.maxStreak}</strong>`}));
    if(s.maxLossStreak>=3)p2.push(fmt("sumLossStreak",{n:`<strong>${s.maxLossStreak}</strong>`}));
    if(s.total>=10){const half=Math.floor(s.total/2),rate=a=>a.filter(x=>x.result==="win").length/a.length*100,r1=rate(b.slice(0,half)),r2=rate(b.slice(half)),diff=r2-r1;p2.push(fmt(diff>=10?"sumTrendUp":diff<=-10?"sumTrendDown":"sumTrendFlat",{a:Math.round(r1),b:Math.round(r2)}));}
    const pt=turnSummary(b,rec),ph=handSummary(b,rec);
    const p3=[],info=x=>({name:`<strong>${escapeHTML(x.name)}</strong>`,rate:Math.round(x.rate),rec:rec(x)});
    if(!m.reliable.length)p3.push(t("sumNoMatch"));
    else if(m.reliable.length===1)p3.push(fmt("sumMatchOnly",info(m.reliable[0])));
    else{const best=m.reliable[0],worst=m.worst.find(x=>x.name!==best.name);p3.push(fmt("sumMatchBest",info(best)));if(worst)p3.push(fmt("sumMatchWorst",info(worst)));}
    return [p1,p2,pt,ph,p3].filter(a=>a.length).map(a=>`<p>${a.join(" ")}</p>`).join("");
  }
  function matchesLabel(n){return `${n} ${t(n===1?"match":"matches")}`;}
  function makeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
  function syncChoices(){document.querySelectorAll(".result-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.result===selectedResult)));document.querySelectorAll(".turn-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.turn===selectedTurn)));$("badHandChoice").setAttribute("aria-pressed",String(selectedHand));}
  function setBattleMode(editing){$("battleEyebrow").textContent=t(editing?"editMatch":"newMatch");$("battleTitle").textContent=t(editing?"editBattle":"recordBattle");$("confirmBattle").textContent=t(editing?"saveChanges":"confirmBattle");}
  function openBattle(){editingBattle=null;selectedResult=null;selectedTurn=null;selectedHand=false;setBattleMode(false);$("battleError").textContent="";$("opponentInput").value="";syncChoices();setOpponentOptions(false);$("battleDialog").showModal();$("opponentInput").focus();}
  function openBattleEdit(target,index){const deck=findDeck(target),b=deck&&deck.battles[index];if(!b)return;editingBattle={target,index};selectedResult=b.result;selectedTurn=b.first||null;selectedHand=b.badHand===true;setBattleMode(true);$("battleError").textContent="";$("opponentInput").value=b.opponent;syncChoices();setOpponentOptions(false);$("battleDialog").showModal();$("opponentInput").focus();}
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
      b.opponent=opponent;b.result=selectedResult;if(selectedTurn)b.first=selectedTurn;else delete b.first;b.badHand=selectedHand;
      saveState();$("battleDialog").close();renderAll();showToast(t("battleUpdated"));return;
    }
    const battle={opponent,result:selectedResult,at:Date.now()};if(selectedTurn)battle.first=selectedTurn;battle.badHand=selectedHand;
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
  function renderAll(){
    if(state.active)currentSummaryId=null;
    $("welcomeView").classList.toggle("hidden",!!state.active||!!currentSummaryId);
    $("activeView").classList.toggle("hidden",!state.active);
    $("summaryView").classList.toggle("hidden",!currentSummaryId);
    if(state.active){$("activeDeckName").textContent=state.active.name;$("sessionMeta").textContent=`${t("started")} ${dateText(state.active.startedAt)}`;renderStats($("activeStats"),state.active.battles,true,"active");renderQuick();setVersionTag("activeVersion",state.active);renderCardsCard("activeCards",state.active,"active",true);renderVersionsCard("activeVersions",state.active);}
    if(currentSummaryId){const d=state.finished.find(x=>x.id===currentSummaryId);if(d){$("summaryDeckName").textContent=d.name;$("summaryMeta").textContent=`${t("finished")} ${dateText(d.finishedAt)}`;renderImage(d);$("summaryText").innerHTML=perfSummary(d);$("reopenButton").setAttribute("aria-disabled",String(!!state.active));renderStats($("summaryStats"),d.battles,false,d.id);$("newVersionButton").setAttribute("aria-disabled",String(!!state.active));setVersionTag("summaryVersion",d);renderCardsCard("summaryCards",d,d.id,false);renderVersionsCard("summaryVersions",d);}else currentSummaryId=null;}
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
    list.innerHTML=shown.map(d=>{const s=stats(d.battles),img=deckImage(d);const thumb=img?`<img class="history-thumb" src="${img}" alt="">`:`<span class="history-thumb history-placeholder" aria-hidden="true">${escapeHTML(d.name.slice(0,1).toUpperCase())}</span>`;return `<article class="history-item"><button class="history-open" type="button" data-open="${d.id}"${state.active?' aria-disabled="true"':""}>${thumb}<span class="history-info"><span class="history-name">${escapeHTML(d.name)}${versionTag(d)}</span><span class="history-meta">${dateText(d.finishedAt)} · ${s.win}${t("winInitial")} / ${s.draw}${t("drawInitial")} / ${s.loss}${t("lossInitial")} — ${s.winRate.toFixed(0)}% WR</span></span></button><button class="history-action" type="button" data-rename="${d.id}" aria-label="${t("renameDeck")}: ${escapeHTML(d.name)}" title="${t("renameDeck")}">${PENCIL_ICON}</button><button class="delete-history" type="button" data-delete="${d.id}" aria-label="${t("delete")} ${escapeHTML(d.name)}" title="${t("delete")}">×</button></article>`;}).join("");
    list.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>{if(state.active){showToast(t("openBlocked"));return;}currentSummaryId=b.dataset.open;renderAll();window.scrollTo({top:0,behavior:"smooth"});}));
    list.querySelectorAll("[data-rename]").forEach(b=>b.addEventListener("click",()=>openRename(b.dataset.rename)));
    list.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>confirmAction(t("delete"),t("deleteAsk"),t("yesDelete"),"delete",b.dataset.delete)));
  }
  function renderImage(deck){$("summaryImage").classList.toggle("hidden",!deck.image);$("summaryImage").src=deck.image||"";$("imageActionLabel").textContent=t(deck.image?"changeImage":"addImage");$("removeImageButton").classList.toggle("hidden",!deck.image);$("imageError").textContent="";}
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
  function exportTheme(){const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();return {bg:v("--bg"),surface:v("--surface"),surface2:v("--surface-2"),text:v("--text"),muted:v("--muted"),border:v("--border"),accent:v("--accent"),win:v("--win"),draw:v("--draw"),loss:v("--loss")};}
  function paintStatsCard(ctx,deck,deckImg,theme,logoImg){
    const W=1080,pad=56,inner=W-pad*2,gap=16,s=stats(deck.battles),groups=matchupData(deck.battles);
    const font=exportFont,title=familyDecks(deck).length>1?`${deck.name} · v${deck.version}`:deck.name;
    ctx.textBaseline="top";ctx.textAlign="left";
    let y=32;
    const logoH=72,logoW=logoH*540/140;
    if(logoImg)ctx.drawImage(logoImg,pad-14,y,logoW,logoH);else{ctx.font=font(800,22);ctx.fillStyle=theme.accent;ctx.fillText("DECKTRACKER",pad,y+18);}
    ctx.font=font(600,13);ctx.fillStyle=theme.accent;ctx.fillText(SITE_URL,pad,y+logoH-4);
    ctx.font=font(700,13);ctx.fillStyle=theme.muted;ctx.textAlign="right";ctx.fillText(t("deckSummary"),W-pad,y+18);ctx.textAlign="left";
    y+=logoH+24;ctx.strokeStyle=theme.border;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(W-pad,y);ctx.stroke();y+=28;
    const record=`${s.win}${t("winInitial")} / ${s.draw}${t("drawInitial")} / ${s.loss}${t("lossInitial")} · ${matchesLabel(s.total)}`;
    const started=`${t("started")} ${dateText(deck.startedAt)}`;
    const finished=`${t("finished")} ${dateText(deck.finishedAt)}`;
    if(deckImg){
      const imgSize=168,textX=pad+28+imgSize+24,textW=W-pad-28-textX;
      ctx.font=font(800,34);const nameLines=wrapLines(ctx,title,textW);
      ctx.font=font(500,15);const recordLines=wrapLines(ctx,record,textW);
      const textH=nameLines.length*42+12+recordLines.length*22+8+22+8+22;
      const blockH=Math.max(imgSize,textH)+48;
      ctx.fillStyle=theme.surface;fillRound(ctx,pad,y,inner,blockH,16);
      const imgY=y+(blockH-imgSize)/2;
      ctx.save();roundPath(ctx,pad+24,imgY,imgSize,imgSize,14);ctx.clip();ctx.fillStyle=theme.surface2;ctx.fillRect(pad+24,imgY,imgSize,imgSize);
      const scale=Math.min(imgSize/deckImg.width,imgSize/deckImg.height),dw=deckImg.width*scale,dh=deckImg.height*scale;
      ctx.drawImage(deckImg,pad+24+(imgSize-dw)/2,imgY+(imgSize-dh)/2,dw,dh);ctx.restore();
      ctx.strokeStyle=theme.border;ctx.lineWidth=1;roundPath(ctx,pad+24,imgY,imgSize,imgSize,14);ctx.stroke();
      let ty=y+(blockH-textH)/2;
      ctx.fillStyle=theme.text;ctx.font=font(800,34);ty+=drawLines(ctx,nameLines,textX,ty,42)+12;
      ctx.fillStyle=theme.accent;ctx.font=font(600,15);ty+=drawLines(ctx,recordLines,textX,ty,22)+8;
      ctx.fillStyle=theme.muted;ctx.font=font(500,14);ctx.fillText(started,textX,ty);ty+=22+8;ctx.fillText(finished,textX,ty);
      y+=blockH;
    }else{
      ctx.font=font(800,40);const nameLines=wrapLines(ctx,title,inner-48);
      const blockH=32+nameLines.length*48+14+22+8+22+8+22+28;
      ctx.fillStyle=theme.surface;fillRound(ctx,pad,y,inner,blockH,16);
      let ty=y+32;ctx.fillStyle=theme.text;ctx.font=font(800,40);ty+=drawLines(ctx,nameLines,pad+24,ty,48)+14;
      ctx.fillStyle=theme.accent;ctx.font=font(600,15);ctx.fillText(record,pad+24,ty);ty+=22+8;
      ctx.fillStyle=theme.muted;ctx.font=font(500,14);ctx.fillText(started,pad+24,ty);ty+=22+8;ctx.fillText(finished,pad+24,ty);
      y+=blockH;
    }
    y+=gap;
    const items=[[t("total"),String(s.total),theme.text],[t("winRate"),s.winRate.toFixed(1)+"%",theme.win],[t("drawRate"),s.drawRate.toFixed(1)+"%",theme.draw],[t("lossRate"),s.lossRate.toFixed(1)+"%",theme.loss],[t("streak"),String(s.maxStreak),theme.accent],[t("streakLoss"),String(s.maxLossStreak),theme.loss]];
    const cardGap=12,cardW=(inner-cardGap*5)/6;
    ctx.font=font(600,13);
    const labelLines=items.map(item=>wrapLines(ctx,item[0],cardW-28));
    const maxLabel=Math.max(...labelLines.map(lines=>lines.length));
    const cardH=18+maxLabel*18+10+34+18;
    items.forEach((item,i)=>{
      const x=pad+i*(cardW+cardGap);
      ctx.fillStyle=theme.surface;fillRound(ctx,x,y,cardW,cardH,12);
      ctx.fillStyle=theme.muted;ctx.font=font(600,13);drawLines(ctx,labelLines[i],x+14,y+16,18);
      ctx.fillStyle=item[2];ctx.font=font(800,28);ctx.fillText(item[1],x+14,y+16+maxLabel*18+10);
    });
    y+=cardH+gap;
    const legend=[[t("victory"),s.win,theme.win],[t("draw"),s.draw,theme.draw],[t("defeat"),s.loss,theme.loss]];
    ctx.font=font(500,15);
    const emptyLines=s.total?[]:wrapLines(ctx,t("noData"),inner-48);
    const distH=24+26+(s.total?18+20+22:emptyLines.length*22)+24;
    ctx.fillStyle=theme.surface;fillRound(ctx,pad,y,inner,distH,16);
    ctx.fillStyle=theme.text;ctx.font=font(700,18);ctx.fillText(t("distribution"),pad+24,y+22);
    if(!s.total){ctx.fillStyle=theme.muted;ctx.font=font(500,15);drawLines(ctx,emptyLines,pad+24,y+24+26+8,22);}
    else{
      const barX=pad+24,barY=y+24+26+8,barW=inner-48,barH=18;
      ctx.save();roundPath(ctx,barX,barY,barW,barH,9);ctx.clip();
      let sx=barX;legend.forEach(seg=>{if(!seg[1])return;const w=barW*seg[1]/s.total;ctx.fillStyle=seg[2];ctx.fillRect(sx,barY,w+0.5,barH);sx+=w;});
      ctx.restore();
      let lx=barX,ly=barY+barH+16;
      legend.forEach(seg=>{
        ctx.fillStyle=seg[2];fillRound(ctx,lx,ly+3,10,10,5);
        const label=`${seg[0]}  ${seg[1]} (${s.total?(seg[1]/s.total*100).toFixed(1):"0.0"}%)`;
        ctx.font=font(600,14);ctx.fillStyle=theme.text;ctx.fillText(label,lx+16,ly);
        lx+=ctx.measureText(label).width+40;
      });
    }
    y+=distH+gap;
    const pairBlock=(title2,boxes,note)=>{
      const boxH=96,blockH=24+26+8+boxH+24+(note?24:0),colW=(inner-48-gap)/2;
      ctx.fillStyle=theme.surface;fillRound(ctx,pad,y,inner,blockH,16);
      ctx.fillStyle=theme.text;ctx.font=font(700,18);ctx.fillText(title2,pad+24,y+22);
      boxes.forEach(([label,g],i)=>{
        const bx=pad+24+i*(colW+gap),by=y+24+26+8;
        ctx.fillStyle=theme.bg;fillRound(ctx,bx,by,colW,boxH,12);
        ctx.fillStyle=theme.muted;ctx.font=font(600,13);ctx.fillText(label,bx+16,by+14);
        if(g.total){
          ctx.fillStyle=theme.win;ctx.font=font(800,30);ctx.fillText(g.winRate.toFixed(1)+"%",bx+16,by+34);
          drawSegments(ctx,[[`${matchesLabel(g.total)} · `,theme.muted],[`${g.win}${t("winInitial")}`,theme.win,700],[" / ",theme.muted],[`${g.draw}${t("drawInitial")}`,theme.draw,700],[" / ",theme.muted],[`${g.loss}${t("lossInitial")}`,theme.loss,700]],bx+16,by+72,13,"left");
        }else{ctx.fillStyle=theme.muted;ctx.font=font(700,26);ctx.fillText("—",bx+16,by+34);ctx.font=font(500,13);ctx.fillText(t("turnNoGames"),bx+16,by+72);}
      });
      if(note){ctx.fillStyle=theme.muted;ctx.font=font(500,13);ctx.fillText(note,pad+24,y+24+26+8+boxH+14);}
      y+=blockH+gap;
    };
    const turn=turnStats(deck.battles);
    if(turn.first.total||turn.second.total)pairBlock(t("turnTitle"),[[t("turnBoxFirst"),turn.first],[t("turnBoxSecond"),turn.second]],turn.unknown?fmt("turnUnknown",{matches:matchesLabel(turn.unknown)}):"");
    const hand=handStats(deck.battles),handKnown=hand.ok.total+hand.bad.total;
    if(handKnown)pairBlock(t("handTitle"),[[t("handBoxOk"),hand.ok],[t("handBoxBad"),hand.bad]],[fmt("handFreq",{pct:Math.round(hand.bad.total/handKnown*100),n:hand.bad.total,m:handKnown}),hand.unknown?fmt("turnUnknown",{matches:matchesLabel(hand.unknown)}):""].filter(Boolean).join(" "));
    const sections=[{title:t("best"),items:groups.best,kind:"best",empty:t("noData")},{title:t("reliable"),items:groups.reliable,kind:"reliable",empty:t("noReliable")},{title:t("worst"),items:groups.worst,kind:"worst",empty:t("noWorst")}];
    const sectionLayouts=sections.map(section=>{
      if(!section.items.length){ctx.font=font(500,14);return {section,rows:[],empty:wrapLines(ctx,section.empty,inner-48)};}
      const rows=section.items.map(item=>{
        const value=section.kind==="worst"?item.lossScore:item.rate;
        const extra=section.kind==="reliable"?` · ${t("score")}: ${item.score.toFixed(1)}%`:section.kind==="worst"?` · ${t("score")}: ${item.lossScore.toFixed(1)}%`:"";
        const rate=`${value.toFixed(1)}%`;
        ctx.font=font(800,15);const rateW=ctx.measureText(rate).width;
        ctx.font=font(700,15);const name=wrapLines(ctx,item.name,inner-rateW-110);
        const meta=[[`${matchesLabel(item.total)} · `,theme.muted],[`${item.win}${t("winInitial")}`,theme.win,700],[" / ",theme.muted],[`${item.draw}${t("drawInitial")}`,theme.draw,700],[" / ",theme.muted],[`${item.loss}${t("lossInitial")}`,theme.loss,700],[extra,theme.muted]];
        return {name,rate,meta,h:14+name.length*20+4+18+12};
      });
      return {section,rows,empty:[]};
    });
    const matchH=24+sectionLayouts.reduce((sum,layout,i)=>{
      const body=layout.rows.length?layout.rows.reduce((h,row)=>h+row.h,0)+Math.max(0,layout.rows.length-1)*8:layout.empty.length*20;
      return sum+36+body+(i<sectionLayouts.length-1?44:0);
    },0)+24;
    ctx.fillStyle=theme.surface;fillRound(ctx,pad,y,inner,matchH,16);
    let sy=y+24;
    sectionLayouts.forEach((layout,index)=>{
      ctx.fillStyle=theme.text;ctx.font=font(800,13);ctx.fillText(layout.section.title,pad+24,sy);sy+=22+14;
      if(!layout.rows.length){ctx.fillStyle=theme.muted;ctx.font=font(500,14);sy+=drawLines(ctx,layout.empty,pad+24,sy,20);}
      else layout.rows.forEach((row,rowIndex)=>{
        ctx.fillStyle=theme.bg;fillRound(ctx,pad+24,sy,inner-48,row.h,8);
        ctx.fillStyle=theme.text;ctx.font=font(700,15);drawLines(ctx,row.name,pad+38,sy+12,20);
        ctx.font=font(800,15);ctx.fillStyle=layout.section.kind==="worst"?theme.loss:theme.win;ctx.textAlign="right";ctx.fillText(row.rate,pad+inner-38,sy+12);ctx.textAlign="left";
        drawSegments(ctx,row.meta,pad+38,sy+12+row.name.length*20+4,13,"left");
        sy+=row.h+(rowIndex<layout.rows.length-1?8:0);
      });
      if(index<sections.length-1){sy+=22;ctx.strokeStyle=theme.border;ctx.beginPath();ctx.moveTo(pad+24,sy);ctx.lineTo(W-pad-24,sy);ctx.stroke();sy+=22;}
    });
    y+=matchH+32;
    drawSegments(ctx,[["DeckTracker",theme.muted,700],["   ·   ",theme.muted],[SITE_URL,theme.accent,600]],W/2,y,13,"center");
    return y+16;
  }
  function renderStatsPng(deck,deckImg,logoImg){
    const theme=exportTheme(),scratch=document.createElement("canvas").getContext("2d");
    const height=Math.ceil(paintStatsCard(scratch,deck,deckImg,theme,logoImg)+48),dpr=2,W=1080;
    const canvas=document.createElement("canvas");canvas.width=W*dpr;canvas.height=height*dpr;
    const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    ctx.fillStyle=theme.bg;ctx.fillRect(0,0,W,height);paintStatsCard(ctx,deck,deckImg,theme,logoImg);return canvas.toDataURL("image/png");
  }
  async function exportStats(){
    const deck=state.finished.find(d=>d.id===currentSummaryId);if(!deck)return;
    const button=$("exportStatsButton");if(button.disabled)return;button.disabled=true;
    try{
      await document.fonts.ready;
      let deckImg=null;if(deck.image){try{deckImg=await loadImg(deck.image);}catch(e){deckImg=null;}}
      let logoImg=null;try{logoImg=await loadImg(logoSrc(document.documentElement.dataset.theme==="light"));}catch(e){logoImg=null;}
      const url=renderStatsPng(deck,deckImg,logoImg),a=document.createElement("a");
      const slug=((familyDecks(deck).length>1?`${deck.name}-v${deck.version}`:deck.name).trim()||"deck").replace(/[<>:"/\\|?*\u0000-\u001F]/g,"").replace(/\s+/g,"-").slice(0,80);
      a.href=url;a.download=`${slug||"deck"}-stats.png`;document.body.appendChild(a);a.click();a.remove();showToast(t("exportToast"));
    }catch(e){showToast(t("exportError"));}
    finally{button.disabled=false;}
  }
  init();
})();