/* bs-rules.js — règles du jeu Ball Star, communes à l'appli élève (BallStar_Eleves) et à l'interface prof (BallStar_Prof).
   ⚠ Ce fichier doit être IDENTIQUE dans les deux dépôts.
   - Réglages par défaut, calcul de l'XP, niveaux, défis.
   - Fichier de réglages du professeur (feuille « BallStar_Config ») avec un code de contrôle :
     l'appli élève refuse un fichier modifié à la main ou qui ne vient pas de l'interface prof.
   - L'interface prof recalcule toujours l'XP avec SES réglages : un élève ne peut pas progresser plus vite en trichant sur le barème. */
(function(){
const N=v=>{const n=Number(v);return isFinite(n)?n:0};
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const clone=o=>JSON.parse(JSON.stringify(o));

const ACTS=[{n:'Tennis de table',e:'🏓'},{n:'Badminton',e:'🏸'},{n:'Tennis',e:'🎾'},{n:'Pickleball',e:'🥒'},{n:'Padel',e:'🪟'},{n:'Boxe française',e:'🥊'},{n:'Lutte',e:'🤼'},{n:'Judo',e:'🥋'}];
const NIV=['Bronze','Argent','Or','Star'];
/* Défis spéciaux : 3 paliers (1, 2, 3 étoiles). La 1re étoile débloque l'avatar ; les suivantes ajoutent des étoiles dessus. */
const DEFIS_DEF={combo:[4,7,10],globe:[6,10,15],lynx:[20,50,100],turbo:[15,35,60],titan:[3,8,15],zen:[5,10,15]};
/* Avatars légendaires : débloqués par le total d'étoiles gagnées dans les défis (sur 18). */
const LEGENDES_DEF=[6,10,14,18];
/* Bonus BallStar par défaut : actions motrices valorisées pendant les matchs-défis (10 par APSA). */
const DEF={xp:{joue:10,victoire:25,bonus:5,maxObs:5,obsMatch:20,obsBonus:2},ecart:[[3,5],[6,10],[10,15]],seuils:[0,500,1000,1500],defis:DEFIS_DEF,legendes:LEGENDES_DEF,
 acts:{
  'Tennis de table':{impose:'',obs:['Varier la longueur du service','Gagner le point au service','Gagner le point balle envoyée à droite','Gagner le point balle envoyée à gauche','Réaliser un coup droit offensif (balle accélérée)','Réaliser un revers offensif (balle accélérée)','Alterner droite, gauche et droite','Réaliser une balle courte (amorti)','Réaliser une frappe rapide (smash)','Marquer sur une balle placée']},
  'Badminton':{impose:'',obs:['Marquer sur un service court','Marquer sur un service long','Réaliser un dégagement','Réaliser un amorti','Réaliser un smash','Jouer un volant croisé','Alterner avant, arrière et avant','Réaliser un contre-amorti','Se replacer après une frappe','Marquer dans un espace libre']},
  'Tennis':{impose:'',obs:['Réussir ma première balle de service','Gagner le point au service','Réaliser un coup droit croisé','Réaliser un revers croisé','Jouer une balle longue en fond de court','Réaliser une amortie','Monter au filet et conclure à la volée','Alterner droite et gauche','Se replacer au centre après une frappe','Marquer dans un espace libre']},
  'Pickleball':{impose:'',obs:['Réaliser un service profond','Réaliser un coup droit placé','Réaliser un revers placé','Réaliser un retour de service profond','Réaliser un dink','Réaliser une volée contrôlée','Réaliser un troisième coup amorti','Alterner une balle courte et longue','Se replacer avec son partenaire','Marquer dans un espace libre']},
  'Padel':{impose:'',obs:['Réaliser un service réglementaire','Réaliser un coup droit placé','Réaliser un revers placé','Réaliser un lob','Réaliser une volée','Jouer après un rebond sur la vitre','Réaliser une bandeja','Alterner une balle courte et longue','Se replacer avec son partenaire','Marquer dans un espace libre']},
  'Boxe française':{impose:'',obs:['Toucher avec un direct du bras avant','Toucher avec un direct du bras arrière','Réaliser un fouetté médian','Réaliser un chassé médian','Réaliser un revers de pied','Enchaîner deux touches différentes','Enchaîner pied et poing','Esquiver une attaque','Parer puis riposter','Toucher après un déplacement (décalage)']},
  'Lutte':{impose:'',obs:['Saisir efficacement l\'adversaire','Déséquilibrer vers l\'avant','Déséquilibrer vers l\'arrière','Faire sortir de la zone','Passer derrière l\'adversaire','Réaliser une amenée au sol','Retourner un adversaire au sol','Immobiliser l\'adversaire','Se dégager d\'un contrôle','Enchaîner deux actions offensives']},
  'Judo':{impose:'',obs:['Installer une garde efficace','Déséquilibrer vers l\'avant','Déséquilibrer vers l\'arrière','Réaliser un déplacement préparatoire','Engager une technique de jambe','Réaliser une projection maîtrisée','Enchaîner deux attaques','Réaliser une transition debout-sol','Immobiliser au sol','Sortir d\'une immobilisation']}
 }};

/* Remet un objet de réglages dans une forme propre et complète (ordre des clés fixe → code de contrôle stable). */
/* Lien de partage Nextcloud (Nuage apps.education.fr ou autre) : https://serveur/(index.php/)s/JETON */
function lienNuage(u){u=String(u||'').trim();if(!u)return'';try{const x=new URL(u);if(!/^https:$/.test(x.protocol)&&x.hostname!=='localhost')return'';return /\/s\/[A-Za-z0-9]+/.test(x.pathname)?x.origin+x.pathname.replace(/\/+$/,''):''}catch(e){return''}}
function clean(c){c=c||{};const d=clone(DEF),x=c.xp||{};
 const out={xp:{joue:N(x.joue??d.xp.joue),victoire:N(x.victoire??d.xp.victoire),bonus:N(x.bonus??d.xp.bonus),maxObs:Math.max(1,N(x.maxObs??d.xp.maxObs)),obsMatch:N(x.obsMatch??d.xp.obsMatch),obsBonus:N(x.obsBonus??d.xp.obsBonus)},
  ecart:(Array.isArray(c.ecart)?c.ecart:d.ecart).map(e=>[N(e[0]),N(e[1])]).filter(e=>e[0]>0).sort((a,b)=>a[0]-b[0]),
  seuils:Array.isArray(c.seuils)&&c.seuils.length===4?[0,N(c.seuils[1]),N(c.seuils[2]),N(c.seuils[3])]:d.seuils,defis:{},legendes:[],acts:{}};
 {const v=c.legendes;out.legendes=Array.isArray(v)&&v.length===4&&v.every(z=>N(z)>0)?v.map(N):LEGENDES_DEF.slice()}
 for(const k of Object.keys(DEFIS_DEF)){const v=(c.defis||{})[k];out.defis[k]=Array.isArray(v)&&v.length===3&&v.every(z=>N(z)>0)?v.map(N):DEFIS_DEF[k].slice()}
 for(const a of ACTS){const s=(c.acts||{})[a.n]||{},obs=Array.isArray(s.obs)&&s.obs.length?[...new Set(s.obs.map(o=>String(o).trim()).filter(Boolean))]:d.acts[a.n].obs;
  out.acts[a.n]={impose:String(s.impose||'').trim(),obs}}
 /* Envoi vers Nuage (facultatif) : lien de partage « dépôt de fichiers » saisi par le prof. Vide par défaut. */
 out.nuage=lienNuage(c.nuage);out.nuageMdp=!!out.nuage&&!!c.nuageMdp; /* le mot de passe lui-même n'est jamais dans les réglages : l'élève le tape à l'envoi */
 return out}
const isDefault=c=>JSON.stringify(clean(c))===JSON.stringify(clean(DEF));

/* Code de contrôle (empreinte du contenu des réglages). */
const SALT='BallStar·EPS·v1·raquettes&combat';
function hash(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return(4294967296*(2097151&h2)+(h1>>>0)).toString(36).toUpperCase().padStart(11,'0')}
/* Les XP d'observateur (ajoutés en v1.8) ne changent pas le code quand ils gardent leur valeur par défaut : les anciens fichiers restent valables. */
const signe=c=>{const k=clean(c);if(k.xp.obsMatch===DEF.xp.obsMatch&&k.xp.obsBonus===DEF.xp.obsBonus){delete k.xp.obsMatch;delete k.xp.obsBonus}if(!k.nuage){delete k.nuage;delete k.nuageMdp}return hash(SALT+JSON.stringify(k))};
const codeCourt=c=>isDefault(c)?'Défaut':signe(c).slice(-6);

/* XP d'un match.  nObs = nombre d'observables validés pendant le match (compté jusqu'au maximum fixé par le prof). */
function calcXP(cfg,me,adv,nObs){me=N(me);adv=N(adv);nObs=Math.max(0,Math.round(N(nObs)));const win=me>adv,diff=Math.abs(me-adv);
 let xe=0;if(win)for(const [min,xp] of cfg.ecart)if(diff>=min)xe=xp;
 const compte=Math.min(nObs,cfg.xp.maxObs);
 const r={match:cfg.xp.joue,victoire:win?cfg.xp.victoire:0,ecart:xe,bonus:compte*cfg.xp.bonus,nObs,compte};
 r.total=r.match+r.victoire+r.ecart+r.bonus;r.win=win;r.nul=me===adv;r.diff=diff;return r}
const maxEcartXP=cfg=>Math.max(0,...cfg.ecart.map(e=>e[1]));
const levelOf=(cfg,xp)=>{let l=0;cfg.seuils.forEach((s,i)=>{if(xp>=s)l=i});return l};

/* Matchs */
const isWin=r=>r['Résultat']==='Victoire'||(r['Résultat']==null&&N(r['Mon score'])>N(r['Score adversaire']));
const isLoss=r=>r['Résultat']==='Défaite';
/* Nombre d'observables validés (anciens matchs sans ce nombre : Oui = 1, Non = 0) */
const nbObs=r=>r['Observables validés']!=null&&r['Observables validés']!==''?Math.max(0,N(r['Observables validés'])):(norm(r['Observable réussi'])==='oui'?1:0);
const isOk=r=>nbObs(r)>0;
const sortRows=rows=>[...rows].sort((a,b)=>(String(a.Date)+String(a.Heure||'')).localeCompare(String(b.Date)+String(b.Heure||'')));
function streak(rows,f){let m=0,c=0;for(const r of rows){if(f(r)){c++;m=Math.max(m,c)}else c=0}return m}
const DEFIS=[
 {id:'combo',nom:'Série de feu',desc:n=>`Gagner ${n} matchs d'affilée`,val:(R)=>streak(R,isWin)},
 {id:'globe',nom:'Tour du monde',desc:n=>`Affronter ${n} adversaires différents`,val:(R)=>new Set(R.map(r=>norm(r.Adversaire)).filter(Boolean)).size},
 {id:'lynx',nom:'Œil de lynx',desc:n=>`Faire valider ${n} bonus BallStar`,val:(R,cfg)=>R.reduce((s,r)=>s+Math.min(nbObs(r),cfg.xp.maxObs),0)},
 {id:'turbo',nom:'Increvable',desc:n=>`Jouer ${n} matchs`,val:(R)=>R.length},
 {id:'titan',nom:'Rouleau compresseur',desc:n=>n>1?`Gagner ${n} matchs avec le plus gros bonus d'écart`:"Gagner un match avec le plus gros bonus d'écart",val:(R,cfg)=>{const m=maxEcartXP(cfg);return m>0?R.filter(r=>isWin(r)&&N(r['XP écart'])>=m).length:0}},
 {id:'zen',nom:'Maîtrise totale',desc:n=>`Valider au moins un bonus BallStar ${n} matchs d'affilée`,val:(R)=>streak(R,isOk)}
];
/* État d'un défi : étoiles gagnées (0 à 3), palier suivant. */
function etatDefi(d,cfg,R){const p=cfg.defis[d.id],v=d.val(R,cfg),etoiles=p.filter(b=>v>=b).length,cible=etoiles<3?p[etoiles]:p[2];
 return{...d,paliers:p,v,etoiles,done:etoiles>0,cible,texte:d.desc(cible),textes:p.map(n=>d.desc(n))}}

/* Progression d'un élève.  recalc:true → l'XP de chaque match est recalculée avec cfg (interface prof). */
/* Ligne « Observation » : l'élève était observateur d'un match (il n'y jouait pas). Elle rapporte de l'XP mais ne compte pas comme un match. */
const isObsRow=r=>r&&r.Type==='Observation';
const obsXP=(cfg,r)=>cfg.xp.obsMatch+cfg.xp.obsBonus*(Math.min(N(r['Bonus A validés']),cfg.xp.maxObs)+Math.min(N(r['Bonus B validés']),cfg.xp.maxObs));

/* Progression d'un élève.  recalc:true → l'XP de chaque ligne est recalculée avec cfg (interface prof).
   T = toutes les lignes (matchs + observations) dans l'ordre, R = matchs joués, O = matchs observés. */
function progression(cfg,rows,opt){opt=opt||{};let T=sortRows(rows);
 if(opt.recalc)T=T.map(r=>{if(isObsRow(r)){const v=obsXP(cfg,r);return{...r,'XP gagnée':v,_declare:N(r['XP gagnée'])}}
  const x=calcXP(cfg,r['Mon score'],r['Score adversaire'],nbObs(r));
  return{...r,'Résultat':x.win?'Victoire':x.nul?'Égalité':'Défaite','Observables validés':nbObs(r),'XP match':x.match,'XP victoire':x.victoire,'XP écart':x.ecart,'XP bonus':x.bonus,'XP gagnée':x.total,_declare:N(r['XP gagnée'])}});
 let cum=0;T=T.map(r=>{cum+=N(r['XP gagnée']);return{...r,_cum:cum}});
 const R=T.filter(r=>!isObsRow(r)),O=T.filter(isObsRow);
 const xp=cum,lvl=levelOf(cfg,xp);
 const defis=DEFIS.map(d=>etatDefi(d,cfg,R));
 const w=R.filter(isWin).length,l=R.filter(isLoss).length,ok=R.filter(isOk).length,obs=R.reduce((s,r)=>s+nbObs(r),0),etoiles=defis.reduce((s,d)=>s+d.etoiles,0);
 const declare=rows.reduce((s,r)=>s+N(r['XP gagnée']),0),xpObs=O.reduce((s,r)=>s+N(r['XP gagnée']),0);
 return{T,R,O,xp,xpObs,lvl,defis,w,l,ok,obs,etoiles,n:R.length,declare}}

/* Match observé partagé par QR code : données compactes + code de contrôle (un QR modifié est refusé). */
const b64e=str=>btoa(unescape(encodeURIComponent(str))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=str=>decodeURIComponent(escape(atob(String(str).replace(/-/g,'+').replace(/_/g,'/'))));
/* Format v2 (compact, depuis la v1.9) : champs séparés par « ~ », bonus BallStar donné par son numéro dans la liste.
   ~85 caractères au lieu de ~330 → QR code beaucoup plus simple (41×41 modules au lieu de 69×69), lisible par les vieux appareils. */
const clip=(t,n)=>String(t||'').replace(/~/g,'-').trim().slice(0,n);
function encodeMatch(m,cfg){const ai=ACTS.findIndex(x=>x.n===m.a),list=(cfg&&cfg.acts[m.a]||{obs:[]}).obs;
 const bo=t=>{const i=list.indexOf(t);return i>=0?String(i+1):'*'+clip(t,24)};
 const d=String(m.d||'').replace(/-/g,'').slice(2),h=String(m.h||'').replace(':','').slice(0,4);
 const f=['B2',m.id,d,h,ai>=0?ai:clip(m.a,20),...m.p.flatMap(P=>[clip(P[0],22),P[1],bo(P[2]),P[3]]),clip(m.o,22)];
 const body=f.join('~');return body+'~'+hash(SALT+'M2'+body).slice(-6)}
function decodeMatch(code,cfg){code=String(code||'').trim();
 if(code.startsWith('B2~')){const f=code.split('~');if(f.length!==15)throw new Error("ce QR code n'est pas un match Ball Star");
  const sig=f.pop(),body=f.join('~');if(sig!==hash(SALT+'M2'+body).slice(-6))throw new Error('ce QR code a été modifié');
  const [,id,d,h,ai,n0,s0,b0,c0,n1,s1,b1,c1,o]=f,a=/^\d+$/.test(ai)&&ACTS[+ai]?ACTS[+ai].n:ai,list=(cfg&&cfg.acts[a]||{obs:[]}).obs;
  const bo=t=>t.startsWith('*')?t.slice(1):(list[+t-1]||'Bonus n°'+t);
  return{v:2,id,d:`20${d.slice(0,2)}-${d.slice(2,4)}-${d.slice(4,6)}`,h:`${h.slice(0,2)}:${h.slice(2,4)}`,a,o,oc:'',p:[[n0,N(s0),bo(b0),N(c0)],[n1,N(s1),bo(b1),N(c1)]]}}
 /* ancien format v1 (JSON) : toujours accepté */
 let o;try{o=JSON.parse(b64d(code))}catch(e){throw new Error("ce QR code n'est pas un match Ball Star")}
 if(!o||o.v!==1||!Array.isArray(o.p)||o.p.length!==2)throw new Error("ce QR code n'est pas un match Ball Star");
 const {s:sig,...body}=o;if(sig!==hash(SALT+'M'+JSON.stringify(body)).slice(-8))throw new Error('ce QR code a été modifié');return body}

/* Fichier de réglages (feuille BallStar_Config) */
const CFG_SHEET='BallStar_Config';
function versLignes(cfg){cfg=clean(cfg);const r=[['Paramètre','Activité','Valeur','XP'],['XP match joué','','',cfg.xp.joue],['XP victoire','','',cfg.xp.victoire],['XP par bonus BallStar validé','','',cfg.xp.bonus],['Bonus BallStar comptés par match (maximum)','',cfg.xp.maxObs,''],['XP observateur par match observé','','',cfg.xp.obsMatch],['XP observateur par bonus saisi','','',cfg.xp.obsBonus]];
 cfg.ecart.forEach(e=>r.push(['Bonus écart','',e[0],e[1]]));[1,2,3].forEach(i=>r.push(['Seuil niveau',NIV[i],cfg.seuils[i],'']));
 DEFIS.forEach(d=>cfg.defis[d.id].forEach((v,i)=>r.push(['Défi '+(i+1)+' étoile'+(i?'s':''),d.nom,v,''])));
 cfg.legendes.forEach((v,i)=>r.push(['Avatar légendaire',String(i+1),v,'']));
 if(cfg.nuage){r.push(['Lien Nuage','',cfg.nuage,'']);if(cfg.nuageMdp)r.push(['Mot de passe Nuage demandé','','Oui',''])}
 ACTS.forEach(a=>{const c=cfg.acts[a.n];c.obs.forEach(o=>r.push(['Bonus BallStar',a.n,o,'']));if(c.impose)r.push(['Bonus BallStar imposé',a.n,c.impose,''])});
 r.push(['Format du fichier','','R2','']);const r2=signeLignes(r);r.push(['Code de contrôle R2','',r2,'']);
 /* + ancien code, pour les applis élèves pas encore mises à jour */
 r.push(['Code de contrôle','',signe(cfg),'']);return r}
/* Code de contrôle « R2 » (depuis la v2.2) : calculé sur le contenu même des lignes du fichier, et non sur la structure interne
   des réglages. Un fichier reste donc valable entre deux versions de l'appli élève et de l'appli prof. */
const cellTxt=v=>{if(v==null)return'';if(typeof v==='number')return String(v);const t=String(v).normalize('NFC').trim();return /^-?\d+(\.\d+)?$/.test(t)?String(Number(t)):t};
function signeLignes(rows){return hash(SALT+'R2'+rows.filter(r=>r&&!norm(r[0]).startsWith('codedecontrole')).map(r=>Array.from(r,cellTxt).slice(0,4).join('\u001f')).join('\u001e'))}
/* Fichiers des versions 2.0 (lien Nuage + champ mot de passe) : encore acceptés. */
function signe20(cfg,pw){const k=clean(cfg);if(k.xp.obsMatch===DEF.xp.obsMatch&&k.xp.obsBonus===DEF.xp.obsBonus){delete k.xp.obsMatch;delete k.xp.obsBonus}
 delete k.nuageMdp;if(!k.nuage)delete k.nuage;else k.nuagePw=String(pw||'').trim();return hash(SALT+JSON.stringify(k))}
/* Lit la feuille ; retourne {cfg, valide} — valide=false si le code de contrôle manque ou ne correspond pas. */
function depuisLignes(rows){const c={xp:{},ecart:[],seuils:[0,0,0,0],acts:{},defis:{},legendes:[0,0,0,0]};let code='',codeR2='',seen=0,pw20='';
 for(const row of rows.slice(1)){const [p,a,v,x]=Array.from(row||[],z=>z==null?'':z),k=norm(p),act=ACTS.find(z=>norm(z.n)===norm(a));
  if(k==='xpmatchjoue'){c.xp.joue=N(x);seen++}else if(k==='xpvictoire'){c.xp.victoire=N(x);seen++}else if(k==='xpobservablereussi'||k==='xpparobservablevalide'||k==='xpparbonusballstarvalide'){c.xp.bonus=N(x);seen++}
  else if(k.startsWith('observablescomptes')||k.startsWith('bonusballstarcomptes')){c.xp.maxObs=N(v);seen++}
  else if(k==='xpobservateurparmatchobserve'){c.xp.obsMatch=N(x);seen++}
  else if(k==='xpobservateurparbonussaisi'){c.xp.obsBonus=N(x);seen++}
  else if(k==='liennuage'){c.nuage=String(v).trim();seen++}
  else if(k==='motdepassenuagedemande'){c.nuageMdp=norm(v)==='oui';seen++}
  else if(k==='motdepassenuage'){pw20=String(v).trim();c.nuageMdp=!!pw20}
  else if(k==='avatarlegendaire'){const i=N(a)-1;if(i>=0&&i<4){c.legendes[i]=N(v);seen++}}
  else if(/^defi[123]etoiles?$/.test(k)){const d=DEFIS.find(z=>norm(z.nom)===norm(a));if(d){c.defis=c.defis||{};(c.defis[d.id]=c.defis[d.id]||[0,0,0])[N(k[4])-1]=N(v);seen++}}
  else if(k==='bonusecart'){c.ecart.push([N(v),N(x)]);seen++}
  else if(k==='seuilniveau'){const i=NIV.findIndex(n=>norm(n)===norm(a));if(i>0){c.seuils[i]=N(v);seen++}}
  else if((k==='observable'||k==='bonusballstar')&&act&&String(v).trim()){c.acts[act.n]=c.acts[act.n]||{obs:[],impose:''};c.acts[act.n].obs.push(String(v).trim());seen++}
  else if((k==='observableimpose'||k==='bonusballstarimpose')&&act){c.acts[act.n]=c.acts[act.n]||{obs:[],impose:''};c.acts[act.n].impose=String(v).trim();seen++}
  else if(k==='codedecontrole')code=String(v).trim()
  else if(k==='codedecontroler2')codeR2=String(v).trim()}
 if(!seen)throw new Error('aucun réglage reconnu');
 if(!c.seuils[1])c.seuils=DEF.seuils.slice();
 const cfg=clean(c);return{cfg,valide:(!!codeR2&&codeR2===signeLignes(rows))||(!!code&&(code===signe(cfg)||code===signe20(cfg,pw20)))}}

window.BSRULES={hashTxt:t=>hash(SALT+t),lienNuage,isObsRow,obsXP,encodeMatch,decodeMatch,ACTS,NIV,DEF,DEFIS,DEFIS_DEF,LEGENDES_DEF,etatDefi,nbObs,clean,isDefault,signe,codeCourt,calcXP,levelOf,maxEcartXP,isWin,isLoss,isOk,sortRows,progression,CFG_SHEET,versLignes,depuisLignes,norm,N};
})();
