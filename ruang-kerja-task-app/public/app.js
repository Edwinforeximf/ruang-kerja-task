(function(){
'use strict';

/* ---------- Konstanta ---------- */
const PRIOS=[{k:'high',l:'Tinggi'},{k:'med',l:'Sedang'},{k:'low',l:'Rendah'}];
const PRIO_RANK={high:0,med:1,low:2};
const EMOJIS=['📁','📣','📊','🏢','💼','🚀','🎯','🛠️','📝','💡','📅','🤝','💰','🧪','🎨','📦'];
const TASK_ICONS=['🔴','🟠','🟡','🟢','🔵','🟣','⚪','⚫','🎬','🎥','📸','🎙️','✍️','📝','🎨','🖼️','📣','📊','💡','🔥','⭐','✅','⏳','🚀','📌','📍','🧩','🎯','💬','📈','🗂️','🧠'];
const COLORS=[{k:'gray',l:'Abu-abu'},{k:'brown',l:'Cokelat'},{k:'orange',l:'Oranye'},{k:'yellow',l:'Kuning'},{k:'green',l:'Hijau'},{k:'blue',l:'Biru'},{k:'purple',l:'Ungu'},{k:'pink',l:'Merah muda'},{k:'red',l:'Merah'}];
const KINDS=[{k:'active',l:'Tahap kerja',d:'Tim kolom menerima task, timer jalan, lalu tandai selesai'},{k:'done',l:'Selesai',d:'Task dihitung selesai, tanpa terima & timer'}];
const DEFAULT_COLS=[
  {id:'script',label:'Script',color:'gray',kind:'active',order:1},
  {id:'footage',label:'Footage / Shooting / VO',color:'blue',kind:'active',order:2},
  {id:'production',label:'Production',color:'yellow',kind:'active',order:3},
  {id:'review',label:'In review',color:'purple',kind:'review',order:4},
  {id:'done',label:'Done',color:'green',kind:'done',order:5},
  {id:'publish',label:'Publish',color:'pink',kind:'done',order:6}];
const LEGACY_ST={todo:'script',progress:'production',review:'review',done:'done'};
const GROUPS={team:{l:'Tim',short:'Tim',field:'team',none:'Tanpa tim'},creative:{l:'Creative type',short:'Creative',field:'creativeType',none:'Tanpa creative type'},content:{l:'Content type',short:'Konten',field:'contentType',none:'Tanpa content type'}};
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const DOW=['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
const BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const LS_DATA='ruang-kerja-task-v2',LS_VIEW='ruang-kerja-view';

/* ---------- Ikon ---------- */
const sv=(p,s=16,w=1.8)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const USERS_P='<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.8-3.2 3.2-4.8 6-4.8s5.2 1.6 6 4.8"/><path d="M16 4.8a3.2 3.2 0 0 1 0 6.4M18 15.6c1.6.6 2.6 2 3 4.4"/>';
const I={
  home:sv('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
  sun:sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  list:sv('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'),
  plus:sv('<path d="M12 5v14M5 12h14"/>'),
  search:sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',15),
  x:sv('<path d="M6 6l12 12M18 6L6 18"/>',18),
  xs:sv('<path d="M6 6l12 12M18 6L6 18"/>',14),
  trash:sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  cal:sv('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',13),
  cal16:sv('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',15),
  check:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',12,3),
  checkS:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',14,2.4),
  sub:sv('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',13),
  left:sv('<path d="M15 6l-6 6 6 6"/>'),
  right:sv('<path d="M9 6l6 6-6 6"/>'),
  up:sv('<path d="M6 15l6-6 6 6"/>',15),
  down:sv('<path d="M6 9l6 6 6-6"/>',15),
  more:sv('<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',18,2),
  board:sv('<rect x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="16.5" y="4" width="4" height="7" rx="1.5"/>',15),
  table:sv('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9 9.5v10"/>',15),
  user:sv('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/>',15),
  users:sv(USERS_P,15),
  tag:sv('<path d="M3.5 12.5V4.5h8l8.5 8.5-8 8z"/><circle cx="8" cy="9" r="1.2"/>',15),
  flag:sv('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',15),
  folder:sv('<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',15),
  status:sv('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',15),
  eye:sv('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',15),
  arrowUp:sv('<path d="M12 19V5M6 11l6-6 6 6"/>',12,2.2),
  arrowDn:sv('<path d="M12 5v14M6 13l6 6 6-6"/>',12,2.2),
  image:sv('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8.5 8.5"/>',15),
  layers:sv('<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',15),
  clock:sv('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 3h5"/>',12,2.2),
  hourglass:sv('<path d="M7 3h10M7 21h10"/><path d="M8 3v2.5a4 4 0 0 0 1.6 3.2L12 10.5l2.4-1.8A4 4 0 0 0 16 5.5V3M8 21v-2.5a4 4 0 0 1 1.6-3.2l2.4-1.8 2.4 1.8a4 4 0 0 1 1.6 3.2V21"/>',12,2),
  bell:sv('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',16),
  link:sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',13,2),
  link15:sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',15),
  ext:sv('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',14),
  comment:sv('<path d="M4 5h16v11H9l-5 4z"/>',13),
  edit:sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',15),
  play:sv('<path d="M8 5l11 7-11 7z" fill="currentColor"/>',12,1.5)
};

/* ---------- Util ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayISO=()=>iso(new Date());
const parseISO=s=>{const a=String(s).split('-').map(Number);return new Date(a[0],a[1]-1,a[2]);};
const addDays=(s,n)=>{const d=parseISO(s);d.setDate(d.getDate()+n);return iso(d);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const uid=p=>p+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const prLabel=k=>(PRIOS.find(s=>s.k===k)||PRIOS[1]).l;
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function initials(n){const p=String(n).trim().split(/\s+/);return ((p[0]||'')[0]||'').toUpperCase()+((p[1]||'')[0]||'').toUpperCase();}
function fmtShort(s){if(!s) return '';const d=parseISO(s);return d.getDate()+' '+BLN[d.getMonth()]+(d.getFullYear()===new Date().getFullYear()?'':' '+d.getFullYear());}
function dueLabel(s){
  if(!s) return '';const t=todayISO();
  if(s===t) return 'Hari ini';if(s===addDays(t,1)) return 'Besok';if(s===addDays(t,-1)) return 'Kemarin';
  return fmtShort(s);
}
function fmtDate(ms){if(!ms) return '-';const d=new Date(ms);return d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear();}
function fmtWhen(ms){const d=new Date(ms);return d.getDate()+' '+BLN[d.getMonth()]+' '+pad(d.getHours())+':'+pad(d.getMinutes());}
function rel(ms){
  if(!ms) return '-';const s=(Date.now()-ms)/1000;
  if(s<60) return 'baru saja';if(s<3600) return Math.floor(s/60)+' menit lalu';if(s<86400) return Math.floor(s/3600)+' jam lalu';if(s<172800) return 'kemarin';
  return fmtDate(ms);
}
function fmtDur(ms){ms=Math.max(0,ms||0);const m=Math.floor(ms/60000);if(m<1) return '<1m';if(m<60) return m+'m';const h=Math.floor(m/60);if(h<24) return h+'j'+(m%60?' '+(m%60)+'m':'');const d=Math.floor(h/24);return d+'h'+(h%24?' '+(h%24)+'j':'');}
function fmtClock(ms){ms=Math.max(0,ms||0);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h+':'+pad(m)+':'+pad(x);}
function safeUrl(u){u=String(u||'').trim();if(!u) return '';if(/^https?:\/\/[^\s]+$/i.test(u)) return u;if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u)) return 'https://'+u;return '';}
function shortUrl(u){return u.replace(/^https?:\/\/(www\.)?/i,'').slice(0,42)+(u.replace(/^https?:\/\/(www\.)?/i,'').length>42?'…':'');}
function linkify(text){return esc(text).replace(/https?:\/\/[^\s<]+/g,m=>`<a href="${m}" target="_blank" rel="noopener noreferrer" data-act="ext">${m}</a>`);}

/* ---------- State ---------- */
const S={
  tasks:{},projects:{},options:{},members:{},requests:{},columns:{},comments:{},meta:{},invites:{},notifs:{},prof:{},
  me:{id:null,name:'',avatarUrl:'',isOwner:false,canEdit:false,email:null,canWrite:null},meReady:false,auth:'checking',
  joinName:null,joinRoles:[],joinNote:'',memConfirm:null,conf:null,colEdit:null,notifOpen:false,invEmail:'',invName:'',invRoles:[],
  route:{page:'home'},view:'board',q:'',prio:'',person:'',f:{team:'',creative:'',content:''},hideDone:false,
  sort:{key:'due',dir:1},cal:null,openId:null,mode:'loading',loaded:{t:false,p:false,o:false,m:false,r:false,c:false,k:false,x:false,i:false},
  readOnly:false,stale:false,failed:false,saving:0,confirmDel:false,dlg:null
};
try{const v=lsGet(LS_VIEW);if(v==='board'||v==='table'||v==='calendar') S.view=v;}catch(e){}

/* ---------- Kolom board ---------- */
function cols(){const l=Object.values(S.columns).filter(c=>c&&c.label!=null).sort((a,b)=>(a.order||0)-(b.order||0));return l.length?l:DEFAULT_COLS;}
function normStatus(k){
  const cs=cols();if(cs.some(c=>c.id===k)) return k;
  const m=LEGACY_ST[k];if(m&&cs.some(c=>c.id===m)) return m;
  if(k==='done'||k==='review'){const c=cs.find(c=>c.kind===k);if(c) return c.id;}
  return cs[0].id;
}
function colOf(k){const n=normStatus(k);return cols().find(c=>c.id===n)||cols()[0];}
const tStatus=t=>normStatus(t.status);
const kindOf=k=>colOf(k).kind==='done'?'done':'active';
const isDone=t=>kindOf(t.status)==='done';
const colLabel=k=>colOf(k).label;
function colPill(k){const c=colOf(k);return `<span class="pill c-${esc(c.color||'gray')}"><i class="dot"></i>${esc(c.label)}</span>`;}
function firstCol(kind){const cs=cols();return (kind?cs.find(c=>c.kind===kind):null)||cs[0];}
function ensureCols(){if(!Object.keys(S.columns).length) DEFAULT_COLS.forEach(c=>createDoc('columns',c.id,{label:c.label,color:c.color,kind:c.kind,order:c.order}));}
const boardName=()=>((S.meta.board&&S.meta.board.name)||'').trim();

/* ---------- Penyimpanan ---------- */
let DB=null,USER=null;
const dirty={},dTimers={};
function coll(c){return S[c];}
function mergeData(a,b){Object.keys(b).forEach(k=>{if((k==='stages'||k==='acc')&&a[k]&&b[k]&&typeof b[k]==='object') a[k]=deepMerge(a[k],b[k]);else a[k]=b[k];});return a;}
function fromSnap(snap,c){
  const out={};
  snap.docs.forEach(d=>{
    if(!d.exists) return;
    const o=Object.assign({},d.data(),{id:d.id});
    const k=c+'/'+d.id;if(dirty[k]) mergeData(o,dirty[k]);
    out[d.id]=o;
  });
  return out;
}
let lsTimer=null;
function persistLocal(){clearTimeout(lsTimer);lsTimer=setTimeout(()=>lsSet(LS_DATA,JSON.stringify({tasks:S.tasks,projects:S.projects,options:S.options,columns:S.columns,comments:S.comments,meta:S.meta})),250);}
function startLocal(){
  S.mode='local';
  try{const raw=lsGet(LS_DATA);if(raw){const o=JSON.parse(raw);['tasks','projects','options','columns','comments','meta'].forEach(k=>{S[k]=o[k]||{};});}}catch(e){}
  if(!Object.keys(S.columns).length) DEFAULT_COLS.forEach(c=>{S.columns[c.id]=Object.assign({},c);});
  S.loaded={t:true,p:true,o:true,m:true,r:true,c:true,k:true,x:true,i:true};S.auth='local';
  S.me={id:'local',name:'Kamu',avatarUrl:'',isOwner:true,canEdit:true,email:null,canWrite:true};
  renderAll();
}
function startDb(db){
  DB=db;S.mode='db';
  const KEY={tasks:'t',projects:'p',options:'o',members:'m',requests:'r',columns:'c',comments:'k',meta:'x',invites:'i'},conf={};S.conf=conf;
  const allConf=()=>Object.values(KEY).every(k=>conf[k]);
  const timer=setTimeout(()=>{if(!allConf()){S.stale=true;renderAll();}},10000);
  const sub=(c)=>{
    let retried=false;const k=KEY[c];
    const listen=()=>DB.collection(c).onSnapshot(snap=>{
      S[c]=fromSnap(snap,c);S.loaded[k]=true;
      if(!snap.metadata.fromCache) conf[k]=true;
      if(allConf()){clearTimeout(timer);S.stale=false;}
      refresh();
    },err=>{
      clearTimeout(timer);
      if(err&&err.code==='unavailable'&&!retried){retried=true;setTimeout(listen,3000);return;}
      S.failed=true;Object.keys(S.loaded).forEach(x=>{S.loaded[x]=true;});refresh();
    });
    listen();
  };
  Object.keys(KEY).forEach(sub);
}
const queues={};let running=0;const waiters=[];
async function slot(){if(running<4){running++;return;}await new Promise(r=>waiters.push(r));running++;}
function release(){running--;const w=waiters.shift();if(w)w();}
function enqueue(c,id,op,data){
  const k=c+'/'+id;
  const q=queues[k]||(queues[k]={chain:Promise.resolve(),pend:null});
  if(q.pend){
    if(op==='delete') q.pend={op:'delete'};
    else if(op==='set'||q.pend.op==='delete') q.pend={op:op,data:Object.assign({},data)};
    else mergeData(q.pend.data,data);
    return;
  }
  q.pend={op:op,data:Object.assign({},data||{})};
  setSaving(1);
  q.chain=q.chain.then(async()=>{
    const p=q.pend;q.pend=null;
    await slot();
    try{await execWrite(c,id,p);}finally{release();setSaving(-1);}
  });
}
async function execWrite(c,id,p){
  const ref=DB.collection(c).doc(id);
  const run=()=>p.op==='set'?ref.set(p.data):p.op==='update'?ref.update(p.data):ref.delete();
  try{await run();}
  catch(e){
    if(e&&e.code==='unavailable'){await sleep(400+Math.random()*700);try{await run();}catch(e2){report(e2,c);}}
    else report(e,c);
  }
}
function report(e,c0){
  const c=e&&e.code;
  if(c0==='notifs') return;
  if(c==='invalid_argument'&&c0==='requests'){S.me.canWrite=false;toast('Permintaan tidak terkirim. Akunmu baru punya akses lihat.');refresh();}
  else if(c==='invalid_argument'&&(c0==='members'||c0==='columns'||c0==='meta')){toast('Perubahan tidak tersimpan. Bagian ini hanya bisa diubah admin (akses Editor).');}
  else if(c==='invalid_argument'){S.readOnly=true;toast('Perubahan tidak tersimpan. Sepertinya kamu hanya punya akses lihat di halaman ini.');renderAll();}
  else if(c==='quota_exceeded') toast('Penyimpanan penuh. Hapus beberapa task lama, lalu coba lagi.');
  else if(c==='resource_exhausted') toast('Terlalu banyak perubahan sekaligus. Tunggu sebentar, lalu coba lagi.');
  else if(c==='revoked'){S.readOnly=true;renderAll();}
  else toast('Gagal menyimpan. Periksa koneksi, lalu coba lagi.');
}
function canWrite(){if(S.readOnly){toast('Kamu hanya punya akses lihat di halaman ini.');return false;}return true;}
function createDoc(c,id,data){
  if(!canWrite()) return false;
  coll(c)[id]=Object.assign({},data,{id:id});
  if(S.mode==='local'){persistLocal();return true;}
  if(S.mode==='db') enqueue(c,id,'set',data);
  return true;
}
function patchDoc(c,id,partial){
  if(!canWrite()) return false;
  const o=coll(c)[id];if(!o) return false;
  if(c==='tasks'){
    partial=Object.assign({},partial);
    if(o.status&&!Array.isArray(o.statusLog)&&!partial.statusLog) partial.statusLog=logOf(o);
    if(!o.stages||typeof o.stages!=='object'){const base=stagesOf(o);if(Object.keys(base).length||partial.stages) partial.stages=deepMerge(base,partial.stages||{});}
  }
  Object.keys(partial).forEach(k=>{if(k==='stages') o.stages=deepMerge(o.stages,partial.stages);else o[k]=partial[k];});
  if(S.mode==='local'){persistLocal();return true;}
  if(S.mode==='db') enqueue(c,id,'update',partial);
  return true;
}
function deleteDoc(c,id){
  if(!canWrite()) return false;
  delete coll(c)[id];
  const k=c+'/'+id;delete dirty[k];clearTimeout(dTimers[k]);
  if(S.mode==='local'){persistLocal();return true;}
  if(S.mode==='db') enqueue(c,id,'delete');
  return true;
}
function patchSoon(c,id,partial,scope){
  if(S.readOnly) return;
  const o=coll(c)[id];if(!o) return;
  Object.assign(o,partial);
  const k=c+'/'+id;
  dirty[k]=Object.assign(dirty[k]||{},partial);
  clearTimeout(dTimers[k]);
  dTimers[k]=setTimeout(()=>flush(c,id),650);
  if(scope==='side') renderSidebar(); else if(scope!=='none') scheduleRender();
  updateSync();
}
function flush(c,id){
  const k=c+'/'+id;const p=dirty[k];if(!p) return;
  delete dirty[k];clearTimeout(dTimers[k]);
  if(c==='tasks') p.updatedAt=Date.now();
  patchDoc(c,id,p);
}
function flushAll(){Object.keys(dirty).forEach(k=>{const i=k.indexOf('/');flush(k.slice(0,i),k.slice(i+1));});}
window.addEventListener('pagehide',flushAll);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushAll();});
function setSaving(d){S.saving=Math.max(0,S.saving+d);updateSync();}
function updateSync(){
  const el=$('#sync');if(!el) return;
  let cls='',txt='';
  if(S.mode==='loading'){cls='busy';txt='Memuat…';}
  else if(S.failed){cls='warn';txt='Data tidak bisa dimuat';}
  else if(S.readOnly){cls='warn';txt='Hanya lihat';}
  else if(S.mode==='local'){cls='busy';txt='Tersimpan di browser ini';}
  else if(S.stale){cls='warn';txt='Belum tersambung';}
  else if(S.saving>0||Object.keys(dirty).length){cls='busy';txt='Menyimpan…';}
  else txt='Tersimpan';
  el.className='sync '+cls;el.innerHTML='<i></i><span>'+txt+'</span>';
}

/* ---------- Handler, tahap, terima & timer ---------- */
function deepMerge(a,b){const o=Object.assign({},a||{});Object.keys(b||{}).forEach(k=>{const v=b[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])) o[k]=deepMerge(o[k],v);else o[k]=v;});return o;}
function hIds(t){if(Array.isArray(t.handlers)) return t.handlers.filter(Boolean);return t.assigneeId?[t.assigneeId]:[];}
function hNames(t){if(Array.isArray(t.names)) return t.names.filter(Boolean);return (!t.assigneeId&&(t.assignee||'').trim())?[t.assignee.trim()]:[];}
function legacyAcc(t){if(t.acc&&typeof t.acc==='object'&&Object.keys(t.acc).length) return t.acc;const o={};if(t.assigneeId&&t.acceptedAt) o[t.assigneeId]={at:t.acceptedAt,start:t.timerStart||null,spent:t.timeSpent||0};return o;}
function stagesOf(t){if(t.stages&&typeof t.stages==='object') return t.stages;const L=legacyAcc(t);return Object.keys(L).length?{[tStatus(t)]:{acc:L}}:{};}
function stageOf(t,c){return stagesOf(t)[c]||{};}
function curStage(t){return stageOf(t,tStatus(t));}
function accOf(t){return curStage(t).acc||{};}
function hTime(a){return a?(a.spent||0)+(a.start?Math.max(0,Date.now()-a.start):0):0;}
function stageTime(s){let x=0;Object.values((s&&s.acc)||{}).forEach(a=>{x+=hTime(a);});return x;}
function totalTime(t){let x=0;Object.values(stagesOf(t)).forEach(g=>{x+=stageTime(g);});return x;}
function runningAcc(t){const A=accOf(t);return Object.keys(A).filter(u=>A[u]&&A[u].start);}
const runners=runningAcc;
function allAcc(t){const out=[];Object.values(stagesOf(t)).forEach(g=>Object.values((g&&g.acc)||{}).forEach(a=>out.push(a)));return out;}
function tickAttrs(list){let spent=0,starts=0,n=0;list.forEach(a=>{if(!a) return;spent+=a.spent||0;if(a.start){starts+=a.start;n++;}});return `data-tick data-base="${spent-starts}" data-n="${n}"`;}
function nextCol(t){const cs=cols(),i=cs.findIndex(c=>c.id===tStatus(t));return i>=0?cs[i+1]||null:null;}
function prevCol(t){const cs=cols(),i=cs.findIndex(c=>c.id===tStatus(t));return i>0?cs[i-1]:null;}
function memberHasTeam(id,teams){const m=S.members[id];return !!m&&(m.roles||[]).some(r=>teams.indexOf(r)>=0);}
const DEF_TEAMS={script:['content'],footage:['edukator','production'],production:['production','editor'],review:['reviewer'],publish:['ads','content']};
function stageTeams(c){
  if(!c) return [];let ids=c.teams;
  if(!Array.isArray(ids)){const labs=DEF_TEAMS[c.id]||[];ids=optList('team').filter(o=>labs.indexOf(String(o.label||'').trim().toLowerCase())>=0).map(o=>o.id);}
  return ids.filter(x=>S.options[x]);
}
function stageTargets(t){
  const c=colOf(t.status);if(c.kind==='done') return {ids:[],teams:[],direct:true};
  const teams=stageTeams(c),hs=hIds(t).filter(id=>S.members[id]);
  if(!teams.length) return {ids:hs,teams:[],direct:true};
  const cand=memberIds().filter(id=>memberHasTeam(id,teams));
  const hc=hs.filter(id=>cand.indexOf(id)>=0);
  return hc.length?{ids:hc,teams:teams,direct:true}:{ids:cand,teams:teams,direct:false};
}
function accepted(g,u){return !!(g&&g.acc&&g.acc[u]&&g.acc[u].at);}
function isPendingFor(t,u){
  if(S.mode!=='db'||!u||isDone(t)) return false;
  const g=curStage(t);if(g.doneAt||accepted(g,u)||(g.skip&&g.skip[u])) return false;
  const tg=stageTargets(t);if(tg.ids.indexOf(u)<0) return false;
  if(tg.direct) return true;
  const mine=((S.members[u]||{}).roles||[]).filter(r=>tg.teams.indexOf(r)>=0);
  return !Object.keys(g.acc||{}).some(x=>accepted(g,x)&&memberHasTeam(x,mine));
}
function myPending(t){return isPendingFor(t,S.me.id);}
function needsAccept(t){
  if(S.mode!=='db'||isDone(t)) return false;
  const g=curStage(t);if(g.doneAt) return false;
  const tg=stageTargets(t);if(!tg.ids.length) return false;
  if(tg.direct) return tg.ids.some(u=>!accepted(g,u)&&!(g.skip&&g.skip[u]));
  return tg.teams.some(team=>{const cand=tg.ids.filter(id=>memberHasTeam(id,[team]));return cand.length&&!cand.some(id=>accepted(g,id));});
}
function participants(t,c){const g=c?stageOf(t,c):curStage(t);return Object.keys(g.acc||{}).filter(u=>accepted(g,u));}
function isParticipant(t,u){return !!u&&participants(t).indexOf(u)>=0;}
function canJoin(t,u){
  if(S.mode!=='db'||!u||isDone(t)||S.readOnly) return false;
  const g=curStage(t);if(g.doneAt||accepted(g,u)) return false;
  const teams=stageTeams(colOf(t.status));
  return hIds(t).indexOf(u)>=0||(teams.length>0&&memberHasTeam(u,teams))||S.me.canEdit;
}
function canFinish(t){return S.mode==='db'&&!S.readOnly&&!isDone(t)&&!curStage(t).doneAt&&(isParticipant(t,S.me.id)||S.me.canEdit);}
function evts(t,e){return (Array.isArray(t.events)?t.events:[]).slice(-99).concat([Object.assign({at:Date.now(),by:S.me.id||''},e)]);}
function logOf(t){if(Array.isArray(t.statusLog)&&t.statusLog.length) return t.statusLog;return [{s:t.status||firstCol().id,at:t.statusSince||(t.status==='todo'||!t.status?t.createdAt:(t.updatedAt||t.createdAt))||Date.now(),by:t.createdBy||''}];}
function colAge(t){const l=logOf(t);return Math.max(0,Date.now()-l[l.length-1].at);}
function colDurations(t){const l=logOf(t),out={},now=Date.now();for(let i=0;i<l.length;i++){const a=l[i],k=normStatus(a.s);const end=i+1<l.length?l[i+1].at:(kindOf(k)==='done'?a.at:now);out[k]=(out[k]||0)+Math.max(0,end-a.at);}return out;}
function ageCls(t){if(isDone(t)) return '';const d=colAge(t)/864e5;return d>=7?'old':d>=3?'warn':'';}
function statusPatch(t,k,extra){
  const now=Date.now(),old=tStatus(t),kind=kindOf(k);
  const p={status:k,statusSince:now,updatedAt:now,announced:true,statusLog:logOf(t).slice(-99).concat([{s:k,at:now,by:S.me.id||''}])};
  p.doneAt=kind==='done'?(isDone(t)?(t.doneAt||now):now):null;
  const og=stageOf(t,old),stop={};let stg={};
  Object.keys(og.acc||{}).forEach(u=>{const a=og.acc[u];if(a&&a.start) stop[u]={start:null,spent:(a.spent||0)+(now-a.start)};});
  if(Object.keys(stop).length) stg[old]={acc:stop};
  if(k!==old) stg[k]=deepMerge(stg[k],{enteredAt:now,doneAt:null});
  if(extra&&extra.stages){stg=deepMerge(stg,extra.stages);extra=Object.assign({},extra);delete extra.stages;}
  p.stages=stg;
  return Object.assign(p,extra||{});
}
function acceptPatch(t){const now=Date.now(),me=S.me.id,c=tStatus(t),a=accOf(t)[me]||{};return {stages:{[c]:{acc:{[me]:{at:now,start:now,spent:a.spent||0}}}},events:evts(t,{t:'accept',col:c}),updatedAt:now,announced:true};}
function timerPatch(t,u,run){
  const now=Date.now(),c=tStatus(t),a=accOf(t)[u]||{};
  if(run) return {stages:{[c]:{acc:{[u]:{at:a.at||now,start:now,spent:a.spent||0}}}},events:evts(t,{t:'start',to:u,col:c}),updatedAt:now};
  return {stages:{[c]:{acc:{[u]:{at:a.at||now,start:null,spent:(a.spent||0)+(a.start?now-a.start:0)}}}},events:evts(t,{t:'pause',to:u,col:c}),updatedAt:now};
}
function finishPatch(t){
  const now=Date.now(),c=tStatus(t),g=curStage(t),stop={};let spent=0;
  Object.keys(g.acc||{}).forEach(u=>{const a=g.acc[u];if(!a) return;const sp=(a.spent||0)+(a.start?now-a.start:0);spent+=sp;if(a.start) stop[u]={start:null,spent:sp};});
  const next=nextCol(t),st={[c]:{doneAt:now,doneBy:S.me.id||'',spent:spent,acc:stop}},ev=evts(t,{t:'stage-done',col:c,dur:spent});
  if(next) return {patch:statusPatch(t,next.id,{stages:st,events:ev}),next:next,spent:spent};
  return {patch:{stages:st,events:ev,updatedAt:now},next:null,spent:spent};
}
function canTimer(u){return !S.readOnly&&(u===S.me.id||S.me.canEdit);}

/* notifikasi per orang */
function leadIds(){return memberIds().filter(id=>{const m=S.members[id];return m.owner||(m.roles||[]).some(r=>{const o=S.options[r];return o&&/^(admin|lead)$/i.test(String(o.label||'').trim());});});}
function notify(ids,data){
  if(S.mode!=='db'||!DB) return;
  const me=S.me.id,seen={};
  ids.forEach(id=>{if(!id||id===me||!S.members[id]) return;seen[id]=1;});
  Object.keys(seen).slice(0,40).forEach(id=>enqueue('notifs',uid('n'),'set',Object.assign({to:id,by:me||'',at:Date.now(),read:false},data)));
}
function ttl(t){return '“'+((t.title||'').trim()||'Tanpa judul')+'”';}
function allParticipants(t){const set={};Object.values(stagesOf(t)).forEach(g=>Object.keys((g&&g.acc)||{}).forEach(u=>{set[u]=1;}));return Object.keys(set);}
function notifyMove(t,opts){
  opts=opts||{};const c=colOf(t.status),by=memberName(S.me.id)||'Seseorang';
  const tg=c.kind==='done'?[]:stageTargets(t).ids,g=curStage(t);
  const back=tg.filter(u=>accepted(g,u)),fresh=tg.filter(u=>!accepted(g,u));
  notify(fresh,{kind:'incoming',taskId:t.id,col:c.id,text:`Task masuk di ${c.label}: ${ttl(t)}. Terima untuk mulai.`});
  notify(back,{kind:'incoming',taskId:t.id,col:c.id,text:`${ttl(t)} kembali ke ${c.label}. Lanjutkan timer-mu.`});
  if(!opts.quiet) notify(hIds(t).concat(leadIds()).filter(x=>tg.indexOf(x)<0),{kind:c.kind==='done'?'done':'moved',taskId:t.id,col:c.id,text:`${by} memindahkan ${ttl(t)} ke ${c.label}.`});
}
function announce(id){
  const t=S.tasks[id];if(!t||t.announced||S.mode!=='db'||!(t.title||'').trim()||isDone(t)) return;
  patchDoc('tasks',id,{announced:true});notifyMove(t,{quiet:true});
  const tg=stageTargets(t).ids;notify(hIds(t).filter(x=>tg.indexOf(x)<0),{kind:'assigned',taskId:id,col:tStatus(t),text:`${memberName(S.me.id)} menugaskanmu di ${ttl(t)}.`});
}
function finishStage(id){
  const t=S.tasks[id];if(!t) return;
  const old=colOf(t.status),r=finishPatch(t),by=memberName(S.me.id);
  patchDoc('tasks',id,r.patch);
  const nt=S.tasks[id];
  notify(hIds(nt).concat(leadIds(),participants(nt,old.id)),{kind:'stage-done',taskId:id,col:old.id,text:`${by} menyelesaikan tahap ${old.label} untuk ${ttl(nt)} (${fmtDur(r.spent)})${r.next?', lanjut ke '+r.next.label:''}.`});
  if(r.next) notifyMove(nt,{quiet:true});
  renderAll();
  toast(r.next?`Tahap ${old.label} selesai (${fmtDur(r.spent)}). Task dilempar ke ${r.next.label}.`:`Tahap ${old.label} selesai (${fmtDur(r.spent)}).`);
}
let notifFirst=true;
function startNotifs(){
  if(!DB||!S.me.id) return;
  DB.collection('notifs').where('to','==',S.me.id).onSnapshot(snap=>{
    const prev=S.notifs;S.notifs=fromSnap(snap,'notifs');
    if(notifFirst){notifFirst=false;Object.values(S.notifs).filter(n=>n.at<Date.now()-30*864e5).slice(0,50).forEach(n=>deleteDoc('notifs',n.id));}
    else{const fresh=Object.values(S.notifs).filter(n=>!prev[n.id]&&!n.read).sort((a,b)=>b.at-a.at);if(fresh.length) toast('🔔 '+fresh[0].text+(fresh.length>1?` (+${fresh.length-1} lagi)`:''));}
    renderBell();renderNotifPane();
  },()=>{});
}
function unreadN(){return Object.values(S.notifs).filter(n=>!n.read).length;}
function renderBell(){
  const b=$('#bell');if(!b) return;
  b.hidden=!(S.mode==='db'&&S.me.id&&S.auth==='in');
  const n=unreadN();b.querySelector('.bdg').textContent=n>99?'99+':String(n);b.classList.toggle('has',n>0);
  try{document.title=(n?`(${n}) `:'')+(boardName()||'Ruang Kerja Task');}catch(e){}
}
function renderNotifPane(){
  const p=$('#npane');if(!p) return;
  if(!S.notifOpen){p.hidden=true;return;}
  p.hidden=false;
  const l=Object.values(S.notifs).sort((a,b)=>b.at-a.at).slice(0,60);
  p.innerHTML=`<div class="np-h"><b>Notifikasi</b><span class="grow"></span>${unreadN()?'<button class="link-btn" data-act="notif-readall">Tandai semua dibaca</button>':''}<button class="icon-btn" data-act="notif-close" aria-label="Tutup notifikasi">${I.xs}</button></div>
    <div class="np-list">${l.map(n=>`<button class="np-item ${n.read?'':'unread'}" data-act="notif-open" data-nid="${esc(n.id)}">${n.by?avatarOf(n.by):`<span class="avatar">${I.bell}</span>`}<span class="np-b"><span class="np-t">${esc(n.text)}</span><span class="r-sub">${rel(n.at)}</span></span>${n.read?'':'<i class="np-dot"></i>'}</button>`).join('')||'<div class="empty-line" style="padding:16px">Belum ada notifikasi.</div>'}</div>
    <p class="r-sub" style="padding:8px 12px 12px;margin:0">Notifikasi tampil di sini saat halaman dibuka. Notifikasi ke HP hadir di versi aplikasi.</p>`;
}

/* ---------- Login & anggota ---------- */
let ownerBoot=false,inviteBoot=false;
function invKey(e){return String(e||'').trim().toLowerCase().replace(/[^a-z0-9_.~:@+-]/g,'_').slice(0,190);}
function findInvite(email){const k=invKey(email);return S.invites[k]||Object.values(S.invites).find(v=>String(v.email||'').trim().toLowerCase()===String(email).trim().toLowerCase())||null;}
function computeAuth(){
  if(S.mode==='local'){S.auth='local';return;}
  if(S.mode!=='db'||!S.meReady||!(S.loaded.m&&S.loaded.r&&S.loaded.o&&S.loaded.i)){S.auth='checking';return;}
  if(S.failed){S.auth='in';return;}
  const id=S.me.id;
  if(!id){S.auth='anon';return;}
  if(S.members[id]){S.auth='in';return;}
  if(S.me.isOwner){
    if(!ownerBoot&&S.conf&&S.conf.m&&S.conf.o){
      ownerBoot=true;
      const adm=optList('team').find(o=>String(o.label).trim().toLowerCase()==='admin');
      createDoc('members',id,{roles:adm?[adm.id]:[],nickname:'',owner:true,joinedAt:Date.now(),addedBy:id});
    }
    S.auth='in';return;
  }
  const inv=S.me.email?findInvite(S.me.email):null;
  if(inv&&!S.requests[id]&&!inviteBoot&&S.conf&&S.conf.i&&S.conf.r){inviteBoot=true;createDoc('requests',id,{name:String(inv.name||S.me.name||'').slice(0,60),roles:(Array.isArray(inv.roles)?inv.roles:[]).filter(r=>S.options[r]),note:'Diundang lewat email',invite:inv.id,at:Date.now()});}
  if(S.requests[id]){S.auth='pending';return;}
  S.auth=(S.me.canWrite===false||S.readOnly)?'noaccess':'join';
}
const autoDone={};
function autoAcceptInvites(){
  if(S.mode!=='db'||!S.me.canEdit||S.readOnly||!(S.conf&&S.conf.r&&S.conf.i&&S.conf.m)) return;
  Object.keys(S.requests).forEach(u=>{
    const r=S.requests[u];if(!r||!r.invite||S.members[u]||autoDone[u]) return;
    const inv=S.invites[r.invite];if(!inv) return;
    const p=S.prof[u];if(p&&p.email&&String(p.email).toLowerCase()!==String(inv.email||'').toLowerCase()) return;
    autoDone[u]=1;
    createDoc('members',u,{roles:(Array.isArray(inv.roles)?inv.roles:[]).filter(x=>S.options[x]),nickname:String(inv.name||r.name||'').slice(0,60),joinedAt:Date.now(),addedBy:S.me.id,invite:inv.id});
    deleteDoc('requests',u);
    toast((inv.name||inv.email)+' bergabung lewat undangan.');
  });
}
function refresh(){computeAuth();autoAcceptInvites();renderAll();refreshProfilesSoon();}
let profT=null;
function refreshProfilesSoon(){clearTimeout(profT);profT=setTimeout(refreshProfiles,150);}
async function refreshProfiles(){
  if(!USER||S.mode!=='db') return;
  const set=new Set(Object.keys(S.members).concat(Object.keys(S.requests)));
  allTasks().forEach(t=>{hIds(t).forEach(x=>set.add(x));allParticipants(t).forEach(x=>set.add(x));if(t.createdBy)set.add(t.createdBy);});
  Object.values(S.notifs).forEach(n=>{if(n&&n.by)set.add(n.by);});
  Object.values(S.comments).forEach(c=>{if(c&&c.by)set.add(c.by);});
  const ids=[...set].filter(Boolean);if(!ids.length) return;
  let ps;try{ps=await USER.profiles(ids);}catch(e){return;}
  if(!ps) return;
  let changed=false;
  ids.forEach(id=>{const a=S.prof[id],b=ps[id];if(b&&(!a||a.name!==b.name||a.avatarUrl!==b.avatarUrl||a.email!==b.email))changed=true;});
  if(changed){S.prof=Object.assign({},S.prof,ps);scheduleRender();renderPanel();if(S.dlg)renderDialog();if(!gate.hidden)renderGate();}
}
function memberName(id){if(!id) return '';const m=S.members[id],p=S.prof[id];return (m&&m.nickname)||(p&&p.name)||(id===S.me.id&&S.me.name)||(m?'Anggota':(id===S.me.id?'Kamu':'Mantan anggota'));}
function initialsAv(name,cls){return `<span class="avatar ${cls||''}" title="${esc(name)}">${esc(initials(name)||'?')}</span>`;}
function avatarOf(id,cls){const p=S.prof[id];const url=(p&&p.avatarUrl)||(id===S.me.id&&S.me.avatarUrl)||'';const nm=memberName(id);return url?`<img class="avatar ${cls||''}" src="${esc(url)}" alt="" title="${esc(nm)}">`:initialsAv(nm,cls);}
function memberIds(){return Object.keys(S.members).sort((a,b)=>(S.members[b].owner?1:0)-(S.members[a].owner?1:0)||memberName(a).localeCompare(memberName(b)));}
function myTeams(){const m=S.members[S.me.id];return (m&&m.roles)||[];}
function hKeys(t){return hIds(t).map(x=>'m:'+x).concat(hNames(t).map(n=>'t:'+n.toLowerCase()));}
function hLabel(t){return hIds(t).map(memberName).concat(hNames(t)).join(', ');}
function isMine(t){const me=S.me.id;if(!me||S.mode!=='db') return false;return hIds(t).indexOf(me)>=0||isParticipant(t,me)||isPendingFor(t,me)||(!hKeys(t).length&&!!t.team&&myTeams().indexOf(t.team)>=0);}
function pendingMine(){return allTasks().filter(myPending).sort((a,b)=>(a.due||'9999')<(b.due||'9999')?-1:1);}
function peopleList(){
  const out=[],seen={};
  memberIds().forEach(id=>{seen['m:'+id]=1;out.push({k:'m:'+id,label:memberName(id),av:avatarOf(id)});});
  allTasks().forEach(t=>{hIds(t).forEach(id=>{const k='m:'+id;if(!seen[k]){seen[k]=1;out.push({k:k,label:memberName(id),av:avatarOf(id)});}});hNames(t).forEach(n=>{const k='t:'+n.toLowerCase();if(!seen[k]){seen[k]=1;out.push({k:k,label:n,av:initialsAv(n)});}});});
  return out;
}
function personLabel(k){if(k==='__none') return 'Tanpa PJ';const p=peopleList().find(x=>x.k===k);return p?p.label:'Orang';}
function firstName(){if(S.mode!=='db'||!S.me.id) return '';const n=memberName(S.me.id);return n&&n!=='Anggota'&&n!=='Kamu'?', '+n.split(/\s+/)[0]:'';}

/* ---------- Data turunan ---------- */
const allTasks=()=>Object.values(S.tasks);
const projList=()=>Object.values(S.projects).sort((a,b)=>(a.order||0)-(b.order||0)||String(a.name).localeCompare(b.name));
function optList(g){return Object.values(S.options).filter(o=>o.group===g).sort((a,b)=>(a.order||0)-(b.order||0)||(a.createdAt||0)-(b.createdAt||0));}
function optChip(id){const o=id&&S.options[id];return o?`<span class="opt c-${esc(o.color||'gray')}">${esc(o.label||'Tanpa nama')}</span>`:'';}
function optItem(o,cur){return {k:o.id,l:o.label||'',sel:o.id===cur,html:`<span class="opt c-${esc(o.color||'gray')}">${esc(o.label||'Tanpa nama')}</span>`};}
function teamChips(ids){return (ids||[]).map(optChip).join('');}
function nextColor(n){return COLORS[(n+1)%COLORS.length].k;}
function filterLabel(g){const v=S.f[g];if(!v) return GROUPS[g].short;if(v==='__none') return 'Tanpa '+GROUPS[g].short.toLowerCase();const o=S.options[v];return o?esc(o.label||'Tanpa nama'):GROUPS[g].short;}
const anyFilter=()=>!!(S.person||S.prio||S.f.team||S.f.creative||S.f.content);
const byOrder=(a,b)=>(a.order||0)-(b.order||0)||(a.createdAt||0)-(b.createdAt||0);
let CIDX={};
function rebuildCIdx(){const m={};Object.values(S.comments).forEach(c=>{if(!c||!c.taskId) return;(m[c.taskId]=m[c.taskId]||[]).push(c);});Object.values(m).forEach(a=>a.sort((x,y)=>(x.at||0)-(y.at||0)));CIDX=m;}
const commentsOf=id=>CIDX[id]||[];
function dueState(t){if(!t.due||isDone(t)) return '';const td=todayISO();if(t.due<td) return 'late';if(t.due===td) return 'today';return '';}
function isLoading(){return S.mode==='loading'||(S.mode==='db'&&(!Object.values(S.loaded).every(Boolean)||S.auth==='checking'));}
function scopeTasks(){
  const r=S.route;let l=allTasks();
  if(r.page==='project') l=l.filter(t=>t.projectId===r.id);
  else if(r.page==='today'){const td=todayISO();l=l.filter(t=>isDone(t)?t.due===td:(t.due&&t.due<=td));}
  else if(r.page==='mine') l=l.filter(isMine);
  return l;
}
function filtered(list,forBoard){
  const q=S.q.trim().toLowerCase();
  const optMatch=(v,f)=>!f||(f==='__none'?!(v&&S.options[v]):v===f);
  return list.filter(t=>{
    if(S.prio&&t.priority!==S.prio) return false;
    if(S.person&&(S.person==='__none'?hKeys(t).length>0:hKeys(t).indexOf(S.person)<0)) return false;
    if(!optMatch(t.team,S.f.team)||!optMatch(t.creativeType,S.f.creative)||!optMatch(t.contentType,S.f.content)) return false;
    if(!forBoard&&S.hideDone&&isDone(t)) return false;
    if(q){
      const p=S.projects[t.projectId];
      const ol=['team','creativeType','contentType'].map(f=>{const o=S.options[t[f]];return o?o.label:'';});
      const hay=[t.title,t.notes,t.link,hLabel(t),(t.tags||[]).join(' '),p?p.name:''].concat(ol).join(' ').toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  });
}

/* ---------- Render ---------- */
let rafId=0;
function scheduleRender(){if(rafId) return;rafId=requestAnimationFrame(()=>{rafId=0;renderSidebar();renderMain();});}
function renderAll(){renderSidebar();renderMain();renderPanel();renderDialog();renderGate();renderBell();renderNotifPane();updateSync();}

function renderSidebar(){
  const r=S.route,td=todayISO(),all=allTasks();
  const active=all.filter(t=>!isDone(t));
  const todayN=active.filter(t=>t.due&&t.due<=td).length,lateN=active.filter(t=>t.due&&t.due<td).length;
  const on=(p,id)=>r.page===p&&(!id||r.id===id)?' on':'';
  const ps=projList(),db=S.mode==='db';
  const mineN=active.filter(isMine).length,pendN=db?pendingMine().length:0;
  const mb=document.querySelector('.menu-btn');if(mb) mb.classList.toggle('dot',pendN>0);
  const reqN=S.me.canEdit?Object.keys(S.requests).length:0;
  const me=S.members[S.me.id];
  $('#side').innerHTML=`
    <div class="ws"><div class="ws-logo">${esc((boardName()||'R')[0].toUpperCase())}</div><div style="min-width:0"><div class="ws-name">${esc(boardName()||'Ruang Kerja')}</div>
      <div class="ws-sub">${S.mode==='local'?'<i class="local"></i>Mode lokal':db?'<i></i>Tersinkron':'Memuat…'}</div></div></div>
    <nav class="nav">
      <a href="#home" data-act="nav" class="${on('home')}"><span class="ic">${I.home}</span><span class="lbl">Beranda</span></a>
      ${db?`<a href="#mine" data-act="nav" class="${on('mine')}"><span class="ic">${I.user}</span><span class="lbl">Tugas saya</span>${pendN?`<span class="n late">${pendN} baru</span>`:`<span class="n">${mineN||''}</span>`}</a>`:''}
      <a href="#today" data-act="nav" class="${on('today')}"><span class="ic">${I.sun}</span><span class="lbl">Hari ini</span>${todayN?`<span class="n ${lateN?'late':''}">${todayN}</span>`:''}</a>
      <a href="#all" data-act="nav" class="${on('all')}"><span class="ic">${I.board}</span><span class="lbl">${esc(boardName()||'Semua task')}</span><span class="n">${active.length||''}</span></a>
    </nav>
    <div class="nav-h"><span>Project</span><button data-act="new-project" aria-label="Project baru">${I.plus}</button></div>
    <nav class="nav">${ps.map(p=>{const n=all.filter(t=>t.projectId===p.id&&!isDone(t)).length;
      return `<a href="#p-${esc(p.id)}" data-act="nav" class="${on('project',p.id)}"><span class="ic">${esc(p.emoji||'📁')}</span><span class="lbl">${p.name?esc(p.name):'<span class="muted">Tanpa nama</span>'}</span><span class="n">${n||''}</span></a>`;}).join('')}</nav>
    <button class="nav-add" data-act="new-project"><span class="ic">${I.plus}</span>Project baru</button>
    <div class="nav-h"><span>Tim</span></div>
    <nav class="nav"><a href="#team" data-act="nav" class="${on('team')}"><span class="ic">${I.users}</span><span class="lbl">Tim & anggota</span>${reqN?`<span class="n late">${reqN} baru</span>`:`<span class="n">${Object.keys(S.members).length||''}</span>`}</a></nav>
    <button class="nav-add" data-act="open-dlg" data-g="board"><span class="ic">${I.edit}</span>Edit board</button>
    <div class="side-foot">
      ${db&&S.me.id?`<div class="me-card">${avatarOf(S.me.id,'lg')}<div style="min-width:0"><div class="me-name">${esc(memberName(S.me.id))}</div><div class="card-tags" style="margin-top:3px">${teamChips(me&&me.roles)||'<span class="muted" style="font-size:12px">Belum ada tim</span>'}</div></div></div>`:''}
      <div class="keys">Tekan <kbd>N</kbd> untuk task baru, <kbd>Esc</kbd> untuk menutup panel.</div>
    </div>`;
}
function crumbText(){
  const r=S.route,fixed={home:'Beranda',today:'Hari ini',all:boardName()||'Semua task',mine:'Tugas saya',team:'Tim & anggota'};
  if(fixed[r.page]) return fixed[r.page];
  const p=S.projects[r.id];return p?((p.emoji||'📁')+'  '+(p.name||'Tanpa nama')):'Project';
}
const routeKey=()=>S.route.page+':'+(S.route.id||'');
function renderMain(){
  rebuildCIdx();
  $('#crumb').textContent=crumbText();
  const ae=document.activeElement,v=$('#view');
  if(ae&&ae.classList&&(ae.classList.contains('keepfocus')||ae.classList.contains('col-name-input'))&&v.contains(ae)) return;
  const keep=ae&&['q','ptitle','btitle','bdesc'].indexOf(ae.id)>=0&&$('#content')&&v.dataset.route===routeKey();
  if(keep){renderPageDesc();renderContent();return;}
  v.dataset.route=routeKey();
  if(isLoading()){v.innerHTML='<div class="loading"><div class="spin"></div>Memuat task kamu…</div>';return;}
  const banner=S.failed?'<div class="banner">Data belum bisa dimuat. Muat ulang halaman ini nanti.</div>':S.stale?'<div class="banner">Belum tersambung ke penyimpanan. Data yang tampil mungkin belum terbaru.</div>':'';
  if(S.route.page==='home'){v.innerHTML=banner+homeHTML();return;}
  if(S.route.page==='team'){v.innerHTML=banner+teamHTML();return;}
  if(S.route.page==='project'&&!S.projects[S.route.id]){
    v.innerHTML=banner+`<div class="welcome"><h2>Project tidak ditemukan</h2><p>Project ini mungkin sudah dihapus.</p><div class="acts"><a class="btn" href="#home" data-act="nav">Kembali ke Beranda</a></div></div>`;return;
  }
  v.innerHTML=banner+pageShell();
  renderContent();
}
function pageShell(){
  const r=S.route,adm=S.me.canEdit&&!S.readOnly;let icon,title,desc='';
  if(r.page==='project'){
    const p=S.projects[r.id];
    icon=`<button class="page-icon" data-act="pick-emoji" aria-label="Ganti ikon project">${esc(p.emoji||'📁')}</button>`;
    title=`<input class="page-title" id="ptitle" value="${esc(p.name)}" placeholder="Nama project" aria-label="Nama project" ${S.readOnly?'readonly':''}>`;
  }else if(r.page==='all'){
    const b=S.meta.board||{};
    icon=`<div class="page-icon">${sv('<rect x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="16.5" y="4" width="4" height="7" rx="1.5"/>',40,1.5)}</div>`;
    title=adm?`<input class="page-title" id="btitle" value="${esc(b.name||'')}" placeholder="Nama board, mis. MARKETING ALL TASK" aria-label="Nama board" maxlength="80">`:`<h1 class="page-title">${esc(boardName()||'Semua task')}</h1>`;
    desc=adm?`<input class="page-desc" id="bdesc" value="${esc(b.desc||'')}" placeholder="Tambah deskripsi board…" aria-label="Deskripsi board" maxlength="200">`:(b.desc?`<p class="page-desc">${esc(b.desc)}</p>`:'');
  }else{
    icon=r.page==='mine'?`<div class="page-icon">${S.me.id?avatarOf(S.me.id,'xl'):''}</div>`:`<div class="page-icon">${sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',40,1.5)}</div>`;
    title=`<h1 class="page-title">${r.page==='today'?'Hari ini':'Tugas saya'}</h1>`;
  }
  const tab=(k,l,ic)=>`<button class="tab ${S.view===k?'on':''}" data-act="view" data-v="${k}" role="tab" aria-selected="${S.view===k}">${ic}${l}</button>`;
  return `<div class="page-head">${icon}${title}${desc}<p class="page-desc" id="pdesc"></p></div>
    <div class="toolbar">
      <div class="tabs" role="tablist">${tab('board','Board',I.board)}${tab('table','Tabel',I.table)}${tab('calendar','Kalender',I.cal16)}</div>
      <div class="tools">
        <label class="search">${I.search}<input id="q" type="search" placeholder="Cari task…" value="${esc(S.q)}" aria-label="Cari task"></label>
        <button class="tbtn ${S.person?'on':''}" data-act="person-filter">${I.user}${S.person?esc(personLabel(S.person)):'Orang'}</button>
        <button class="tbtn ${S.f.team?'on':''}" data-act="opt-filter" data-g="team">${I.users}${filterLabel('team')}</button>
        <button class="tbtn ${S.f.creative?'on':''}" data-act="opt-filter" data-g="creative">${I.image}${filterLabel('creative')}</button>
        <button class="tbtn ${S.f.content?'on':''}" data-act="opt-filter" data-g="content">${I.layers}${filterLabel('content')}</button>
        <button class="tbtn ${S.prio?'on':''}" data-act="prio-filter">${I.flag}${S.prio?prLabel(S.prio):'Prioritas'}</button>
        ${anyFilter()?'<button class="tbtn" data-act="reset-filter">Reset filter</button>':''}
        <button class="tbtn ${S.hideDone?'on':''}" data-act="hide-done" aria-pressed="${S.hideDone}">${I.eye}${S.hideDone?'Selesai disembunyikan':'Sembunyikan selesai'}</button>
        ${adm?`<button class="tbtn" data-act="open-dlg" data-g="board">${I.edit}Edit board</button>`:''}
        ${r.page==='project'?`<button class="icon-btn" data-act="proj-more" aria-label="Opsi project">${I.more}</button>`:''}
        <button class="btn-primary" data-act="new-task">${I.plus}Task baru</button>
      </div>
    </div>
    <div id="content"></div>`;
}
function renderPageDesc(){
  const el=$('#pdesc');if(!el) return;
  const l=scopeTasks();
  const act=l.filter(t=>!isDone(t)).length,done=l.length-act,late=l.filter(t=>dueState(t)==='late').length,run=l.filter(t=>runners(t).length).length;
  el.innerHTML=`<b>${act}</b> aktif · <b>${done}</b> selesai${run?` · <span style="color:var(--ok-fg);font-weight:600">${run} timer berjalan</span>`:''}${late?` · <span style="color:var(--late);font-weight:600">${late} terlambat</span>`:''}${S.route.page==='mine'?' · ditugaskan ke kamu, plus task timmu yang belum ada handler-nya':''}`;
}
function renderContent(){
  const c=$('#content');if(!c) return;
  renderPageDesc();
  const base=scopeTasks();
  const pre=S.route.page==='mine'?pendingHTML(pendingMine()):'';
  if(S.view==='table') c.innerHTML=pre+tableHTML(filtered(base,false));
  else if(S.view==='calendar') c.innerHTML=pre+calendarHTML(filtered(base,false));
  else c.innerHTML=pre+boardHTML(filtered(base,true));
  if(S.colEdit){const el=c.querySelector('.col-name-input');if(el){el.focus();el.select();}}
}

/* Board */
function boardHTML(list){
  const cs=cols().filter(c=>!(S.hideDone&&c.kind==='done'));
  const adm=S.me.canEdit&&!S.readOnly;
  return `<div class="board">${cs.map(c=>{
    const items=list.filter(t=>tStatus(t)===c.id).sort(byOrder);
    const avg=c.kind!=='done'&&items.length?items.reduce((a,t)=>a+colAge(t),0)/items.length:0;
    return `<section class="col c-${esc(c.color||'gray')}" aria-label="${esc(c.label)}">
      <header class="col-h">${S.colEdit===c.id?`<input class="col-name-input" data-cid="${esc(c.id)}" value="${esc(c.label)}" aria-label="Nama kolom" maxlength="60">`:`<span class="pill"><i class="dot"></i>${esc(c.label)}</span><span class="count">${items.length}</span><span class="grow"></span>`}
        ${adm&&S.colEdit!==c.id?`<button class="icon-btn" data-act="col-menu" data-cid="${esc(c.id)}" aria-label="Opsi kolom ${esc(c.label)}">${I.more}</button>`:''}
        <button class="icon-btn" data-act="new-task" data-status="${esc(c.id)}" aria-label="Tambah task di ${esc(c.label)}">${I.plus}</button></header>
      ${stageTeams(c).length&&c.kind!=='done'?`<div class="col-teams" title="Tim yang menerima task di kolom ini">${teamChips(stageTeams(c))}</div>`:''}
      ${avg?`<div class="col-age" title="Rata-rata lama task diam di kolom ini">rata-rata diam ${fmtDur(avg)}</div>`:''}
      <div class="col-body" data-drop="${esc(c.id)}">${items.map(cardHTML).join('')}<button class="col-add" data-act="new-task" data-status="${esc(c.id)}">${I.plus}Baru</button></div>
    </section>`;}).join('')}
    ${adm?`<button class="col-new" data-act="col-add" data-inline="1">${I.plus}Tambah kolom</button>`:''}</div>`;
}
function peopleHTML(t,done){
  const g=curStage(t),ids=hIds(t).slice();participants(t).forEach(u=>{if(ids.indexOf(u)<0) ids.push(u);});
  return ids.map(id=>{const a=(g.acc||{})[id];const pend=!done&&isPendingFor(t,id),run=a&&a.start;
    return `<span class="person ${pend?'pend':''} ${run?'run':''}" title="${esc(memberName(id))}${pend?' · belum menerima':run?' · timer berjalan':''}">${avatarOf(id)}<span>${esc(memberName(id))}</span></span>`;})
    .concat(hNames(t).map(n=>`<span class="person" title="${esc(n)}">${initialsAv(n)}<span>${esc(n)}</span></span>`)).join('');
}
function tmrHTML(t){
  const g=curStage(t),run=runningAcc(t).length,tot=totalTime(t);
  if(run) return `<span class="tmr on" title="Timer tahap ${esc(colLabel(t.status))}">${I.clock}<span ${tickAttrs(Object.values(g.acc||{}))}>${fmtClock(stageTime(g))}</span></span>`;
  return tot?`<span class="tmr" title="Total waktu kerja semua tahap">${I.clock}${fmtDur(tot)}</span>`:'';
}
function stampsHTML(t){
  const SG=stagesOf(t),l=cols().filter(c=>SG[c.id]&&SG[c.id].doneAt);if(!l.length) return '';
  return `<div class="stamps">${l.map(c=>{const g=SG[c.id];return `<span class="stamp c-${esc(c.color||'gray')}" title="Selesai ${fmtWhen(g.doneAt)}${g.doneBy?' oleh '+esc(memberName(g.doneBy)):''}">${I.checkS}${esc(c.label)} · ${fmtDur(g.spent!=null?g.spent:stageTime(g))}</span>`;}).join('')}</div>`;
}
function cardActs(t){
  if(myPending(t)) return `<div class="card-acts"><button class="btn-mini primary" data-act="accept-task" data-id="${esc(t.id)}">Terima & mulai</button><button class="btn-mini" data-act="decline-task" data-id="${esc(t.id)}">Tolak</button></div>`;
  if(isParticipant(t,S.me.id)&&canFinish(t)){const n=nextCol(t);return `<div class="card-acts"><button class="btn-mini primary" data-act="stage-done" data-id="${esc(t.id)}">${n?'Selesai → '+esc(n.label):'Tandai selesai'}</button></div>`;}
  return '';
}
function ageHTML(t){return isDone(t)?'':`<span class="age ${ageCls(t)}" title="Sudah ${fmtDur(colAge(t))} di kolom ${esc(colLabel(t.status))}">${I.hourglass}${fmtDur(colAge(t))}</span>`;}
function dateText(t){return t.start&&t.due&&t.start!==t.due?`${fmtShort(t.start)} → ${fmtShort(t.due)}`:(t.due?dueLabel(t.due):(t.start?fmtShort(t.start):''));}
function cardHTML(t){
  const done=isDone(t),ds=dueState(t),p=S.projects[t.projectId],sub=t.subtasks||[],sd=sub.filter(x=>x.done).length;
  const people=peopleHTML(t,done);
  const chips=[optChip(t.team),optChip(t.creativeType),optChip(t.contentType)].join('')+(t.tags||[]).filter(Boolean).map(g=>`<span class="tag">${esc(g)}</span>`).join('');
  const dt=dateText(t),link=safeUrl(t.link),cc=commentsOf(t.id).length;
  const meta=[t.priority==='high'||t.priority==='low'?`<span class="prio pr-${t.priority}">${prLabel(t.priority)}</span>`:'',needsAccept(t)?'<span class="await">Menunggu diterima</span>':'',tmrHTML(t),ageHTML(t),
    sub.length?`<span class="meta-sub">${I.sub}${sd}/${sub.length}</span>`:'',cc?`<span class="meta-sub">${I.comment}${cc}</span>`:'',
    S.route.page!=='project'&&p?`<span class="meta-proj">${esc(p.emoji||'📁')} ${esc(p.name)}</span>`:''].join('');
  return `<article class="card ${done?'is-done':''} ${ds==='late'?'late':''} ${S.openId===t.id?'is-open':''}" draggable="${!S.readOnly}" data-id="${esc(t.id)}" data-act="open" tabindex="0">
    <div class="card-top">${t.icon?`<span class="t-icon">${esc(t.icon)}</span>`:''}<div class="card-title">${t.title?esc(t.title):'<span class="muted">Tanpa judul</span>'}</div>
      <button class="st-btn" data-act="status-menu" data-id="${esc(t.id)}" aria-label="Pindah kolom">${I.more}</button></div>
    ${people?`<div class="people">${people}</div>`:''}
    ${chips?`<div class="card-tags">${chips}</div>`:''}
    ${dt?`<div class="card-date ${ds}">${dt}</div>`:''}
    ${stampsHTML(t)}
    ${link?`<a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer" data-act="ext">${I.link}<span>Link brief · ${esc(shortUrl(link))}</span></a>`:''}
    ${meta.trim()?`<div class="card-meta">${meta}</div>`:''}
    ${cardActs(t)}
  </article>`;
}

/* Tabel */
function tableHTML(list){
  const k=S.sort.key,dir=S.sort.dir,cs=cols();
  const val=t=>{
    if(k==='title') return (t.title||'').toLowerCase();
    if(k==='status') return cs.findIndex(c=>c.id===tStatus(t));
    if(k==='priority') return PRIO_RANK[t.priority]!=null?PRIO_RANK[t.priority]:1;
    if(k==='due') return t.due||'9999';
    if(k==='age') return isDone(t)?-1:colAge(t);
    if(k==='timer') return totalTime(t);
    if(k==='handlers') return (hLabel(t)||'~').toLowerCase();
    if(GROUPS[k]){const o=S.options[t[GROUPS[k].field]];return o?String(o.label).toLowerCase():'~';}
    if(k==='project'){const p=S.projects[t.projectId];return p?String(p.name).toLowerCase():'~';}
    return 0;
  };
  list=list.slice().sort((a,b)=>{const x=val(a),y=val(b);return (x<y?-1:x>y?1:0)*dir||byOrder(a,b);});
  const showProj=S.route.page!=='project';
  const th=(key,l,ic,w)=>`<th class="${k===key?'on':''}" style="${w?'width:'+w:''}"><button data-act="sort" data-k="${key}">${ic}${l}${k===key?(dir>0?I.arrowUp:I.arrowDn):''}</button></th>`;
  const pick='<span class="muted" style="font-size:12px">Pilih</span>';
  const rows=list.map(t=>{
    const p=S.projects[t.projectId],sub=t.subtasks||[],cc=commentsOf(t.id).length,link=safeUrl(t.link);
    return `<tr>
      <td><button class="cell-title ${isDone(t)?'done':''}" data-act="open" data-id="${esc(t.id)}">${t.icon?esc(t.icon):''}<span class="tt">${t.title?esc(t.title):'<i class="muted">Tanpa judul</i>'}</span>${sub.length?`<em class="meta-sub" style="font-style:normal">${I.sub}${sub.filter(x=>x.done).length}/${sub.length}</em>`:''}${cc?`<em class="meta-sub" style="font-style:normal">${I.comment}${cc}</em>`:''}</button></td>
      <td><button class="cell-btn" data-act="status-menu" data-id="${esc(t.id)}">${colPill(t.status)}</button></td>
      <td><button class="cell-btn" data-act="handlers-menu" data-id="${esc(t.id)}">${hKeys(t).length?`<span class="people">${peopleHTML(t,isDone(t))}</span>`:pick}</button></td>
      <td><button class="cell-btn" data-act="opt-menu" data-g="team" data-id="${esc(t.id)}">${optChip(t.team)||pick}</button></td>
      <td><button class="cell-btn" data-act="opt-menu" data-g="creative" data-id="${esc(t.id)}">${optChip(t.creativeType)||pick}</button></td>
      <td><button class="cell-btn" data-act="opt-menu" data-g="content" data-id="${esc(t.id)}">${optChip(t.contentType)||pick}</button></td>
      <td><button class="cell-btn" data-act="date" data-id="${esc(t.id)}">${t.due||t.start?`<span class="due ${dueState(t)}">${dateText(t)}</span>`:'<span class="muted" style="font-size:12px">Atur</span>'}</button></td>
      <td>${ageHTML(t)||'<span class="muted" style="font-size:12px">—</span>'}</td>
      <td><span class="cell-tags">${tmrHTML(t)}${needsAccept(t)?'<span class="await">Belum diterima</span>':''}</span></td>
      <td><button class="cell-btn" data-act="prio-menu" data-id="${esc(t.id)}"><span class="prio pr-${t.priority||'med'}">${prLabel(t.priority)}</span></button></td>
      <td>${link?`<a class="card-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer" data-act="ext">${I.link}<span>${esc(shortUrl(link))}</span></a>`:''}</td>
      ${showProj?`<td><button class="cell-btn" data-act="proj-menu" data-id="${esc(t.id)}">${p?`<span>${esc(p.emoji||'📁')}</span><span>${esc(p.name)}</span>`:'<span class="muted" style="font-size:12px">Tanpa project</span>'}</button></td>`:''}
    </tr>`;}).join('');
  const n=showProj?12:11;
  return `<div class="tbl-wrap"><table>
    <thead><tr>${th('title','Task',I.list,'26%')}${th('status','Status',I.status)}${th('handlers','Handle by',I.user)}${th('team','Tim',I.users)}${th('creative','Creative',I.image)}${th('content','Konten',I.layers)}${th('due','Tanggal',I.cal16)}${th('age','Di kolom',I.hourglass)}${th('timer','Timer',I.clock)}${th('priority','Prioritas',I.flag)}<th><button style="cursor:default">${I.link15}Link brief</button></th>${showProj?th('project','Project',I.folder):''}</tr></thead>
    <tbody>${rows||`<tr><td colspan="${n}" class="empty-line">${S.q||anyFilter()?'Tidak ada task yang cocok dengan filter.':'Belum ada task di sini.'}</td></tr>`}</tbody>
  </table></div>
  <button class="add-row" data-act="new-task">${I.plus}Baru</button>`;
}

/* Kalender */
function calendarHTML(list){
  const now=new Date();
  if(!S.cal) S.cal={y:now.getFullYear(),m:now.getMonth(),sel:todayISO()};
  const c=S.cal,td=todayISO();
  const first=new Date(c.y,c.m,1),off=(first.getDay()+6)%7,start=new Date(c.y,c.m,1-off);
  const weeks=Math.ceil((off+new Date(c.y,c.m+1,0).getDate())/7);
  const byDay={};list.forEach(t=>{if(t.due)(byDay[t.due]=byDay[t.due]||[]).push(t);});
  Object.values(byDay).forEach(a=>a.sort((x,y)=>(isDone(x)-isDone(y))||PRIO_RANK[x.priority]-PRIO_RANK[y.priority]));
  let cells='';
  for(let i=0;i<weeks*7;i++){
    const d=new Date(start);d.setDate(start.getDate()+i);
    const ds=iso(d),items=byDay[ds]||[];
    const cls=['cal-cell',d.getMonth()!==c.m?'out':'',ds===td?'is-today':'',ds===c.sel?'is-sel':''].join(' ');
    cells+=`<div class="${cls}" data-act="cal-day" data-date="${ds}" role="button" tabindex="0" aria-label="${d.getDate()} ${BULAN[d.getMonth()]}, ${items.length} task">
      <span class="cal-num">${d.getDate()}</span>
      ${items.slice(0,3).map(t=>`<button class="chip c-${esc(colOf(t.status).color||'gray')} ${isDone(t)?'done':''} ${dueState(t)==='late'?'late':''}" data-act="open" data-id="${esc(t.id)}"><span class="cdot"></span>${t.title?esc(t.title):'Tanpa judul'}</button>`).join('')}
      ${items.length>3?`<span class="more">+${items.length-3} lagi</span>`:''}
      ${items.length?`<span class="dots">${items.slice(0,4).map(t=>`<i class="c-${esc(colOf(t.status).color||'gray')}"></i>`).join('')}</span>`:''}
    </div>`;
  }
  const selItems=byDay[c.sel]||[],sd=parseISO(c.sel),noDue=list.filter(t=>!t.due&&!isDone(t)).length;
  return `<div class="cal-head"><div class="cal-title">${BULAN[c.m]} ${c.y}</div>
      <button class="tbtn" data-act="cal-today">Hari ini</button>
      <button class="icon-btn" data-act="cal-prev" aria-label="Bulan sebelumnya">${I.left}</button>
      <button class="icon-btn" data-act="cal-next" aria-label="Bulan berikutnya">${I.right}</button></div>
    <div class="cal-grid">${DOW.map(d=>`<div class="cal-dow">${d}</div>`).join('')}${cells}</div>
    ${noDue?`<p class="cal-note">${noDue} task aktif belum punya tenggat, jadi tidak tampil di kalender.</p>`:''}
    <div class="day-list">
      <h2 class="sec-h" style="margin-top:0">${HARI[sd.getDay()]}, ${sd.getDate()} ${BULAN[sd.getMonth()]}<small>${selItems.length} task</small></h2>
      ${selItems.map(rowHTML).join('')||'<div class="empty-line">Tidak ada task dengan tenggat di tanggal ini.</div>'}
      <button class="add-row" data-act="new-task" data-due="${c.sel}">${I.plus}Tambah task di tanggal ini</button>
    </div>`;
}

/* Baris list */
function rowHTML(t){
  const ds=dueState(t),p=S.projects[t.projectId],bits=[],done=isDone(t);
  if(p) bits.push(esc(p.emoji||'📁')+' '+esc(p.name));
  if(hKeys(t).length) bits.push(esc(hLabel(t))+(needsAccept(t)?' (belum diterima)':''));
  return `<div class="row" data-act="open" data-id="${esc(t.id)}" tabindex="0">
    <button class="chk ${done?'on':''}" data-act="toggle-done" data-id="${esc(t.id)}" aria-label="${done?'Tandai belum selesai':'Tandai selesai'}">${I.check}</button>
    <div class="row-main"><span class="r-title" style="${done?'color:var(--mute)':''}">${t.icon?esc(t.icon)+' ':''}${t.title?esc(t.title):'Tanpa judul'}</span>${bits.length?`<span class="r-sub">${bits.join(' · ')}</span>`:''}</div>
    <span class="r-meta">${colPill(t.status)}${t.due?`<span class="due ${ds}">${dueLabel(t.due)}</span>`:''}</span>
  </div>`;
}
function pendingHTML(list){
  if(!list.length) return '';
  return `<div class="pending"><div class="pending-h">${I.bell}<b>${list.length} task baru untukmu</b><span class="r-sub">Terima untuk mulai. Timer langsung berjalan setelah kamu menerima.</span></div>
    ${list.map(t=>{const p=S.projects[t.projectId];const bits=[colLabel(t.status),p?esc(p.emoji||'📁')+' '+esc(p.name):'',t.due?'Tenggat '+dueLabel(t.due):''].filter(Boolean).join(' · ');
      return `<div class="pend-row" data-act="open" data-id="${esc(t.id)}"><div class="row-main"><span class="r-title">${t.icon?esc(t.icon)+' ':''}${esc(t.title||'Tanpa judul')}</span><span class="r-sub">${bits}</span></div>
      <div class="req-acts"><button class="btn-primary" data-act="accept-task" data-id="${esc(t.id)}">Terima & mulai</button><button class="btn" data-act="decline-task" data-id="${esc(t.id)}">Tolak</button></div></div>`;}).join('')}</div>`;
}

/* Beranda */
function homeHTML(){
  const all=allTasks(),td=todayISO(),now=new Date(),h=now.getHours();
  const greet=h<11?'Selamat pagi':h<15?'Selamat siang':h<18?'Selamat sore':'Selamat malam';
  const dateStr=`${HARI[now.getDay()]}, ${now.getDate()} ${BULAN[now.getMonth()]} ${now.getFullYear()}`;
  if(!all.length&&!Object.keys(S.projects).length){
    return `<p class="page-desc">${dateStr}</p><h1 class="greet">${greet}${esc(firstName())}</h1>
      <div class="welcome"><h2>Board-mu masih kosong</h2><p>Buat task, pilih siapa yang meng-handle, lalu mereka menerima task-nya. Timer langsung berjalan setelah diterima.</p>
      <div class="acts"><button class="btn-primary" data-act="new-task">${I.plus}Task baru</button><button class="btn" data-act="open-dlg" data-g="board">${I.edit}Edit board</button><button class="btn" data-act="sample">Isi data contoh</button></div></div>`;
  }
  const active=all.filter(t=>!isDone(t));
  const runN=active.filter(t=>runners(t).length).length;
  const dueToday=active.filter(t=>t.due===td).length,late=active.filter(t=>t.due&&t.due<td);
  const doneWeek=all.filter(t=>isDone(t)&&t.doneAt&&t.doneAt>=Date.now()-7*864e5).length;
  const cs=cols(),total=all.length||1,counts=cs.map(c=>({c:c,n:all.filter(t=>tStatus(t)===c.id).length}));
  const focus=active.filter(t=>t.due&&t.due<=td).sort((a,b)=>(a.due<b.due?-1:a.due>b.due?1:0)||PRIO_RANK[a.priority]-PRIO_RANK[b.priority]);
  const runL=active.filter(t=>runners(t).length&&!(t.due&&t.due<=td)).slice(0,6);
  const wait=active.filter(t=>needsAccept(t)&&!myPending(t));
  const wkEnd=addDays(td,7);
  const upcoming=active.filter(t=>t.due&&t.due>td&&t.due<=wkEnd).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:PRIO_RANK[a.priority]-PRIO_RANK[b.priority]);
  let upHTML='',lastDay='';
  upcoming.forEach(t=>{if(t.due!==lastDay){lastDay=t.due;const d=parseISO(t.due);upHTML+=`<div class="day-h">${t.due===addDays(td,1)?'Besok, ':''}${HARI[d.getDay()]} ${d.getDate()} ${BLN[d.getMonth()]}</div>`;}upHTML+=rowHTML(t);});
  return `<p class="page-desc">${dateStr}</p><h1 class="greet">${greet}${esc(firstName())}</h1>
    <p class="page-desc">${focus.length?`Ada <b>${focus.length}</b> task yang perlu diselesaikan hari ini${late.length?`, <b style="color:var(--late)">${late.length}</b> di antaranya sudah lewat tenggat`:''}.`:'Tidak ada task yang jatuh tempo hari ini.'}</p>
    ${S.mode==='db'?pendingHTML(pendingMine()):''}
    <div class="tiles">
      ${S.mode==='db'&&S.me.id?`<a class="tile" href="#mine" data-act="nav"><b>${active.filter(isMine).length}</b><span>Tugas saya</span></a>`:''}
      <a class="tile" href="#all" data-act="nav"><b>${active.length}</b><span>Task aktif</span></a>
      <a class="tile run" href="#all" data-act="nav"><b>${runN}</b><span>Timer berjalan</span></a>
      <a class="tile" href="#today" data-act="nav"><b>${dueToday}</b><span>Tenggat hari ini</span></a>
      <a class="tile ${late.length?'alert':''}" href="#today" data-act="nav"><b>${late.length}</b><span>Terlambat</span></a>
      <div class="tile"><b>${doneWeek}</b><span>Selesai 7 hari terakhir</span></div>
    </div>
    <div class="stack-wrap">
      <div class="stack" role="img" aria-label="Sebaran task per kolom">${counts.filter(x=>x.n).map(x=>`<i class="c-${esc(x.c.color||'gray')}" style="flex:${x.n/total}"></i>`).join('')}</div>
      <div class="legend">${counts.map(x=>`<span class="c-${esc(x.c.color||'gray')}"><i></i>${esc(x.c.label)} <b>${x.n}</b></span>`).join('')}</div>
    </div>
    <div class="home-grid">
      <div>
        ${wait.length?`<h2 class="sec-h">Menunggu diterima<small>${wait.length} task</small></h2>${wait.map(rowHTML).join('')}`:''}
        <h2 class="sec-h">Fokus hari ini<small>tenggat hari ini & terlambat</small></h2>
        ${focus.map(rowHTML).join('')||'<div class="empty-line">Semua beres untuk hari ini.</div>'}
        ${runL.length?`<h2 class="sec-h">Timer berjalan</h2>${runL.map(rowHTML).join('')}`:''}
        <h2 class="sec-h">7 hari ke depan<small>${upcoming.length} task</small></h2>
        ${upHTML||'<div class="empty-line">Belum ada tenggat minggu ini.</div>'}
      </div>
      <div>
        <h2 class="sec-h">Paling lama diam<small>di kolom yang sama</small></h2>
        ${staleHTML(active)}
        <h2 class="sec-h">Rata-rata waktu per kolom</h2>
        ${avgColHTML(all)}
        <h2 class="sec-h">Beban kerja per orang<small>task aktif</small></h2>
        ${workloadHTML(active,td)}
        <h2 class="sec-h">Progress project</h2>
        ${projList().map(p=>{const l=all.filter(t=>t.projectId===p.id),d=l.filter(isDone).length,pct=l.length?Math.round(d/l.length*100):0;
          return `<a class="proj-row" href="#p-${esc(p.id)}" data-act="nav"><span class="em">${esc(p.emoji||'📁')}</span><span class="nm">${p.name?esc(p.name):'Tanpa nama'}</span><span class="ct">${d}/${l.length} · ${pct}%</span><span class="bar"><i style="width:${pct}%"></i></span></a>`;}).join('')||'<div class="empty-line">Belum ada project.</div>'}
        <button class="add-row" data-act="new-project">${I.plus}Project baru</button>
      </div>
    </div>`;
}
function staleHTML(active){
  const l=active.slice().sort((a,b)=>colAge(b)-colAge(a)).slice(0,5);
  return l.map(t=>`<div class="row" data-act="open" data-id="${esc(t.id)}" tabindex="0"><div class="row-main"><span class="r-title">${esc(t.title||'Tanpa judul')}</span><span class="r-sub">${esc(colLabel(t.status))}${hKeys(t).length?' · '+esc(hLabel(t)):''}</span></div>${ageHTML(t)}</div>`).join('')||'<div class="empty-line">Belum ada task aktif.</div>';
}
function avgColHTML(all){
  const sums={},cnt={};
  all.forEach(t=>{const d=colDurations(t);Object.keys(d).forEach(k=>{if(d[k]>0){sums[k]=(sums[k]||0)+d[k];cnt[k]=(cnt[k]||0)+1;}});});
  const av=cols().filter(c=>c.kind!=='done').map(c=>({c:c,v:cnt[c.id]?sums[c.id]/cnt[c.id]:0,n:cnt[c.id]||0}));
  const max=Math.max(1,...av.map(x=>x.v));
  return `<div class="durs">${av.map(x=>`<div class="dur-row c-${esc(x.c.color||'gray')}">${colPill(x.c.id)}<span class="dbar"><i style="width:${Math.round(x.v/max*100)}%"></i></span><span class="num dur-v" title="rata-rata dari ${x.n} task">${x.v?fmtDur(x.v):'—'}</span></div>`).join('')}</div>
    <p class="r-sub" style="margin-top:8px">Dihitung dari riwayat perpindahan kolom. Task lama terhitung sejak perubahan terakhirnya.</p>`;
}
function workloadHTML(active,td){
  const m={},lab={},av={};
  active.forEach(t=>{const ks=hKeys(t);(ks.length?ks:['__none']).forEach(k=>{const o=m[k]||(m[k]={n:0,late:0,run:0});o.n++;if(t.due&&t.due<td)o.late++;});
    hIds(t).forEach(id=>{lab['m:'+id]=memberName(id);av['m:'+id]=avatarOf(id);const a=accOf(t)[id];if(a&&a.start&&m['m:'+id])m['m:'+id].run++;});
    hNames(t).forEach(n=>{lab['t:'+n.toLowerCase()]=n;av['t:'+n.toLowerCase()]=initialsAv(n);});});
  const keys=Object.keys(m).sort((a,b)=>(a==='__none')-(b==='__none')||m[b].n-m[a].n);
  const max=Math.max(1,...keys.map(k=>m[k].n));
  return keys.map(k=>{const o=m[k],none=k==='__none',mid=k.indexOf('m:')===0?k.slice(2):'';
    return `<button class="person-row" data-act="go-person" data-name="${esc(k)}">${none?'<span class="avatar" style="background:var(--hover);color:var(--mute)">?</span>':av[k]}<span class="nm">${esc(none?'Tanpa handler':lab[k])} ${mid&&S.members[mid]?teamChips(S.members[mid].roles):''}</span><span class="ct">${o.run?`<b style="color:var(--ok-fg);font-weight:600">${o.run} jalan</b> · `:''}${o.late?`<b style="color:var(--late);font-weight:600">${o.late} terlambat</b> · `:''}${o.n} aktif</span><span class="bar"><i style="width:${Math.round(o.n/max*100)}%"></i></span></button>`;
  }).join('')||'<div class="empty-line">Belum ada task aktif.</div>';
}

/* Halaman tim */
function teamHTML(){
  const adm=S.me.canEdit,local=S.mode!=='db',ids=memberIds();
  const reqs=Object.keys(S.requests).map(id=>Object.assign({},S.requests[id],{id:id})).sort((a,b)=>(a.at||0)-(b.at||0));
  const teams=optList('team'),myM=S.members[S.me.id];
  const adminRole=myM&&(myM.roles||[]).some(r=>{const o=S.options[r];return o&&String(o.label).trim().toLowerCase()==='admin';});
  const act=allTasks().filter(t=>!isDone(t));
  let h=`<div class="page-head"><div class="page-icon">${sv(USERS_P,40,1.5)}</div><h1 class="page-title">Tim & anggota</h1>
    <p class="page-desc"><b>${ids.length}</b> anggota · <b>${teams.length}</b> tim${adm&&reqs.length?` · <span style="color:var(--late);font-weight:600">${reqs.length} permintaan baru</span>`:''}</p></div>`;
  if(local) h+=`<div class="banner" style="margin-top:16px">Login tim belum aktif. Data hanya tersimpan di browser ini.</div>`;
  h+=`<div class="team-sum">${teams.map(o=>{const n=ids.filter(id=>(S.members[id].roles||[]).indexOf(o.id)>=0).length;return `<button class="tbtn" data-act="team-filter" data-oid="${esc(o.id)}" title="Lihat task tim ini">${optChip(o.id)}<b class="num" style="color:var(--ink);font-weight:600">${n}</b> orang</button>`;}).join('')}
    ${adm?`<button class="tbtn" data-act="open-dlg" data-g="team">${I.layers}Atur daftar tim</button>`:''}</div>`;
  if(!adm&&adminRole) h+=`<div class="banner" style="margin-top:16px">Kamu punya peran Admin. Untuk menerima anggota, mengubah tim, dan mengedit board, emailmu juga perlu ada di daftar EDITOR_EMAILS. Minta pemilik board menambahkannya.</div>`;
  if(adm&&!local){
    const invs=Object.values(S.invites).sort((a,b)=>(b.at||0)-(a.at||0));
    h+=`<h2 class="sec-h">Undang anggota<small>langsung dengan email & tim</small></h2>
      <div class="inv-form">
        <div style="display:flex;gap:8px;flex-wrap:wrap"><input class="input keepfocus" id="inv-email" type="email" placeholder="email@contoh.com" value="${esc(S.invEmail)}" autocomplete="off" style="flex:2;min-width:200px" aria-label="Email"><input class="input keepfocus" id="inv-name" placeholder="Nama panggilan (opsional)" value="${esc(S.invName)}" autocomplete="off" maxlength="60" style="flex:1;min-width:150px" aria-label="Nama panggilan"></div>
        <div class="chips">${teams.map(o=>{const on=S.invRoles.indexOf(o.id)>=0;return `<button class="chip-tog c-${esc(o.color||'gray')} ${on?'on':''}" data-act="inv-role" data-oid="${esc(o.id)}" aria-pressed="${on}">${on?I.checkS:''}${esc(o.label)}</button>`;}).join('')}</div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn-primary" data-act="invite-add">${I.plus}Undang</button><span class="r-sub">Tambahkan juga email yang sama di kebijakan <b>Cloudflare Access</b> supaya mereka bisa membuka board ini. Saat mereka login, undangan dikenali dan diterima otomatis dengan tim ini.</span></div>
      </div>
      ${invs.map(v=>{const joined=Object.values(S.members).some(m=>m.invite===v.id),waiting=Object.values(S.requests).some(r=>r.invite===v.id);return `<div class="mem inv-row"><span class="avatar lg">${esc(initials(v.name||v.email)||'?')}</span><div style="min-width:0"><div style="font-weight:500;overflow:hidden;text-overflow:ellipsis">${esc(v.name||v.email)}</div><div class="r-sub" style="overflow:hidden;text-overflow:ellipsis">${esc(v.email)}</div></div><div class="card-tags">${teamChips((v.roles||[]).filter(x=>S.options[x]))||'<span class="muted" style="font-size:12px">Tanpa tim</span>'}</div><span class="${joined?'tmr on':'await'}">${joined?'Sudah bergabung':waiting?'Sedang masuk…':'Menunggu login'}</span><button class="icon-btn" data-act="invite-del" data-iid="${esc(v.id)}" aria-label="Hapus undangan ${esc(v.email)}">${I.trash}</button></div>`;}).join('')}`;
  }
  if(adm&&reqs.length){
    h+=`<h2 class="sec-h">Permintaan bergabung<small>${reqs.length}</small></h2>`+reqs.map(r=>{const p=S.prof[r.id]||{};
      const sub=[p.name&&p.name!==r.name?'Akun: '+p.name:'',p.email||'',r.at?'dikirim '+rel(r.at):''].filter(Boolean).join(' · ');
      return `<div class="req">${avatarOf(r.id,'lg')}<div style="min-width:0"><div style="font-weight:600">${esc(r.name||p.name||'Tanpa nama')}</div>${sub?`<div class="r-sub">${esc(sub)}</div>`:''}
        <div class="card-tags" style="margin-top:6px">${teamChips((Array.isArray(r.roles)?r.roles:[]).filter(x=>S.options[x]))||'<span class="muted" style="font-size:12px">Belum memilih tim</span>'}</div>
        ${r.note?`<div class="r-sub" style="margin-top:6px">Catatan: ${esc(r.note)}</div>`:''}</div>
        <div class="req-acts"><button class="btn-primary" data-act="req-accept" data-uid="${esc(r.id)}">Terima</button><button class="btn" data-act="req-reject" data-uid="${esc(r.id)}">Tolak</button></div></div>`;}).join('');
  }
  h+=`<h2 class="sec-h">Anggota<small>${ids.length} orang</small></h2>`;
  h+=ids.map(id=>{const m=S.members[id],p=S.prof[id]||{},isMe=id===S.me.id;
    const n=act.filter(t=>hIds(t).indexOf(id)>=0).length;
    if(S.memConfirm===id) return `<div class="mem confirm-row" style="display:flex;flex-wrap:wrap;gap:8px"><span class="grow">Keluarkan ${esc(memberName(id))} dari tim? Task-nya tetap ada.</span><button class="btn-danger" data-act="mem-remove-yes" data-uid="${esc(id)}">Keluarkan</button><button class="btn" data-act="mem-remove-no">Batal</button></div>`;
    const badges=[m.owner?'<span class="badge">Pemilik</span>':'',isMe?'<span class="badge">Kamu</span>':'',p.email?esc(p.email):''].filter(Boolean).join(' ');
    return `<div class="mem">${avatarOf(id,'lg')}
      <div style="min-width:0">${adm?`<input class="mem-nick keepfocus" data-uid="${esc(id)}" value="${esc(m.nickname||'')}" placeholder="${esc(p.name||'Nama panggilan')}" aria-label="Nama panggilan ${esc(memberName(id))}" maxlength="60">`:`<div style="font-weight:500;padding:5px 6px">${esc(memberName(id))}</div>`}
        ${badges?`<div class="r-sub" style="padding:0 6px">${badges}</div>`:''}</div>
      <div class="roles">${adm?`<button class="cell-btn" data-act="mem-roles" data-uid="${esc(id)}" aria-label="Atur tim">${teamChips(m.roles)||'<span class="muted" style="font-size:12px">Pilih tim</span>'}</button>`:`<div class="card-tags">${teamChips(m.roles)||'<span class="muted" style="font-size:12px">Belum ada tim</span>'}</div>`}</div>
      <button class="link-btn" data-act="go-person" data-name="m:${esc(id)}">${n} task aktif</button>
      ${adm&&!m.owner?`<button class="icon-btn" data-act="mem-remove" data-uid="${esc(id)}" aria-label="Keluarkan dari tim">${I.trash}</button>`:'<span style="width:26px"></span>'}
    </div>`;}).join('')||'<div class="empty-line">Belum ada anggota.</div>';
  h+=`<div class="howto"><b>Cara menambah anggota</b><ol>
    <li>Tambahkan email rekan di kebijakan <b>Cloudflare Access</b> (Zero Trust) untuk board ini. Untuk sesama admin, tambahkan juga emailnya di <b>EDITOR_EMAILS</b>.</li>
    <li>Kirim link halaman ini ke mereka.</li>
    <li>Mereka login dengan email, mengisi nama dan tim, lalu mengirim permintaan bergabung.</li>
    <li>Terima permintaannya di sini, lalu atur timnya kapan saja.</li></ol>
    <p class="r-sub" style="margin-top:8px">Anggota dengan tim <b>Admin</b> dianggap lead dan mendapat notifikasi semua pergerakan task.</p></div>`;
  return h;
}
function acceptReq(u){
  const r=S.requests[u];if(!r) return;
  const roles=(Array.isArray(r.roles)?r.roles:[]).filter(x=>S.options[x]&&S.options[x].group==='team');
  if(!createDoc('members',u,{roles:roles,nickname:String(r.name||'').slice(0,60),joinedAt:Date.now(),addedBy:S.me.id})) return;
  deleteDoc('requests',u);refresh();toast('Anggota baru ditambahkan ke tim.');
}
function sendJoin(){
  const name=String(S.joinName==null?S.me.name:S.joinName).trim();
  if(!name){toast('Isi nama panggilanmu dulu.');const el=$('#join-name');if(el) el.focus();return;}
  if(!S.me.id) return;
  if(createDoc('requests',S.me.id,{name:name.slice(0,60),roles:S.joinRoles.slice(0,10),note:String(S.joinNote||'').slice(0,300),at:Date.now()})) refresh();
}

/* Layar login */
const gate=$('#gate');
function meCard(){return S.me.id?`<div class="me-card">${avatarOf(S.me.id,'lg')}<div style="min-width:0"><div class="me-name">${esc(S.me.name||'Akunmu')}</div>${S.me.email?`<div class="r-sub">${esc(S.me.email)}</div>`:''}</div></div>`:'';}
function renderGate(force){
  const st=S.auth;
  if(st==='in'||st==='local'||st==='checking'){gate.hidden=true;gate.innerHTML='';gate.dataset.st='';document.body.classList.remove('gated');return;}
  const ae=document.activeElement;
  if(!force&&ae&&gate.contains(ae)&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA')&&gate.dataset.st===st) return;
  gate.dataset.st=st;gate.hidden=false;document.body.classList.add('gated');
  let body='';
  if(st==='anon') body=`<h1>Masuk untuk melanjutkan</h1><p>Board ini memakai login email lewat Cloudflare Access. Masuk dengan emailmu, lalu buka lagi halaman ini.</p>`;
  else if(st==='noaccess') body=`<h1>Akses kamu baru sebatas lihat</h1><p>Supaya bisa bergabung, minta admin menambahkan emailmu ke Cloudflare Access, lalu muat ulang halaman ini.</p>${meCard()}`;
  else if(st==='pending'){const r=S.requests[S.me.id]||{};
    body=r.invite?`<h1>Kamu sudah diundang</h1><p>Akunmu cocok dengan undangan admin. Akses terbuka otomatis begitu admin membuka board ini, tidak perlu menunggu persetujuan manual.</p>`:`<h1>Menunggu persetujuan admin</h1><p>Permintaanmu sudah terkirim. Halaman ini terbuka otomatis setelah admin menerimamu.</p>`;
    body+=`
      <div class="me-card">${avatarOf(S.me.id,'lg')}<div style="min-width:0"><div class="me-name">${esc(r.name||S.me.name||'')}</div><div class="card-tags" style="margin-top:3px">${teamChips((Array.isArray(r.roles)?r.roles:[]).filter(x=>S.options[x]))||'<span class="muted" style="font-size:12px">Tanpa tim</span>'}</div></div></div>
      <button class="btn" data-act="req-cancel" style="align-self:flex-start">Batalkan permintaan</button>`;}
  else if(st==='join'){
    const nm=S.joinName==null?S.me.name:S.joinName;
    body=`<h1>Gabung ke tim</h1><p>Kamu masuk dengan akun di bawah ini. Isi nama dan pilih timmu, lalu tunggu admin menyetujui.</p>${meCard()}
      <div class="field"><label for="join-name">Nama panggilan</label><input class="input" id="join-name" value="${esc(nm)}" placeholder="mis. Rina" autocomplete="off" maxlength="60"></div>
      <div class="field"><span class="flabel">Tim kamu (boleh lebih dari satu)</span><div class="chips">${optList('team').map(o=>{const on=S.joinRoles.indexOf(o.id)>=0;return `<button class="chip-tog c-${esc(o.color||'gray')} ${on?'on':''}" data-act="join-role" data-oid="${esc(o.id)}" aria-pressed="${on}">${on?I.checkS:''}${esc(o.label)}</button>`;}).join('')||'<span class="muted">Admin belum membuat daftar tim.</span>'}</div></div>
      <div class="field"><label for="join-note">Catatan untuk admin (opsional)</label><input class="input" id="join-note" value="${esc(S.joinNote)}" placeholder="mis. editor video untuk kampanye Desember" autocomplete="off" maxlength="300"></div>
      <button class="btn-primary" data-act="join-send" style="justify-content:center;padding:10px">Kirim permintaan bergabung</button>`;
  }
  gate.innerHTML=`<div class="gate-card"><div class="gate-brand"><div class="ws-logo">${esc((boardName()||'R')[0].toUpperCase())}</div><span>${esc(boardName()||'Ruang Kerja')}</span></div>${body}</div>`;
}

/* Panel detail */
const panel=$('#panel');
function panelTyping(){const a=document.activeElement;return a&&panel.contains(a)&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&a.type!=='checkbox'&&a.type!=='date'));}
function panelTimeHTML(t){
  const c=colOf(t.status),g=curStage(t),done=isDone(t),me=S.me.id,next=nextCol(t),prev=prevCol(t);
  let h='<h3 class="pn-h">Tahap & waktu</h3>';
  if(S.mode!=='db') h+='<p class="r-sub" style="margin:0 0 8px">Terima task dan timer per tahap aktif saat login tim aktif.</p>';
  else if(done) h+=`<div class="stage-now">${colPill(c.id)}<span class="r-sub">Task dihitung selesai.</span></div>`;
  else{
    const teams=stageTeams(c),tg=stageTargets(t);
    h+=`<div class="stage-now">${colPill(c.id)}<span class="r-sub">${teams.length?'diterima oleh':'diterima oleh handler'}</span>${teamChips(teams)}</div>`;
    if(myPending(t)) h+=`<div class="accept-box"><div><b>Task masuk ke tahap ${esc(c.label)}.</b><div class="r-sub">Terima untuk mulai. Timer-mu langsung berjalan.</div></div><div class="req-acts"><button class="btn-primary" data-act="accept-task" data-id="${esc(t.id)}">Terima & mulai</button><button class="btn" data-act="decline-task" data-id="${esc(t.id)}">Tolak</button></div></div>`;
    else if(canJoin(t,me)) h+=`<div class="accept-box"><div><b>Ikut mengerjakan tahap ini?</b><div class="r-sub">Timer-mu jalan setelah bergabung.</div></div><button class="btn-primary" data-act="accept-task" data-id="${esc(t.id)}">Ikut kerjakan</button></div>`;
    const list=Object.values(g.acc||{}),run=list.some(a=>a&&a.start);
    h+=`<div class="timer-box ${run?'on':''}"><div><div class="flabel">Waktu kerja di ${esc(c.label)}${run?' · berjalan':''}</div><div class="timer-big"><span ${tickAttrs(list)}>${fmtClock(stageTime(g))}</span></div></div></div>`;
    if(canFinish(t)) h+=`<div class="stage-acts"><button class="btn-primary" data-act="stage-done" data-id="${esc(t.id)}">${I.checkS}${next?'Selesai, lempar ke '+esc(next.label):'Tandai tahap selesai'}</button>${prev?`<button class="btn" data-act="stage-back" data-id="${esc(t.id)}">${I.left}Kembalikan ke ${esc(prev.label)}</button>`:''}</div>`;
    const rows=participants(t).concat(tg.ids.filter(u=>!accepted(g,u)&&isPendingFor(t,u)));
    if(rows.length) h+=`<div class="hrows">${rows.map(u=>{const a=(g.acc||{})[u]||{};
      const st=!a.at?'<span class="await">Belum menerima</span>':a.start?'<span class="tmr on">● berjalan</span>':'<span class="r-sub">dijeda</span>';
      const btn=a.at&&canTimer(u)?`<button class="btn-mini ${a.start?'':'primary'}" data-act="timer-toggle" data-id="${esc(t.id)}" data-uid="${esc(u)}">${a.start?'Jeda':'Lanjut'}</button>`:'';
      return `<div class="hrow">${avatarOf(u)}<span class="hname">${esc(memberName(u))}</span>${st}<span class="num hval"><span ${tickAttrs([a])}>${fmtClock(hTime(a))}</span></span>${btn}</div>`;}).join('')}</div>`;
    else if(!tg.ids.length) h+=`<p class="r-sub" style="margin:10px 0 0">Belum ada yang bisa menerima tahap ini. Pilih handler, atau atur tim kolom ini lewat Edit board.</p>`;
  }
  const SG=stagesOf(t),durs=colDurations(t),cs=cols().filter(x=>x.kind!=='done');
  h+=`<div class="flabel" style="margin:16px 0 6px">Rekap per tahap · total kerja <b class="num" style="color:var(--ink)"><span ${tickAttrs(allAcc(t))}>${fmtClock(totalTime(t))}</span></b></div>
    <div class="stage-tbl">${cs.map(x=>{const sg=SG[x.id]||{},cur=x.id===c.id&&!done,work=sg.doneAt&&sg.spent!=null?sg.spent:stageTime(sg);
      const state=sg.doneAt?`<span class="tmr on">${I.checkS}${fmtWhen(sg.doneAt)}${sg.doneBy?' · '+esc(memberName(sg.doneBy)):''}</span>`:cur?'<span class="r-sub">sedang di sini</span>':'<span class="r-sub">—</span>';
      return `<div class="st-row">${colPill(x.id)}<span class="st-state">${state}</span><span class="num st-v" title="Waktu kerja (timer)">${work?fmtDur(work):'—'}</span><span class="num st-v muted" title="Lama task di kolom">${durs[x.id]?fmtDur(durs[x.id]):'—'}</span></div>`;}).join('')}</div>
    <p class="r-sub" style="margin-top:6px">Angka kiri: waktu kerja (timer). Angka kanan: lama task diam di kolom.</p>`;
  const EV={accept:'Menerima task',decline:'Menolak task',skip:'Melewati task'};
  const hist=logOf(t).map((e,i)=>({at:e.at,by:e.by,txt:(i===0?'Mulai di ':'Pindah ke ')+colLabel(e.s)}))
    .concat((Array.isArray(t.events)?t.events:[]).map(e=>({at:e.at,by:e.by,txt:e.t==='assign'?'Menambahkan '+memberName(e.to)+' sebagai handler':e.t==='unassign'?'Melepas '+memberName(e.to)+' dari handler':e.t==='start'?'Timer '+memberName(e.to)+' dimulai':e.t==='pause'?'Timer '+memberName(e.to)+' dijeda':e.t==='stage-done'?'Tahap '+colLabel(e.col)+' selesai ('+fmtDur(e.dur)+')':(EV[e.t]||e.t)+(e.col?' di '+colLabel(e.col):'')})))
    .sort((a,b)=>b.at-a.at).slice(0,14);
  if(hist.length) h+=`<details class="hist" open><summary>Riwayat</summary><ul>${hist.map(x=>`<li><span>${esc(x.txt)}${x.by&&S.mode==='db'?` <span class="muted">· ${esc(memberName(x.by))}</span>`:''}</span><span class="muted num" style="white-space:nowrap">${fmtWhen(x.at)}</span></li>`).join('')}</ul></details>`;
  return h;
}
function renderPanel(force){
  rebuildCIdx();
  const t=S.tasks[S.openId];
  if(!t){if(S.openId&&!isLoading()) S.openId=null;panel.hidden=true;document.body.classList.remove('panel-open');return;}
  if(!force&&panelTyping()&&panel.dataset.id===t.id) return;
  const sc=panel.querySelector('.pn-body'),top=sc&&panel.dataset.id===t.id?sc.scrollTop:0;
  panel.dataset.id=t.id;panel.hidden=false;document.body.classList.add('panel-open');
  const p=S.projects[t.projectId],sub=t.subtasks||[],sd=sub.filter(x=>x.done).length,ro=S.readOnly?'readonly':'',link=safeUrl(t.link);
  const cm=commentsOf(t.id);
  panel.innerHTML=`
    <div class="pn-bar">
      <button class="icon-btn" data-act="close-panel" aria-label="Tutup panel">${I.x}</button>
      <span class="pn-crumb">${esc(boardName()||'Board')} · ${esc(colLabel(t.status))}</span>
      <span class="grow"></span>
      <button class="icon-btn" data-act="del-task" aria-label="Hapus task">${I.trash}</button>
    </div>
    ${S.confirmDel?`<div class="confirm"><span>Hapus task ini beserta komentarnya? Tindakan ini tidak bisa dibatalkan.</span><button class="btn-danger" data-act="del-yes">Hapus</button><button class="btn" data-act="del-no">Batal</button></div>`:''}
    <div class="pn-body">
      <button class="pn-icon ${t.icon?'':'add'}" data-act="icon-menu" aria-label="Ganti ikon task">${t.icon?esc(t.icon):'+ Tambah ikon'}</button>
      <textarea id="pn-title" class="pn-title" rows="1" placeholder="Tanpa judul" aria-label="Judul task" ${ro}>${esc(t.title)}</textarea>
      <div class="props">
        <div class="prop"><span class="pk">${I.status}Status</span><button class="pv" data-act="status-menu" data-id="${esc(t.id)}">${colPill(t.status)}</button></div>
        <div class="prop"><span class="pk">${I.user}Handle by</span><button class="pv" data-act="handlers-menu" data-id="${esc(t.id)}">${hKeys(t).length?`<span class="people">${peopleHTML(t,isDone(t))}</span>`:'<span class="muted">Kosong</span>'}</button></div>
        <div class="prop"><span class="pk">${I.users}Tim</span><button class="pv" data-act="opt-menu" data-g="team" data-id="${esc(t.id)}">${optChip(t.team)||'<span class="muted">Kosong</span>'}</button></div>
        <div class="prop"><span class="pk">${I.image}Creative type</span><button class="pv" data-act="opt-menu" data-g="creative" data-id="${esc(t.id)}">${optChip(t.creativeType)||'<span class="muted">Kosong</span>'}</button></div>
        <div class="prop"><span class="pk">${I.layers}Content type</span><button class="pv" data-act="opt-menu" data-g="content" data-id="${esc(t.id)}">${optChip(t.contentType)||'<span class="muted">Kosong</span>'}</button></div>
        <div class="prop"><span class="pk">${I.cal16}Tanggal</span><div class="date-wrap"><input type="date" id="pn-start" value="${esc(t.start||'')}" aria-label="Tanggal mulai" ${ro}><span class="muted">→</span><input type="date" id="pn-due" value="${esc(t.due||'')}" aria-label="Tenggat" ${ro}>${t.start||t.due?`<button class="icon-btn" data-act="date-clear" aria-label="Hapus tanggal">${I.xs}</button>`:''}</div></div>
        <div class="prop"><label class="pk" for="pn-link">${I.link15}Link brief</label><div class="date-wrap" style="flex-wrap:nowrap"><input class="pv" id="pn-link" value="${esc(t.link||'')}" placeholder="Tempel link Google Drive / Docs" autocomplete="off" ${ro}>${link?`<a class="icon-btn" href="${esc(link)}" target="_blank" rel="noopener noreferrer" data-act="ext" aria-label="Buka link brief">${I.ext}</a>`:''}</div></div>
        <div class="prop"><span class="pk">${I.flag}Prioritas</span><button class="pv" data-act="prio-menu" data-id="${esc(t.id)}"><span class="prio pr-${t.priority||'med'}">${prLabel(t.priority)}</span></button></div>
        <div class="prop"><span class="pk">${I.folder}Project</span><button class="pv" data-act="proj-menu" data-id="${esc(t.id)}">${p?esc(p.emoji||'📁')+' '+esc(p.name):'<span class="muted">Kosong</span>'}</button></div>
        <div class="prop"><label class="pk" for="pn-tags">${I.tag}Tag</label><input class="pv" id="pn-tags" value="${esc((t.tags||[]).join(', '))}" placeholder="mis. Dadakan, pisahkan dengan koma" autocomplete="off" ${ro}></div>
      </div>
      ${panelTimeHTML(t)}
      <h3 class="pn-h">Subtask <span>${sd}/${sub.length}</span></h3>
      ${sub.length?`<div class="subbar"><i style="width:${Math.round(sd/sub.length*100)}%"></i></div>`:''}
      <div class="subs">${sub.map(s=>`<div class="subrow ${s.done?'done':''}">
        <input type="checkbox" id="sub-${esc(s.id)}" data-sid="${esc(s.id)}" class="sub-chk" ${s.done?'checked':''} ${S.readOnly?'disabled':''} aria-label="Selesai">
        <input class="sub-text" data-sid="${esc(s.id)}" value="${esc(s.text)}" aria-label="Subtask" ${ro}>
        <button class="icon-btn" data-act="sub-del" data-sid="${esc(s.id)}" aria-label="Hapus subtask">${I.xs}</button></div>`).join('')}</div>
      ${S.readOnly?'':`<input id="pn-newsub" class="sub-new" placeholder="+ Tambah subtask, lalu tekan Enter" autocomplete="off">`}
      <h3 class="pn-h">Catatan</h3>
      <textarea id="pn-notes" class="pn-notes" placeholder="Tulis brief singkat, arahan, atau hasil rapat…" aria-label="Catatan" ${ro}>${esc(t.notes||'')}</textarea>
      <h3 class="pn-h">Komentar <span>${cm.length}</span></h3>
      <div class="cmts">${cm.map(c=>`<div class="cmt">${avatarOf(c.by)}<div class="cmt-b"><div class="cmt-h"><b>${esc(memberName(c.by))}</b><span class="muted">${rel(c.at)}</span>${!S.readOnly&&(c.by===S.me.id||S.me.canEdit)?`<button class="link-btn" data-act="cmt-del" data-kid="${esc(c.id)}">Hapus</button>`:''}</div><div class="cmt-t">${linkify(c.text)}</div></div></div>`).join('')||'<div class="r-sub">Belum ada komentar.</div>'}</div>
      ${S.readOnly?'':`<div class="cmt-new"><textarea id="pn-cmt" class="input" rows="2" placeholder="Tulis komentar… (Enter untuk kirim)" aria-label="Komentar baru"></textarea><button class="btn-primary" data-act="cmt-send">Kirim</button></div>`}
      <p class="pn-foot">Dibuat ${t.createdBy?'oleh '+esc(memberName(t.createdBy))+', ':''}${fmtDate(t.createdAt)} · Diubah ${rel(t.updatedAt)}</p>
    </div>`;
  autosize($('#pn-title'));autosize($('#pn-notes'));
  const nb=panel.querySelector('.pn-body');if(nb) nb.scrollTop=top;
}
function autosize(el){if(!el) return;el.style.height='auto';el.style.height=el.scrollHeight+'px';}
panel.addEventListener('focusout',()=>{setTimeout(()=>{if(!panel.contains(document.activeElement)&&!panel.hidden) renderPanel();},0);});
function markOpen(){document.querySelectorAll('.card').forEach(c=>c.classList.toggle('is-open',c.dataset.id===S.openId));}
function openTask(id,focusTitle){
  if(S.openId&&S.openId!==id){flush('tasks',S.openId);announce(S.openId);}
  S.openId=id;S.confirmDel=false;renderPanel(true);markOpen();
  if(focusTitle){const el=$('#pn-title');if(el) el.focus();}
}
function closePanel(){if(S.openId){flush('tasks',S.openId);announce(S.openId);}S.openId=null;S.confirmDel=false;renderPanel(true);markOpen();}

/* Dialog edit board & pilihan */
const dlg=$('#dlg');
function openDialog(g){if(S.dlg){S.dlg.tab=g||'board';S.dlg.confirm=null;}else S.dlg={tab:g||'board',confirm:null};renderDialog(true);}
function closeDialog(){flushAll();S.dlg=null;dlg.hidden=true;dlg.innerHTML='';}
function renderDialog(force){
  if(!S.dlg){dlg.hidden=true;return;}
  const a=document.activeElement;
  if(!force&&a&&dlg.contains(a)&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')) return;
  const g=S.dlg.tab;let body='';
  const tabs=[['board','Board',I.board]].concat(Object.keys(GROUPS).map(k=>[k,GROUPS[k].l,k==='team'?I.users:k==='creative'?I.image:I.layers]));
  if(g==='board'){
    const lock=S.readOnly||!S.me.canEdit,b=S.meta.board||{},cs=cols();
    body=`${lock?'<p class="dlg-note">Hanya admin yang bisa mengubah board.</p>':''}
      <div class="field"><label for="dlg-bname">Nama board</label><input class="input" id="dlg-bname" value="${esc(b.name||'')}" placeholder="mis. MARKETING ALL TASK" maxlength="80" ${lock?'readonly':''}></div>
      <div class="field" style="margin-top:10px"><label for="dlg-bdesc">Deskripsi</label><input class="input" id="dlg-bdesc" value="${esc(b.desc||'')}" placeholder="mis. Efficiently organize and manage creative projects." maxlength="200" ${lock?'readonly':''}></div>
      <h3 class="dlg-sub">Kolom board</h3>
      <p class="dlg-note">Pilih <b>tim</b> tiap kolom: saat task masuk, anggota tim itu dapat notifikasi dan menerima task, lalu timer tahap berjalan. Kolom jenis <b>Selesai</b> tidak punya timer.</p>
      ${cs.map((c,i)=>{const n=allTasks().filter(t=>tStatus(t)===c.id).length;
        if(S.dlg.confirm===c.id){const tgt=cs[i-1]||cs[i+1];return `<div class="opt-row confirm-row"><span class="grow">Hapus kolom “${esc(c.label)}”?${n&&tgt?` ${n} task dipindah ke ${esc(tgt.label)}.`:''}</span><button class="btn-danger" data-act="col-del-yes" data-cid="${esc(c.id)}">Hapus</button><button class="btn" data-act="col-del-no">Batal</button></div>`;}
        return `<div class="opt-row c-${esc(c.color||'gray')}">
          <button class="sw-btn" data-act="${lock?'':'col-color'}" data-cid="${esc(c.id)}" aria-label="Ganti warna ${esc(c.label)}"><span class="sw"></span></button>
          <input class="opt-name col-name" data-cid="${esc(c.id)}" value="${esc(c.label)}" aria-label="Nama kolom" maxlength="60" ${lock?'readonly':''}>
          ${c.kind==='done'?'':`<button class="cell-btn" data-act="${lock?'':'col-teams'}" data-cid="${esc(c.id)}" aria-label="Tim yang menerima">${teamChips(stageTeams(c))||'<span class="badge">+ Tim</span>'}</button>`}
          <button class="cell-btn" data-act="${lock?'':'col-kind'}" data-cid="${esc(c.id)}" aria-label="Jenis kolom"><span class="badge">${esc((KINDS.find(k=>k.k===c.kind)||KINDS[0]).l)}</span></button>
          <span class="opt-count">${n} task</span>
          ${lock?'':`<button class="icon-btn" data-act="col-move" data-cid="${esc(c.id)}" data-dir="-1" aria-label="Geser ke kiri" ${i===0?'disabled':''}>${I.up}</button>
          <button class="icon-btn" data-act="col-move" data-cid="${esc(c.id)}" data-dir="1" aria-label="Geser ke kanan" ${i===cs.length-1?'disabled':''}>${I.down}</button>
          <button class="icon-btn" data-act="col-del" data-cid="${esc(c.id)}" aria-label="Hapus kolom ${esc(c.label)}" ${cs.length<2?'disabled':''}>${I.trash}</button>`}
        </div>`;}).join('')}
      ${lock?'':`<button class="add-row" data-act="col-add">${I.plus}Tambah kolom</button>`}`;
  }else{
    const list=optList(g),field=GROUPS[g].field;
    const usage=id=>allTasks().filter(t=>t[field]===id).length;
    const lock=S.readOnly||(g==='team'&&!S.me.canEdit);
    const ppl=id=>Object.values(S.members).filter(m=>(m.roles||[]).indexOf(id)>=0).length;
    body=`<p class="dlg-note">${lock?'Hanya admin yang bisa mengubah daftar tim.':'Klik kotak warna untuk mengganti warna. Nama bisa langsung diedit.'}</p>
      ${list.map(o=>{const n=usage(o.id);
        if(S.dlg.confirm===o.id) return `<div class="opt-row confirm-row"><span class="grow">Hapus “${esc(o.label||'Tanpa nama')}”?${n?` ${n} task akan jadi kosong di kolom ini.`:''}</span><button class="btn-danger" data-act="opt-del-yes" data-oid="${esc(o.id)}">Hapus</button><button class="btn" data-act="opt-del-no">Batal</button></div>`;
        return `<div class="opt-row c-${esc(o.color||'gray')}">
          <button class="sw-btn" data-act="${lock?'':'opt-color'}" data-oid="${esc(o.id)}" aria-label="Ganti warna ${esc(o.label)}"><span class="sw"></span></button>
          <input class="opt-name" data-oid="${esc(o.id)}" value="${esc(o.label||'')}" placeholder="Nama pilihan" aria-label="Nama pilihan" ${lock?'readonly':''}>
          <span class="opt-preview"><span class="opt">${esc(o.label||'Tanpa nama')}</span></span>
          <span class="opt-count">${g==='team'?ppl(o.id)+' orang · ':''}${n} task</span>
          ${lock?'':`<button class="icon-btn" data-act="opt-del" data-oid="${esc(o.id)}" aria-label="Hapus ${esc(o.label)}">${I.trash}</button>`}
        </div>`;}).join('')||'<div class="empty-line">Belum ada pilihan.</div>'}
      ${lock?'':`<button class="add-row" data-act="opt-add" data-g="${g}">${I.plus}Tambah pilihan</button>`}`;
  }
  dlg.hidden=false;
  dlg.innerHTML=`<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
    <div class="dlg-h"><h2 id="dlg-t">Edit board & pilihan</h2><button class="icon-btn" data-act="dlg-close" aria-label="Tutup">${I.x}</button></div>
    <div class="tabs" role="tablist">${tabs.map(x=>`<button class="tab ${g===x[0]?'on':''}" data-act="dlg-tab" data-g="${x[0]}" role="tab" aria-selected="${g===x[0]}">${x[2]}${x[1]}</button>`).join('')}</div>
    <div class="dlg-body">${body}</div></div>`;
}
function createOption(g,label){
  const id=uid('o'),list=optList(g),maxO=list.reduce((m,o)=>Math.max(m,o.order||0),0);
  return createDoc('options',id,{group:g,label:label,color:nextColor(list.length),order:maxO+1,createdAt:Date.now()})?id:null;
}
function deleteOption(oid){
  const o=S.options[oid];if(!o) return;
  const field=GROUPS[o.group]?GROUPS[o.group].field:null;
  if(!deleteDoc('options',oid)) return;
  if(field) allTasks().filter(t=>t[field]===oid).forEach(t=>patchDoc('tasks',t.id,{[field]:''}));
  Object.keys(S.f).forEach(g=>{if(S.f[g]===oid) S.f[g]='';});
  if(o.group==='team'&&S.me.canEdit) Object.keys(S.members).forEach(mid=>{const r=S.members[mid].roles||[];if(r.indexOf(oid)>=0) patchDoc('members',mid,{roles:r.filter(x=>x!==oid)});});
}
function patchMeta(p){
  if(!S.me.canEdit||!canWrite()) return;
  if(!S.meta.board){createDoc('meta','board',Object.assign({name:'',desc:''},p));renderSidebar();return;}
  patchSoon('meta','board',p,'side');
}
function addColumn(inline){
  if(!S.me.canEdit||!canWrite()) return;
  ensureCols();
  const cs=cols(),id=uid('c'),maxO=cs.reduce((m,c)=>Math.max(m,c.order||0),0);
  if(!createDoc('columns',id,{label:'Kolom baru',color:nextColor(cs.length),kind:'active',order:maxO+1})) return;
  if(inline){S.colEdit=id;renderContent();}
  if(S.dlg){renderDialog(true);const el=dlg.querySelector('.col-name[data-cid="'+id+'"]');if(el){el.focus();el.select();}}
}
function moveColumn(cid,dir){
  ensureCols();const cs=cols(),i=cs.findIndex(c=>c.id===cid),j=i+dir;if(i<0||j<0||j>=cs.length) return;
  const a=cs[i],b=cs[j],oa=a.order||i+1,ob=b.order||j+1;
  patchDoc('columns',a.id,{order:ob===oa?oa+dir:ob});patchDoc('columns',b.id,{order:oa});
  renderAll();renderDialog(true);
}
function deleteColumn(cid){
  ensureCols();const cs=cols();if(cs.length<2) return;
  const i=cs.findIndex(c=>c.id===cid);if(i<0) return;const tgt=cs[i-1]||cs[i+1];
  allTasks().filter(t=>tStatus(t)===cid).forEach(t=>patchDoc('tasks',t.id,statusPatch(t,tgt.id)));
  deleteDoc('columns',cid);
}
function colColorMenu(anchor,cid){
  ensureCols();const c=S.columns[cid];if(!c) return;
  const items=COLORS.map(x=>({k:x.k,sel:x.k===(c.color||'gray'),html:`<span class="sw c-${x.k}"></span><span>${x.l}</span>`}));
  openMenu(anchor,items,i=>{patchDoc('columns',cid,{color:items[i].k});renderAll();renderDialog(true);},{title:'Warna kolom'});
}
function colTeamsMenu(anchor,cid){
  if(!S.me.canEdit||S.readOnly) return;
  ensureCols();const c=S.columns[cid];if(!c) return;
  const items=optList('team').map(o=>Object.assign(optItem(o,null),{sel:stageTeams(c).indexOf(o.id)>=0}));
  if(!items.length){toast('Belum ada tim. Buat dulu di Edit board → Tim.');return;}
  openMenu(anchor,items,(i,on)=>{const cur=stageTeams(S.columns[cid]).slice(),k=items[i].k;const next=on?(cur.indexOf(k)>=0?cur:cur.concat([k])):cur.filter(x=>x!==k);patchDoc('columns',cid,{teams:next});renderAll();renderDialog(true);},{title:'Tim yang menerima task di '+c.label,multi:true});
}
function colKindMenu(anchor,cid){
  ensureCols();const c=S.columns[cid];if(!c) return;
  const items=KINDS.map(k=>({k:k.k,sel:k.k===(c.kind||'active'),html:`<span style="display:flex;flex-direction:column;gap:1px"><b style="font-weight:500">${k.l}</b><span class="mi-d">${k.d}</span></span>`}));
  openMenu(anchor,items,i=>{patchDoc('columns',cid,{kind:items[i].k});renderAll();renderDialog(true);},{title:'Jenis kolom'});
}

/* ---------- Aksi task ---------- */
function setStatus(id,k){const t=S.tasks[id];if(!t||tStatus(t)===k) return;patchDoc('tasks',id,statusPatch(t,k));notifyMove(S.tasks[id]);renderAll();}
function toggleDone(id){const t=S.tasks[id];if(!t) return;setStatus(id,isDone(t)?firstCol().id:firstCol('done').id);}
function newTask(o){
  o=o||{};const r=S.route,now=Date.now(),id=uid('t');
  const st=o.status&&cols().some(c=>c.id===o.status)?o.status:firstCol().id;
  const meH=r.page==='mine'&&S.mode==='db'&&S.me.id;
  const t={title:'',icon:'',status:st,priority:'med',projectId:r.page==='project'?r.id:'',start:'',due:o.due||(r.page==='today'?todayISO():''),
    handlers:meH?[S.me.id]:[],names:[],stages:{[st]:{enteredAt:now}},team:'',creativeType:'',contentType:'',link:'',tags:[],notes:'',subtasks:[],
    order:now,createdAt:now,updatedAt:now,createdBy:S.mode==='db'&&S.me.id?S.me.id:'',doneAt:kindOf(st)==='done'?now:null,
    statusSince:now,statusLog:[{s:st,at:now,by:S.me.id||''}],events:[]};
  if(!createDoc('tasks',id,t)) return;
  renderSidebar();renderMain();openTask(id,true);
}
function newProject(){
  const id=uid('p'),now=Date.now(),maxO=projList().reduce((m,p)=>Math.max(m,p.order||0),0);
  if(!createDoc('projects',id,{name:'',emoji:'📁',order:maxO+1,createdAt:now})) return;
  document.body.classList.remove('side-open');location.hash='#p-'+id;
  setTimeout(()=>{const el=$('#ptitle');if(el) el.focus();},60);
}
function moveTask(id,status,ids,idx){
  const t=S.tasks[id];if(!t) return;
  const prev=S.tasks[ids[idx-1]],next=S.tasks[ids[idx]];let order;
  if(prev&&next) order=((prev.order||0)+(next.order||0))/2;else if(prev) order=(prev.order||0)+1000;else if(next) order=(next.order||0)-1000;else order=Date.now();
  const moved=tStatus(t)!==status;
  patchDoc('tasks',id,moved?statusPatch(t,status,{order:order}):{order:order,updatedAt:Date.now()});if(moved) notifyMove(S.tasks[id]);renderAll();
}
function deleteProject(id){allTasks().filter(t=>t.projectId===id).forEach(t=>patchDoc('tasks',t.id,{projectId:''}));deleteDoc('projects',id);location.hash='#home';renderAll();}
function toggleHandler(t,k,on){
  const now=Date.now(),p={updatedAt:now,assigneeId:'',assignee:''};
  let hs=hIds(t),ns=hNames(t);
  if(k.indexOf('m:')===0){const mid=k.slice(2);
    if(on&&hs.indexOf(mid)<0){hs=hs.concat([mid]);p.events=evts(t,{t:'assign',to:mid});if((t.title||'').trim()&&t.announced) notify([mid],{kind:'assigned',taskId:t.id,col:tStatus(t),text:`${memberName(S.me.id)} menugaskanmu di ${ttl(t)} (${colLabel(t.status)}).`});const roles=(S.members[mid]&&S.members[mid].roles)||[];if(!t.team&&roles.length===1)p.team=roles[0];}
    else if(!on){hs=hs.filter(x=>x!==mid);p.events=evts(t,{t:'unassign',to:mid});const a=accOf(t)[mid];if(a&&a.start)p.acc={[mid]:{at:a.at,start:null,spent:(a.spent||0)+(now-a.start)}};}
  }else{const n=k.slice(2);ns=on?(ns.indexOf(n)<0?ns.concat([n]):ns):ns.filter(x=>x!==n);}
  p.handlers=hs;p.names=ns;
  patchDoc('tasks',t.id,p);renderAll();
}
function createSample(){
  if(!canWrite()) return;
  const td=todayISO(),now=Date.now(),OP={};
  if(!Object.keys(S.columns).length||S.mode==='local'){if(!Object.keys(S.columns).length) ensureCols();}
  [['team',[['Admin','red'],['Production','orange'],['Edukator','blue'],['Content','green'],['Ads','purple'],['Editor','pink'],['Reviewer','yellow']]],
   ['creative',[['Image','blue'],['Image Ads','purple'],['Video Long','red'],['Video Short','pink'],['Video Ads','orange'],['Footage','brown'],['Script','green'],['Carousel Image','green']]],
   ['content',[['Evergreen','green'],['Trending','orange'],['Promo','red'],['Edukasi','blue'],['Seasonal','yellow'],['Dadakan','red']]]].forEach(gr=>{
    if(optList(gr[0]).length){optList(gr[0]).forEach(o=>{OP[o.label]=o.id;});return;}
    gr[1].forEach((x,i)=>{const id=uid('o');OP[x[0]]=id;createDoc('options',id,{group:gr[0],label:x[0],color:x[1],order:i+1,createdAt:now});});
  });
  if(!S.meta.board) createDoc('meta','board',{name:'MARKETING ALL TASK',desc:'Efficiently organize and manage creative projects.'});
  const T=[
    ['🎬','(Video Ads) Week 2 & 3 - Ads Video Request','script',-2,2,['Bida','Edwin','Alif'],'Video Ads','Promo','Ads'],
    ['✍️','All sosmed - bollinger bands + fibonacci','script',-1,0,['Risyad'],'Script','Edukasi','Content'],
    ['⚪','(Tiktok) Harami (belum VO)','footage',-1,-1,['Tiara','Rudy'],'Video Short','Evergreen','Production'],
    ['⚪','(Tiktok) Triple Top (belum VO)','footage',0,1,['Tiara'],'Video Short','Evergreen','Production'],
    ['🎬','(Ads Video) Indikator TDM & Double Z','production',-20,2,['Bida','Alif','Zikri'],'Video Ads','Promo','Editor'],
    ['📸','(Ads Image) Tips Memilih Broker Gold','production',-3,3,['Ferry','Bramantya'],'Image Ads','Promo','Ads'],
    ['🔴','(Youtube) Post Community 17 November','review',-2,-1,['Devanie'],'Carousel Image','Dadakan','Content'],
    ['🟣','Carousel : LOT dijelasin ala anak tongkrongan','review',-1,-1,['Cinta','Bayu'],'Carousel Image','Edukasi','Edukator'],
    ['⚪','(Tiktok) Remake: Chart Pattern','done',-5,-1,['Tiara','Zikri'],'Video Short','Evergreen','Editor'],
    ['🟣','Series team edukator : VIP','done',-2,-2,['Cinta','Zikri'],'Video Short','Dadakan','Edukator']
  ];
  T.forEach((x,i)=>{const st=x[2];createDoc('tasks',uid('t'),{title:x[1],icon:x[0],status:st,priority:'med',projectId:'',start:addDays(td,x[3]),due:addDays(td,x[4]),handlers:[],names:x[5],acc:{},
    creativeType:OP[x[6]]||'',contentType:OP[x[7]]||'',team:OP[x[8]]||'',link:'https://drive.google.com/drive/folders/contoh-brief',tags:[],notes:'',subtasks:[],order:now+i,createdAt:now-86400000*3,updatedAt:now,
    doneAt:kindOf(st)==='done'?now-86400000:null,statusSince:now-86400000*(i%5+1),statusLog:[{s:st,at:now-86400000*(i%5+1),by:''}],events:[]});});
  renderAll();toast('Data contoh ditambahkan. Silakan ubah atau hapus sesukamu.');
}

/* ---------- Menu popover ---------- */
const pop=$('#pop');let menuCb=null,menuSt=null;
function menuListHTML(){
  const st=menuSt,qr=(st.q||'').trim(),q=qr.toLowerCase(),s=st.opts.search;
  let h='',shown=0;
  st.items.forEach((it,i)=>{
    if(q&&String(it.l||'').toLowerCase().indexOf(q)<0) return;
    shown++;
    h+=`<button class="mi ${it.danger?'danger':''}" data-i="${i}" role="menuitem">${it.html||esc(it.l)}${it.sel?`<span class="ck">${I.checkS}</span>`:''}</button>`;
  });
  if(s&&s.onCreate&&qr&&!st.items.some(it=>String(it.l||'').toLowerCase()===q)){
    h+=`<button class="mi" data-i="new" role="menuitem">${I.plus}<span>${esc(s.createLabel||'Buat')}</span>${s.color?`<span class="opt c-${s.color}">${esc(qr)}</span>`:`<b>${esc(qr)}</b>`}</button>`;shown++;
  }
  if(!shown) h+=`<div class="pop-h">${s&&s.onCreate?'Ketik nama untuk membuat pilihan baru.':'Tidak ada yang cocok.'}</div>`;
  return h;
}
function openMenu(anchor,items,cb,opts){
  opts=opts||{};menuCb=cb;menuSt={items:items,opts:opts,q:''};
  pop.className='pop'+(opts.grid?' grid':'');
  const ph=opts.search?(opts.search.placeholder||'Cari…'):'';
  pop.innerHTML=(opts.title?`<div class="pop-h">${esc(opts.title)}</div>`:'')
    +(opts.search?`<input class="pop-q" id="pop-q" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off">`:'')
    +`<div class="pop-list">${menuListHTML()}</div>`
    +(opts.footer?`<div class="pop-sep"></div><button class="mi" data-i="foot" role="menuitem">${opts.footer.html}</button>`:'');
  pop.hidden=false;
  if(window.innerWidth<640){pop.classList.add('sheet');pop.style.left='';pop.style.top='';}
  else{
    const r=anchor.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
    let x=Math.min(Math.max(8,r.left),window.innerWidth-w-8),y=r.bottom+4;
    if(y+h>window.innerHeight-8) y=Math.max(8,r.top-h-4);
    pop.style.left=x+'px';pop.style.top=y+'px';
  }
  const qi=$('#pop-q');
  if(qi&&window.innerWidth>=640) qi.focus({preventScroll:true});
  else{const f=pop.querySelector('.mi');if(f) f.focus({preventScroll:true});}
}
function menuPick(i){
  const st=menuSt,cb=menuCb;if(!st) return;
  if(st.opts.multi&&i!=='new'&&i!=='foot'){const it=st.items[+i];it.sel=!it.sel;if(cb) cb(+i,it.sel);if(menuSt===st) pop.querySelector('.pop-list').innerHTML=menuListHTML();return;}
  closeMenu();
  if(i==='new'){st.opts.search.onCreate(st.q.trim());return;}
  if(i==='foot'){st.opts.footer.onClick();return;}
  if(cb) cb(+i);
}
function closeMenu(){pop.hidden=true;menuCb=null;menuSt=null;}
function statusItems(cur){return cols().map(c=>({k:c.id,l:c.label,sel:c.id===cur,html:colPill(c.id)}));}
function prioItems(cur){return PRIOS.map(s=>({k:s.k,sel:s.k===cur,html:`<span class="prio pr-${s.k}">${s.l}</span>`}));}
function projItems(cur){return [{k:'',sel:!cur,html:'<span class="muted">Tanpa project</span>'}].concat(projList().map(p=>({k:p.id,sel:p.id===cur,html:`<span>${esc(p.emoji||'📁')}</span><span>${p.name?esc(p.name):'Tanpa nama'}</span>`})));}

/* date picker sel tabel */
const dp=$('#dp');
function openDate(anchor,id){
  const t=S.tasks[id];if(!t||!canWrite()) return;
  const r=anchor.getBoundingClientRect();dp.style.left=r.left+'px';dp.style.top=r.bottom+'px';
  dp.value=t.due||'';dp.dataset.id=id;
  try{if(typeof dp.showPicker!=='function') throw 0;dp.showPicker();}
  catch(e){openTask(id);setTimeout(()=>{const el=$('#pn-due');if(el) el.focus();},30);}
}
dp.addEventListener('change',()=>{const id=dp.dataset.id;if(!id) return;patchDoc('tasks',id,{due:dp.value||'',updatedAt:Date.now()});renderAll();});

let toastT=null;
function toast(msg){const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true;},3800);}

/* ---------- Event ---------- */
document.addEventListener('click',e=>{
  if(e.target.closest('#pop')){const mi=e.target.closest('.mi');if(mi) menuPick(mi.dataset.i);return;}
  if(!pop.hidden) closeMenu();
  if(S.notifOpen&&!e.target.closest('#npane')&&!e.target.closest('#bell')){S.notifOpen=false;renderNotifPane();}
  if(e.target===dlg){closeDialog();return;}
  const a=e.target.closest('[data-act]');if(!a) return;
  const act=a.dataset.act,id=a.dataset.id;
  switch(act){
    case 'ext': case 'nav': document.body.classList.remove('side-open');break;
    case 'side-open': document.body.classList.add('side-open');break;
    case 'side-close': document.body.classList.remove('side-open');break;
    case 'open': if(id) openTask(id);break;
    case 'close-panel': closePanel();break;
    case 'status-menu':{const t=S.tasks[id];if(!t) break;const it=statusItems(tStatus(t));openMenu(a,it,i=>setStatus(id,it[i].k),{title:'Pindah ke kolom'});break;}
    case 'prio-menu':{const t=S.tasks[id];if(!t) break;const it=prioItems(t.priority);openMenu(a,it,i=>{patchDoc('tasks',id,{priority:it[i].k,updatedAt:Date.now()});renderAll();},{title:'Prioritas'});break;}
    case 'proj-menu':{const t=S.tasks[id];if(!t) break;const it=projItems(t.projectId);openMenu(a,it,i=>{patchDoc('tasks',id,{projectId:it[i].k,updatedAt:Date.now()});renderAll();},{title:'Pindahkan ke project'});break;}
    case 'icon-menu':{const t=S.tasks[S.openId];if(!t||S.readOnly) break;const it=TASK_ICONS.map(x=>({html:x,k:x}));openMenu(a,it,i=>{patchDoc('tasks',t.id,{icon:it[i].k,updatedAt:Date.now()});renderAll();},{grid:true,title:'Ikon task',footer:t.icon?{html:I.xs+'<span>Hapus ikon</span>',onClick:()=>{patchDoc('tasks',t.id,{icon:'',updatedAt:Date.now()});renderAll();}}:null});break;}
    case 'handlers-menu':{
      const t=S.tasks[id];if(!t) break;
      const hs=hIds(t),ns=hNames(t);
      const items=memberIds().map(mid=>({k:'m:'+mid,l:memberName(mid),sel:hs.indexOf(mid)>=0,html:`${avatarOf(mid)}<span>${esc(memberName(mid))}</span><span class="card-tags" style="margin-left:4px">${teamChips(S.members[mid].roles)}</span>`}))
        .concat(ns.map(n=>({k:'t:'+n,l:n,sel:true,html:`${initialsAv(n)}<span>${esc(n)}</span><span class="badge">nama saja</span>`})));
      openMenu(a,items,(i,on)=>{const cur=S.tasks[id];if(cur) toggleHandler(cur,items[i].k,on);},{title:'Handle by (boleh lebih dari satu)',multi:true,
        search:{placeholder:S.mode==='db'?'Cari anggota atau ketik nama…':'Ketik nama…',createLabel:'Tambah nama',onCreate:lbl=>{const cur=S.tasks[id];if(cur) toggleHandler(cur,'t:'+lbl.slice(0,60),true);}},
        footer:S.mode==='db'?{html:I.users+'<span>Kelola anggota tim…</span>',onClick:()=>{location.hash='#team';}}:null});
      break;}
    case 'accept-task':{e.stopPropagation();const t=S.tasks[id];if(!t||!(myPending(t)||canJoin(t,S.me.id))) break;
      patchDoc('tasks',id,acceptPatch(t));const nt=S.tasks[id];
      notify(hIds(nt).concat(leadIds(),participants(nt)),{kind:'accepted',taskId:id,col:tStatus(nt),text:`${memberName(S.me.id)} menerima ${ttl(nt)} di ${colLabel(nt.status)}. Timer berjalan.`});
      renderAll();toast('Task diterima. Timer-mu mulai berjalan.');break;}
    case 'decline-task':{e.stopPropagation();const t=S.tasks[id];if(!t) break;const me=S.me.id,c=tStatus(t);
      if(hIds(t).indexOf(me)>=0) patchDoc('tasks',id,{handlers:hIds(t).filter(x=>x!==me),names:hNames(t),assigneeId:'',assignee:'',updatedAt:Date.now(),events:evts(t,{t:'decline',col:c})});
      else patchDoc('tasks',id,{stages:{[c]:{skip:{[me]:true}}},updatedAt:Date.now(),events:evts(t,{t:'skip',col:c})});
      notify(leadIds(),{kind:'declined',taskId:id,col:c,text:`${memberName(me)} menolak ${ttl(t)} di ${colLabel(c)}.`});
      renderAll();toast('Task ditolak. Lead mendapat notifikasi.');break;}
    case 'timer-toggle':{const t=S.tasks[id],u=a.dataset.uid;if(!t||!u||!canTimer(u)) break;const ac=accOf(t)[u];if(!ac||!ac.at) break;patchDoc('tasks',id,timerPatch(t,u,!ac.start));renderAll();break;}
    case 'stage-done':{e.stopPropagation();const t=S.tasks[id];if(!t||!canFinish(t)) break;
      const others=runningAcc(t).filter(u=>u!==S.me.id);
      if(others.length) openMenu(a,[{html:'<span>Ya, selesaikan tahap ini</span>'},{html:'<span>Batal</span>'}],i=>{if(i===0) finishStage(id);},{title:`Timer ${others.map(memberName).join(', ')} masih jalan dan akan dihentikan.`});
      else finishStage(id);
      break;}
    case 'stage-back':{const t=S.tasks[id];if(!t||!canFinish(t)) break;const pv=prevCol(t);if(!pv) break;setStatus(id,pv.id);toast(`Task dikembalikan ke ${pv.label}.`);break;}
    case 'bell': S.notifOpen=!S.notifOpen;renderNotifPane();break;
    case 'notif-close': S.notifOpen=false;renderNotifPane();break;
    case 'notif-readall': Object.values(S.notifs).filter(n=>!n.read).forEach(n=>patchDoc('notifs',n.id,{read:true}));renderBell();renderNotifPane();break;
    case 'notif-open':{const n=S.notifs[a.dataset.nid];if(!n) break;if(!n.read) patchDoc('notifs',n.id,{read:true});S.notifOpen=false;renderBell();renderNotifPane();
      if(n.taskId&&S.tasks[n.taskId]){if(['home','team'].indexOf(S.route.page)>=0) location.hash='#all';openTask(n.taskId);}else toast('Task ini sudah dihapus.');break;}
    case 'inv-role':{const k=a.dataset.oid,i=S.invRoles.indexOf(k);if(i>=0)S.invRoles.splice(i,1);else S.invRoles.push(k);renderMain();break;}
    case 'invite-add':{
      const em=String(S.invEmail||'').trim().toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){toast('Tulis email yang benar dulu, mis. nama@gmail.com.');const el=$('#inv-email');if(el) el.focus();break;}
      if(createDoc('invites',invKey(em),{email:em,name:String(S.invName||'').trim().slice(0,60),roles:S.invRoles.slice(0,10),by:S.me.id||'',at:Date.now()})){
        toast(`Undangan untuk ${em} disimpan. Jangan lupa tambahkan email ini di Cloudflare Access.`);S.invEmail='';S.invName='';S.invRoles=[];renderMain();}
      break;}
    case 'invite-del': deleteDoc('invites',a.dataset.iid);renderMain();break;
    case 'col-teams': colTeamsMenu(a,a.dataset.cid);break;
    case 'opt-menu':{
      const g=a.dataset.g,t=S.tasks[id];if(!t||!GROUPS[g]) break;const field=GROUPS[g].field;const noCreate=g==='team'&&!S.me.canEdit;
      const items=[{k:'',sel:!S.options[t[field]],html:'<span class="muted">Kosong</span>'}].concat(optList(g).map(o=>optItem(o,t[field])));
      openMenu(a,items,i=>{patchDoc('tasks',id,{[field]:items[i].k,updatedAt:Date.now()});renderAll();},{title:GROUPS[g].l,
        search:{placeholder:noCreate?'Cari tim…':'Cari atau ketik pilihan baru…',color:nextColor(optList(g).length),onCreate:noCreate?null:lbl=>{const oid=createOption(g,lbl);if(oid){patchDoc('tasks',id,{[field]:oid,updatedAt:Date.now()});renderAll();}}},
        footer:{html:I.layers+'<span>Atur pilihan & warna…</span>',onClick:()=>openDialog(g)}});
      break;}
    case 'opt-filter':{
      const g=a.dataset.g;
      const items=[{k:'',sel:!S.f[g],html:'<span>Semua</span>'}].concat(optList(g).map(o=>optItem(o,S.f[g]))).concat([{k:'__none',sel:S.f[g]==='__none',html:`<span class="muted">${GROUPS[g].none}</span>`}]);
      openMenu(a,items,i=>{S.f[g]=items[i].k;renderMain();},{title:'Filter '+GROUPS[g].l,search:optList(g).length>7?{placeholder:'Cari…'}:null,footer:{html:I.layers+'<span>Atur pilihan & warna…</span>',onClick:()=>openDialog(g)}});
      break;}
    case 'person-filter':{
      const ppl=peopleList();
      const items=[{k:'',sel:!S.person,html:'<span>Semua orang</span>'}].concat(ppl.map(p=>({k:p.k,l:p.label,sel:S.person===p.k,html:`${p.av}<span>${esc(p.label)}</span>`}))).concat([{k:'__none',sel:S.person==='__none',html:'<span class="muted">Tanpa handler</span>'}]);
      openMenu(a,items,i=>{S.person=items[i].k;renderMain();},{title:'Filter orang',search:ppl.length>7?{placeholder:'Cari nama…'}:null});
      break;}
    case 'prio-filter':{const it=[{k:'',sel:!S.prio,l:'Semua prioritas'}].concat(prioItems(S.prio));openMenu(a,it,i=>{S.prio=it[i].k;renderMain();},{title:'Tampilkan prioritas'});break;}
    case 'reset-filter': S.person=S.prio='';S.f={team:'',creative:'',content:''};renderMain();break;
    case 'hide-done': S.hideDone=!S.hideDone;renderMain();break;
    case 'date': openDate(a,id);break;
    case 'date-clear':{if(S.openId){patchDoc('tasks',S.openId,{start:'',due:'',updatedAt:Date.now()});renderAll();renderPanel(true);}break;}
    case 'new-task': newTask({status:a.dataset.status,due:a.dataset.due});break;
    case 'new-project': newProject();break;
    case 'toggle-done': e.stopPropagation();toggleDone(id);break;
    case 'sample': createSample();break;
    case 'view': S.view=a.dataset.v;lsSet(LS_VIEW,S.view);renderMain();break;
    case 'sort':{const k=a.dataset.k;if(S.sort.key===k) S.sort.dir*=-1;else S.sort={key:k,dir:1};renderContent();break;}
    case 'cal-prev': case 'cal-next':{const c=S.cal;const d=new Date(c.y,c.m+(act==='cal-next'?1:-1),1);c.y=d.getFullYear();c.m=d.getMonth();renderContent();break;}
    case 'cal-today':{const d=new Date();S.cal={y:d.getFullYear(),m:d.getMonth(),sel:todayISO()};renderContent();break;}
    case 'cal-day':{const ds=a.dataset.date;S.cal.sel=ds;const d=parseISO(ds);if(d.getMonth()!==S.cal.m){S.cal.y=d.getFullYear();S.cal.m=d.getMonth();}renderContent();break;}
    case 'pick-emoji':{if(S.readOnly) break;const pid=S.route.id;const it=EMOJIS.map(x=>({html:x,k:x}));openMenu(a,it,i=>{patchDoc('projects',pid,{emoji:it[i].k});renderAll();},{grid:true,title:'Ikon project'});break;}
    case 'proj-more':{const pid=S.route.id;openMenu(a,[{danger:true,html:I.trash+'<span>Hapus project…</span>'}],()=>{
        const p=S.projects[pid],n=allTasks().filter(t=>t.projectId===pid).length;
        openMenu(a,[{danger:true,html:`<span>Ya, hapus “${esc(p&&p.name||'Tanpa nama')}”</span>`},{html:'<span>Batal</span>'}],i=>{if(i===0) deleteProject(pid);},{title:n?`${n} task di dalamnya tetap ada, tanpa project.`:'Project ini kosong.'});
      });break;}
    case 'col-menu':{
      const cid=a.dataset.cid,cs=cols(),i=cs.findIndex(c=>c.id===cid);
      const items=[{k:'rename',html:I.edit+'<span>Ganti nama</span>'},{k:'color',html:'<span class="sw c-'+esc((cs[i]||{}).color||'gray')+'"></span><span>Ganti warna</span>'},{k:'teams',html:I.users+'<span>Tim yang menerima</span>'},{k:'kind',html:I.clock+'<span>Jenis kolom</span>'},
        {k:'left',html:I.left+'<span>Geser ke kiri</span>'},{k:'right',html:I.right+'<span>Geser ke kanan</span>'},{k:'add',html:I.plus+'<span>Tambah kolom baru</span>'},{k:'del',danger:true,html:I.trash+'<span>Hapus kolom…</span>'}];
      openMenu(a,items,j=>{const k=items[j].k;
        if(k==='rename'){ensureCols();S.colEdit=cid;renderContent();}
        else if(k==='color') colColorMenu(a,cid);
        else if(k==='kind') colKindMenu(a,cid);
        else if(k==='teams') colTeamsMenu(a,cid);
        else if(k==='left') moveColumn(cid,-1);
        else if(k==='right') moveColumn(cid,1);
        else if(k==='add') addColumn(true);
        else if(k==='del'){if(cs.length<2){toast('Board perlu minimal satu kolom.');return;}const n=allTasks().filter(t=>tStatus(t)===cid).length,tgt=cs[i-1]||cs[i+1];
          openMenu(a,[{danger:true,html:`<span>Ya, hapus “${esc(cs[i].label)}”</span>`},{html:'<span>Batal</span>'}],x=>{if(x===0){deleteColumn(cid);renderAll();}},{title:n?`${n} task akan dipindah ke ${tgt.label}.`:'Kolom ini kosong.'});}
      },{title:(cs[i]||{}).label||'Kolom'});
      break;}
    case 'col-add': addColumn(a.dataset.inline==='1');break;
    case 'col-color': colColorMenu(a,a.dataset.cid);break;
    case 'col-kind': colKindMenu(a,a.dataset.cid);break;
    case 'col-move': moveColumn(a.dataset.cid,+a.dataset.dir);break;
    case 'col-del': if(cols().length>1){S.dlg.confirm=a.dataset.cid;renderDialog(true);}break;
    case 'col-del-no': S.dlg.confirm=null;renderDialog(true);break;
    case 'col-del-yes': deleteColumn(a.dataset.cid);S.dlg.confirm=null;renderAll();renderDialog(true);break;
    case 'open-dlg': document.body.classList.remove('side-open');openDialog(a.dataset.g||'board');break;
    case 'dlg-close': closeDialog();break;
    case 'dlg-tab': flushAll();S.dlg.tab=a.dataset.g;S.dlg.confirm=null;renderDialog(true);break;
    case 'opt-add':{const oid=createOption(a.dataset.g,'Pilihan baru');if(oid){renderDialog(true);scheduleRender();const el=dlg.querySelector('.opt-name[data-oid="'+oid+'"]');if(el){el.focus();el.select();}}break;}
    case 'opt-color':{const oid=a.dataset.oid,o=S.options[oid];if(!o||S.readOnly) break;
      const items=COLORS.map(c=>({k:c.k,sel:c.k===(o.color||'gray'),html:`<span class="sw c-${c.k}"></span><span>${c.l}</span>`}));
      openMenu(a,items,i=>{patchDoc('options',oid,{color:items[i].k});renderAll();renderDialog(true);},{title:'Warna'});break;}
    case 'opt-del': S.dlg.confirm=a.dataset.oid;renderDialog(true);break;
    case 'opt-del-no': S.dlg.confirm=null;renderDialog(true);break;
    case 'opt-del-yes': deleteOption(a.dataset.oid);S.dlg.confirm=null;renderAll();renderDialog(true);break;
    case 'team-filter': S.f.team=a.dataset.oid;location.hash='#all';break;
    case 'go-person': S.person=a.dataset.name||'';if(location.hash==='#all') renderAll();else location.hash='#all';break;
    case 'req-accept': acceptReq(a.dataset.uid);break;
    case 'req-reject': deleteDoc('requests',a.dataset.uid);refresh();toast('Permintaan ditolak.');break;
    case 'req-cancel': deleteDoc('requests',S.me.id);refresh();break;
    case 'mem-roles':{
      const mid=a.dataset.uid,m=S.members[mid];if(!m) break;
      const items=optList('team').map(o=>Object.assign(optItem(o,null),{sel:(m.roles||[]).indexOf(o.id)>=0}));
      openMenu(a,items,(i,on)=>{const cur=(S.members[mid]&&S.members[mid].roles)||[];const k=items[i].k;const next=on?(cur.indexOf(k)>=0?cur:cur.concat([k])):cur.filter(x=>x!==k);patchDoc('members',mid,{roles:next});renderSidebar();scheduleRender();},
        {title:'Tim (boleh lebih dari satu)',multi:true,footer:{html:I.layers+'<span>Atur daftar tim…</span>',onClick:()=>openDialog('team')}});
      break;}
    case 'mem-remove': S.memConfirm=a.dataset.uid;renderMain();break;
    case 'mem-remove-no': S.memConfirm=null;renderMain();break;
    case 'mem-remove-yes': deleteDoc('members',a.dataset.uid);S.memConfirm=null;refresh();toast('Anggota dikeluarkan dari tim.');break;
    case 'join-role':{const k=a.dataset.oid,i=S.joinRoles.indexOf(k);if(i>=0)S.joinRoles.splice(i,1);else S.joinRoles.push(k);renderGate(true);break;}
    case 'join-send': sendJoin();break;
    case 'del-task': S.confirmDel=true;renderPanel(true);break;
    case 'del-no': S.confirmDel=false;renderPanel(true);break;
    case 'del-yes':{const tid=S.openId;S.openId=null;S.confirmDel=false;commentsOf(tid).forEach(c=>deleteDoc('comments',c.id));deleteDoc('tasks',tid);renderAll();toast('Task dihapus.');break;}
    case 'sub-del':{const t=S.tasks[S.openId];if(!t) break;patchDoc('tasks',t.id,{subtasks:(t.subtasks||[]).filter(s=>s.id!==a.dataset.sid),updatedAt:Date.now()});renderPanel(true);scheduleRender();break;}
    case 'cmt-send': sendComment();break;
    case 'cmt-del': deleteDoc('comments',a.dataset.kid);renderPanel(true);scheduleRender();break;
  }
});
function sendComment(){
  const el=$('#pn-cmt'),t=S.tasks[S.openId];if(!el||!t) return;
  const v=el.value.trim();if(!v) return;
  if(createDoc('comments',uid('k'),{taskId:t.id,text:v.slice(0,2000),by:S.me.id||'',at:Date.now()})){
    notify(hIds(t).concat(allParticipants(t),[t.createdBy]),{kind:'comment',taskId:t.id,col:tStatus(t),text:`${memberName(S.me.id)} berkomentar di ${ttl(t)}: ${v.slice(0,90)}`});el.value='';renderPanel(true);scheduleRender();const sc=panel.querySelector('.pn-body');if(sc) sc.scrollTop=sc.scrollHeight;}
}
document.addEventListener('input',e=>{
  const el=e.target,id=S.openId;
  if(el.id==='pop-q'&&menuSt){menuSt.q=el.value;pop.querySelector('.pop-list').innerHTML=menuListHTML();return;}
  if(el.id==='inv-email'){S.invEmail=el.value;return;}
  if(el.id==='inv-name'){S.invName=el.value;return;}
  if(el.id==='join-name'){S.joinName=el.value;return;}
  if(el.id==='join-note'){S.joinNote=el.value;return;}
  if(el.classList&&el.classList.contains('mem-nick')){patchSoon('members',el.dataset.uid,{nickname:el.value.slice(0,60)},'side');return;}
  if(el.classList&&el.classList.contains('opt-name')&&el.dataset.oid){patchSoon('options',el.dataset.oid,{label:el.value});const pv=el.parentNode.querySelector('.opt');if(pv) pv.textContent=el.value||'Tanpa nama';return;}
  if(el.classList&&(el.classList.contains('col-name')||el.classList.contains('col-name-input'))){ensureCols();patchSoon('columns',el.dataset.cid,{label:el.value.slice(0,60)},el.classList.contains('col-name')?undefined:'none');return;}
  if(el.id==='btitle'||el.id==='dlg-bname'){patchMeta({name:el.value.slice(0,80)});$('#crumb').textContent=crumbText();return;}
  if(el.id==='bdesc'||el.id==='dlg-bdesc'){patchMeta({desc:el.value.slice(0,200)});return;}
  if(el.id==='q'){S.q=el.value;renderContent();return;}
  if(el.id==='ptitle'){patchSoon('projects',S.route.id,{name:el.value},'side');$('#crumb').textContent=crumbText();return;}
  if(!id||!panel.contains(el)) return;
  if(el.id==='pn-title'){autosize(el);patchSoon('tasks',id,{title:el.value.replace(/\n/g,' ')});}
  else if(el.id==='pn-notes'){autosize(el);patchSoon('tasks',id,{notes:el.value});}
  else if(el.id==='pn-link'){patchSoon('tasks',id,{link:el.value.trim().slice(0,600)});}
  else if(el.id==='pn-tags'){patchSoon('tasks',id,{tags:el.value.split(',').map(s=>s.trim()).filter(Boolean)});}
  else if(el.classList.contains('sub-text')){const t=S.tasks[id];const subs=(t.subtasks||[]).map(s=>s.id===el.dataset.sid?Object.assign({},s,{text:el.value}):s);patchSoon('tasks',id,{subtasks:subs});}
});
document.addEventListener('change',e=>{
  const el=e.target,id=S.openId;if(!id||!panel.contains(el)) return;
  if(el.id==='pn-due'||el.id==='pn-start'){const k=el.id==='pn-due'?'due':'start';patchDoc('tasks',id,{[k]:el.value||'',updatedAt:Date.now()});renderAll();renderPanel(true);}
  else if(el.id==='pn-link'){flush('tasks',id);renderPanel(true);}
  else if(el.classList.contains('sub-chk')){flush('tasks',id);const t=S.tasks[id];const subs=(t.subtasks||[]).map(s=>s.id===el.dataset.sid?Object.assign({},s,{done:el.checked}):s);patchDoc('tasks',id,{subtasks:subs,updatedAt:Date.now()});renderPanel(true);scheduleRender();}
});
document.addEventListener('focusout',e=>{
  const el=e.target;
  if(el.classList&&el.classList.contains('col-name-input')){setTimeout(()=>{if(document.activeElement===el) return;flush('columns',el.dataset.cid);S.colEdit=null;renderContent();},0);}
});
document.addEventListener('keydown',e=>{
  const el=e.target;
  if(e.key==='Escape'){
    if(!pop.hidden){closeMenu();return;}
    if(S.colEdit){S.colEdit=null;renderContent();return;}
    if(S.dlg){closeDialog();return;}
    if(document.body.classList.contains('side-open')){document.body.classList.remove('side-open');return;}
    if(S.confirmDel){S.confirmDel=false;renderPanel(true);return;}
    if(S.openId){closePanel();return;}
  }
  if(el.id==='pop-q'&&e.key==='Enter'&&!e.isComposing&&menuSt){
    e.preventDefault();const q=menuSt.q.trim().toLowerCase();if(!q) return;
    const i=menuSt.items.findIndex(it=>String(it.l||'').toLowerCase()===q);
    if(i>=0){menuPick(i);return;}
    const first=pop.querySelector('.pop-list .mi');if(first) menuPick(first.dataset.i);return;
  }
  if(el.classList&&(el.classList.contains('col-name-input')||el.classList.contains('opt-name')||el.classList.contains('mem-nick'))&&e.key==='Enter'){e.preventDefault();el.blur();return;}
  if((el.id==='inv-email'||el.id==='inv-name')&&e.key==='Enter'){e.preventDefault();const b=document.querySelector('[data-act="invite-add"]');if(b) b.click();return;}
  if(['btitle','bdesc','ptitle'].indexOf(el.id)>=0&&e.key==='Enter'){e.preventDefault();el.blur();return;}
  if((el.id==='join-name'||el.id==='join-note')&&e.key==='Enter'&&!e.isComposing){e.preventDefault();sendJoin();return;}
  if(el.id==='pn-cmt'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendComment();return;}
  if(el.id==='pn-title'&&e.key==='Enter'){e.preventDefault();const n=$('#pn-newsub')||$('#pn-notes');if(n) n.focus();return;}
  if(el.id==='pn-newsub'&&e.key==='Enter'&&!e.isComposing){
    e.preventDefault();const v=el.value.trim();if(!v) return;
    flush('tasks',S.openId);const t=S.tasks[S.openId];if(!t) return;
    patchDoc('tasks',t.id,{subtasks:(t.subtasks||[]).concat([{id:uid('s'),text:v,done:false}]),updatedAt:Date.now()});
    renderPanel(true);scheduleRender();const n=$('#pn-newsub');if(n) n.focus();return;
  }
  if(el.classList&&el.classList.contains('sub-text')){
    if(e.key==='Enter'){e.preventDefault();const n=$('#pn-newsub');if(n) n.focus();return;}
    if(e.key==='Backspace'&&el.value===''){e.preventDefault();flush('tasks',S.openId);const t=S.tasks[S.openId];patchDoc('tasks',t.id,{subtasks:(t.subtasks||[]).filter(s=>s.id!==el.dataset.sid),updatedAt:Date.now()});renderPanel(true);scheduleRender();const n=$('#pn-newsub');if(n) n.focus();return;}
  }
  if((e.key==='Enter'||e.key===' ')&&el.matches&&el.matches('.card,.row,.cal-cell')&&el===document.activeElement){e.preventDefault();el.click();return;}
  const typing=el.tagName==='INPUT'||el.tagName==='TEXTAREA'||el.isContentEditable;
  if(!typing&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(e.key==='n'||e.key==='N')&&!isLoading()&&!S.dlg&&(S.auth==='in'||S.auth==='local')){e.preventDefault();newTask();}
});

/* drag & drop board */
let dragId=null,dropLine=null;
function clearDrop(){if(dropLine&&dropLine.parentNode) dropLine.parentNode.removeChild(dropLine);document.querySelectorAll('.col-body.over').forEach(b=>b.classList.remove('over'));}
function dropIndex(body,y){const cards=[...body.querySelectorAll('.card:not(.dragging)')];let i=0;for(const c of cards){const r=c.getBoundingClientRect();if(y>r.top+r.height/2) i++;else break;}return {i:i,cards:cards};}
document.addEventListener('dragstart',e=>{
  const c=e.target.closest&&e.target.closest('.card');if(!c||S.readOnly) return;
  dragId=c.dataset.id;e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',dragId);}catch(err){}
  requestAnimationFrame(()=>c.classList.add('dragging'));
});
document.addEventListener('dragend',()=>{dragId=null;clearDrop();document.querySelectorAll('.dragging').forEach(x=>x.classList.remove('dragging'));});
document.addEventListener('dragover',e=>{
  if(!dragId) return;const body=e.target.closest('.col-body');if(!body) return;
  e.preventDefault();
  document.querySelectorAll('.col-body.over').forEach(b=>{if(b!==body)b.classList.remove('over');});
  body.classList.add('over');
  const r=dropIndex(body,e.clientY);
  if(!dropLine){dropLine=document.createElement('div');dropLine.className='drop-line';}
  const ref=r.cards[r.i]||body.querySelector('.col-add');
  if(dropLine.nextSibling!==ref||dropLine.parentNode!==body) body.insertBefore(dropLine,ref);
});
document.addEventListener('drop',e=>{
  if(!dragId) return;const body=e.target.closest('.col-body');if(!body) return;
  e.preventDefault();
  const r=dropIndex(body,e.clientY),ids=r.cards.map(c=>c.dataset.id),id=dragId;dragId=null;clearDrop();
  moveTask(id,body.dataset.drop,ids,r.i);
});

/* routing */
function readHash(){
  const h=location.hash.slice(1);
  if(['today','all','home','mine','team'].indexOf(h)>=0) S.route={page:h};
  else if(h.indexOf('p-')===0) S.route={page:'project',id:h.slice(2)};
  else S.route={page:'home'};
}
window.addEventListener('hashchange',()=>{flushAll();readHash();S.q='';S.colEdit=null;renderAll();$('#scroll').scrollTop=0;});
setInterval(()=>{document.querySelectorAll('[data-tick]').forEach(el=>{const b=+el.dataset.base||0,n=+el.dataset.n||0;el.textContent=fmtClock(b+n*Date.now());});},1000);
setInterval(()=>{const ae=document.activeElement;if(!panelTyping()&&!(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))) scheduleRender();},60000);

/* ---------- Mulai ---------- */
readHash();renderAll();
(async function boot(){
  let n=0;
  while(!(window.claude&&typeof window.claude.use==='function')&&n<20){await sleep(100);n++;}
  if(!(window.claude&&typeof window.claude.use==='function')) return startLocal();
  let db=null,u=null;
  try{const r=await Promise.all([window.claude.use('db').catch(()=>null),window.claude.use('user').catch(()=>null)]);db=r[0];u=r[1];}catch(e){}
  if(!db) return startLocal();
  USER=u;
  startDb(db);
  try{
    if(u){const me=await u.me();const cw=await u.can('data.write');
      S.me={id:me.id||null,name:me.name||'',avatarUrl:me.avatarUrl||'',isOwner:!!me.isOwner,canEdit:!!me.canEdit,email:me.email||null,canWrite:cw};}
  }catch(e){}
  S.meReady=true;refresh();startNotifs();
})();
})();
