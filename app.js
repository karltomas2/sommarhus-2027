'use strict';
const $=i=>document.getElementById(i),e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const kr=v=>Math.round(v).toLocaleString('sv-SE').replace(/\s/g,'\u00a0')+'\u00a0kr',de=v=>String(v).replace('.',','),tim=m=>(m>=60?Math.floor(m/60)+' tim ':'')+(m%60?m%60+' min':'');
const VN={26:'28 juni–5 juli',28:'Vecka 28'},MON=['januari','februari','mars','april','maj','juni','juli'],BRANSLE=1500,TAK=70000;
const H=Object.fromEntries(HUS.map(d=>[d.k,d])),LANDER=[...new Set(HUS.map(d=>d.co))];
const dat=d=>+d.slice(8)+' '+MON[+d.slice(5,7)-1],per=w=>w.d[0].slice(5,7)===w.d[1].slice(5,7)?+w.d[0].slice(8)+'–'+dat(w.d[1]):dat(w.d[0])+'–'+dat(w.d[1]);
const bild=(u,b)=>u+'?im_w='+b;

/* Läge */
const B0={mat:14000,akt:4500,bag:2500},V0={pris:3,vand:3,berg:2,bad:3,rest:3,flyg:1,sval:1,rate:2};
const nytt=()=>({w:'x',f:{pris:TAK},t:[],bort:[],v:{...V0},b:{...B0},s:'pass'});
let S=nytt(),FAV=[],LF=[],JMF=[],bara='',flik='krav';
const delar=d=>(b=>b?[['Boende',b.house/3],['Flyg',b.fly],['Väskor',S.b.bag],['Hyrbil och bränsle',d.car+BRANSLE],['Mat',S.b.mat],['Aktiviteter',S.b.akt]]:null);
const tot=(d,w)=>d.ve[w]?delar(d)(d.ve[w]).reduce((a,x)=>a+x[1],0):null;
const vald=d=>{if(S.w!=='x')return d.ve[S.w]?S.w:null;const a=tot(d,'26'),b=tot(d,'28');return a==null?'28':b==null?'26':b<a?'28':'26'};
const visv=d=>vald(d)||(d.ve[26]?'26':'28'),P=d=>tot(d,visv(d)),W=d=>d.ve[visv(d)];
const direkt=d=>!W(d).byte;

/* Krav: dir 'max' släpper igenom värden under reglaget, 'min' värden över */
const F=[
 {id:'pris',n:'Totalt per familj',dir:'max',a:44000,b:86000,st:1000,g:P,t:v=>'högst '+kr(v)},
 {id:'rate',n:'Airbnb-betyg',dir:'min',a:4.4,b:5,st:.05,g:d=>d.rate,t:v=>'minst '+de(v.toFixed(2).replace(/0$/,''))},
 {id:'revs',n:'Antal omdömen',dir:'min',a:0,b:100,st:5,g:d=>Math.min(d.revs,100),t:v=>'minst '+v},
 {id:'flyg',n:'Bil från flygplatsen',dir:'max',a:0,b:225,st:5,g:d=>d.flyg.m,t:v=>'högst '+tim(v)},
 {id:'bad',n:'Till badplats',dir:'max',a:0,b:30,st:.5,g:d=>Math.min(d.bad.km,30),t:v=>'högst '+de(v)+' km'},
 {id:'berg',n:'Bil till bergsvandring',dir:'max',a:0,b:65,st:1,g:d=>d.berg.m??65,t:v=>'högst '+v+' min'},
 {id:'rest',n:'Restauranger inom 1,5 km',dir:'min',a:3,b:50,st:1,g:d=>Math.min(d.rest.n,50),t:v=>'minst '+v},
 {id:'vand',n:'Vandring i området',dir:'min',a:1,b:5,st:1,g:d=>d.vand.s,t:v=>'minst '+v+' av 5'},
 {id:'varm',n:'Normal dagstemperatur',dir:'max',a:21,b:33,st:.5,g:d=>W(d).te.mx,t:v=>'högst '+de(v)+'°'},
 {id:'bd',n:'Sovrum',dir:'min',a:4,b:9,st:1,g:d=>d.bd,t:v=>'minst '+v},
 {id:'bt',n:'Badrum',dir:'min',a:2,b:8,st:.5,g:d=>d.bt,t:v=>'minst '+de(v)},
 {id:'pl',n:'Sängplatser utan bäddsoffa',dir:'min',a:10,b:26,st:1,g:d=>d.pl[0]-d.pl[1],t:v=>'minst '+v}];
const noll=f=>f.dir==='max'?f.b:f.a,varde=f=>S.f[f.id]??noll(f),ok=(f,d)=>varde(f)===noll(f)||(f.dir==='max'?f.g(d)<=varde(f)+1e-9:f.g(d)>=varde(f)-1e-9);
const K=[
 ['egen','Egen pool',d=>d.pk==='egen'],['pool','Pool, egen eller delad',d=>d.pk!=='ingen'],['direkt','Direktflyg',direkt],['avb','Fri avbokning',d=>!!W(d).avb],
 ['ac','Luftkonditionering',d=>d.ac===1],['adv','Höghöjdsbana eller zipline',d=>d.adv],['hav','Bad i havet',d=>d.bad.t==='hav'],['sjo','Bad i sjö',d=>d.bad.t==='sjö'],['bada','Går att boka båda veckorna',d=>d.ve[26]&&d.ve[28]]];
const KM=Object.fromEntries(K.map(k=>[k[0],k]));
const kl=v=>Math.max(0,Math.min(1,v)),fem=v=>(v-1)/4;
const V=[['pris','Lågt pris',d=>kl((80000-P(d))/35000)],['vand','Bra vandring',d=>fem(d.vand.s)],['berg','Nära till bergen',d=>fem(d.berg.s)],['bad','Nära till bad och pool',d=>fem(d.bad.s)],['rest','Restauranger till fots',d=>fem(d.rest.s)],['flyg','Kort bilresa från flyget',d=>fem(d.flyg.s)],['sval','Svalt väder',d=>kl((32-W(d).te.mx)/10)],['rate','Högt Airbnb-betyg',d=>kl((d.rate-4.4)/.6)]];
const VT=['Spelar ingen roll','Lite','Ganska','Viktigt','Mycket','Allra viktigast'];
const pass=d=>{let a=0,b=0;for(const [id,,g] of V){const w=S.v[id]**1.5;a+=w*g(d);b+=w}return b?Math.round(a/b*100):null};
const krav=()=>[...F.filter(f=>varde(f)!==noll(f)).map(f=>({n:f.n,g:d=>ok(f,d),slapp:()=>{delete S.f[f.id];if(f.id==='pris')S.f.pris=f.b}})),...S.t.map(t=>({n:KM[t][1],g:KM[t][2],slapp:()=>S.t=S.t.filter(x=>x!==t)})),...(S.w!=='x'?[{n:VN[S.w],g:d=>!!d.ve[S.w],slapp:()=>S.w='x'}]:[]),...(S.bort.length?[{n:'Länder',g:d=>!S.bort.includes(d.co),slapp:()=>S.bort=[]}]:[]),...(bara==='fav'?[{n:'Bara favoriter',g:d=>FAV.includes(d.k),slapp:()=>bara=''}]:bara==='lf'?[{n:'Husen i länken',g:d=>LF.includes(d.k),slapp:()=>bara=''}]:[])];

/* Dela och spara */
const kod=()=>{const q=new URLSearchParams();if(S.w!=='x')q.set('v',S.w);const n=nytt();
 for(const f of F){const v=varde(f);if(v!==(n.f[f.id]??noll(f)))q.set(f.id,+v.toFixed(2))}
 if(S.t.length)q.set('krav',S.t.join('.'));if(S.bort.length)q.set('utan',S.bort.map(c=>LANDER.indexOf(c)).join('.'));
 const v=V.map(x=>S.v[x[0]]).join('');if(v!==V.map(x=>V0[x[0]]).join(''))q.set('vikt',v);
 const b=[S.b.mat,S.b.akt,S.b.bag].join('.');if(b!==[B0.mat,B0.akt,B0.bag].join('.'))q.set('kassa',b);
 if(S.s!=='pass')q.set('sort',S.s);return q};
const avkod=q=>{const n=nytt(),i=(v,a,b)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):a;
 if(['26','28'].includes(q.get('v')))n.w=q.get('v');for(const f of F)if(q.has(f.id))n.f[f.id]=i(q.get(f.id),f.a,f.b);
 n.t=(q.get('krav')||'').split('.').filter(t=>KM[t]);n.bort=(q.get('utan')||'').split('.').filter(x=>x!=='').map(x=>LANDER[x]).filter(Boolean);
 if(/^[0-5]{8}$/.test(q.get('vikt')))V.forEach((x,j)=>n.v[x[0]]=+q.get('vikt')[j]);
 const b=(q.get('kassa')||'').split('.');if(b.length===3){n.b.mat=i(b[0],0,25000);n.b.akt=i(b[1],0,15000);n.b.bag=i(b[2],0,6000)}
 if(['pris','rate','sval','flyg'].includes(q.get('sort')))n.s=q.get('sort');return n};
const spara=()=>{try{localStorage.setItem('sommarhus27',JSON.stringify({q:kod().toString(),fav:FAV}))}catch(x){}};
const besked=t=>{const b=$('besked');b.textContent=t;b.classList.add('pa');clearTimeout(besked.t);besked.t=setTimeout(()=>b.classList.remove('pa'),2600)};
const lank=()=>{const q=kod();if(FAV.length)q.set('fav',FAV.join('.'));return location.href.split('#')[0]+(q.size?'#'+q:'')};
$('dela').onclick=async()=>{const url=lank();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Sommarhus 2027',url});else{await navigator.clipboard.writeText(url);besked('Länken är kopierad')}}catch(x){if(x.name!=='AbortError')prompt('Kopiera länken',url)}};

/* Reglage */
const drag=(r)=>{const p=(r.value-r.min)/(r.max-r.min);r.style.setProperty('--p',`calc(${p*100}% + ${(0.5-p)*22}px)`)};
const bygg=()=>{
 $('krav').innerHTML=F.map(f=>`<div class="reg" id="r-${f.id}"><div class="hd"><label for="i-${f.id}">${f.n}</label><output for="i-${f.id}"></output></div><div class="prickar" aria-hidden="true">${HUS.map(d=>`<i data-k="${d.k}"></i>`).join('')}</div><input type="range" id="i-${f.id}" min="${f.a}" max="${f.b}" step="${f.st}" style="${f.dir==='max'?'--a:var(--gran);--b:var(--linje)':'--a:var(--linje);--b:var(--gran)'}"></div>`).join('');
 $('kryss').innerHTML=K.map(k=>`<button data-t="${k[0]}">${k[1]}</button>`).join('');
 $('lander').innerHTML=LANDER.map(c=>`<button data-c="${c}">${c}</button>`).join('');
 const enkel=(id,n,a,b,s)=>`<div class="reg"><div class="hd"><label for="${id}">${n}</label><output for="${id}"></output></div><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" style="--a:var(--gran);--b:var(--linje);margin-top:4px"></div>`;
 $('vikter').innerHTML=V.map(v=>enkel('v-'+v[0],v[1],0,5,1)).join('');
 $('budget').innerHTML=enkel('b-mat','Mat för veckan',0,25000,500)+enkel('b-akt','Aktiviteter',0,15000,500)+enkel('b-bag','Incheckade väskor',0,6000,500);
 for(const f of F)$('i-'+f.id).oninput=x=>{S.f[f.id]=+x.target.value;rita()};
 for(const v of V)$('v-'+v[0]).oninput=x=>{S.v[v[0]]=+x.target.value;S.s='pass';rita()};
 for(const b of ['mat','akt','bag'])$('b-'+b).oninput=x=>{S.b[b]=+x.target.value;rita()};
};
const prickar=(f,inne)=>{const l=$('r-'+f.id),n={};for(const i of l.querySelectorAll('.prickar i')){const d=H[i.dataset.k],p=kl((f.g(d)-f.a)/(f.b-f.a)),c=Math.round(p*36);n[c]=(n[c]||0)+1;const h=n[c]-1;i.style.left=p*100+'%';i.style.bottom=(h<4?h*8:24)+'px';i.className=(inne.has(d.k)?'':'ute')}};
const reglage=inne=>{
 for(const f of F){const r=$('i-'+f.id),v=varde(f),pa=v!==noll(f);r.value=v;drag(r);const t=pa?f.t(v):'ingen gräns';r.setAttribute('aria-valuetext',t);$('r-'+f.id).querySelector('output').textContent=t;$('r-'+f.id).classList.toggle('pa',pa);prickar(f,inne)}
 for(const v of V){const r=$('v-'+v[0]);r.value=S.v[v[0]];drag(r);r.setAttribute('aria-valuetext',VT[r.value]);r.parentNode.querySelector('output').textContent=VT[r.value]}
 for(const b of ['mat','akt','bag']){const r=$('b-'+b);r.value=S.b[b];drag(r);r.setAttribute('aria-valuetext',kr(S.b[b]));r.parentNode.querySelector('output').textContent=kr(S.b[b])}
 for(const b of $('kryss').children)b.setAttribute('aria-pressed',S.t.includes(b.dataset.t));
 for(const b of $('lander').children)b.setAttribute('aria-pressed',!S.bort.includes(b.dataset.c));
 for(const b of document.querySelectorAll('[data-w]'))b.setAttribute('aria-pressed',b.dataset.w===S.w);
 $('sort').value=S.s;$('barafav').setAttribute('aria-pressed',bara==='fav');$('barafav').textContent=`Bara favoriter (${FAV.length})`};
$('kryss').onclick=x=>{const t=x.target.dataset.t;if(t){S.t=S.t.includes(t)?S.t.filter(y=>y!==t):[...S.t,t];rita()}};
$('lander').onclick=x=>{const c=x.target.dataset.c;if(c){S.bort=S.bort.includes(c)?S.bort.filter(y=>y!==c):[...S.bort,c];rita()}};
$('vecka').onclick=x=>{const w=x.target.dataset.w;if(w){S.w=w;rita()}};
$('sort').onchange=x=>{S.s=x.target.value;rita()};$('barafav').onclick=()=>{bara=bara==='fav'?'':'fav';rita()};
$('nolla').onclick=()=>{S=nytt();bara='';rita()};
const visaflik=(n,fok)=>{flik=n;for(const b of $('flikar').children){const v=b.id==='f-'+n;b.setAttribute('aria-selected',v);b.tabIndex=v?0:-1;$(b.getAttribute('aria-controls')).hidden=!v;if(v&&fok)b.focus()}$('panel').scrollTop=0};
$('flikar').onclick=x=>{if(x.target.id)visaflik(x.target.id.slice(2))};
$('flikar').onkeydown=x=>{const a=['krav','vikt','budget'],i=a.indexOf(flik),s={ArrowRight:1,ArrowLeft:-1}[x.key];if(s){x.preventDefault();visaflik(a[(i+s+3)%3],1)}};
const panel=v=>{$('panel').classList.toggle('oppen',v);if(v)$('pstang').focus();else $('oppna').focus()};
$('oppna').onclick=()=>panel(true);$('pstang').onclick=$('visa').onclick=()=>panel(false);
document.addEventListener('keydown',x=>{if(x.key==='Escape'&&$('panel').classList.contains('oppen'))panel(false)});

/* Karta */
const EU=[[41,-8.3],[47.7,12.9]],karta=L.map('karta',{minZoom:3,maxZoom:17,scrollWheelZoom:false,zoomSnap:.25,zoomControl:false,worldCopyJump:true});
L.control.zoom({position:'bottomright',zoomInTitle:'Zooma in',zoomOutTitle:'Zooma ut'}).addTo(karta);
for(const [z,n] of [['land',200],['vatten',210]]){karta.createPane(z).style.zIndex=n}
const rl=L.canvas({pane:'land',padding:.6}),rv=L.canvas({pane:'vatten',padding:.6});
for(const [h,p] of KARTA.land)L.polygon(p,{renderer:rl,interactive:false,fillOpacity:1,fillColor:h?'#8fc79a':'#d3e4d2',color:'#fff',weight:1.4,smoothFactor:.6}).addTo(karta);
for(const p of KARTA.flod)L.polyline(p,{renderer:rv,interactive:false,color:'#a5d0e4',weight:1.2}).addTo(karta);
for(const p of KARTA.sjo)L.polygon(p,{renderer:rv,interactive:false,stroke:false,fillOpacity:1,fillColor:'#a5d0e4'}).addTo(karta);
karta.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Natural Earth');
/* Detaljkartan tar över först när man zoomat in */
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{minZoom:9,maxZoom:17,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',zIndex:300}).addTo(karta);
karta.getPane('tilePane').style.zIndex=300;
for(const [n,a,o] of [['Genève',46.238,6.109],['Lyon',45.726,5.081],['Nice',43.665,7.215],['Venedig',45.505,12.352],['Bergamo',45.669,9.704],['Milano',45.63,8.723],['München',48.354,11.786],['Zürich',47.458,8.548],['Paris',48.728,2.359],['Biarritz',43.468,-1.531],['Porto',41.237,-8.67],['Montréal',45.47,-73.74]])L.marker([a,o],{pane:'tilePane',interactive:false,keyboard:false,icon:L.divIcon({className:'fp',iconSize:[0,0],html:`<i></i><span>${n}</span>`})}).addTo(karta);
const hem=()=>karta.fitBounds(EU,{animate:false,paddingTopLeft:[34,44],paddingBottomRight:[34,matchMedia('(max-width:640px)').matches?40:76]});hem();
const M={};for(const d of HUS){const m=L.marker(d.geo,{icon:L.divIcon({className:'',iconSize:[0,0],html:'<span class="flagga"></span>'}),keyboard:true,title:d.place,alt:d.place,riseOnHover:true}).addTo(karta);
 m.on('click',()=>oppnaHus(d.k));m.on('mouseover',()=>lyft(d.k,true));m.on('mouseout',()=>lyft(d.k,false));m.on('add',()=>0);M[d.k]=m}
/* Flaggor som skulle ligga på varandra knuffas isär */
const knuff=()=>{const L2=[],kx=karta.getSize().x;for(const d of [...HUS].sort((a,b)=>b.geo[0]-a.geo[0])){const el=M[d.k].getElement(),f=el?.firstElementChild;if(!f)continue;f.style.marginLeft=f.style.marginTop='';if(el.classList.contains('ute'))continue;
 const p=karta.latLngToContainerPoint(d.geo),w=f.offsetWidth+4,h=f.offsetHeight+7;let b=[0,0];
 sok:for(let r=0;r<150;r+=6)for(let a=0;a<360;a+=30){const x=Math.cos(a*Math.PI/180)*r,y=-Math.sin(a*Math.PI/180)*r;const ux=p.x+x;if(r&&(ux<w/2+4||ux>kx-w/2-4)&&p.x>0&&p.x<kx)continue;if(!L2.some(q=>Math.abs(q[0]-p.x-x)<(q[2]+w)/2&&Math.abs(q[1]-p.y-y)<h)){b=[x,y];break sok}if(!r)break}
 f.style.marginLeft=b[0]+'px';f.style.marginTop=b[1]+'px';L2.push([p.x+b[0],p.y+b[1],w])}};
karta.on('zoomend resize',knuff);
const lyft=(k,v)=>{M[k].getElement()?.firstElementChild.classList.toggle('lyft',v);M[k].setZIndexOffset(v?1000:0);for(const i of document.querySelectorAll(`.prickar i[data-k="${k}"]`))i.classList.toggle('lyft',v)};
let bort=false;$('kanada').onclick=()=>{bort=!bort;if(bort)karta.setView(H.tremb.geo,7,{animate:false});else hem();$('kanada').textContent=bort?'Tillbaka till Europa':'Visa Kanada'};$('kanada').textContent='Visa Kanada';

/* Lista */
const hj='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.500 2.800c0 6.200-8.500 11.300-8.500 11.300z"/></svg>',pil=r=>`<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${r?'M6 2l7 7-7 7':'M12 2L5 9l7 7'}" fill="none" stroke="currentColor" stroke-width="2.600"/></svg>`;
const veckor=d=>`<div class="veckor">${['26','28'].map(w=>{const v=d.ve[w],t=tot(d,w);return `<div><small>${v&&w==='28'&&v.d[0]!=='2027-07-12'?'Vecka 28, '+per(v):w==='28'?'Vecka 28, 12–19 juli':VN[w]}</small>${v?`<strong class="${t>TAK?'over':''}">${kr(t)}</strong>`:'<span class="nej">Går inte att boka</span>'}</div>`}).join('')}</div>`;
const skillnad=d=>{if(!d.ve[26]||!d.ve[28])return `Pris per familj. Går bara att boka ${d.ve[26]?'28 juni–5 juli':'vecka 28'}.`;const a=Math.round(tot(d,'28')-tot(d,'26'));return Math.abs(a)<100?'Samma pris per familj båda veckorna.':`Vecka 28 är ${kr(Math.abs(a))} ${a>0?'dyrare':'billigare'} per familj.`};
const kort=d=>{const p=pass(d),x=[];if(d.box)x.push(`<b>${e(d.box[0])}</b> ${e(d.box[1])}`);if(!direkt(d))x.push(`<b>Inte direktflyg.</b> Ett byte till ${e(d.flyg.city)}.`);if(!W(d).avb)x.push('<b>Ingen fri avbokning.</b>');
 return `<article class="kort" data-k="${d.k}"><div class="bild"><div class="rulle" tabindex="-1">${d.pics.map((u,i)=>`<img src="${bild(u,720)}" alt="${i?'':'Huset i '+e(d.place)}" loading="lazy" referrerpolicy="no-referrer">`).join('')}</div><button class="bl v" data-bl="-1" aria-label="Förra bilden" hidden>${pil(0)}</button><button class="bl h" data-bl="1" aria-label="Nästa bild">${pil(1)}</button><button class="hj2" data-fav aria-label="Favorit, ${e(d.place)}" aria-pressed="${FAV.includes(d.k)}">${hj}</button>${p==null?'':`<span class="passar">Passar oss <b>${p} %</b></span>`}</div>
<h2><button data-mer>${e(d.place)}</button></h2><p class="ti">${e(d.co)}. ${e(d.title)}</p>${veckor(d)}<p class="skill">${skillnad(d)}</p>
<ul class="fakta"><li>${de(d.rate)} på Airbnb (${d.revs})</li><li>${d.bd} sovrum, ${de(d.bt)} badrum</li><li>${{egen:'Egen pool',delad:'Delad pool',ingen:'Ingen pool'}[d.pk]}</li><li>${de(d.bad.km)} km till bad i ${{hav:'havet',sjö:'sjö',flod:'flod'}[d.bad.t]}</li><li>${d.berg.m==null?'Inga berg':d.berg.m+' min till bergsvandring'}</li><li>${Math.round(W(d).te.mx)}° på dagen</li></ul>
${x.length?`<p class="varn">${x.join('<br>')}</p>`:''}<div class="kn"><button data-mer class="stark">Mer om huset</button><button data-jmf aria-pressed="${JMF.includes(d.k)}">Jämför</button></div></article>`};
const lista=$('lista');let nyckel='';
const rita=()=>{const kv=krav(),in_=HUS.filter(d=>kv.every(k=>k.g(d))),inne=new Set(in_.map(d=>d.k));
 const c={pass:(a,b)=>pass(b)-pass(a)||P(a)-P(b),pris:(a,b)=>P(a)-P(b),rate:(a,b)=>b.rate-a.rate||b.revs-a.revs,sval:(a,b)=>W(a).te.mx-W(b).te.mx,flyg:(a,b)=>a.flyg.m-b.flyg.m}[S.s];in_.sort(c);
 reglage(inne);$('antal').textContent=in_.length===HUS.length?`Alla ${HUS.length} hus passar`:in_.length?`${in_.length} av ${HUS.length} hus passar`:'Inget hus passar';$('antal').insertAdjacentHTML('beforeend','<small>Tusen kr per familj på kartan</small>');$('visa').textContent=`Visa ${in_.length} hus`;
 for(const d of HUS){const el=M[d.k].getElement();el.classList.toggle('ute',!inne.has(d.k));const f=el.firstElementChild;f.innerHTML=Math.round(P(d)/1000)+'<span> tkr</span>';f.classList.toggle('fav',FAV.includes(d.k))}knuff();
 /* Vad ska man släppa på? */
 const fa=in_.length<4&&!(bara&&in_.length),s=fa?kv.map(k=>({k,n:HUS.filter(d=>kv.every(o=>o===k||o.g(d))).length-in_.length})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n).slice(0,4):[];
 $('tips').innerHTML=fa?`<div class="slapp"><b>${in_.length?'Få hus kvar.':'Inga hus klarar alla krav.'}</b> ${s.length?'Släpp ett krav för att få fler:':kv.length>1?'Flera krav stoppar samtidigt, så släpp ett par av dem.':''}<div>${s.map((x,i)=>`<button data-i="${i}">${e(x.k.n)}, ${x.n} hus till</button>`).join('')||'<button data-i="a">Nollställ kraven</button>'}</div></div>`:'';
 $('tips').onclick=x=>{const i=x.target.dataset.i;if(i==null)return;if(i==='a'){S=nytt();bara=''}else s[i].k.slapp();rita()};
 /* Korten byter plats i stället för att blinka till */
 const fore={},rull={},akt=document.activeElement,ak=lista.contains(akt)&&[akt.closest('.kort')?.dataset.k,[...akt.closest('.kort')?.querySelectorAll('button')||[]].indexOf(akt)];
 for(const el of lista.children){fore[el.dataset.k]=el.getBoundingClientRect();rull[el.dataset.k]=el.querySelector('.rulle').scrollLeft}
 const nk=in_.map(d=>d.k).join(),byt=nk!==nyckel;nyckel=nk;const gamla=Object.fromEntries([...lista.children].map(x=>[x.dataset.k,x]));
 const nya=in_.map(d=>{const h=kort(d),g=gamla[d.k];if(g&&g.h===h)return g;const t=document.createElement('template');t.innerHTML=h;const n=t.content.firstElementChild;n.h=h;if(g)n.querySelector('.rulle').replaceWith(g.querySelector('.rulle'));return n});
 lista.replaceChildren(...nya);for(const el of nya){const r=el.querySelector('.rulle');if(rull[el.dataset.k])r.scrollLeft=rull[el.dataset.k];pilar(r)}
 if(ak&&ak[0]){const n=lista.querySelector(`[data-k="${ak[0]}"]`);n?.querySelectorAll('button')[ak[1]]?.focus({preventScroll:true})}
 if(byt&&!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const el of nya){const a=fore[el.dataset.k],b=el.getBoundingClientRect();if(b.top>innerHeight*1.5||b.bottom<-200)continue;if(a&&(Math.abs(a.top-b.top)>2||Math.abs(a.left-b.left)>2))el.animate([{transform:`translate(${a.left-b.left}px,${Math.max(-600,Math.min(600,a.top-b.top))}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.7,.2,1)'})}
 tray();spara();const c0=LANDER.map(c=>{const a=HUS.filter(d=>d.co===c).map(P);return [c,a.length,Math.min(...a),Math.max(...a)]});for(const [c,n,a,b] of c0){const x=document.querySelector(`[data-land="${c}"]`);if(x)x.textContent=`${n} hus, ${a===b?kr(a):kr(a)+' till '+kr(b)}`}};
const pilar=r=>{const p=r.parentNode,i=Math.round(r.scrollLeft/(r.clientWidth||1));p.querySelector('.v').hidden=i<=0;p.querySelector('.h').hidden=i>=r.children.length-1};
lista.addEventListener('scroll',x=>{if(x.target.classList.contains('rulle'))pilar(x.target)},true);
const vaxla=(a,k)=>a.includes(k)?a.filter(x=>x!==k):[...a,k];
lista.onclick=x=>{const b=x.target.closest('button'),c=x.target.closest('.kort');if(!c)return;const k=c.dataset.k;
 if(!b){if(x.target.tagName==='IMG')oppnaHus(k);return}
 if(b.dataset.bl){const r=c.querySelector('.rulle');r.scrollBy({left:+b.dataset.bl*r.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 else if('fav' in b.dataset){FAV=vaxla(FAV,k);rita()}else if('jmf' in b.dataset)jamfor(k);else if('mer' in b.dataset)oppnaHus(k)};
lista.addEventListener('pointerover',x=>{const k=x.target.closest('.kort')?.dataset.k;if(k!==lista.k){if(lista.k)lyft(lista.k,false);lista.k=k;if(k)lyft(k,true)}});lista.addEventListener('pointerleave',()=>{if(lista.k)lyft(lista.k,false);lista.k=null});

/* Ett hus */
const pr=v=>`<span class="fem" role="img" aria-label="${v} av 5">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'p':''}"></i>`).join('')}</span>`;
const flyglank=(d,w)=>'https://www.google.com/travel/flights?q='+encodeURIComponent(`Flights from ARN to ${d.flyg.ap} on ${w.d[0]} through ${w.d[1]} for 4 adults`)+'&curr=SEK&hl=sv',buo=(d,w)=>`https://www.airbnb.se/rooms/${d.id}?check_in=${w.d[0]}&check_out=${w.d[1]}&adults=12`;
const oppnaHus=(k,tyst)=>{const d=H[k],w=['26','28'].filter(x=>d.ve[x]),v=visv(d),D=w.map(x=>delar(d)(d.ve[x]));
 $('hus').innerHTML=`<div class="dsth"><button class="dst" data-stang aria-label="Stäng">×</button></div><div class="dbild">${d.pics.map((u,i)=>`<img src="${bild(u,i?480:960)}" alt="" referrerpolicy="no-referrer">`).join('')}</div><div class="di"><h2>${e(d.place)}</h2><p class="ti">${e(d.co)}. ${e(d.title)}</p><p class="ing">${e(d.txt)}</p>
${d.box?`<p class="varn" style="margin-top:18px"><b>${e(d.box[0])}</b> ${e(d.box[1])}</p>`:''}
<h3>Vad det kostar per familj</h3><p style="margin-bottom:8px">${skillnad(d)}</p><div class="tabw"><table><thead><tr><th></th>${w.map(x=>`<th>${per(d.ve[x])}</th>`).join('')}</tr></thead><tbody>${D[0].map((r,i)=>`<tr><th>${r[0]}</th>${D.map(c=>`<td>${kr(c[i][1])}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th>Totalt</th>${w.map(x=>`<td>${kr(tot(d,x))}</td>`).join('')}</tr></tbody></table></div><p class="ti">Hela huset kostar ${w.map(x=>kr(d.ve[x].house)+(w.length>1?' '+per(d.ve[x]):'')).join(' och ')}.</p>
<div class="kn" style="margin-top:16px">${w.map((x,i)=>`<a class="lank ${i?'':'stark'}" target="_blank" rel="noopener" href="${buo(d,d.ve[x])}">Airbnb ${per(d.ve[x])}</a>`).join('')}${w.map(x=>`<a class="lank" target="_blank" rel="noopener" href="${flyglank(d,d.ve[x])}">Flyg ${per(d.ve[x])}</a>`).join('')}</div>
<h3>Betyg</h3><dl class="bet">${[['Vandring',d.vand],['Restauranger',d.rest],['Bad och pool',d.bad],['Nära bergen',d.berg],['Flygplats',{s:d.flyg.s,x:`${tim(d.flyg.m)} med bil (${d.flyg.km} km) från ${d.flyg.city}`}]].map(b=>`<div><dt>${b[0]}</dt><dd>${pr(b[1].s)}</dd><dd>${e(b[1].x)}</dd></div>`).join('')}</dl>
<div class="tva"><div><h3>Göra</h3><ul>${d.acts.map(a=>`<li>${e(a)}</li>`).join('')}</ul><h3>Tänk på</h3><p>${e(d.watch)}</p></div><div><h3>Huset</h3><p>${d.bd} sovrum, ${de(d.bt)} badrum och ${d.pl[0]} sängplatser${d.pl[1]?`, varav ${d.pl[1]} på bäddsoffa`:''}. ${e(d.sov[1])}</p><p style="margin-top:8px">${e(d.pool)}. ${['Ingen luftkonditionering.','Luftkonditionering finns.','Luftkonditionering nämns inte.'][d.ac]}</p>
<h3>Flyg och avbokning</h3>${w.map(x=>{const q=d.ve[x];return `<p style="margin-bottom:8px"><b>${per(q)}:</b> ${kr(q.fly)} för fyra till ${e(d.flyg.city)}. ${e(q.flyt)}. ${q.avb?`Fri avbokning före ${q.avb}.`:'Ingen fri avbokning.'} ${q.byte?'<b>Inte direktflyg.</b> '+e(q.byte):''}</p>`}).join('')}
<h3>Värme</h3>${w.map(x=>{const t=d.ve[x].te;return `<p><b>${per(d.ve[x])}:</b> ${Math.round(t.mx)}° på dagen, ${Math.round(t.mn)}° på natten. ${t.hot<10?'Sällan':t.hot+' % av dagarna'} över 30°.</p>`}).join('')}</div></div>
<figure><img src="${d.ort.img}" alt="${e(d.ort.cap)}" loading="lazy"><figcaption>${e(d.ort.cap)}. <a href="${e(d.ort.src)}" target="_blank" rel="noopener">${e(d.ort.cred)}</a></figcaption></figure></div>`;
 if(!$('hus').open)$('hus').showModal();$('hus').scrollTop=0;$('hus').querySelector('.dst').focus({preventScroll:true})};

/* Jämför */
const jamfor=k=>{if(!JMF.includes(k)&&JMF.length>=4){besked('Högst fyra hus åt gången');return}JMF=vaxla(JMF,k);rita()};
const tray=()=>{const t=$('tray');t.hidden=!JMF.length;t.innerHTML=JMF.length?`<span>${JMF.length} hus valda</span><button data-rensa>Rensa</button><button class="stark" data-ja ${JMF.length<2?'disabled':''}>${JMF.length<2?'Välj ett till':'Jämför'}</button>`:''};
$('tray').onclick=x=>{if('rensa' in x.target.dataset){JMF=[];rita()}else if('ja' in x.target.dataset)visaJmf()};
const visaJmf=()=>{const A=JMF.map(k=>H[k]),R=[['Passar oss',d=>pass(d),v=>v==null?'–':v+' %',1],['28 juni–5 juli',d=>tot(d,'26'),v=>v==null?'Går inte att boka':kr(v),-1],['Vecka 28',d=>tot(d,'28'),v=>v==null?'Går inte att boka':kr(v),-1],['Airbnb-betyg',d=>d.rate,de,1],['Sovrum',d=>d.bd,String,1],['Badrum',d=>d.bt,de,1],['Pool',d=>({egen:2,delad:1,ingen:0}[d.pk]),v=>['Ingen','Delad','Egen'][v],1],['Till badplats',d=>d.bad.km,v=>de(v)+' km',-1],['Bergsvandring',d=>d.berg.m,v=>v==null?'Inga berg':v+' min',-1],['Restauranger 1,5 km',d=>d.rest.n,String,1],['Vandring',d=>d.vand.s,v=>v+' av 5',1],['Bil från flyget',d=>d.flyg.m,tim,-1],['Dagstemperatur',d=>W(d).te.mx,v=>Math.round(v)+'°',0],['Saker att göra',d=>d.acts.length,String,0]];
 $('jmf').innerHTML=`<div class="dsth"><button class="dst" data-stang aria-label="Stäng">×</button></div><div class="di"><h2>Sida vid sida</h2><p class="ti" style="margin-bottom:18px">Gult är bäst på raden.</p><div class="tabw" style="--n:${A.length}"><table><thead><tr><th></th>${A.map(d=>`<td><img src="${bild(d.pics[0],480)}" alt="" referrerpolicy="no-referrer"><b>${e(d.place)}</b></td>`).join('')}</tr></thead><tbody>${R.map(([n,g,t,r])=>{const v=A.map(g),z=v.filter(x=>x!=null),b=r&&new Set(z).size>1?(r>0?Math.max(...z):Math.min(...z)):NaN;return `<tr><th>${n}</th>${v.map(x=>`<td class="${x!=null&&x===b?'b':''}">${t(x)}</td>`).join('')}</tr>`}).join('')}</tbody></table></div></div>`;$('jmf').showModal()};
for(const i of ['hus','jmf'])$(i).onclick=x=>{if(x.target===$(i)||x.target.closest('[data-stang]'))$(i).close()};

$('land').innerHTML=LANDER.map(c=>{const l=LAND[c],ul=a=>`<ul>${a.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`;return `<details><summary>${c}<span data-land="${c}"></span></summary><div class="lspalt"><div><h3>Fördelar</h3>${ul(l.plus)}</div><div><h3>Nackdelar</h3>${ul(l.minus)}</div><div><h3>Prisläge</h3><p>${e(l.pris)}</p></div></div></details>`}).join('');

/* Start: delad länk går före det som är sparat */
let sp={};try{sp=JSON.parse(localStorage.getItem('sommarhus27')||'{}')}catch(x){}
FAV=(sp.fav||[]).filter(k=>H[k]);
const starta=()=>{const q=new URLSearchParams(location.hash.slice(1));if(!q.size)return false;S=avkod(q);LF=(q.get('fav')||'').split('.').filter(k=>H[k]);
 const b=$('fran');b.hidden=!LF.length;b.innerHTML=LF.length?`<span>Länken innehåller ${LF.length} ${LF.length>1?'favoriter':'favorit'}.</span><button data-l="v">Visa ${LF.length>1?'dem':'den'}</button><button data-l="s">Lägg till i mina</button>`:'';
 history.replaceState(null,'',location.pathname+location.search);return true};
$('fran').onclick=x=>{const l=x.target.dataset.l;if(l==='v'){bara='lf';rita()}else if(l==='s'){FAV=[...new Set([...FAV,...LF])];$('fran').hidden=true;bara='';rita();besked('Tillagda bland dina favoriter')}};
window.addEventListener('hashchange',()=>{if(starta())rita()});
bygg();visaflik('krav');if(!starta()&&sp.q)S=avkod(new URLSearchParams(sp.q));rita();document.fonts?.ready.then(knuff);
