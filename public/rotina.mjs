import {familia,inicial,dia,hora,estado,avancar,salvarMedicamento} from './agenda.mjs';

const key='minha-medicacao.rotina.1';
let s;try{s=JSON.parse(localStorage.getItem(key))||inicial()}catch{s=inicial()}
let tela=s.boas?'Hoje':'Bem-vinda', passo=0, escolhido=null, ultimo=null, data=dia(s.agora), draft, msg='';
let trilha=[];
const app=document.querySelector('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={pill:'M9 15 15 9 M8 20a5.66 5.66 0 0 1-4-9l7-7a5.66 5.66 0 0 1 8 8l-7 7a5.66 5.66 0 0 1-4 1 M8 8l8 8',clock:'M12 8v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',check:'m4 12 5 5L20 6',later:'M3 12a9 9 0 1 0 3-7 M3 3v6h6 M12 7v6l3 2',minus:'M5 12h14',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 8-3 10h18c0-2-3-3-3-10 M10 21h4',home:'m3 10 9-7 9 7 M5 9v12h14V9 M10 21v-7h4v7',calendar:'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16',settings:'M4 7h7m4 0h5M4 17h3m4 0h9 M11 4v6M7 14v6',back:'m14 5-7 7 7 7',family:'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4a4 4 0 0 1 0 7m2 5a4 4 0 0 1 2 4',phone:'M5 3h3l2 5-2 2a14 14 0 0 0 6 6l2-2 5 2v3a2 2 0 0 1-2 2C10 20 4 14 3 5z'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(a,t,cls='',i='')=>'<button type="button" data-a="'+a+'" class="'+cls+'">'+(i?icon(i):'')+esc(t)+'</button>';
const tipos=['Próximo','Chegou a hora','Tomada relatada','Adiado','Sem confirmação'],icons=['clock','bell','check','later','minus'];
const badge=o=>{let e=estado(o,s.agora),n=tipos.indexOf(e);return '<span class="badge s'+n+'">'+icon(icons[n])+e+'</span>'};
const itens=d=>s.itens.filter(o=>dia(o.t)===d).sort((a,b)=>a.t-b.t);
const date=d=>new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long',timeZone:'UTC'}).format(d*86400000);
const item=()=>s.itens.find(o=>o.id===escolhido);
const card=b=>'<section class="card">'+b+'</section>';
const rows=arr=>arr.map(o=>'<div class="row"><strong>'+hora(o.t)+'</strong><div><h3>'+esc(o.nome)+'</h3><p>'+esc(o.dose)+'</p>'+badge(o)+(o.relato!==null?'<p>Relato às '+hora(o.relato)+'</p>':o.adiado!==null?'<p>Aviso às '+hora(o.adiado)+'</p>':'')+'</div></div>').join('')||'<p>Nenhum horário neste dia.</p>';
const tabs={'Hoje':'home','Remédios':'pill','Histórico':'calendar','Ajustes':'settings'};
function persist(){localStorage.setItem(key,JSON.stringify(s))}
function go(t){trilha.push(tela);tela=t;msg='';render()}
function home(){trilha=[];tela='Hoje';render()}
function volta(){if(tela==='Cadastro'&&passo>0){capturar();passo--}else if(tela==='Bem-vinda'&&passo>0)passo--;else tela=trilha.pop()||(s.boas?'Hoje':'Bem-vinda');msg='';render()}
function render(){
  document.documentElement.classList.toggle('big',s.grande);document.documentElement.classList.toggle('hc',s.contraste);
  let title=tela,sub='',body='',foot='';
  const back=trilha.length||passo>0&&['Bem-vinda','Cadastro'].includes(tela);
  if(tela==='Bem-vinda'){
    const titles=['Lembramos você na hora certa','Você avisa quando tomar','Sua família vê o que você avisou'];
    title=titles[passo];sub='Passo '+(passo+1)+' de 3';
    body=card('<div class="hero">'+icon(['bell','pill','family'][passo])+'<strong>'+['Seu horário','Seu registro','Sua família'][passo]+'</strong></div><p>'+['Veja seus medicamentos e os horários do dia em um só lugar.','Quando tocar em Já tomei, vamos guardar o horário do seu relato.','A família pode consultar o relato. Sem confirmação, a ingestão continua indeterminada.'][passo]+'</p>')+btn('letra',s.grande?'Usar letra padrão':'Aumentar letra');
    foot=btn('proximo',passo===2?'Ver meu dia':'Continuar','primary');
  }else if(tela==='Hoje'){
    title='Olá, '+familia.pessoa+'!';sub=date(dia(s.agora))+' • '+hora(s.agora)+' · Demonstração';
    const hoje=itens(dia(s.agora)),o=hoje.find(v=>estado(v,s.agora)==='Chegou a hora')||hoje.filter(v=>['Próximo','Adiado'].includes(estado(v,s.agora))).sort((a,b)=>(a.adiado??a.t)-(b.adiado??b.t))[0];
    if(o){escolhido=o.id;body='<section class="card major">'+badge(o)+'<div class="split"><div><h2>'+esc(o.nome)+'</h2><p>'+esc(o.dose)+'</p></div><strong class="time">'+hora(o.adiado??o.t)+'</strong></div>'+btn('lembrete','Ver lembrete','','bell')+'</section>';if(estado(o,s.agora)==='Chegou a hora')foot=btn('confirmar','Já tomei','primary','check')}
    body+=card('<h2>Horários de hoje</h2>'+rows(hoje.filter(x=>x!==o)))+btn('familia','Minha família','dark','family');
    if(ultimo){foot=btn('desfazer','Desfazer último relato');}
  }else if(tela==='Lembrete'||tela==='Confirmar relato'){
    const o=item();title=tela==='Lembrete'?'Seu lembrete':'Você tomou o remédio?';sub='Horário previsto · '+hora(o.t);
    body=card(badge(o)+'<h2>'+esc(o.nome)+'</h2><p>'+esc(o.dose)+' · '+esc(o.forma)+'</p><p>'+esc(o.nota)+'</p>');
    foot=tela==='Lembrete'?btn('confirmar','Já tomei','primary')+btn('adiar','Adiar 10 minutos'):btn('sim','Sim, tomei','primary','check')+btn('voltar','Ainda não');
  }else if(tela==='Remédios'){
    title='Meus remédios';sub='Medicamentos e horários cadastrados';
    body=card(s.meds.map(m=>'<div class="row">'+icon('pill')+'<div><h3>'+esc(m.nome)+' · '+esc(m.dose)+'</h3><p>'+esc(m.forma)+'</p><p>'+esc(m.horas.join(' e '))+'</p></div></div>').join(''))+btn('editar','Escolher remédio para editar');foot=btn('adicionar','Adicionar remédio','primary');
  }else if(tela==='Escolher remédio'){
    body=card('<label>Medicamento<select id="med">'+s.meds.map(m=>'<option value="'+esc(m.id)+'">'+esc(m.nome)+'</option>').join('')+'</select></label>');foot=btn('abrir-edicao','Editar','primary');
  }else if(tela==='Cadastro'){
    title=['Qual é o medicamento?','Quais são os horários?','Confira os dados'][passo];sub='Passo '+(passo+1)+' de 3';
    const campo=(k,t)=>'<label>'+t+'<input id="'+k+'" value="'+esc(draft[k])+'"></label>';
    body=card([campo('nome','Nome')+campo('dose','Dose')+campo('forma','Forma do medicamento'),campo('horarios','Horários (ex.: 08:00, 20:00)')+campo('nota','Observação opcional'),'<h2>'+esc(draft.nome)+'</h2><p>'+esc(draft.dose)+' · '+esc(draft.forma)+'</p><p>'+esc(draft.horarios)+'</p><p>'+esc(draft.nota)+'</p>'][passo]);foot=btn('cad-next',passo===2?'Salvar medicamento':'Continuar','primary');
  }else if(tela==='Histórico'){
    const hoje=dia(s.agora),week=s.itens.filter(o=>dia(o.t)>hoje-7&&o.t<=s.agora),r=week.filter(o=>o.relato!==null).length,p=week.filter(o=>estado(o,s.agora)==='Sem confirmação').length;
    sub='Seus registros por dia';body=card('<h2>Últimos sete dias</h2><p>Você avisou que tomou em '+r+' horários. '+p+' ficaram sem confirmação.</p>')+card('<label>Dia do histórico<select id="data">'+Array.from({length:hoje-Math.min(...s.itens.map(o=>dia(o.t)),hoje)+1},(_,i)=>'<option value="'+(hoje-i)+'" '+(data===hoje-i?'selected':'')+'>'+date(hoje-i)+'</option>').join('')+'</select></label>'+rows(itens(data)))+card('<h2>Como ler</h2><p>O horário do relato mostra quando você tocou em Já tomei. Sem confirmação indica que falta um relato.</p>');
  }else if(tela==='Família'){
    title='Minha família';sub='Prévia no seu aparelho';const tel=familia.telefone.replace(/[^+0-9]/g,'');
    body=card('<h2>'+esc(familia.contato)+'</h2><p>Contato da família</p>'+(tel?'<a class="call" href="tel:'+tel+'">Ligar para '+esc(familia.contato)+'</a>':btn('ligar','Ligar para '+familia.contato,'dark','phone')))+card('<h2>O que a família vê</h2>'+itens(dia(s.agora)).map(o=>'<div class="row"><div><strong>'+esc(o.nome)+' · '+hora(o.t)+'</strong><p>'+(o.relato!==null?familia.pessoa+' avisou que tomou às '+hora(o.relato):esc(estado(o,s.agora))+' neste horário')+'</p></div></div>').join(''));
  }else if(tela==='Ajustes'){
    body=card('<h2>Leitura</h2>'+btn('letra',s.grande?'Usar letra padrão':'Aumentar letra')+btn('contraste',s.contraste?'Usar contraste padrão':'Ativar contraste alto'))+btn('demo','Som e demonstração'); 
  }else if(tela==='Demonstração'){
    sub='Relógio fictício · '+date(dia(s.agora))+' às '+hora(s.agora);
    body=card('<label>Volume do alerta<input id="volume" type="range" min="0" max="100" value="'+s.volume+'"></label>'+btn('som','Ouvir exemplo'))+card(btn('avancar','Avançar 10 minutos')+btn('reiniciar','Reiniciar demonstração'));
  }else if(tela==='Reiniciar'){
    title='Recomeçar a demonstração?';body=card('<p>Os relatos e medicamentos deste exemplo voltarão ao início.</p>');foot=btn('reset','Sim, recomeçar','primary')+btn('voltar','Cancelar');
  }
  const nav=tela in tabs?'<nav aria-label="Seções">'+Object.entries(tabs).map(([t,i])=>t===tela?'<span aria-current="page">'+icon(i)+t+'</span>':btn('tab-'+t,t,'',i)).join('')+'</nav>':'';
  const cabVoltar=back && !(tela in tabs)?btn('voltar','Voltar','','back'):'';
  app.innerHTML='<header><div class="split"><div class="brand">'+icon('pill')+'Minha medicação</div>'+cabVoltar+'</div><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(sub)+'</p></header><div class="content">'+(msg?card('<p>'+esc(msg)+'</p>'):'')+body+'</div>'+(foot||nav?'<footer>'+foot+nav+'</footer>':'');
}
function capturar(){for(const el of app.querySelectorAll('input:not([type=range])'))draft[el.id]=el.value.trim()}
app.addEventListener('change',e=>{if(e.target.id==='data'){data=Number(e.target.value);render()}if(e.target.id==='volume'){s.volume=Number(e.target.value);persist()}});
app.addEventListener('click',e=>{
  const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
  if(a.startsWith('tab-')){trilha=[];tela=a.slice(4);if(tela==='Histórico')data=dia(s.agora);msg='';render()}
  else switch(a){
    case 'voltar':volta();break;
    case 'proximo':if(passo===2){s.boas=true;passo=0;home()}else{passo++;render()}break;
    case 'letra':s.grande=!s.grande;render();break;
    case 'contraste':s.contraste=!s.contraste;render();break;
    case 'lembrete':go('Lembrete');break;
    case 'confirmar':go('Confirmar relato');break;
    case 'sim':if(item()?.relato===null){item().relato=s.agora;ultimo=item().id}msg='Você avisou que tomou às '+hora(s.agora)+'.';home();break;
    case 'desfazer':{const o=s.itens.find(v=>v.id===ultimo);if(o)o.relato=null;ultimo=null;msg='Relato desfeito.';home();break}
    case 'adiar':item().adiado=Math.max(s.agora,item().t)+10;msg='Novo aviso às '+hora(item().adiado)+'.';home();break;
    case 'familia':go('Família');break;
    case 'ligar':msg='Contato de demonstração. A ligação é simulada.';render();break;
    case 'demo':go('Demonstração');break;
    case 'avancar':avancar(s,10);ultimo=null;msg='Relógio avançado para '+hora(s.agora)+'.';home();break;
    case 'som':{const ctx=new AudioContext(),osc=ctx.createOscillator(),g=ctx.createGain();osc.connect(g);g.connect(ctx.destination);g.gain.value=s.volume/500;osc.frequency.value=660;osc.start();osc.stop(ctx.currentTime+.3);osc.onended=()=>ctx.close();break}
    case 'reiniciar':go('Reiniciar');break;
    case 'reset':s=inicial();trilha=[];ultimo=null;passo=0;tela='Bem-vinda';msg='';render();break;
    case 'editar':go('Escolher remédio');break;
    case 'adicionar':case 'abrir-edicao':{const m=a==='adicionar'?{id:crypto.randomUUID(),nome:'',dose:'',forma:'',horas:[],nota:''}:s.meds.find(x=>x.id===document.querySelector('#med').value);draft={...m,horarios:m.horas.join(', ')};passo=0;go('Cadastro');break}
    case 'cad-next':{capturar();if(passo===0&&(!draft.nome||!draft.dose||!draft.forma)){msg='Preencha nome, dose e forma.'}
      else if(passo===1&&!draft.horarios.split(',').every(h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h.trim()))){msg='Use horas e minutos, por exemplo 08:00, 20:00.'}
      else if(passo<2){passo++;msg=''}else{const {horarios,...m}=draft;m.horas=[...new Set(horarios.split(',').map(h=>h.trim()))].sort();salvarMedicamento(s,m);passo=0;trilha=[];tela='Remédios';msg='Medicamento salvo.'}render();break}
  }
  persist();document.querySelector('#anuncio').textContent=msg;app.querySelector('h1')?.focus({preventScroll:true});
});
render();
