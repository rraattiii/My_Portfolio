'use strict';
const $ = id=>document.getElementById(id);
const preview = document.body.hasAttribute('data-preview');
const numbers = new Intl.NumberFormat('en-US');
const regions = new Intl.DisplayNames(['en'],{type:'region'});
const num = n=>numbers.format(n||0);
const countryName = code => code === 'XX' ? 'Unknown' : regions.of(code) || code;
const labels = {visitors:'Visitors',requests:'Download requests',conversion:'Conversion',patreon:'Patreon clicks'};
const dateText = (date, year=false)=> new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'});
const iso = d=>d.toISOString().slice(0,10);
const query=new URLSearchParams(location.search);
const params = new URLSearchParams({period:'30',interval:'day'});
for (const name of ['project','period','interval','country','source']) if(query.get(name)) params.set(name,query.get(name));
if (preview) params.set('data',query.get('data')==='local'?'local':'sample');
let metric='requests',active,requestNumber=0,expanded=false;
const opened=new Set();
function element(tag, text, cls){
  const el=document.createElement(tag);
  if (text!=null) el.textContent=text;
  if (cls) el.className=cls;
  return el;
}
function svg(tag,attributes,text){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attributes)) el.setAttribute(key,value);
  if(text!=null)el.textContent=text;
  return el;
}
function control(text, action,cls){
  const button=element('button',text,cls);
  button.onclick=action;
  return button;
}
function press(el,val){el.setAttribute('aria-pressed',String(val));}
function set(name,value){
  if(value)params.set(name,value);else params.delete(name);
  if(name==='project'||name==='data')expanded=false;
  opened.clear(); load();
}
function project(id) {return active.catalog.find(item=>item.id===id);}
function conversion(r) {return r.visitors ? 100*r.converters/r.visitors : null;}
function pct(n) {return n==null?'—':n.toFixed(1)+'%';}
function format(r,key) {
  if (key==='conversion') return pct(r && project(active.project)?.available!==false ? conversion(r) : null);
  return num(r?.[key]);
}
function drawTotals(){
  const s=active.summary;
  const details = {visitors:num(s.views)+' page views',requests:num(s.converters)+' unique requesters',
    conversion:project(active.project)?.available===false?'No public download':'Visitors who requested a file',
    patreon:'Links to Patreon'};
  $('totals').replaceChildren(...Object.keys(labels).map(key=>{
    const button=control(null,()=>{metric=key;drawTotals();drawChart();},'stat');
    press(button,metric===key);
    button.append(element('span',labels[key],'name'),element('strong',format(s,key)),element('small',details[key]));
    return button;
  }));
}
function series(){
  const days=new Map();
  for(let d=new Date(active.start);iso(d)<=active.end;d.setUTCDate(d.getUTCDate()+1)) {
    const key=new Date(d);
    if (active.interval==='week') key.setUTCDate(key.getUTCDate()-(key.getUTCDay()+6)%7);
    if (active.interval==='month') key.setUTCDate(1);
    const name=iso(key);
    if (!days.has(name)) days.set(name,{first:iso(d),data:active.trend.find(r=>r.date===name)});
    days.get(name).last=iso(d);
  }
  return [...days.values()];
}
function drawChart(){
  if(!active || $('report').hidden)return;
  const wrap=$('chart'), w=Math.floor(wrap.getBoundingClientRect().width)-32;
  const data=series(), left=metric==='conversion'?44:40, right=16, bottom=168, top=16;
  const plotWidth=w-left-right, step=plotWidth/data.length;
  const val=d=>metric==='conversion' ? (d.data && project(active.project)?.available!==false?conversion(d.data)||0:0) : d.data?.[metric]||0;
  const peak=Math.max(1,...data.map(val));
  const unit=Math.max(1,10**Math.floor(Math.log10(peak/4)));
  const max=metric==='conversion'?100:4*Math.max(1,Math.ceil(peak/(4*unit))*unit);
  const graphic=svg('svg',{viewBox:'0 0 '+w+' 202',role:'group','aria-label':labels[metric]+' by '+active.interval});
  $('chart-title').textContent=labels[metric];
  const note=$('chart-detail');
  const heading=({day:'Daily',week:'Weekly',month:'Monthly'})[active.interval]+' · '+dateText(active.start)+' – '+dateText(active.end);
  note.textContent=heading;
  for(let i=0;i<=4;i++){
    const y=bottom-(bottom-top)*i/4;
    graphic.append(svg('line',{x1:left,x2:w-right,y1:y,y2:y,class:'grid'}),svg('text',{x:left-9,y:y+4,'text-anchor':'end',class:'axis'},num(max*i/4)+(metric==='conversion'?'%':'')));
  }
  const every=Math.max(1,Math.ceil(61/step));
  const bars=[];
  data.forEach((d,i)=>{
    const x=left+step*i, height=(bottom-top)*val(d)/max, bw=Math.min(84,step*.64);
    const label=dateText(d.first)+(d.first===d.last?'':' – '+dateText(d.last));
    const desc=label+' · '+format(d.data,metric)+' '+labels[metric].toLowerCase();
    const g=svg('g',{tabindex:i===0?0:-1,'aria-label':desc,role:'img'});
    g.append(svg('rect',{x:x+(step-bw)/2,y:bottom-height,width:bw,height,rx:Math.min(3,bw/4),class:'bar'}),
      svg('rect',{x,y:top,width:step,height:bottom-top,class:'hit'}));
    const show=()=>note.textContent=desc;
    const hide=()=>note.textContent=heading;
    g.addEventListener('mouseenter',show);
    g.addEventListener('mouseleave',hide);
    g.addEventListener('focus',show);g.addEventListener('blur',hide);
    g.addEventListener('click',show);
    g.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const next=bars[i+(e.key==='ArrowLeft'?-1:1)];
      if(next){g.setAttribute('tabindex',-1);next.setAttribute('tabindex',0);next.focus();}
    });
    bars.push(g);
    graphic.append(g);
    if(i%every===0 && (x+step/2<w-20 || i===0)){
      graphic.append(svg('text',{x:x+step/2,y:191,'text-anchor':'middle',class:'axis'},active.interval==='month'?dateText(d.first).split(' ')[0]:dateText(d.first)));
    }
  });
  if (!data.some(val)) graphic.append(svg('text',{x:w/2,y:89,'text-anchor':'middle',fill:'#d5ddd9'},metric==='conversion'?'No conversions in this period':'No '+labels[metric].toLowerCase()+' in this period'));
  wrap.replaceChildren(graphic);
}
function table(headers){
  const t=element('table'),head=t.createTHead().insertRow();
  for(const name of headers)head.append(element('th',name));
  t.createTBody();
  return t;
}
function row(parent,...cells){
  const tr=parent.insertRow();
  for (const cell of cells) {
    const td=tr.insertCell();
    if(cell instanceof Node)td.append(cell);
    else td.textContent=cell;
    if(cell==='—')td.className='is-muted';
  }
  return tr;
}
function drawFigures(){
  const bucket={day:'Day',week:'Week',month:'Month'}[active.interval];
  const t=table([bucket,'Visitors','Requests','Conversion','Patreon clicks']);
  for(const {first,last,data} of series().reverse()){
    const d=first===last?dateText(first):dateText(first)+' – '+dateText(last);
    const tr=row(t.tBodies[0],d,num(data?.visitors),num(data?.requests),format(data,'conversion'),num(data?.patreon));
    tr.cells[0].append(element('small',num(data?.patreon)+' Patreon clicks','mobile-support'));
  }
  $('figures').replaceChildren(t);
  $('data-table').querySelector('summary').textContent='View '+({day:'daily',week:'weekly',month:'monthly'})[active.interval]+' figures';
}
function drawProjects(){
  const list=active.catalog.filter(p=>!active.project||active.project===p.id).map(p=>({
    ...p, ...(active.projects.find(r=>r.project===p.id)||{visitors:0,requests:0,patreon:0,converters:0})
  })).sort((a,b)=>b.visitors-a.visitors||b.requests-a.requests);
  const body=$('projects'); body.replaceChildren();
  const max=Math.max(1,...list.map(r=>r.visitors));
  for (const p of expanded?list:list.slice(0,5)){
    const n=element('span');
    const b=svg('svg',{class:'barline',viewBox:'0 0 68 5','aria-hidden':'true'});
    b.append(svg('rect',{width:68,height:5,rx:2,fill:'#373c3a'}),svg('rect',{width:68*p.visitors/max,height:5,rx:2,fill:'#77b79e'}));
    n.append(b,num(p.visitors));
    const title=control(p.name,()=>set('project',active.project?'':p.id));
    title.title=active.project?'Clear project filter':'Filter by '+p.name;
    const entry=row(body,title,n,p.available?num(p.requests):'—',p.available?pct(conversion(p)):'—',num(p.patreon));
    entry.cells[0].append(element('small',num(p.patreon)+' Patreon clicks','mobile-support'));
  }
  $('more').hidden=list.length<=5;
  $('more').textContent=expanded?'Show top 5':'Show all '+list.length+' projects';
  $('more').setAttribute('aria-expanded',expanded);
}
function breakdown(id,key,formatName) {
  const wrap=$(id), items=active[id];
  wrap.replaceChildren();
  if(!items.length) {wrap.append(element('p','No activity for these filters.','empty'));return;}
  const t=table([key==='country'?'Country':'Source','Visitors','Requests','Conversion']);
  for (const r of items.slice(0,opened.has(id)?items.length:6)){
    const title=control(formatName(r[key]),()=>set(key,active[key]?'':r[key]));
    title.title=active[key]?'Clear filter':'Filter by '+title.textContent;
    row(t.tBodies[0],title,num(r.visitors),num(r.requests),format(r,'conversion'));
  }
  const frame=element('div',null,'table-wrap');frame.append(t);wrap.append(frame);
  if(items.length>6) wrap.append(control(opened.has(id)?'Show top 6':'Show all '+items.length+' '+id,()=>{
    if(opened.has(id))opened.delete(id);else opened.add(id);
    breakdown(id,key,formatName);
  },'more'));
}
function drawVersions() {
  const frame=$('versions');
  if(!active.versions.length){frame.replaceChildren(element('p','No download requests in this selection.','empty'));return;}
  const t=table(['Project','Version','Requests','Unique requesters']);
  for(const r of active.versions)row(t.tBodies[0],project(r.project)?.name||r.project,'v'+r.version,num(r.requests),num(r.visitors));
  frame.replaceChildren(t);
}
function render(){
  const r=active;
  $('report').hidden=false;
  $('preview').hidden=!preview;
  $('privacy').textContent=preview?'Local preview':'Private dashboard';
  $('mode-note').textContent=r.sample?'Illustrative numbers only. No live traffic.':'Only activity on this computer’s test site. Country is unavailable locally.';
  press($('sample'),r.sample); press($('activity'),!r.sample);
  $('domain').replaceChildren();
  if (preview && !r.sample){
    const visit=element('a','Open test site ↗'); visit.href='http://127.0.0.1:6012/';visit.target='_blank';visit.rel='noopener noreferrer'; $('domain').append(visit);
  } else $('domain').textContent='kotchuashvili.com';
  $('dates').textContent=dateText(r.start)+' – '+dateText(r.end,true);
  $('project').replaceChildren(new Option('All projects',''),...r.catalog.map(p=>new Option(p.name,p.id)));
  $('project').value=r.project;$('period').value=r.period;
  for(const b of $('interval').children)press(b,b.dataset.interval===r.interval);
  const chips=$('filters');chips.replaceChildren();
  for (const [key,value] of [['project',project(r.project)?.name],['source',r.source],['country',r.country&&countryName(r.country)]]){
    if(value)chips.append(control(value+'  ×',()=>set(key,'')));
  }
  chips.hidden=!chips.childElementCount;
  $('status').textContent=r.summary.visitors?'':r.local&&!r.sample?'No local visits yet. Open the test site, allow statistics in the footer, then refresh here.':'No visits match these filters.';
  drawTotals();drawChart();drawFigures();drawProjects();
  breakdown('sources','source',s=>s);breakdown('countries','country',countryName);drawVersions();
  $('updated').textContent='Updated '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tbilisi'});
}
async function load(){
  const seq=++requestNumber;
  $('status').textContent='Loading…';
  $('report').hidden=true;
  try{
    const res=await fetch('report?'+params,{cache:'no-store'});
    if(!res.ok)throw Error();
    const response=await res.json();
    if(requestNumber!==seq)return;
    active=response;render();
    history.replaceState(null,'','?'+params);
  }catch{
    if(requestNumber!==seq)return;
    $('report').hidden=true;
    const reset=element('a','Reset filters');reset.href='./';
    $('status').replaceChildren('Couldn’t load this report. Check access or try again. ',reset);
  }
}
$('refresh').onclick=load;
$('more').onclick=()=>{expanded=!expanded;drawProjects();};
$('project').onchange=e=>set('project',e.target.value);
$('period').onchange=e=>set('period',e.target.value);
$('sample').onclick=()=>set('data','sample');
$('activity').onclick=()=>set('data','local');
for(const b of $('interval').children)b.onclick=()=>set('interval',b.dataset.interval);
new ResizeObserver(drawChart).observe($('chart'));
load();
