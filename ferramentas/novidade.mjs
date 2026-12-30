#!/usr/bin/env node
/* NEXUM · novidades automáticas (novidades.json)
   O arquivo novidades.json, publicado em rh.nexumdp.com.br, é a lista "Automáticas: o que mudou em cada atualização"
   do Painel do Dono > Novidades. Cada item aparece uma vez, numa janela, para os clientes do sistema escolhido:
     rh           = NEXUM RH (janela e botão Novidades; mostra as 15 mais novas)
     portal       = Portal do Colaborador
     recrutamento = Recrutamento e Seleção (janela ao entrar; até 5 de uma vez)
   O Painel do Dono pode esconder qualquer item (plataforma/novidadesOcultas).

   Ao publicar um recurso que serve aos clientes, acrescente a novidade no mesmo envio:
     node ferramentas/novidade.mjs --sistema rh --titulo "Recibo do 13º para assinar" --texto "Em Holerite > 13º, ..."
   Opções: --tag novidade|melhoria|correcao (padrão novidade), --planos essencial,profissional,empresa (só esses planos),
           --modulo recrutamento (no RH, só para quem tem o Recrutamento), --data 2026-12-23T09:00 (padrão: agora, horário de Brasília),
           --id texto-curto (padrão: tirado do título). Vários sistemas: --sistema rh,portal (o mesmo texto vale para os dois).
   Conferir o arquivo (o GitHub roda sozinho a cada envio):
     node ferramentas/novidade.mjs --conferir
   Regras: texto simples para o cliente, sem emojis, sem citar commits, arquivos ou nomes internos; nada interno da NEXUM
   (Painel do Dono, NEX, CRM, Equipe da NEXUM, Pedidos e Chat da equipe). */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ARQ = join(dirname(fileURLToPath(import.meta.url)), '..', 'novidades.json');
const SISTEMAS = ['rh', 'portal', 'recrutamento'], TAGS = ['novidade', 'melhoria', 'correcao'], PLANOS = ['essencial', 'profissional', 'empresa', 'pontolite', 'rhlite'];
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
const INTERNO = /\b(commit|\.js\b|\.html\b|firestore|tenants\/|Painel do Dono|NEX dono|Equipe da NEXUM|Chat da equipe|Pedidos da equipe)/i;

function args() {
  const a = process.argv.slice(2), o = {};
  for (let i = 0; i < a.length; i++) { if (!a[i].startsWith('--')) continue; const k = a[i].slice(2), v = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; o[k] = v; }
  return o;
}
const ler = () => JSON.parse(readFileSync(ARQ, 'utf8'));
const gravar = (d) => writeFileSync(ARQ, JSON.stringify(d, null, 1));
const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 5).join('-');
function agoraBrasilia() {
  const d = new Date(Date.now() - 3 * 3600e3);
  return d.toISOString().slice(0, 16);
}

function conferir(d) {
  const erros = [], ids = new Set();
  if (!d || !Array.isArray(d.itens)) return ['O arquivo precisa ter a lista "itens".'];
  d.itens.forEach((n, i) => {
    const q = `item ${i + 1} (${n && n.id || 'sem id'})`;
    if (!n || typeof n !== 'object') return erros.push(`${q}: não é um objeto.`);
    if (!n.id || typeof n.id !== 'string') erros.push(`${q}: falta o id.`);
    else if (ids.has(n.id)) erros.push(`${q}: id repetido.`); else ids.add(n.id);
    if (!n.em || isNaN(Date.parse(n.em))) erros.push(`${q}: data "em" inválida.`);
    if (!TAGS.includes(n.tag)) erros.push(`${q}: tag deve ser ${TAGS.join(', ')}.`);
    if (!Array.isArray(n.sistemas) || !n.sistemas.length || n.sistemas.some((s) => !SISTEMAS.includes(s))) erros.push(`${q}: sistemas deve ser ${SISTEMAS.join(', ')}.`);
    if (n.planos && (!Array.isArray(n.planos) || n.planos.some((p) => !PLANOS.includes(p)))) erros.push(`${q}: planos deve ser ${PLANOS.join(', ')}.`);
    if (!n.titulo || String(n.titulo).length < 4 || String(n.titulo).length > 120) erros.push(`${q}: título entre 4 e 120 letras.`);
    if (!n.texto || String(n.texto).length > 2000) erros.push(`${q}: texto vazio ou com mais de 2000 letras.`);
    if (EMOJI.test(`${n.titulo} ${n.texto}`)) erros.push(`${q}: tem emoji.`);
  });
  return erros;
}

const o = args();
const d = ler();
if (o.conferir) {
  const e = conferir(d);
  if (e.length) { console.error('novidades.json com problema:\n- ' + e.join('\n- ')); process.exit(1); }
  console.log(`novidades.json certo: ${d.itens.length} itens.`);
  process.exit(0);
}
if (!o.sistema || !o.titulo || !o.texto) {
  console.error('Uso: node ferramentas/novidade.mjs --sistema rh|portal|recrutamento --titulo "..." --texto "..." [--tag melhoria] [--planos profissional,empresa] [--modulo recrutamento] [--data 2026-12-23T09:00] [--id curto]\n      node ferramentas/novidade.mjs --conferir');
  process.exit(2);
}
const sistemas = String(o.sistema).split(',').map((s) => s.trim()).filter(Boolean);
const em = (String(o.data === true ? '' : o.data || '') || agoraBrasilia()).slice(0, 16) + ':00-03:00';
const n = { id: `auto-${em.slice(0, 10)}-${sistemas[0]}-${o.id && o.id !== true ? slug(o.id) : slug(o.titulo)}`, em, tag: o.tag && o.tag !== true ? o.tag : 'novidade', sistemas, titulo: String(o.titulo).trim(), texto: String(o.texto).trim() };
if (o.planos && o.planos !== true) n.planos = String(o.planos).split(',').map((s) => s.trim());
if (o.modulo === 'recrutamento') n.modulo = 'recrutamento';
if (INTERNO.test(`${n.titulo} ${n.texto}`)) console.warn('Aviso: o texto parece citar algo interno (arquivo, commit ou tela da NEXUM). Confira antes de publicar.');
const e = conferir({ itens: [n, ...d.itens] });
if (e.length) { console.error('Não gravei:\n- ' + e.join('\n- ')); process.exit(1); }
const pos = d.itens.findIndex((x) => Date.parse(x.em) < Date.parse(n.em));
d.itens.splice(pos < 0 ? d.itens.length : pos, 0, n);
gravar(d);
console.log(`Novidade gravada: ${n.id} (${sistemas.join(', ')}). Publique o novidades.json junto com o recurso.`);
