const $=s=>document.querySelector(s),page=$('#page'),dialog=$('dialog')
const icons={
 inicio:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 historico:'M3 11a9 9 0 1 1 2 7 M3 4v7h6 M12 7v5l3 2',
 mapa:'M4 3h5v5H4z M15 3h5v5h-5z M9 16h6v5H9z M6 8v4h12V8 M12 12v4',
 robos:'M5 6h14l2 3v9l-2 2H5l-2-2V9z M12 6V2 M8 11v2 M16 11v2 M9 16h6',
 fases:'M3 21V4q4-3 9 0t9 0v10q-4 3-9 0t-9 0',
 recursos:'M2 6V4h8l2 3h10v13H2z',
 plano:'M4 3h16v18H4z M8 8h8 M8 12h8 M8 16h4',
 play:'M6 4l13 8-13 8z',right:'M9 5l7 7-7 7',arrow:'M6 18L18 6M7 6h11v11',
 layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5'}
const icon=n=>'<svg viewBox="0 0 24 24" fill="'+(n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'
const menus={inicio:'Visão geral',historico:'Versões',mapa:'Organograma',robos:'Robôs',fases:'Fases',recursos:'Recursos e licenças',plano:'Planejamento'}
const online='https://base-zero.sillymagnolia32.chatgpt.site/'
const main=builds.filter(v=>v.branch==='Principal').reverse(),latest=main[0]
const isPub=v=>v.old==='V37'
const status=v=>isPub(v)?'<span class="pill pub">Publicada</span>':'<span class="pill">Teste</span>'
const link=(url,title,other=false)=>'<a class="btn '+(other?'secondary':'')+'" href="'+url+'" target="_blank" rel="noopener">'+icon(other?'arrow':'play')+title+'</a>'
const panel=(title,body,act='')=>'<section class="panel"><div class="bar"><h2>'+title+'</h2>'+act+'</div>'+body+'</section>'
const jump=(url,text)=>'<a class="textlink" href="#'+url+'">'+text+' →</a>'
const intro=(title,desc)=>'<h1>'+title+'</h1><p>'+desc+'</p>'
const row=v=>'<button class="row" data-build="'+v.id+'"><span class="tag">'+v.id+'</span><span class="grow"><b>'+v.title+'</b><span class="sub">'+(v.old===v.id?'':v.old+' · ')+v.cat+'</span></span>'+status(v)+icon('right')+'</button>'
const rows=arr=>arr.map(row).join('')
const phase=(n,old='41.5')=>'builds/fase'+old+'.html?fase='+n
const phases=[
 ['Treinamento',100,0,'1 aliado','Duas levas de 50. Acerte o cartão 5 vezes para recrutar.'],
 ['Fase 1',180,1,'Nenhum','Um soldado. O chefão tem 76 HP.'],
 ['Fase 2',250,1,'2 aliados','20 acertos no cartão. Aos 175 abates, mais 50 acertos liberam o segundo aliado.'],
 ['Fase 3',250,2,'1 aliado','Aos 125 abates surge um chefe de 57 HP. O último tem 76 HP.'],
 ['Fase 4',200,1,'1 aliado','Robôs comuns com 4 a 6 HP e roxos com 9, 10 ou 12 HP.'],
 ['Fase 5 · Endurance',300,0,'Nenhum','Abaixo de 40 HP, por 30 s, velocidade inimiga −20%, potência +20% e dano à base de 5 HP.'],
 ['Fase 6 · Atlas',140,1,'Turbo','Atlas tem 100 HP. Duas ativações de 50 acertos, com 8 s de efeito e 10 s de recarga.']]
function home(){
 const shortcuts=phases.map(([name],i)=>'<a target="_blank" rel="noopener" href="'+phase(i)+'">'+name+icon('play')+'</a>').join('')
 return intro('Visão geral','Acompanhe as versões, teste a campanha e consulte os recursos do Base Zero.')+
 '<section class="hero"><span class="pill">Em teste · '+latest.id+'</span><h2>'+latest.title+'</h2><p>Original '+latest.old+' · Linha principal</p>'+link(latest.url+(latest.old==='V41.5'?'?fase=2&visual=dupla':''),'Testar versão')+'</section>'+
 '<div class="stats">'+[['Publicada','V37.0','V37 · Campanha original','layers',online],['Versões de teste',builds.length-1,'Inclui 7 experimentos de mira','historico','#historico'],['Robôs comuns','30 variações','10 classes · 3 subníveis','robos','#robos']].map(([label,value,desc,i,url])=>'<a class="stat" href="'+url+'" '+(url===online?'target="_blank" rel="noopener"':'')+'><div class="bar">'+label+icon(i)+'</div><strong>'+value+'</strong><span class="sub">'+desc+'</span></a>').join('')+'</div>'+
 '<div class="split">'+panel('Últimos testes',rows(main.slice(0,5)),jump('historico','Ver todos'))+panel('Teste rápido','<p>Abra uma fase na V37.8 sem alterar seu progresso.</p><div class="stage">'+shortcuts+'</div>'+jump('fases','Ver balanceamento'))+'</div>'
}
function historyPage(){
 const select=(id,opts)=>'<select id="'+id+'" aria-label="'+opts[0]+'">'+opts.map(x=>'<option>'+x+'</option>').join('')+'</select>'
 return intro('Versões','Pesquise pelo código antigo ou novo. Selecione uma versão para abrir a ficha e jogar.')+
 '<div class="filters"><input type="search" id="q" placeholder="Buscar V41.5, mira, robôs…" aria-label="Buscar versão">'+select('status',['Todos os status','Publicada','Teste'])+select('branch',['Todas as linhas','Principal','Experimentos','Legado'])+select('cat',['Categorias',...new Set(builds.map(v=>v.cat))])+'</div><p id="count"></p><div class="panel" id="matches"></div><p>Não há arquivos de V1 a V4 nem de V6 a V8 neste ambiente. V33, V34 e V35 são cópias idênticas.</p>'
}
function filter(){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const q=norm($('#q').value.trim())
 const list=[...main,...builds.filter(v=>v.branch==='Experimentos'),...builds.filter(v=>v.branch==='Legado').reverse()].filter(v=>norm([v.id,v.old,v.title,v.cat].join(' ')).includes(q)&&(!$('#status').selectedIndex||$('#status').value===(isPub(v)?'Publicada':'Teste'))&&['branch','cat'].every(k=>!$('#'+k).selectedIndex||$('#'+k).value===v[k]))
 $('#count').textContent=list.length+' de '+builds.length+' versões'
 $('#matches').innerHTML=rows(list)||'Nenhuma versão encontrada. Tente outro código ou categoria.'
}
function tree(){
 const exp=builds.filter(v=>v.branch==='Experimentos')
 return intro('Organograma','O primeiro número muda com uma mecânica nova. O segundo acompanha visual, áudio e balanceamento. O terceiro identifica correções.')+
 '<div class="grid">'+panel('Linha principal','<p>Da publicação aos testes mais recentes.</p><div class="tree">'+rows([...main].reverse())+'</div>')+
 panel('Experimentos de mira','<p>Da V37.4, a antiga V41, saiu o teste de centralização.</p>'+row(exp[0])+'<h3 class="flow">Ramo A · Arraste original</h3>'+row(exp[1])+'<h3 class="flow">Ramo B · Direção relativa</h3><div class="tree">'+rows(exp.slice(2))+'</div>')+
 panel('Como ler o histórico','<p>V37.0 corresponde ao arquivo publicado. Os novos códigos são apelidos. Cada ficha mantém o código original para restauração.</p><p>A linha principal inclui testes. Apenas a V37.0 está publicada.</p><p>A central mantém o histórico legado separado. A sequência numérica não garante que uma versão antiga descenda da anterior.</p>'+jump('historico','Consultar arquivos'))+'</div>'
}
function robots(){
 return intro('Catálogo de robôs','Escala conceitual de resistência. Os testes V1 e V2 mantêm o HP original da campanha.')+
 '<div class="filters">'+link('conceitos/robos.pdf','Guia visual em PDF',true)+link('conceitos/robos.csv','Tabela CSV',true)+link('builds/v41.5.html?fase=2&visual=dupla','Comparar V1 e V2')+'</div>'+
 '<div class="grid">'+panel('Arte conceitual','<a target="_blank" href="classes.png"><img src="classes.png" alt="Dez classes de robôs comuns"></a>')+panel('Modelos em teste','<img src="conceitos/detail415.png" alt="Modelos V1 e V2 da V37.8">')+panel('Chefões','<p>Chefe padrão · 76 HP</p><p>Chefe intermediário da fase 3 · 57 HP</p><p>Atlas · 100 HP na fase 6</p>'+jump('fases','Abrir fases'))+'</div><div class="flow">'+panel('HP proposto por subnível','<div class="scroll"><table><tr><th>Classe</th><th>Cor</th><th>HEX</th><th>I</th><th>II</th><th>III</th></tr>'+bots.filter((_,i)=>i%3===0).map(([v,,color,hex],i)=>'<tr><td>'+v+'</td><td><span class="dot" style="background:'+hex+'"></span>'+color+'</td><td>'+hex+'</td>'+bots.slice(i*3,i*3+3).map(b=>'<td>'+b[1]+' · '+b[5]+' HP</td>').join('')+'</tr>').join('')+'</table></div>')+'</div>'
}
function levels(){
 return intro('Fases e balanceamento','Totais incluem chefões. As sessões de teste são independentes do progresso salvo.')+
 '<div class="filters"><label for="version">Testar com</label><select id="version"><option value="41.5">V37.8 · Robôs refinados</option><option value="37">V37.0 · Campanha publicada</option></select></div><div class="grid">'+phases.map(([name,num,boss,bonus,note],i)=>panel(name,'<span class="kicker">'+num+' inimigos · '+boss+' chefe(s)</span><p>'+bonus+'</p><p>'+note+'</p><a class="btn" data-stage="'+i+'" href="'+phase(i)+'" target="_blank">'+icon('play')+'Testar fase</a>')).join('')+'</div>'
}
function resources(){
 return intro('Recursos e licenças','Registro inicial dos arquivos usados no projeto. A revisão comercial completa continua pendente.')+
 '<div class="grid">'+panel('Áudio gravado','<span class="kicker">CC0 · kurt</span><p>Black Powder.wav, da coleção Gunshots. Quatro amostras editadas desde a V37.6.</p>'+link('https://opengameart.org/content/gunshots','Fonte',true)+' '+link('origem-audio.txt','Registro',true))+
 panel('Three.js','<span class="kicker">MIT</span><p>Biblioteca 3D da campanha. Conservar o aviso de direitos autorais e o texto da licença na distribuição.</p>'+link('builds/LICENSE','Texto da licença',true))+
 panel('Arte e modelos','<p>Imagens conceituais geradas para o projeto. Cenário e personagens construídos em código. Revisar os recursos finais antes do lançamento.</p>'+link('hero.png','Arte original',true))+
 panel('Backup do projeto','<p>Dev Center 1.1, cópias das 46 versões, originais e documentação. Exporte o planejamento do navegador separadamente.</p>'+link('base-zero-dev-center.zip','Baixar ZIP',true))+
 panel('Disparos e melhorias','<p>A barricada comporta três soldados. O disparo padrão causa 1 de dano. A Scope permanece experimental.</p>'+jump('mapa','Experimentos de mira'))+'</div>'
}
const key='basezero.plan.1'
let tasks=JSON.parse(localStorage.getItem(key)||'null')||['Avaliar os modelos V1 e V2','Avaliar o áudio gravado','Revisar o HP das 30 variações','Desenhar loja de pontos e melhorias','Retomar a Scope','Planejar próximos chefões'].map((title,i)=>({title,state:i<2?1:0}))
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function plan(){
 return intro('Planejamento','Ideias e decisões salvas neste navegador. Alterar uma tarefa não modifica o jogo.')+
 '<form class="filters"><input required maxlength="140" placeholder="Adicionar uma ideia…" aria-label="Nova ideia"><button class="btn">Adicionar</button><button type="button" id="export">Exportar JSON</button></form>'+panel('Melhorias',tasks.map(({title,state},i)=>'<div class="task"><span>'+escapeText(title)+'</span><select aria-label="Situação da ideia '+(i+1)+'" data-task="'+i+'">'+['Ideia','Em avaliação','Planejada','Concluída'].map((s,j)=>'<option '+(j===state?'selected':'')+'>'+s+'</option>').join('')+'</select><button aria-label="Excluir ideia" data-remove="'+i+'">×</button></div>').join('')||'Adicione a primeira ideia.')
}
function save(){localStorage.setItem(key,JSON.stringify(tasks));render()}
function render(){
 const route=location.hash.slice(1),k=Object.hasOwn(menus,route)?route:'inicio'
 $('nav').innerHTML=Object.entries(menus).map(([slug,title])=>(slug==='inicio'?'<label>Projeto</label>':slug==='robos'?'<label>Biblioteca</label>':slug==='plano'?'<label>Gestão</label>':'')+'<a class="'+(k===slug?'active':'')+'" href="#'+slug+'">'+icon(slug)+title+'</a>').join('')
 $('nav .active').scrollIntoView({block:'nearest',inline:'center'})
 $('#crumb').textContent='Base Zero   /   '+menus[k]
 page.innerHTML=({inicio:home,historico:historyPage,mapa:tree,robos:robots,fases:levels,recursos:resources,plano:plan})[k]()
 if(k==='historico'){filter();$('.filters').oninput=filter}
 if(k==='fases')$('#version').onchange=e=>document.querySelectorAll('[data-stage]').forEach(a=>a.href=phase(a.dataset.stage,e.target.value))
 if(k==='plano'){
  $('form').onsubmit=e=>{e.preventDefault();const title=$('input').value.trim();if(title){tasks.push({title,state:0});save()}}
  $('#export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(tasks,null,2)],{type:'application/json'}));a.download='base-zero-plano.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 }
}
page.onchange=e=>{if(e.target.hasAttribute('data-task')){tasks[e.target.dataset.task].state=e.target.selectedIndex;save()}}
page.onclick=e=>{
 const remove=e.target.closest('[data-remove]')
 if(remove&&confirm('Excluir esta ideia do planejamento?')){tasks.splice(+remove.dataset.remove,1);save()}
 const b=e.target.closest('[data-build]');if(!b)return
 const v=builds.find(v=>v.id===b.dataset.build),parent=builds.find(x=>x.id===v.parent)
 $('article').innerHTML=status(v)+'<h2>'+v.title+'</h2><div class="kicker">'+v.id+' · '+v.cat+'</div><p>Código original '+v.old+'<br>Linha '+v.branch+(parent?'<br>Referência anterior '+parent.id:'')+'</p><div class="filters">'+link(v.url,'Jogar '+v.id)+(isPub(v)?link(online,'Site publicado',true):'')+(parent?link(parent.url,'Comparar com '+parent.id,true):'')+'</div><details><summary>Identificação do arquivo original</summary><code>'+v.old.toLowerCase()+'.html<br>SHA-256<br>'+v.hash+'</code></details><p>O teste abre em outra aba. Para restaurar esta versão, informe o código original na conversa.</p>'
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
window.onhashchange=()=>{dialog.close();render();window.scrollTo(0,0)}
render()
