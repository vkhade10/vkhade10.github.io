"use strict";
const el = id => document.getElementById(id);
const canvas = el("label");
const storagePrefix = "cml-lab-inventory.v1:";
const labelPattern = /^[A-Z0-9]{1,6}-[A-Z0-9]{1,6}-[RN]-\d{8}-\d{6}(-\d{2,})?$/;
let route = "", justGenerated = "", editingRoute = "", original = "";
const customKey = "~";
const newItemRoute = "~new";
let previousRoute = "";
function blankItem(id = "") {
  const [processCode = "", machineCode = "", stock] = id.split("-");
  return {key:customKey, item:"", type:"", process:"", process_code:processCode, machine:"", machine_code:machineCode,
    tracking:"Individual item", replenishable:stock==="R"?"Yes":"No", quantity:1, unit:"", location:"", purchase:"", sources:""};
}
const inputs = new Map();
const fields = [
  ["item","Item name"], ["type","Tool type"], ["process","Manufacturing process"], ["process_code","Process abbreviation"],
  ["machine","Machine name"], ["machine_code","Machine short form"], ["tracking","Tracking method",["Individual item","Stock quantity"]],
  ["replenishable","Replenishable",["Yes","No"]], ["quantity","Quantity"], ["unit","Unit"], ["location","Lab location"],
  ["purchase","Purchase URL"], ["sources","Reference URLs (one per line)"]
];
function readSaved(key) {
  try { return JSON.parse(localStorage.getItem(storagePrefix + key)); } catch { return null; }
}
function records() {
  const items = catalog.map(r => ({...r, ...readSaved(r.key)?.values, route:r.key}));
  try {
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(!k?.startsWith(storagePrefix)) continue;
      const path=k.slice(storagePrefix.length), [base,id,...extra]=path.split("/");
      if(extra.length || !id || !labelPattern.test(id)) continue;
      const source=catalog.find(r=>r.key===base), saved=readSaved(path);
      if((source || base===customKey) && saved?.values) items.push({...source,...saved.values,route:path});
    }
  } catch { /* Private browsing can restrict storage. Saves report the error. */ }
  return items;
}
function linkList(value) { return String(value||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean); }
function validLink(value) {
  try { return ["https:","http:"].includes(new URL(value).protocol); } catch {return false;}
}
function buildForm(){
  for(const [key,label,choices] of fields){
    const wrapper=document.createElement("label");wrapper.textContent=label;
    const input=document.createElement(choices?"select":key==="sources"?"textarea":"input");
    input.name=key;
    if(choices) for(const choice of choices){const o=document.createElement("option");o.textContent=choice;input.append(o);}
    if(key==="quantity"){input.type="number";input.min="0";input.step="any";}
    if(key==="purchase") input.type="url";
    if(["process_code","machine_code"].includes(key)){input.pattern="[A-Z0-9]{1,6}";input.title="1–6 uppercase letters or digits";}
    if(["sources","purchase","location"].includes(key))wrapper.className="wide";
    input.required=!["purchase","sources"].includes(key);
    if(!choices && key!=="quantity")input.maxLength=key==="sources"?8000:1000;
    if(["type","process","machine","unit","location"].includes(key)){
      const list=document.createElement("datalist");list.id="choices-"+key;
      input.setAttribute("list",list.id);wrapper.append(list);
    }
    wrapper.append(input);el("fields").append(wrapper);inputs.set(key,input);
  }
}
function openEditor(){
  const latest=readSaved(route);
  selected={...selected,...latest?.values};
  editingRoute=route; original=JSON.stringify(latest);
  for(const [key,input] of inputs){
    input.value=selected[key]??"";input.setCustomValidity("");
    const list=el("choices-"+key);
    if(list){
      list.replaceChildren();
      for(const text of new Set(records().map(r=>r[key]).filter(Boolean))){
        const option=document.createElement("option");option.value=text;list.append(option);
      }
    }
  }
  el("error").textContent="";el("editor").hidden=false;el("edit").hidden=true;el("details").hidden=true;
  el("saved").textContent="";el("generate").disabled=true;
}
function closeEditor(){
  el("generate").disabled=false;editingRoute="";el("editor").hidden=true;el("edit").hidden=false;el("details").hidden=false;
}
function saveRecord(path,values,registered){
  localStorage.setItem(storagePrefix+path,JSON.stringify({values,registered}));
}
let selected, activeUrl = "", activeId = "";
function showItems() {
  const term = el("search").value.trim().toLowerCase();
  const all = records();
  const matches = all.filter(r => [r.item,r.process,r.machine,r.type,r.route,r.location].join(" ").toLowerCase().includes(term));
  el("count").textContent = matches.length + " of " + all.length;
  el("items").replaceChildren();
  for (const r of matches) {
    const button = document.createElement("button");
    button.setAttribute("aria-pressed", String(route === r.route));
    const name = document.createElement("strong"), process = document.createElement("small");
    name.textContent = r.item; process.textContent = r.route.includes("/") ? r.route.split("/")[1] : r.process + " · " + r.machine_code;
    button.append(name, process);
    button.onclick = () => { location.hash = r.route; };
    el("items").append(button);
  }
  if (!matches.length) el("items").textContent = "No matching items.";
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
  const creating=hash===newItemRoute;
  const custom=key===customKey && labelPattern.test(id || "");
  const base=creating || custom ? blankItem(id) : catalog.find(r=>r.key===key) || catalog[0];
  const unknown=Boolean(!creating && hash && (key!==base.key || extra.length || (id!==undefined && !labelPattern.test(id))));
  route=creating ? newItemRoute : (!unknown && id)?key+"/"+id:base.key;
  const saved=readSaved(route);
  selected={...base,...saved?.values};
  closeEditor();el("saved").textContent="";el("edit").disabled=unknown;
  el("notice").hidden = !unknown;
  el("notice").textContent = unknown ? "This sample link is unrecognized. Choose a sample below." : "";
  el("title").textContent = creating ? "New item" : selected.item || "Register this item";
  el("form-title").textContent=creating ? "New item details" : "Edit item details";
  el("submit").textContent=creating ? "Save item and create label" : "Save on this device";
  el("label-panel").hidden=creating;
  el("generate").hidden=custom;
  el("cancel").hidden=custom && !saved;
  const details = {"Process":selected.process,"Machine":selected.machine,"Tool type":selected.type,"Tracking":selected.tracking,
    "Replenishable":selected.replenishable,"Quantity":selected.quantity+" "+selected.unit,"Location":selected.location};
  el("details").replaceChildren();
  for(const [label,value] of Object.entries(details)){
    const group=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=label;dd.textContent=value;group.append(dt,dd);el("details").append(group);
  }
  for(const [caption,values] of [["Purchase",linkList(selected.purchase)],["References",linkList(selected.sources)]]){
    if(!values.length)continue;
    const group=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=caption;
    for(const url of values.filter(validLink)){
      const a=document.createElement("a");a.href=url;a.textContent=url;a.target="_blank";a.rel="noopener noreferrer";
      dd.append(a,document.createElement("br"));
    }
    group.append(dt,dd);el("details").append(group);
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
  if(creating || (id && !unknown && !saved?.registered && justGenerated!==route)) openEditor();
  if(creating) {
    el("record").scrollIntoView({block:"start"});
    inputs.get("item").focus();
  }
  justGenerated="";
}
const issued = new Map();
function nextLabelRoute(item) {
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
  const t = Object.fromEntries(parts.map(p=>[p.type,p.value]));
  const prefix=[item.process_code,item.machine_code,item.replenishable==="Yes"?"R":"N",t.year+t.month+t.day,t.hour+t.minute+t.second].join("-");
  let count=(issued.get(prefix)||0)+1;
  let id=count===1?prefix:prefix+"-"+String(count).padStart(2,"0");
  if(id===activeId){count++;id=prefix+"-"+String(count).padStart(2,"0");}
  const used = new Set(records().map(record=>record.route.split("/")[1]));
  while(used.has(id)){count++;id=prefix+"-"+String(count).padStart(2,"0");}
  issued.set(prefix,count);
  return item.key+"/"+id;
}
el("generate").onclick = () => {
  const newRoute=nextLabelRoute(selected);
  try {saveRecord(newRoute,selected,false);}
  catch {el("feedback").textContent="Could not save this label on this device. Allow browser storage and try again.";return;}
  justGenerated=newRoute;location.hash=newRoute;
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
el("edit").onclick=()=>{openEditor();inputs.get("item").focus();};
el("add").onclick=()=>{
  if(route!==newItemRoute){previousRoute=route;location.hash=newItemRoute;}
  else inputs.get("item").focus();
};
el("cancel").onclick=()=>{
  if(route===newItemRoute){location.hash=previousRoute || catalog[0].key;return;}
  closeEditor();el("edit").focus();
};
el("editor").onsubmit=event=>{
  event.preventDefault();
  if(!editingRoute || editingRoute!==route)return;
  if(original!==JSON.stringify(readSaved(route))){
    el("error").textContent="This record changed in another tab. Cancel and reopen Edit record to load the latest version.";return;
  }
  const values={...selected};
  for(const [key,input] of inputs){values[key]=input.value.trim();}
  if(fields.some(([k])=>!["purchase","sources"].includes(k) && !values[k])){
    el("error").textContent="Complete each required field.";return;
  }
  if([values.purchase,...linkList(values.sources)].filter(Boolean).some(url=>!validLink(url))){
    el("error").textContent="Use a full http:// or https:// address for each link.";return;
  }
  values.quantity=Number(values.quantity);
  if(!Number.isFinite(values.quantity) || values.quantity<0 || (values.tracking==="Individual item" && values.quantity!==1)){
    el("error").textContent="Use a nonnegative stock quantity, or 1 for an individual item.";return;
  }
  const creating=route===newItemRoute;
  const destination=creating ? nextLabelRoute(values) : route;
  try {saveRecord(destination,values,true);} catch {el("error").textContent="Save failed. Check available browser storage and try again.";return;}
  if(creating) {
    el("search").value="";
    location.hash=destination;
    return;
  }
  render();el("saved").textContent="Record saved in this browser.";el("edit").focus();
};
el("export").onclick=()=>{
  const rows=[["Printed ID","Record group",...fields.map(f=>f[1])]];
  for(const item of records()) rows.push([item.route.split("/")[1]??"",item.key,...fields.map(([k])=>item[k]??"")]);
  const url=URL.createObjectURL(inventoryWorkbook(rows)),a=document.createElement("a");
  a.href=url;a.download="CML-inventory.xlsx";document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
};
buildForm();
el("search").oninput=showItems;
window.addEventListener("storage",event=>{
  if(event.key && !event.key.startsWith(storagePrefix))return;
  if(editingRoute)showItems();else render();
});
window.addEventListener("hashchange",render);
render();
if(location.hash.includes("/")) el("record").scrollIntoView({block:"start"});
