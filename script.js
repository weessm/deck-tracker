(() => {
  "use strict";
  const STORAGE_KEY = "deckPerformanceTracker.v1";
  const $ = (id) => document.getElementById(id);
  const translations = {
    "pt-BR": {
      eyebrow:"SEU LABORATÓRIO DE DECKS",welcomeTitle:"Cada partida conta.<br><span>Acompanhe sua evolução.</span>",welcomeCopy:"Registre resultados, descubra seus melhores matchups e transforme sessões de jogo em decisões melhores.",deckName:"Nome do Deck",startTest:"Iniciar Teste de Deck",localNote:"Seus dados ficam salvos somente neste navegador.",activeTest:"TESTE EM ANDAMENTO",finishTest:"Finalizar Teste do Deck",addBattle:"Adicionar Batalha",quickHint:"Registre um resultado em poucos segundos.",deckSummary:"RESUMO DO DECK",newDeck:"Testar Novo Deck",deckImage:"Imagem do Deck (opcional)",imageHelp:"Adicione uma imagem para identificar este deck no histórico.",addImage:"Adicionar imagem",changeImage:"Alterar imagem",removeImage:"Remover imagem",archive:"ARQUIVO",history:"Histórico",footerNote:"Dados armazenados localmente · Sem conta, sem backend",newMatch:"NOVA PARTIDA",recordBattle:"Registrar batalha",opponentDeck:"Deck oponente",result:"Resultado",victory:"Vitória",draw:"Empate",defeat:"Derrota",cancel:"Cancelar",confirmBattle:"Confirmar Batalha",total:"Partidas jogadas",winRate:"Taxa de vitórias",drawRate:"Taxa de empates",lossRate:"Taxa de derrotas",best:"MELHOR TAXA DE VITÓRIAS",reliable:"CONFIÁVEL (≥ 3 PARTIDAS)",worst:"PIORES MATCHUPS",bestTip:"Ranking pela taxa bruta de vitórias. Decks com poucas partidas (ex: 1 vitória em 1 jogo) podem aparecer no topo — interprete com cautela.",reliableTip:"Usa suavização bayesiana (vitórias + 1) / (partidas + 2) para reduzir o peso de amostras pequenas. Considera apenas decks com 3 ou mais partidas.",worstTip:"Ordena decks com 3 ou mais partidas pela maior taxa de derrota suavizada: (derrotas + 1) / (partidas + 2).",noReliable:"Ainda não há matchups com 3+ partidas para ranquear como confiável.",noData:"Nenhuma batalha registrada ainda. Adicione a primeira partida para ver suas estatísticas.",noWorst:"Ainda não há matchups com 3+ partidas para avaliar.",matches:"partidas",score:"Score",undo:"Desfazer última batalha",undoAsk:"Desfazer a última batalha",undoDone:"Última batalha desfeita.",finishTitle:"Finalizar teste?",finishAsk:"Tem certeza que deseja finalizar o teste deste deck? Você não poderá adicionar novas batalhas a ele.",yesFinish:"Sim, finalizar",undoYes:"Sim, desfazer",delete:"Excluir",deleteAsk:"Excluir este deck finalizado do histórico? Esta ação não pode ser desfeita.",yesDelete:"Sim, excluir",finishToast:"Teste finalizado.",battleToast:"Batalha registrada.",emptyHistory:"Seus decks finalizados aparecerão aqui.",noOpponent:"Informe o nome do deck oponente.",noResult:"Selecione um resultado.",imageTooBig:"A imagem deve ter no máximo 2 MB.",imageType:"Formato não suportado. Use JPG, PNG, WEBP ou GIF.",imageQuota:"Não foi possível salvar a imagem (armazenamento cheio). Tente uma imagem menor ou exclua decks antigos.",imageError:"Não foi possível processar esta imagem.",started:"Iniciado em",finished:"Finalizado em",readOnly:"Resumo somente leitura",streak:"Sequência de vitórias",streakTip:"Maior número de vitórias consecutivas. Empates não influenciam.",exportStats:"Exportar estatísticas",exportToast:"Estatísticas exportadas.",exportError:"Não foi possível exportar a imagem.",distribution:"Distribuição de resultados",showOpponents:"Mostrar decks anteriores",winInitial:"V",drawInitial:"E",lossInitial:"D",language:"Idioma",theme:"Alternar tema"
    },
    "en-US": {
      eyebrow:"YOUR DECK LAB",welcomeTitle:"Every match counts.<br><span>Track your progress.</span>",welcomeCopy:"Record results, discover your strongest matchups, and turn play sessions into better decisions.",deckName:"Deck Name",startTest:"Start Deck Test",localNote:"Your data is saved only in this browser.",activeTest:"TEST IN PROGRESS",finishTest:"Finish Deck Test",addBattle:"Add Battle",quickHint:"Record a result in just a few seconds.",deckSummary:"DECK SUMMARY",newDeck:"Test a New Deck",deckImage:"Deck Image (optional)",imageHelp:"Add an image to identify this deck in your history.",addImage:"Add image",changeImage:"Change image",removeImage:"Remove image",archive:"ARCHIVE",history:"History",footerNote:"Stored locally · No account, no backend",newMatch:"NEW MATCH",recordBattle:"Record battle",opponentDeck:"Opponent deck",result:"Result",victory:"Win",draw:"Draw",defeat:"Loss",cancel:"Cancel",confirmBattle:"Confirm Battle",total:"Matches played",winRate:"Win rate",drawRate:"Draw rate",lossRate:"Loss rate",best:"BEST WIN RATE",reliable:"RELIABLE (3+ MATCHES)",worst:"WORST MATCHUPS",bestTip:"Ranked by raw win rate. Decks with very few matches (e.g. 1 win in 1 game) may appear at the top — interpret with caution.",reliableTip:"Uses Bayesian smoothing (wins + 1) / (matches + 2) to reduce the weight of small samples. Includes only decks with 3 or more matches.",worstTip:"Ranks decks with 3 or more matches by highest smoothed loss rate: (losses + 1) / (matches + 2).",noReliable:"There are no matchups with 3+ matches to rank as reliable yet.",noData:"No battles recorded yet. Add your first match to see your stats.",noWorst:"There are no matchups with 3+ matches to evaluate yet.",matches:"matches",score:"Score",undo:"Undo last battle",undoAsk:"Undo the last battle",undoDone:"Last battle undone.",finishTitle:"Finish this test?",finishAsk:"Are you sure you want to finish this deck test? You will not be able to add more battles to it.",yesFinish:"Yes, finish",undoYes:"Yes, undo",delete:"Delete",deleteAsk:"Delete this finished deck from history? This action cannot be undone.",yesDelete:"Yes, delete",finishToast:"Test finished.",battleToast:"Battle recorded.",emptyHistory:"Your finished decks will appear here.",noOpponent:"Enter the opponent deck name.",noResult:"Select a result.",imageTooBig:"Image must be 2 MB or smaller.",imageType:"Unsupported format. Use JPG, PNG, WEBP, or GIF.",imageQuota:"Could not save image (storage is full). Try a smaller image or delete older decks.",imageError:"Could not process this image.",started:"Started",finished:"Finished",readOnly:"Read-only summary",streak:"Win streak",streakTip:"Most consecutive wins. Draws do not affect the streak.",exportStats:"Export stats",exportToast:"Stats exported.",exportError:"Could not export the image.",distribution:"Result distribution",showOpponents:"Show previous decks",winInitial:"W",drawInitial:"D",lossInitial:"L",language:"Language",theme:"Toggle theme"
    }
  };
  const freshState = () => ({active:null,finished:[],opponents:[],language:null,theme:null});
  let state = loadState(), selectedResult = null, currentSummaryId = null, charts = {}, toastTimer;
  function loadState(){try{return {...freshState(),...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")};}catch(e){return freshState();}}
  function saveState(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));return true;}catch(e){showToast(t("imageQuota"));return false;}}
  function t(key){return translations[state.language||"pt-BR"][key]||key;}
  function dateText(value){return new Intl.DateTimeFormat(state.language||"pt-BR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));}
  function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function init(){
    state.language ||= (navigator.language||"").toLowerCase().startsWith("en")?"en-US":"pt-BR";
    state.theme ||= (matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
    $("language").value=state.language; applyTheme(); applyLanguage();
    $("themeToggle").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";applyTheme();renderAll();saveState();});
    $("language").addEventListener("change",e=>{state.language=e.target.value;applyLanguage();renderAll();saveState();});
    $("startForm").addEventListener("submit",startDeck);
    $("addBattleButton").addEventListener("click",openBattle);
    $("finishButton").addEventListener("click",confirmFinish);
    $("newDeckButton").addEventListener("click",()=>{currentSummaryId=null;renderAll();window.scrollTo({top:0,behavior:"smooth"});});
    $("exportStatsButton").addEventListener("click",exportStats);
    $("battleForm").addEventListener("submit",submitBattle);
    $("opponentInput").addEventListener("input",()=>renderOpponentOptions(false));
    $("opponentInput").addEventListener("click",()=>renderOpponentOptions(false));
    $("opponentInput").addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();renderOpponentOptions(false);$("opponentOptions").querySelector("button")?.focus();}});
    $("opponentToggle").addEventListener("click",()=>{if($("opponentOptions").classList.contains("hidden")){renderOpponentOptions(true);$("opponentInput").focus();}else setOpponentOptions(false);});
    $("opponentInput").closest(".combo-wrap").addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("opponentOptions").classList.contains("hidden")){e.preventDefault();e.stopPropagation();setOpponentOptions(false);$("opponentInput").focus();}});
    document.addEventListener("click",e=>{if(!e.target.closest(".combo-wrap"))setOpponentOptions(false);});
    $("battleDialog").addEventListener("close",()=>setOpponentOptions(false));
    document.querySelectorAll(".result-choice").forEach(b=>b.addEventListener("click",()=>chooseResult(b.dataset.result)));
    document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.close).close()));
    $("confirmAccept").addEventListener("click",e=>{e.preventDefault();const action=$("confirmDialog").dataset.action;$("confirmDialog").close();if(action==="undo")undoBattle();if(action==="finish")finishDeck();if(action==="delete")deleteDeck($("confirmDialog").dataset.id);});
    $("deckImageInput").addEventListener("change",handleImage);
    $("removeImageButton").addEventListener("click",removeImage);
    renderAll();
  }
  function applyTheme(){document.documentElement.dataset.theme=state.theme;$("themeToggle").textContent=state.theme==="dark"?"☼":"☾";$("themeToggle").setAttribute("aria-label",t("theme"));}
  function applyLanguage(){
    document.documentElement.lang=state.language;
    document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[state.language][key])el.innerHTML=translations[state.language][key];});
    $("language").setAttribute("aria-label",t("language"));$("opponentToggle").setAttribute("aria-label",t("showOpponents"));applyTheme();
  }
  function startDeck(e){e.preventDefault();const name=$("deckName").value.trim();if(!name)return;state.active={id:makeId(),name,battles:[],startedAt:Date.now(),image:null};currentSummaryId=null;saveState();$("deckName").value="";renderAll();}
  function makeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
  function openBattle(){selectedResult=null;$("battleError").textContent="";$("opponentInput").value="";document.querySelectorAll(".result-choice").forEach(b=>b.setAttribute("aria-pressed","false"));setOpponentOptions(false);$("battleDialog").showModal();$("opponentInput").focus();}
  function chooseResult(result){selectedResult=result;document.querySelectorAll(".result-choice").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.result===result)));}
  function setOpponentOptions(open){$("opponentOptions").classList.toggle("hidden",!open);$("opponentInput").setAttribute("aria-expanded",String(open));$("opponentInput").closest(".combo-wrap").classList.toggle("open",open);}
  function renderOpponentOptions(showAll){
    const query=showAll?"":$("opponentInput").value.trim().toLocaleLowerCase();const matches=state.opponents.filter(n=>n.toLocaleLowerCase().includes(query)).slice(0,8);
    const box=$("opponentOptions");box.innerHTML=matches.map(n=>`<button type="button" class="combo-option" role="option">${escapeHTML(n)}</button>`).join("");
    box.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{$("opponentInput").value=b.textContent;setOpponentOptions(false);$("opponentInput").focus();}));
    setOpponentOptions(matches.length>0);
  }
  function submitBattle(e){
    e.preventDefault();const opponent=$("opponentInput").value.trim();$("battleError").textContent="";
    if(!opponent){$("battleError").textContent=t("noOpponent");return;}if(!selectedResult){$("battleError").textContent=t("noResult");return;}
    state.active.battles.push({opponent,result:selectedResult,at:Date.now()});
    if(!state.opponents.some(n=>n.toLocaleLowerCase()===opponent.toLocaleLowerCase()))state.opponents.push(opponent);
    saveState();$("battleDialog").close();renderAll();showToast(t("battleToast"));
  }
  function confirmAction(title,message,button,action,id){$("confirmTitle").textContent=title;$("confirmMessage").textContent=message;$("confirmAccept").textContent=button;$("confirmDialog").dataset.action=action;if(id)$("confirmDialog").dataset.id=id;$("confirmDialog").showModal();}
  function confirmFinish(){confirmAction(t("finishTitle"),t("finishAsk"),t("yesFinish"),"finish");}
  function finishDeck(){const d=state.active;if(!d)return;d.finishedAt=Date.now();state.finished.unshift(d);state.active=null;currentSummaryId=d.id;saveState();renderAll();showToast(t("finishToast"));}
  function undoPrompt(){const b=state.active.battles.at(-1);if(!b)return;const resultLabel=t(b.result==="win"?"victory":b.result==="draw"?"draw":"defeat");confirmAction(t("undo"),`${t("undoAsk")} (${b.opponent} — ${resultLabel})?`,t("undoYes"),"undo");}
  function undoBattle(){if(!state.active?.battles.length)return;state.active.battles.pop();saveState();renderAll();showToast(t("undoDone"));}
  function stats(battles){const s={win:0,draw:0,loss:0};let cur=0,maxStreak=0;battles.forEach(b=>{s[b.result]++;if(b.result==="win"){cur++;if(cur>maxStreak)maxStreak=cur;}else if(b.result==="loss")cur=0;});const total=battles.length;return {...s,total,maxStreak,winRate:total?s.win/total*100:0,drawRate:total?s.draw/total*100:0,lossRate:total?s.loss/total*100:0};}
  function matchupData(battles){const map=new Map();battles.forEach(b=>{if(!map.has(b.opponent))map.set(b.opponent,{name:b.opponent,win:0,draw:0,loss:0,total:0});const m=map.get(b.opponent);m[b.result]++;m.total++;});
    const all=[...map.values()].map(m=>({...m,rate:m.win/m.total*100,score:(m.win+1)/(m.total+2)*100,lossScore:(m.loss+1)/(m.total+2)*100}));
    return {best:[...all].sort((a,b)=>b.rate-a.rate||b.total-a.total),reliable:all.filter(m=>m.total>=3).sort((a,b)=>b.score-a.score||b.total-a.total),worst:all.filter(m=>m.total>=3).sort((a,b)=>b.lossScore-a.lossScore||b.total-a.total)};
  }
  function renderAll(){
    $("welcomeView").classList.toggle("hidden",!!state.active||!!currentSummaryId);
    $("activeView").classList.toggle("hidden",!state.active);
    $("summaryView").classList.toggle("hidden",!currentSummaryId);
    if(state.active){$("activeDeckName").textContent=state.active.name;$("sessionMeta").textContent=`${t("started")} ${dateText(state.active.startedAt)}`;renderStats($("activeStats"),state.active.battles,true);}
    if(currentSummaryId){const d=state.finished.find(x=>x.id===currentSummaryId);if(d){$("summaryDeckName").textContent=d.name;$("summaryMeta").textContent=`${t("finished")} ${dateText(d.finishedAt)} · ${t("readOnly")}`;renderImage(d);renderStats($("summaryStats"),d.battles,false);}else currentSummaryId=null;}
    renderHistory();
  }
  function renderStats(target,battles,active){
    const s=stats(battles),m=matchupData(battles),p=target.id;if(charts[p]){charts[p].destroy();delete charts[p];}
    target.innerHTML=`${active&&s.total?`<div class="undo-row"><button class="button text-button" id="undoButton">↶ ${t("undo")}</button></div>`:""}
      <div class="stats-grid">
      ${statCard(t("total"),s.total,"")}${statCard(t("winRate"),s.winRate.toFixed(1)+"%","win")}${statCard(t("drawRate"),s.drawRate.toFixed(1)+"%","draw")}${statCard(t("lossRate"),s.lossRate.toFixed(1)+"%","loss")}${statCard(t("streak"),s.maxStreak,"streak",`tip-${p}-streak`,t("streakTip"))}
      </div>
      <div class="analytics-grid"><section class="card chart-card"><h2>${t("distribution")}</h2>${s.total?'<div class="chart-wrap"><canvas class="result-chart" aria-label="Result distribution chart"></canvas></div>':`<div class="empty-state">${t("noData")}</div>`}</section>
      <section class="card matchup-card"><div class="matchup-block">${matchupHeading(p+"-best",t("best"),t("bestTip"))}${matchupRows(m.best,"best")}</div>
      <div class="matchup-block">${matchupHeading(p+"-reliable",t("reliable"),t("reliableTip"))}${m.reliable.length?matchupRows(m.reliable,"reliable"):`<div class="empty-state">${t("noReliable")}</div>`}</div>
      <div class="matchup-block">${matchupHeading(p+"-worst",t("worst"),t("worstTip"))}${m.worst.length?matchupRows(m.worst,"worst"):`<div class="empty-state">${t("noWorst")}</div>`}</div></section></div>`;
    if(active&&s.total)$("undoButton").addEventListener("click",undoPrompt);
    if(s.total){const canvas=target.querySelector(".result-chart");if(canvas){const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();charts[p]=new Chart(canvas,{type:"doughnut",data:{labels:[t("victory"),t("draw"),t("defeat")],datasets:[{data:[s.win,s.draw,s.loss],backgroundColor:[v("--win"),v("--draw"),v("--loss")],borderColor:v("--surface"),borderWidth:3,hoverOffset:5}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom",labels:{color:v("--text"),usePointStyle:true,boxWidth:8,font:{family:"Inter",size:10}}}}}});}}
  }
  function statCard(label,value,kind,tipId,tipText){const tip=tipId?`<button class="help-tip" type="button" aria-label="${escapeHTML(label)}" aria-describedby="${tipId}">?<span class="tooltip" role="tooltip" id="${tipId}">${escapeHTML(tipText)}</span></button>`:"";return `<div class="stat-card"><div class="stat-label"><span>${escapeHTML(label)}</span>${tip}</div><div class="stat-value ${kind}">${value}</div></div>`;}
  function matchupHeading(id,title,tip){return `<div class="matchup-title"><h3>${escapeHTML(title)}</h3><button class="help-tip" type="button" aria-label="${escapeHTML(title)}" aria-describedby="tip-${id}">?<span class="tooltip" role="tooltip" id="tip-${id}">${escapeHTML(tip)}</span></button></div>`;}
  function matchupRows(items,kind){if(!items.length)return `<div class="empty-state">${t("noData")}</div>`;return `<div class="matchup-list">${items.map(m=>{const value=kind==="reliable"?m.rate:kind==="worst"?m.lossScore:m.rate;const extra=kind==="reliable"?` · ${t("score")}: ${m.score.toFixed(1)}%`:kind==="worst"?` · ${t("score")}: ${m.lossScore.toFixed(1)}%`:"";return `<div class="matchup-row"><span class="matchup-name">${escapeHTML(m.name)}</span><span class="matchup-rate">${value.toFixed(1)}%</span><span class="matchup-detail">${m.total} ${t("matches")}${extra}</span></div>`;}).join("")}</div>`;}
  function renderHistory(){
    $("historyCount").textContent=state.finished.length;const list=$("historyList");
    if(!state.finished.length){list.innerHTML=`<div class="empty-state">${t("emptyHistory")}</div>`;return;}
    list.innerHTML=state.finished.map(d=>{const s=stats(d.battles);const thumb=d.image?`<img class="history-thumb" src="${d.image}" alt="">`:`<span class="history-thumb history-placeholder" aria-hidden="true">${escapeHTML(d.name.slice(0,1).toUpperCase())}</span>`;return `<article class="history-item"><button class="history-open" type="button" data-open="${d.id}">${thumb}<span class="history-info"><span class="history-name">${escapeHTML(d.name)}</span><span class="history-meta">${dateText(d.finishedAt)} · ${s.win}${t("winInitial")} / ${s.draw}${t("drawInitial")} / ${s.loss}${t("lossInitial")} — ${s.winRate.toFixed(0)}% WR</span></span></button><button class="delete-history" type="button" data-delete="${d.id}" aria-label="${t("delete")} ${escapeHTML(d.name)}" title="${t("delete")}">×</button></article>`;}).join("");
    list.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>{currentSummaryId=b.dataset.open;renderAll();window.scrollTo({top:0,behavior:"smooth"});}));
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
  function deleteDeck(id){state.finished=state.finished.filter(d=>d.id!==id);if(currentSummaryId===id)currentSummaryId=null;saveState();renderAll();}
  function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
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
  function exportTheme(){const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();return {bg:v("--bg"),surface:v("--surface"),surface2:v("--surface-2"),text:v("--text"),muted:v("--muted"),border:v("--border"),accent:v("--accent"),win:v("--win"),draw:v("--draw"),loss:v("--loss")};}
  function paintStatsCard(ctx,deck,deckImg,theme){
    const W=1080,pad=56,inner=W-pad*2,gap=16,s=stats(deck.battles),groups=matchupData(deck.battles);
    const font=(weight,size)=>`${weight} ${size}px Inter, "Segoe UI", sans-serif`;
    ctx.textBaseline="top";ctx.textAlign="left";
    let y=48;
    ctx.font=font(800,13);ctx.fillStyle=theme.accent;ctx.fillText("DECKTRACKER",pad,y+2);
    ctx.font=font(700,13);ctx.fillStyle=theme.muted;ctx.textAlign="right";ctx.fillText(t("deckSummary"),W-pad,y+2);ctx.textAlign="left";
    y+=32;ctx.strokeStyle=theme.border;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(W-pad,y);ctx.stroke();y+=28;
    const record=`${s.win}${t("winInitial")} / ${s.draw}${t("drawInitial")} / ${s.loss}${t("lossInitial")} · ${s.total} ${t("matches")}`;
    const started=`${t("started")} ${dateText(deck.startedAt)}`;
    const finished=`${t("finished")} ${dateText(deck.finishedAt)}`;
    if(deckImg){
      const imgSize=168,textX=pad+28+imgSize+24,textW=W-pad-28-textX;
      ctx.font=font(800,34);const nameLines=wrapLines(ctx,deck.name,textW);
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
      ctx.font=font(800,40);const nameLines=wrapLines(ctx,deck.name,inner-48);
      const blockH=32+nameLines.length*48+14+22+8+22+8+22+28;
      ctx.fillStyle=theme.surface;fillRound(ctx,pad,y,inner,blockH,16);
      let ty=y+32;ctx.fillStyle=theme.text;ctx.font=font(800,40);ty+=drawLines(ctx,nameLines,pad+24,ty,48)+14;
      ctx.fillStyle=theme.accent;ctx.font=font(600,15);ctx.fillText(record,pad+24,ty);ty+=22+8;
      ctx.fillStyle=theme.muted;ctx.font=font(500,14);ctx.fillText(started,pad+24,ty);ty+=22+8;ctx.fillText(finished,pad+24,ty);
      y+=blockH;
    }
    y+=gap;
    const items=[[t("total"),String(s.total),theme.text],[t("winRate"),s.winRate.toFixed(1)+"%",theme.win],[t("drawRate"),s.drawRate.toFixed(1)+"%",theme.draw],[t("lossRate"),s.lossRate.toFixed(1)+"%",theme.loss],[t("streak"),String(s.maxStreak),theme.accent]];
    const cardGap=12,cardW=(inner-cardGap*4)/5;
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
    const sections=[{title:t("best"),items:groups.best,kind:"best",empty:t("noData")},{title:t("reliable"),items:groups.reliable,kind:"reliable",empty:t("noReliable")},{title:t("worst"),items:groups.worst,kind:"worst",empty:t("noWorst")}];
    const sectionLayouts=sections.map(section=>{
      if(!section.items.length){ctx.font=font(500,14);return {section,rows:[],empty:wrapLines(ctx,section.empty,inner-48)};}
      const rows=section.items.map(item=>{
        const value=section.kind==="worst"?item.lossScore:item.rate;
        const extra=section.kind==="reliable"?` · ${t("score")}: ${item.score.toFixed(1)}%`:section.kind==="worst"?` · ${t("score")}: ${item.lossScore.toFixed(1)}%`:"";
        const rate=`${value.toFixed(1)}%`,detail=`${item.total} ${t("matches")}${extra}`;
        ctx.font=font(800,15);const rateW=ctx.measureText(rate).width;
        ctx.font=font(700,15);const name=wrapLines(ctx,item.name,inner-rateW-110);
        ctx.font=font(500,13);const meta=wrapLines(ctx,detail,inner-76);
        return {name,rate,meta,h:14+name.length*20+4+meta.length*18+12};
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
        ctx.fillStyle=theme.muted;ctx.font=font(500,13);drawLines(ctx,row.meta,pad+38,sy+12+row.name.length*20+4,18);
        sy+=row.h+(rowIndex<layout.rows.length-1?8:0);
      });
      if(index<sections.length-1){sy+=22;ctx.strokeStyle=theme.border;ctx.beginPath();ctx.moveTo(pad+24,sy);ctx.lineTo(W-pad-24,sy);ctx.stroke();sy+=22;}
    });
    y+=matchH+32;
    ctx.fillStyle=theme.muted;ctx.font=font(500,12);ctx.textAlign="center";ctx.fillText("DeckTracker",W/2,y);ctx.textAlign="left";
    return y+16;
  }
  function renderStatsPng(deck,deckImg){
    const theme=exportTheme(),scratch=document.createElement("canvas").getContext("2d");
    const height=Math.ceil(paintStatsCard(scratch,deck,deckImg,theme)+48),dpr=2,W=1080;
    const canvas=document.createElement("canvas");canvas.width=W*dpr;canvas.height=height*dpr;
    const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    ctx.fillStyle=theme.bg;ctx.fillRect(0,0,W,height);paintStatsCard(ctx,deck,deckImg,theme);return canvas.toDataURL("image/png");
  }
  async function exportStats(){
    const deck=state.finished.find(d=>d.id===currentSummaryId);if(!deck)return;
    const button=$("exportStatsButton");if(button.disabled)return;button.disabled=true;
    try{
      await document.fonts.ready;
      let deckImg=null;if(deck.image){try{deckImg=await loadImg(deck.image);}catch(e){deckImg=null;}}
      const url=renderStatsPng(deck,deckImg),a=document.createElement("a");
      const slug=(deck.name.trim()||"deck").replace(/[<>:"/\\|?*\u0000-\u001F]/g,"").replace(/\s+/g,"-").slice(0,80);
      a.href=url;a.download=`${slug||"deck"}-stats.png`;document.body.appendChild(a);a.click();a.remove();showToast(t("exportToast"));
    }catch(e){showToast(t("exportError"));}
    finally{button.disabled=false;}
  }
  init();
})();