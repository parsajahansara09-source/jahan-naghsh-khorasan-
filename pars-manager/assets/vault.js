(()=>{'use strict';
const $=id=>document.getElementById(id),K='parsPrivateVaultPlainV1',OLD='parsPrivateVaultEncryptedV1';
let data=[];
function msg(s){$('status').textContent=s}
function render(){const root=$('entries');root.innerHTML='';data.slice().reverse().forEach((r,j)=>{const a=document.createElement('article');a.className='entry';const h=document.createElement('b');h.textContent=r.title+' · '+r.category;const p=document.createElement('p');p.textContent=r.text;const d=document.createElement('button');d.className='vbtn';d.textContent='حذف';d.onclick=()=>{if(confirm('حذف شود؟')){data.splice(data.length-1-j,1);save();render()}};a.append(h,p,d);root.append(a)});if(!data.length)root.textContent='هنوز موردی ثبت نشده است.'}
function save(){localStorage.setItem(K,JSON.stringify(data))}
try{localStorage.removeItem(OLD);data=JSON.parse(localStorage.getItem(K)||'[]');if(!Array.isArray(data))data=[]}catch(e){data=[];localStorage.removeItem(K)}
$('saveBtn').onclick=()=>{const title=$('entryTitle').value.trim(),text=$('entryText').value.trim();if(!title||!text){msg('عنوان و توضیحات را وارد کن.');return}data.push({title,text,category:$('category').value});save();$('entryTitle').value='';$('entryText').value='';render();msg('اطلاعات روی همین گوشی ذخیره شد.')};
render();msg('قفل رمز و اثر انگشت حذف شده‌اند. گاوصندوق بدون قفل است.');
})();