'use strict';
/* PrezzoGiusto — funzioni extra (si sbloccano con un codice). File separato: se qui qualcosa fallisce, la calcolatrice continua a funzionare. */
(function () {
const MOD = {
  pro:      {ic:'🚀', t:'PrezzoGiusto PRO', d:'Prezzi per canale, pacchetti, quantità, simulazioni e piano obiettivo.', h:'c1447badd9b5cbf146cd9e4949ca984ab85336095308d5d8a012a59f7b2b23b8'},
  vendi:    {ic:'💬', t:'Vendi Facile', d:'30 giorni di post e risposte pronte, già con i tuoi prodotti e prezzi.', h:'02101b65f14a6508f4e14570fa3415340a1ab7481f2e084973707105afc80a4d'},
  ordini:   {ic:'📒', t:'Ordini e Incassi', d:'Ordini, acconti, consegne e chi ti deve ancora pagare.', h:'0767a76c7d9a5620ca32b4ba898ff4974dbde052ad111df8f717a55423999810'},
  listino:  {ic:'📋', t:'Listino Pronto', d:'Il tuo listino da stampare o inviare su WhatsApp.', h:'bd053a3d4c9bf3852d2493dece3544f6e31de88ad0b3f95be4234e78e59da005'},
  etichette:{ic:'🏷️', t:'Etichette e Cartellini', d:'Cartellini con nome e prezzo, pronti da stampare.', h:'bc49612bc3cf27b5a9d819987c869ffdd4fc69b5eb555532edecb1d883c454fa'},
  scorte:   {ic:'📦', t:'Scorte e Lista della spesa', d:'Quanto materiale hai e cosa ricomprare.', h:'74b8f9f8e5ebeac3d7656a9bb685778e8ae26958398adb8c240e4e035cbfe280'},
};
const LINK = {"pro": "https://prezzogiusto-app.impultienda.ar/checkout?p=e758ac28-81db-4fb6-8b38-4be4b938726c", "vendi": "https://prezzogiusto-app.impultienda.ar/checkout?p=3a539842-2b63-478a-b1e6-b37d4d62194b", "ordini": "https://prezzogiusto-app.impultienda.ar/checkout?p=98ab381e-94fc-48dc-9021-a3cff2d815f3", "listino": "https://prezzogiusto-app.impultienda.ar/checkout?p=66347a9b-02dc-48e9-9f9e-3c263f565dbe", "etichette": "https://prezzogiusto-app.impultienda.ar/checkout?p=66347a9b-02dc-48e9-9f9e-3c263f565dbe", "scorte": "https://prezzogiusto-app.impultienda.ar/checkout?p=98ab381e-94fc-48dc-9021-a3cff2d815f3"};
const PACK = {ordini:['Ordini, Incassi e Scorte', ['ordini', 'scorte']], listino:['Listino e Cartellini', ['listino', 'etichette']]};  // un codice attiva i due strumenti
const NOME = (k) => PACK[k] ? PACK[k][0] : MOD[k].t;
const inPack = (k) => Object.values(PACK).find((p) => p[1].includes(k));
const PULITO = (s) => String(s || '').replace(/ \((esempio|copia)\)/g, '');
const n = (v) => { let s = String(v ?? '').trim().replace(/[€\s]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const x = parseFloat(s); return isFinite(x) ? x : 0; };
const tondo = (x) => { let r = Math.ceil(x - 0.9) + 0.9; if (r < x - 1e-9) r += 1; return r; };
const oggiISO = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const data = (iso) => iso ? iso.split('-').reverse().join('/') : '—';

function X() {
  if (!S.x || typeof S.x !== 'object') S.x = {};
  const x = S.x;
  x.on = x.on || {}; x.ordini = x.ordini || []; x.scorte = x.scorte || []; x.listino = x.listino || {nome:'', contatto:'', nota:'', no:{}};
  x.et = x.et || {prodId:'', qta:'8', nome:'', riga:'', misura:'m', prezzo:true};
  x.pro = x.pro || {}; const p = x.pro;
  p.vista = p.vista || 'canali'; p.can = p.can || {tavolo:'40', pezzi:'20', etsyP:'6.5', etsyF:'0.20', posP:'1.95', ricarico:'50', utileR:'60'};
  p.pac = p.pac || {q:{}, conf:'2', sconto:'10'}; p.qta = p.qta || {risparmio:'20', sconti:{5:'5', 10:'10', 25:'15', 50:'20'}};
  p.se = p.se || {mat:'10', ora:'0', fissi:'0'}; p.ob = p.ob || {euro:'', sett:'4'};
  x.ven = x.ven || {prodId:'', vista:'piano', fatti:{}, nome:''};
  return x;
}
const prodDi = (id) => S.prodotti.find((p) => p.id === id) || S.prodotti[0];
const selProd = (path, id) => `<div class="field"><label>Prodotto</label><div class="inp"><select data-xsel="${path}">${S.prodotti.map((p) => `<option value="${p.id}" ${p.id === (prodDi(id) || {}).id ? 'selected' : ''}>${esc(p.emoji)} ${esc(p.nome)}</option>`).join('')}</select></div></div>`;
const txt = (lab, path, val, ph) => `<div class="field"><label>${lab}</label><input class="txt" data-path="${path}" value="${esc(val)}" placeholder="${esc(ph || '')}"></div>`;
const chips = (path, val, opts) => `<div class="chips" style="margin:0 0 14px">${opts.map(([v, l]) => `<button class="chip ${val === v ? 'on' : ''}" data-x="set" data-p="${path}" data-v="${v}">${l}</button>`).join('')}</div>`;
const riga = (a, b, c) => `<div class="li" style="justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:8px"><span>${a}</span><span style="text-align:right;flex:none"><b>${b}</b>${c ? `<br><span style="font-size:12px;color:var(--muted)">${c}</span>` : ''}</span></div>`;
const torna = '<button class="back" data-x="home">← Funzioni extra</button>';
const vuoto = (t) => `<div class="empty"><p>${t}</p></div>`;

/* ---------- Home ---------- */
function vHome() {
  const x = X();
  return `<button class="back" data-act="vai" data-v="prodotti">← Torna all'app</button>
  <div class="title">Funzioni extra</div>
  <p class="sub">Quelle attive si aprono con un tocco.</p>
  ${Object.entries(MOD).map(([k, m]) => x.on[k]
    ? `<div class="prod" data-x="apri" data-v="${k}"><div class="ic">${m.ic}</div><div style="min-width:0"><div class="nm">${m.t}</div><div class="ds">${m.d}</div></div><div class="pr"><span class="pill ok">Attiva</span></div></div>`
    : `<div class="prod" data-x="blocco" data-v="${k}" style="opacity:.72"><div class="ic">🔒</div><div style="min-width:0"><div class="nm">${m.t}</div><div class="ds">${m.d}</div></div></div>`).join('')}
  <div class="card"><h3>Hai un codice?</h3>
    <div class="field"><input class="txt" id="xCod" placeholder="Es. PRO-XXXX-XXXX" autocapitalize="characters" autocomplete="off"></div>
    <button class="btn" data-x="codice">Attiva</button>
    <p class="hint">Lo trovi nel PDF che hai ricevuto per e-mail. Se usi l'app su più telefoni, inseriscilo su ognuno.</p></div>`;
}

/* ---------- PRO ---------- */
const PROV = [['canali','Canali'],['pacchetti','Pacchetti'],['quantita','Quantità'],['ese','E se…?'],['obiettivo','Obiettivo'],['controllo','Controllo']];
function prezzoPer(c, utile, fPerc, fFisso, extra) {
  const den = 1 / (1 + c.iva) - fPerc;
  return den > 0 ? (c.costoPieno + extra + utile + fFisso) / den : NaN;
}
function vPro() {
  const x = X(), v = x.pro.vista;
  if (!S.prodotti.length) return torna + vuoto('Crea prima un prodotto in «Calcola».');
  const testa = `${torna}<div class="title">PrezzoGiusto PRO</div>${chips('x.pro.vista', v, PROV)}`;
  const c = x.pro.can;
  if (v === 'canali') return `${testa}<p class="sub">Lo stesso prodotto, il prezzo giusto per ogni posto dove vendi. L'utile a pezzo resta lo stesso.</p>
    <div class="card">${selProd('x.pro.prodId', x.pro.prodId)}
    <div class="row">${fld('Costo del banco al mercatino','x.pro.can.tavolo',c.tavolo,'€')}${fld('Pezzi che vendi quel giorno','x.pro.can.pezzi',c.pezzi,'pz')}</div>
    <div class="row">${fld('Etsy: commissione','x.pro.can.etsyP',c.etsyP,'%')}${fld('Etsy: fisso','x.pro.can.etsyF',c.etsyF,'€')}</div>
    <div class="row">${fld('Carta / POS','x.pro.can.posP',c.posP,'%')}${fld('Ricarico del negozio','x.pro.can.ricarico',c.ricarico,'%')}</div>
    ${fld('Con un negozio, che parte del tuo utile vuoi tenere','x.pro.can.utileR',c.utileR,'%')}
    <p class="hint">Le commissioni sono indicative: controlla quelle aggiornate e modificale.</p></div><div id="xRes"></div>`;
  if (v === 'pacchetti') return `${testa}<p class="sub">Unisci più prodotti e scopri il prezzo del pacchetto che ti fa guadagnare davvero.</p>
    <div class="card"><h3>Cosa c'è nel pacchetto</h3>${S.prodotti.map((p) => `<div class="li"><span style="flex:1.6">${esc(p.emoji)} ${esc(PULITO(p.nome))}</span><div class="inp has-u"><input inputmode="numeric" data-path="x.pro.pac.q.${p.id}" value="${esc(x.pro.pac.q[p.id] || '')}" placeholder="0"><span class="u">pz</span></div></div>`).join('')}
    <div class="row">${fld('Confezione del pacchetto','x.pro.pac.conf',x.pro.pac.conf,'€')}${fld('Sconto al cliente','x.pro.pac.sconto',x.pro.pac.sconto,'%')}</div></div><div id="xRes"></div>`;
  if (v === 'quantita') return `${testa}<p class="sub">Ti chiedono 10, 25 o 50 pezzi? Rispondi subito, senza rimetterci.</p>
    <div class="card">${selProd('x.pro.prodId', x.pro.prodId)}
    ${fld('Tempo che risparmi lavorando in serie (da 5 pezzi)','x.pro.qta.risparmio',x.pro.qta.risparmio,'%')}
    <div class="row">${[5,10].map((q) => fld(`Sconto da ${q} pz`,`x.pro.qta.sconti.${q}`,x.pro.qta.sconti[q],'%')).join('')}</div>
    <div class="row">${[25,50].map((q) => fld(`Sconto da ${q} pz`,`x.pro.qta.sconti.${q}`,x.pro.qta.sconti[q],'%')).join('')}</div></div><div id="xRes"></div>`;
  if (v === 'ese') return `${testa}<p class="sub">Cambia un costo e guarda subito quali prodotti vanno in rosso.</p>
    <div class="card">${fld('I materiali aumentano del','x.pro.se.mat',x.pro.se.mat,'%')}<div class="row">${fld('La tua ora aumenta del','x.pro.se.ora',x.pro.se.ora,'%')}${fld('Le spese fisse del','x.pro.se.fissi',x.pro.se.fissi,'%')}</div></div><div id="xRes"></div>`;
  if (v === 'obiettivo') return `${testa}<p class="sub">Scrivi quanto vuoi che ti resti al mese: ti diciamo quanti pezzi vendere ogni settimana.</p>
    <div class="card"><div class="row">${fld('Voglio che mi restino','x.pro.ob.euro',x.pro.ob.euro || S.stipendio,'€')}${fld('Settimane di lavoro al mese','x.pro.ob.sett',x.pro.ob.sett,'sett')}</div></div><div id="xRes"></div>`;
  return `${testa}<p class="sub">Un controllo di tutti i tuoi prodotti: cosa sistemare per primo.</p><div id="xRes"></div>`;
}
function rPro() {
  const el = $('#xRes'); if (!el) return; const x = X(), v = x.pro.vista, p = prodDi(x.pro.prodId); if (!p) return;
  if (v === 'canali') {
    const c = calcola(p), k = x.pro.can, u = c.guadagno, banco = n(k.pezzi) > 0 ? n(k.tavolo) / n(k.pezzi) : 0;
    if (u <= 0) { el.innerHTML = `<div class="hero-res"><div class="lab">Attenzione</div><div class="big" style="font-size:24px">Qui sei in perdita</div><div class="line"><span>Prima sistema il prezzo di questo prodotto in «Calcola».</span></div></div>`; return; }
    const pos = n(k.posP) / 100;
    const ingrosso = prezzoPer(c, u * n(k.utileR) / 100, 0, 0, 0);
    const r = [['🤝 Di persona, in contanti', prezzoPer(c, u, 0, 0, 0), 'nessuna commissione'], ['💳 Di persona, con carta', prezzoPer(c, u, pos, 0, 0), 'commissione ' + pct(n(k.posP))],
      ['🎪 Mercatino', prezzoPer(c, u, pos, 0, banco), 'include ' + eur(banco) + ' di banco a pezzo'], ['🛍️ Etsy', prezzoPer(c, u, n(k.etsyP) / 100 + pos, n(k.etsyF), 0), 'commissioni incluse']];
    el.innerHTML = `<div class="card"><h3>${esc(p.emoji)} ${esc(PULITO(p.nome))}: prezzo per canale</h3>${r.map(([a, b, d]) => riga(a, isFinite(b) ? eur(tondo(b)) : '—', d)).join('')}
      ${riga('🏪 Al negozio che rivende', eur(ingrosso), 'il negozio lo vende a circa ' + eur(tondo(ingrosso * (1 + n(k.ricarico) / 100))))}
      <p class="hint">Utile a pezzo: ${eur(u)} (almeno, dopo l'arrotondamento). Con il negozio: ${eur(u * n(k.utileR) / 100)}, ma vendi più pezzi insieme.</p></div>`;
  }
  if (v === 'pacchetti') {
    let pieno = 0, costi = 0, netto = 0, comm = 0, pz = 0; const fissiComm = [];
    S.prodotti.forEach((q) => { const k = n(x.pro.pac.q[q.id]); if (k <= 0) return; const c = calcola(q); pz += k; pieno += c.prezzo * k; costi += c.costoPieno * k; netto += c.netto * k; comm += c.prezzo * c.fPerc * k; fissiComm.push(c.fFisso); });
    if (!pz) { el.innerHTML = vuoto('Scrivi quanti pezzi di ogni prodotto metti nel pacchetto.'); return; }
    const s = 1 - n(x.pro.pac.sconto) / 100, prezzo = pieno * s, fisso = Math.max(...fissiComm);
    const g = netto * s - comm * s - fisso - costi - n(x.pro.pac.conf), mr = netto * s > 0 ? g / (netto * s) : 0, [cls, t] = stato(mr, g);
    const base = netto - comm, maxS = base > 0 ? Math.max(0, Math.floor((1 - (costi + n(x.pro.pac.conf) + fisso) / base) * 100)) : 0;
    el.innerHTML = `<div class="hero-res"><div class="lab">Prezzo del pacchetto</div><div class="big">${eur(prezzo)} <small>invece di ${eur(pieno)}</small></div><span class="pill ${cls}">${t} · ${pct(mr * 100)}</span><div style="height:10px"></div>
      <div class="line"><span>Ti resta</span><b>${eur(g)}</b></div><div class="line"><span>Costi del pacchetto</span><b>${eur(costi + n(x.pro.pac.conf))}</b></div><div class="line"><span>Sconto massimo senza perderci</span><b>${maxS}%</b></div></div>`;
  }
  if (v === 'quantita') {
    const c = calcola(p), ris = Math.min(n(x.pro.qta.risparmio), 90) / 100;
    el.innerHTML = `<div class="card"><h3>${esc(p.emoji)} ${esc(PULITO(p.nome))}</h3>${[1,5,10,25,50].map((q) => { const sc = q === 1 ? 0 : n(x.pro.qta.sconti[q]) / 100, d = calcola(p, c.prezzo * (1 - sc)), g = d.guadagno + (q >= 5 ? c.lavoro * ris : 0);
      return riga(`<b>${q} pz</b> · ${eur(d.prezzo)} l'uno`, eur(d.prezzo * q), `<span style="color:var(--${g < 0 ? 'bad' : 'ok'})">ti resta ${eur(g * q)}</span>`); }).join('')}
      <p class="hint">Se una riga è in rosso, abbassa lo sconto: stai lavorando in perdita.</p></div><button class="btn ghost" data-x="copiaQta">Copia i prezzi per il cliente</button>`;
  }
  if (v === 'ese') {
    const m = 1 + n(x.pro.se.mat) / 100, o = 1 + n(x.pro.se.ora) / 100, f = 1 + n(x.pro.se.fissi) / 100;
    const r = S.prodotti.map((q) => { const a = calcola(q), extra = a.materialiScarto * (m - 1) + a.lavoro * (o - 1) + a.quotaFissi * (f - 1), g = a.guadagno - extra, mr = a.netto > 0 ? g / a.netto : 0;
      const den = 1 / (1 + a.iva) - a.fPerc, serve = den > 0 ? tondo(a.prezzo + extra / den) : NaN; return {q, a, g, mr, serve}; });
    const rossi = r.filter((z) => z.g < 0).length;
    el.innerHTML = `<div class="hero-res"><div class="lab">Se succede</div><div class="big" style="font-size:26px">${rossi ? rossi + (rossi === 1 ? ' prodotto' : ' prodotti') + ' in perdita' : 'Nessun prodotto in perdita'}</div></div>
      <div class="card"><h3>Cosa cambia</h3>${r.map((z) => { const [cls, t] = stato(z.mr, z.g); return riga(`${esc(z.q.emoji)} ${esc(PULITO(z.q.nome))}<br><span class="pill ${cls}" style="padding:2px 8px;font-size:11.5px">${t}</span>`, eur(z.g) + ' a pezzo', `prima ${eur(z.a.guadagno)} · nuovo prezzo ${isFinite(z.serve) ? eur(z.serve) : '—'}`); }).join('')}</div>`;
  }
  if (v === 'obiettivo') {
    const ob = n(x.pro.ob.euro || S.stipendio), sett = n(x.pro.ob.sett) || 4;
    const r = S.prodotti.map((q) => ({q, c: calcola(q), v: num(q.venditeMese)})).filter((z) => z.c.contributo + z.c.lavoro > 0);
    const oggi = r.reduce((a, z) => a + (z.c.contributo + z.c.lavoro) * z.v, 0), tot = r.reduce((a, z) => a + z.v, 0);
    if (!tot) { el.innerHTML = vuoto('Scrivi in «Calcola» quante vendite al mese prevedi per ogni prodotto.'); return; }
    const k = (ob + fissiMese()) / oggi, ore = r.reduce((a, z) => a + num(z.q.ore) * z.v * k, 0) / sett;
    el.innerHTML = `<div class="hero-res"><div class="lab">Per arrivare a ${eur(ob)}</div><div class="big">${Math.ceil(tot * k / sett)} <small>pezzi a settimana</small></div>
      <div class="line"><span>Oggi prevedi, a settimana</span><b>${(tot / sett).toLocaleString('it-IT', {maximumFractionDigits: 1})} pz</b></div><div class="line"><span>Ore di lavoro a settimana</span><b>${ore.toLocaleString('it-IT', {maximumFractionDigits: 0})} h</b></div></div>
      ${ore > 45 ? '<div class="card"><h3>⚠️ Sono troppe ore</h3><p style="margin:0">Vendere di più non basta: alza il prezzo dei prodotti con meno margine, oppure punta sui pacchetti.</p></div>' : ''}
      <div class="card"><h3>Il piano, prodotto per prodotto</h3>${r.map((z) => riga(`${esc(z.q.emoji)} ${esc(PULITO(z.q.nome))}`, Math.ceil(z.v * k / sett) + ' a settimana', eur(z.c.contributo + z.c.lavoro) + ' a pezzo per te')).join('')}<p class="hint">Mantiene le stesse proporzioni di vendita di oggi e copre anche le spese fisse.</p></div>`;
  }
  if (v === 'controllo') {
    const r = S.prodotti.map((q) => { const c = calcola(q), a = [];
      if (c.guadagno < 0) a.push(['bad', `Perdi ${eur(-c.guadagno)} a ogni vendita. Prezzo consigliato: ${isFinite(c.suggeritoTondo) ? eur(c.suggeritoTondo) : 'riduci il margine o le commissioni'}.`]);
      else if (c.margineReale < 0.15) a.push(['warn', `Margine del ${pct(c.margineReale * 100)}: basta un piccolo sconto per andare in perdita.`]);
      if (!num(q.ore)) a.push(['warn', 'Manca il tuo tempo: stai regalando il lavoro.']);
      if (num(q.ore) && !num(q.costoOra)) a.push(['warn', 'Non hai dato un valore alla tua ora.']);
      if (!num(q.imballaggio)) a.push(['warn', 'Confezione a zero: è davvero gratis?']);
      if (!num(q.venditeMese)) a.push(['warn', 'Mancano le vendite previste al mese.']);
      return {q, a, peso: a.reduce((s, z) => s + (z[0] === 'bad' ? 10 : 1), 0)}; }).sort((a, b) => b.peso - a.peso);
    const ok = r.filter((z) => !z.a.length).length;
    el.innerHTML = `<div class="hero-res"><div class="lab">Prodotti a posto</div><div class="big">${ok}/${r.length}</div></div>${r.map((z) => `<div class="card"><h3>${esc(z.q.emoji)} ${esc(PULITO(z.q.nome))}</h3>${z.a.length ? z.a.map(([c, t]) => `<p style="margin:0 0 8px"><span class="pill ${c}" style="padding:2px 8px">${c === 'bad' ? 'Urgente' : 'Da vedere'}</span> ${t}</p>`).join('') + `<button class="mini-btn" data-act="apri" data-id="${z.q.id}">Sistema ora</button>` : '<span class="pill ok">Tutto a posto</span>'}</div>`).join('')}`;
  }
}

/* ---------- Vendi Facile ---------- */
const PIANO = [
['Presentazione','Ciao, sono {io}! Dietro ogni {n} ci sono le mie mani, dall\'inizio alla fine. Oggi volevo dirvi grazie: se siete qui, il merito è vostro. Qual è la prima cosa che avete visto dei miei lavori?'],
['Prodotto','{n} 🤍 Disponibile a {p}. Per ordinare basta un messaggio: ti rispondo io.'],
['Dietro le quinte','Oggi vi porto nel mio laboratorio: ecco come nasce {n}. Qual è la parte che vi incuriosisce di più?'],
['Domanda','Aiutatemi a scegliere: {n} la preferite in versione classica o con un tocco di colore? Scrivetelo nei commenti.'],
['Idea regalo','Cerchi un regalo che non abbia già ricevuto da altri? {n}, {p}. Te lo preparo con confezione e bigliettino.'],
['Dettaglio','Guardate questo dettaglio da vicino. È la parte che richiede più pazienza, ed è quella che amo di più di {n}.'],
['Come si ordina','Ordinare è semplice: 1) mi scrivi cosa ti piace 2) ti confermo tempi e prezzo 3) lo preparo per te. {n} parte da {p}.'],
['Storia','Vi racconto la prima volta che ho fatto {n}: non era perfetta, ma da lì è cominciato tutto. E voi, che cosa avete iniziato quasi per caso?'],
['Tempi','Ogni {n} viene preparato su ordinazione, quindi serve qualche giorno. Se hai una data precisa, scrivimi prima possibile.'],
['Sondaggio (storia)','Sondaggio: {n} lo compreresti per te o per fare un regalo?'],
['Materiali','Scelgo i materiali uno per uno. Per {n} uso [materiale], perché [motivo]. La differenza si sente.'],
['Cliente','[Foto o messaggio di una cliente, con il suo permesso] Messaggi così mi riempiono la giornata. Grazie!'],
['Prodotto','Chi lo cerca, eccolo: {n}, {p}. Scrivimi «LO VOGLIO» in privato e ti mando i dettagli.'],
['Errore comune','L\'errore che vedo più spesso quando si sceglie [tipo di prodotto]: guardare solo il prezzo. Controllate sempre [dettaglio di qualità].'],
['Prima e dopo','Da così… a così. In mezzo ci sono tante ore di lavoro. Vi piace il risultato?'],
['Cura','Come far durare {n} più a lungo: [consiglio 1], [consiglio 2]. Salva il post per ricordartelo.'],
['Personalizzato','Lo sapevi che puoi personalizzare {n}? Nome, colore, data: dimmi la tua idea e ti dico se si può fare.'],
['Domande frequenti','Mi chiedete spesso: «Spedisci?». Risposta: [sì/no, dove e in quanto tempo]. Altre domande? Scrivetele qui sotto.'],
['Giornata tipo','La mia giornata: caffè, ordini, laboratorio, pacchetti. E in mezzo, voi che mi scrivete. Com\'è la vostra?'],
['Prodotto','{n} in tre parole: [parola], [parola], [parola]. {p}, su ordinazione.'],
['Occasione','Si avvicina [compleanno, festa, ricorrenza]? Con {n} vai sul sicuro. Ordina entro il [data] per riceverlo in tempo.'],
['Quiz (storia)','Quiz: quante ore ci vogliono per fare {n}? A) una B) tre C) di più. La risposta domani!'],
['Risposta al quiz','Ecco la risposta: per {n} ci vogliono [ore] ore. Avevate indovinato?'],
['Perché costa così','Dentro il prezzo di {n} ci sono materiali scelti, tempo e cura. Non è un prodotto di serie: è fatto per te.'],
['Accoppiata','{n} sta benissimo insieme a [altro prodotto]. Se li prendi insieme, scrivimi: ti preparo una proposta.'],
['Ringraziamento','Ogni ordine, per una piccola attività, conta davvero. Grazie a chi sceglie il lavoro fatto a mano.'],
['Posti del mese','Questo mese posso accettare ancora [numero] ordini di {n}. Se ci stavi pensando, scrivimi. [Pubblica solo se è vero]'],
['Consiglio','Un consiglio gratis per chi ama [tema]: [consiglio utile]. Salvalo e mandalo a chi ne ha bisogno.'],
['Novità','Sto preparando qualcosa di nuovo… Un indizio: [indizio]. Chi vuole vederlo per primo?'],
['Riepilogo','Per chi è arrivato da poco: sono {io}, faccio {n} e altri lavori su ordinazione. Prezzi da {p}. Scrivimi, rispondo a tutti!'],
];
const RISPOSTE = [
['«Quanto costa?»','Ciao! {n} viene {p}. Nel prezzo ci sono materiali, lavorazione e confezione. Per quando ti servirebbe?'],
['«È troppo caro»','Ti capisco. {n} è fatto a mano, uno per uno, e il prezzo tiene conto del tempo e dei materiali. Se vuoi restare in un budget preciso, dimmelo: vedo se c\'è una versione più semplice.'],
['«Mi fai uno sconto?»','Il prezzo di {n} è già calcolato con cura, quindi non faccio sconti sul singolo pezzo. Se ne prendi più di uno, però, ti preparo volentieri una proposta.'],
['«Ci penso»','Certo, prenditi il tuo tempo! Posso chiederti se il dubbio è sul prezzo, sui tempi o sul modello? Magari ti aiuto a decidere.'],
['Non risponde da 2 giorni','Ciao! Volevo solo sapere se ti interessa ancora {n}: così organizzo il lavoro. Se hai cambiato idea nessun problema, grazie lo stesso!'],
['«L\'ho visto a meno»','Può essere, i lavori di serie costano meno. Il mio {n} è fatto a mano e su misura per te. Se vuoi ti mando qualche foto dei dettagli.'],
['«Lo fai per domani?»','Per farlo bene mi servono [giorni] giorni. Posso consegnartelo il [data]: ti va bene?'],
['Chiedere l\'acconto','Perfetto, allora è confermato! Per iniziare chiedo un acconto di [importo]; il resto alla consegna. Ti mando i dati?'],
['Dopo la consegna','Ciao! Ti è arrivato tutto bene? Se ti va, mandami una foto: mi fa piacere vedere {n} a casa tua. Posso pubblicarla?'],
['Cliente di ritorno','Ciao! È passato un po\' dal tuo ultimo ordine. Ho qualche novità che secondo me ti piacerebbe: vuoi che ti mandi le foto?'],
];
const SCHEDE = [
['Descrizione breve','{n}, fatto a mano da {io}. Ogni pezzo è preparato su ordinazione, con materiali scelti e cura per i dettagli. Prezzo: {p}.'],
['Descrizione per Etsy o Vinted','{n} fatto a mano\n\n• Materiali: [elenco]\n• Misure: [misure]\n• Tempi di preparazione: [giorni]\n• Personalizzabile: [sì/no]\n\nOgni pezzo è realizzato a mano, quindi può avere piccole differenze: è ciò che lo rende unico.\nHai una domanda? Scrivimi prima dell\'acquisto.\n\nPrezzo: {p}'],
['Titolo per la ricerca','{n} fatto a mano, idea regalo, personalizzabile, [colore], [occasione]'],
['Biografia di Instagram','{io} · {n} e altri lavori fatti a mano\n📍 [città] · spedizioni [sì/no]\n💬 Ordini in DM'],
['Messaggio di benvenuto WhatsApp','Ciao! Grazie per avermi scritto, sono {io}. Dimmi che cosa ti piace e per quando ti serve: ti rispondo appena esco dal laboratorio.'],
];
const compila = (t) => { const x = X(), p = prodDi(x.ven.prodId); const c = p ? calcola(p) : null; const nm = p ? PULITO(p.nome) : '[prodotto]', mn = /^[A-ZÀ-Ù][a-zà-ù]/.test(nm) ? nm[0].toLowerCase() + nm.slice(1) : nm; return t.replace(/\{n\}/g, (m, i, s) => (i === 0 || /[.!?:\n]\s*$/.test(s.slice(0, i)) ? nm : mn)).replace(/\{p\}/g, c && c.prezzo > 0 ? eur(c.prezzo) : '[prezzo]').replace(/\{io\}/g, x.ven.nome || '[il tuo nome]'); };
const LISTE = {piano: PIANO, risposte: RISPOSTE, schede: SCHEDE};
function vVendi() {
  const x = X(), v = x.ven.vista;
  return `${torna}<div class="title">Vendi Facile</div><p class="sub">Scegli il prodotto: i testi si riempiono da soli con nome e prezzo.</p>
  <div class="card">${S.prodotti.length ? selProd('x.ven.prodId', x.ven.prodId) : ''}${txt('Il tuo nome o la tua attività','x.ven.nome',x.ven.nome,'Es. Laura, Dolci di Laura')}</div>
  ${chips('x.ven.vista', v, [['piano','30 giorni di post'],['risposte','Risposte ai clienti'],['schede','Descrizioni']])}<div id="xRes"></div>`;
}
function rVendi() {
  const el = $('#xRes'); if (!el) return; const x = X(), v = x.ven.vista, L = LISTE[v];
  el.innerHTML = `${v === 'piano' ? `<div class="hero-res"><div class="lab">Post pubblicati</div><div class="big">${Object.values(x.ven.fatti).filter(Boolean).length}/30</div></div>` : ''}<div class="card">${L.map(([t, d], i) => `<div class="frase" ${v === 'piano' && x.ven.fatti[i] ? 'style="opacity:.55"' : ''}><div class="tag">${v === 'piano' ? 'Giorno ' + (i + 1) + ' · ' : ''}${esc(t)}</div><p>${esc(compila(d))}</p><button class="mini-btn" data-x="copia" data-v="${v}" data-i="${i}">Copia</button>${v === 'piano' ? ` <button class="mini-btn" data-x="fatto" data-i="${i}">${x.ven.fatti[i] ? '✓ Pubblicato' : 'Segna pubblicato'}</button>` : ''}</div>`).join('')}<p class="hint">Completa le parti tra parentesi quadre prima di pubblicare.</p></div>`;
}

/* ---------- Ordini ---------- */
const STATI = ['Da fare','In lavorazione','Pronto','Consegnato'];
function vOrdini() {
  const x = X(), o = x.ordini.find((z) => z.id === x.ordAperto);
  if (o) return `<button class="back" data-x="ordChiudi">← Tutti gli ordini</button><div class="title">Ordine</div><div class="card">
    ${txt('Cliente', `x.ordini.${x.ordini.indexOf(o)}.cliente`, o.cliente, 'Nome')}${txt('Cosa ha ordinato', `x.ordini.${x.ordini.indexOf(o)}.cosa`, o.cosa, 'Es. torta per 12 persone')}
    <div class="field"><label>Oppure prendi da un tuo prodotto</label><div class="inp"><select data-xsel="ordProd"><option value="">Scegli…</option>${S.prodotti.map((p) => `<option value="${p.id}">${esc(p.emoji)} ${esc(PULITO(p.nome))} · ${eur(calcola(p).prezzo)}</option>`).join('')}</select></div></div>
    <div class="row">${fld('Totale', `x.ordini.${x.ordini.indexOf(o)}.totale`, o.totale, '€')}${fld('Già pagato', `x.ordini.${x.ordini.indexOf(o)}.pagato`, o.pagato, '€')}</div>
    <div class="field"><label>Consegna</label><input class="txt" type="date" data-path="x.ordini.${x.ordini.indexOf(o)}.data" value="${esc(o.data)}"></div>
    ${txt('Note', `x.ordini.${x.ordini.indexOf(o)}.note`, o.note, 'Colore, dedica, allergie…')}
    <div class="field"><label>Stato</label><div class="chips">${STATI.map((s, i) => `<button class="chip ${o.stato === i ? 'on' : ''}" data-x="ordStato" data-i="${i}">${s}</button>`).join('')}</div></div></div>
    <div id="xRes"></div><div class="btn-row"><button class="btn" data-x="ordChiudi">Salva</button><button class="btn ghost" data-x="ordMsg">Copia promemoria</button></div>
    <button class="btn ghost" data-x="ordDel" style="color:var(--bad);margin-top:10px">Elimina ordine</button>`;
  const aperti = x.ordini.filter((z) => z.stato < 3 || n(z.totale) > n(z.pagato)), chiusi = x.ordini.filter((z) => !aperti.includes(z));
  const da = aperti.reduce((a, z) => a + Math.max(0, n(z.totale) - n(z.pagato)), 0), mese = oggiISO().slice(0, 7), inc = x.ordini.filter((z) => (z.data || '').slice(0, 7) === mese).reduce((a, z) => a + n(z.pagato), 0);
  const cartina = (z) => { const m = n(z.totale) - n(z.pagato), tardi = z.data && z.data < oggiISO() && z.stato < 3; return `<div class="prod" data-x="ordApri" data-v="${z.id}"><div class="ic">${z.stato === 3 ? '✅' : tardi ? '⏰' : '📝'}</div><div style="min-width:0"><div class="nm">${esc(z.cliente || 'Senza nome')}</div><div class="ds">${esc(z.cosa || '—')}<br>${STATI[z.stato]} · ${tardi ? '<b style="color:var(--bad)">in ritardo, ' : ''}${data(z.data)}${tardi ? '</b>' : ''}</div></div><div class="pr"><b>${eur(n(z.totale))}</b><span class="ds" style="color:var(--${m > 0 ? 'bad' : 'ok'})">${m > 0 ? 'mancano ' + eur(m) : 'pagato'}</span></div></div>`; };
  const ord = (a, b) => (a.data || '9').localeCompare(b.data || '9');
  return `${torna}<div class="title">Ordini e Incassi</div><p class="sub">Chi ha ordinato, per quando e quanto deve ancora pagarti.</p>
  <div class="hero-res"><div class="lab">Ti devono ancora</div><div class="big">${eur(da)}</div><div class="line"><span>Ordini aperti</span><b>${aperti.length}</b></div><div class="line"><span>Pagato, ordini di questo mese</span><b>${eur(inc)}</b></div></div>
  <button class="btn" data-x="ordNuovo" style="margin-bottom:14px">+ Nuovo ordine</button>
  ${aperti.sort(ord).map(cartina).join('') || vuoto('Nessun ordine aperto.')}
  ${chiusi.length ? `<div class="title" style="font-size:17px">Chiusi</div>${chiusi.sort(ord).reverse().map(cartina).join('')}` : ''}
  ${x.ordini.length ? '<button class="btn ghost" data-x="ordCsv">Scarica per Excel</button>' : ''}`;
}
function rOrdini() { const el = $('#xRes'), x = X(), o = x.ordini.find((z) => z.id === x.ordAperto); if (!el || !o) return; const m = n(o.totale) - n(o.pagato); el.innerHTML = `<div class="hero-res"><div class="lab">Manca da incassare</div><div class="big">${eur(Math.max(0, m))}</div></div>`; }

/* ---------- Listino ---------- */
function vListino() {
  const x = X(), l = x.listino;
  if (!S.prodotti.length) return torna + vuoto('Crea prima un prodotto in «Calcola».');
  return `${torna}<div class="title">Listino Pronto</div><p class="sub">I prezzi arrivano dai tuoi calcoli. Se cambi un costo, il listino si aggiorna.</p>
  <div class="card">${txt('Nome della tua attività','x.listino.nome',l.nome,'Es. Dolci di Laura')}${txt('Contatto','x.listino.contatto',l.contatto,'Telefono, Instagram…')}${txt('Nota in fondo','x.listino.nota',l.nota,'Es. ordini con 3 giorni di anticipo')}</div>
  <div class="card"><h3>Prodotti da mostrare</h3>${S.prodotti.map((p) => `<label class="chk"><input type="checkbox" data-xchk="${p.id}" ${l.no[p.id] ? '' : 'checked'}><span>${esc(p.emoji)} ${esc(PULITO(p.nome))}</span></label>`).join('')}</div>
  <div id="xRes"></div><div class="btn-row"><button class="btn" data-x="stampa">Stampa / PDF</button><button class="btn ghost" data-x="listCopia">Copia per WhatsApp</button></div>`;
}
const nelListino = () => S.prodotti.filter((p) => !X().listino.no[p.id]).map((p) => [PULITO(p.nome), calcola(p).prezzo, p.emoji]);
function rListino() {
  const el = $('#xRes'); if (!el) return; const l = X().listino;
  el.innerHTML = `<div id="xPrint" style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:28px 22px;margin-bottom:14px"><div style="text-align:center;font-family:Georgia,serif"><div style="font-size:26px;font-weight:700">${esc(l.nome || 'Il mio listino')}</div><div style="width:46px;height:2px;background:var(--gold2);margin:10px auto 20px"></div></div>
  ${nelListino().map(([a, b]) => `<div style="display:flex;align-items:baseline;gap:8px;padding:9px 0;font-size:16px"><span>${esc(a)}</span><span style="flex:1;border-bottom:1.5px dotted #C9C2B4"></span><b>${eur(b)}</b></div>`).join('')}
  <div style="text-align:center;margin-top:22px;font-size:13px;color:var(--muted)">${esc(l.nota)}${l.nota && l.contatto ? '<br>' : ''}<b>${esc(l.contatto)}</b></div></div>`;
}

/* ---------- Etichette ---------- */
const MIS = {s:['Piccola', 45, 28, 9.5], m:['Media', 60, 40, 12], g:['Grande', 90, 55, 17]};
function vEtichette() {
  const e = X().et; if (!S.prodotti.length) return torna + vuoto('Crea prima un prodotto in «Calcola».');
  return `${torna}<div class="title">Etichette e Cartellini</div><p class="sub">Scegli il prodotto, quante te ne servono e stampa su carta o cartoncino A4.</p>
  <div class="card">${selProd('x.et.prodId', e.prodId)}${txt('Nome della tua attività','x.et.nome',e.nome,'Es. Dolci di Laura')}${txt('Riga in più (facoltativa)','x.et.riga',e.riga,'Es. fatto a mano, cera di soia')}
  ${fld('Quante etichette','x.et.qta',e.qta,'pz')}<div class="field"><label>Misura</label>${chips('x.et.misura', e.misura, Object.entries(MIS).map(([k, m]) => [k, m[0]]))}</div>
  <label class="chk"><input type="checkbox" data-xchk="__prezzo" ${e.prezzo ? 'checked' : ''}><span>Mostra il prezzo</span></label></div>
  <div id="xRes"></div><button class="btn" data-x="stampa">Stampa / PDF</button><p class="small-note">Non sostituisce le etichette obbligatorie per legge (ingredienti, allergeni, composizione).</p>`;
}
function rEtichette() {
  const el = $('#xRes'); if (!el) return; const e = X().et, p = prodDi(e.prodId), m = MIS[e.misura], q = Math.min(Math.max(Math.round(n(e.qta)), 1), 200);
  const una = `<div style="width:${m[1]}mm;height:${m[2]}mm;border:1px dashed #C9C2B4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2mm;break-inside:avoid;overflow:hidden;background:#fff;line-height:1.2"><div style="font-size:${m[3] * .72}pt;letter-spacing:.06em;color:#8A7436">${esc(e.nome)}</div><div style="font-family:Georgia,serif;font-weight:700;font-size:${m[3]}pt;margin:1mm 0">${esc(PULITO(p.nome))}</div>${e.riga ? `<div style="font-size:${m[3] * .66}pt;color:#6B7A74">${esc(e.riga)}</div>` : ''}${e.prezzo ? `<div style="font-weight:800;font-size:${m[3] * 1.35}pt;margin-top:1mm">${eur(calcola(p).prezzo)}</div>` : ''}</div>`;
  el.innerHTML = `<div id="xPrint" style="display:flex;flex-wrap:wrap;gap:2mm;margin-bottom:14px">${una.repeat(q)}</div>`;
}

/* ---------- Scorte ---------- */
function vScorte() {
  const x = X();
  return `${torna}<div class="title">Scorte e Lista della spesa</div><p class="sub">Segna quanto hai e il minimo sotto cui non vuoi scendere.</p><div id="xRes"></div>
  ${x.scorte.map((s, i) => `<div class="card"><div class="li"><input class="txt" data-path="x.scorte.${i}.nome" value="${esc(s.nome)}" placeholder="Es. cera di soia"><button class="del" data-x="scDel" data-i="${i}" aria-label="Elimina">×</button></div>
    <div class="row">${fld('Ne ho',`x.scorte.${i}.ho`,s.ho,'')}${fld('Minimo',`x.scorte.${i}.min`,s.min,'')}<div class="field"><label>Unità</label><input class="txt" data-path="x.scorte.${i}.un" value="${esc(s.un)}" placeholder="kg, pz"></div></div>
    <div class="btn-row"><button class="mini-btn" data-x="scQ" data-i="${i}" data-d="-1">− 1</button><button class="mini-btn" data-x="scQ" data-i="${i}" data-d="1">+ 1</button></div></div>`).join('')}
  <button class="add" data-x="scAdd">+ Aggiungi materiale</button><button class="btn ghost" data-x="scImp" style="margin-top:10px">Prendi i materiali dai miei prodotti</button>`;
}
const daComprare = () => X().scorte.filter((s) => s.nome && n(s.min) > 0 && n(s.ho) <= n(s.min));
const quanto = (s) => { const q = Math.max(n(s.min) * 2 - n(s.ho), 0); return q.toLocaleString('it-IT', {maximumFractionDigits: 2}) + (s.un ? ' ' + s.un : ''); };
function rScorte() {
  const el = $('#xRes'); if (!el) return; const l = daComprare();
  el.innerHTML = `<div class="hero-res"><div class="lab">Da ricomprare</div><div class="big">${l.length}</div>${l.map((s) => `<div class="line"><span>${esc(s.nome)}</span><b>${quanto(s)}</b></div>`).join('')}</div>${l.length ? '<button class="btn gold" data-x="scCopia" style="margin-bottom:14px">Copia la lista della spesa</button>' : ''}`;
}

/* ---------- Collegamento con l'app ---------- */
const V = {pro:[vPro,rPro], vendi:[vVendi,rVendi], ordini:[vOrdini,rOrdini], listino:[vListino,rListino], etichette:[vEtichette,rEtichette], scorte:[vScorte,rScorte]};
const aperto = () => { const x = X(); return x.aperto && x.on[x.aperto] ? x.aperto : null; };
VIEWS.extra = [() => (aperto() ? V[aperto()][0]() : vHome()), () => { if (aperto()) V[aperto()][1](); }];
const vP = VIEWS.prodotti[0];
VIEWS.prodotti[0] = () => vP() + `<div class="bonus-banner" data-x="home" style="margin-top:14px"><div class="ic">✨</div><div><b>Funzioni extra</b><span>${Object.keys(X().on).length ? 'Apri le funzioni che hai attivato' : 'Attiva un codice o scopri cosa puoi aggiungere'}</span></div></div>`;
$('#menuBtn').addEventListener('click', () => { const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = '✨ Funzioni extra · inserisci un codice'; b.onclick = () => { closeSheet(); X().aperto = null; go('extra'); }; const g = sheet.querySelector('[data-m="bonus"]'); if (g) g.after(b); });
const st = document.createElement('style'); st.textContent = '@media print{#xPrint,#xPrint *{visibility:visible}#xPrint{position:absolute;left:0;top:0;width:100%;border:0!important}@page{margin:10mm}}'; document.head.appendChild(st);

async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((z) => z.toString(16).padStart(2, '0')).join(''); }
async function attiva(cod) {
  const c = String(cod || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!c) return null;
  const h = await hash('pg:' + c), k = Object.keys(MOD).find((m) => MOD[m].h === h); if (!k) return null;
  const x = X(); x.on[k] = 1; if (PACK[k]) PACK[k][1].forEach((m) => { x.on[m] = 1; }); x.aperto = PACK[k] ? null : k; save(); return k;
}
const apriHash = async () => {
  const m = location.hash.match(/sblocca=([\w-]+)/i); if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  const k = await attiva(m[1]); if (!k) { toast('Codice non valido'); return; }
  go('extra');
  openSheet(`<h3>${MOD[k].ic} ${NOME(k)} è attivo</h3><p>Hai già installato l'app sulla schermata Home? Apri quella, tocca <b>⋮</b> → <b>Funzioni extra</b> e inserisci questo codice:</p><p style="font-size:22px;font-weight:800;color:var(--ink);text-align:center;letter-spacing:1px">${esc(m[1].toUpperCase())}</p><button class="btn" data-m="close">Inizia</button>`);
};
window.addEventListener('hashchange', apriHash);

view.addEventListener('change', (e) => {
  const t = e.target, x = X();
  if (t.dataset.xsel === 'ordProd') { const o = x.ordini.find((z) => z.id === x.ordAperto), p = S.prodotti.find((z) => z.id === t.value); if (o && p) { o.cosa = PULITO(p.nome); o.totale = calcola(p).prezzo.toFixed(2).replace('.', ','); } save(); render(); }
  else if (t.dataset.xsel) { setPath(t.dataset.xsel, t.value); save(); render(); }
  else if (t.dataset.xchk) { if (t.dataset.xchk === '__prezzo') x.et.prezzo = t.checked; else x.listino.no[t.dataset.xchk] = !t.checked; save(); refresh(); }
});
view.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-x]'); if (!b) return; const x = X(), i = +b.dataset.i, o = x.ordini.find((z) => z.id === x.ordAperto);
  switch (b.dataset.x) {
    case 'home': x.aperto = null; save(); go('extra'); return;
    case 'apri': x.aperto = b.dataset.v; save(); go('extra'); return;
    case 'blocco': { const k = b.dataset.v, m = MOD[k]; openSheet(`<h3>${m.ic} ${m.t}</h3><p>${m.d}${inPack(k) ? ` Fa parte di «${inPack(k)[0]}»: 2 strumenti insieme.` : ''}</p>${LINK[k] ? `<a class="btn gold" style="display:grid;place-items:center;text-decoration:none;margin-bottom:10px" href="${LINK[k]}" target="_blank" rel="noopener">Scopri il prezzo</a>` : ''}<button class="btn ghost" data-m="close">Chiudi</button>`); return; }
    case 'codice': { const k = await attiva($('#xCod').value); toast(k ? NOME(k) + ' attivato ✓' : 'Codice non valido: controlla il PDF'); if (k) go('extra'); return; }
    case 'set': setPath(b.dataset.p, b.dataset.v); break;
    case 'copiaQta': { const p = prodDi(x.pro.prodId), c = calcola(p); copiaTesto(PULITO(p.nome) + '\n' + [1,5,10,25,50].map((q) => { const u = c.prezzo * (1 - (q === 1 ? 0 : n(x.pro.qta.sconti[q]) / 100)); return `${q} pz: ${eur(u)} l'uno (totale ${eur(u * q)})`; }).join('\n')); return; }
    case 'copia': copiaTesto(compila(LISTE[b.dataset.v][i][1])); return;
    case 'fatto': x.ven.fatti[i] = !x.ven.fatti[i]; save(); refresh(); return;
    case 'ordNuovo': { const z = {id: uid(), cliente:'', cosa:'', totale:'', pagato:'', data:'', note:'', stato:0}; x.ordini.push(z); x.ordAperto = z.id; save(); go('extra'); return; }
    case 'ordApri': x.ordAperto = b.dataset.v; save(); go('extra'); return;
    case 'ordChiudi': x.ordini = x.ordini.filter((z) => z.cliente || z.cosa || n(z.totale)); x.ordAperto = null; save(); go('extra'); return;
    case 'ordStato': o.stato = i; break;
    case 'ordDel': if (!confirm('Eliminare questo ordine?')) return; x.ordini = x.ordini.filter((z) => z !== o); x.ordAperto = null; break;
    case 'ordMsg': { const m = n(o.totale) - n(o.pagato); copiaTesto(`Ciao${o.cliente ? ' ' + o.cliente : ''}! Ti ricordo il tuo ordine${o.cosa ? ': ' + o.cosa : ''}${o.data ? ', consegna il ' + data(o.data) : ''}.${m > 0 ? ' Restano da pagare ' + eur(m) + '.' : ' È già tutto pagato, grazie!'}`); return; }
    case 'ordCsv': { const q = (s) => { let v = String(s ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, r = [['Cliente','Ordine','Totale','Pagato','Consegna','Stato','Note'], ...x.ordini.map((z) => [z.cliente, z.cosa, n(z.totale).toFixed(2).replace('.', ','), n(z.pagato).toFixed(2).replace('.', ','), data(z.data), STATI[z.stato], z.note])]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + r.map((z) => z.map(q).join(';')).join('\r\n')], {type:'text/csv'})); a.download = 'ordini-' + oggiISO() + '.csv'; a.click(); return; }
    case 'stampa': window.print(); return;
    case 'listCopia': { const l = x.listino; copiaTesto([`*${l.nome || 'Il mio listino'}*`, '', ...nelListino().map(([a, p, em]) => `${em} ${a}: ${eur(p)}`), '', l.nota, l.contatto].join('\n').trim()); return; }
    case 'scAdd': x.scorte.push({nome:'', ho:'', min:'', un:''}); break;
    case 'scDel': x.scorte.splice(i, 1); break;
    case 'scQ': x.scorte[i].ho = String(Math.max(0, n(x.scorte[i].ho) + +b.dataset.d)).replace('.', ','); break;
    case 'scImp': { const gia = new Set(x.scorte.map((s) => s.nome.toLowerCase())); let k = 0; S.prodotti.forEach((p) => p.materiali.forEach((m) => { const t = (m.nome || '').trim(); if (t && !gia.has(t.toLowerCase())) { gia.add(t.toLowerCase()); x.scorte.push({nome:t, ho:'', min:'', un:''}); k++; } })); toast(k ? k + ' materiali aggiunti' : 'Niente di nuovo da aggiungere'); break; }
    case 'scCopia': copiaTesto('Lista della spesa\n' + daComprare().map((s) => `☐ ${s.nome}: ${quanto(s)}`).join('\n')); return;
    default: return;
  }
  save(); render();
});
X(); render(); apriHash();
})();
