const $=s=>document.querySelector(s), q=$('#q'),bar=$('.tools'),pop=$('.popover'),book=$('#book'),sort=$('#sort'),more=$('#more'),modal=$('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icon=(d,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" fill="'+(fill?'currentColor':'none')+'"><path d="'+d+'"/></svg>'
const flag='M6 3H18V21L12 17L6 21Z',down=icon('M5 9l7 7 7-7'),pin=icon('M12 22Q-2 8 8 3Q12 1 16 3ZM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0'),cash=icon('M2 5H22V19H2ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0')
const states={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'Washington DC',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'}
function locations(s){
 s=s.replace(/Washington,? D\.C\.|Washington, District of Columbia/g,'Washington, DC')
 const found=Object.entries(states).filter(([abbr,name])=>new RegExp('\\b'+abbr+'\\b').test(s)||s.includes(', '+name+';')||s.endsWith(', '+name)||s===name).map(x=>x[1])
 if(/remote/i.test(s))found.push('Remote')
 if(/hybrid/i.test(s))found.push('Hybrid')
 return found.length?found:['Nationwide / multiple sites']
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+#]+/g,' ').trim()
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Los_Angeles'}), date=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const age=d=>d?(Date.parse(today)-Date.parse(d))/86400000:Infinity
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const saved=new Set(read('launchSaved')||[]),seen=read('launchSeen'),previous=new Set(seen||[])
let only=false,limit=24,active='',items=[],filters={},chosen={},buttons={},clear
function hide(){pop.hidden=true;if(active)buttons[active].setAttribute('aria-expanded','false');active=''}
function reset(){hide();only=false;q.value='';sort.selectedIndex=0;Object.values(chosen).forEach(s=>s.clear());render()}
function button(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;return b}
function menu(k){
 if(active===k)return hide()
 hide();active=k;let b=buttons[k];b.setAttribute('aria-expanded','true');pop.hidden=false;pop.replaceChildren()
 const list=document.createElement('div');list.className='options'
 let opts=filters[k],sel=chosen[k]
 if(opts.length>8){
 const inp=document.createElement('input');inp.type='search';inp.placeholder='Find '+k.toLowerCase();inp.setAttribute('aria-label',inp.placeholder)
 inp.oninput=()=>{for(let el of list.children)el.hidden=!norm(el.textContent).includes(norm(inp.value))}
 pop.append(inp)}
 for(let v of opts){
 const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=sel.has(v)
 box.onchange=()=>{if(k==='Date added'){sel.clear();list.querySelectorAll('input').forEach(o=>{if(o!==box)o.checked=false})}box.checked?sel.add(v):sel.delete(v);render();place()}
 label.append(box,document.createTextNode(v));list.append(label)}
 pop.append(list)
 if(k==='Class year'||k==='Date added'){let n=document.createElement('p');n.className='sub';n.textContent=k==='Class year'?'Specific years appear only when mentioned. Try Undergraduate for broader matches.':'When this board first listed the role. Employer posting dates may differ.';pop.append(n)}
 let controls=document.createElement('div');controls.className='bar'
 const done=button('Done',()=>{hide();b.focus()});done.className='solid'
 controls.append(button('Clear',()=>{sel.clear();hide();render()}),done);pop.append(controls)
 function place(){pop.style.left=Math.max(0,Math.min(b.offsetLeft,bar.clientWidth-pop.offsetWidth))+'px';pop.style.top=b.offsetTop+b.offsetHeight+7+'px'}
 place();pop.querySelector('input')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{if(!bar.contains(e.target))hide()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){buttons[active].focus();hide()}})
window.addEventListener('resize',hide)
function timing(x){return x.opens>today?'Opens '+date(x.opens):x.due?'Due '+date(x.due):x.type==='Apprenticeship'?'Check availability':'No deadline listed'}
function show(x){
 $('section').innerHTML='<span class="tag">'+esc(x.type)+'</span><h2>'+esc(x.title)+'</h2><b>'+esc(x.org)+'</b><p>'+esc(x.location)+' · '+esc(x.pay)+'</p><p>'+esc(x.term)+' · '+esc(timing(x))+(x.opens>today&&x.due?' · Due '+date(x.due):'')+'</p><p>'+esc(x.details)+'</p><div class="chips">'+[x.field,...(x.skills||[])].map(s=>'<span>'+esc(s)+'</span>').join('')+'</div><p class="sub">Added to LaunchPath '+date(x.added)+'</p><a class="solid" target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'">View official listing ↗</a>'
 modal.showModal()
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
function render(keep=false){
 if(!keep)limit=24
 let n=0
 for(let [k,s] of Object.entries(chosen)){
 n+=s.size
 let name=s.size?[...s][0]+(s.size>1?' +'+(s.size-1):''):k
 buttons[k].innerHTML=esc(name)+down;buttons[k].classList.toggle('selected',!!s.size);buttons[k].setAttribute('aria-label',k+(s.size?' · '+[...s].join(', '):''))
 }
 clear.innerHTML='<span class="count">'+n+'</span> Reset';clear.disabled=!n&&!only&&!q.value&&!sort.selectedIndex
 book.innerHTML=icon(flag,only)+' Saved <b>'+items.filter(x=>saved.has(x.url)).length+'</b>';book.setAttribute('aria-pressed',only)
 const words=norm(q.value).split(' ').filter(Boolean)
 let list=items.filter(x=>(!only||saved.has(x.url))&&words.every(w=>x.search.includes(w))&&Object.entries(chosen).every(([k,s])=>!s.size||x.tags[k].some(v=>s.has(v))))
 if(sort.selectedIndex===1)list.sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'))
 if(sort.selectedIndex===2)list.sort((a,b)=>b.added.localeCompare(a.added))
 if(sort.selectedIndex===3)list.sort((a,b)=>a.org.localeCompare(b.org))
 $('h2').textContent=(only?'Saved':'Opportunities')+' ('+list.length+')'
 const root=$('#results');root.replaceChildren()
 if(!list.length){let box=document.createElement('div');box.className='empty';box.textContent=only&&!saved.size?'Bookmark a role to save it in this browser.':'No matches. Try fewer filters or a broader search.';box.append(button('Show all opportunities',reset));root.append(box)}
 for(let x of list.slice(0,limit)){
 const row=document.createElement('article'),on=saved.has(x.url),hue=(x.org.charCodeAt(0)*53+x.org.length*41)%360
 row.className='row'
 row.innerHTML='<div class="mark" style="color:hsl('+hue+' 80% 82%);background:hsl('+hue+' 38% 20%)">'+esc(x.mark)+'</div><div class="info"><div class="sub">'+esc(x.org)+(x.fresh?'<span class="new">NEW</span>':'')+' · '+esc(x.field)+'</div><button>'+esc(x.title)+'</button><div class="meta"><span>'+pin+esc(x.location.split(';').length>2?x.location.split(';')[0]+' +'+(x.location.split(';').length-1):x.location)+'</span><span>'+cash+esc(x.pay)+'</span><span>'+esc(x.term)+'</span></div></div><div class="right"><span class="tag '+esc(x.type)+'">'+esc(x.type)+'</span><div class="'+(x.due&&age(x.due)>=-7&&!(x.opens>today)?'urgent':'')+'">'+esc(timing(x))+'</div></div><button class="save" aria-pressed="'+on+'" aria-label="Save '+esc(x.title)+'">'+icon(flag,on)+'</button>'
 row.onclick=e=>{if(!e.target.closest('.save'))return show(x)
 on?saved.delete(x.url):saved.add(x.url);write('launchSaved',[...saved]);render(true)}
 root.append(row)}
 more.hidden=list.length<=limit;more.textContent='Show more ('+Math.max(0,list.length-limit)+' remaining)'
}
book.onclick=()=>{only=!only;render()}
more.onclick=()=>{limit+=24;render(true)}
function init(board){
 const dates=['Today','Last 7 days','Last 14 days','Last 30 days']
 items=board.items.filter(x=>/^https:\/\//i.test(x.url)&&(!x.due||x.due>=today)).map(x=>{
 x.added=x.added||board.checked;x.fresh=!!seen&&!previous.has(x.url)
 const loc=locations(x.location),lvl=x.levels||[]
 const pay=/unpaid/i.test(x.pay)?'Unpaid':/unspecified|see posting/i.test(x.pay)?'Unspecified':x.type==='Scholarship'?'Scholarship funding':'Paid / stipend'
 x.tags={'Type':[x.type],Location:loc,'Date added':dates.filter((v,i)=>age(x.added)<[1,7,14,30][i]),'Start term':[x.term],Company:[x.org],'Class year':lvl.length?lvl:['Unspecified'],'Major / field':[x.field],Pay:[pay]}
 x.search=norm([x.title,x.org,x.field,x.location,x.term,x.type,x.details,...(x.skills||[]),...lvl,...loc,...Object.keys(states).filter(c=>loc.includes(states[c]))].join(' '))
 return x})
 let newCount=items.filter(x=>x.fresh).length
 $('#status').innerHTML='<b>'+(seen?newCount+' new since your last visit':items.length+' opportunities')+'</b><span>·</span>'+new Set(items.map(x=>x.org)).size+' organizations<span>·</span>Reviewed '+date(board.checked)+'<span>·</span><span class="light">Daily scan at 7 AM PT</span>'
 write('launchSeen',items.map(x=>x.url))
 clear=button('Reset',reset);clear.className='reset';bar.append(clear)
 for(let k of ['Type','Location','Date added','Start term','Company','Class year','Major / field','Pay']){
 filters[k]=k==='Date added'?dates:[...new Set(items.flatMap(x=>x.tags[k]))].sort()
 chosen[k]=new Set();buttons[k]=button(k,()=>menu(k));buttons[k].setAttribute('aria-expanded','false');bar.append(buttons[k])}
 q.oninput=sort.onchange=()=>render();render()
}
fetch('./listings.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(init).catch(()=>{$('#status').textContent='Unable to load listings. Refresh to try again.'})
