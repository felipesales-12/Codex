const $=s=>document.querySelector(s), dialog=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),ic=i=>icons[i]||'',b=(i,t,a,c='')=>'<button class="'+c+'" onclick="'+a+'" aria-label="'+esc(t||a)+'">'+ic(i)+t+'</button>', line=(a,c)=>'<div class="line">'+a+c+'</div>'
const formats=[
['Detalhes em foco','0–2 s: comece em macro na textura do cabedal. 2–5 s: deslize a câmera pelas costuras até a sola. 5–8 s: recue para revelar o par em três quartos, com luz lateral suave e fundo de estúdio monocromático.'],
['Em movimento','0–2 s: enquadre o calçado de perfil junto ao chão. 2–6 s: acompanhe dois passos naturais de uma pessoa adulta em uma calçada clara, com câmera estabilizada. 6–8 s: pause no momento em que o pé toca o chão e mostre a lateral.'],
['Estilo urbano','0–3 s: mostre o par no primeiro plano de uma escada de concreto ao pôr do sol. 3–6 s: faça um movimento baixo em arco, com a cidade desfocada ao fundo. 6–8 s: termine com o produto centralizado e uma sombra longa.'],
['Giro de estúdio','0–2 s: revele a silhueta com luz de recorte. 2–7 s: gire lentamente a base em 90 graus sobre um fundo neutro, mantendo a câmera fixa. 7–8 s: segure o plano mais fiel à foto.'],
['Do alto','0–3 s: filme de cima o par sobre um tecido de cor complementar. 3–6 s: mova a câmera em diagonal, aproximando-se do acabamento. 6–8 s: volte ao quadro inicial para criar um loop contínuo.'],
['Luz e sombra','0–2 s: uma faixa de luz de janela atravessa o fundo. 2–5 s: a luz alcança o par estático e destaca o relevo. 5–8 s: aproxime a lente do perfil com foco preciso e reflexos naturais.']]
formats.forEach(row=>row.push(4))
for(let i=0;i<6;i++)collection.forEach((group,k)=>formats.push([group[i][0],group[i][2],k,group[i]]))
const examples=['Nike Free RN','Vans Old Skool','Nike Air Force','Puma Suede','Sneaker Pastel','Nike Air Max','Nike Run'].map((name,id)=>({id,name,info:['Vermelho • Corrida','Vinho • Casual','Preto • Urbano','Caramelo • Casual','Rosa • Casual','Branco e laranja','Verde • Corrida'][id],photo:id+'.jpg'}))
const titles=['Início','Modelos','Calendário','Biblioteca','Histórico'],navIcons=['layout-dashboard','layers-3','calendar-days','library','history']
const today=()=>Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000),date=(d,opt)=>new Date(d*86400000).toLocaleDateString('pt-BR',{timeZone:'UTC',...opt}),short=d=>date(d,{weekday:'short',day:'2-digit',month:'short'}).replaceAll('.','').replace(',','').replace(' de ',' '),mod=(n,k)=>(n%k+k)%k
const isLibrary=()=>['#biblioteca','#videos','#imagens'].includes(location.hash)
let imageMode=location.hash==='#imagens'
let day=today(),page=isLibrary()?3:0,offset=0,timer,cloud=null,db,state,auth,api,lock=false
const empty=()=>({models:[],start:day,posts:{},saved:[],demo:day})
const models=()=>state.models.length?state.models:examples
function plan(d){
const list=models(),n=d-(state.models.length?state.start:state.demo)
const previous=d<today()?state.posts[d]:null
const m=(previous&&list.find(x=>x.id===previous.id))||list[mod(n,list.length)]
const recorded=previous&&previous.id===m.id?formats.findIndex(row=>row[0]===previous.style):-1
const f=recorded>=0?recorded:pickFormat(m,n,list.length)
return {m,f,d}}
function pickFormat(m,n,count){
 const index=mod(n,count), round=Math.floor(n/count)
 const name=(m.name+' '+(m.info||'')).toLowerCase()
 const available=groups.map((g,k)=>formats.map((row,f)=>({row,f})).filter(({row})=>row[2]===k).filter(({row})=>{
 if(row[0]==='Laço em detalhe')return /cadar[cç]o/.test(name)
 if(row[0]==='Tira da sandália')return /sand[aá]lia/.test(name)&&/velcro|fecho de contato/.test(name)
 if(row[0]==='Abrir e fechar o zíper')return /bota/.test(name)&&/z[ií]per/.test(name)
 return true
 }))
 const options=available[mod(index+round,groups.length)]
 return options[mod(Math.floor(round/groups.length)+index,options.length)].f
}
function generate(m,f,motion=false){if(formats[f][3])return makeText(m,formats[f][3],motion)
return 'Crie um vídeo vertical 9:16 de 8 segundos para Reels, em estilo publicitário realista. Use a foto anexada de '+m.name+(m.info?' ('+m.info+')':'')+' como referência. Preserve exatamente as cores, a forma, os materiais, a sola e as marcas visíveis.\n\n'+formats[f][1]+'\n\nMantenha o mesmo produto em todos os quadros. Sem deformações, textos sobrepostos ou logotipos extras. Use som ambiente discreto, sem narração.'}
function msg(s){clearTimeout(timer);$('output').textContent=s;timer=setTimeout(()=>$('output').textContent='',4000)}
dialog.addEventListener('close',()=>{if(!dialog.open)dialog.querySelectorAll('video').forEach(v=>v.pause())})
function modal(t,h){$('#box').innerHTML=line('<h2>'+esc(t)+'</h2>',b('x','','dialog.close()','bare'))+h+'<p class="error" role="alert"></p>';if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function fail(s){if(dialog.open)$('.error').textContent=s;else msg(s)}
function read(){return new Promise((resolve,reject)=>{let r=db.transaction('data').objectStore('data').get('local');r.onsuccess=()=>resolve(r.result);r.onerror=reject})}
function write(v){return new Promise((resolve,reject)=>{let t=db.transaction('data','readwrite');t.objectStore('data').put(v,'local');t.oncomplete=resolve;t.onabort=reject})}
async function save(change,notice){
if(lock)return;lock=true
try{let next=structuredClone(state);change(next)
if(cloud)await cloud.write(next)
else await write(next)
state=next;dialog.close();render();msg(notice)
}catch(e){fail(e.message==='conflict'?'Há alterações em outro aparelho. Atualize em Minha conta.':'Não foi possível salvar. Confira a conexão, as regras do Firebase ou o espaço disponível.')}finally{lock=false}}
function go(i){if(i===3||isLibrary())history.replaceState(null,'',location.pathname+location.search+(i===3?(imageMode?'#imagens':'#videos'):''));page=i;offset=0;render();window.scrollTo(0,0)}
function card(m,a,sub,d){return '<button class="card" onclick="'+a+'"><img src="'+esc(m.photo)+'" alt="'+esc(m.name)+'">'+(d?'<span class="date">'+short(d)+'</span>':'')+'<div><h3>'+esc(m.name)+'</h3><p>'+esc(sub)+'</p></div></button>'}
const done=d=>state.posts[d]&&state.posts[d].id===plan(d).m.id
function render(){
$('nav').innerHTML=titles.map((v,i)=>b(navIcons[i],v,'go('+i+')',i===page?'on':'')).join('')
$('footer').innerHTML=b('cloud',cloud?'Conectado':'Modo local','account()')+b('settings-2','Minha conta','account()')
$('header').innerHTML='<div><h1>'+['Visão geral','Meus modelos','Calendário','Biblioteca de prompts','Histórico'][page]+'</h1><p>'+[date(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase()),'Cadastre os calçados da sua loja.','Planeje seus próximos vídeos.','Escolha o calçado e copie um prompt de vídeo ou imagem.','Vídeos marcados como publicados.'][page]+'</p></div><div class="row">'+b('plus','Novo modelo','edit()','black')+b('user-round','','account()','avatar')+'</div>'
let {m,f}=plan(day),html='',demo=!state.models.length?'<div class="row muted footnote">Exemplos de demonstração.'+b('','Adicionar meu primeiro modelo','edit()','link')+'</div>':''
if(page===0){
html='<div class="hero '+(m.id===0?'':'custom')+'"><img src="'+esc(m.photo)+'" alt="'+esc(m.name)+'"><div class="feature"><div class="tag">'+ic('sparkles')+' HOJE · MODELO PARA POSTAR</div><h2>'+esc(m.name)+'</h2><p>'+esc(m.info)+'</p><div class="row details"><span class="row">'+ic('clapperboard')+formats[f][0]+'</span><span class="row">'+ic('clock-3')+'8 s</span><span class="row">'+ic('smartphone')+'9:16</span></div><div class="row actions">'+b('sparkles','Ver prompt','detail(day)')+b('circle-check',done(day)?'Publicado ✓':'Marcar publicado','mark(day)','outline')+'</div></div></div>'+'<div class="neighbors">'+neighbor(day-1,'Ontem')+neighbor(day+1,'Amanhã')+'</div>'+demo
}else if(page===1)html=state.models.length?'<div class="cards">'+state.models.map((m,i)=>card(m,'edit('+i+')',m.info||'Editar modelo')).join('')+'</div>': '<article class="center"><h2>Seu catálogo está vazio</h2><p>Adicione uma foto e o nome do primeiro calçado.</p>'+b('plus','Cadastrar modelo','edit()','primary')+'</article>'
else if(page===2)html=line('<h2>'+short(day+offset)+' — '+short(day+offset+6)+'</h2>','<div class="row">'+(offset?b('chevron-left','','shiftDays(-7)'):'')+b('chevron-right','','shiftDays(7)')+'</div>')+'<br><div class="list">'+Array.from({length:7},(_,i)=>{let d=day+offset+i,{m,f}=plan(d);return '<article class="row"><img class="thumb" src="'+esc(m.photo)+'"><div class="fill"><small>'+short(d)+'</small><h3>'+esc(m.name)+'</h3><p class="muted">'+formats[f][0]+'</p></div>'+b(done(d)?'check':'arrow-right','Prompt','detail('+d+')')+'</article>'}).join('')+'</div>'+demo
else if(page===3)html=libraryView()
else html='<div class="list">'+(Object.keys(state.posts).reverse().map(d=>'<article>'+line('<div><small>'+short(+d)+'</small><h3>'+esc(state.posts[d].name)+'</h3><p>'+state.posts[d].style+'</p></div>',b('','Desfazer','unmark('+d+')'))+'</article>').join('')||'<article class="center">Nenhum vídeo marcado como publicado.</article>')+'</div>'
$('section').innerHTML=html;if(page===3)showLibrary()}
function neighbor(d,label){
 const {m,f}=plan(d),post=d<day?state.posts[d]:null
 const missing=post&&post.id!==m.id
 const sub=post?'Publicado · '+post.style:formats[f][0]
 return '<button class="neighbor" onclick="'+(missing?'go(4)':'detail('+d+')')+'">'+(missing?ic('history'):'<img src="'+esc(m.photo)+'" alt="">')+'<div><small>'+label+' · '+short(d)+'</small><h3>'+esc(post?post.name:m.name)+'</h3><p>'+esc(sub)+'</p></div>'+ic('chevron-right')+'</button>'
}
function shiftDays(n){offset+=n;render()}
function mark(d){if(done(d))return unmark(d);let {m,f}=plan(d);save(s=>s.posts[d]={id:m.id,name:m.name,style:formats[f][0]},'Publicação registrada')}
function unmark(d){save(s=>delete s.posts[d],'Registro removido')}
async function copyText(s){try{await navigator.clipboard.writeText(s);if(dialog.open)$('#copy').textContent='Copiado!';else msg('Prompt copiado')}catch{fail('Selecione o texto e copie manualmente.')}}
function editor(t){return '<label>Prompt editável<textarea id="promptText" rows="10" maxlength="4000">'+esc(t)+'</textarea></label><div class="row"><button id="copy" onclick="copyText($(\'#promptText\').value)">'+ic('copy')+'Copiar</button><button class="primary" id="save">Salvar na biblioteca</button></div>'}
function changePrompt(i){let p=state.saved[i];modal(p.title,sampleForSaved(p)+editor(p.text));$('#save').onclick=()=>savePrompt(p.title,i,p.kind)}
function savePrompt(title,i,kind="video",exampleId){let text=$('#promptText').value.trim();if(!text)return fail('Informe o texto.');imageMode=kind==='image';filterGroup=5;query='';save(s=>{if(i<s.saved.length)s.saved[i]={...s.saved[i],title,text,kind};else s.saved.unshift({title,text,kind,exampleId})},'Prompt salvo')}
function removePrompt(i){if(confirm('Excluir este prompt salvo?'))save(s=>s.saved.splice(i,1),'Prompt excluído')}
function edit(i){
let m=state.models[i],photo=m?.photo
modal(m?'Editar modelo':'Novo modelo','<form><label>Foto do calçado<input type="file" accept="image/jpeg,image/png,image/webp" '+(m?'':'required')+'></label><img class="preview" '+(photo?'src="'+photo+'"':'hidden')+'><label>Nome do modelo<input required maxlength="60" id="name" placeholder="Ex. Tênis Aurora" value="'+esc(m?.name)+'"></label><label>Cor e detalhes<input id="info" maxlength="90" value="'+esc(m?.info)+'" placeholder="Ex. Bege, couro, sola alta"></label><button class="black">Salvar modelo</button></form>'+(m?b('trash-2','Excluir modelo','removeModel('+i+')','link'):''))
$('input[type=file]').onchange=async e=>{let file=e.target.files[0];if(!file)return;photo=null;$('form button').disabled=true
try{let img=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.min(1,1100/Math.max(img.width,img.height));c.width=img.width*k;c.height=img.height*k;let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.82);if(photo.length>900000)photo=c.toDataURL('image/jpeg',.55);$('.preview').src=photo;$('.preview').hidden=false;$('.error').textContent=''}catch{fail('Escolha outra foto JPG, PNG ou WebP.')}finally{if($('form button'))$('form button').disabled=false}}
$('form').onsubmit=e=>{e.preventDefault();let name=$('#name').value.trim(),info=$('#info').value.trim();if(!photo||photo.length>900000||!name)return fail('Informe o nome e uma foto válida de tamanho menor.');let item={id:m?.id||crypto.randomUUID(),name,info,photo};save(s=>{if(m)s.models[i]=item;else{if(!s.models.length){s.start=day;s.posts={}}s.models.push(item)}},'Modelo salvo. Prompts disponíveis na biblioteca.')}
}
function removeModel(i){if(confirm('Remover o modelo e seus prompts automáticos? Os prompts salvos manualmente serão mantidos.'))save(s=>s.models.splice(i,1),'Modelo excluído')}
let user=null
const fb=PassoFirebase
function account(){
if(user){
modal('Minha conta','<p>'+esc(user.email)+'</p>'+(cloud?'<p>Catálogo conectado ao Firebase.</p>':'<p>Login confirmado. A sincronização está pendente. Por enquanto, os dados ficam neste navegador.</p><p><a target="_blank" rel="noopener" href="https://console.firebase.google.com/project/postduct/database/postduct-default-rtdb/rules">Abrir regras do Firebase</a> · <a target="_blank" href="https://github.com/felipesales-12/Codex/blob/passo-studio/database.rules.json">Ver regras</a></p>')+b('refresh-cw',cloud?'Atualizar da nuvem':'Tentar sincronizar','syncAccount()','black')+b('log-out','Sair','logout()'))
return}
modal('Entrar na conta','<p>Use sua conta do Passo Studio para sincronizar os modelos e prompts.</p><form><label>E-mail<input id="email" type="email" required autocomplete="username"></label><label>Senha<input id="pass" type="password" required autocomplete="current-password"></label><button class="black">Entrar</button></form>'+b('','Redefinir senha','resetPassword()','link')+'<p>O modo local guarda dados apenas neste navegador.</p>')
$('form').onsubmit=async e=>{e.preventDefault();let btn=$('form button');btn.disabled=true;btn.textContent='Entrando…'
try{user=await fb.login($('#email').value.trim(),$('#pass').value);await syncAccount()}
catch(e){fail(e.code==='auth/invalid-credential'?'Confira o e-mail e a senha.':'Falha no login. Confira a conexão e tente novamente.');btn.disabled=false;btn.textContent='Entrar'}}}
async function resetPassword(){
let el=$('#email');if(!el.reportValidity())return
try{await fb.reset(el.value.trim());fail('Confira seu e-mail para redefinir a senha.')}catch{fail('Não foi possível solicitar a redefinição. Tente novamente.')}}
async function syncAccount(auto=false){
if(lock||!user)return
lock=true
if(!auto)modal('Sincronização','<p>Conferindo acesso ao catálogo…</p>')
try{
let store=fb.store(user.uid),remote=await store.read()
if(!remote){
let hasLocal=state.models.length||state.saved.length||Object.keys(state.posts).length
remote=hasLocal&&confirm('Importar o catálogo e os prompts deste navegador para a sua conta?')?state:empty()
await store.write(remote)}
state=remote;cloud=store;dialog.close();go(auto?page:0);msg('Dados sincronizados com o Firebase')}
catch(e){render();if(!auto){account();fail(/permission|denied/i.test(e.message)?'O banco recusou o acesso. Confira as regras e tente novamente.':'Não foi possível sincronizar. Verifique a conexão.')}else msg('Falha na sincronização. Modo local ativo.')}
finally{lock=false}}
async function logout(){await fb.logout();location.reload()}
let request=indexedDB.open('passoStudio',1)
request.onupgradeneeded=()=>request.result.createObjectStore('data')
request.onsuccess=async()=>{db=request.result;state=await read();if(!state){state=empty();await write(state)}render();try{user=await fb.ready();if(user)await syncAccount(true)}catch{msg('Modo local ativo.')}}
request.onerror=()=>msg('Ative o armazenamento do navegador para continuar.')
setInterval(()=>{if(day!==today()&&!dialog.open){day=today();if(page===0||page===2)go(page)}},30000)

let filterGroup=-1,chosenId,query=''
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function libraryView(){
 const list=models()
 if(!list.some(m=>m.id===chosenId))chosenId=plan(day).m.id
 const switcher='<div class="mediaSwitch" role="group" aria-label="Tipo de prompt">'+['Vídeos','Imagens'].map((label,i)=>'<button aria-pressed="'+(imageMode===Boolean(i))+'" onclick="switchMedia('+i+')">'+ic(i?'image-plus':'clapperboard')+label+'<span>'+(i?photos.length:formats.length)+'</span></button>').join('')+'</div>'
 return switcher+'<div class="controls"><label>Calçado'+(!state.models.length?' de exemplo':'')+'<select id="modelChoice" onchange="chooseShoe(+this.value)">'+list.map((m,i)=>'<option value="'+i+'" '+(chosenId===m.id?'selected':'')+'>'+esc(m.name)+'</option>').join('')+'</select></label><label>Buscar prompt<input type="search" id="query" placeholder="Ex. caixa, perfil, jeans" value="'+esc(query)+'" oninput="findScene(this.value)"></label></div><div id="tabs" class="row"></div><div id="tools" class="line"></div><div id="tips"></div><div id="results"></div>'
}
function switchMedia(i){
 imageMode=Boolean(i);filterGroup=-1;query='';go(3)
}
window.addEventListener('hashchange',()=>{
 if(!state)return
 dialog.close()
 if(isLibrary())switchMedia(location.hash==='#imagens')
 else if(page===3)go(0)
})
function setGroup(k){filterGroup=k;query='';$('#query').value='';showLibrary()}
function showLibrary(){
 const m=models().find(m=>m.id===chosenId)||models()[0]
 const categories=imageMode?photoGroups:groups
 const saved=state.saved.map((p,i)=>({...p,i})).filter(p=>(p.kind==='image')===imageMode)
 const items=imageMode?photos:formats
 let list=filterGroup===5?saved:items.map((row,f)=>({row,f,title:row[0],text:imageMode?photoPrompt(m,row):generate(m,f)})).filter(p=>filterGroup===-1||p.row[2]===filterGroup).sort((a,b)=>a.row[2]-b.row[2])
 list=list.filter(p=>clean(p.title+' '+p.text+' '+(p.row?categories[p.row[2]]:'')).includes(clean(query)))
 window.library=list
 $('#modelChoice').disabled=filterGroup===5;$('#tabs').innerHTML=['Todos',...categories,'Salvos ('+saved.length+')'].map((t,i)=>b('',t,'setGroup('+(i-1)+')',filterGroup===i-1?'black':'')).join('')
 $('#tools').innerHTML='<strong aria-live="polite">'+list.length+(list.length===1?' prompt':' prompts')+'</strong><div class="row">'+(imageMode?'':b('library','Fontes','references()','bare'))+b('download','Baixar TXT','downloadText()','bare')+'</div>'
 $('#tools button:last-child').disabled=!list.length
 $('#tips').innerHTML=!imageMode&&filterGroup===3?'<article class="advice">'+esc(caution)+b('video','Como filmar testes reais','realTests()','link')+'</article>':filterGroup===5?'<p>Suas edições salvas de todos os calçados.</p>':''
 if(list.length)$('#tips').innerHTML+='<p class="exampleNote">Exemplos de referência. O produto e a cena podem variar. '+(imageMode?'Toque na foto para ampliar.':'Toque na capa para assistir sem áudio.')+'</p>'
 $('#results').innerHTML=list.map((p,i)=>{
 if(!p.row)return '<article class="withSample">'+thumbnail(savedIndex(p),imageMode,p.i)+'<h3>'+esc(p.title)+'</h3><p>'+esc(p.text)+'</p><div class="row">'+b('copy','Copiar','copyText(library['+i+'].text)')+b('pencil','Editar','changePrompt('+p.i+')')+b('trash-2','','removePrompt('+p.i+')','bare')+'</div></article>'
 const [title,action,k,row]=p.row
 if(imageMode)return '<article class="script">'+thumbnail(p.f,imageMode)+'<small>'+photoGroups[k]+' · '+row+'</small><h3>'+esc(title)+'</h3><p>'+esc(action)+'</p><div class="row">'+b('image-plus','Ver prompt','openPhoto('+p.f+')','black')+b('copy','Copiar','copyText(library['+i+'].text)')+'</div></article>'
 return '<article class="script">'+thumbnail(p.f,imageMode)+'<small>'+groups[k]+' · 8 s</small><h3>'+esc(title)+'</h3><p>'+esc(row?row[1]:action)+'</p><div class="row">'+b('clapperboard','Ver prompt','openScene('+p.f+')','black')+b('copy','Copiar','copyText(library['+i+'].text)')+'</div></article>'
 }).join('')||'<article>Nenhum prompt encontrado. '+(filterGroup===5?'Abra um prompt e clique em “Salvar na biblioteca”.':'Tente outra busca.')+'</article>'
}
function references(){
 modal('Fontes e exemplos','<p>Os 24 roteiros em português são adaptações originais para vídeos de 8 segundos. Consulte os exemplos e guias usados na pesquisa.</p><ol>'+sources.map(([t,url])=>'<li><a target="_blank" rel="noopener" href="'+url+'">'+t+'</a></li>').join('')+'</ol>')
}
function realTests(){modal('Como filmar testes reais','<p>Use estas instruções com material gravado. Preserve os resultados originais na edição.</p>'+shoots.map(([t,s])=>'<h3>'+t+'</h3><p>'+s+'</p>').join(''))}
function downloadText(){
 const text=library.map(p=>[p.title,p.row?(imageMode?photoGroups:groups)[p.row[2]]:'',imageMode?'':p.row?.[3]?.[4]||'',!imageMode&&p.row?.[2]===3?caution:'',p.text].filter(Boolean).join('\n\n')).join('\n\n──────────\n\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));link.download=imageMode?'Passo-Studio-imagens.txt':'Passo-Studio-videos.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
function detail(d,f=plan(d).f,motion=false){openScene(f,motion,d)}
function openScene(f,motion=false,d=null){
 const m=d===null?models().find(x=>x.id===chosenId):plan(d).m
 const [title,action,k,row]=formats[f]
 const choose=groups.map((g,idx)=>'<optgroup label="'+g+'">'+formats.map(([t,_,kind],i)=>idx===kind?'<option value="'+i+'" '+(f===i?'selected':'')+'>'+t+'</option>':'').join('')+'</optgroup>').join('')
 const modes=row?'<div class="row modes">'+b('','Cena completa','openScene('+f+',false,'+d+')',motion?'':'black')+b('','Só movimento','openScene('+f+',true,'+d+')',motion?'black':'')+'</div>':''
 const hint=motion?'Use uma imagem inicial que já mostre a cena. Configure 8 s e 9:16 no gerador.':row?row[4]:'Anexe a foto do calçado no gerador de vídeo.'
 modal(m.name,'<p>'+(d===null?'':short(d)+' · ')+groups[k]+' · 8 s · 9:16</p><label>Estilo do vídeo<select onchange="openScene(+this.value,false,'+d+')">'+choose+'</select></label>'+sample(f,false,false)+modes+'<p>'+esc(hint)+'</p>'+(k===3?'<p class="advice">'+caution+'</p>':'')+editor(generate(m,f,motion)))
 $('#save').onclick=()=>savePrompt(m.name+' • '+title+(motion?' • Movimento':''),undefined,'video',f)
 dialog.scrollTop=0
}
function findScene(text){query=text;showLibrary()}
function chooseShoe(i){chosenId=models()[i].id;showLibrary()}
function openPhoto(f){
 const m=models().find(x=>x.id===chosenId)
 const row=photos[f]
 modal(row[0],'<p>'+esc(m.name)+' · '+photoGroups[row[2]]+' · '+row[3]+'</p>'+sample(f,true,false)+'<p>Anexe a foto do calçado ao usar este prompt no gerador de imagens.</p>'+editor(photoPrompt(m,row)))
 $('#save').onclick=()=>savePrompt(m.name+' • '+row[0],undefined,'image',f)
 dialog.scrollTop=0
}
function savedIndex(p){
 const items=p.kind==='image'?photos:formats
 if(Number.isInteger(p.exampleId)&&items[p.exampleId])return p.exampleId
 return items.findIndex(row=>p.title.endsWith(' • '+row[0])||p.title.endsWith(' • '+row[0]+' • Movimento'))
}
function sampleForSaved(p){
 const f=savedIndex(p)
 return f>=0?sample(f,p.kind==='image',false):''
}
function samplePath(f,pic){return 'exemplos/'+(pic?'foto':'video')+f}
function thumbnail(f,pic,index=-1){
 if(f<0)return ''
 const title=(pic?photos:formats)[f][0],url=samplePath(f,pic)
 const label=pic?'Ampliar foto':f===25?'Ver animação':'Ver vídeo'
 return '<a class="sampleCover" href="'+url+(pic?'.jpg':'.mp4')+'" aria-label="'+label+' • '+esc(title)+'" onclick="event.preventDefault();viewSample('+f+','+pic+','+index+')"><img loading="lazy" decoding="async" src="'+url+'.jpg" alt="'+esc(title)+'"><span>'+ic(pic?'image-plus':'play')+label+'</span></a>'
}
function sample(f,pic,expanded){
 const info=sampleCredits[pic?'image':'video'][f],url=samplePath(f,pic),title=(pic?photos:formats)[f][0]
 const credit=info=>info.url?'<a href="'+esc(info.url)+'" target="_blank" rel="noopener">'+esc(info.by)+' · Pexels</a>':'Animação · Passo Studio'
 const source=info.extra?credit(info.extra)+' · '+credit(info):credit(info)
 const asset=pic?'<img src="'+url+'.jpg" alt="Exemplo de '+esc(title)+'">':'<video controls playsinline muted '+(expanded?'autoplay loop':'preload="none"')+' poster="'+url+'.jpg" src="'+url+'.mp4" aria-label="Referência visual de '+esc(title)+'"></video>'
 return '<figure class="example '+(expanded?'expanded':'')+'">'+asset+'<figcaption>'+source+'</figcaption></figure>'+(expanded?'<p>'+esc(info.hint||'Referência de composição. Use a foto do seu calçado ao gerar a imagem.')+'</p>':'')
}
function viewSample(f,pic,index){
 const items=pic?photos:formats
 const saved=filterGroup===5?library.find(p=>p.i===index):null
 const action=saved?'changePrompt('+saved.i+')':(pic?'openPhoto(':'openScene(')+f+')'
 modal(items[f][0],sample(f,pic,true)+b('sparkles','Ver prompt',action,'black'))
}
