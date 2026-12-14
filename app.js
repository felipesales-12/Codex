const $=s=>document.querySelector(s), dialog=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),ic=i=>icons[i]||'',b=(i,t,a,c='')=>'<button class="'+c+'" onclick="'+a+'" aria-label="'+esc(t||a)+'">'+ic(i)+t+'</button>', line=(a,c)=>'<div class="line">'+a+c+'</div>'
const formats=[
['Detalhes em foco','0–2 s: comece em macro na textura do cabedal. 2–5 s: deslize a câmera pelas costuras até a sola. 5–8 s: recue para revelar o par em três quartos, com luz lateral suave e fundo de estúdio monocromático.'],
['Em movimento','0–2 s: enquadre o calçado de perfil junto ao chão. 2–6 s: acompanhe dois passos naturais de uma pessoa adulta em uma calçada clara, com câmera estabilizada. 6–8 s: pause no momento em que o pé toca o chão e mostre a lateral.'],
['Estilo urbano','0–3 s: mostre o par no primeiro plano de uma escada de concreto ao pôr do sol. 3–6 s: faça um movimento baixo em arco, com a cidade desfocada ao fundo. 6–8 s: termine com o produto centralizado e uma sombra longa.'],
['Giro de estúdio','0–2 s: revele a silhueta com luz de recorte. 2–7 s: gire lentamente a base em 90 graus sobre um fundo neutro, mantendo a câmera fixa. 7–8 s: segure o plano mais fiel à foto.'],
['Do alto','0–3 s: filme de cima o par sobre um tecido de cor complementar. 3–6 s: mova a câmera em diagonal, aproximando-se do acabamento. 6–8 s: volte ao quadro inicial para criar um loop contínuo.'],
['Luz e sombra','0–2 s: uma faixa de luz de janela atravessa o fundo. 2–5 s: a luz alcança o par estático e destaca o relevo. 5–8 s: aproxime a lente do perfil com foco preciso e reflexos naturais.']]
const examples=['Nike Free RN','Vans Old Skool','Nike Air Force','Puma Suede','Sneaker Pastel','Nike Air Max','Nike Run'].map((name,id)=>({id,name,info:['Vermelho • Corrida','Vinho • Casual','Preto • Urbano','Caramelo • Casual','Rosa • Casual','Branco e laranja','Verde • Corrida'][id],photo:id+'.jpg'}))
const titles=['Início','Modelos','Calendário','Biblioteca','Histórico'],navIcons=['layout-dashboard','layers-3','calendar-days','library','history']
const today=()=>Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000),date=(d,opt)=>new Date(d*86400000).toLocaleDateString('pt-BR',{timeZone:'UTC',...opt}),short=d=>date(d,{weekday:'short',day:'2-digit',month:'short'}).replaceAll('.','').replace(',','').replace(' de ',' '),mod=(n,k)=>(n%k+k)%k
let day=today(),page=0,offset=0,timer,cloud=null,db,state,auth,api,lock=false
const empty=()=>({models:[],start:day,posts:{},saved:[],demo:day})
const models=()=>state.models.length?state.models:examples
function plan(d){
const list=models(),n=d-(state.models.length?state.start:state.demo),m=list[mod(n,list.length)],f=mod(n,formats.length)
return {m,f,d}}
function generate(m,f){return 'Crie um vídeo vertical 9:16 de 8 segundos para Reels, em estilo publicitário realista. Use a foto anexada de '+m.name+(m.info?' ('+m.info+')':'')+' como referência. Preserve exatamente as cores, a forma, os materiais, a sola e as marcas visíveis.\n\n'+formats[f][1]+'\n\nMantenha o mesmo produto em todos os quadros. Sem deformações, textos sobrepostos ou logotipos extras. Use som ambiente discreto, sem narração.'}
function msg(s){clearTimeout(timer);$('output').textContent=s;timer=setTimeout(()=>$('output').textContent='',4000)}
function modal(t,h){$('#box').innerHTML=line('<h2>'+esc(t)+'</h2>',b('x','','dialog.close()','bare'))+h+'<p class="error" role="alert"></p>';if(!dialog.open)dialog.showModal()}
function fail(s){if(dialog.open)$('.error').textContent=s;else msg(s)}
function read(){return new Promise((resolve,reject)=>{let r=db.transaction('data').objectStore('data').get('local');r.onsuccess=()=>resolve(r.result);r.onerror=reject})}
function write(v){return new Promise((resolve,reject)=>{let t=db.transaction('data','readwrite');t.objectStore('data').put(v,'local');t.oncomplete=resolve;t.onabort=reject})}
async function save(change,notice){
if(lock)return;lock=true
try{let next=structuredClone(state);change(next)
if(cloud){let batch=api.writeBatch(cloud.db),ref=id=>api.doc(cloud.db,'users',cloud.uid,'studio',id)
for(let m of state.models)if(!next.models.some(x=>x.id===m.id))batch.delete(ref(m.id))
for(let m of next.models)if(!state.models.some(x=>JSON.stringify(x)===JSON.stringify(m)))batch.set(ref(m.id),m)
batch.set(ref('index'),{...next,models:next.models.map(m=>m.id)});await batch.commit()}
else await write(next)
state=next;dialog.close();render();msg(notice)
}catch(e){fail('Não foi possível salvar. Confira a conexão, as regras do Firebase ou o espaço disponível.')}finally{lock=false}}
function go(i){page=i;offset=0;render();window.scrollTo(0,0)}
function card(m,a,sub,d){return '<button class="card" onclick="'+a+'"><img src="'+esc(m.photo)+'" alt="'+esc(m.name)+'">'+(d?'<span class="date">'+short(d)+'</span>':'')+'<div><h3>'+esc(m.name)+'</h3><p>'+esc(sub)+'</p></div></button>'}
const done=d=>state.posts[d]&&state.posts[d].id===plan(d).m.id
function render(){
$('nav').innerHTML=titles.map((v,i)=>b(navIcons[i],v,'go('+i+')',i===page?'on':'')).join('')
$('footer').innerHTML=b('cloud',cloud?'Conectado':'Modo local','account()')+b('settings-2','Minha conta','account()')
$('header').innerHTML='<div><h1>'+['Visão geral','Meus modelos','Calendário','Biblioteca de prompts','Histórico'][page]+'</h1><p>'+[date(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase()),'Cadastre os calçados da sua loja.','Planeje seus próximos vídeos.','Edite e copie seus roteiros.','Vídeos marcados como publicados.'][page]+'</p></div><div class="row">'+b('plus','Novo modelo','edit()','black')+b('user-round','','account()','avatar')+'</div>'
let {m,f}=plan(day),html='',demo=!state.models.length?'<div class="row muted footnote">Exemplos de demonstração.'+b('','Adicionar meu primeiro modelo','edit()','link')+'</div>':''
if(page===0){
html='<div class="hero '+(m.id===0?'':'custom')+'"><img src="'+esc(m.photo)+'" alt="'+esc(m.name)+'"><div class="feature"><div class="tag">'+ic('sparkles')+' SUGESTÃO DO DIA</div><h2>'+esc(m.name)+'</h2><p>'+esc(m.info)+'</p><div class="row details"><span class="row">'+ic('clapperboard')+formats[f][0]+'</span><span class="row">'+ic('clock-3')+'8 s</span><span class="row">'+ic('smartphone')+'9:16</span></div><div class="row actions">'+b('sparkles','Ver prompt','detail(day)')+b('circle-check',done(day)?'Publicado ✓':'Marcar publicado','mark(day)','outline')+'</div></div></div>'+line('<h2>Próximos vídeos</h2>','<div class="row">'+(offset?b('chevron-left','','shiftDays(-4)'):'')+b('chevron-right','','shiftDays(4)')+'</div>').replace('class="line"','class="line between"')+'<div class="cards">'+Array.from({length:4},(_,i)=>{let d=day+1+i+offset,{m,f}=plan(d);return card(m,'detail('+d+')',formats[f][0],d)}).join('')+'</div>'+demo
}else if(page===1)html=state.models.length?'<div class="cards">'+state.models.map((m,i)=>card(m,'edit('+i+')',m.info||'Editar modelo')).join('')+'</div>': '<article class="center"><h2>Seu catálogo está vazio</h2><p>Adicione uma foto e o nome do primeiro calçado.</p>'+b('plus','Cadastrar modelo','edit()','primary')+'</article>'
else if(page===2)html=line('<h2>'+short(day+offset)+' — '+short(day+offset+6)+'</h2>','<div class="row">'+(offset?b('chevron-left','','shiftDays(-7)'):'')+b('chevron-right','','shiftDays(7)')+'</div>')+'<br><div class="list">'+Array.from({length:7},(_,i)=>{let d=day+offset+i,{m,f}=plan(d);return '<article class="row"><img class="thumb" src="'+esc(m.photo)+'"><div class="fill"><small>'+short(d)+'</small><h3>'+esc(m.name)+'</h3><p class="muted">'+formats[f][0]+'</p></div>'+b(done(d)?'check':'arrow-right','Prompt','detail('+d+')')+'</article>'}).join('')+'</div>'+demo
else if(page===3){let list=[...state.saved,...models().flatMap(m=>formats.map(([t],f)=>({title:m.name+' • '+t,text:generate(m,f)})))];window.library=list;html='<input type="search" placeholder="Buscar por modelo ou estilo" aria-label="Buscar prompts" oninput="filterList(this.value)"><br><div class="list">'+list.map((s,i)=>'<article><small>'+(i<state.saved.length?'SALVO POR VOCÊ':'GERADO')+'</small><h3>'+esc(s.title)+'</h3><p>'+esc(s.text)+'</p><div class="row">'+b('copy','Copiar','copyText(library['+i+'].text)')+b('pencil','Editar','changePrompt('+i+')')+(i<state.saved.length?b('trash-2','','removePrompt('+i+')','bare'):'')+'</div></article>').join('')+'</div><p id="none" hidden>Nenhum prompt encontrado.</p>'}
else html='<div class="list">'+(Object.keys(state.posts).reverse().map(d=>'<article>'+line('<div><small>'+short(+d)+'</small><h3>'+esc(state.posts[d].name)+'</h3><p>'+state.posts[d].style+'</p></div>',b('','Desfazer','unmark('+d+')'))+'</article>').join('')||'<article class="center">Nenhum vídeo marcado como publicado.</article>')+'</div>'
$('section').innerHTML=html}
function shiftDays(n){offset+=n;render()}
function filterList(v){let n=0;document.querySelectorAll('article').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(v.toLowerCase());if(!a.hidden)n++});$('#none').hidden=!!n}
function mark(d){if(done(d))return unmark(d);let {m,f}=plan(d);save(s=>s.posts[d]={id:m.id,name:m.name,style:formats[f][0]},'Publicação registrada')}
function unmark(d){save(s=>delete s.posts[d],'Registro removido')}
async function copyText(s){try{await navigator.clipboard.writeText(s);if(dialog.open)$('#copy').textContent='Copiado!';else msg('Prompt copiado')}catch{fail('Selecione o texto e copie manualmente.')}}
function detail(d,f=plan(d).f){let m=plan(d).m;modal(m.name,'<p>'+short(d)+' • 8 s • Vertical 9:16</p><label>Estilo do vídeo<select onchange="detail('+d+',+this.value)">'+formats.map(([t],i)=>'<option value="'+i+'" '+(f===i?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+editor(generate(m,f))+'<p>Ao gerar o vídeo, anexe a foto do calçado junto com o prompt.</p>');$('#save').onclick=()=>savePrompt(m.name+' • '+formats[f][0])}
function editor(t){return '<label>Prompt editável<textarea id="promptText" rows="10" maxlength="4000">'+esc(t)+'</textarea></label><div class="row"><button id="copy" onclick="copyText($(\'#promptText\').value)">'+ic('copy')+'Copiar</button><button class="primary" id="save">Salvar na biblioteca</button></div>'}
function changePrompt(i){let p=library[i];modal(p.title,editor(p.text));$('#save').onclick=()=>savePrompt(p.title,i)}
function savePrompt(title,i){let text=$('#promptText').value.trim();if(!text)return fail('Informe o texto.');save(s=>{if(i<s.saved.length)s.saved[i]={title,text};else s.saved.unshift({title,text})},'Prompt salvo')}
function removePrompt(i){if(confirm('Excluir este prompt salvo?'))save(s=>s.saved.splice(i,1),'Prompt excluído')}
function edit(i){
let m=state.models[i],photo=m?.photo
modal(m?'Editar modelo':'Novo modelo','<form><label>Foto do calçado<input type="file" accept="image/jpeg,image/png,image/webp" '+(m?'':'required')+'></label><img class="preview" '+(photo?'src="'+photo+'"':'hidden')+'><label>Nome do modelo<input required maxlength="60" id="name" placeholder="Ex. Tênis Aurora" value="'+esc(m?.name)+'"></label><label>Cor e detalhes<input id="info" maxlength="90" value="'+esc(m?.info)+'" placeholder="Ex. Bege, couro, sola alta"></label><button class="black">Salvar modelo</button></form>'+(m?b('trash-2','Excluir modelo','removeModel('+i+')','link'):''))
$('input[type=file]').onchange=async e=>{let file=e.target.files[0];if(!file)return;photo=null;$('form button').disabled=true
try{let img=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.min(1,1100/Math.max(img.width,img.height));c.width=img.width*k;c.height=img.height*k;let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.82);if(photo.length>900000)photo=c.toDataURL('image/jpeg',.55);$('.preview').src=photo;$('.preview').hidden=false;$('.error').textContent=''}catch{fail('Escolha outra foto JPG, PNG ou WebP.')}finally{if($('form button'))$('form button').disabled=false}}
$('form').onsubmit=e=>{e.preventDefault();let name=$('#name').value.trim(),info=$('#info').value.trim();if(!photo||photo.length>900000||!name)return fail('Informe o nome e uma foto válida de tamanho menor.');let item={id:m?.id||crypto.randomUUID(),name,info,photo};save(s=>{if(m)s.models[i]=item;else{if(!s.models.length){s.start=day;s.posts={}}s.models.push(item)}},'Modelo salvo. Prompts disponíveis na biblioteca.')}
}
function removeModel(i){if(confirm('Remover o modelo e seus prompts automáticos? Os prompts salvos manualmente serão mantidos.'))save(s=>s.models.splice(i,1),'Modelo excluído')}
function account(){
if(cloud)return modal('Minha conta','<p>'+esc(auth.currentUser.email)+'</p><p>Dados salvos no Firebase.</p>'+b('log-out','Sair','logout()','black'))
modal('Minha conta','<p>Modo local. Os dados ficam neste navegador. Ao entrar no Firebase, você verá o catálogo da conta.</p><form><label>E-mail<input id="email" type="email" required autocomplete="username"></label><label>Senha<input id="pass" type="password" minlength="8" required autocomplete="current-password"></label><details '+(!localStorage.passoConfig?'open':'')+'><summary>Configurar Firebase</summary><label>Configuração pública do app Web (JSON)<textarea id="config" placeholder=\'{"apiKey":"…","projectId":"…","appId":"…"}\'>'+esc(localStorage.passoConfig)+'</textarea></label><p>Use um projeto com e-mail e senha habilitados e regras privadas no Firestore. Nunca insira chaves privadas.</p></details><button class="black">Entrar</button><button value="new">Criar conta</button></form>')
$('form').onsubmit=async e=>{e.preventDefault();let email=$('#email').value.trim(),password=$('#pass').value,create=e.submitter.value==='new'
try{let c=JSON.parse($('#config').value.replace(/([,{]\s*)(\w+)\s*:/g,'$1"$2":').replace(/,\s*}/g,'}'));if(!c.apiKey||!c.projectId||!c.appId||c.private_key||!/^[-a-z0-9]+$/.test(c.projectId))throw Error()
localStorage.passoConfig=JSON.stringify({apiKey:c.apiKey,projectId:c.projectId,appId:c.appId,authDomain:c.projectId+'.firebaseapp.com'})
await connect(email,password,create)}catch(e){fail(e.code?'Não foi possível acessar a conta. Confira o login e as permissões do Firebase. '+e.code:'Confira a configuração pública do Firebase e a conexão.')}}}
async function connect(email,password,create){
let c=JSON.parse(localStorage.passoConfig),base='https://www.gstatic.com/firebasejs/11.10.0/firebase-', [core,a,fire]=await Promise.all(['app','auth','firestore'].map(n=>import(base+n+'.js'))),app=core.initializeApp(c,c.projectId)
api=fire;auth=a.getAuth(app);await auth.authStateReady()
if(email)await (create?a.createUserWithEmailAndPassword:a.signInWithEmailAndPassword)(auth,email,password)
if(!auth.currentUser)return
let uid=auth.currentUser.uid,db=fire.getFirestore(app),docs=await fire.getDocs(fire.collection(db,'users',uid,'studio')),data={};docs.forEach(doc=>data[doc.id]=doc.data())
let next=data.index||empty();next.models=next.models.map(id=>data[id]).filter(Boolean)
if(!data.index){if(state.models.length&&confirm('Copiar os modelos locais e prompts para a nova conta?'))next=structuredClone(state)
let batch=fire.writeBatch(db);for(let m of next.models)batch.set(fire.doc(db,'users',uid,'studio',m.id),m)
batch.set(fire.doc(db,'users',uid,'studio','index'),{...next,models:next.models.map(m=>m.id)});await batch.commit()}
state=next;cloud={db,uid};dialog.close();go(0)}
async function logout(){await auth.signOut();location.reload()}
let request=indexedDB.open('passoStudio',1)
request.onupgradeneeded=()=>request.result.createObjectStore('data')
request.onsuccess=async()=>{db=request.result;state=await read();if(!state){state=empty();await write(state)}render();if(localStorage.passoConfig)try{await connect()}catch{msg('Firebase indisponível. Modo local ativo.')}}
request.onerror=()=>msg('Ative o armazenamento do navegador para continuar.')
setInterval(()=>{if(day!==today()&&!dialog.open){day=today();go(0)}},30000)
