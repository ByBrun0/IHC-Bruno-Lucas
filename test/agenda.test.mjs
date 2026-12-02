import test from 'node:test';
import assert from 'node:assert/strict';
import {inicial,estado,avancar,dia,salvarMedicamento} from '../public/agenda.mjs';

test('o aviso adiado reutiliza a ocorrência e a ausência de relato fica neutra',()=>{
  const s=inicial(), o=s.itens.find(x=>x.t===s.agora);
  assert.equal(estado(o,s.agora),'Chegou a hora');
  o.adiado=s.agora+10;
  assert.equal(estado(o,s.agora),'Adiado');
  avancar(s,10);
  assert.equal(estado(o,s.agora),'Chegou a hora');
  o.relato=s.agora;
  assert.equal(estado(o,s.agora),'Tomada relatada');
  o.relato=null;
  avancar(s,10);
  assert.equal(estado(o,s.agora),'Sem confirmação');
});
test('editar horários preserva as ocorrências passadas e produz o novo dia',()=>{
  const s=inicial(), anteriores=structuredClone(s.itens.filter(o=>o.t<=s.agora));
  salvarMedicamento(s,{...s.meds[0],nome:'Novo nome',horas:['10:00','18:00']});
  assert.deepEqual(s.itens.filter(o=>o.t<=s.agora),anteriores);
  avancar(s,1440);
  assert.equal(s.itens.filter(o=>dia(o.t)===dia(s.agora)&&o.nome==='Novo nome').length,2);
  assert.equal(new Set(s.itens.map(o=>o.id)).size,s.itens.length);
});
