const $=id=>document.getElementById(id),fa=n=>new Intl.NumberFormat('fa-IR').format(n),today=new Date(),iso=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0'),priorityLabel={high:'ضروری',medium:'مهم',low:'عادی'};
function getTasks(){return JSON.parse(localStorage.getItem('parsManagerTasks')||'[]')}function saveTasks(a){localStorage.setItem('parsManagerTasks',JSON.stringify(a))}
function initDate(){const e=$('todayDate');if(e)e.textContent=new Intl.DateTimeFormat('fa-IR',{weekday:'long',day:'numeric',month:'long'}).format(today)}
function stats(){let a=getTasks(),d=a.filter(x=>x.done).length,t=a.length,p=t?Math.round(d/t*100):0;[['total',t],['completed',d],['pending',t-d],['percent',p+'٪'],['highCount',a.filter(x=>x.priority==='high'&&!x.done).length],['todayCount',a.filter(x=>x.date===iso).length],['rTotal',t],['rDone',d],['rPct',p+'٪']].forEach(([id,v])=>{if($(id))$(id).textContent=typeof v==='number'?fa(v):v});if($('progressBar'))$('progressBar').style.width=p+'%';if($('countLabel'))$('countLabel').textContent=fa(t)+' وظیفه'}
function renderTasks(filter='all',target='taskList'){let a=getTasks(),box=$(target);if(!box)return;a=a.filter(t=>filter==='all'||(filter==='pending'&&!t.done)||(filter==='done'&&t.done)||(filter==='high'&&t.priority==='high')||(filter==='appointment'&&t.kind==='appointment'));a.sort((x,y)=>Number(x.done)-Number(y.done)||({high:0,medium:1,low:2}[x.priority]-{high:0,medium:1,low:2}[y.priority])||((x.date||'').localeCompare(y.date||'')));box.innerHTML='';if(!a.length){box.innerHTML='<div class="empty">موردی برای نمایش وجود ندارد.</div>';return}a.forEach(t=>{let row=document.createElement('div');row.className='item'+(t.done?' done':'');let cb=document.createElement('input');cb.type='checkbox';cb.className='check';cb.checked=t.done;cb.onchange=()=>{let all=getTasks(),x=all.find(z=>z.id===t.id);if(x)x.done=cb.checked;saveTasks(all);refresh()};let main=document.createElement('div');main.className='itemmain';let title=document.createElement('div');title.className='itemtitle';title.textContent=t.title;let meta=document.createElement('div');meta.className='meta';meta.textContent=(t.date?new Date(t.date+'T12:00:00').toLocaleDateString('fa-IR'):'بدون تاریخ')+(t.time?' · '+t.time:'')+' · '+(t.category||'شخصی');main.append(title,meta);let tag=document.createElement('span');tag.className='tag '+t.priority;tag.textContent=(t.kind==='appointment'?'قرار ملاقات · ':'')+priorityLabel[t.priority];let del=document.createElement('button');del.className='iconbtn';del.textContent='✕';del.onclick=()=>{if(confirm('این وظیفه حذف شود؟')){saveTasks(getTasks().filter(x=>x.id!==t.id));refresh()}};row.append(cb,main,tag,del);box.append(row)})}
function refresh(){stats();renderTasks('all');renderTasks('all','allTasks')}
function setupForm(){let f=$('taskForm');if(!f)return;if($('taskDate'))$('taskDate').value=iso;f.onsubmit=e=>{e.preventDefault();let title=$('taskTitle').value.trim();if(!title)return;let a=getTasks();a.push({id:Date.now(),title,date:$('taskDate').value,time:$('taskTime').value,priority:$('taskPriority').value,kind:$('taskKind')?.value||'task',category:$('taskCategory').value,done:false});saveTasks(a);f.reset();$('taskDate').value=iso;refresh()}}
function setupFilters(){document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderTasks(b.dataset.filter,'allTasks')})}
function setupNotify(){let b=$('notifyBtn');if(b)b.onclick=async()=>{if(!('Notification'in window)){alert('مرورگر اعلان را پشتیبانی نمی‌کند.');return}let p=await Notification.requestPermission();if(p==='granted'){new Notification('پارس منیجر',{body:'اعلان آزمایشی فعال شد.'});b.textContent='اعلان فعال است'}else alert('اجازه اعلان داده نشد.')}}
function buildCalendar(){let box=$('calendarGrid');if(!box)return;let names=['ش','ی','د','س','چ','پ','ج'];names.forEach(n=>{let d=document.createElement('div');d.className='day head';d.textContent=n;box.append(d)});let first=new Date(today.getFullYear(),today.getMonth(),1),offset=(first.getDay()+1)%7,days=new Date(today.getFullYear(),today.getMonth()+1,0).getDate();for(let i=0;i<offset;i++){let d=document.createElement('div');d.className='day';box.append(d)}for(let n=1;n<=days;n++){let d=document.createElement('div');d.className='day'+(n===today.getDate()?' today':'');d.textContent=fa(n);box.append(d)}}
function reports(){let a=getTasks(),total=a.length,box=$('priorityReport');if(!box)return;box.innerHTML='';[['ضروری','high'],['مهم','medium'],['عادی','low']].forEach(([name,key])=>{let count=a.filter(t=>t.priority===key).length,p=total?Math.round(count/total*100):0,row=document.createElement('div');row.className='barrow';row.innerHTML='<span>'+name+'</span><div class="bar"><span style="width:'+p+'%"></span></div><b>'+fa(count)+'</b>';box.append(row)})}
function goals(){let f=$('goalForm'),box=$('goalList');if(!box)return;let a=JSON.parse(localStorage.getItem('parsManagerGoals')||'[]');function draw(){box.innerHTML='';if(!a.length)box.innerHTML='<div class="empty">هنوز هدفی ثبت نشده است.</div>';a.forEach((g,i)=>{let r=document.createElement('div');r.className='item';let m=document.createElement('div');m.className='itemmain';m.textContent=g;let x=document.createElement('button');x.className='iconbtn';x.textContent='✕';x.onclick=()=>{a.splice(i,1);localStorage.setItem('parsManagerGoals',JSON.stringify(a));draw()};r.append(m,x);box.append(r)})}if(f)f.onsubmit=e=>{e.preventDefault();let v=$('goalTitle').value.trim();if(v){a.push(v);localStorage.setItem('parsManagerGoals',JSON.stringify(a));$('goalTitle').value='';draw()}};draw()}
function backup(){let b=$('exportBtn');if(b)b.onclick=()=>{let data={tasks:getTasks(),goals:JSON.parse(localStorage.getItem('parsManagerGoals')||'[]')},blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pars-manager-backup.json';a.click();URL.revokeObjectURL(a.href)}}
initDate();setupForm();setupFilters();setupNotify();refresh();buildCalendar();reports();goals();backup();
function setupHandwriting(){
 const canvas=$('handCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');let drawing=false,strokes=[],current=null;
 const saved=localStorage.getItem('parsManagerHandwriting');
 function fit(){const ratio=window.devicePixelRatio||1,rect=canvas.getBoundingClientRect();const old=document.createElement('canvas');old.width=canvas.width;old.height=canvas.height;old.getContext('2d').drawImage(canvas,0,0);canvas.width=rect.width*ratio;canvas.height=rect.height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,rect.width,rect.height);if(old.width&&old.height)ctx.drawImage(old,0,0,old.width/ratio,old.height/ratio,0,0,rect.width,rect.height);else if(saved){const im=new Image();im.onload=()=>ctx.drawImage(im,0,0,rect.width,rect.height);im.src=saved}}
 function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 function start(e){e.preventDefault();drawing=true;canvas.setPointerCapture?.(e.pointerId);current={color:$('inkColor').value,size:Number($('inkSize').value),points:[point(e)]};strokes.push(current);paintStroke(current)}
 function move(e){if(!drawing)return;e.preventDefault();const p=point(e);current.points.push(p);paintStroke(current)}
 function end(){drawing=false;current=null}
 function paintStroke(s){if(!s||!s.points.length)return;ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineWidth=s.size;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(s.points[0].x,s.points[0].y);if(s.points.length===1){ctx.arc(s.points[0].x,s.points[0].y,s.size/2,0,Math.PI*2);ctx.fill();return}s.points.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke()}
 function redraw(){const r=canvas.getBoundingClientRect();ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,r.width,r.height);strokes.forEach(paintStroke)}
 canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('pointerleave',end);
 $('clearInk')?.addEventListener('click',()=>{strokes=[];redraw();$('inkStatus').textContent='صفحه پاک شد.'});
 $('undoInk')?.addEventListener('click',()=>{strokes.pop();redraw()});
 $('saveInk')?.addEventListener('click',()=>{localStorage.setItem('parsManagerHandwriting',canvas.toDataURL('image/png'));$('inkStatus').textContent='نوشته در همین مرورگر ذخیره شد.'});
 if(saved){const im=new Image();im.onload=()=>{fit();ctx.drawImage(im,0,0,canvas.clientWidth,canvas.clientHeight)};im.src=saved}else fit();
 window.addEventListener('resize',()=>{const image=canvas.toDataURL();fit();const im=new Image();im.onload=()=>ctx.drawImage(im,0,0,canvas.clientWidth,canvas.clientHeight);im.src=image});
}
setupHandwriting();

function setupTypedNotebook(){
 const box=$('typedNotebook');if(!box)return;
 const KEY='parsManagerTypedNotebookV1';
 let pages;try{pages=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){pages=null}
 if(!Array.isArray(pages)||!pages.length)pages=[{title:'',text:''}];
 let current=0,saveTimer;
 const title=$('notePageTitle'),body=$('notePageText'),paper=$('notebookPaper');
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(pages));$('noteSavedStatus').textContent='ذخیره شد ✓'}catch(e){$('noteSavedStatus').textContent='فضای ذخیره‌سازی پر شده است'}}
 function collect(){pages[current]={title:title.value,text:body.value}}
 function draw(animate=false,direction='next'){
  const p=pages[current];title.value=p.title||'';body.value=p.text||'';
  $('notePageNumber').textContent='برگه '+fa(current+1)+' از '+fa(pages.length);
  $('prevNotePage').disabled=current===0;$('nextNotePage').disabled=current===pages.length-1;
  $('notePageDots').innerHTML=pages.map((_,i)=>'<button type="button" class="note-dot '+(i===current?'active':'')+'" aria-label="رفتن به برگه '+(i+1)+'" data-page="'+i+'"></button>').join('');
  $('notePageDots').querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(Number(b.dataset.page),Number(b.dataset.page)>current?'next':'prev'));
  if(animate){paper.classList.remove('flip-next','flip-prev');void paper.offsetWidth;paper.classList.add(direction==='next'?'flip-next':'flip-prev');setTimeout(()=>paper.classList.remove('flip-next','flip-prev'),420)}
  persist();
 }
 function go(index,direction){if(index<0||index>=pages.length||index===current)return;collect();persist();current=index;draw(true,direction)}
 title.addEventListener('input',()=>{collect();$('noteSavedStatus').textContent='در حال ذخیره...';clearTimeout(saveTimer);saveTimer=setTimeout(persist,250)});
 body.addEventListener('input',()=>{collect();$('noteSavedStatus').textContent='در حال ذخیره...';clearTimeout(saveTimer);saveTimer=setTimeout(persist,250)});
 $('prevNotePage').onclick=()=>go(current-1,'prev');
 $('nextNotePage').onclick=()=>go(current+1,'next');
 $('addNotePage').onclick=()=>{collect();persist();pages.push({title:'',text:''});current=pages.length-1;draw(true,'next');title.focus()};
 $('deleteNotePage').onclick=()=>{if(pages.length===1){if(!title.value&&!body.value)return;if(!confirm('متن این برگه پاک شود؟'))return;pages[0]={title:'',text:''};}else{if(!confirm('این برگه و نوشته‌هایش حذف شود؟'))return;pages.splice(current,1);current=Math.min(current,pages.length-1)}draw(true,'prev')};
 draw();
}
setupTypedNotebook();
