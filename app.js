const STORAGE_KEY = "my-life-tracker-v1";
const routineGroups = [
  {title:"Morning routine",time:"05.00 – 09.30",items:["Bangun tidur pukul 05.00","Merapikan tempat tidur","Mandi dan sarapan","Belajar English (30 menit)","Persiapan kerja"]},
  {title:"Working time",time:"10.00 – 17.00",items:["Menjalani pekerjaan","Makan dan istirahat saat jeda kerja"]},
  {title:"Recovery",time:"17.00 – 19.00",items:["Pulang kerja","Mandi dan membersihkan diri","Makan malam dan istirahat"]},
  {title:"Self improvement",time:"19.00 – 21.00",items:["Belajar Mandarin (15 menit)","Latihan editing / desain (30 menit)","Evaluasi kegiatan hari ini","Persiapan tidur pukul 21.00"]}
];
const allItems = routineGroups.flatMap(g=>g.items);
const totalItems = allItems.length;
const $ = id => document.getElementById(id);
const localISO = d => {const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)};
const parseISO = s => {const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const todayISO = localISO(new Date());
let data = loadData();
let selectedDate = todayISO;
let calendarMonth = new Date(parseISO(todayISO).getFullYear(),parseISO(todayISO).getMonth(),1);
let deferredInstall = null;

function loadData(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{days:{},reflection:{}}}catch{return {days:{},reflection:{}}}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));renderAll()}
function dateLabel(s,opts={weekday:"long",day:"numeric",month:"long",year:"numeric"}){return new Intl.DateTimeFormat("id-ID",opts).format(parseISO(s))}
function dateKey(d){return localISO(d)}
function checkedFor(s){return data.days[s]||[]}
function pct(s){return Math.round(checkedFor(s).length/totalItems*100)}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2100)}
function setDate(s){selectedDate=s;calendarMonth=new Date(parseISO(s).getFullYear(),parseISO(s).getMonth(),1);renderAll();activateTab("today")}
function activateTab(name){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${name}`))}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{activateTab(b.dataset.tab);renderAll()}));
$("jumpToday").addEventListener("click",()=>setDate(todayISO));
$("prevDay").addEventListener("click",()=>setDate(dateKey(new Date(parseISO(selectedDate).getTime()-86400000))));
$("nextDay").addEventListener("click",()=>setDate(dateKey(new Date(parseISO(selectedDate).getTime()+86400000))));
$("prevMonth").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar()});
$("nextMonth").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar()});

function toggleItem(item,checked){const set=new Set(checkedFor(selectedDate));checked?set.add(item):set.delete(item);data.days[selectedDate]=[...set];save()}
function renderToday(){
  const count=checkedFor(todayISO).length;
  $("todayLabel").textContent=dateLabel(todayISO,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase();
  $("todayPercent").textContent=pct(todayISO)+"%";$("todayBar").style.width=pct(todayISO)+"%";$("todayCount").textContent=`${count} dari ${totalItems} aktivitas selesai`;
  $("selectedDateTitle").textContent=selectedDate===todayISO?"Rutinitas hari ini":"Rutinitas pilihan";
  $("selectedDateLong").textContent=dateLabel(selectedDate);
  const done=checkedFor(selectedDate).length;
  $("selectedDayStatus").textContent=done===totalItems?"Semua rutinitas selesai 🎉":done?`${done} dari ${totalItems} aktivitas selesai`:"Belum ada aktivitas dicentang";
  const root=$("routineList");root.innerHTML="";
  routineGroups.forEach((g,gi)=>{
    const section=document.createElement("div");section.className="routine-group";
    const head=document.createElement("div");head.className="group-head";
    const name=document.createElement("strong");name.textContent=g.title;
    const time=document.createElement("span");time.textContent=g.time;
    head.append(name,time);section.append(head);
    const card=document.createElement("div");card.className="routine-card";
    g.items.forEach((item,ii)=>{
      const label=document.createElement("label");label.className="routine-item"+(checkedFor(selectedDate).includes(item)?" done":"");
      const input=document.createElement("input");input.type="checkbox";input.checked=checkedFor(selectedDate).includes(item);
      input.addEventListener("change",()=>toggleItem(item,input.checked));
      const span=document.createElement("span");span.textContent=item;label.append(input,span);card.append(label);
    });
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
    const s=dateKey(new Date(y,m,d)),n=checkedFor(s).length;
    const b=document.createElement("button");b.className="day-cell"+(s===selectedDate?" selected":"")+(s===todayISO?" today":"")+(n===totalItems?" full":n>0?" partial":"");
    b.innerHTML=`<span>${d}</span><i class="mini-dot"></i>`;
    b.setAttribute("aria-label",`${dateLabel(s)}: ${n} dari ${totalItems} aktivitas`);
    b.addEventListener("click",()=>{selectedDate=s;renderAll();activateTab("today")});grid.append(b);
  }
  const n=checkedFor(selectedDate).length;
  $("calendarSummary").innerHTML=`<strong>${dateLabel(selectedDate)}</strong><p>${n} dari ${totalItems} aktivitas selesai (${pct(selectedDate)}%). Ketuk tanggal untuk membuka checklist hari tersebut.</p>`;
}
function renderHistory(){
  const root=$("historyList");root.innerHTML="";
  const keys=Object.keys(data.days).filter(k=>Array.isArray(data.days[k])&&data.days[k].length).sort((a,b)=>b.localeCompare(a));
  if(!keys.length){root.innerHTML='<div class="panel empty">▤<b>Belum ada riwayat</b>Checklist yang kamu centang akan muncul di sini.</div>';return}
  keys.forEach(k=>{
    const el=document.createElement("button");el.className="panel history-entry";el.style.width="100%";el.style.textAlign="left";el.style.cursor="pointer";el.style.color="inherit";
    const left=document.createElement("div"),strong=document.createElement("strong"),small=document.createElement("small");
    strong.textContent=dateLabel(k);small.textContent=`${checkedFor(k).length} dari ${totalItems} aktivitas`;
    left.append(strong,small);const right=document.createElement("span");right.className="history-percent";right.textContent=pct(k)+"%";
    el.append(left,right);el.addEventListener("click",()=>setDate(k));root.append(el);
  });
}
function renderStats(){
  const keys=Object.keys(data.days).filter(k=>Array.isArray(data.days[k])&&data.days[k].length);
  const tasks=keys.reduce((n,k)=>n,0);
  const completed=keys.reduce((n,k)=>n+checkedFor(k).length,0);
  const perfect=keys.filter(k=>checkedFor(k).length===totalItems).length;
  const average=keys.length?Math.round(keys.reduce((n,k)=>n+pct(k),0)/keys.length):0;
  $("statTasks").textContent=completed;$("statDays").textContent=keys.length;$("statPerfect").textContent=perfect;$("statAverage").textContent=average+"%";
  const monthKey=`${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth()+1).padStart(2,"0")}`;
  $("reflection").value=data.reflection[monthKey]||"";
}
let reflectionTimer;
$("reflection").addEventListener("input",()=>{clearTimeout(reflectionTimer);$("reflectionStatus").textContent="Menyimpan...";reflectionTimer=setTimeout(()=>{const k=`${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth()+1).padStart(2,"0")}`;data.reflection[k]=$("reflection").value;localStorage.setItem(STORAGE_KEY,JSON.stringify(data));$("reflectionStatus").textContent="Tersimpan otomatis di perangkat ini"},350)});
function renderAll(){renderToday();renderCalendar();renderHistory();renderStats()}
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({app:"My Life Tracker",version:1,exportedAt:new Date().toISOString(),data},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`my-life-tracker-backup-${todayISO}.json`;a.click();URL.revokeObjectURL(a.href);showToast("Backup berhasil dibuat")});
$("importFile").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());const incoming=parsed.data||parsed;if(!incoming.days||typeof incoming.days!=="object")throw new Error("Format backup tidak sesuai");if(!confirm("Impor backup akan mengganti data tracker saat ini. Lanjutkan?"))return;data={days:incoming.days,reflection:incoming.reflection||{}};localStorage.setItem(STORAGE_KEY,JSON.stringify(data));renderAll();showToast("Backup berhasil dipulihkan")}catch(err){alert("File backup tidak valid atau rusak.")}e.target.value=""});
$("clearBtn").addEventListener("click",()=>{if(confirm("Yakin ingin menghapus semua checklist, riwayat, dan catatan? Tindakan ini tidak bisa dibatalkan.")){data={days:{},reflection:{}};localStorage.setItem(STORAGE_KEY,JSON.stringify(data));renderAll();showToast("Semua data dihapus")}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true});
if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
renderAll();
