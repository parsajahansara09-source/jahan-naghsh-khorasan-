(()=>{'use strict';
const $=id=>document.getElementById(id),K='parsPrivateVaultEncryptedV1',I=310000,E=new TextEncoder(),D=new TextDecoder();
let data=null,dek=null,pendingRecovery=false;
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
function show(id){['setup','unlock','vault','recoveryNotice'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
function msg(s){$('status').textContent=s}
async function derive(secret,salt){const base=await crypto.subtle.importKey('raw',E.encode(secret),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:I,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function wrap(k,raw){const iv=rand(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,raw);return{iv:b64(iv),wrapped:b64(cipher)}}
async function unwrap(k,o){return crypto.subtle.decrypt({name:'AES-GCM',iv:un64(o.iv)},k,un64(o.wrapped))}
async function encryptData(){const iv=rand(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},dek,E.encode(JSON.stringify(data)));return{iv:b64(iv),cipher:b64(cipher)}}
async function save(){const x=JSON.parse(localStorage.getItem(K));x.box=await encryptData();localStorage.setItem(K,JSON.stringify(x))}
function recoveryText(bytes){const s=hex(bytes);return s.match(/.{1,4}/g).join('-')}
async function createVault(pin){const raw=rand(32),recovery=recoveryText(rand(16)),ps=rand(16),rs=rand(16),pk=await derive(pin,ps),rk=await derive(recovery.replace(/-/g,''),rs);dek=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);const p=await wrap(pk,raw),r=await wrap(rk,raw);data=[];localStorage.setItem(K,JSON.stringify({version:2,pin:{salt:b64(ps),iv:p.iv,wrapped:p.wrapped},recovery:{salt:b64(rs),iv:r.iv,wrapped:r.wrapped},box:await encryptData()}));return recovery}
function showRecovery(code,isMigration){$('recoveryCode').textContent=code;$('recoveryNotice').dataset.migration=isMigration?'yes':'no';show('recoveryNotice');msg('کد بازیابی فقط همین یک‌بار نمایش داده می‌شود. آن را دقیقاً نگه دار.')}
async function migrateOld(x,pin){const oldKey=await derive(pin,un64(x.salt));const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(x.box.iv)},oldKey,un64(x.box.cipher));data=JSON.parse(D.decode(plain));const recovery=await createVault(pin);pendingRecovery=true;showRecovery(recovery,true)}
async function openWith(secret,mode){const x=JSON.parse(localStorage.getItem(K));if(x.version===1){if(mode!=='pin')throw Error('migration');await migrateOld(x,secret);return}
const slot=mode==='pin'?x.pin:x.recovery;if(!slot)throw Error('missing');const k=await derive(mode==='pin'?secret:secret.replace(/-/g,''),un64(slot.salt));const raw=await unwrap(k,slot);dek=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(x.box.iv)},dek,un64(x.box.cipher));data=JSON.parse(D.decode(plain));show('vault');render();msg(mode==='pin'?'گاوصندوق با رمز باز شد.':'گاوصندوق با کد بازیابی باز شد.')}
function render(){const root=$('entries');root.innerHTML='';data.slice().reverse().forEach((r,j)=>{const a=document.createElement('article');a.className='entry';const h=document.createElement('b');h.textContent=r.title+' · '+r.category;const p=document.createElement('p');p.textContent=r.text;const d=document.createElement('button');d.className='vbtn';d.textContent='حذف';d.onclick=async()=>{if(confirm('حذف شود؟')){data.splice(data.length-1-j,1);await save();render()}};a.append(h,p,d);root.append(a)});if(!data.length)root.textContent='هنوز موردی ثبت نشده است.'}
$('createBtn').onclick=async()=>{try{const p=$('newPin').value;if(!/^\d{5,32}$/.test(p)||p!==$('confirmPin').value){msg('رمز باید حداقل ۵ رقم باشد و دو بار یکسان وارد شود.');return}if(localStorage.getItem(K)){msg('گاوصندوق از قبل ساخته شده است.');return}const code=await createVault(p);$('newPin').value=$('confirmPin').value='';showRecovery(code,false)}catch(e){msg('خطا در ساخت؛ صفحه را با HTTPS باز کن.')}};
$('unlockBtn').onclick=async()=>{try{await openWith($('pin').value,'pin');$('pin').value=''}catch(e){dek=null;msg('رمز اشتباه است یا اطلاعات قابل خواندن نیست.')}};
$('recoverBtn').onclick=async()=>{try{const code=$('recoveryInput').value.trim().toUpperCase();if(!/^(?:[0-9A-F]{4}-){7}[0-9A-F]{4}$/.test(code)){msg('کد بازیابی را در قالب گروه‌های چهارحرفی وارد کن.');return}await openWith(code,'recovery');$('recoveryInput').value=''}catch(e){dek=null;msg('کد بازیابی نادرست است یا اطلاعات قابل خواندن نیست.')}};
$('saveRecoveryBtn').onclick=()=>{pendingRecovery=false;show('vault');render();msg('کد بازیابی تأیید شد؛ آن را در جای امن نگه دار.')};
$('saveBtn').onclick=async()=>{const title=$('entryTitle').value.trim(),text=$('entryText').value.trim();if(!title||!text){msg('عنوان و توضیحات را وارد کن.');return}data.push({title,text,category:$('category').value});await save();$('entryTitle').value=$('entryText').value='';render();msg('اطلاعات رمزنگاری‌شده ذخیره شد.')};
$('lockBtn').onclick=()=>{dek=null;data=null;$('entries').innerHTML='';show('unlock');msg('گاوصندوق قفل شد.')};
if(!window.isSecureContext||!crypto.subtle){show('setup');msg('برای رمزنگاری، صفحه باید با HTTPS باز شود.')}else show(localStorage.getItem(K)?'unlock':'setup');
})();