(function(){
var root=document.getElementById('fu');if(!root)return;
function $(s,r){return(r||document).querySelector(s)}function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var AREAS=['Greater Phoenix','Greater Tucson','Northern AZ','Western AZ','Southern AZ'];
var CHAINS={Trulieve:'#a50000',STORY:'#4d1f5a',JARS:'#04273d',Sticky:'#546232'},PINS={Sticky:1,JARS:3,Trulieve:4,STORY:5},CH2=/^(STORY|JARS|Trulieve)$/;
function miles(a,b,c,d){var R=3959,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
function area(s){var la=s.lat,ln=s.lng;if(miles(la,ln,33.45,-112.07)<48)return'Greater Phoenix';if(miles(la,ln,32.22,-110.97)<30)return'Greater Tucson';if(ln<-113.5)return'Western AZ';if(la>34.3)return'Northern AZ';if(la<32.6)return'Southern AZ';return'Greater Phoenix'}
function city(s){var m=/,\s*([^,]+),\s*AZ/.exec(s.address||'');return m?m[1].replace(/ City$/,''):''}
function parts(s){var w=s.name.split(' '),c=w[0];if(CH2.test(c)){var rest=w.slice(1).join(' ').replace(/^Cannabis /,'');return[c,rest||city(s)]}return[s.name,city(s)]}
function color(s){var c=s.name.split(' ')[0];return CHAINS[c]||'#d4af37'}
function pinN(s){return PINS[s.name.split(' ')[0]]||2}
function pin(c,on){return'<svg viewBox="0 0 34 44" width="'+(on?40:32)+'" height="'+(on?52:42)+'" aria-hidden="true"><path d="M17 1C8.2 1 1.5 7.7 1.5 16.2c0 11.5 15.5 26.8 15.5 26.8S32.5 27.7 32.5 16.2C32.5 7.7 25.8 1 17 1z" fill="'+c+'" stroke="#fff" stroke-width="2"/><circle cx="17" cy="16" r="8.5" fill="#fff"/><text x="17" y="20.2" text-anchor="middle" font-family="Mangueira,system-ui,sans-serif" font-weight="800" font-size="11" fill="'+c+'">n.</text></svg>'}
var S=[],F={q:'',area:'',type:'',near:null},sel=-1,map,mk=[],me,L=window.L;
fetch('/data/stores.json').then(function(r){return r.json()}).then(function(d){d.sort(function(a,b){return AREAS.indexOf(area(a))-AREAS.indexOf(area(b))||a.name.localeCompare(b.name)});S=d.map(function(s,i){s.i=i;s.area=area(s);s.p=parts(s);s.tt=/medical/i.test(s.type)?'Medical & Recreational':'Recreational';return s});init()});
function init(){
 var ap=$('#fu-areas');ap.innerHTML=['All Arizona'].concat(AREAS).map(function(a,i){return'<button type="button" class="fu-chip" aria-pressed="'+(i===0)+'" data-v="'+(i?esc(a):'')+'">'+esc(a)+'</button>'}).join('');
 var tp=$('#fu-types');tp.innerHTML=['Any store','Recreational','Medical & Recreational'].map(function(a,i){return'<button type="button" class="fu-chip" aria-pressed="'+(i===0)+'" data-v="'+(i?esc(a):'')+'">'+esc(a)+'</button>'}).join('');
 [[ap,'area'],[tp,'type']].forEach(function(x){x[0].onclick=function(e){var b=e.target.closest('.fu-chip');if(!b)return;$$('.fu-chip',x[0]).forEach(function(c){c.setAttribute('aria-pressed',c===b)});F[x[1]]=b.getAttribute('data-v');update(true)}});
 $('#fu-q').oninput=function(){F.q=this.value.toLowerCase().trim();update(true)};
 $('#fu-loc').onclick=near;$('#fu-near').onclick=function(){near();drawer(false)};
 $('#fu-filters').onclick=function(){drawer(true)};$('#fu-dclose').onclick=function(){drawer(false)};$('#fu-show').onclick=function(){drawer(false)};
 $('#fu-clear').onclick=function(){F={q:'',area:'',type:'',near:null};$('#fu-q').value='';$$('.fu-chip').forEach(function(c,i,a){c.setAttribute('aria-pressed',!c.getAttribute('data-v'))});update(true)};
 $('#fu-list').onclick=function(){var p=$('#fu-panel');p.setAttribute('data-state',p.getAttribute('data-state')==='closed'?'peek':'closed')};
 $('#fu-grip').onclick=function(){var p=$('#fu-panel'),s=p.getAttribute('data-state');p.setAttribute('data-state',s==='peek'?'full':'peek')};
 $('#fu-results').onclick=function(e){var c=e.target.closest('.fu-card');if(!c||e.target.closest('a'))return;pick(+c.getAttribute('data-i'),true)};
 $('#fu-results').onkeydown=function(e){if(e.key==='Enter'||e.key===' '){var c=e.target.closest('.fu-card');if(c&&e.target===c){e.preventDefault();pick(+c.getAttribute('data-i'),true)}}};
 loadMap();update(false);
}
function drawer(o){var d=$('#fu-drawer');d.hidden=!o;document.body.classList.toggle('fu-lock',o&&matchMedia('(max-width:880px)').matches)}
function near(){if(!navigator.geolocation){return}var b=$('#fu-loc');b.classList.add('busy');navigator.geolocation.getCurrentPosition(function(p){b.classList.remove('busy');F.near=[p.coords.latitude,p.coords.longitude];if(map){if(me)map.removeLayer(me);me=L.marker(F.near,{icon:L.divIcon({className:'fu-me',html:'<i></i>',iconSize:[18,18]}),interactive:false,keyboard:false}).addTo(map)}update(true)},function(){b.classList.remove('busy')},{timeout:8000})}
function list(){var r=S.filter(function(s){return(!F.area||s.area===F.area)&&(!F.type||s.tt===F.type)&&(!F.q||(s.name+' '+s.address+' '+s.area).toLowerCase().indexOf(F.q)>-1)});if(F.near){r.forEach(function(s){s.d=miles(F.near[0],F.near[1],s.lat,s.lng)});r.sort(function(a,b){return a.d-b.d})}return r}
function card(s){var on=s.i===sel,tel=(s.phone||'').replace(/[^0-9+]/g,''),dir='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(s.name+' '+s.address);
 return'<article class="fu-card'+(on?' on':'')+'" data-i="'+s.i+'" tabindex="0" role="button" aria-expanded="'+on+'"><i class="fu-pin" style="--c:'+color(s)+'"></i><div class="fu-cb"><h3><b>'+esc(s.p[0])+'</b>'+(s.p[1]?'<span>'+esc(s.p[1])+'</span>':'')+'</h3><p class="fu-ad">'+esc(s.address)+'</p><p class="fu-meta">'+(s.d!=null?'<em>'+s.d.toFixed(1)+' mi</em>':'')+(s.hours?'<span>'+esc(s.hours)+'</span>':'')+'<span>'+esc(s.tt)+'</span></p>'+(on?'<div class="fu-act"><a class="fu-b dark" href="'+dir+'" target="_blank" rel="noopener">Directions</a>'+(tel?'<a class="fu-b" href="tel:'+tel+'">'+esc(s.phone)+'</a>':'')+'</div>':'')+'</div></article>'}
function update(fit){var r=list();$('#fu-results').innerHTML=r.map(card).join('')||'<p class="fu-empty">No stores match. Try a different area or search.</p>';$('#fu-count').textContent=r.length+' of '+S.length+' stores';$('#fu-show').textContent='Show '+r.length+' stores';
 if(map){mk.forEach(function(m){var on=r.indexOf(m.s)>-1;if(on&&!map.hasLayer(m))m.addTo(map);if(!on&&map.hasLayer(m))map.removeLayer(m)});if(fit&&r.length){var b=L.latLngBounds(r.map(function(s){return[s.lat,s.lng]}));if(F.near)b.extend(F.near);map.fitBounds(b,{padding:[50,50],maxZoom:r.length===1?14:12})}}}
function pick(i,fly){sel=sel===i?-1:i;if(map)mk.forEach(function(m){m.setIcon(ic(m.s))});update(false);if(sel>-1){var s=S[sel];if(fly&&map)map.flyTo([s.lat,s.lng],Math.max(map.getZoom(),13),{duration:.6});var c=$('.fu-card.on');if(c)c.scrollIntoView({block:'nearest',behavior:'smooth'})}}
function ic(s){var on=s.i===sel,w=on?40:32,h=on?64:51;return L.divIcon({className:'fu-mk'+(on?' on':''),html:'<img src="/img/pins/pin-0'+pinN(s)+'.svg" width="'+w+'" height="'+h+'" alt="" draggable="false">',iconSize:[w,h],iconAnchor:[w/2,h-2]})}
function loadMap(){
 function go(){L=window.L;map=L.map('fu-map',{zoomControl:false,scrollWheelZoom:true,attributionControl:true}).setView([33.2,-111.9],7);
  L.control.zoom({position:'bottomright'}).addTo(map);
  var st=(new URLSearchParams(location.search).get('style')||'osm'),TL={osm:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',light:'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',navy:'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'};if(!TL[st])st='osm';document.getElementById('fu-map').classList.add('fu-m-'+st);
  L.tileLayer(TL[st],{maxZoom:st==='osm'?18:16,className:'fu-tiles fu-s-'+st,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'+(st==='osm'?'':', Esri, HERE, Garmin')}).addTo(map);
  if(st!=='osm'){var rf=st==='navy'?'World_Dark_Gray_Reference':'World_Light_Gray_Reference';L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/'+rf+'/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,className:'fu-tiles fu-s-'+st+' fu-ref'}).addTo(map)}
  S.forEach(function(s){var m=L.marker([s.lat,s.lng],{icon:ic(s),keyboard:true,title:s.name});m.s=s;m.on('click',function(){pick(s.i,true);$('#fu-panel').setAttribute('data-state',matchMedia('(max-width:880px)').matches?'peek':'peek')});m.addTo(map);mk.push(m)});
  update(true)}
 if(window.L)return go();
 var l=document.createElement('link');l.rel='stylesheet';l.href='/vendor/leaflet/leaflet.css';document.head.appendChild(l);
 var s=document.createElement('script');s.src='/vendor/leaflet/leaflet.js';s.onload=go;s.onerror=function(){$('#fu-map').innerHTML='<p class="fu-empty" style="padding:24px">The map could not load. The store list still works.</p>'};document.head.appendChild(s)}
})();
