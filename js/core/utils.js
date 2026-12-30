/* Hàm tiện ích và định dạng */

/* ====================================================== */
const $=s=>document.querySelector(s);
const mountPage=html=>$('#content').insertAdjacentHTML('beforeend',html);   // gắn giao diện của một trang vào khung nội dung
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=(n,d=0)=>Number(n||0).toLocaleString('vi-VN',{maximumFractionDigits:d});
const F=(x,d=0,u='')=>(x===null||x===undefined||!isFinite(x))?'—':f(x,d)+u;
const addDays=(s,n)=>{const d=new Date(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const diff=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const pad=n=>String(n).padStart(2,'0');
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[_\-]+/g,' ').trim();
const num=v=>{if(typeof v==='number')return v;let s=String(v??'').trim();if(!s)return 0;
  if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');
  return parseFloat(s.replace(/[^\d.-]/g,''))||0};
const tbl=(h,r)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const pch=(x,y)=>(x!==null&&y!==null&&y&&isFinite(x)&&isFinite(y))?(x-y)/y*100:null;
const stChange=(pc,up)=>{if(pc===null||up===null||up===undefined)return'nu';const m=Math.abs(pc);if(m<CFG.CHANGE.warn)return'nu';
  if(up?pc>=0:pc<=0)return'ok';return m>=CFG.CHANGE.alert?'bad':'warn'};
const stAbs=(x,t)=>x<=t.green?'ok':(x<=t.red?'warn':'bad');
const dHtml=(pc,up)=>pc===null?'<span class="t-nu">—</span>':`<span class="t-${stChange(pc,up)}">${pc>=0?'▲':'▼'} ${f(Math.abs(pc),1)}%</span>`;
const pill=(t,s)=>`<span class="pill p-${s}">${t}</span>`;

const TODAY=new Date(Date.now()+7*36e5).toISOString().slice(0,10);
   // ngày hiện tại giờ VN
const YEST=addDays(TODAY,-1);
