"use strict";
const el = id => document.getElementById(id);
const canvas = el("label");
let selected, activeUrl = "", activeId = "";
function showItems() {
  const term = el("search").value.trim().toLowerCase();
  const records = catalog.filter(r => [r.item,r.process,r.machine,r.type].join(" ").toLowerCase().includes(term));
  el("count").textContent = records.length + " of " + catalog.length;
  el("items").replaceChildren();
  for (const r of records) {
    const button = document.createElement("button");
    button.setAttribute("aria-pressed", String(selected?.key === r.key));
    const name = document.createElement("strong"), process = document.createElement("small");
    name.textContent = r.item; process.textContent = r.process + " · " + r.machine_code;
    button.append(name, process);
    button.onclick = () => { location.hash = r.key; };
    el("items").append(button);
  }
  if (!records.length) el("items").textContent = "No matching items.";
}
function drawLabel(url, id) {
  const matrix = qrMatrix(url);
  const dots = Math.floor(96 / (matrix.length + 8));
  if (dots < 2) throw Error("This URL needs a shorter address to fit the D30.");
  const ctx = canvas.getContext("2d"), margin = Math.floor((96 - matrix.length*dots)/2);
  ctx.fillStyle="white";ctx.fillRect(0,0,320,96);ctx.fillStyle="black";
  matrix.forEach((row,y) => row.forEach((on,x) => {if(on) ctx.fillRect(margin+x*dots,margin+y*dots,dots,dots);}));
  const parts = id.split("-"), lines = [parts.slice(0,3).join("-"),parts.slice(3).join("-")];
  lines.forEach((line,i) => {
    let size=i ? 18 : 24;
    do {ctx.font="bold "+size+"px monospace";size--;} while(ctx.measureText(line).width>215 && size>8);
    ctx.fillText(line,100,42+i*28);
  });
}
function render() {
  if (location.hash === "#project" && selected) return;
  const hash = location.hash === "#project" ? "" : location.hash.slice(1);
  const [key,id,...extra] = hash.split("/");
  selected = catalog.find(r => r.key === key) || catalog[0];
  const unknown = hash && (key!==selected.key || extra.length || (id!==undefined && !/^[A-Z0-9]{1,6}-[A-Z0-9]{1,6}-[RN]-\d{8}-\d{6}(-\d{2,})?$/.test(id)));
  el("notice").hidden = !unknown;
  el("notice").textContent = unknown ? "This sample link is unrecognized. Choose a sample below." : "";
  el("title").textContent = selected.item;
  const details = {"Process":selected.process,"Machine":selected.machine,"Tool type":selected.type,"Tracking":selected.tracking,
    "Replenishable":selected.replenishable,"Quantity":selected.quantity+" "+selected.unit,"Location":selected.location};
  el("details").replaceChildren();
  for(const [label,value] of Object.entries(details)){
    const group=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=label;dd.textContent=value;group.append(dt,dd);el("details").append(group);
  }
  activeId="";activeUrl="";el("feedback").textContent="";
  if(id && !unknown){
    activeUrl=location.href;activeId=id;
    try{drawLabel(activeUrl,id);}catch(error){el("feedback").textContent=error.message;activeId="";}
  }
  const ready=Boolean(activeId);
  el("labelId").textContent=ready?activeId:"";
  canvas.hidden=!ready;el("empty").hidden=ready;el("download").hidden=!ready;el("copy").hidden=!ready;
  if(ready){el("download").href=canvas.toDataURL("image/png");el("download").download=activeId+".png";}
  showItems();
}
const issued = new Map();
el("generate").onclick = () => {
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
  const t = Object.fromEntries(parts.map(p=>[p.type,p.value]));
  const prefix=[selected.process_code,selected.machine_code,selected.replenishable==="Yes"?"R":"N",t.year+t.month+t.day,t.hour+t.minute+t.second].join("-");
  let count=(issued.get(prefix)||0)+1;
  let id=count===1?prefix:prefix+"-"+String(count).padStart(2,"0");
  if(id===activeId){count++;id=prefix+"-"+String(count).padStart(2,"0");}
  issued.set(prefix,count);
  location.hash=selected.key+"/"+id;
};
el("copy").onclick = async () => {
  try{await navigator.clipboard.writeText(activeUrl);el("feedback").textContent="Item link copied.";}
  catch{el("feedback").textContent="Copy the item link from your browser’s address bar.";}
};
el("jump-notes").onclick = event => {
  event.preventDefault();
  el("project").scrollIntoView();
  el("project").tabIndex = -1;
  el("project").focus({preventScroll:true});
};
el("search").oninput=showItems;
window.addEventListener("hashchange",render);
render();
if(location.hash.includes("/")) el("record").scrollIntoView({block:"start"});
