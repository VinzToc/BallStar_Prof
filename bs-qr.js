/* bs-qr.js — échanges par QR code entre Ball Star Prof et Ball Star élève (même procédure que les autres applis : préfixe « EPS-… » + JSON).
   ⚠ Fichier IDENTIQUE dans BallStar_Eleves et BallStar_Prof.
   - « EPS-BS1 » : réglages du professeur → appli élève. Seules les différences avec les réglages par défaut voyagent (QR plus simple).
   - « EPS-BB1 » : bilan d'une séance (matchs + matchs observés d'une date) → appli prof. Découpé en plusieurs QR s'il est long.
     L'XP n'est pas transmise : le professeur la recalcule avec SES réglages.
   Chaque code porte un code de contrôle : un QR modifié est refusé. */
(function(){
const R=window.BSRULES,{ACTS,N,norm}=R;
const P_CFG='EPS-BS1',P_BIL='EPS-BB1';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sign=(pre,body)=>R.hashTxt(pre+JSON.stringify(body)).slice(-6);
function lire(txt,pre){txt=String(txt||'').trim();
 if(txt.indexOf(pre)!==0){
  if(/^EPS-BS1/.test(txt))throw new Error('Ce QR contient les réglages du professeur, pas un bilan d\'élève.');
  if(/^EPS-BB1/.test(txt))throw new Error('Ce QR est le bilan d\'un élève : il se scanne dans Ball Star Prof.');
  if(/^B2~/.test(txt))throw new Error('Ce QR est un match observé : le joueur le scanne dans son appli (Arène → Scanner un match observé).');
  throw new Error(pre===P_CFG?'QR non reconnu : scanne le QR « réglages » affiché par ton professeur.':'QR non reconnu : scanne le QR « bilan » affiché par l\'élève.')}
 let o;try{o=JSON.parse(txt.slice(pre.length))}catch(e){throw new Error('Code incomplet ou illisible : recommence le scan.')}
 const {k,...body}=o||{};if(!k||k!==sign(pre,body))throw new Error('Ce QR code a été modifié ou est incomplet.');return body}

/* ───── Réglages prof → élève ───── */
function encoderReglages(cfg){cfg=R.clean(cfg);const D=R.clean(R.DEF),x=cfg.xp;
 const b={v:1,x:[x.joue,x.victoire,x.bonus,x.maxObs,x.obsMatch,x.obsBonus],e:cfg.ecart,s:[cfg.seuils[1],cfg.seuils[2],cfg.seuils[5]]};
 /* v2.9 : Platine / Diamant (n) et défis renommés ou ajoutés (l) — ignorés sans risque par les anciennes versions */
 {const v=R.clean({...cfg,seuils:[0,cfg.seuils[1],cfg.seuils[2],cfg.seuils[5]]}).seuils;if(v[3]!==cfg.seuils[3]||v[4]!==cfg.seuils[4])b.n=[cfg.seuils[3],cfg.seuils[4]]}
 {const l=cfg.defList.filter(d=>{const o=D.defList.find(z=>z.id===d.id);return!o||o.nom!==d.nom||d.desc}).map(d=>[d.id,d.t,d.nom,d.desc,d.p]);if(l.length||cfg.defList.length!==D.defList.length)b.l=l}
 if(!same(cfg.defis,D.defis))b.d=cfg.defis;if(!same(cfg.legendes,D.legendes))b.g=cfg.legendes;
 const a={};ACTS.forEach((A,i)=>{const c=cfg.acts[A.n],o={};if(!same(c.obs,D.acts[A.n].obs))o.o=c.obs;
  if(c.impose){const j=c.obs.indexOf(c.impose);o.i=j>=0?j+1:c.impose}if(Object.keys(o).length)a[i]=o});
 if(Object.keys(a).length)b.a=a;
 return P_CFG+JSON.stringify({...b,k:sign(P_CFG,b)})}
function decoderReglages(txt){const b=lire(txt,P_CFG);if(b.v!==1||!Array.isArray(b.x))throw new Error('Réglages invalides.');
 const D=R.clean(R.DEF),acts={};
 ACTS.forEach((A,i)=>{const o=(b.a||{})[i]||{},obs=Array.isArray(o.o)&&o.o.length?o.o:D.acts[A.n].obs;
  acts[A.n]={obs,impose:o.i==null?'':(typeof o.i==='number'?(obs[o.i-1]||''):String(o.i))}});
 const x=b.x;return R.clean({xp:{joue:x[0],victoire:x[1],bonus:x[2],maxObs:x[3],obsMatch:x[4],obsBonus:x[5]},ecart:b.e,seuils:b.n&&(b.s||[]).length===3?[0,b.s[0],b.s[1],b.n[0],b.n[1],b.s[2]]:[0,...(b.s||[])],defis:b.d||D.defis,legendes:b.g||D.legendes,acts,
  defList:Array.isArray(b.l)?b.l.map(([id,t,nom,desc,p])=>({id,t,nom,desc,p})):undefined})}

/* ───── Bilan d'une séance élève → prof ───── */
const SAISIE={'Après le match':'A','Direct':'D','Direct (observé)':'O'},SAISIE_INV={A:'Après le match',D:'Direct',O:'Direct (observé)'};
const actC=a=>{const i=ACTS.findIndex(x=>x.n===a);return i>=0?i:String(a||'')};
const actD=a=>typeof a==='number'&&ACTS[a]?ACTS[a].n:String(a||'');
const heureC=h=>String(h||'').replace(/:/g,'');
const heureD=h=>{h=String(h||'').padEnd(6,'0');return`${h.slice(0,2)}:${h.slice(2,4)}:${h.slice(4,6)}`};
const modC=m=>String(m||'').replace(/\D/g,'').slice(2,14);
const modD=m=>{m=String(m||'');return m.length>=10?`20${m.slice(0,2)}-${m.slice(2,4)}-${m.slice(4,6)} ${m.slice(6,8)}:${m.slice(8,10)}:${(m.slice(10,12)||'00')}`:''};
const trim=t=>{while(t.length&&(t[t.length-1]===''||t[t.length-1]==null))t.pop();return t};
/* Dates présentes dans l'historique (matchs et matchs observés), de la plus récente à la plus ancienne. */
function dates(rows){return[...new Set(rows.map(r=>String(r.Date||'')).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().reverse()}
/* Renvoie une liste de textes (un par QR code) pour la séance `date`. */
function encoderBilan(eleve,date,rows,cfg,opt){const list=a=>(cfg.acts[a]||{obs:[]}).obs;
 const bo=(a,t)=>{const j=list(a).indexOf(t);return j>=0?j+1:'*'+String(t||'').slice(0,40)};
 const L=rows.filter(r=>String(r.Date)===date).sort((p,q)=>String(p.Heure||'').localeCompare(String(q.Heure||'')));
 const items=L.map(r=>R.isObsRow(r)
  ?['o',trim([heureC(r.Heure),actC(r['Activité']),r['Joueur A']||'',r['Joueur B']||'',N(r['Score A']),N(r['Score B']),bo(r['Activité'],r['Bonus A']),bo(r['Activité'],r['Bonus B']),N(r['Bonus A validés']),N(r['Bonus B validés']),r['ID match']||'',modC(r['Modifié'])])]
  :['m',trim([heureC(r.Heure),actC(r['Activité']),r.Adversaire||'',N(r['Mon score']),N(r['Score adversaire']),bo(r['Activité'],r.Observable),R.nbObs(r),SAISIE[r.Saisie]||'',r['ID match']||'',r.Observateur||'',modC(r['Modifié'])])]);
 if(!items.length)return[];
 const e=[eleve.nom||'',eleve.prenom||'',eleve.classe||''],c=R.codeCourt(cfg);
 const txt=(p,i,n)=>{const b={v:1,e,d:date,c,p:[i,n],m:p.filter(x=>x[0]==='m').map(x=>x[1]),o:p.filter(x=>x[0]==='o').map(x=>x[1])};
  if(!b.o.length)delete b.o;if(!b.m.length)delete b.m;return P_BIL+JSON.stringify({...b,k:sign(P_BIL,b)})};
 /* QR volontairement peu denses (≈ 57×57 modules au plus) pour rester lisibles par les appareils anciens : plusieurs QR si besoin. */
 const parts=[];let cur=[];for(const it of items){if(!(opt&&opt.tout)&&cur.length&&octets(txt([...cur,it],99,99))>MAXQ){parts.push(cur);cur=[]}cur.push(it)}parts.push(cur);
 return parts.map((p,i)=>txt(p,i+1,parts.length))}
const MAXQ=265,octets=t=>new TextEncoder().encode(t).length;
/* Lit un QR « bilan » et reconstruit les lignes au format de la feuille « ballstar » (XP recalculée avec cfg, celui du prof). */
function decoderBilan(txt,cfg){const b=lire(txt,P_BIL);
 if(b.v!==1||!Array.isArray(b.e)||!/^\d{4}-\d{2}-\d{2}$/.test(b.d||''))throw new Error('Bilan invalide.');
 const D=R.clean(R.DEF),ref=b.c===R.codeCourt(cfg)?cfg:b.c==='Défaut'?D:cfg;
 const bo=(a,v)=>typeof v==='string'&&v[0]==='*'?v.slice(1):((ref.acts[a]||{obs:[]}).obs[N(v)-1]||(v?'Bonus n°'+v:''));
 const rows=[];
 for(const m of b.m||[]){const a=actD(m[1]),me=N(m[3]),ad=N(m[4]),nb=N(m[6]),x=R.calcXP(cfg,me,ad,nb),r={Date:b.d,Heure:heureD(m[0]),'Activité':a,Adversaire:String(m[2]||''),
   'Mon score':me,'Score adversaire':ad,'Résultat':x.win?'Victoire':x.nul?'Égalité':'Défaite','Écart':x.diff,Observable:bo(a,m[5]),'Observables validés':nb,'Observable réussi':nb>0?'Oui':'Non',
   Saisie:SAISIE_INV[m[7]]||'','XP gagnée':x.total,Source:'QR code'};if(m[8])r['ID match']=String(m[8]);if(m[9])r.Observateur=String(m[9]);if(m[10])r['Modifié']=modD(m[10]);rows.push(r)}
 for(const o of b.o||[]){const a=actD(o[1]),r={Type:'Observation',Date:b.d,Heure:heureD(o[0]),'ID match':String(o[10]||''),'Activité':a,'Joueur A':String(o[2]||''),'Joueur B':String(o[3]||''),
   'Score A':N(o[4]),'Score B':N(o[5]),'Bonus A':bo(a,o[6]),'Bonus B':bo(a,o[7]),'Bonus A validés':N(o[8]),'Bonus B validés':N(o[9]),Saisie:'Observateur',Source:'QR code'};
  if(o[11])r['Modifié']=modD(o[11]);r['XP gagnée']=R.obsXP(cfg,r);rows.push(r)}
 if(!rows.length)throw new Error('Ce bilan ne contient aucun match.');
 return{nom:String(b.e[0]||''),prenom:String(b.e[1]||''),classe:String(b.e[2]||''),date:b.d,part:b.p||[1,1],rows}}
/* Clé d'une ligne pour éviter les doublons (QR puis fichier .xlsx du même élève, par exemple). */
const cle=r=>`${r.Type||''}|${r.Date}|${String(r.Heure||'').slice(0,8)}`;

window.BSQR={P_CFG,P_BIL,encoderReglages,decoderReglages,encoderBilan,decoderBilan,dates,cle};
})();
