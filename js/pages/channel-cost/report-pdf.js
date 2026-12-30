/* Xuất báo cáo PDF */


/* ===== Xuất báo cáo PDF (tab Báo cáo chi phí kênh) ===== */
const RP_LOGO='assets/img/logo-lazychef.png';
const RP_BODY_H=640;
const RP_COLS=['B','C','D','E','F','G','H','I','J','U','V','W','X','Y'];
const RP_EDIT=['B','C','D','F','G','H','I','J','U','V','W','X','Y'];
const RP_HEAD={B:'SL',C:'CHI PHÍ TỔNG (1)+(2)+(3)+(4)+(5)',D:'DOANH THU',E:'CHI PHÍ / DOANH THU',F:'QUẢNG CÁO FB (1)',G:'KOC (2)',H:'Thuế/Phí quảng cáo (3)',I:'Livestream (4)',J:'HÀNG TẶNG (5)',U:'CHI PHÍ FB B2C',V:'CHI PHÍ FB B2B',W:'CHI PHÍ BRAND',X:'CPAS SHOPEE',Y:'VAT'};
let LAST=null,RP={ov:{},open:false,base:null,prev:null,a:'',b:'',pa:'',pb:''};
const rpFmt=(c,v)=>c==='E'?crPct(v):crInt(v);
const rpD=s=>`${s.slice(8,10)}/${s.slice(5,7)}/${s.slice(0,4)}`;
const rpEditCount=()=>Object.values(RP.ov).reduce((s2,o)=>s2+Object.keys(o).length,0);
const rpEditNote=n=>n?`Có ${n} ô số liệu được điều chỉnh thủ công so với số liệu hệ thống.`:'';
function crComputeFor(a,b){
  const sv={a:CR.a,b:CR.b,ym:CR.ym,edit:CR.edit,pctInfo:CR.pctInfo,unmatched:CR.unmatched};
  CR.a=a;CR.b=b;CR.ym=crMonths(a,b);
  try{return crCompute()}finally{Object.assign(CR,sv)}
}
function rpApply(m){
  const ov=RP.ov,rows=m.rows.map(r=>({...r,vals:{...r.vals},ed:{}}));
  rows.forEach(r=>{
    if(r.kind!=='leaf'&&r.kind!=='other')return;
    const v=r.vals,o=ov[r.key]||{},g=(c,d)=>o[c]!==undefined?o[c]:d;
    r.old={...v};
    const G=g('G',v.G),H=g('H',v.H),I=g('I',v.I),J=g('J',v.J),Vv=g('V',v.V),W=g('W',v.W),X=g('X',v.X),Y=g('Y',v.Y),D=g('D',v.D),B=g('B',v.B);
    const U=o.U!==undefined?o.U:(o.F!==undefined?o.F:v.K-(Vv+W+X)),F=o.F!==undefined?o.F:U;
    const C=o.C!==undefined?o.C:F+G+H+I+J;
    Object.assign(v,{B,D,G,H,I,J,V:Vv,W,X,Y,U,F,C,E:D>0?C/D*100:0});
    Object.keys(o).forEach(c=>{r.ed[c]=true});
  });
  const leafOf=k=>rows.find(x=>x.key===k&&(x.kind==='leaf'||x.kind==='other'));
  rows.forEach(r=>{
    if(r.kind!=='cat'&&r.kind!=='tot')return;
    const d={};CR_SUM.forEach(c=>{d[c]=0});
    r.ks.forEach(k=>{const l=leafOf(k);if(l)CR_SUM.forEach(c=>{d[c]+=l.vals[c]-l.old[c]})});
    CR_SUM.forEach(c=>{r.vals[c]+=d[c]});
    r.vals.E=r.vals.D>0?r.vals.C/r.vals.D*100:0;
  });
  return {rows};
}
function rpCellCls(r,c){
  const leaf=r.kind==='leaf'||r.kind==='other',k=[];
  if(leaf&&r.ed&&r.ed[c])k.push('ed');
  if(c==='E'){k.push('cm');if(r.vals.D>0&&r.vals.C>0)k.push('t-'+stAbs(r.vals.E,CFG.COST_RATIO))}
  return k.join(' ');
}
function rpSec0Inner(t,p){
  const cd=(label,val,pc,up,st,prevTxt)=>`<div class="card st-${st}"><div class="k">${label}</div><div class="v">${val}</div><div class="d">${dHtml(pc,up)} <span class="mu">kỳ trước: ${prevTxt}</span></div></div>`;
  const stD=stChange(pch(t.D,p.D),true),stE=(t.D>0&&t.C>0)?stAbs(t.E,CFG.COST_RATIO):'nu';
  return `<h3>0 · Chi phí và doanh thu tổng kênh</h3><div class="g3">`+
    cd('Chi phí tổng kênh (1)+(2)+(3)+(4)+(5)',crInt(t.C),pch(t.C,p.C),null,'nu',crInt(p.C))+
    cd('Doanh thu thực (kế toán)',crInt(t.D),pch(t.D,p.D),true,stD,crInt(p.D))+
    cd('Chi phí / Doanh thu thực',crPct(t.E),pch(t.E,p.E),false,stE,crPct(p.E))+`</div>`;
}
function rpTableHtml(model){
  const th=c=>`<th>${esc(RP_HEAD[c])}</th>`;
  const cols='<colgroup><col style="width:166px">'+RP_COLS.map(()=>'<col style="width:64px">').join('')+'</colgroup>';
  const head=`<thead><tr><th>${esc(crLabel(RP.a,RP.b))}</th><th colspan="9">FACEBOOK - WEB - HOTLINE - CSKH</th><th colspan="5">NỘI BỘ<br>PHÂN BỔ CHI PHÍ QUẢNG CÁO</th></tr><tr><th>BẢNG KẾ TOÁN</th>${RP_COLS.map(th).join('')}</tr></thead>`;
  const body=model.rows.map(r=>{
    const leaf=r.kind==='leaf'||r.kind==='other',cls=r.kind==='tot'?'cr-tot':(r.kind==='cat'||r.kind==='other')?'cr-cat':'ch';
    const tds=RP_COLS.map(c=>`<td data-id="${esc(r.id+'|'+c)}"${(leaf&&RP_EDIT.includes(c))?` contenteditable="true" spellcheck="false" data-r="${esc(r.key)}" data-c="${c}"`:''} class="${rpCellCls(r,c)}">${rpFmt(c,r.vals[c])}</td>`).join('');
    return `<tr class="${cls}"><td>${esc(r.label)}</td>${tds}</tr>`}).join('');
  return `<table class="rt" id="rptable">${cols}${head}<tbody>${body}</tbody></table>`;
}
function rpRefundTable(){
  const pj=prodIdx();if(pj<0)return '';
  const {cur,prv,t}=aggBy(r=>String(r.dim[pj]??'').trim()||'(trống)',RP.a,RP.b,RP.pa,RP.pb);
  let rows=Object.entries(cur).sort((x,y)=>y[1].rev-x[1].rev);
  if(!rows.length)return '';
  const MAXR=24,prevTot=Object.values(prv).reduce((s2,v)=>s2+v,0);
  if(rows.length>MAXR){   // quá nhiều sản phẩm: gộp phần đuôi vào một dòng "Khác" để vẫn vừa một trang
    const rest=rows.slice(MAXR-1),nm=`Khác (${rest.length} sản phẩm)`,o={rev:0,ord:0,canOrd:0,canRev:0};let pv=0;
    rest.forEach(([k,x])=>{o.rev+=x.rev;o.ord+=x.ord;o.canOrd+=x.canOrd;o.canRev+=x.canRev;pv+=prv[k]||0});
    rows=rows.slice(0,MAXR-1);rows.push([nm,o]);prv[nm]=pv;
  }
  const hd=['Sản phẩm','Doanh thu','Tỷ trọng','So kỳ trước'];
  if(COL.ord>=0)hd.push('Số đơn');
  if(COL.canOrd>=0){hd.push('Đơn hoàn hủy');if(COL.ord>=0)hd.push('Tỷ lệ hoàn hủy')}
  if(COL.canRev>=0)hd.push('DT hoàn hủy');
  const cells=(label,o,pv,share)=>{
    const r=[esc(label),f(o.rev),share,pv?dHtml(pch(o.rev,pv),true):'<span class="t-nu">mới</span>'];
    if(COL.ord>=0)r.push(f(o.ord));
    if(COL.canOrd>=0){r.push(f(o.canOrd));if(COL.ord>=0){const rt=o.ord?o.canOrd/o.ord*100:null;r.push(rt===null?'—':pill(f(rt,1)+'%',stAbs(rt,CFG.CANCEL_RATE)))}}
    if(COL.canRev>=0)r.push(f(o.canRev));
    return r;
  };
  const body=rows.map(([k,o])=>cells(k,o,prv[k],f(t?o.rev/t*100:0,1)+'%'));
  const tot={rev:0,ord:0,canOrd:0,canRev:0};rows.forEach(([k,o])=>{tot.rev+=o.rev;tot.ord+=o.ord;tot.canOrd+=o.canOrd;tot.canRev+=o.canRev});
  const tc=cells('Tổng',tot,prevTot,t?'100%':'—');
  return tblT(hd,body,tc);
}
function rpSections(model){
  const {a,b,pa,pb}=RP,t=model.rows.find(r=>r.kind==='tot').vals,secs=[];
  secs.push({blocks:[`<div class="rsec" id="rp-s0">${rpSec0Inner(t,RP.prev)}</div>`]});
  secs.push({blocks:[`<div class="rsec"><h3>1 · Báo cáo chi tiết chi phí kênh</h3><div class="rtip noprint">Bấm vào ô số ở các dòng sản phẩm để chỉnh sửa (Enter để xác nhận). Dòng danh mục, dòng tổng, tỷ lệ chi phí/doanh thu và các thẻ ở mục 0 tự cập nhật.</div>${rpTableHtml(model)}<div class="rfoot" id="rp-s1note">${rpEditNote(rpEditCount())}</div></div>`]});
  const kp=kpiParts(b,prodIdx());
  if(kp.empty)secs.push({blocks:[`<div class="rsec"><h3>2 · Tiến độ KPI giai đoạn và KPI sản phẩm</h3><div class="mu">${kp.empty}</div></div>`]});
  else secs.push({blocks:[
    `<div class="rsec"><h3>2 · ${kp.T} <span class="rsub">${kp.sub}</span></h3>${kp.cards}</div>`,
    `<div class="rsec"><h4>Tiến độ KPI theo giai đoạn</h4>${kp.stTbl}</div>`,
    `<div class="rsec"><h4>KPI theo sản phẩm</h4>${kp.prodTbl}<div class="rfoot">* Chưa gồm VAT. ${kp.foot}</div></div>`]});
  const cur=agg(a,b),prv=agg(pa,pb);
  secs.push({blocks:[
    `<div class="rsec"><h3>3 · Báo cáo tình trạng kênh</h3><div class="card">${alertsHtml((LAST&&LAST.out)||[])}</div></div>`,
    `<div class="rsec"><h4>Chỉ số tổng kênh</h4><div class="grid">${cards(D_TOTAL,cur,prv,null)}</div></div>`]});
  const defs=D_CANCEL.filter(d=>COL[d.need]>=0);
  const rt=rpRefundTable();
  secs.push({blocks:[`<div class="rsec"><h3>4 · Báo cáo hoàn hủy</h3>${defs.length?`<div class="g4">${cards(defs,cur,prv,null)}</div>`:'<div class="mu">Chưa nhận diện được cột hoàn hủy trong tab Doanh_thu.</div>'}</div>`].concat(rt?[`<div class="rsec"><h4>Doanh thu và hoàn hủy theo sản phẩm</h4>${rt}<div class="rfoot">Doanh thu = cột Doanh_thu (đã trừ hoàn); % so kỳ trước là so với kỳ liền trước cùng độ dài.</div></div>`]:[])});
  const good=(ADLIST.good||[]).slice(0,8),sl={combo:'doanh thu và ROAS (cộng thứ hạng)',rev:'doanh thu',roas:'ROAS'}[ADSORT]||'';
  secs.push({blocks:[`<div class="rsec"><h3>5 · Các content có chỉ số tốt nhất trong giai đoạn <span class="rsub">xếp hạng theo ${sl}</span></h3>${good.length?`<div class="adg4">${good.map((o,i)=>adCard(o,i+1,'tốt')).join('')}</div>`:'<div class="mu">Chưa có quảng cáo nào ghi nhận doanh thu trong kỳ này.</div>'}<div class="rfoot">Lượt mua, doanh thu và ROAS ở cấp quảng cáo do Facebook ghi nhận (Pixel hoặc Conversions API), khác doanh thu thực kế toán. * Tiếp cận cộng từ từng ngày nên Tần suất thấp hơn thực tế khi xem nhiều ngày.</div></div>`]});
  return secs;
}
function rpMeasure(blocks){
  const m=$('#rptmeasure');m.innerHTML=blocks.map(h=>`<div class="rblk">${h}</div>`).join('');
  const out=[...m.children].map(e=>e.offsetHeight);m.innerHTML='';return out;
}
function rpPack(secs,hs){
  const H=RP_BODY_H,pages=[[]];let used=0,i=0;
  for(const s of secs){
    const hh=s.blocks.map((_,k)=>hs[i+k]||H),tot=hh.reduce((x,y)=>x+y,0);
    if(tot<=H-used){s.blocks.forEach(x=>pages[pages.length-1].push(x));used+=tot}
    else if(tot<=H){pages.push([...s.blocks]);used=tot}
    else{
      if(used>0){pages.push([]);used=0}
      s.blocks.forEach((x,k)=>{if(used+hh[k]>H&&used>0){pages.push([]);used=0}pages[pages.length-1].push(x);used+=hh[k]});
    }
    i+=s.blocks.length;
  }
  return pages.filter(p=>p.length);
}
function rpPageHtml(body,n,N){
  const lab=crLabel(RP.a,RP.b),accs=ACC.length?(SELACC.size===ACC.length?ACC:[...SELACC]).map(accName).join(', '):'—';
  const now=new Date(Date.now()+7*36e5).toISOString().slice(0,16).replace('T',' ');
  return `<div class="rpage"><div class="rpageh"><img src="${RP_LOGO}" alt="lazychef"><div class="rt"><b>BÁO CÁO CHI PHÍ KÊNH FACEBOOK</b><div>${esc(lab)} · ${rpD(RP.a)} → ${rpD(RP.b)}</div></div></div><div class="rpageb">${body}</div><div class="rpagef"><span>Lazychef · Tài khoản quảng cáo: ${esc(accs)}</span><span>Trang ${n}/${N} · Xuất lúc ${now} (giờ VN)</span></div></div>`;
}
function rpBuild(){
  if(!LAST||!CR.a){$('#rpmsg').textContent='Chưa có dữ liệu để tạo báo cáo. Hãy đợi trang tải xong.';return}
  $('#rpmsg').textContent='Đang tạo báo cáo…';
  RP.a=LAST.a;RP.b=LAST.b;RP.pa=LAST.pa;RP.pb=LAST.pb;RP.ov={};
  RP.base=crComputeFor(RP.a,RP.b);
  const pt=crComputeFor(RP.pa,RP.pb).rows.find(r=>r.kind==='tot').vals;RP.prev={C:pt.C,D:pt.D,E:pt.E};
  const secs=rpSections(rpApply(RP.base));
  const pages=rpPack(secs,rpMeasure(secs.flatMap(s=>s.blocks)));
  $('#rptwrap').innerHTML=`<div class="rpages">${pages.map((p,i)=>rpPageHtml(p.join(''),i+1,pages.length)).join('')}</div>`;
  RP.open=true;$('#rptbox').hidden=false;
  $('#rpinfo').textContent=`Báo cáo kỳ ${crLabel(RP.a,RP.b)} (${pages.length} trang). Kiểm tra số liệu, chỉnh sửa nếu cần rồi bấm "Duyệt & tải PDF".`;
  $('#rpmsg').textContent='';
  const bx=$('#rptbox');if(bx&&bx.scrollIntoView)bx.scrollIntoView({behavior:'smooth',block:'start'});
}
function rpStale(){$('#rpinfo').textContent='⚠ Bộ lọc hoặc dữ liệu đã thay đổi sau khi tạo báo cáo này. Bấm "Tạo báo cáo PDF" để cập nhật.'}
function rpRefresh(){
  if(!RP.base)return;
  const model=rpApply(RP.base),t=model.rows.find(r=>r.kind==='tot').vals;
  document.querySelectorAll('#rptwrap [data-id]').forEach(el=>{
    if(el===document.activeElement)return;
    const id=el.dataset.id,p=id.lastIndexOf('|'),r=model.rows.find(x=>x.id===id.slice(0,p));
    if(!r)return;const c=id.slice(p+1);
    el.textContent=rpFmt(c,r.vals[c]);el.className=rpCellCls(r,c);
  });
  const s0=$('#rp-s0');if(s0)s0.innerHTML=rpSec0Inner(t,RP.prev);
  const nt=$('#rp-s1note');if(nt)nt.textContent=rpEditNote(rpEditCount());
  return model;
}
function rpOnEdit(e){
  const t=e.target;if(!t||!t.dataset||!t.dataset.r||!RP.base)return;
  const key=t.dataset.r,c=t.dataset.c,raw=String(t.textContent||'').trim(),o=RP.ov[key]||(RP.ov[key]={});
  delete o[c];
  const x=num(raw);
  if(raw!==''&&isFinite(x)&&!/[a-zA-Z]/.test(raw)){
    const cur=rpApply(RP.base).rows.find(r=>r.key===key&&(r.kind==='leaf'||r.kind==='other'));
    if(cur&&Math.abs(x-cur.vals[c])>=0.5)o[c]=x;
  }
  if(!Object.keys(o).length)delete RP.ov[key];
  rpRefresh();
}
async function rpDownload(){
  const msg=x=>{$('#rpmsg').textContent=x};
  if(!RP.base){msg('Hãy bấm "Tạo báo cáo PDF" trước.');return}
  if(typeof html2canvas==='undefined'||!(window.jspdf&&window.jspdf.jsPDF)){msg('Không tải được thư viện tạo PDF (jsPDF / html2canvas). Kiểm tra kết nối mạng hoặc tiện ích chặn quảng cáo, tải lại trang rồi thử lại.');return}
  const pages=Array.from(document.querySelectorAll('#rptwrap .rpage')),cap=$('#rptcap'),btn=$('#rpdl');
  if(!pages.length){msg('Chưa có trang báo cáo nào.');return}
  btn.disabled=true;cap.classList.add('pdfmode');
  try{
    const pdf=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true});
    for(let i=0;i<pages.length;i++){
      msg(`Đang tạo PDF… trang ${i+1}/${pages.length}`);
      const clone=pages[i].cloneNode(true);
      clone.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));
      cap.innerHTML='';cap.appendChild(clone);
      await new Promise(r=>setTimeout(r,60));
      const canvas=await html2canvas(clone,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false});
      if(i>0)pdf.addPage('a4','landscape');
      pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,297,210);
    }
    pdf.save(`Bao-cao-chi-phi-kenh_${RP.a}_${RP.b}.pdf`);
    msg(`Đã tạo file PDF (${pages.length} trang).`);
  }catch(err){msg('Lỗi khi tạo PDF: '+((err&&err.message)||err))}
  finally{cap.innerHTML='';cap.classList.remove('pdfmode');btn.disabled=false}
}
$('#rpbuild').addEventListener('click',rpBuild);
$('#rpdl').addEventListener('click',rpDownload);
$('#rpreset').addEventListener('click',()=>{RP.ov={};rpRefresh()});
$('#rpclose').addEventListener('click',()=>{RP.open=false;$('#rptbox').hidden=true;$('#rptwrap').innerHTML=''});
$('#rptwrap').addEventListener('focusout',rpOnEdit);
$('#rptwrap').addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&t&&t.dataset&&t.dataset.r){e.preventDefault();if(t.blur)t.blur()}});
$('#rptwrap').addEventListener('paste',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.r)return;const tx=(e.clipboardData&&e.clipboardData.getData('text'))||'';e.preventDefault();if(document.execCommand)document.execCommand('insertText',false,tx.replace(/\s+/g,' '))});
