const STORAGE_KEY = "my-life-tracker-v1";
const DEFAULT_GROUPS = [
  {title:"Morning routine",time:"05.00 – 09.30",items:["Bangun tidur pukul 05.00","Merapikan tempat tidur","Mandi dan sarapan","Belajar English (30 menit)","Persiapan kerja"]},
  {title:"Working time",time:"10.00 – 17.00",items:["Menjalani pekerjaan","Makan dan istirahat saat jeda kerja"]},
  {title:"Recovery",time:"17.00 – 19.00",items:["Pulang kerja","Mandi dan membersihkan diri","Makan malam dan istirahat"]},
  {title:"Self improvement",time:"19.00 – 21.00",items:["Belajar Mandarin (15 menit)","Latihan editing / desain (30 menit)","Evaluasi kegiatan hari ini","Persiapan tidur pukul 21.00"]}
];
const $ = id => document.getElementById(id);
const localISO = d => {const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)};
const parseISO = s => {const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const todayISO = localISO(new Date());
function loadData(){
  try {
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY))||{};
    return {days:saved.days||{},reflection:saved.reflection||{},routines:Array.isArray(saved.routines)?saved.routines:DEFAULT_GROUPS.map(g=>({...g,items:[...g.items]}))};
  } catch { return {days:{},reflection:{},routines:DEFAULT_GROUPS.map(g=>({...g,items:[...g.items]}))}; }
}
let data=loadData();
let routineGroups=data.routines;
let selectedDate=todayISO;
let calendarMonth=new Date(parseISO(todayISO).getFullYear(),parseISO(todayISO).getMonth(),1);
let deferredInstall=null;
let editingOriginal=null;

function allItems(){return routineGroups.flatMap(g=>g.items)}
function totalItems(){return allItems().length}
function saveData(){data.routines=routineGroups;localStorage.setItem(STORAGE_KEY,JSON.stringify(data))}
function save(){saveData();renderAll()}
function dateLabel(s,opts={weekday:"long",day:"numeric",month:"long",year:"numeric"}){return new Intl.DateTimeFormat("id-ID",opts).format(parseISO(s))}
function dateKey(d){return localISO(d)}
function checkedFor(s){return data.days[s]||[]}
function completedFor(s){const active=new Set(allItems());return checkedFor(s).filter(item=>active.has(item)).length}
function pct(s){return totalItems()?Math.round(completedFor(s)/totalItems()*100):0}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2100)}
function setDate(s){selectedDate=s;calendarMonth=new Date(parseISO(s).getFullYear(),parseISO(s).getMonth(),1);renderAll();activateTab("today")}
function activateTab(name){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${name}`))}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{activateTab(b.dataset.tab);renderAll()}));
$("jumpToday").addEventListener("click",()=>setDate(todayISO));
$("prevDay").addEventListener("click",()=>setDate(dateKey(new Date(parseISO(selectedDate).getTime()-86400000))));
$("nextDay").addEventListener("click",()=>setDate(dateKey(new Date(parseISO(selectedDate).getTime()+86400000))));
$("prevMonth").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar()});
$("nextMonth").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar()});

function toggleItem(item,checked){
  const set=new Set(checkedFor(selectedDate));
  checked?set.add(item):set.delete(item);
  data.days[selectedDate]=[...set];
  save();
}
function injectManagerUI(){
  if($("routineManagerBtn"))return;
  const style=document.createElement("style");
  style.textContent=`
    .routine-tools{display:flex;justify-content:flex-end;margin:0 0 10px}
    .routine-manage-btn,.manager-primary,.manager-secondary,.manager-danger{border:1px solid var(--line);border-radius:10px;padding:9px 12px;font-size:12px;cursor:pointer}
    .routine-manage-btn,.manager-secondary{background:#202b22;color:var(--text)}
    .routine-manage-btn{color:var(--green);border-color:#36523b}
    .routine-dialog{width:min(92vw,480px);max-height:85vh;overflow:auto;border:1px solid var(--line);border-radius:18px;background:#121a14;color:var(--text);padding:18px;box-shadow:0 20px 70px #000b}
    .routine-dialog::backdrop{background:#000a;backdrop-filter:blur(3px)}
    .routine-dialog h3{font:700 18px Manrope;margin:0 0 5px}
    .routine-dialog p{font-size:11px;color:var(--muted);line-height:1.5}
    .manager-field{display:grid;gap:6px;margin:13px 0}
    .manager-field label{font-size:11px;color:var(--muted)}
    .manager-field input,.manager-field select{width:100%;padding:12px;border:1px solid var(--line);border-radius:10px;background:#0d130f;color:var(--text);font:inherit;font-size:13px}
    .manager-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
    .manager-primary{background:#294b31;color:#b7f1c0;border-color:#3e7149}
    .manager-secondary{background:#202b22;color:var(--text)}
    .manager-danger{background:#3a2020;color:#f0aaaa;border-color:#694040}
    .manager-list{display:grid;gap:7px;margin-top:14px}
    .manager-row{display:flex;align-items:center;gap:8px;padding:10px;border:1px solid var(--line);border-radius:11px;background:#172019}
    .manager-row-main{flex:1;min-width:0}
    .manager-row-main strong{display:block;font-size:12px;overflow-wrap:anywhere}
    .manager-row-main small{display:block;color:var(--muted);font-size:10px;margin-top:3px}
    .manager-row button{padding:7px 9px;font-size:11px}
    .manager-section{font-size:10px;letter-spacing:1px;color:var(--green);margin:13px 2px 5px}
  `;
  document.head.append(style);
  const tools=document.createElement("div");tools.className="routine-tools";
  const btn=document.createElement("button");btn.id="routineManagerBtn";btn.className="routine-manage-btn";btn.type="button";btn.textContent="⚙ Kelola rutinitas";
  btn.addEventListener("click",openRoutineManager);tools.append(btn);
  $("routineList").before(tools);
  const dialog=document.createElement("dialog");dialog.id="routineManagerDialog";dialog.className="routine-dialog";
  dialog.innerHTML=`
    <h3>Kelola rutinitas</h3>
    <p>Tambah, ubah, atau hapus aktivitas. Perubahan tersimpan otomatis di perangkat ini.</p>
    <form id="routineForm">
      <div class="manager-field"><label for="routineName">Nama aktivitas</label><input id="routineName" maxlength="90" required placeholder="Contoh: Membaca 15 menit"></div>
      <div class="manager-field"><label for="routineGroup">Kategori</label><select id="routineGroup"></select></div>
      <div class="manager-actions">
        <button class="manager-primary" id="routineSaveBtn" type="submit">Tambah aktivitas</button>
        <button class="manager-secondary" id="routineCancelEdit" type="button" hidden>Batal edit</button>
      </div>
    </form>
    <div class="manager-section">DAFTAR AKTIVITAS</div>
    <div class="manager-list" id="routineManagerList"></div>
    <div class="manager-actions"><button class="manager-secondary" id="routineCloseBtn" type="button">Tutup</button></div>
  `;
  document.body.append(dialog);
  $("routineCloseBtn").addEventListener("click",()=>dialog.close());
  $("routineCancelEdit").addEventListener("click",resetRoutineForm);
  $("routineForm").addEventListener("submit",saveRoutineFromForm);
}
function openRoutineManager(){
  editingOriginal=null;
  fillGroupOptions();
  resetRoutineForm();
  renderManagerList();
  $("routineManagerDialog").showModal();
}
function fillGroupOptions(){
  const select=$("routineGroup");select.innerHTML="";
  routineGroups.forEach((g,i)=>{const opt=document.createElement("option");opt.value=String(i);opt.textContent=g.title;select.append(opt)});
}
function resetRoutineForm(){
  editingOriginal=null;$("routineName").value="";$("routineSaveBtn").textContent="Tambah aktivitas";$("routineCancelEdit").hidden=true;
}
function renderManagerList(){
  const root=$("routineManagerList");root.innerHTML="";
  routineGroups.forEach((group,gi)=>{
    const heading=document.createElement("div");heading.className="manager-section";heading.textContent=`${group.title} · ${group.time}`;root.append(heading);
    group.items.forEach(item=>{
      const row=document.createElement("div");row.className="manager-row";
      const main=document.createElement("div");main.className="manager-row-main";
      const name=document.createElement("strong");name.textContent=item;
      const meta=document.createElement("small");meta.textContent="Aktivitas rutin";
      main.append(name,meta);
      const edit=document.createElement("button");edit.type="button";edit.className="manager-secondary";edit.textContent="Edit";edit.addEventListener("click",()=>beginEditRoutine(item,gi));
      const del=document.createElement("button");del.type="button";del.className="manager-danger";del.textContent="Hapus";del.addEventListener("click",()=>deleteRoutine(item,gi));
      row.append(main,edit,del);root.append(row);
    });
  });
}
function beginEditRoutine(item,groupIndex){
  editingOriginal=item;$("routineName").value=item;$("routineGroup").value=String(groupIndex);
  $("routineSaveBtn").textContent="Simpan perubahan";$("routineCancelEdit").hidden=false;
  $("routineName").focus();
}
function saveRoutineFromForm(event){
  event.preventDefault();
  const name=$("routineName").value.trim();const groupIndex=Number($("routineGroup").value);
  if(!name){showToast("Nama aktivitas belum diisi");return}
  if(!routineGroups[groupIndex])return;
  const duplicate=allItems().some(item=>item.toLocaleLowerCase()===name.toLocaleLowerCase()&&item!==editingOriginal);
  if(duplicate){showToast("Nama aktivitas itu sudah ada");return}
  if(editingOriginal){
    const old=editingOriginal;
    routineGroups.forEach(g=>g.items=g.items.filter(item=>item!==old));
    routineGroups[groupIndex].items.push(name);
    // Pindahkan nama di catatan lama agar status centang tetap terbawa.
    Object.keys(data.days).forEach(day=>{data.days[day]=(data.days[day]||[]).map(item=>item===old?name:item)});
    showToast("Aktivitas berhasil diperbarui");
  } else {
    routineGroups[groupIndex].items.push(name);
    showToast("Aktivitas berhasil ditambahkan");
  }
  saveData();fillGroupOptions();resetRoutineForm();renderManagerList();renderAll();
}
function deleteRoutine(item,groupIndex){
  if(!confirm(`Hapus aktivitas "${item}" dari rutinitas? Catatan centang tanggal sebelumnya tetap disimpan.`))return;
  routineGroups[groupIndex].items=routineGroups[groupIndex].items.filter(x=>x!==item);
  saveData();fillGroupOptions();resetRoutineForm();renderManagerList();renderAll();showToast("Aktivitas dihapus dari jadwal");
}
function renderToday(){
  const count=completedFor(todayISO);
  $("todayLabel").textContent=dateLabel(todayISO,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase();
  $("todayPercent").textContent=pct(todayISO)+"%";$("todayBar").style.width=pct(todayISO)+"%";$("todayCount").textContent=`${count} dari ${totalItems()} aktivitas selesai`;
  $("selectedDateTitle").textContent=selectedDate===todayISO?"Rutinitas hari ini":"Rutinitas pilihan";
  $("selectedDateLong").textContent=dateLabel(selectedDate);
  const done=completedFor(selectedDate);
  $("selectedDayStatus").textContent=done===totalItems()&&totalItems()>0?"Semua rutinitas selesai 🎉":done?`${done} dari ${totalItems()} aktivitas selesai`:"Belum ada aktivitas dicentang";
  const root=$("routineList");root.innerHTML="";
  routineGroups.forEach(g=>{
    const section=document.createElement("div");section.className="routine-group";
    const head=document.createElement("div");head.className="group-head";
    const name=document.createElement("strong");name.textContent=g.title;
    const time=document.createElement("span");time.textContent=g.time;
    head.append(name,time);section.append(head);
    const card=document.createElement("div");card.className="routine-card";
    g.items.forEach(item=>{
      const label=document.createElement("label");label.className="routine-item"+(checkedFor(selectedDate).includes(item)?" done":"");
      const input=document.createElement("input");input.type="checkbox";input.checked=checkedFor(selectedDate).includes(item);
      input.addEventListener("change",()=>toggleItem(item,input.checked));
      const span=document.createElement("span");span.textContent=item;label.append(input,span);card.append(label);
    });
    if(!g.items.length){const empty=document.createElement("div");empty.className="empty";empty.textContent="Belum ada aktivitas di kategori ini.";card.append(empty)}
    section.append(card);root.append(section);
  });
}
function renderCalendar(){
  const y=calendarMonth.getFullYear(),m=calendarMonth.getMonth();
  $("monthTitle").textContent=new Intl.DateTimeFormat("id-ID",{month:"long",year:"numeric"}).format(calendarMonth);
  const grid=$("calendarGrid");grid.innerHTML="";
  const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  for(let i=0;i<first;i++){const blank=document.createElement("div");grid.append(blank)}
  for(let d=1;d<=days;d++){
    const s=dateKey(new Date(y,m,d)),n=completedFor(s);
    const b=document.createElement("button");b.className="day-cell"+(s===selectedDate?" selected":"")+(s===todayISO?" today":"")+(n===totalItems()&&n>0?" full":n>0?" partial":"");
    b.innerHTML=`<span>${d}</span><i class="mini-dot"></i>`;
    b.setAttribute("aria-label",`${dateLabel(s)}: ${n} dari ${totalItems()} aktivitas`);
    b.addEventListener("click",()=>{selectedDate=s;renderAll();activateTab("today")});grid.append(b);
  }
  const n=completedFor(selectedDate);
  $("calendarSummary").innerHTML=`<strong>${dateLabel(selectedDate)}</strong><p>${n} dari ${totalItems()} aktivitas selesai (${pct(selectedDate)}%). Ketuk tanggal untuk membuka checklist hari tersebut.</p>`;
}
function renderHistory(){
  const root=$("historyList");root.innerHTML="";
  const keys=Object.keys(data.days).filter(k=>Array.isArray(data.days[k])&&data.days[k].length).sort((a,b)=>b.localeCompare(a));
  if(!keys.length){root.innerHTML='<div class="panel empty">▤<b>Belum ada riwayat</b>Checklist yang kamu centang akan muncul di sini.</div>';return}
  keys.forEach(k=>{
    const el=document.createElement("button");el.className="panel history-entry";el.style.width="100%";el.style.textAlign="left";el.style.cursor="pointer";el.style.color="inherit";
    const left=document.createElement("div"),strong=document.createElement("strong"),small=document.createElement("small");
    strong.textContent=dateLabel(k);small.textContent=`${completedFor(k)} dari ${totalItems()} aktivitas`;
    left.append(strong,small);const right=document.createElement("span");right.className="history-percent";right.textContent=pct(k)+"%";
    el.append(left,right);el.addEventListener("click",()=>setDate(k));root.append(el);
  });
}
function renderStats(){
  const keys=Object.keys(data.days).filter(k=>Array.isArray(data.days[k])&&completedFor(k)>0);
  const completed=keys.reduce((n,k)=>n+completedFor(k),0);
  const perfect=keys.filter(k=>completedFor(k)===totalItems()&&totalItems()>0).length;
  const average=keys.length?Math.round(keys.reduce((n,k)=>n+pct(k),0)/keys.length):0;
  $("statTasks").textContent=completed;$("statDays").textContent=keys.length;$("statPerfect").textContent=perfect;$("statAverage").textContent=average+"%";
  const monthKey=`${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth()+1).padStart(2,"0")}`;
  $("reflection").value=data.reflection[monthKey]||"";
}
let reflectionTimer;
$("reflection").addEventListener("input",()=>{clearTimeout(reflectionTimer);$("reflectionStatus").textContent="Menyimpan...";reflectionTimer=setTimeout(()=>{const k=`${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth()+1).padStart(2,"0")}`;data.reflection[k]=$("reflection").value;saveData();$("reflectionStatus").textContent="Tersimpan otomatis di perangkat ini"},350)});
function renderAll(){renderToday();renderCalendar();renderHistory();renderStats()}
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({app:"My Life Tracker",version:2,exportedAt:new Date().toISOString(),data},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`my-life-tracker-backup-${todayISO}.json`;a.click();URL.revokeObjectURL(a.href);showToast("Backup berhasil dibuat")});
$("importFile").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());const incoming=parsed.data||parsed;if(!incoming.days||typeof incoming.days!=="object")throw new Error("Format backup tidak sesuai");if(!confirm("Impor backup akan mengganti data tracker saat ini.\nLanjutkan?"))return;data={days:incoming.days,reflection:incoming.reflection||{},routines:Array.isArray(incoming.routines)?incoming.routines:routineGroups};routineGroups=data.routines;saveData();renderAll();showToast("Backup berhasil dipulihkan")}catch(err){alert("File backup tidak valid atau rusak.")}e.target.value=""});
$("clearBtn").addEventListener("click",()=>{if(confirm("Yakin ingin menghapus semua checklist, riwayat, dan catatan? Rutinitas pribadi tetap dipertahankan.")){data={days:{},reflection:{},routines:routineGroups};saveData();renderAll();showToast("Data checklist dan catatan dihapus")}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true});
if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
injectManagerUI();
renderAll();
