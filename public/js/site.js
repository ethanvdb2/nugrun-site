(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* age gate */
var ok=false;try{ok=localStorage.getItem('nr_21')==='1'}catch(e){}
var ag=$('#ag');if(ag&&!ok){ag.classList.add('on');document.body.classList.add('locked');
$('#ag-yes').onclick=function(){try{localStorage.setItem('nr_21','1')}catch(e){}ag.classList.remove('on');document.body.classList.remove('locked')};
$('#ag-no').onclick=function(){$('#ag-msg').textContent='You must be 21 or older to view this site.'}}
/* menu */
var m=$('.menu'),n=$('.nav');if(m)m.onclick=function(){var o=n.classList.toggle('open');m.setAttribute('aria-expanded',o);document.body.classList.toggle('navlock',o)};if(n)n.addEventListener('click',function(e){if(e.target.closest('a')){n.classList.remove('open');m.setAttribute('aria-expanded',false);document.body.classList.remove('navlock')}});
/* reveal */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});$$('.reveal').forEach(function(el){io.observe(el)})}else $$('.reveal').forEach(function(el){el.classList.add('in')});

/* Google Sheet data (published CSV). Falls back to /data/*.json if the sheet is empty, slow or unreachable. */
var SHEET={strains:'/api/sheet?t=strains',drops:'/api/sheet?t=drops'};
function csvObjs(t){var rows=[],r=[],c='',q=false,i,ch;t=String(t).replace(/^﻿/,'');
for(i=0;i<t.length;i++){ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';rows.push(r);r=[]}else c+=ch}
if(c!==''||r.length){r.push(c);rows.push(r)}
if(!rows.length)return[];var h=rows[0].map(function(x){return x.trim().toLowerCase()});
return rows.slice(1).filter(function(x){return x.some(function(v){return v.trim()})}).map(function(x){var o={};h.forEach(function(k,n){if(k)o[k]=(x[n]||'').trim()});return o})}
function sheetData(url,fb,fix){if(!url)return j(fb);var ac=new AbortController(),tm=setTimeout(function(){ac.abort()},6000);
return fetch(url,{signal:ac.signal}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){clearTimeout(tm);var o=fix(csvObjs(t));if(!o)throw 0;return o}).catch(function(){clearTimeout(tm);return j(fb)})}
function fixStrains(R){var L=R.filter(function(x){return x.name}).map(function(x){x.status=(x.status||'').toLowerCase();x.id=x.id||x.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!x.image)x.image='/img/drops/'+x.id+'.webp';x.type=(x.type||'').toLowerCase();return x});return L.length?L:null}
function parseD(v){var m,d;v=String(v||'').trim();if(m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))d=Date.UTC(+m[3],m[1]-1,+m[2]);else if(m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))d=Date.UTC(+m[1],m[2]-1,+m[3]);else{d=Date.parse(v+' UTC');}return isNaN(d)?null:d}
function monOf(t){var d=new Date(t),w=(d.getUTCDay()+6)%7;return t-w*864e5}
function fmtMD(t){var d=new Date(t);return (d.getUTCMonth()+1)+'.'+d.getUTCDate()}
function fixDrops(R){var rows=R.map(function(x){x._t=parseD(x.date);return x}).filter(function(x){return x._t!==null&&x.strain&&x.store});if(!rows.length)return null;
var by={},stores=[],mx=0;
rows.forEach(function(x){if(x._t>mx)mx=x._t;var k=x.store+'|'+(x.city||''),g=by[k];if(!g){g=by[k]={store:x.store,city:x.city||'',_t:0,items:[]};stores.push(g)}
if(x._t>g._t){g._t=x._t;g.items=[]}if(x._t===g._t)g.items.push({partner:x.partner||'',strain:x.strain,format:x.format||''})});
var wk=monOf(mx),nw=0;rows.forEach(function(x){if(monOf(x._t)===wk)nw++});
stores.forEach(function(g){g.date=new Date(g._t).toISOString().slice(0,10);delete g._t});
return{label:fmtMD(wk)+' – '+fmtMD(wk+6*864e5),weekItems:nw,stores:stores}}
var DP=null;function getD(){return DP||(DP=sheetData(SHEET.drops,'/data/drops.json',fixDrops))}

/* menu-image rails (home + vault) */
var SP=null;function getS(){return SP||(SP=sheetData(SHEET.strains,'/data/strains.json',fixStrains).then(function(L){var by={};L.forEach(function(s){by[normk(s.name)]=s});window.__sm=by;return L}))}
function normk(s){return String(s).toLowerCase().replace(/[^a-z0-9]/g,'')}
var rails=[$('#landed'),$('#soon')].filter(Boolean);
if(rails.length)getS().then(function(L){
function tile(d,i,soon){var meta=esc(d.line)+(d.cultivator?' · '+esc(d.cultivator):'')+(d.exclusive?' · '+esc(d.exclusive):'');
var LGO={'FENO':'feno-wordmark-white','Verdant':'verdant-white','Sonoran Roots':'sonoran-roots-badge'},lg=soon&&LGO[d.cultivator],
inf=soon&&(d.cross||d.flavor)?'<dl class="info">'+(d.cross?'<div><dt>Cross</dt><dd>'+esc(d.cross)+'</dd></div>':'')+(d.flavor?'<div><dt>Flavor</dt><dd>'+esc(d.flavor)+'</dd></div>':'')+'</dl>':'',st=soon&&d.type?'<div class="stat"><span class="ty ty-'+esc(d.type)+'"><i></i>'+(d.type==='indica'?'Indica':d.type==='sativa'?'Sativa':'Hybrid')+'</span>'+(d.terps?'<span class="tp"><b>'+esc(d.terps)+'%</b> terpenes</span>':'')+'</div>':'',
inner=(lg?'<span class="mark m-'+esc(d.cultivator.toLowerCase().replace(/ /g,''))+'"><img src="/img/collabs/'+lg+'.png" alt="'+esc(d.cultivator)+'" loading="lazy"></span>':'<img src="'+esc(d.image)+'" alt="'+esc(d.name+' '+d.line)+'" loading="lazy" width="720" height="720">')+'<span class="flag">'+(soon?(i===0?'Next up':'Coming soon'):'Just landed')+'</span><div class="cap"><b>'+esc(d.name)+'</b><small>'+meta+'</small>'+inf+st+'</div>';
return soon?'<div class="mt soon">'+inner+'</div>':'<a class="mt" href="/find-us">'+inner+'</a>'}
function stile(d,first,landed){var lg={'FENO':'feno-wordmark-white','Verdant':'verdant-white','Sonoran Roots':'sonoran-roots-badge'}[d.cultivator],ty=d.type==='indica'?'Indica':d.type==='sativa'?'Sativa':d.type?'Hybrid':'';
return(landed?'<div class="mt rich landed">':'<div class="mt rich soon">')+(lg&&!landed?'<span class="mark m-'+esc(d.cultivator.toLowerCase().replace(/ /g,''))+'"><img src="/img/collabs/'+lg+'.png" alt="'+esc(d.cultivator)+'" loading="lazy"></span>':'<img src="'+esc(d.image)+'" alt="'+esc(d.name)+'" loading="lazy" width="720" height="720">')+'<span class="flag">'+(landed?'Just landed':first?'Next up':'Coming soon')+'</span><div class="cap"><div class="nm"><b>'+esc(d.name)+'</b>'+(landed&&(d.cultivator==='Verdant'||d.cultivator==='FENO')?'<span class="flag cv cv-'+esc(d.cultivator.toLowerCase())+'">'+esc(d.cultivator)+'</span>':'')+'</div>'+(d.cross?'<small class="cx">'+esc(d.cross)+'</small>':'')+(d.flavor?'<div class="flv"><span>Flavor</span><p class="fl">'+esc(d.flavor)+'</p></div>':'')+(ty?'<div class="stat"><span class="ty ty-'+esc(d.type)+'">'+ty+'</span>'+(d.terps?'<span class="tp"><b>'+esc(d.terps)+'%</b> terpenes</span>':'')+'</div>':'')+'</div>'+'</div>'}
var a=$('#landed'),s=$('#soon');
if(a)a.innerHTML=L.filter(function(d){return d.status==='landed'}).map(function(d){return stile(d,false,true)}).join('');
if(s){var SL=L.filter(function(d){return d.status==='soon'}),n0=0;s.innerHTML=['Live Resin','Cured Resin'].map(function(ln){var g=SL.filter(function(d){return d.line===ln});if(!g.length)return'';return'<div class="sgrp"><h3 class="sh">'+ln+'<span class="sw" aria-hidden="true">Swipe &rarr;</span></h3><div class="mrail">'+g.map(function(d){return stile(d,n0++===0)}).join('')+'</div></div>'}).join('')}});
/* lazy background video */
var bv=$('.bgvid');if(bv&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var vo=new IntersectionObserver(function(es){if(es[0].isIntersecting){bv.src='/video/soon-loop.mp4';bv.play&&bv.play().catch(function(){});vo.disconnect()}},{rootMargin:'300px'});vo.observe(bv)}
/* join modal */
var jm=$('#jm');function jopen(e){if(e)e.preventDefault();jm.hidden=false;document.body.classList.add('locked');var f=$('input',jm);f&&f.focus()}function jclose(){jm.hidden=true;document.body.classList.remove('locked')}
if(jm){$$('[data-join]:not(form)').forEach(function(b){b.addEventListener('click',jopen)});$('.x',jm).onclick=jclose;jm.addEventListener('click',function(e){if(e.target===jm)jclose()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!jm.hidden)jclose()})}

/* join form */
$$('form[data-join]').forEach(function(f){f.onsubmit=function(e){e.preventDefault();var msg=$('.msg',f),b=$('button',f);if($('.hp',f).value)return;if(!f.consent.checked){msg.style.color='#ff9b8a';msg.textContent='Please confirm you are 21 or older.';return}b.disabled=true;msg.textContent='Sending…';
var d={};new FormData(f).forEach(function(v,k){d[k]=v});
fetch('/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;msg.style.color='var(--gold)';msg.textContent='You are on the list. Welcome to the fam.';f.reset();if(jm&&!jm.hidden)setTimeout(jclose,1800)}).catch(function(){msg.style.color='#ff9b8a';msg.textContent='Something went wrong. Please try again.'}).then(function(){b.disabled=false})}});
function j(u){return fetch(u).then(function(r){return r.json()})}
/* testing */
function chips(el,vals,cb,all){var cur='';el.innerHTML=[all].concat(vals).map(function(v,i){return'<button type="button" class="chip" aria-pressed="'+(i===0)+'" data-v="'+(i===0?'':esc(v))+'">'+esc(v)+'</button>'}).join('');
el.onclick=function(e){var b=e.target.closest('.chip');if(!b)return;$$('.chip',el).forEach(function(x){x.setAttribute('aria-pressed',x===b)});cur=b.getAttribute('data-v');cb(cur)}}
function uniq(a){return a.filter(function(v,i,x){return v&&x.indexOf(v)===i})}
var ST={};var tg=$('#batches');if(tg)Promise.all([j('/data/batches.json'),j('/data/strain-types.json').catch(function(){return{}})]).then(function(R){ST=R[1]||{};var B=R[0];B.forEach(function(b){if(/live resin/i.test(b.type))b.type='Live Resin'});
var q=$('#q'),c=$('#count'),lim=24,mb=$('#more'),ty='',tf='';var TN={car:'Caryophyllene',lim:'Limonene',myr:'Myrcene',lin:'Linalool',hum:'Humulene',pin:'Pinene',tpo:'Terpinolene',oci:'Ocimene',tpe:'Terpinene',gua:'Guaiol'};function tpct(b,k){var m=0;b.terps.forEach(function(p){if(tk(p.n)===k)m=Math.max(m,pf(p.p))});return m}
chips($('#chips'),uniq(B.map(function(b){return b.type})),function(v){ty=v;lim=24;render()},'All types');
function row(l,v){return v?'<dt>'+l+'</dt><dd>'+esc(v)+'</dd>':''}
function tcls(t,n){var d=ST[String(n).toUpperCase()]||'h';return d==='i'?'t-indica':d==='s'?'t-sativa':'t-hybrid'}
function tyico(){return'<svg viewBox="0 0 77.5 100" width="19" height="25" fill="currentColor" fill-rule="evenodd" aria-hidden="true" focusable="false"><path d="M36.2 0.0L36.4 9.7L36.1 10.0L35.8 12.5L35.5 12.7L34.9 15.3L34.0 16.7L34.0 17.4L33.6 17.7L33.3 18.7L32.7 19.2L31.5 22.1L30.9 22.6L30.6 23.6L29.9 24.2L29.3 25.8L28.7 26.3L27.8 28.5L27.2 29.1L27.2 29.5L25.9 31.6L25.9 32.3L24.4 35.3L23.8 37.8L23.5 38.0L23.1 37.5L23.1 37.1L21.2 33.8L21.2 33.1L20.3 31.6L20.3 30.9L19.1 28.9L19.1 28.2L18.8 27.9L18.4 26.9L18.0 26.5L17.9 27.0L16.0 28.8L16.0 29.2L15.1 30.0L15.1 30.4L13.9 31.9L13.9 32.3L12.7 34.3L12.7 35.0L12.0 35.9L12.0 36.6L11.4 37.7L11.4 38.7L11.1 39.0L11.1 40.0L10.8 40.2L10.8 41.2L10.5 41.4L10.5 42.4L10.2 42.7L10.2 44.0L9.9 44.2L9.9 45.8L9.6 46.1L9.6 47.7L9.3 47.9L9.3 49.8L8.8 50.3L8.3 49.2L7.6 48.6L7.3 47.6L6.1 46.1L5.8 45.1L5.2 44.6L4.8 43.5L4.0 44.5L4.0 45.2L3.4 46.1L3.4 46.8L2.5 48.5L2.2 50.5L1.5 51.6L1.2 54.2L0.9 54.4L0.9 55.7L0.6 55.9L0.6 57.6L0.3 57.8L0.3 61.0L0.0 61.2L0.0 65.9L0.3 66.1L0.3 69.6L0.6 69.8L0.6 71.5L0.9 71.7L0.9 73.0L1.2 73.2L1.2 74.2L1.5 74.5L1.5 75.5L1.9 75.7L1.9 76.7L2.2 76.9L2.8 79.5L4.0 81.6L4.0 82.3L4.3 82.5L4.9 84.1L5.6 84.6L5.9 85.6L6.5 86.2L7.1 87.5L8.0 88.3L8.0 88.7L9.6 90.2L9.6 90.6L13.3 94.1L13.7 94.1L15.2 95.3L16.8 95.9L17.4 96.5L18.1 96.5L20.1 97.8L20.8 97.8L21.1 98.1L22.7 98.7L22.8 98.2L22.5 98.0L22.5 97.6L20.9 94.9L20.9 94.2L20.0 92.7L20.0 92.1L19.4 91.2L19.4 90.5L18.8 89.4L18.8 88.3L18.4 88.1L18.1 85.0L17.8 84.7L17.8 81.2L18.1 81.0L18.1 79.4L18.4 79.2L19.4 80.3L19.4 80.7L20.7 81.9L20.7 82.3L21.1 82.6L21.5 82.6L21.8 80.6L22.1 80.4L22.5 78.5L22.8 78.2L22.8 77.2L23.1 77.0L23.1 75.7L23.4 75.5L23.4 74.2L23.7 73.9L23.7 72.6L24.0 72.4L24.3 70.1L24.6 69.9L24.9 68.6L25.4 68.1L26.2 69.2L28.7 74.5L29.3 75.1L30.2 77.3L30.5 77.3L30.5 76.3L30.8 76.1L30.8 75.1L31.1 74.8L31.1 73.5L31.4 73.3L31.7 71.1L32.0 70.8L32.3 69.2L32.9 68.4L32.9 67.7L33.3 67.4L34.5 64.6L35.1 64.0L36.3 61.2L37.0 60.6L37.0 60.3L38.8 56.9L38.8 56.2L39.4 55.4L39.4 54.7L39.7 54.5L39.7 53.8L40.0 53.6L40.4 54.1L40.7 55.1L41.4 55.6L41.7 56.9L42.9 59.3L42.9 60.3L43.2 60.6L43.2 61.6L43.5 61.8L43.5 63.1L43.8 63.3L43.8 65.6L44.1 65.8L44.1 69.6L46.5 69.7L46.7 69.4L48.6 69.1L51.0 66.9L51.4 66.9L51.5 68.7L51.9 68.9L51.9 71.1L52.2 71.4L52.5 73.9L52.8 74.2L53.1 75.8L54.0 76.9L54.0 77.3L55.6 78.9L56.9 79.6L57.3 77.9L57.6 77.6L57.6 76.9L58.1 76.2L58.3 76.3L58.3 77.0L58.6 77.2L58.6 78.9L59.0 79.1L59.0 86.0L58.6 86.2L58.6 87.8L58.3 88.0L58.3 89.4L58.0 89.6L57.7 91.8L57.4 92.1L57.4 92.7L57.1 93.0L57.1 93.7L56.8 93.9L56.8 94.6L56.5 94.8L56.5 95.5L56.2 95.8L56.2 96.5L55.9 96.7L55.9 97.4L55.6 97.6L55.6 98.3L54.9 99.5L55.1 99.9L56.6 98.7L57.6 98.4L58.1 97.8L60.0 96.8L60.9 95.9L61.3 95.9L62.1 95.0L62.5 95.0L64.3 93.1L64.7 93.1L65.4 92.4L65.4 92.1L68.1 89.4L68.1 89.0L69.1 88.1L69.1 87.7L70.9 85.3L71.2 84.3L71.8 83.8L71.8 83.4L73.7 80.1L73.7 79.4L74.3 78.5L74.3 77.9L74.6 77.6L74.6 76.9L74.9 76.7L74.9 76.0L75.2 75.8L75.2 75.1L75.8 73.9L76.2 71.4L76.5 71.1L76.5 69.8L76.8 69.6L76.8 68.0L77.1 67.7L77.1 64.9L77.4 64.7L77.4 57.2L77.1 56.9L76.8 52.2L76.5 52.0L76.5 50.7L76.2 50.5L76.2 49.5L75.8 49.2L75.8 47.9L75.2 46.8L75.2 45.8L74.9 45.5L74.3 43.0L73.7 42.1L73.7 41.4L72.8 40.0L72.8 39.3L71.5 36.7L69.1 39.0L69.1 39.4L68.2 40.2L68.2 40.6L67.6 41.1L67.6 41.5L67.0 42.1L67.0 42.4L66.4 43.0L65.7 44.3L65.4 44.3L65.4 42.4L65.7 42.1L65.7 37.7L65.4 37.5L65.4 34.6L65.0 34.4L64.7 31.6L64.4 31.3L64.4 30.6L64.1 30.4L64.1 29.7L63.8 29.5L63.2 26.9L62.9 26.7L61.3 23.2L60.7 22.7L60.4 21.7L59.4 20.4L59.0 20.8L58.3 22.4L57.7 22.9L56.8 25.2L56.2 25.7L55.9 26.7L55.2 27.2L54.6 28.5L52.0 31.5L51.5 31.3L51.5 23.8L51.2 23.6L50.8 20.4L50.5 20.2L50.5 19.2L49.9 18.1L49.6 16.1L49.3 15.9L47.1 11.2L46.5 10.6L45.9 9.3L45.0 8.5L45.0 8.1L41.5 4.3L41.1 4.3L38.7 1.9L38.3 1.9L37.2 0.6L36.8 0.6Z"/></svg>'}
function fdt(s){var m=String(s||'').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);if(!m)return s||'';var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],y=+m[3];if(y<100)y+=2000;return M[+m[1]-1]+' '+(+m[2])+' \u2019'+String(y).slice(-2)}
function dlab(n){var d=ST[String(n).toUpperCase()]||'h';return d==='i'?'Indica':d==='s'?'Sativa':'Hybrid'}
function pf(s){return parseFloat(String(s).replace('%',''))||0}
function tk(n){var k=String(n).toLowerCase();return k.indexOf('caryo')>-1?'car':k.indexOf('limon')>-1?'lim':k.indexOf('myrc')>-1?'myr':k.indexOf('linal')>-1?'lin':k.indexOf('humul')>-1?'hum':k.indexOf('terpinene')>-1?'tpe':k.indexOf('pinene')>-1?'pin':k.indexOf('terpinolene')>-1?'tpo':k.indexOf('ocimene')>-1?'oci':k.indexOf('guaiol')>-1?'gua':'oth'}
function tnm(n){return String(n).replace(/^D,L-/,'').replace(/^trans-beta-/i,'').replace(/^[α-ωβ]-/,'').replace(/^./,function(m){return m.toUpperCase()})}
function card(b){var tt=pf(b.totalTerps)||1,sum=0,segs=b.terps.map(function(p,i){var w=Math.max(2,pf(p.p)/tt*100);sum+=w;return{n:p.n,p:p.p,w:w,i:i,k:tk(p.n)}});var oth=Math.max(0,100-sum);if(sum>100)segs.forEach(function(s){s.w=s.w/sum*100});
var gen=b.genetics&&!/^unknown$/i.test(b.genetics);
return'<article class="lab '+tcls(b.type,b.name)+'" id="b-'+esc(b.batch)+'"><header class="lh"><div class="lt"><span class="bn">'+esc(b.batch)+'</span><span class="fmt">'+esc(b.type)+'</span><span class="tyi" aria-hidden="true">'+tyico()+'</span></div><h3 style="--n:'+Math.max(10,String(b.name).length)+'">'+esc(b.name)+'</h3></header>'
+(b.lineage&&!/^unknown$/i.test(b.lineage)?'<p class="lng" title="'+esc(b.lineage)+'"><span style="--l:'+Math.max(20,String(b.lineage).length)+'">'+esc(b.lineage).split(/\s+x\s+/i).join(' <i>&times;</i> ')+'</span></p>':'<p class="lng unk"><span style="--l:20">Unknown lineage</span></p>')
+(b.taste?'<p class="tst"><span style="--t:'+Math.max(18,String(b.taste).length)+'">“'+esc(b.taste)+'”</span></p>':'')
+'<div class="st2"><div class="s-t"><b>'+esc(b.totalTerps)+'</b><small>Total terpenes</small></div><div class="s-h"><b>'+esc(b.thc)+'</b><small>Total THC</small></div></div>'
+'<div class="terp"><div class="bar" role="img" aria-label="Top terpenes">'+segs.map(function(s){return'<span class="tp-'+s.k+'" style="width:'+s.w.toFixed(1)+'%"></span>'}).join('')+(oth>0?'<span class="so" style="width:'+oth.toFixed(1)+'%"></span>':'')+'</div><ul class="top3">'+segs.slice(0,3).map(function(s){return'<li class="tp-'+s.k+'"><span>'+esc(tnm(s.n))+'</span><b>'+esc(s.p)+'</b></li>'}).join('')+'</ul></div>'
+'<dl class="meta m'+(2+(b.cultivator?1:0))+'">'+(b.cultivator?'<div><dt>Cultivated by</dt><dd>'+esc(b.cultivator)+'</dd></div>':'')+'<div><dt>Harvested</dt><dd>'+esc(b.harvest)+'</dd></div><div><dt>Manufactured</dt><dd>'+esc(b.made)+'</dd></div></dl>'
+'<a class="btn" href="'+esc(b.coa)+'" target="_blank" rel="noopener">View lab analysis <span aria-hidden="true">↗</span></a>'
+'</article>'}
function render(){var s=q.value.toLowerCase().trim();var r=B.filter(function(b){return(!ty||b.type===ty)&&(!tf||tpct(b,tf)>0)&&(!s||(function(h){return h.indexOf(s)>-1||h.replace(/[^a-z0-9]/g,'').indexOf(s.replace(/[^a-z0-9]/g,''))>-1})((b.name+' '+b.batch+' '+b.cultivator+' '+b.lineage+' '+b.type).toLowerCase()))});
if(tf)r.sort(function(x,y){return tpct(y,tf)-tpct(x,tf)});c.textContent=r.length+' of '+B.length+' batches';mb.hidden=r.length<=lim;
tg.innerHTML=r.slice(0,lim).map(card).join('')||'<p class="mut">No batches match that search.</p>'}
q.oninput=function(){lim=24;render()};mb.onclick=function(){lim+=24;render()};var h=decodeURIComponent(location.hash.slice(1));var tm=h.match(/^terp:(\w+)$/);if(tm&&TN[tm[1]]){tf=tm[1];var bn=document.createElement('div');bn.className='tfil';bn.innerHTML='<span>Showing batches with <b class="tp-'+tf+'">'+TN[tf]+'</b>, highest first</span><button type="button">Clear</button>';tg.parentNode.insertBefore(bn,tg);bn.querySelector('button').onclick=function(){tf='';bn.remove();history.replaceState(null,'',location.pathname);render()}}else if(h)q.value=h;render()});
/* home: featured batches + drop teaser */
var fe=$('#featured');if(fe)Promise.all([j('/data/batches.json'),j('/data/strain-types.json').catch(function(){return{}})]).then(function(R){var B=R[0],T=R[1]||{};function dm(n){var d=T[String(n).toUpperCase()]||'h';return d==='i'?['Indica','t-indica']:d==='s'?['Sativa','t-sativa']:['Hybrid','t-hybrid']}fe.innerHTML=B.slice(0,3).map(function(b){var d=dm(b.name);return'<a class="card mini lab-mini '+d[1]+'" href="/testing#'+encodeURIComponent(b.batch)+'" style="text-decoration:none"><span class="pill"><i class="dot"></i>'+d[0]+' · '+esc(b.type)+'</span><h3>'+esc(b.name)+'</h3><div class="t"><span>Total terpenes</span><b>'+esc(b.totalTerps)+'</b></div><div class="t"><span>Total cannabinoids</span><b>'+esc(b.total)+'</b></div><div class="t"><span>Cultivated by</span><span>'+esc(b.cultivator||'—')+'</span></div><div class="t"><span>Batch</span><span>'+esc(b.batch)+'</span></div></a>'}).join('')});
var tz=$('#tz');if(tz)getD().then(function(D){var s={};D.stores.forEach(function(x){x.items.forEach(function(i){s[i.strain]=1})});tz.textContent='Latest drop list: '+D.label;$('#tz2').textContent=Object.keys(s).length+' strains across '+D.stores.length+' dispensaries this week.'});
/* drops */
var vg=$('#vault');if(vg)Promise.all([getD(),getS().catch(function(){return[]})]).then(function(R){var D=R[0];
$('#dlabel').textContent=D.label;
var PAR={'Verdant':'x Verdant','SR':'x Sonoran Roots','CULT':'x CULT','':'nugrun. original'};function PX(p){return PAR[p]!==undefined?PAR[p]:'x '+p}
var S={},T=D.stores.map(function(st){return{store:st.store,city:st.city,date:st.date||'',items:st.items}});
var total=0;D.stores.forEach(function(st){st.items.forEach(function(i){total++;var k=i.partner+'|'+i.strain;var o=S[k]||(S[k]={strain:i.strain,partner:i.partner,fmts:{},stores:[]});o.fmts[i.format]=(o.fmts[i.format]||0)+1;o.stores.push({s:st.store,c:st.city,f:i.format})})});
var L=Object.keys(S).map(function(k){return S[k]});
function cnt(el,n){var t0=null;function st(t){t0=t0||t;var p=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(st)}requestAnimationFrame(st)}
cnt($('#vs1'),L.length);cnt($('#vs2'),D.stores.length);cnt($('#vs3'),D.weekItems!=null?D.weekItems:total);
var F={fmt:'',line:'',par:'',city:''},view='s';
function fmtOf(f){return/AIO/.test(f)?'AIO':'Cart'}function lineOf(f){return/^Live/.test(f)?'Live resin':'Cured resin'}
function cOk(c){return!F.city||c===F.city||c==='All Locations'}
function ok(f,p,c){return cOk(c)&&(!F.fmt||fmtOf(f)===F.fmt)&&(!F.line||lineOf(f)===F.line)&&(!F.par||PX(p)===F.par)}
function pill(f){return'<span class="fb '+(/AIO/.test(f)?'aio':'')+'">'+esc(lineOf(f))+' · '+fmtOf(f)+'</span>'}
function cpill(p){var c={'Verdant':'verdant','SR':'sr','CULT':'cult'}[p];return c?'<span class="pill cp-'+c+'">'+esc(PX(p))+'</span>':''}
function ini(n){return n.split(/\s+/).slice(0,2).map(function(w){return w.charAt(0)}).join('').toUpperCase()}
function thumb(o){var m=window.__sm&&window.__sm[normk(o.strain)];if(m)return'<span class="th"><img src="'+esc(m.image)+'" alt="" loading="lazy"></span>';var a=Object.keys(o.fmts).some(function(f){return/AIO/.test(f)});return'<span class="th ph"><img src="'+(a&&Object.keys(o.fmts).every(function(f){return/AIO/.test(f)})?'/img/p-aio-640.webp':'/img/p-cart-640.webp')+'" alt="" loading="lazy"></span>'}
function byStore(list){var g={},o=[];list.forEach(function(y){if(!g[y.s]){g[y.s]={};o.push(y.s)}var k=y.c;(g[y.s][k]||(g[y.s][k]={}))[fmtOf(y.f)]=1});
return o.sort().map(function(n){var cs=Object.keys(g[n]).sort();function fm(c){return Object.keys(g[n][c]).sort().join(' · ')}
if(cs.length===1){var c=cs[0];return'<li><span>'+esc(n)+' <em>'+(c==='All Locations'?'All locations':esc(c))+'</em></span><small>'+fm(c)+'</small></li>'}
return'<li class="cg">'+esc(n)+'</li>'+cs.map(function(c){return'<li class="sub"><span>'+esc(c)+'</span><small>'+fm(c)+'</small></li>'}).join('')}).join('')}
var LG={arizonanaturalconcepts:'arizona-natural-concepts',deeplyrooted:'deeply-rooted-dispensary',kindmeds:'kind-meds',naturemed:'nature-med',stickysaguaro:'sticky-saguaro',trulieve:'trulieve',earthshealing:'earth-s-healing-north',jars:'jars',thesuperiordispensary:'the-superior-dispensary',superiordispensary:'the-superior-dispensary',ponderosa:'ponderosa-dispensary',ponderosadispensary:'ponderosa-dispensary',yumadispensary:'yuma-dispensary'};
function logoTh(n){var k=normk(n),f=LG[k]||(k.indexOf('story')===0?'story':'');return f?'<span class="th lg"><img src="/img/stores/'+f+'.png" alt="" width="84" height="84" loading="lazy"></span>':'<span class="th ph pin" aria-hidden="true"></span>'}
var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function dlab(k){if(!k)return D.label;var d=new Date(k+'T12:00:00Z');return isNaN(d)?k:DY[d.getUTCDay()]+', '+MO[d.getUTCMonth()]+' '+d.getUTCDate()}
function lines(it){var g={},o=[];it.forEach(function(i){var k=lineOf(i.format)+' · '+fmtOf(i.format);if(!g[k]){g[k]=[];o.push(k)}g[k].push(i.strain)});return o.sort().map(function(k){return'<li><b>'+esc(k)+'</b><span>'+g[k].map(esc).join(', ')+'</span></li>'}).join('')}
function sd(k){var d=new Date(k+'T12:00:00Z');return isNaN(d)?'':MO[d.getUTCMonth()]+' '+d.getUTCDate()}
function stale(k){var d=Date.parse(k+'T12:00:00Z');return!isNaN(d)&&Date.now()-d>21*864e5}
function render(){var s=$('#dq').value.toLowerCase().trim(),h='',n=0;
var G={},ord=[];T.forEach(function(t){var it=t.items.filter(function(i){return ok(i.format,i.partner,t.city)&&(!s||(i.strain+' '+t.store+' '+t.city).toLowerCase().indexOf(s)>-1)});if(!it.length)return;if(!G[t.store]){G[t.store]={name:t.store,locs:[],date:''};ord.push(t.store)}G[t.store].locs.push({city:t.city,it:it,date:t.date||''});if((t.date||'')>G[t.store].date)G[t.store].date=t.date||''});
var r2=ord.map(function(k){var g=G[k];g.n=g.locs.reduce(function(a,l){return a+l.it.length},0);return g}).sort(function(a,b){return b.date.localeCompare(a.date)||b.n-a.n||a.name.localeCompare(b.name)});n=r2.length;
function li(i){return'<li><span>'+esc(i.strain)+' <em>'+esc(PX(i.partner))+'</em></span><small>'+esc(lineOf(i.format).split(' ')[0])+' '+fmtOf(i.format)+'</small></li>'}
h=r2.map(function(g,i){var multi=g.locs.length>1,tag=multi?g.locs.length+' locations':(g.locs[0].city==='All Locations'?'All locations':g.locs[0].city),old=g.date&&stale(g.date);
return'<article class="vr store'+(old?' stale':'')+'" style="--i:'+Math.min(i,10)+'"><button class="rh" type="button" aria-expanded="false">'+logoTh(g.name)+'<span class="rm"><span class="pill">'+esc(tag)+'</span><h3>'+esc(g.name)+'</h3></span><span class="rc">'+(g.date?'<b>'+sd(g.date)+'</b><small>'+(old?'last drop':'latest drop')+'</small>':'<b>'+g.n+'</b><small>'+(g.n===1?'drop':'drops')+'</small>')+'</span><i class="chev" aria-hidden="true"></i></button><div class="rd" hidden><ul class="wl">'+(multi?g.locs.slice().sort(function(a,b){return b.date.localeCompare(a.date)||a.city.localeCompare(b.city)}).map(function(l){return'<li class="cg">'+esc(l.city)+(l.date?' · '+sd(l.date):'')+'</li>'+l.it.map(li).join('')}).join(''):g.locs[0].it.map(li).join(''))+'</ul></div></article>'}).join('');
$('#vcount').textContent=n+(n===1?' dispensary':' dispensaries');
vg.innerHTML=h||'<p class="mut">Nothing matches. Try clearing a filter.</p>'}
$('#dq').oninput=render;
vg.onclick=function(e){var b=e.target.closest('.rh');if(!b)return;var l=b.nextElementSibling,o=l.hidden;l.hidden=!o;b.setAttribute('aria-expanded',o);b.parentNode.classList.toggle('open',o)};
render()});
/* stores */
var sg=$('#stores');if(sg)j('/data/stores.json').then(function(S){var q=$('#sq'),rg='';chips($('#rchips'),uniq(S.map(function(s){return s.region})),function(v){rg=v;render()},'All regions');
var r0='<option value="">All regions</option>'+S.map(function(s){return s.region}).filter(function(v,i,a){return v&&a.indexOf(v)===i}).map(function(v){return'<option>'+esc(v)+'</option>'}).join('');
function render(){var s=q.value.toLowerCase().trim();var o=S.filter(function(x){return(!rg||x.region===rg)&&(!s||(x.name+' '+x.address).toLowerCase().indexOf(s)>-1)});$('#scount').textContent=o.length+' stores';
sg.innerHTML=o.map(function(x){return'<article class="card store"><span class="pill">'+esc(x.region||x.type)+'</span><h3>'+esc(x.name)+'</h3><span class="mut">'+esc(x.address)+'</span><span>'+esc(x.hours)+'</span><span class="mut">'+esc(x.phone)+'</span><a href="https://www.google.com/maps/dir/?api=1&destination='+x.lat+','+x.lng+'" target="_blank" rel="noopener">Get directions →</a></article>'}).join('')}
q.oninput=render;render()});
var vf=document.querySelector('.vfacade');if(vf)vf.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+vf.dataset.yt+'?autoplay=1&rel=0';f.title='Inside Verdant | Arizona\'s Largest No-Till Living Soil Grow';f.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';f.allowFullscreen=true;vf.parentNode.replaceChild(f,vf)});
})();

/* collabs marquee: fetch every photo once the page has loaded, so lazy-loading never leaves blank frames when the strip moves while the tab is hidden */
(function(){function go(){document.querySelectorAll('.galt img').forEach(function(i){i.loading='eager';i.decoding='sync'})}
if(document.readyState==='complete')setTimeout(go,300);else addEventListener('load',function(){setTimeout(go,300)})})();

/* home: format picker (scroll-driven on desktop, hover/tap elsewhere) */
(function(){var L=document.querySelector('.flist');if(!L)return;var sec=document.querySelector('.fmts'),stage=document.querySelector('.fstage'),R=[].slice.call(L.children),S=[].slice.call(document.querySelectorAll('.fstage .fs'));
function on(i){R.forEach(function(r,k){r.classList.toggle('on',k===i)});S.forEach(function(s,k){s.classList.toggle('on',k===i)});stage.style.setProperty('--sb',S[i].getAttribute('data-tint'))}
var mq=window.matchMedia('(min-width:821px) and (prefers-reduced-motion:no-preference)'),scroll=mq.matches;
if(scroll){sec.classList.add('fscroll');var cur=-1,tick=false;
function upd(){tick=false;var r=sec.getBoundingClientRect(),tot=r.height-innerHeight;if(tot<=0)return;var p=Math.min(1,Math.max(0,-r.top/tot)),n=S.length,i=Math.min(n-1,Math.floor(p*n)),loc=p*n-i;if(i!==cur){cur=i;on(i)}stage.style.setProperty('--sp',loc.toFixed(3));stage.style.setProperty('--rot',(p*160).toFixed(1)+'deg')}
function req(){if(!tick){tick=true;requestAnimationFrame(upd)}}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
R.forEach(function(r,i){r.addEventListener('click',function(){var rect=sec.getBoundingClientRect(),tot=rect.height-innerHeight,top=rect.top+scrollY,y=top+tot*((i+.5)/S.length);scrollTo({top:y,behavior:'smooth'})})});
stage.addEventListener('pointermove',function(e){var b=stage.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;stage.style.setProperty('--ry',((x-.5)*10).toFixed(2)+'deg');stage.style.setProperty('--rx',((.5-y)*8).toFixed(2)+'deg');stage.style.setProperty('--gx',(x*100)+'%');stage.style.setProperty('--gy',(y*100)+'%')});
stage.addEventListener('pointerleave',function(){stage.style.setProperty('--ry','0deg');stage.style.setProperty('--rx','0deg');stage.style.setProperty('--gx','50%');stage.style.setProperty('--gy','100%')});
}else{R.forEach(function(r,i){r.addEventListener('mouseenter',function(){on(i)});r.addEventListener('focus',function(){on(i)});r.addEventListener('click',function(){on(i)})})}
})();

/* learn: terpene filter */
(function(){var ch=document.querySelectorAll('.lchip');if(!ch.length)return;var cs=document.querySelectorAll('.tcard');ch.forEach(function(b){b.addEventListener('click',function(){var f=b.getAttribute('data-f');ch.forEach(function(x){x.classList.toggle('on',x===b)});cs.forEach(function(c){c.hidden=!(f==='all'||(' '+c.getAttribute('data-t')+' ').indexOf(' '+f+' ')>-1)})})})})();

/* nav dropdown */
(function(){var d=document.querySelector('.dd');if(!d)return;var b=d.querySelector('.ddb');
function set(o){d.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}
b.addEventListener('click',function(e){e.stopPropagation();set(!d.classList.contains('open'))});
document.addEventListener('click',function(e){if(!d.contains(e.target))set(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){set(false)}});
d.addEventListener('click',function(e){if(e.target.closest('.ddm a'))set(false)});
if(window.matchMedia('(max-width:820px)').matches&&b.hasAttribute('data-on'))set(true);
})();

/* learn: batches per terpene */
(function(){var els=document.querySelectorAll('.tbat');if(!els.length)return;
var M=[['caryo','car'],['limon','lim'],['myrc','myr'],['linal','lin'],['humul','hum'],['terpinene','tpe'],['pinene','pin'],['terpinolene','tpo'],['ocimene','oci'],['guaiol','gua']];
function k(n){n=String(n).toLowerCase();for(var i=0;i<M.length;i++)if(n.indexOf(M[i][0])>-1)return M[i][1];return''}
function pf(s){return parseFloat(String(s).replace('%',''))||0}
function ti(s){return String(s).toLowerCase().replace(/\b\w/g,function(m){return m.toUpperCase()})}
function es(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
fetch('/data/batches.json').then(function(r){return r.json()}).then(function(B){var N=B.length,S={};
B.forEach(function(b){var seen={};(b.terps||[]).forEach(function(p,i){var x=k(p.n);if(!x)return;var o=S[x]||(S[x]={lead:0,rows:[]});if(i===0&&!seen.l){o.lead++;seen.l=1}var v=pf(p.p),f=seen[x];if(!f||v>f.v){if(f)o.rows.splice(o.rows.indexOf(f),1);f={b:b,v:v,p:p.p};seen[x]=f;o.rows.push(f)}})});
els.forEach(function(el){var x=el.getAttribute('data-k'),o=S[x];if(!o||!o.rows.length)return;
o.rows.sort(function(a,b){return b.v-a.v});var n=o.rows.length,lead=o.lead>0,share=(lead?o.lead:n)/N*100;
el.innerHTML='<b class="tbl2">In our batches</b><p class="tbs">'+(lead?'Leads in <strong>'+o.lead+'</strong> of '+N+' tested batches.':'Shows up in <strong>'+n+'</strong> of '+N+' tested batches.')+'</p><div class="tbm" aria-hidden="true"><i style="width:'+Math.max(3,share).toFixed(1)+'%"></i></div><ul class="tbr">'+o.rows.slice(0,3).map(function(r){return'<li><a href="/testing#'+encodeURIComponent(r.b.batch)+'"><span class="tn">'+es(ti(r.b.name))+'</span><em>'+(/cured/i.test(r.b.type)?'Cured':'Live')+'</em><b>'+es(r.p)+'</b></a></li>'}).join('')+'</ul><a class="tba" href="/testing#terp:'+x+'">See all '+n+' batches <span aria-hidden="true">&rarr;</span></a>';
el.hidden=false})}).catch(function(){})})();
