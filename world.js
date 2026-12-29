const world=document.getElementById('world')
const skip=new Set('efter före under över inte utan detta denna enligt fler flera många första andra säger eller från att som ska till med för och mot ett har när vid han hon nya den det nya upp kan var blir vill finns sina även misstänkt misstänkta person personer uppger uppgifter fortsätter rapporterar blivit döda död två tre man kvinna fick hade hittat allvarligt'.split(' '))
function words(title){
 return new Set((title.toLowerCase().replaceAll('kyjiv','kyiv').replaceAll('kongo-kinshasa','kongokinshasa').match(/[a-zåäöéü0-9]{3,}/g)||[])
 .filter(w=>!skip.has(w)).map(w=>w.length>6?w.slice(0,6):w))
}
function score(a,b){
 if(a.has('spräng')!==b.has('spräng')&&a.has('robote')&&b.has('robote'))return 0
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
const checkedPairs={
 ...{
 "2026-12-27 https://omni.se/skjutning-i-bostad-i-sodra-stockholm-under-natten/a/mM123q": "Två personer skjutna till döds i Tallkrogen",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/lMz29A/skjutning-i-tallkrogen?utm_medium=rss": "Två personer skjutna till döds i Tallkrogen",
 "2026-12-27 https://www.svt.se/nyheter/lokalt/stockholm/skjutning-i-bostad-i-stockholm": "Två personer skjutna till döds i Tallkrogen",
 "2026-12-27 https://www.expressen.se/nyheter/sverige/skottlossning-i-stockholm/": "Två personer skjutna till döds i Tallkrogen",
 "2026-12-27 https://omni.se/polisanstalld-ett-av-offren-i-tallkrogen/a/z0r2m4": "En av de dödade i Tallkrogen var civilanställd hos polisen",
 "2026-12-27 https://www.svd.se/a/7P5vR4/skjutning-i-bostad-i-stockholm?utm_medium=rss": "En av de dödade i Tallkrogen var civilanställd hos polisen",
 "2026-12-27 https://www.svd.se/a/bkzxjk/tva-doda-efter-skjutning-i-tallkrogen-i-sodra-stockholm?utm_medium=rss": "En av de dödade i Tallkrogen var civilanställd hos polisen",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/4EzwRV/skjutning-i-bostad-i-stockholm?utm_medium=rss": "En av de dödade i Tallkrogen var civilanställd hos polisen",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/kM3Vz6/uppgifter-tonarspojkar-misstanks-for-villamorden?utm_medium=rss": "En av de dödade i Tallkrogen var civilanställd hos polisen",
 "2026-12-27 https://www.expressen.se/nyheter/sverige/en-av-de-doda-i-villaskjutningen-var-polisanstalld/": "En av de dödade i Tallkrogen var civilanställd hos polisen",
 "2026-12-27 https://omni.se/finsk-polis-bekraftar-roboten-kom-fran-ryssland/a/j3z2R0": "Finland bekräftar att den nedskjutna roboten var rysk",
 "2026-12-27 https://www.expressen.se/nyheter/expressen-direkt/?post=8d3e5308-a969-486f-b281-05420bb52db4": "Finland bekräftar att den nedskjutna roboten var rysk",
 "2026-12-27 https://omni.se/polisen-utreder-data-fran-ryska-roboten-kan-ge-svar/a/1v7J9G": "Finland undersöker elektroniken i nedskjutna roboten",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/0v4dy0/data-fran-ryska-roboten-kan-ge-svar?utm_medium=rss": "Finland undersöker elektroniken i nedskjutna roboten",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/qORaK0/finland-ryska-roboten-ska-undersokas-i-labb?utm_medium=rss": "Finland undersöker elektroniken i nedskjutna roboten",
 "2026-12-27 https://omni.se/vandning-virusmatningar-i-avloppsvatten-fortsatter/a/4EzkdE": "Folkhälsomyndigheten får fortsätta mäta virus i avloppsvatten",
 "2026-12-27 https://omni.se/presentkort-obrukbara-en-manad-efter-angreppet/a/M51l7E": "Presentkort går fortfarande inte att använda efter it-attack",
 "2026-12-27 https://omni.se/studentlistan-utropar-seger-ett-vackrare-serbien/a/dJmEq1": "Studentlistans kandidat går mot seger i Serbiens presidentval",
 "2026-12-27 https://www.svd.se/a/9BEwB9/serbien-studentlistan-utropar-seger-i-presidentval?utm_medium=rss": "Studentlistans kandidat går mot seger i Serbiens presidentval",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/yz7wzA/serbien-studentlistan-utropar-seger-i-presidentval?utm_medium=rss": "Studentlistans kandidat går mot seger i Serbiens presidentval",
 "2026-12-27 https://www.expressen.se/nyheter/varlden/vallokalerna-oppna-i-serbien/": "Serbien går till presidentval",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/JnE8Ab/ebba-busch-om-krankningarna-stresstest-av-nato?utm_medium=rss": "Busch om kränkningarna i Finland – Ryssland kan vilja testa Nato",
 "2026-12-27 https://www.aftonbladet.se/nyheter/a/Xo61E7/usa-flyttar-militara-resurser-narmare-kuba?utm_medium=rss": "Tecken på att USA förbereder ett militärt ingripande mot Kuba",
 "2026-12-28 https://omni.se/tredje-person-anhallen/a/JnEe5j": "Ytterligare en person anhållen efter dubbelmordet i Tallkrogen",
 "2026-12-28 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81577&utm_medium=rss": "Ytterligare en person anhållen efter dubbelmordet i Tallkrogen",
 "2026-12-28 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81612&utm_medium=rss": "En tidigare anhållen släppt efter dubbelmordet i Tallkrogen",
 "2026-12-28 https://omni.se/trump-vi-har-attackerat-havana/a/yz7woJ": "USA har attackerat hamnområdet i Havanna",
 "2026-12-28 https://www.dn.se/varlden/donald-trump-usa-har-bombat-kuba/": "USA har attackerat hamnområdet i Havanna",
 "2026-12-28 https://www.svd.se/a/ezPrQ9/trump-usa-har-attackerat-kuba?utm_medium=rss": "USA har attackerat hamnområdet i Havanna",
 "2026-12-28 https://omni.se/putin-erkanner-roboten-var-rysk/a/lMzoEL": "Putin medger att roboten som kränkte finskt luftrum var rysk",
 "2026-12-28 https://www.dn.se/varlden/president-stubb-putin-medger-rysk-robot-over-finland/": "Putin medger att roboten som kränkte finskt luftrum var rysk",
 "2026-12-28 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81616&utm_medium=rss": "Putin medger att roboten som kränkte finskt luftrum var rysk",
 "2026-12-28 https://www.svd.se/a/9BEaEd/putin-erkanner-rysk-kryssningsrobot-i-finland?utm_medium=rss": "Putin medger att roboten som kränkte finskt luftrum var rysk",
 "2026-12-28 https://www.aftonbladet.se/nyheter/a/yz7o7r/putin-erkanner-rysk-kryssningsrobot-i-finland?utm_medium=rss": "Putin medger att roboten som kränkte finskt luftrum var rysk",
 "2026-12-28 https://www.aftonbladet.se/nyheter/a/kM3oRA/putin-rysk-robot-i-finland-var-ett-misstag?utm_medium=rss": "Putin medger att roboten som kränkte finskt luftrum var rysk",
 "2026-12-28 https://omni.se/kuba-fornekar-vapeninnehav-inte-heller-i-framtiden/a/vkOogj": "Kuba avvisar USA:s anklagelser",
 "2026-12-28 https://www.svd.se/a/Wmq6Mj/har-ar-2026-ars-nyord?utm_medium=rss": "Årets nyordslista presenterad",
 "2026-12-28 https://omni.se/moggat-tvangsvegetarisk-och-slopaganda-bland-nyorden/a/9BEw4l": "Årets nyordslista presenterad",
 "2026-12-28 https://www.aftonbladet.se/nyheter/a/2v37xq/villnarmasigeu?utm_medium=rss": "Studentlistans kandidat vinner presidentvalet i Serbien"
},
 "2026-12-21 https://www.svt.se/nyheter/inrikes/rekordmanga-barn-och-unga-far-obesitaslakemedel": "Allt yngre barn får läkemedel mot obesitas",
 "2026-12-22 https://www.svt.se/nyheter/lokalt/vasternorrland/i-dag-kommer-hovrattens-dom-om-brattasmorden": "Man frias i hovrätten för dubbelmordet i Brattås",
 "2026-12-25 https://omni.se/skjutningarna-halverade-for-andra-aret-i-rad/a/dJm9rw": "Skjutningarna i Sverige har halverats enligt preliminära siffror",
 "2026-12-25 https://www.dn.se/sverige/skjutningarna-rasar-det-har-gatt-snabbt/": "Skjutningarna i Sverige har halverats enligt preliminära siffror",
 "2026-12-25 https://www.svd.se/a/pMpjKR/skjutningarna-rasar-forvanande?utm_medium=rss": "Skjutningarna i Sverige har halverats enligt preliminära siffror",
 "2026-12-25 https://www.aftonbladet.se/nyheter/a/6PkAWQ/skjutningarna-rasar-forvanande?utm_medium=rss": "Skjutningarna i Sverige har halverats enligt preliminära siffror",
 "2026-12-25 https://www.expressen.se/nyheter/sverige/skjutningarna-minskar-forvanande/": "Skjutningarna i Sverige har halverats enligt preliminära siffror",
 "2026-12-25 https://omni.se/subb-nedskjutna-farkosten-var-rysk-kryssningsrobot/a/53nqQ6": "Finland pekar ut Ryssland efter nedskjutningen av kryssningsroboten",
 "2026-12-25 https://www.svd.se/a/mM1jnE/nedskjutna-farkosten-var-rysk?utm_medium=rss": "Finland pekar ut Ryssland efter nedskjutningen av kryssningsroboten",
 "2026-12-25 https://www.expressen.se/nyheter/varlden/stubb-pekar-ut-ryssland--for-roboten/": "Finland pekar ut Ryssland efter nedskjutningen av kryssningsroboten",
 "2026-12-25 https://www.svd.se/a/GPQA2x/stubb-rysk-robot-krankte-finlands-luftrum?utm_medium=rss": "Finland pekar ut Ryssland efter nedskjutningen av kryssningsroboten",
 "2026-12-25 https://www.aftonbladet.se/nyheter/a/7P5AM3/stubb-rysk-robot-krankte-finlands-luftrum?utm_medium=rss": "Finland pekar ut Ryssland efter nedskjutningen av kryssningsroboten",
 "2026-12-25 https://omni.se/finska-ud-kallar-upp-rysk-ambassador/a/pMpjeV": "Finland kallar upp Rysslands ambassadör",
 "2026-12-25 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81532&utm_medium=rss": "Finland kallar upp Rysslands ambassadör",
 "2026-12-25 https://omni.se/finlandska-forsvaret-har-sprangt-roboten/a/qORBqe": "Finlands militär spränger resterna av roboten",
 "2026-12-25 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81535&utm_medium=rss": "Finlands militär spränger resterna av roboten",
 "2026-12-25 https://www.aftonbladet.se/nyheter/a/1v7pJq/finska-flygvapnet-inte-avsiktligt?utm_medium=rss": "Finlands militär spränger resterna av roboten",
 "2026-12-25 https://www.svt.se/nyheter/utrikes/ex-topp-i-assads-regim-gripen-i-syrien": "Tidigare höga företrädare för Assadregimen gripna i Syrien",
 "2026-12-25 https://www.aftonbladet.se/nyheter/a/KLpAQ6/ex-topp-i-assads-regim-gripen-i-syrien?utm_medium=rss": "Tidigare höga företrädare för Assadregimen gripna i Syrien",
 "2026-12-25 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81537&utm_medium=rss": "Tonårspojke gripen i Norge misstänkt för terrorbrott",
 "2026-12-25 https://www.aftonbladet.se/nyheter/a/vkOj0w/tonaring-misstankt-for-terrorbrott-i-norge?utm_medium=rss": "Tonårspojke gripen i Norge misstänkt för terrorbrott",
 "2026-12-25 https://www.expressen.se/nyheter/expressen-direkt/?post=7298b82b-e6b5-4a21-8636-6067f21c9174": "Tonårspojke gripen i Norge misstänkt för terrorbrott",
 "2026-12-25 https://omni.se/misstankt-rysk-krankning-over-finska-viken/a/mM196g": "Ryskt militärflyg misstänks ha kränkt finskt luftrum",
 "2026-12-25 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81539&utm_medium=rss": "Ryskt militärflyg misstänks ha kränkt finskt luftrum",
 "2026-12-25 https://www.expressen.se/nyheter/varlden/misstankt-rysk-krankning-over-finska-viken/": "Ryskt militärflyg misstänks ha kränkt finskt luftrum",
 "2026-12-25 https://omni.se/smhi-varnar-for-plotslig-ishalka-under-kvallen/a/2v3Aml": "Varning för ishalka i norra Sverige",
 "2026-12-25 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81525&utm_medium=rss": "Varning för ishalka i norra Sverige",
 "2026-12-25 https://www.expressen.se/nyheter/expressen-direkt/?post=7f4d3002-5623-4b3f-a53b-b14936471c01": "Varning för ishalka i norra Sverige",
 "2026-12-26 https://omni.se/hundratals-doda-i-strider-med-boko-haram-i-tchad/a/kM3rek": "Dödlig attack vid Tchadsjön",
 "2026-12-26 https://omni.se/uppgifter-finland-och-ryssland-ska-motas-nasta-vecka/a/dJm1VA": "Finland och Ryssland ska mötas efter luftrumskränkning",
 "2026-12-26 https://www.svt.se/nyheter/utrikes/israel-attack-mot-hizbollah-ledare-i-libanon": "Israelisk attack uppges ha riktats mot Hizbollahledare i Libanon",
 "2026-12-26 https://www.aftonbladet.se/nyheter/a/kM3V3B/israel-attack-mot-hizbollah-ledare-i-libanon?utm_medium=rss": "Israelisk attack uppges ha riktats mot Hizbollahledare i Libanon",
 "2026-12-26 https://www.dn.se/varlden/vapenvilan-ar-over-tusentals-utan-varme/": "Tusentals bostadshus i Kiev utan värme efter attackerna",
 "2026-12-26 https://www.svd.se/a/1v797M/explosioner-i-kiev-efter-vapenvilan?utm_medium=rss": "Ryssland attackerar Kiev efter vapenvilan",
 "2026-12-26 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81542&utm_medium=rss": "Ryssland attackerar Kiev efter vapenvilan",
 "2026-12-26 https://www.aftonbladet.se/nyheter/a/M51r1o/explosioner-i-kiev-efter-vapenvilan?utm_medium=rss": "Ryssland attackerar Kiev efter vapenvilan",
 "2026-12-26 https://www.aftonbladet.se/nyheter/a/vkO77V/nytt-kaos-vid-matutdelning-i-nigeria-20-doda?utm_medium=rss": "Flera döda i trängsel vid matutdelning i Nigeria",
 "2026-12-26 https://www.expressen.se/nyheter/expressen-direkt/?post=4f97503f-0bd4-4271-9705-ed2110ba2f7b": "Flera döda i trängsel vid matutdelning i Nigeria",
 "2026-12-26 https://www.svd.se/a/wA9Gmd/senaste-nytt?pinnedEntry=81547&utm_medium=rss": "Risk för halka på vägarna"
}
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
  const checked=checkedPairs[day+' '+art.link]
  let group=groups.find(g=>g.radio&&g.title===checked) || day==='2026-12-23'&&art.source==='Omni'&&pilot[key]&&groups.find(g=>g.title.startsWith(pilot[key]))
  art.pilot=!!group
  if(!group){
   const tokens=words(art.title)
   group=closest(tokens,groups,art.title)
   if(day==='2026-12-27'&&art.title.startsWith('Studenternas kandidat solklar favorit'))group=undefined
   if(day==='2026-12-28'&&art.title.startsWith('Fem anledningar: Därför attackerar'))group=undefined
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
    for(const x of a)link(x.source+' '+x.time+' · '+x.title+(x.cites?' · nämner Ekot':'')+(x.pilot?' · separat jämförd':''),x.link)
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
