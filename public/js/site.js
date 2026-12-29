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
/* stores that no longer carry us: hidden even if old rows stay in the sheet */
var GONE=/^story\b/i;
function fixDrops(R){var rows=R.map(function(x){x._t=parseD(x.date);return x}).filter(function(x){return x._t!==null&&x.strain&&x.store&&!GONE.test(x.store)});if(!rows.length)return null;
var by={},stores=[],mx=0,first={};rows.forEach(function(x){var k=skey(x.strain);if(!first[k]||x._t<first[k])first[k]=x._t});
rows.forEach(function(x){if(x._t>mx)mx=x._t;var k=x.store+'|'+(x.city||''),g=by[k];if(!g){g=by[k]={store:x.store,city:x.city||'',_t:0,items:[]};stores.push(g)}
if(x._t>g._t){g._t=x._t;g.items=[]}if(x._t===g._t)g.items.push({partner:x.partner||'',strain:x.strain,format:x.format||''})});
var wk=monOf(mx),nw=0;rows.forEach(function(x){if(monOf(x._t)===wk)nw++});
stores.forEach(function(g){g.date=new Date(g._t).toISOString().slice(0,10);delete g._t});
return{label:fmtMD(wk)+' – '+fmtMD(wk+6*864e5),weekItems:nw,first:first,stores:stores}}
var DP=null;function getD(){return DP||(DP=sheetData(SHEET.drops,'/data/drops.json',fixDrops))}

/* strains already on shelves, from the drops sheet: {key:{name,stores:[{store,date}],last}} */
var SPELL={cookiefamsherbet:'cookiefamsherb'};function skey(s){var k=normk(s);return SPELL[k]||k}
function shelves(){return getD().then(function(D){var o={};D.stores.forEach(function(s){if(!s.date||Date.parse(s.date+'T07:00:00Z')>Date.now())return;s.items.forEach(function(i){var k=skey(i.strain),e=o[k]||(o[k]={name:i.strain,by:{},last:''});if(!e.by[s.store]||s.date>e.by[s.store])e.by[s.store]=s.date;if(s.date>e.last)e.last=s.date;e.first=(D.first||{})[k]||0})});return o})}
window.nrShelves=function(){return shelves().then(function(o){return{get:function(n){var e=o[skey(n)];return e?Object.keys(e.by).map(function(s){return{store:s,date:e.by[s]}}).sort(function(a,b){return b.date.localeCompare(a.date)}):[]},all:Object.keys(o).map(function(k){return{key:k,name:o[k].name,last:o[k].last,first:o[k].first}})}})};window.nrKey=skey;window.nrKit={getD:getD,esc:esc};
window.nrSoon=function(){return Promise.all([getS(),shelves().catch(function(){return{}})]).then(function(r){return r[0].filter(function(d){return d.status==='soon'&&!r[1][skey(d.name)]})})};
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
if(s){shelves().catch(function(){return{}}).then(function(ON){var SL=L.filter(function(d){return d.status==='soon'&&!ON[skey(d.name)]}),n0=0;s.innerHTML=['Live Resin','Cured Resin'].map(function(ln){var g=SL.filter(function(d){return d.line===ln});if(!g.length)return'';return'<div class="sgrp"><h3 class="sh">'+ln+'<span class="sw" aria-hidden="true">Swipe &rarr;</span></h3><div class="mrail">'+g.map(function(d){return stile(d,n0++===0)}).join('')+'</div></div>'}).join('')})}});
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
var CVL={'Verdant':'verdant-horizontal-white','FENO':'feno-wordmark-white','Sonoran Roots':'sonoran-roots-white','CULT Cannabis':'cult-white','CULT':'cult-white','Legends Canna':'legends-white'};
function cvl(c){var f=CVL[c];return f?'<img class="cvl cvl-'+f.split('-')[0]+'" src="/img/collabs/'+f+'.png" alt="'+esc(c)+'" loading="lazy">':esc(c)}
/* testing */
function chips(el,vals,cb,all){var cur='';el.innerHTML=[all].concat(vals).map(function(v,i){return'<button type="button" class="chip" aria-pressed="'+(i===0)+'" data-v="'+(i===0?'':esc(v))+'">'+esc(v)+'</button>'}).join('');
el.onclick=function(e){var b=e.target.closest('.chip');if(!b)return;$$('.chip',el).forEach(function(x){x.setAttribute('aria-pressed',x===b)});cur=b.getAttribute('data-v');cb(cur)}}
function uniq(a){return a.filter(function(v,i,x){return v&&x.indexOf(v)===i})}
var ST={};var tg=$('#batches');if(tg)Promise.all([j('/data/batches.json'),j('/data/strain-types.json').catch(function(){return{}})]).then(function(R){ST=R[1]||{};var B=R[0];B.forEach(function(b){if(/live resin/i.test(b.type))b.type='Live Resin'});
var q=$('#q'),c=$('#count'),lim=24,mb=$('#more'),ty='';
chips($('#chips'),uniq(B.map(function(b){return b.type})),function(v){ty=v;lim=24;render()},'All types');
function row(l,v){return v?'<dt>'+l+'</dt><dd>'+esc(v)+'</dd>':''}
function tcls(t,n){var d=ST[String(n).toUpperCase()]||'h';return d==='i'?'t-indica':d==='s'?'t-sativa':'t-hybrid'}
function dlab(n){var d=ST[String(n).toUpperCase()]||'h';return d==='i'?'Indica':d==='s'?'Sativa':'Hybrid'}
function pf(s){return parseFloat(String(s).replace('%',''))||0}
function tk(n){var k=String(n).toLowerCase();return k.indexOf('caryo')>-1?'car':k.indexOf('limon')>-1?'lim':k.indexOf('myrc')>-1?'myr':k.indexOf('linal')>-1?'lin':k.indexOf('humul')>-1?'hum':k.indexOf('terpinene')>-1?'tpe':k.indexOf('pinene')>-1?'pin':k.indexOf('terpinolene')>-1?'tpo':k.indexOf('ocimene')>-1?'oci':k.indexOf('guaiol')>-1?'gua':'oth'}
function tnm(n){return String(n).replace(/^D,L-/,'').replace(/^trans-beta-/i,'').replace(/^[α-ωβ]-/,'').replace(/^./,function(m){return m.toUpperCase()})}
function card(b){var tt=pf(b.totalTerps)||1,sum=0,segs=b.terps.map(function(p,i){var w=Math.max(2,pf(p.p)/tt*100);sum+=w;return{n:p.n,p:p.p,w:w,i:i,k:tk(p.n)}});var oth=Math.max(0,100-sum);if(sum>100)segs.forEach(function(s){s.w=s.w/sum*100});
var gen=b.genetics&&!/^unknown$/i.test(b.genetics);
return'<article class="lab '+tcls(b.type,b.name)+'" id="b-'+esc(b.batch)+'"><header class="lh"><div class="lt"><span class="bn">'+esc(b.batch)+'</span><span class="fmt">'+esc(b.type)+'</span></div><h3 style="--n:'+Math.max(10,String(b.name).length)+'">'+esc(b.name)+'</h3></header>'
+(b.lineage&&!/^unknown$/i.test(b.lineage)?'<p class="lng" title="'+esc(b.lineage)+'"><span style="--l:'+Math.max(20,String(b.lineage).length)+'">'+esc(b.lineage).split(/\s+x\s+/i).join(' <i>&times;</i> ')+'</span></p>':'<p class="lng unk"><span style="--l:20">Unknown lineage</span></p>')
+(b.taste?'<p class="tst"><span style="--t:'+Math.max(18,String(b.taste).length)+'">“'+esc(b.taste)+'”</span></p>':'')
+'<div class="st2"><div class="s-t"><b>'+esc(b.totalTerps)+'</b><small>Total terpenes</small></div><div class="s-h"><b>'+esc(b.thc)+'</b><small>Total THC</small></div></div>'
+'<div class="terp"><div class="bar" role="img" aria-label="Top terpenes">'+segs.map(function(s){return'<span class="tp-'+s.k+'" style="width:'+s.w.toFixed(1)+'%"></span>'}).join('')+(oth>0?'<span class="so" style="width:'+oth.toFixed(1)+'%"></span>':'')+'</div><ul class="top3">'+segs.slice(0,3).map(function(s){return'<li class="tp-'+s.k+'"><span>'+esc(tnm(s.n))+'</span><b>'+esc(s.p)+'</b></li>'}).join('')+'</ul></div>'
+'<dl class="meta m'+(2+(b.cultivator?1:0))+'">'+(b.cultivator?'<div><dt>Cultivated by</dt><dd>'+cvl(b.cultivator)+'</dd></div>':'')+'<div><dt>Harvested</dt><dd>'+esc(b.harvest)+'</dd></div><div><dt>Manufactured</dt><dd>'+esc(b.made)+'</dd></div></dl>'
+'<a class="btn" href="'+esc(b.coa)+'" target="_blank" rel="noopener">View lab analysis <span aria-hidden="true">↗</span></a>'
+'</article>'}
function render(){var s=q.value.toLowerCase().trim();var r=B.filter(function(b){return(!ty||b.type===ty)&&(!s||(function(h){return h.indexOf(s)>-1||h.replace(/[^a-z0-9]/g,'').indexOf(s.replace(/[^a-z0-9]/g,''))>-1})((b.name+' '+b.batch+' '+b.cultivator+' '+b.lineage+' '+b.type).toLowerCase()))});
c.textContent=r.length+' of '+B.length+' batches';mb.hidden=r.length<=lim;
tg.innerHTML=r.slice(0,lim).map(card).join('')||'<p class="mut">No batches match that search.</p>'}
q.oninput=function(){lim=24;render()};mb.onclick=function(){lim+=24;render()};var h=location.hash.slice(1);if(h)q.value=decodeURIComponent(h);render()});
/* home: featured batches + drop teaser */
var fe=$('#featured');if(fe)Promise.all([j('/data/batches.json'),j('/data/strain-types.json').catch(function(){return{}})]).then(function(R){var B=R[0],T=R[1]||{};function dm(n){var d=T[String(n).toUpperCase()]||'h';return d==='i'?['Indica','t-indica']:d==='s'?['Sativa','t-sativa']:['Hybrid','t-hybrid']}fe.innerHTML=B.slice(0,3).map(function(b){var d=dm(b.name);return'<a class="card mini lab-mini '+d[1]+'" href="/testing#'+encodeURIComponent(b.batch)+'" style="text-decoration:none"><span class="pill"><i class="dot"></i>'+d[0]+' · '+esc(b.type)+'</span><h3>'+esc(b.name)+'</h3><div class="t"><span>Total terpenes</span><b>'+esc(b.totalTerps)+'</b></div><div class="t"><span>Total cannabinoids</span><b>'+esc(b.total)+'</b></div><div class="t"><span>Cultivated by</span><span>'+esc(b.cultivator||'—')+'</span></div><div class="t"><span>Batch</span><span>'+esc(b.batch)+'</span></div></a>'}).join('')});
var tz=$('#tz');if(tz)getD().then(function(D){var s={};D.stores.forEach(function(x){x.items.forEach(function(i){s[i.strain]=1})});tz.textContent='Latest drop list: '+D.label;$('#tz2').textContent=Object.keys(s).length+' strains across '+D.stores.length+' dispensaries this week.'});
/* drops */
var vg=$('#vault');if(vg)Promise.all([getD(),getS().catch(function(){return[]})]).then(function(R){var D=R[0];
var nd=D.stores.map(function(s){return s.date||''}).filter(function(d){return d&&d<=new Date(Date.now()-7*36e5).toISOString().slice(0,10)}).sort().pop();$('#dlabel').textContent=nd?rel(nd).replace(/^(Today|Yesterday)$/,function(m){return m.toLowerCase()}):D.label;
var PAR={'Verdant':'x Verdant','SR':'x Sonoran Roots','CULT':'x CULT','':'nugrun. original'};function PX(p){return PAR[p]!==undefined?PAR[p]:'x '+p}
var S={},T=D.stores.map(function(st){return{store:st.store,city:st.city,date:st.date||'',items:st.items}});
var total=0;D.stores.forEach(function(st){st.items.forEach(function(i){total++;var k=i.partner+'|'+i.strain;var o=S[k]||(S[k]={strain:i.strain,partner:i.partner,fmts:{},stores:[]});o.fmts[i.format]=(o.fmts[i.format]||0)+1;o.stores.push({s:st.store,c:st.city,f:i.format})})});
var L=Object.keys(S).map(function(k){return S[k]});
function cnt(el,n){var t0=null;function st(t){t0=t0||t;var p=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(st)}requestAnimationFrame(st)}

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
/* strains with a flower cutout get a tile; the rest are named */
var FL={grapechatta:['grapechatta','hybrid'],galacticz:['galactic-z','indica'],grapegas:['grape-gas','indica'],blockberry:['blockberry','hybrid'],grapeafghani:['grape-afghani','indica'],tropcherry:['trop-cherry','hybrid']};
function rel(k){var f=function(h){return new Date(Date.now()-h*36e5).toISOString().slice(0,10)};return k===f(7)?'Today':k===f(31)?'Yesterday':sd(k)}
function picks(locs){var seen={},pics=[],names=[];locs.forEach(function(l){l.it.forEach(function(i){var k=skey(i.strain);if(seen[k])return;seen[k]=1;if(FL[k])pics.push({id:FL[k][0],t:FL[k][1],n:i.strain});else names.push(i.strain)})});var c=pics.slice(5);pics=pics.slice(0,5);names=c.map(function(q){return q.n}).concat(names);var show=pics.length>3?1:2,rest=names.length-show;
return{pics:pics,txt:!names.length?(pics.length<3?esc(pics.map(function(q){return q.n}).join(' and ')):''):(pics.length?'Plus ':'')+esc(names.slice(0,show).join(rest>0?', ':' and '))+(rest>0?' and '+rest+' more':'')}}
/* one store's drop: split by resin like the bags, then the actual product beside each strain */
var PIC={Cart:['p-510','510 cart','510'],AIO:['p-aio','AIO','AIO']};
function tag(l){var c=/^cured/i.test(l);return'<span class="rz'+(c?' cured':'')+'">'+(c?'Cured Resin':'Live Resin')+'</span>'}
function rows(it){return['Live resin','Cured resin'].map(function(ln){var g={},o=[];it.forEach(function(i){if(lineOf(i.format)!==ln)return;var k=skey(i.strain);if(!g[k]){g[k]={i:i,f:{}};o.push(k)}g[k].f[fmtOf(i.format)]=1});if(!o.length)return'';var has=['Cart','AIO'].filter(function(f){return o.some(function(k){return g[k].f[f]})});
return'<section class="rg"><div class="rgh">'+tag(ln)+'<span>'+o.length+(o.length===1?' strain':' strains')+'</span></div><ul class="dsl">'+o.sort(function(a,b){return(FL[b]?1:0)-(FL[a]?1:0)}).map(function(k){var e=g[k],pr=String(PX(e.i.partner)||'').replace(/^x /,'');
return'<li>'+(FL[k]?'<span class="ft lc-'+FL[k][1]+'"><img src="/img/spot/t-'+FL[k][0]+'.webp" alt="" loading="lazy" width="220" height="220"></span>':'<span class="ft fx" aria-hidden="true"></span>')+'<span class="dn"><b>'+esc(e.i.strain)+'</b>'+(pr?'<small>'+esc(pr==='FENO'?'Feno':pr)+'</small>':'')+'</span><span class="pv">'+has.map(function(f){return!e.f[f]?'<span class="pi no"></span>':'<span class="pi"><img src="/img/spot/'+PIC[f][0]+'.webp" alt="'+PIC[f][1]+'" loading="lazy" width="50" height="260"><i aria-hidden="true">'+PIC[f][2]+'</i></span>'}).join('')+'</span></li>'}).join('')+'</ul></section>'}).join('')}
function render(){var s=$('#dq').value.toLowerCase().trim(),h='',n=0;
var G={},ord=[];T.forEach(function(t){var it=t.items.filter(function(i){return ok(i.format,i.partner,t.city)&&(!s||(i.strain+' '+t.store+' '+t.city).toLowerCase().indexOf(s)>-1)});if(!it.length)return;if(!G[t.store]){G[t.store]={name:t.store,locs:[],date:''};ord.push(t.store)}G[t.store].locs.push({city:t.city,it:it,date:t.date||''});if((t.date||'')>G[t.store].date)G[t.store].date=t.date||''});
var r2=ord.map(function(k){var g=G[k];g.n=g.locs.reduce(function(a,l){return a+l.it.length},0);return g}).sort(function(a,b){return b.date.localeCompare(a.date)||b.n-a.n||a.name.localeCompare(b.name)});n=r2.length;
function li(i){return'<li><span>'+esc(i.strain)+' <em>'+esc(PX(i.partner))+'</em></span><small>'+esc(lineOf(i.format).split(' ')[0])+' '+fmtOf(i.format)+'</small></li>'}
h=r2.map(function(g,i){var multi=g.locs.length>1,tag=multi?g.locs.length+' locations':(g.locs[0].city==='All Locations'?'All locations':g.locs[0].city),old=g.date&&stale(g.date);
var pc=picks(g.locs);
return'<article class="vr store'+(old?' stale':'')+'" style="--i:'+Math.min(i,10)+'"><button class="rh" type="button" aria-expanded="false"><span class="rt">'+logoTh(g.name)+'<span class="rm"><h3>'+esc(g.name)+'</h3><span class="rl">'+esc(tag)+'</span></span><span class="rc">'+(g.date?'<b>'+rel(g.date)+'</b><small>'+(old?'last drop':'latest drop')+'</small>':'<b>'+g.n+'</b><small>'+(g.n===1?'drop':'drops')+'</small>')+'</span><i class="chev" aria-hidden="true"></i></span><span class="rf">'+pc.pics.map(function(q){return'<span class="ft lc-'+q.t+'"><img src="/img/spot/t-'+q.id+'.webp" alt="" loading="lazy" width="220" height="220"></span>'}).join('')+'<span class="fn">'+pc.txt+'</span></span></button><div class="rx" hidden>'+(multi?g.locs.slice().sort(function(a,b){return b.date.localeCompare(a.date)||a.city.localeCompare(b.city)}).map(function(l){return'<h4>'+esc(l.city)+(l.date?', '+rel(l.date).toLowerCase().replace(/^[a-z]{3} /,function(m){return m.charAt(0).toUpperCase()+m.slice(1)}):'')+'</h4>'+rows(l.it)}).join(''):rows(g.locs[0].it))+'</div></article>'}).join('');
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

/* Yuma Dispensary drop lightbox: home page only, 6s after the age gate clears, hidden 14 days once closed, retires after Dec 11 */
(function(){var el=document.getElementById('lbx');if(!el)return;var K='nr_lbx_yuma1211';
if(Date.now()>=Date.UTC(2026,11,12,7,0,0))return;
try{var t=+localStorage.getItem(K);if(t&&Date.now()-t<14*864e5)return}catch(e){}
var prev=null;
function busy(){var ag=document.getElementById('ag'),m=document.querySelector('.modal:not([hidden])');return (ag&&ag.classList.contains('on'))||!!m}
function seen(){try{localStorage.setItem(K,String(Date.now()))}catch(e){}}
function close(){el.classList.remove('on');document.body.classList.remove('locked');document.removeEventListener('keydown',key);seen();setTimeout(function(){el.hidden=true;if(prev&&prev.focus)try{prev.focus()}catch(e){}},360)}
function key(e){if(e.key==='Escape'){close();return}if(e.key!=='Tab')return;var f=el.querySelectorAll('button,a[href]');if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
function open(){prev=document.activeElement;el.hidden=false;document.body.classList.add('locked');requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on')})});document.addEventListener('keydown',key);var cd=el.querySelector('.lbx-card');cd.focus({preventScroll:true})}
el.querySelector('.lbx-x').onclick=close;el.querySelector('.lbx-later').onclick=close;el.querySelector('.lbx-btn').addEventListener('click',seen);
el.addEventListener('click',function(e){if(e.target===el)close()});
setTimeout(function chk(){if(busy()){setTimeout(chk,700);return}open()},6000);
})();



/* lineup: swipe track, tabs, type drifting behind the flower, click-through, live store data */
(function(){var R=document.getElementById('lineup');if(!R)return;var tr=R.querySelector('.lu-tr'),P=[].slice.call(tr.children),T=[].slice.call(R.querySelectorAll('.lu-tab')),A=[].slice.call(R.querySelectorAll('.lu-ar button')),cur=-1,hold=-1,q=false,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* names measure themselves: whatever font or browser, they never run past the edge */
function fit(){var ph=innerWidth<=820;P.forEach(function(p){var n=p.querySelector('.lu-n'),room=p.querySelector(ph?'.lu-b':'.lu-n').getBoundingClientRect().width,g=document.createRange(),w=0;p.style.setProperty('--fit',1);if(ph)[].forEach.call(n.children,function(s){g.selectNodeContents(s);w=Math.max(w,g.getBoundingClientRect().width)});else{g.selectNodeContents(n);w=g.getBoundingClientRect().width}if(w>room*.985)p.style.setProperty('--fit',(room*.985/w).toFixed(4))})}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);
function pw(){return P.length>1?P[1].offsetLeft-P[0].offsetLeft:tr.clientWidth}
function go(n){hold=-1;n=Math.max(0,Math.min(P.length-1,n));tr.scrollTo({left:n*pw(),behavior:calm?'auto':'smooth'})}
function paint(){q=false;var w=pw(),x=tr.scrollLeft/w,n=hold>-1?hold:Math.min(P.length-1,Math.round(x));if(!calm&&innerWidth>820)P.forEach(function(p,i){var d=i-x;if(Math.abs(d)<1.1)p.style.setProperty('--nx',(d*38).toFixed(2)+'%')});
if(innerWidth<=820)P.forEach(function(p,i){p.style.setProperty('--no',Math.max(0,1-Math.abs(i-x)*1.7).toFixed(2))});
if(n!==cur){cur=n;T.forEach(function(t,i){if(i===n)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current')});A[0].disabled=n===0;A[1].disabled=n===P.length-1;var tb=T[n].parentNode;if(tb.scrollWidth>tb.clientWidth)tb.scrollTo({left:T[n].offsetLeft-tb.clientWidth/2+T[n].offsetWidth/2,behavior:calm?'auto':'smooth'});P.forEach(function(p,i){p.inert=i!==n;if(Math.abs(i-n)<2){var im=p.querySelector('.lu-f img');im.loading='eager'}})}}
tr.addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(paint)}},{passive:true});var rz=0;function repin(){fit();tr.scrollTo({left:hold*pw(),behavior:'instant'});cur=-1;paint()}
addEventListener('resize',function(){if(hold<0)hold=Math.max(cur,0);tr.style.scrollSnapType='none';repin();clearTimeout(rz);rz=setTimeout(function(){repin();tr.style.scrollSnapType='';hold=-1},220)});paint();
T.forEach(function(t){t.onclick=function(){go(T.indexOf(t))}});A.forEach(function(b){b.onclick=function(){go(cur+ +b.dataset.step)}});tr.addEventListener('keydown',function(e){if(e.target!==tr)return;if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
R.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click',function(){var d=document.getElementById('d-'+b.dataset.open);if(d&&d.showModal){d.showModal();document.body.classList.add('locked')}})});
document.querySelectorAll('.spd').forEach(function(d){d.querySelector('.spd-x').onclick=function(){d.close()};d.addEventListener('click',function(e){if(e.target===d)d.close()});d.addEventListener('close',function(){document.body.classList.remove('locked')})});
if(!window.nrShelves)return;var LG={trulieve:'trulieve',stickysaguaro:'sticky-saguaro',deeplyrooted:'deeply-rooted-dispensary',naturemed:'nature-med',yumadispensary:'yuma-dispensary',kindmeds:'kind-meds',arizonanaturalconcepts:'arizona-natural-concepts',storycannabis:'story'},M='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function el(t,x){var e=document.createElement(t);if(x)e.textContent=x;return e}
var today=new Date(Date.now()-7*36e5).toISOString().slice(0,10),yest=new Date(Date.now()-31*36e5).toISOString().slice(0,10);
function list(a){return a.length<2?a.join(''):a.length===2?a.join(' and '):a[0]+', '+a[1]+' and '+(a.length-2)+' more'}
function when(L){var d=L[0].date,at=L.filter(function(x){return x.date===d}).map(function(x){return x.store}),q=d.split('-');return'Landed '+(d===today?'today':d===yest?'yesterday':M[q[1]-1]+' '+(+q[2]))+' at '+list(at)}
/* newest landing first; ties go to the strain that is newest to shelves; strains no longer on any latest drop step aside */
function sortUp(S){if(tr.scrollLeft>4)return;var I={};S.all.forEach(function(a){I[a.key]=a});var R=P.map(function(p,i){return{p:p,t:T[i],i:i,a:I[window.nrKey(p.dataset.strain)]}}),on=R.filter(function(r){return r.a});if(on.length<2)return;
R.forEach(function(r){if(!r.a){r.p.remove();r.t.remove()}});on.sort(function(a,b){return b.a.last.localeCompare(a.a.last)||b.a.first-a.a.first||a.i-b.i});on.forEach(function(r){tr.appendChild(r.p);r.t.parentNode.appendChild(r.t)});P=on.map(function(r){return r.p});T=on.map(function(r){return r.t});T[0].parentNode.style.gridTemplateColumns='repeat('+Math.max(P.length,4)+',1fr)';tr.scrollLeft=0;cur=-1;paint()}
window.nrShelves().then(function(S){sortUp(S);var have={};P.forEach(function(p){var n=p.dataset.strain,L=S.get(n);have[window.nrKey(n)]=1;if(L.length)p.querySelector('[data-when]').textContent=when(L);
var u=document.querySelector('[data-stores="'+n+'"]');L.forEach(function(x){var li=el('li'),l=LG[x.store.toLowerCase().replace(/[^a-z0-9]/g,'')];if(l){var i=new Image();i.loading='lazy';i.src='/img/stores/'+l+'.png';i.alt='';li.appendChild(i)}li.appendChild(el('b',x.store));var d=x.date.split('-');li.appendChild(el('span','Landed '+M[d[1]-1]+' '+(+d[2])));u.appendChild(li)})});
var cut=new Date(Date.now()-30*864e5).toISOString().slice(0,10),O=S.all.filter(function(s){return!have[s.key]&&s.last>=cut}).map(function(s){return s.name}).sort();if(O.length){var a=document.getElementById('lu-also');a.querySelector('b').textContent='Plus '+O.length+(O.length===1?' more strain':' more strains')+' on shelves right now.';a.hidden=false}}).catch(function(){})})();

/* coming soon: flashlight. Follows the pointer or finger; drifts by itself until someone takes it. Sheet decides what shows. */
(function(){var R=document.getElementById('coming');if(!R)return;var st=R.querySelector('.cs-st'),box=R.querySelector('.cs-lt'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,x=.62,y=.34,tx=x,ty=y,held=0,on=false,raf=0,t0=performance.now();
function put(){R.style.setProperty('--lx',(x*100).toFixed(2)+'%');R.style.setProperty('--ly',(y*100).toFixed(2)+'%')}
function tick(t){if(!on){raf=0;return}if(t>held){var s=(t-t0)/1000,ph=innerWidth<=820;tx=(ph?.5:.56)+Math.sin(s*.55)*(ph?.3:.27);ty=(ph?.46:.42)+Math.sin(s*.83+1)*(ph?.3:.26)}var k=t>held?.035:.2;x+=(tx-x)*k;y+=(ty-y)*k;put();raf=requestAnimationFrame(tick)}
function aim(e){var b=box.getBoundingClientRect();tx=(e.clientX-b.left)/b.width;ty=(e.clientY-b.top)/b.height;held=performance.now()+(e.pointerType==='mouse'?6e4:2600);if(calm){x=tx;y=ty;put()}}
st.addEventListener('pointermove',aim);st.addEventListener('pointerdown',aim);st.addEventListener('pointerleave',function(){held=performance.now()+500});
if(!calm&&window.IntersectionObserver)new IntersectionObserver(function(E){on=E[0].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(tick)},{rootMargin:'80px'}).observe(st);
if(window.nrSoon)window.nrSoon().then(function(L){var me=window.nrKey(R.dataset.strain),main=L.some(function(d){return window.nrKey(d.name)===me}),O=L.filter(function(d){return window.nrKey(d.name)!==me});
var fb=document.getElementById('join-fb');if(fb&&!main){R.hidden=true;fb.hidden=false;return}if(!L.length){R.hidden=true;return}if(!main)st.hidden=true;
if(O.length&&R.querySelector('.cs-more').dataset.more==='1'){var m=R.querySelector('.cs-more'),u=m.querySelector('ul');if(!main){m.querySelector('h3').textContent='Coming soon'}O.forEach(function(d){var li=document.createElement('li');li.className='lc-'+(d.type||'hybrid');[['b',d.name],['q',d.flavor||''],['strong',d.line||'']].forEach(function(p){var e=document.createElement(p[0]);if(!p[1])return;e.textContent=p[0]==='q'?'\u201c'+p[1]+'\u201d':p[1];if(p[0]==='strong')e.className='rz'+(/^cured/i.test(p[1])?' cured':'');li.appendChild(e)});u.appendChild(li)});m.hidden=false}}).catch(function(){})})();

/* home: drop news from the sheet */
(function(){var k=document.getElementById('tk');if(!k||!window.nrKit)return;var esc=nrKit.esc,skey=window.nrKey;nrKit.getD().then(function(D){var t=new Date(Date.now()-7*36e5).toISOString().slice(0,10),y=new Date(Date.now()-31*36e5).toISOString().slice(0,10),M='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),by={},o=[];
D.stores.forEach(function(s){if(!s.date||s.date>t)return;var e=by[s.store];if(!e){e=by[s.store]={n:s.store,d:'',k:{}};o.push(e)}if(s.date>e.d){e.d=s.date;e.k={}}if(s.date===e.d)s.items.forEach(function(i){e.k[skey(i.strain)]=1})});
o.sort(function(a,b){return b.d.localeCompare(a.d)});o=o.filter(function(e){return Date.now()-Date.parse(e.d)<30*864e5}).slice(0,5);if(!o.length)return;
var h=o.map(function(e){var c=Object.keys(e.k).length,q=e.d.split('-');return'<span><b>'+esc(e.n)+'</b> '+c+(c===1?' strain':' strains')+' landed '+(e.d===t?'today':e.d===y?'yesterday':M[q[1]-1]+' '+(+q[2]))+'</span>'}).join(''),n=Math.max(2,Math.ceil(10/o.length)),row='';for(var i=0;i<n;i++)row+=h;
k.firstElementChild.innerHTML=row+'<span style="display:contents" aria-hidden="true">'+row+'</span>';k.style.setProperty('--d',(o.length*n*6)+'s');k.classList.add('go')}).catch(function(){})})();
/* home: flower to cart, pinned and driven by scroll */
(function(){var R=document.getElementById('ftc');if(!R||matchMedia('(prefers-reduced-motion:reduce)').matches||!CSS.supports('position','sticky'))return;R.classList.add('on');
var S=[].slice.call(R.querySelectorAll('.fs')),I=[].slice.call(R.querySelectorAll('.fdots i')),G=['#7fa35f','#9cc6e6','#e2a93a','#e2a93a'],q=false,last=-1;
function m(a,b,t){t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)}function set(i,o){for(var k in o)S[i].style.setProperty(k,o[k].toFixed(3))}
function draw(){q=false;var b=R.getBoundingClientRect(),t=Math.max(0,Math.min(1,-b.top/(b.height-innerHeight)))*4;
var a1=1-m(.6,.84,t),a2=m(.8,1.06,t)*(1-m(1.8,1.98,t)),a3=m(1.98,2.22,t)*(1-m(2.84,3.02,t)),a4=m(3.02,3.28,t);
set(0,{'--w':a1,'--wd':-1,'--o':1-m(1.3,1.34,t),'--s':1+t*.03});set(1,{'--w':a2,'--wd':t>1.5?-1:1,'--f':-18+m(.5,1.28,t)*120,'--o':1-m(1.96,2.14,t),'--s':(1+t*.03)*(1-m(1.85,2.25,t)*.4)});
set(2,{'--w':a3,'--wd':t>2.6?-1:1,'--o':m(1.84,2.02,t)*(1-m(3.04,3.22,t)),'--s':.5+m(1.84,2.35,t)*.5-m(2.95,3.28,t)*.72});set(3,{'--w':a4,'--o':m(2.94,3.3,t)});
var n=t<.82?0:t<1.98?1:t<3.02?2:3;if(n!==last){last=n;I.forEach(function(e,i){e.classList.toggle('is',i===n)});R.querySelector('.ftc-st').style.setProperty('--gl',G[n]);S[3].inert=n!==3}}
function on(){if(!q){q=true;requestAnimationFrame(draw)}}addEventListener('scroll',on,{passive:true});addEventListener('resize',on);
if(window.IntersectionObserver)new IntersectionObserver(function(E,o){if(E[0].isIntersecting){o.disconnect();R.querySelectorAll('img').forEach(function(i){i.loading='eager'})}},{rootMargin:'1200px'}).observe(R);draw()})();

/* hero film: phone and desktop use different cuts, so swap when the window crosses over */
(function(){var v=document.querySelector('.hero.hv video');if(!v||!window.matchMedia)return;var m=matchMedia('(max-width:820px)');function sw(){v.load();var p=v.play();if(p&&p.catch)p.catch(function(){})}if(m.addEventListener)m.addEventListener('change',sw);else if(m.addListener)m.addListener(sw)})();
