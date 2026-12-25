const world=document.getElementById('world')
const skip=new Set('efter före under över inte utan detta denna enligt fler flera många första andra säger eller från att som ska till med för och mot ett har när vid han hon nya den det nya upp kan var blir vill finns sina även misstänkt misstänkta'.split(' '))
function words(title){
 return new Set((title.toLowerCase().replaceAll('kyjiv','kyiv').match(/[a-zåäöéü0-9]{3,}/g)||[])
 .filter(w=>!skip.has(w)).map(w=>w.length>6?w.slice(0,6):w))
}
function score(a,b){
 const shared=[...a].filter(w=>b.has(w))
 if(shared.length<2||!shared.some(w=>w.length>=5))return 0
 return 2*shared.length/(a.size+b.size)
}
// Six pilot pairs reviewed against article publication times on 23 December.
const pilot={Qrx0Kq:'Röda Korsets kontor',Oy3JaA:'Närmare hundra magsjuka',kM3L7k:'Omkring 300 svenskar',PvyzaR:'Polis i Brasilien', '1v7GLM':'USA uppger att tullpausen',oM6zLW:'Många villaägare'}
function matchDay(day,rows,articles){
 const eco=new Map()
 for(const r of rows)for(const t of stories[r[4]]||[]){
  if(!eco.has(t))eco.set(t,{title:t,words:words(t),time:r[1],id:r[4],articles:[]})
 }
 const groups=[...eco.values()]
 for(const art of articles){
  const key=art.link.split('/').pop()
  let group=day==='2026-12-23'&&art.source==='Omni'&&pilot[key]&&groups.find(g=>g.title.startsWith(pilot[key]))
  art.pilot=!!group
  if(!group){
   const tokens=words(art.title)
   let best=.499
   for(const g of groups){
    const value=score(tokens,g.words)
    if(value>best){best=value;group=g}
   }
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
let archive
async function loadWorld(){
 try{
  const res=await fetch('media.json')
  if(!res.ok)throw Error()
  archive=await res.json()
  world.hidden=false
  const daysAvailable=days.filter(d=>Object.values(archive).some(f=>f.items.some(x=>x[0]===d)))
  const latest=[...daysAvailable].reverse().find(d=>episodes.some(r=>r[0]===d&&stories[r[4]]?.length))
  const day=el('worldDay'),source=el('source'),filter=el('kind')
  for(const d of [...days].reverse())day.add(new Option(date(d),d))
  day.value=sel.value||latest||days.at(-1)
  for(const s of Object.keys(archive))source.add(new Option(s,s))
  const draw=()=>{
   const d=day.value, rows=episodes.filter(r=>r[0]===d)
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
   el('note').textContent='Ekot har rubriker för '+complete+' av '+rows.length+' sändningar. '+(!articles.length?'Inga externa rubriker för valt urval.':complete<rows.length?'Ofullständigt underlag. Luckor visas först när alla sändningar har rubriker.':'')
   const ready=complete===rows.length&&articles.length>0
   const groups=matchDay(d,rows,articles)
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
    add(summary,'span',(g.id?'Ekot '+g.time:'')+(a.length?(g.id?' · ':'')+a[0].source+' '+a[0].time:'')+delta+(a.length>1?' · '+new Set(a.map(x=>x.source)).size+' medier':''))
    function link(text,url){
     const l=add(card,'a',text+' ↗');l.href=url;l.target='_blank';l.rel='noopener'
    }
    if(g.id)link('Ekot '+g.time+' · Hela sändningen','https://www.sverigesradio.se/avsnitt/'+g.id)
    for(const x of a)link(x.source+' '+x.time+' · '+x.title+(x.cites?' · nämner Ekot':'')+(x.pilot?' · pilotpar':''),x.link)
   }
  }
  for(const option of filter.options)option.dataset.label=option.textContent
  for(const input of [filter,source,day])input.onchange=draw
  window.syncWorld=()=>{if(sel.value){day.value=sel.value;draw()}}
  draw()
  if(location.hash==='#world')world.scrollIntoView()
 }catch(err){world.hidden=false;el('note').textContent='Omvärldsdata kunde inte läsas. Försök igen senare.';console.error(err)}
}
loadWorld()
