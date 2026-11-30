import { createServer } from "node:http";
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { joinSession, createCanvas } from "@github/copilot-sdk/extension";

const DEFAULT_FILE = "C:\\Users\\bjorn.andersson\\.copilot\\attachments\\53be639e-8648-4a30-8687-1264442380b6-B_family.json";
const STATE_DIR = join(homedir(), ".copilot", "extensions", "family-map");
const STATE_FILE = join(STATE_DIR, "last-file.txt");

function lastFile() {
    try { return readFileSync(STATE_FILE, "utf8").trim() || DEFAULT_FILE; } catch { return DEFAULT_FILE; }
}

function loadFile(path) {
    if (!existsSync(path)) throw new Error("File not found: " + path);
    const data = JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
    if (!data || !Array.isArray(data.people)) throw new Error('Invalid file: missing "people" array');
    try { mkdirSync(STATE_DIR, { recursive: true }); writeFileSync(STATE_FILE, path); } catch {}
    return { path, people: data.people };
}

function html(initialPath) {
    return `<!doctype html><html><head><meta charset="utf-8"><title>Family map</title>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
html,body{margin:0;height:100%;background:var(--background-color-default,#fff);color:var(--text-color-default,#1f2328);font:13px var(--font-sans,Segoe UI,sans-serif)}
body{display:flex;flex-direction:column}
header{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid var(--border-color-default,#d0d7de)}
input,select,button{font:inherit;padding:4px 8px;border:1px solid var(--border-color-default,#d0d7de);border-radius:6px;background:transparent;color:inherit}
select option{color:#000}
button{cursor:pointer}
#path{width:340px;font-family:monospace}
#map{flex:1}
#msg{padding:2px 10px;min-height:16px;font-size:12px}
#msg.err{color:#d1242f}
.gen{width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 3px #0009;color:#fff;font-weight:700;font-size:11px;line-height:18px;text-align:center}
.legend{display:flex;gap:2px;align-items:center}
.legend i{width:12px;height:12px;display:inline-block;border-radius:50%}
</style></head><body>
<header>
<input id="path" value="${initialPath.replace(/"/g, "&quot;")}" title="Path to .json file">
<button id="load">Load</button>
<button id="reload" title="Reload the last chosen file">&#x21bb; Reload</button>
<label>Start from <select id="root"></select></label>
<label>Generations back <input id="gens" type="number" min="0" value="0" style="width:56px"> <span id="maxg"></span></label>
<label><input id="only" type="checkbox"> Only this generation</label>
<button id="view" title="Switch between map and family tree">&#x1F333; Tree view</button>
<label id="unkL" style="display:none"><input id="unk" type="checkbox"> Show unknown parents</label>
<span class="legend" id="legend"></span>
</header>
<div id="msg"></div><div id="map"></div><div id="tree" style="display:none;flex:1;overflow:hidden;min-height:0"></div>
<script>
const map=L.map('map').setView([55.6,13],6);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
const layer=L.layerGroup().addTo(map);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let people=[],byId=new Map(),gen=new Map(),maxGen=0,first=true;
const color=g=>'hsl('+Math.round(210-g*28)%360+',70%,'+(g===0?'35%':'45%')+')';
function msg(t,err){$('msg').textContent=t;$('msg').className=err?'err':''}
async function load(path){
  msg('Loading…');
  try{
    const u='/api/data'+(path?'?path='+encodeURIComponent(path):'');
    const d=await (await fetch(u)).json();
    if(d.error)throw new Error(d.error);
    $('path').value=d.path;people=d.people;byId=new Map(people.map(p=>[p.id,p]));
    const prev=$('root').value;
    $('root').innerHTML=[...people].sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+(p.birthYear?' ('+p.birthYear+')':'')+'</option>').join('');
    if(byId.has(prev))$('root').value=prev;else if(people[0])$('root').value=people[0].id;
    msg(people.length+' people loaded from '+d.path);
    computeGens(first);first=false;
  }catch(e){msg(e.message,true)}
}
function computeGens(resetGens){
  gen=new Map();const r=$('root').value;if(!r)return;
  gen.set(r,0);let q=[r];maxGen=0;
  while(q.length){const n=[];for(const id of q){const p=byId.get(id);if(!p)continue;const g=gen.get(id);
    for(const pid of [p.motherId,p.fatherId]){if(pid&&byId.has(pid)&&!gen.has(pid)){gen.set(pid,g+1);maxGen=Math.max(maxGen,g+1);n.push(pid)}}}q=n}
  $('gens').max=maxGen;$('maxg').textContent='(max '+maxGen+')';
  if(resetGens||+$('gens').value>maxGen)$('gens').value=maxGen;
  $('legend').innerHTML=Array.from({length:maxGen+1},(_,g)=>'<span class="legend"><i style="background:'+color(g)+'"></i>'+g+'</span>').join(' ');
  draw();
}
function draw(){
  if(tree){drawTree();return}
  layer.clearLayers();
  const n=Math.max(0,Math.min(maxGen,+$('gens').value||0)),only=$('only').checked;
  const shown=[...gen].filter(([id,g])=>only?g===n:g<=n);
  const spots=new Map(),bounds=[];
  for(const [id,g] of shown){
    const p=byId.get(id);const locs=(p.locations||[]).filter(l=>l.latitude!=null&&l.longitude!=null);
    if(locs.length>1)L.polyline(locs.map(l=>[l.latitude,l.longitude]),{color:color(g),weight:3,opacity:.8,dashArray:'6 4'}).addTo(layer)
      .bindTooltip(esc(p.name)+' (gen '+g+')');
    locs.forEach(l=>{const k=l.latitude+','+l.longitude;let s=spots.get(k);
      if(!s)spots.set(k,s={lat:l.latitude,lon:l.longitude,items:[]});s.items.push({p,g,place:l.place})});
  }
  for(const s of spots.values()){
    s.items.sort((a,b)=>a.g-b.g);const g=s.items[0].g;
    const icon=L.divIcon({className:'',html:'<div class="gen" style="background:'+color(g)+'">'+g+'</div>',iconSize:[22,22],iconAnchor:[11,11]});
    const body='<b>'+esc(s.items[0].place||'')+'</b><br>'+s.items.map(i=>'['+i.g+'] '+esc(i.p.name)+' ('+(i.p.birthYear??'?')+'–'+(i.p.deathYear??'')+')').join('<br>');
    L.marker([s.lat,s.lon],{icon}).addTo(layer).bindTooltip(body);
    bounds.push([s.lat,s.lon]);
  }
  if(bounds.length)map.fitBounds(bounds,{padding:[40,40],maxZoom:13});
  msg(shown.length+' people, '+spots.size+' places shown');
}
let tree=false,needFit=true,treeSize={W:1,H:1},view={x:0,y:0,k:1};
function applyView(){const g=$('vp');if(g)g.setAttribute('transform','translate('+view.x+','+view.y+') scale('+view.k+')')}
function fitTree(){const el=$('tree'),w=el.clientWidth||600,h=el.clientHeight||400;
  const k=Math.min(1,w/treeSize.W,h/treeSize.H);view={k,x:(w-treeSize.W*k)/2,y:Math.max(0,(h-treeSize.H*k)/2)};applyView()}
(function(){const el=$('tree');let drag=null;
  el.addEventListener('wheel',e=>{e.preventDefault();const r=el.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
    const k=Math.min(4,Math.max(0.1,view.k*(e.deltaY<0?1.15:1/1.15))),f=k/view.k;
    view.x=mx-(mx-view.x)*f;view.y=my-(my-view.y)*f;view.k=k;applyView()},{passive:false});
  el.addEventListener('mousedown',e=>{drag={x:e.clientX-view.x,y:e.clientY-view.y};el.style.cursor='grabbing'});
  window.addEventListener('mousemove',e=>{if(drag){view.x=e.clientX-drag.x;view.y=e.clientY-drag.y;applyView()}});
  window.addEventListener('mouseup',()=>{drag=null;el.style.cursor='grab'});
  el.addEventListener('dblclick',fitTree);el.style.cursor='grab';el.style.userSelect='none'})();
function drawTree(){
  const n=Math.max(0,Math.min(maxGen,+$('gens').value||0)),only=$('only').checked,unk=$('unk').checked;
  const BW=170,BH=42,CW=210,RH=52;let row=0;
  const nodes=[],edges=[];
  function build(id,d){
    const p=id?byId.get(id):null;const node={p,d,kids:[]};
    if(d<n){[[p&&p.motherId,'m'],[p&&p.fatherId,'f']].forEach(([pid,role])=>{
      if(pid&&byId.has(pid)){const c=build(pid,d+1);c.role=role;node.kids.push(c)}
      else if(unk)node.kids.push({p:null,d:d+1,kids:[],role,flag:!!p&&(role==='m'?p.motherStatus:p.fatherStatus)==='unknown'});});}
    return node;
  }
  const root=build($('root').value,0);
  (function lay(x){
    if(x.kids.length){x.kids.forEach(lay);x.y=x.kids.reduce((a,k)=>a+k.y,0)/x.kids.length}else x.y=row++;
    nodes.push(x);x.kids.forEach(k=>edges.push([x,k]));
  })(root);
  const vis=nodes.filter(x=>!only||x.d===n);
  const W=(n+1)*CW+20,H=Math.max(row,1)*RH+20;
  let o='<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="font:12px sans-serif;display:block"><g id="vp">';
  if(!only)for(const [a,b] of edges){const x1=a.d*CW+10,x2=b.d*CW+10,y1=a.y*RH+10+BH/2,y2=b.y*RH+10+BH/2;
    o+='<path d="M'+(x1+BW)+' '+y1+'C'+(x1+BW+20)+' '+y1+' '+(x2-20)+' '+y2+' '+x2+' '+y2+'" fill="none" stroke-width="2" stroke="'+(b.role==='m'?'#e5509a':'#2f7de1')+'"/>'}
  let yy=0;const ys=vis.map(x=>x.y).sort((a,b)=>a-b);
  for(const x of vis){
    const px=x.d*CW+10,py=(only?ys.indexOf(x.y)*RH:x.y*RH)+10,p=x.p;
    const unkP=!p&&x.flag;
    o+='<g><rect x="'+px+'" y="'+py+'" width="'+BW+'" height="'+BH+'" rx="6" fill="'+(unkP?'#000':!p?'#e6e8eb':color(x.d))+'" stroke="'+(p?'#fff':'#c0c6cc')+'"/>';
    o+='<text x="'+(px+8)+'" y="'+(py+17)+'" fill="'+(p||unkP?'#fff':'#6e7781')+'" font-weight="600">'+esc(p?(p.name||'?').slice(0,24):'Unknown')+'</text>';
    if(p)o+='<text x="'+(px+8)+'" y="'+(py+33)+'" fill="#fff">'+(p.birthYear??'?')+'–'+(p.deathYear??'')+'</text>';
    o+='</g>';
  }
  $('tree').innerHTML=o+'</g></svg>';
  treeSize={W,H};
  if(needFit){needFit=false;fitTree()}else applyView();
  msg(vis.filter(x=>x.p).length+' people shown in tree');
}
$('view').onclick=()=>{tree=!tree;needFit=true;$('map').style.display=tree?'none':'';$('tree').style.display=tree?'block':'none';
  $('unkL').style.display=tree?'':'none';$('view').textContent=tree?'🗺 Map view':'🌳 Tree view';draw();if(!tree)setTimeout(()=>{map.invalidateSize();draw()},50)};
$('unk').onchange=draw;
$('load').onclick=()=>load($('path').value.trim());
$('reload').onclick=()=>load();
$('path').onkeydown=e=>{if(e.key==='Enter')$('load').click()};
$('root').onchange=()=>{needFit=true;computeGens(true)};
$('gens').oninput=draw;$('only').onchange=draw;
load($('path').value.trim());
</script></body></html>`;
}

const servers = new Map();
async function start(initialPath) {
    let current = initialPath;
    const server = createServer((req, res) => {
        const u = new URL(req.url, "http://x");
        if (u.pathname === "/api/data") {
            res.setHeader("Content-Type", "application/json");
            try {
                const p = u.searchParams.get("path") || current;
                const r = loadFile(p);
                current = r.path;
                res.end(JSON.stringify(r));
            } catch (e) {
                res.end(JSON.stringify({ error: String(e.message || e) }));
            }
            return;
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html(current));
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

await joinSession({
    canvases: [
        createCanvas({
            id: "family-map",
            displayName: "Family map",
            description: "Read a family .json file (people with locations, motherId/fatherId) and show ancestors on a map by generation, with lines between a person's multiple locations; choose root person, generations back, reload file, and only-this-generation filter.",
            open: async (ctx) => {
                const path = ctx.input?.path || lastFile();
                let e = servers.get(ctx.instanceId);
                if (!e) servers.set(ctx.instanceId, (e = await start(path)));
                return { url: e.url, title: "Family map" };
            },
            onClose: async (ctx) => {
                const e = servers.get(ctx.instanceId);
                if (e) { servers.delete(ctx.instanceId); e.server.close(); }
            },
        }),
    ],
});

