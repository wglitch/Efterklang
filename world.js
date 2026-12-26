const world=document.getElementById('world')
const skip=new Set('efter före under över inte utan detta denna enligt fler flera många första andra säger eller från att som ska till med för och mot ett har när vid han hon nya den det nya upp kan var blir vill finns sina även misstänkt misstänkta person personer uppger uppgifter rapporterar blivit döda död två tre man kvinna fick hade hittat allvarligt'.split(' '))
function words(title){
 return new Set((title.toLowerCase().replaceAll('kyjiv','kyiv').match(/[a-zåäöéü0-9]{3,}/g)||[])
 .filter(w=>!skip.has(w)).map(w=>w.length>6?w.slice(0,6):w))
}
function score(a,b){
 const shared=[...a].filter(w=>b.has(w))
 const value=2*shared.length/(a.size+b.size)
 if(!shared.some(w=>w.length>=5))return 0
 if(shared.length<3 && !(shared.length===2 && value>=.8 && shared.every(w=>w.length>=5)))return 0
 return value>=.6?value:0
}
function closest(tokens,groups,title){
 const exact=groups.find(g=>g.title.toLowerCase()===title.toLowerCase())
 if(exact)return exact
 let top=0,second=0,winner
 for(const g of groups){
  const value=score(tokens,g.words)
  if(value>top){second=top;top=value;winner=g}
  else second=Math.max(second,value)
 }
 return top-second>=.1?winner:undefined
}
// Six pilot pairs reviewed against article publication times on 23 December.
const pilot={Qrx0Kq:'Röda Korsets kontor',Oy3JaA:'Närmare hundra magsjuka',kM3L7k:'Omkring 300 svenskar',PvyzaR:'Polis i Brasilien', '1v7GLM':'USA uppger att tullpausen',oM6zLW:'Många villaägare'}
function matchDay(day,rows,articles,web=[]){
 const eco=new Map()
 for(const r of rows)for(const t of stories[r[4]]||[]){
  if(!eco.has(t))eco.set(t,{title:t,words:words(t),time:r[1],id:r[4],radio:r,articles:[]})
 }
 const groups=[...eco.values()]
 for(const art of web){
  const tokens=words(art.title)
  let group=closest(tokens,groups,art.title)
  if(!group){
   group={title:art.title,words:tokens,articles:[]}
   groups.push(group)
  }
  if(!group.id||art.time<group.time){
   group.time=art.time;group.id=art.link;group.web=true
  }
  ;(group.webRefs??=[]).push(art)
 }
 for(const art of articles){
  const key=art.link.split('/').pop()
  let group=day==='2026-12-23'&&art.source==='Omni'&&pilot[key]&&groups.find(g=>g.title.startsWith(pilot[key]))
  art.pilot=!!group
  if(!group){
   const tokens=words(art.title)
   group=closest(tokens,groups,art.title)
   if(!group){
    group={title:art.title,words:tokens,articles:[]}
    groups.push(group)
   }
  }
  group.articles.push(art)
 }
 return groups
}
function duration(n){n=Math.abs(n);return (n>=60?Math.floor(n/60)+' h ':'')+(n%60)+' min'}
function minutes(t){return Number(t.slice(0,2))*60+Number(t.slice(3))}
let archive,webItems=[]
async function loadWorld(){
 try{
  const res=await fetch('media.json')
  if(!res.ok)throw Error()
  archive=await res.json()
  const feedTimes=Object.values(archive).map(f=>f.updated).filter(Boolean).sort()
  const failed=Object.keys(archive).filter(k=>!archive[k].ok)
  appendText(el("feeds"),"p","Externa flöden · senast hämtade "+(feedTimes.at(-1)||"okänt")+(failed.length?" · fel hos "+failed.join(", "):""))
  const basis=el('basis')
  const redraw=()=>draw()
  window.refreshComparison=redraw
  world.hidden=false
  const daysAvailable=days.filter(d=>Object.values(archive).some(f=>f.items.some(x=>x[0]===d)))
  const latest=[...daysAvailable].reverse().find(d=>episodes.some(r=>r[0]===d&&stories[r[4]]?.length))
  const day=el('worldDay'),source=el('source'),filter=el('kind')
  for(const d of [...days].reverse())day.add(new Option(date(d),d))
  day.value=sel.value||latest||days.at(-1)
  for(const s of Object.keys(archive))source.add(new Option(s,s))
  const draw=()=>{
   const d=day.value, rows=episodes.filter(r=>r[0]===d)
   const radio=basis.value!=='web',digital=basis.value!=='radio'
   const web=digital?webItems.filter(x=>x.day===d&&x.desks.includes('Ekot')):[]
   const complete=rows.filter(r=>stories[r[4]]?.length).length
   const articles=[], coverage=[]
   for(const [name,feed] of Object.entries(archive)){
    if(source.value&&source.value!==name)continue
    const list=feed.items.filter(x=>x[0]===d)
    coverage.push(name+' '+list.length+(feed.ok?'':' (hämtning misslyckades)'))
    for(const [,time,title,link,cites] of list)articles.push({source:name,title,link,time,cites})
   }
   articles.sort((a,b)=>a.time.localeCompare(b.time))
   el('sources').textContent=coverage.join(' · ')
   const ready=(!radio||complete===rows.length)&&(!digital||web.length>0)&&articles.length>0
   el('note').textContent=(radio?complete+' av '+rows.length+' sändningar med rubriker. ':'')+(digital?web.length+' webbnyheter från Ekot i SR:s lista. Urvalet kan vara ofullständigt. ':'')+(!articles.length?'Inga externa nyheter.':!ready?'Luckor visas först när valda källor har underlag.':'')
   const groups=matchDay(d,radio?rows:[],articles,web)
   const panels={match:[],early:[],late:[],gap:[],many:[],own:[],cite:[],all:[]}
   for(const g of groups){
    const a=g.articles
    if(a.length)panels.all.push(g)
    if(a.some(x=>x.cites))panels.cite.push(g)
    if(g.id&&a.length){
     panels.match.push(g)
     g.delta=minutes(a[0].time)-minutes(g.time)
     if(g.delta)panels[g.delta>0?'early':'late'].push(g)
    }else if(ready){
     if(g.id)panels.own.push(g)
     else{
      panels.gap.push(g)
      if(new Set(a.map(x=>x.source)).size>=4)panels.many.push(g)
     }
    }
   }
   for(const option of filter.options)option.textContent=option.dataset.label+' ('+panels[option.value].length+')'
   const out=el('results')
   out.replaceChildren()
   out.scrollTop=0
   function add(parent,tag,text){
    const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
   }
   const list=panels[filter.value]
   if(!list.length)add(out,'p',!ready&&['many','gap','own'].includes(filter.value)?'Jämförelsen väntar på mer underlag.':!complete&&articles.length?'Välj Externa nyhetsgrupper för att se medieflödet.':'Inga träffar i det här urvalet.')
   for(const g of list){
    const card=add(out,'details',''),summary=add(card,'summary',g.title)
    const a=g.articles
    const delta=g.delta===undefined?'':g.delta===0?' · samma minut':' · Ekot '+duration(g.delta)+' '+(g.delta>0?'före':'efter')
    add(summary,'span',(g.id?(g.web?'Ekot webb ':'Ekot radio ')+g.time:'')+(a.length?(g.id?' · ':'')+a[0].source+' '+a[0].time:'')+delta+(a.length>1?' · '+new Set(a.map(x=>x.source)).size+' medier':''))
    function link(text,url){
     const l=add(card,'a',text+' ↗');l.href=url;l.target='_blank';l.rel='noopener'
    }
    if(g.radio)link('Ekot radio '+g.radio[1]+' · Hela sändningen','https://www.sverigesradio.se/avsnitt/'+g.radio[4])
    for(const w of g.webRefs||[])link('Ekot webb '+w.time+' · '+w.title,w.link)
    for(const x of a)link(x.source+' '+x.time+' · '+x.title+(x.cites?' · nämner Ekot':'')+(x.pilot?' · pilotpar':''),x.link)
   }
  }
  for(const option of filter.options)option.dataset.label=option.textContent
  for(const input of [filter,source,day])input.onchange=draw
  basis.onchange=()=>{
   if(basis.value!=='radio'&&!webItems.some(x=>x.day===day.value&&x.desks.includes('Ekot'))){
    const d=days.filter(d=>webItems.some(x=>x.day===d&&x.desks.includes('Ekot'))).at(-1)
    if(d)day.value=d
   }
   draw()
  }
  window.syncWorld=()=>{if(sel.value){day.value=sel.value;draw();window.selectSR?.(sel.value)}}
  draw()
  if(location.hash==='#world')world.scrollIntoView()
 }catch(err){world.hidden=false;el('note').textContent='Omvärldsdata kunde inte läsas. Försök igen senare.';console.error(err)}
}
loadWorld()

async function loadSR(){
 const day=el('srDay'),desk=el('desk'),route=el('route'),note=el('srCount'),out=el('srList')
 try{
  const res=await fetch('srweb.json')
  if(!res.ok)throw Error()
  const data=await res.json()
  appendText(el("feeds"),"p","SR:s webb · senast hämtad "+data.updated+(data.missing?.length?" · saknas "+data.missing.join(", "):""))
  webItems=Object.values(data.items).map(([day,time,title,slug,desks])=>({
   day,time,title,desks,source:desks.join(' / '),link:'https://www.sverigesradio.se/artikel/'+encodeURIComponent(slug)
  })).sort((a,b)=>a.time.localeCompare(b.time))
  ekotWeb=webItems.filter(x=>x.desks.includes('Ekot'))
  showNews(episodes.filter(r=>!sel.value||r[0]===sel.value))
  const dates=[...new Set([...days,...webItems.map(w=>w.day)])].sort().reverse()
  for(const d of dates)day.add(new Option(date(d),d))
  day.value=sel.value||dates.find(d=>days.includes(d)&&webItems.some(w=>w.day===d))||dates[0]
  desk.add(new Option('Alla redaktioner',''))
  for(const name of [...new Set(webItems.flatMap(w=>w.desks))].sort((a,b)=>a.localeCompare(b,'sv')))desk.add(new Option(name,name))
  for(const opt of route.options)opt.dataset.label=opt.textContent
  function draw(){
   const d=day.value,web=webItems.filter(w=>w.day===d),radio=episodes.filter(r=>r[0]===d)
   const n=radio.filter(r=>stories[r[4]]?.length).length
   const ready=n>0&&n===radio.length&&web.some(w=>w.desks.includes('Ekot'))
   const panels={all:[],shared:[],local:[],outside:[],both:[],web:[],radio:[]}
   for(const g of matchDay(d,radio,web)){
    const names=new Set(g.articles.flatMap(x=>x.desks))
    const ek=names.has('Ekot'),other=names.size>Number(ek)
    if(desk.value&&!names.has(desk.value)&&!(desk.value==='Ekot'&&g.radio))continue
    panels.all.push(g)
    if(names.size>1)panels.shared.push(g)
    if(other&&(ek||g.radio))panels.local.push(g)
    if(ek&&g.radio)panels.both.push(g)
    if(ready){
     if(!ek&&!g.radio)panels.outside.push(g)
     if(ek&&!g.radio)panels.web.push(g)
     if(!ek&&g.radio)panels.radio.push(g)
    }
   }
   for(const opt of route.options){
    const waiting=!ready&&['radio','web','outside'].includes(opt.value)
    opt.disabled=waiting
    opt.textContent=opt.dataset.label+(waiting?' · inväntar data':' ('+panels[opt.value].length+')')
   }
   if(route.selectedOptions[0].disabled)route.value='all'
   note.textContent='Dagens urval · '+web.length+' webbartiklar från '+new Set(web.flatMap(w=>w.desks)).size+' redaktioner, varav '+web.filter(w=>w.desks.includes('Ekot')).length+' artiklar från Ekot. '+(radio.length?n+' av '+radio.length+' sändningar har rubriker. ':'Sändningsdata saknas. ')+(!ready?'Jämförelser av möjliga luckor väntar på mer underlag. ':'')+'Senaste hämtning '+data.updated+'.'+(data.missing?.length?' Saknade flöden: '+data.missing.join(', '):'')
   out.replaceChildren()
   out.scrollTop=0
   function add(parent,tag,text){
    const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
   }
   const cards=panels[route.value].map(g=>{
    const refs=g.articles.map(w=>({...w,source:w.source==='Ekot'?'Ekot webb':w.source}))
    if(g.radio)refs.push({source:'Ekot radio',time:g.time,title:g.title,link:'https://www.sverigesradio.se/avsnitt/'+g.id})
    return refs.sort((a,b)=>a.time.localeCompare(b.time))
   }).sort((a,b)=>b[0].time.localeCompare(a[0].time))
   if(!cards.length)add(out,'p','Inga träffar i det här urvalet.')
   for(const refs of cards){
    const card=add(out,'details',''),summary=add(card,'summary',refs[0].title)
    add(summary,'span',refs.map(x=>x.time+' '+x.source).join(' → '))
    for(const x of refs){
     const link=add(card,'a',x.time+' · '+x.source+' · '+x.title+' ↗')
     link.href=x.link;link.target='_blank';link.rel='noopener'
    }
   }
  }
  for(const input of [day,desk,route])input.onchange=draw
  window.selectSR=d=>{day.value=d;draw()}
  draw()
  window.refreshComparison?.()
  if(location.hash==='#sr')el('sr').scrollIntoView()
 }catch(err){if(ekotWeb===null){ekotWeb=false;showNews(episodes.filter(r=>r[0]===sel.value))}note.textContent='SR:s webbdata kunde inte hämtas.';console.error(err)}
}
loadSR()
