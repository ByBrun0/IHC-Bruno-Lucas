export const familia = { pessoa:'Dona Maria', contato:'José', telefone:'' };
export const medicamentos = [
  {id:'los',nome:'Losartana',dose:'50 mg',forma:'Comprimido oval',horas:['08:00'],nota:''},
  {id:'aas',nome:'AAS',dose:'100 mg',forma:'Comprimido redondo',horas:['12:00'],nota:''},
  {id:'met',nome:'Metformina',dose:'850 mg',forma:'Comprimido oval',horas:['20:00'],nota:''}
];
export const inicio = Date.UTC(2026,11,2,8)/60000;
export const dia = t=>Math.floor(t/1440);
export const hora = t=>new Date(t*60000).toISOString().slice(11,16);
export function gerar(m,d) {
  return m.horas.map(h=>{
    const [hh,mm]=h.split(':').map(Number), t=d*1440+hh*60+mm;
    return {...m,id:m.id+'@'+t,med:m.id,t,relato:null,adiado:null};
  });
}
export function inicial(){
  const itens=[];
  for(let d=dia(inicio)-6;d<=dia(inicio);d++) for(const m of medicamentos){
    for(const o of gerar(m,d)){
      if(d<dia(inicio) && (d+m.nome.length)%4!==0) o.relato=o.t+4;
      itens.push(o);
    }
  }
  return {agora:inicio,itens,meds:structuredClone(medicamentos),grande:false,contraste:false,volume:50,boas:false};
}
export function estado(o,t){
  if(o.relato!==null)return 'Tomada relatada';
  if(o.adiado!==null && t<o.adiado)return 'Adiado';
  const alvo=o.adiado??o.t;
  if(t<alvo)return 'Próximo';
  return t<alvo+10?'Chegou a hora':'Sem confirmação';
}
export function avancar(s,min){
  const antes=dia(s.agora);s.agora+=min;
  for(let d=antes+1;d<=dia(s.agora);d++) for(const m of s.meds)s.itens.push(...gerar(m,d));
}
export function salvarMedicamento(s,m){
  const ix=s.meds.findIndex(x=>x.id===m.id);
  if(ix<0)s.meds.push(m);else s.meds[ix]=m;
  s.itens=s.itens.filter(o=>o.med!==m.id || o.t<=s.agora || o.relato!==null || o.adiado!==null);
  for(const o of gerar(m,dia(s.agora)))if(o.t>=s.agora && !s.itens.some(x=>x.id===o.id))s.itens.push(o);
}
