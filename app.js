fetch('./listings.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(board=>{
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
board.items=board.items.filter(x=>/^https:\/\//i.test(x.url)).map(x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,k==='url'?v:escapeText(v)])))
const $=s=>document.querySelector(s), q=$('#q'),field=$('#field'),loc=$('#loc'),sort=$('#sort'),book=$('#book'),dialog=$('dialog')
const icon=(path,on=false)=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" fill="'+(on?'currentColor':'none')+'"><path d="'+path+'"/></svg>'
const flag='M6 3H18V21L12 17L6 21Z',pin=icon('M12 22Q-2 8 8 3Q12 1 16 3Q26 8 12 22ZM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0'),cash=icon('M2 5H22V19H2ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0')
$('#lens').innerHTML=icon('M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15L22 22')
let saved=new Set(),only=false,type=''
try{saved=new Set(JSON.parse(localStorage.launchSaved||'[]'))}catch{}
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Los_Angeles'})
const items=board.items.filter(x=>!x.due||x.due>=today)
const date=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const timing=x=>x.opens>today?'Opens '+date(x.opens):x.due?'Due '+date(x.due):x.type==='Apprenticeship'?'Check availability':'No deadline listed'
for(let [el,k] of [[field,'field'],[loc,'location']])for(let v of [...new Set(items.map(x=>x[k]))].sort())el.add(new Option(v,v))
const colors={DOE:'#17634d',GA:'#164884',NASA:'#183d98',RL:'#b73328',FF:'#252830',HSF:'#006d91',V:'#733648',J:'#116672'}
function show(x){
 $('section').innerHTML='<span class="tag '+x.type+'">'+x.type+'</span><h2>'+x.title+'</h2><b>'+x.org+'</b><p>'+x.location+' · '+x.pay+'</p><p>'+x.details+'</p><p>'+timing(x)+(x.opens>today?' · Due '+date(x.due):'')+'</p><a class="primary" target="_blank" rel="noopener noreferrer" href="'+escapeText(x.url)+'">View official listing ↗</a>'
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
function render(){
 book.innerHTML=icon(flag,only)+' Saved <span class="count">'+items.filter(x=>saved.has(x.url)).length+'</span>'
 book.classList.toggle('active',only);book.setAttribute('aria-pressed',only)
 $('.tabs').replaceChildren()
 for(let t of ['','Internship','Scholarship','Apprenticeship','Program']){
 let b=document.createElement('button');b.textContent=t?t+'s':'All opportunities';b.className=t===type?'active':'';b.setAttribute('aria-pressed',t===type);b.onclick=()=>{type=t;render()};$('.tabs').append(b)}
 let list=items.filter(x=>(!only||saved.has(x.url))&&(!type||x.type===type)&&(!field.value||field.value===x.field||x.field==='All majors')&&(!loc.value||x.location===loc.value)&&q.value.toLowerCase().trim().split(/\s+/).every(w=>Object.values(x).join(' ').replaceAll('&amp;','&').toLowerCase().includes(w)))
 if(sort.selectedIndex===1)list.sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'))
 if(sort.selectedIndex===2)list.sort((a,b)=>a.org.localeCompare(b.org))
 $('h2').innerHTML=(only?'Saved on this device':'Opportunities')+' <small>('+list.length+')</small>'
 $('#results').innerHTML=list.length?'':only&&!saved.size?'<p>Use the bookmark on a listing to save it on this device.</p>':'<p>No matches. Reset the filters to see all opportunities.</p>'
 for(let x of list){
 let row=document.createElement('article'),on=saved.has(x.url);row.className='row'
 row.innerHTML='<div class="mark" style="background:'+(colors[x.mark]||'#163e62')+'">'+x.mark+'</div><div class="info"><div class="org">'+x.org+'</div><button>'+x.title+'</button><div class="meta"><span>'+pin+x.location+'</span><span>'+cash+x.pay+'</span></div></div><div class="date"><span class="tag '+x.type+'">'+x.type+'</span><br>'+timing(x)+'</div><button class="save '+(on?'saved':'')+'" aria-pressed="'+on+'" aria-label="Save '+x.title+'">'+icon(flag,on)+'</button>'
 row.onclick=e=>{if(!e.target.closest('.save'))return show(x)
 on?saved.delete(x.url):saved.add(x.url);try{localStorage.launchSaved=JSON.stringify([...saved])}catch{}render()}
 $('#results').append(row)}
}
book.onclick=()=>{only=!only;render()}
$('#reset').onclick=()=>{only=false;type=q.value=field.value=loc.value='';sort.selectedIndex=0;render()}
q.oninput=field.onchange=loc.onchange=sort.onchange=render
$('footer').textContent='Listings reviewed '+date(board.checked)+' · Free to browse. Confirm availability and deadlines with each provider. Bookmarks stay in this browser.'
render()

}).catch(()=>document.querySelector('#results').textContent='Listings could not load. Please refresh to try again.')