(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* age gate */
var ok=false;try{ok=localStorage.getItem('nr_21')==='1'}catch(e){}
var ag=$('#ag');if(ag&&!ok){ag.classList.add('on');document.body.classList.add('locked');
$('#ag-yes').onclick=function(){try{localStorage.setItem('nr_21','1')}catch(e){}ag.classList.remove('on');document.body.classList.remove('locked')};
$('#ag-no').onclick=function(){$('#ag-msg').textContent='You must be 21 or older to view this site.'}}
/* menu */
var m=$('.menu'),n=$('.nav');if(m)m.onclick=function(){var o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)};
/* reveal */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});$$('.reveal').forEach(function(el){io.observe(el)})}else $$('.reveal').forEach(function(el){el.classList.add('in')});
/* join form */
$$('form[data-join]').forEach(function(f){f.onsubmit=function(e){e.preventDefault();var msg=$('.msg',f),b=$('button',f);if($('.hp',f).value)return;b.disabled=true;msg.textContent='Sending…';
var d={};new FormData(f).forEach(function(v,k){d[k]=v});
fetch('/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;msg.style.color='var(--gold)';msg.textContent='You are on the list. Welcome to the fam.';f.reset()}).catch(function(){msg.style.color='#ff9b8a';msg.textContent='Something went wrong. Please try again.'}).then(function(){b.disabled=false})}});
function j(u){return fetch(u).then(function(r){return r.json()})}
/* testing */
function chips(el,vals,cb,all){var cur='';el.innerHTML=[all].concat(vals).map(function(v,i){return'<button type="button" class="chip" aria-pressed="'+(i===0)+'" data-v="'+(i===0?'':esc(v))+'">'+esc(v)+'</button>'}).join('');
el.onclick=function(e){var b=e.target.closest('.chip');if(!b)return;$$('.chip',el).forEach(function(x){x.setAttribute('aria-pressed',x===b)});cur=b.getAttribute('data-v');cb(cur)}}
function uniq(a){return a.filter(function(v,i,x){return v&&x.indexOf(v)===i})}
var tg=$('#batches');if(tg)j('/data/batches.json').then(function(B){
var q=$('#q'),c=$('#count'),lim=24,mb=$('#more'),ty='';
chips($('#chips'),uniq(B.map(function(b){return b.type})),function(v){ty=v;lim=24;render()},'All types');
function row(l,v){return v?'<dt>'+l+'</dt><dd>'+esc(v)+'</dd>':''}
function render(){var s=q.value.toLowerCase().trim();var r=B.filter(function(b){return(!ty||b.type===ty)&&(!s||(b.name+' '+b.batch+' '+b.cultivator+' '+b.lineage+' '+b.type).toLowerCase().indexOf(s)>-1)});
c.textContent=r.length+' of '+B.length+' batches';mb.hidden=r.length<=lim;
tg.innerHTML=r.slice(0,lim).map(function(b){return'<article class="card"><span class="pill">'+esc(b.type)+'</span><h3>'+esc(b.name)+'</h3><dl>'+row('Batch',b.batch)+row('Harvested',b.harvest)+row('Manufactured',b.made)+row('Taste','“'+b.taste+'”')+row('Effect',b.effect)+row('Cultivated by',b.cultivator)+row('Genetics by',b.genetics)+row('Lineage',b.lineage)+'</dl><div class="nums"><div><b>'+esc(b.thc)+'</b><small>THC</small></div><div><b>'+esc(b.total)+'</b><small>Total cannabinoids</small></div><div><b>'+esc(b.totalTerps)+'</b><small>Total terpenes</small></div></div><dl>'+b.terps.map(function(p){return'<dt>'+esc(p.n)+'</dt><dd>'+esc(p.p)+'</dd>'}).join('')+'</dl><a class="btn ghost" href="'+esc(b.coa)+'" target="_blank" rel="noopener">View lab analysis</a></article>'}).join('')||'<p class="mut">No batches match that search.</p>'}
q.oninput=function(){lim=24;render()};mb.onclick=function(){lim+=24;render()};var h=location.hash.slice(1);if(h)q.value=decodeURIComponent(h);render()});
/* home: featured batches + drop teaser */
var fe=$('#featured');if(fe)j('/data/batches.json').then(function(B){fe.innerHTML=B.slice(0,3).map(function(b){return'<a class="card mini" href="/testing#'+encodeURIComponent(b.batch)+'" style="text-decoration:none"><span class="pill">'+esc(b.type)+'</span><h3>'+esc(b.name)+'</h3><div class="t"><span>Total terpenes</span><b>'+esc(b.totalTerps)+'</b></div><div class="t"><span>Total cannabinoids</span><b>'+esc(b.total)+'</b></div><div class="t"><span>Cultivated by</span><span>'+esc(b.cultivator||'—')+'</span></div><div class="t"><span>Batch</span><span>'+esc(b.batch)+'</span></div></a>'}).join('')});
var tz=$('#tz');if(tz)j('/data/drops.json').then(function(D){var s={};D.stores.forEach(function(x){x.items.forEach(function(i){s[i.strain]=1})});tz.textContent='Latest drop list: '+D.label;$('#tz2').textContent=Object.keys(s).length+' strains across '+D.stores.length+' dispensaries this week.'});
/* drops */
var dg=$('#drops');if(dg)j('/data/drops.json').then(function(D){$('#dlabel').textContent=D.label;var q=$('#dq');
var all=[];D.stores.forEach(function(x){x.items.forEach(function(i){all.push(i.strain)})});chips($('#schips'),uniq(all).sort(),function(v){q.value=v;render()},'All');
function render(){var s=q.value.toLowerCase().trim();var out=D.stores.map(function(st){var its=st.items.filter(function(i){return!s||(st.store+' '+st.city+' '+i.strain+' '+i.partner+' '+i.format).toLowerCase().indexOf(s)>-1});if(!its.length)return'';return'<details class="drop"'+(s?' open':'')+'><summary><span>'+esc(st.store)+' <small>· '+esc(st.city)+'</small></span><small>'+its.length+' items</small></summary><ul>'+its.map(function(i){return'<li><span>'+esc(i.strain)+'</span><em>'+(i.partner?'x '+esc(i.partner)+' · ':'')+esc(i.format)+'</em></li>'}).join('')+'</ul></details>'}).join('');dg.innerHTML=out||'<p class="mut">Nothing matches that search.</p>'}
q.oninput=function(){$$('#schips .chip').forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-v').toLowerCase()===q.value.toLowerCase())});render()};render()});
/* stores */
var sg=$('#stores');if(sg)j('/data/stores.json').then(function(S){var q=$('#sq'),rg='';chips($('#rchips'),uniq(S.map(function(s){return s.region})),function(v){rg=v;render()},'All regions');
var r0='<option value="">All regions</option>'+S.map(function(s){return s.region}).filter(function(v,i,a){return v&&a.indexOf(v)===i}).map(function(v){return'<option>'+esc(v)+'</option>'}).join('');
function render(){var s=q.value.toLowerCase().trim();var o=S.filter(function(x){return(!rg||x.region===rg)&&(!s||(x.name+' '+x.address).toLowerCase().indexOf(s)>-1)});$('#scount').textContent=o.length+' stores';
sg.innerHTML=o.map(function(x){return'<article class="card store"><span class="pill">'+esc(x.region||x.type)+'</span><h3>'+esc(x.name)+'</h3><span class="mut">'+esc(x.address)+'</span><span>'+esc(x.hours)+'</span><span class="mut">'+esc(x.phone)+'</span><a href="https://www.google.com/maps/dir/?api=1&destination='+x.lat+','+x.lng+'" target="_blank" rel="noopener">Get directions →</a></article>'}).join('')}
q.oninput=render;render()});
})();
