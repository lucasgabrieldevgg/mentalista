/* Suíte do Mentalista — carregamento + estrutura + fixes + identidade + segurança
   Padrão da casa: jsdom + asserts no DOM/texto real, contador no fim. */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let ok = 0, fail = 0;
function t(nome, cond) {
  if (cond) { ok++; console.log('  ✓ ' + nome); }
  else { fail++; console.log('  ✗ ' + nome); }
}

// mocks (rede/mídia/sensores)
global.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}), text: () => Promise.resolve('') });
global.matchMedia = global.matchMedia || (() => ({ matches: false, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} }));
global.Audio = global.Audio || class { play(){ return Promise.resolve(); } pause(){} };
global.AudioContext = global.AudioContext || class { constructor(){ this.state='running'; } resume(){ return Promise.resolve(); } close(){ return Promise.resolve(); } createGain(){ return {gain:{value:0,setValueAtTime(){},linearRampToValueAtTime(){}},connect(){}} } createOscillator(){ return {connect(){},start(){},stop(){},frequency:{value:0,setValueAtTime(){}},type:''} } };
global.speechSynthesis = global.speechSynthesis || { speak(){}, cancel(){}, getVoices(){ return []; } };
global.SpeechSynthesisUtterance = global.SpeechSynthesisUtterance || class {};

let dom = null, doc = null;
try {
  dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://lucasgabrieldevgg.github.io/mentalista/' });
  doc = dom.window.document;
} catch (e) { console.log('CRASH no carregamento: ' + e.message); }

console.log('\n🔍 suíte Mentalista\n');

// ─── carregamento ───
t('index.html carrega no jsdom sem crash', !!dom);
t('título menciona Mentalista', /mentalista/i.test(doc ? doc.title : ''));

// ─── estrutura essencial ───
t('lema da casa presente ("…só precisa observar")', !!doc.querySelector('.frase-j') && /precisa observar/.test(doc.body.textContent));
t('9 abas de navegação existem', ['b-hoje','b-prog','b-diario','b-mentor','b-desaf','b-faces','b-patentes','b-home','b-escola'].every(id => !!doc.querySelector('#' + id)));
t('views principais existem', ['v-land','v-hoje','v-prog','v-diario','v-mentor','v-desafios','v-faces','v-patentes','v-escola'].every(id => !!doc.querySelector('#' + id)));
t('configurações (⚙️) existe', !!doc.querySelector('#b-config'));

// ─── fixes históricos não podem regredir ───
t('FIX anti-farm multi-aba: listener de storage presente', /addEventListener\('storage'/.test(html));
t('biblioteca de rostos v8 (Duchenne) presente', /Duchenne/.test(html));
t('programa de 84 missões presente', /\/84|84 miss/.test(html));

// ─── identidade noir (não pode virar AI slop) ───
t('display em Special Elite (máquina de escrever)', /h1\{font-family:'Special Elite'/.test(html));
t('Special Elite carregada no Google Fonts', /family=Special\+Elite/.test(html));
t('favicon SVG (olho) data-URI único', (html.match(/rel="icon"/g) || []).length === 1 && /rel="icon"/.test(html));
t('prefers-reduced-motion respeitado', /@media \(prefers-reduced-motion:reduce\)/.test(html));
t('nav mobile com affordance de scroll (fade)', /mask-image:linear-gradient/.test(html));

// ─── 🔎 dossiê (quero ir mais fundo) ───
t('botão "Quero ir mais fundo" existe no hero', /Quero ir mais fundo neste tema/.test(html));
t('fluxo usa busca científica via proxy (acao:busca)', /acao:'busca'/.test(html));
t('cache do dossiê por missão (mt_mais_)', /mt_mais_w/.test(html));
t('teto próprio de dossiês por dia (8)', /uso\.n>=8/.test(html));
t('dossiê em Special Elite com aviso de fonte honesta', /dossie h4\{font-family:'Special Elite'/.test(html) && /IA pode errar/.test(html));

t('planejador exige queries técnicas de até 3 palavras', /NO MÁXIMO 3 PALAVRAS/.test(html));
t('fontes científicas: OpenAlex via proxy + Wikipedia', /api\.openalex\.org/.test(html) === false && /acao:'busca'/.test(html) && /en\.wikipedia\.org\/w\/api\.php/.test(html));

// ─── anti-vibe v2 (modelo da casa — pesquisa 16 delatores) ───
t('corpo em Spectral (nada de Inter/Roboto/system como personalidade)', /font-family:'Spectral',Georgia/.test(html) && !/font-family:'Inter'/.test(html) && !/font-family:'Roboto'/.test(html));
t('zero gradiente decorativo (sobram só os 3 funcionais: fade do hero + 2 máscaras de scroll)', (html.match(/linear-gradient/g) || []).length === 3);
t('chrome digitado: botões em Special Elite', /button\{font:inherit;font-family:'Special Elite'/.test(html));
t('hero sem emoji-acima-do-título (ficha de arquivo digitada)', /ficha-linha/.test(html) && !/land-logo/.test(html));
t('marca do olho em SVG no header e no hero', (html.match(/aria-label="Mentalista"/g)||[]).length>=2 && /ficha-mark/.test(html));
t('reveal ao rolar presente (IntersectionObserver)', /IntersectionObserver/.test(html));
t('stats do hero em linha digitada, não pílulas', /land-stats \+\.hj-chip/.test(html.replace(/\n/g, ' ')) || /\.land-stats \.hj-chip/.test(html));

// ─── 💾 backup exportar/importar ───
t('backup: botões exportar/importar nas configurações', !!doc.querySelector('#cfg-exportar') && !!doc.querySelector('#cfg-importar') && !!doc.querySelector('#cfg-importar-arq'));
{
  const w = dom.window;
  w.localStorage.setItem('mt_log', '{"w1d1":1}');
  w.localStorage.setItem('mt_conta', '{"hash":"x"}');
  w.localStorage.setItem('mt_uso', '{"dia":"2026-01-01","n":99}');
  w.localStorage.setItem('mt_tema', 'claro');
  const b = w.coletarBackup();
  t('backup: coleta progresso e tema', b.app === 'mentalista' && b.dados.mt_log === '{"w1d1":1}' && b.dados.mt_tema === 'claro');
  t('backup: conta e contador de uso NUNCA exportam', !('mt_conta' in b.dados) && !('mt_uso' in b.dados));
  t('backup: válido passa na validação', !!w.validarBackup(b).dados);
  t('backup: app errado é recusado', !!w.validarBackup({app:'outro', tipo:'backup', versao:1, dados:{mt_log:'{}'}}).erro);
  t('backup: chave mt_conta importada é recusada', !!w.validarBackup({app:'mentalista', tipo:'backup', versao:1, dados:{mt_conta:'{}'}}).erro);
  t('backup: JSON corrompido é recusado', !!w.validarBackup({app:'mentalista', tipo:'backup', versao:1, dados:{mt_log:'{oops'}}).erro);
  t('backup: aplicar grava e conta itens', w.aplicarBackup({mt_diario:'[]'}) === 1 && w.localStorage.getItem('mt_diario') === '[]');
}

// ─── segurança ───
t('sem segredo no index.html', !/ghp_[A-Za-z0-9]{20,}|sk-or-v1-|sk-ant-|vcp_[A-Za-z0-9]{20,}/.test(html));

console.log('\n══════════════════════════');
t('piso: seleção na identidade (ouro)', html.includes('::selection{background:rgba(245,183,61,.32)'));
t('piso: foco visível (:focus-visible)', html.includes(':focus-visible{outline:2px solid var(--brand)'));
t('piso: scrollbar temático', html.includes('scrollbar-color:var(--line)'));
t('piso: placeholders legíveis', html.includes('::placeholder{color:var(--muted)'));
t('piso: meta description', html.includes('<meta name="description"'));
console.log(`RESULTADO: ${ok} ✓ / ${fail} ✗ ${fail === 0 ? '— MENTALISTA ÍNTEGRO 🔍' : '— HÁ REGRESSÕES!'}`);
process.exit(fail === 0 ? 0 : 1);
