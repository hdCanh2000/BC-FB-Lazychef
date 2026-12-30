/* Báo cáo chi phí kênh */
mountPage(`
<section class="page" id="pg-cost" hidden>
  <div class="card"><h2>Báo cáo chi phí kênh <span class="mu" style="font-weight:400">bảng kế toán · di chuột vào từng ô để xem công thức</span></h2>
    <div class="opts"><label>Chi phí Brand (cột W) = <input id="crpct" class="ci" style="width:72px" inputmode="decimal" autocomplete="off" placeholder="—"> % × chi tiêu ads của sản phẩm</label><button class="lnk" id="crclear" style="font-size:13px">Xóa số đã nhập của tháng này</button><span class="mu" id="crstate"></span></div>
    <div class="sc" id="crwrap"></div>
    <div id="crnote"></div>
    <div class="opts" style="margin-top:12px"><button class="btn pri" id="rpbuild">📄 Tạo báo cáo PDF</button><span class="mu" id="rpmsg">Tạo bản xem trước báo cáo theo bộ lọc hiện tại; duyệt xong mới tải file PDF khổ A4 ngang.</span></div>
    <div id="rptbox" hidden>
      <div class="opts" style="margin-top:12px"><button class="btn pri" id="rpdl">✔ Duyệt &amp; tải PDF</button><button class="btn" id="rpreset">Khôi phục số liệu gốc</button><button class="btn" id="rpclose">Đóng bản xem trước</button><span class="mu" id="rpinfo"></span></div>
      <div class="sc" style="margin-top:6px"><div id="rptwrap" class="rpx"></div></div>
    </div></div>
</section>
`);

/* ===== Báo cáo chi phí kênh (bảng kế toán) ===== */
const CR_KEY='fbreport.costrep.v1',CR_COLS=['B','C','D','E','F','G','H','I','J','K','L','M','T','U','V','W','X','Y'];
const CR_IN=['G','H','I','J','V','X','Y'],CR_SUM=['B','C','D','F','G','H','I','J','K','L','M','T','U','V','W','X','Y'];
const CR_HEAD=[
 ['B','SL','Số lượng đơn hàng thực tế = Số đơn mua − Số đơn hoàn hủy (tab Doanh_thu: So_Don_Mua − So_Don_Hoan).'],
 ['C','CHI PHÍ TỔNG (1)+(2)+(3)+(4)+(5)','C = F + G + H + I + J (Quảng cáo FB + KOC + Thuế/Phí quảng cáo + Livestream + Hàng tặng).'],
 ['D','DOANH THU','Tổng doanh thu thực (cột Doanh_thu của tab Doanh_thu, đã trừ hoàn) của từng sản phẩm trong kỳ lọc.'],
 ['E','CHI PHÍ/DOANH THU','E = C ÷ D × 100 (hiển thị 2 số thập phân). Nếu D ≤ 0 thì hiển thị 0,00%.'],
 ['F','QUẢNG CÁO FB (1)','F = cột U (Chi phí FB B2C).'],
 ['G','KOC (2)','Nhập tay trên dòng sản phẩm. Dòng danh mục và dòng tổng tự cộng.'],
 ['H','Thuế/Phí quảng cáo (3)','Nhập tay trên dòng sản phẩm. Dòng danh mục và dòng tổng tự cộng.'],
 ['I','Livestream (4)','Nhập tay trên dòng sản phẩm. Dòng danh mục và dòng tổng tự cộng.'],
 ['J','HÀNG TẶNG (5)','Nhập tay trên dòng sản phẩm. Dòng danh mục và dòng tổng tự cộng.'],
 ['K','TỔNG TK FB','K = L + M + T (tổng chi tiêu các tài khoản quảng cáo).'],
 ['L','LazyTA04 VAT','Chi tiêu quảng cáo tại tài khoản LazyTA04 của các chiến dịch có mã sản phẩm trong tên + phần chi phí chiến dịch Branding được chia cho dòng đó theo tỷ lệ doanh thu.'],
 ['M','LAZY 1,3 VAT','Giống cột L nhưng cho tài khoản LAZY 1,3 (hiện chưa có dữ liệu nên bằng 0).'],
 ['T','CPAS','Giống cột L nhưng cho tài khoản CPAS (hiện chưa có dữ liệu nên bằng 0).'],
 ['U','CHI PHÍ FB B2C','U = K − (V + W + X).'],
 ['V','CHI PHÍ FB B2B','Nhập tay trên dòng sản phẩm. Dòng danh mục và dòng tổng tự cộng.'],
 ['W','CHI PHÍ BRAND','W = tỷ lệ % Brand (nhập ở ô phía trên bảng) × chi tiêu ads của dòng. Chỉ dòng có chi tiêu ads mới có phần Brand. Để trống ô % = dùng tỷ lệ thực tế của kỳ lọc (chi phí chiến dịch Branding ÷ chi tiêu ads). Không nhập trực tiếp vào cột W.'],
 ['X','CPAS SHOPEE','Nhập tay trên dòng sản phẩm. Dòng danh mục và dòng tổng tự cộng.'],
 ['Y','VAT','Nhập tay trên dòng sản phẩm. Dòng danh mục và dòng tổng tự cộng.']
];
const crLoad=()=>{try{return JSON.parse(localStorage.getItem(CR_KEY)||'{}')}catch(e){return{}}};
const crSave=o=>{try{localStorage.setItem(CR_KEY,JSON.stringify(o))}catch(e){}};
const prodIdx=()=>DIMS.findIndex(i=>/san pham/.test(norm(RC[i]))&&!/nhom|danh muc|loai/.test(norm(RC[i])));
function crMonths(a,b){const out=[];let y=+a.slice(0,4),m=+a.slice(5,7);const ey=+b.slice(0,4),em=+b.slice(5,7);
  while(y<ey||(y===ey&&m<=em)){out.push(`${y}-${pad(m)}`);m++;if(m>12){m=1;y++}}return out}
function crLabel(a,b){
  if(a.slice(0,7)===b.slice(0,7))return `THÁNG ${b.slice(5,7)} (${a.slice(8,10)}-${b.slice(8,10)})`;
  return `${a.slice(8,10)}/${a.slice(5,7)}/${a.slice(0,4)} - ${b.slice(8,10)}/${b.slice(5,7)}/${b.slice(0,4)}`;
}
function crMan(store,k,c){let v;for(const ym of CR.ym){const x=store[ym]&&store[ym][k]&&store[ym][k][c];if(typeof x==='number'&&isFinite(x))v=(v||0)+x}return v}
function crAcctCol(id){
  const nm=norm((NAMES.account||{})[id]||'');
  for(const a of CFG.COSTREP.accounts){if((a.ids||[]).includes(String(id))||a.match.some(m=>nm.includes(norm(m))))return a.col}
  return null;
}
function crCompute(){
  const {a,b}=CR,store=crLoad(),C=CFG.COSTREP,rowKey={};
  C.cats.forEach(c=>c.children.forEach(k=>{rowKey[k]=k}));
  const tgt=fam=>rowKey[fam]||'OTHER',leaves=[...C.cats.flatMap(c=>c.children),'OTHER'];
  const R={},ownM={};leaves.forEach(k=>{R[k]={ord:0,can:0,rev:0,own:{L:0,M:0,T:0}};ownM[k]={}});
  const pj=prodIdx(),pool={L:0,M:0,T:0},cache={};CR.unmatched={};
  for(const r of REV){if(r.date<a||r.date>b)continue;
    const o=R[tgt(pj>=0?famOfName(String(r.dim[pj]??'')):'OTHER')];o.ord+=r.ord;o.can+=r.canOrd;o.rev+=r.rev}
  for(const r of FB){if(r[0]<a||r[0]>b)continue;
    const aid=r[13],noAcc=(aid===undefined||aid===null||aid==='');
    let col=noAcc?C.accounts[0].col:cache[aid];
    if(!noAcc&&col===undefined)col=cache[aid]=crAcctCol(String(aid));
    if(!col){const nm=(NAMES.account||{})[aid]||aid;CR.unmatched[nm]=(CR.unmatched[nm]||0)+r[4];continue}
    const cid=String(r[1]);
    if(BR.has(cid))pool[col]+=r[4];else{const kk=tgt(CAMPFAM[cid]||'OTHER'),mm=String(r[0]).slice(0,7);R[kk].own[col]+=r[4];ownM[kk][mm]=(ownM[kk][mm]||0)+r[4]}
  }
  const share={};leaves.forEach(k=>{share[k]={L:0,M:0,T:0}});
  for(const c of ['L','M','T']){const P=pool[c];if(!P)continue;
    const rec=leaves.filter(k=>R[k].own[c]>0);
    if(!rec.length){share.OTHER[c]+=P;continue}
    const wt=k=>Math.max(R[k].rev,0),ws=rec.reduce((s2,k)=>s2+wt(k),0);   // trọng số = doanh thu dương của dòng có chi tiêu ads
    rec.forEach(k=>{share[k][c]+=ws>0?P*wt(k)/ws:P/rec.length})}
  const ownTot=leaves.reduce((s2,k)=>s2+R[k].own.L+R[k].own.M+R[k].own.T,0),poolTot=pool.L+pool.M+pool.T,ratioAuto=ownTot>0?poolTot/ownTot*100:0;
  const pctOf=ym=>{const x=store[ym]&&store[ym]._pct;return(typeof x==='number'&&isFinite(x))?x:ratioAuto};
  CR.pctInfo={auto:ratioAuto,vals:CR.ym.map(ym=>({ym,pct:pctOf(ym),manual:!!(store[ym]&&typeof store[ym]._pct==='number')}))};
  const V={};
  leaves.forEach(k=>{
    const o=R[k],m=n=>crMan(store,k,n),g=n=>m(n)||0;
    const Lc={L:o.own.L+share[k].L,M:o.own.M+share[k].M,T:o.own.T+share[k].T};
    const K=Lc.L+Lc.M+Lc.T,auto=share[k].L+share[k].M+share[k].T,W=CR.ym.reduce((s2,ym)=>s2+pctOf(ym)/100*(ownM[k][ym]||0),0);
    const U=K-(g('V')+W+g('X')),G=g('G'),H=g('H'),I=g('I'),J=g('J'),Cc=U+G+H+I+J,D=o.rev;
    V[k]={B:o.ord-o.can,C:Cc,D,E:D>0?Cc/D*100:0,F:U,G,H,I,J,K,L:Lc.L,M:Lc.M,T:Lc.T,U,V:g('V'),W,X:g('X'),Y:g('Y'),_o:o,_auto:auto,_own:o.own,_share:share[k]};
  });
  const vis=k=>k==='OTHER'||CR_SUM.some(c=>Math.abs(V[k][c])>0.5)||V[k]._o.ord||V[k]._o.can||V[k]._o.rev;
  const sumOf=ks=>{const t={};CR_SUM.forEach(c=>{t[c]=ks.reduce((s2,k)=>s2+V[k][c],0)});t.E=t.D>0?t.C/t.D*100:0;return t};
  const rows=[{id:'tot',kind:'tot',label:'TỔNG',vals:sumOf(leaves),ks:leaves}];
  for(const cat of C.cats){const kids=cat.children.filter(vis);if(!kids.length)continue;
    rows.push({id:'cat:'+cat.label,kind:'cat',label:cat.label,vals:sumOf(kids),ks:kids});
    kids.forEach(k=>rows.push({id:k,kind:'leaf',label:C.rowLabels[k]||k,vals:V[k],key:k}))}
  rows.push({id:'OTHER',kind:'other',label:C.other,vals:V.OTHER,key:'OTHER'});
  return {rows,store,pool,ratioAuto};
}
const crPctIn=v=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:2}),crInt=v=>f(Math.round(v)),crPct=v=>Number(v).toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
function crCell(row,c,store){
  const v=row.vals,leaf=row.kind==='leaf'||row.kind==='other',ym=CR.ym[0]||'',ml='theo tỷ lệ doanh thu, chỉ chia cho sản phẩm có chi tiêu ads trong kỳ lọc';
  const parts=col=>row.ks?row.ks.map(k=>crInt(crCellVal(k,col))).join(' + '):'';
  let txt,title='',cls='',edit=false,val='',ph='';
  if(c==='E'){txt=crPct(v.E);const st=(v.D>0&&v.C>0)?stAbs(v.E,CFG.COST_RATIO):'nu';cls='cm '+(st==='nu'?'':'t-'+st);
    title=`E = C ÷ D × 100\n= ${crInt(v.C)} ÷ ${crInt(v.D)} = ${txt}\n(nếu D ≤ 0 thì hiển thị 0,00%)`}
  else{
    txt=crInt(v[c]);
    if(!leaf){
      title=`${c} = tổng các dòng sản phẩm${row.kind==='cat'?' của "'+row.label+'"':' (toàn bộ)'}\n= ${row.ks.length>8?'tổng '+row.ks.length+' dòng':parts(c)} = ${txt}`;
    }else if(c==='B')title=`B = Số đơn mua − Số đơn hoàn hủy\n= ${f(v._o.ord)} − ${f(v._o.can)} = ${txt}\nNguồn: tab Doanh_thu (So_Don_Mua, So_Don_Hoan) của sản phẩm "${row.label}"`;
    else if(c==='C')title=`C = F + G + H + I + J\n= ${crInt(v.F)} + ${crInt(v.G)} + ${crInt(v.H)} + ${crInt(v.I)} + ${crInt(v.J)} = ${txt}`;
    else if(c==='D')title=`D = tổng cột Doanh_thu (doanh thu thực, đã trừ hoàn) của "${row.label}" trong kỳ lọc = ${txt}`;
    else if(c==='F')title=`F = cột U = ${txt}`;
    else if(c==='K')title=`K = L + M + T\n= ${crInt(v.L)} + ${crInt(v.M)} + ${crInt(v.T)} = ${txt}`;
    else if(c==='W'){const own=v._own.L+v._own.M+v._own.T,pv=(CR.pctInfo&&CR.pctInfo.vals)||[];
      const ptxt=pv.length===1?`${crPctIn(pv[0].pct)}%`:'tỷ lệ của từng tháng',src=pv.length===1?(pv[0].manual?'nhập tay ở ô phía trên bảng':`tự động = chi phí Branding ÷ chi tiêu ads (${crPctIn(CR.pctInfo.auto)}%)`):'theo từng tháng';
      title=`W (Chi phí Brand) = tỷ lệ % Brand × chi tiêu ads của "${row.label}"\n= ${ptxt} × ${crInt(own)} = ${txt}\nTỷ lệ: ${src}\nChỉ dòng có chi tiêu ads mới có phần Brand.`}
    else if(c==='U')title=`U = K − (V + W + X)\n= ${crInt(v.K)} − (${crInt(v.V)} + ${crInt(v.W)} + ${crInt(v.X)}) = ${txt}`;
    else if(c==='L'||c==='M'||c==='T'){
      const ac=CFG.COSTREP.accounts.find(x=>x.col===c);
      title=`${c} = chi tiêu quảng cáo tại tài khoản "${ac?ac.label:c}" của các chiến dịch thuộc "${row.label}" (${crInt(v._own[c])}) + phần chi phí chiến dịch Branding được chia (${crInt(v._share[c])}; cách chia: ${ml})\n= ${txt}`;
    }
    if(leaf&&CR_IN.includes(c)){
      const man=crMan(store,row.key,c);
      title=`${(CR_HEAD.find(h=>h[0]===c)||[])[1]||c} = nhập tay trên dòng này, lưu theo tháng ${ym}. Dòng danh mục và dòng tổng tự cộng.\nĐang dùng: ${txt}`;
      if(CR.edit){edit=true;val=man===undefined?'':crInt(man);ph=''}
    }
  }
  return {txt,title,cls,edit,val,ph};
}
const crCellVal=(k,c)=>CR._V&&CR._V[k]?CR._V[k][c]:0;
function crTd(row,c,store){
  const cell=crCell(row,c,store);
  if(cell.edit)return `<td title="${esc(cell.title)}"><input class="ci" data-r="${esc(row.key)}" data-c="${c}" value="${esc(cell.val)}" placeholder="${esc(cell.ph)}" title="${esc(cell.title)}" inputmode="numeric" autocomplete="off"></td>`;
  return `<td data-id="${esc(row.id+'|'+c)}" class="${cell.cls}" title="${esc(cell.title)}">${cell.txt}</td>`;
}
function crHtml(m){
  const g1=CR_HEAD.slice(0,9),g2=CR_HEAD.slice(9,13),g3=CR_HEAD.slice(13);
  const th=h=>`<th title="${esc(h[2])}">${esc(h[1])}</th>`;
  const head=`<thead><tr><th class="cm" title="Tháng và khoảng ngày theo bộ lọc tổng của báo cáo">${esc(crLabel(CR.a,CR.b))}</th><th colspan="9">FACEBOOK - WEB - HOTLINE - CSKH</th><th colspan="4">CHI TIẾT CÁC TÀI KHOẢN QUẢNG CÁO</th><th colspan="5">NỘI BỘ<br>PHÂN BỔ CHI PHÍ QUẢNG CÁO</th></tr><tr><th>BẢNG KẾ TOÁN</th>${[...g1,...g2,...g3].map(th).join('')}</tr></thead>`;
  const body=m.rows.map(r=>{
    const cls=r.kind==='tot'?'cr-tot':(r.kind==='cat'||r.kind==='other')?'cr-cat':'ch';
    const lt=r.kind==='tot'?'Tổng của tất cả các dòng sản phẩm':(r.kind==='cat'?`Danh mục: tổng các sản phẩm ${r.ks.map(k=>CFG.COSTREP.rowLabels[k]||k).join(', ')}`:(r.kind==='other'?'Khác = doanh thu của sản phẩm chưa có tên trong danh sách, chi tiêu của chiến dịch không có mã sản phẩm, và các khoản nhập tay':`Sản phẩm: ${r.label} (các chiến dịch có mã trong CFG.PRODUCTS)`));
    return `<tr class="${cls}"><td title="${esc(lt)}">${esc(r.label)}</td>${CR_COLS.map(c=>crTd(r,c,m.store)).join('')}</tr>`}).join('');
  return `<table class="crt" id="crtbl">${head}<tbody>${body}</tbody></table>`;
}
function crPatch(m){
  const idx={};
  m.rows.forEach(r=>{CR_COLS.forEach(c=>{const cell=crCell(r,c,m.store);if(!cell.edit)idx[r.id+'|'+c]=cell})});
  document.querySelectorAll('#crwrap [data-id]').forEach(el=>{const cell=idx[el.dataset.id];if(!cell)return;el.textContent=cell.txt;el.title=cell.title;el.className=cell.cls});
  document.querySelectorAll('#crwrap input.ci').forEach(el=>{const row=m.rows.find(r=>r.key===el.dataset.r);if(!row)return;const cell=crCell(row,el.dataset.c,m.store);el.placeholder=cell.ph;el.title=cell.title});
}
function crRecalc(patch){
  const m=crCompute();CR._V={};m.rows.forEach(r=>{if(r.key)CR._V[r.key]=r.vals});
  // tính lại một lần nữa để các ô tổng có _V đầy đủ khi tạo tiêu đề
  const m2=crCompute();
  if(patch)crPatch(m2);else $('#crwrap').innerHTML=crHtml(m2);
  return m2;
}
function drawCostRep(a,b){
  CR.a=a;CR.b=b;CR.ym=crMonths(a,b);CR.edit=CR.ym.length===1;
  const m=crRecalc(false);
  {const st0=crLoad(),mv=CR.edit&&st0[CR.ym[0]]&&typeof st0[CR.ym[0]]._pct==='number'?st0[CR.ym[0]]._pct:null,pi=$('#crpct');
   pi.disabled=!CR.edit;pi.value=mv===null?'':crPctIn(mv);pi.placeholder=crPctIn(m.ratioAuto)}
  $('#crstate').textContent=CR.edit?`Số nhập tay được lưu trong trình duyệt này, theo tháng ${CR.ym[0]}.`:'Kỳ lọc trải nhiều tháng: các ô nhập tay chỉ hiển thị tổng các tháng. Chọn kỳ nằm trong một tháng để nhập.';
  $('#crclear').disabled=!CR.edit;
  const um=Object.entries(CR.unmatched);
  $('#crnote').innerHTML=(um.length?`<div class="note st-warn">Có chi tiêu ở tài khoản quảng cáo chưa gán cột L / M / T nên chưa nằm trong bảng: ${um.map(([n,v])=>esc(n)+' ('+f(v)+')').join('; ')}. Thêm tài khoản vào CFG.COSTREP.accounts.</div>`:'')+
   `<div class="mu" style="margin-top:6px">Quy ước: SL = số đơn mua − số đơn hoàn hủy; doanh thu = cột Doanh_thu (thuần). Chi phí chiến dịch gắn vào sản phẩm theo mã trong tên chiến dịch (CFG.PRODUCTS); chiến dịch chứa chữ "${esc(CFG.BRANDING_KEYWORD)}" được cộng lại rồi chia cho các sản phẩm có chi tiêu ads trong kỳ lọc theo tỷ lệ doanh thu (doanh thu cao chịu nhiều hơn; sản phẩm không có chi tiêu ads thì không được chia; nếu tất cả sản phẩm có chi tiêu đều không có doanh thu dương thì chia đều). Phần chia này nằm trong cột L (và M, T). Cột W (Chi phí Brand) tính riêng: tỷ lệ % Brand nhập ở ô phía trên bảng × chi tiêu ads của dòng, chỉ dòng có chi tiêu ads mới có W; để trống ô % thì dùng tỷ lệ thực tế của kỳ lọc (chi phí Branding ÷ chi tiêu ads = ${crPctIn(m.ratioAuto)}%). Các sản phẩm chưa có dữ liệu trong kỳ lọc không hiển thị. Dòng "${esc(CFG.COSTREP.other)}" gom sản phẩm và chiến dịch không có trong danh sách.</div>`;
}
$('#crwrap').addEventListener('change',e=>{
  const t=e.target;if(!t||!t.dataset||!t.dataset.c||!CR.edit)return;
  const st=crLoad(),ym=CR.ym[0],key=t.dataset.r,c=t.dataset.c,raw=String(t.value||'').trim();
  st[ym]=st[ym]||{};st[ym][key]=st[ym][key]||{};
  if(raw===''||!isFinite(num(raw)))delete st[ym][key][c];else st[ym][key][c]=num(raw);
  if(!Object.keys(st[ym][key]).length)delete st[ym][key];
  crSave(st);
  if(raw!==''&&isFinite(num(raw)))t.value=crInt(num(raw));else t.value='';
  crRecalc(true);
});
$('#crpct').addEventListener('change',()=>{
  if(!CR.edit)return;
  const st=crLoad(),ym=CR.ym[0],raw=String($('#crpct').value||'').trim();
  const p=parseFloat(raw.replace('%','').replace(/\s/g,'').replace(',','.'));
  st[ym]=st[ym]||{};
  if(raw===''||!isFinite(p)||p<0){delete st[ym]._pct;$('#crpct').value=''}else{st[ym]._pct=p;$('#crpct').value=crPctIn(p)}
  crSave(st);crRecalc(true);
});
$('#crclear').addEventListener('click',()=>{
  if(!CR.edit)return;
  if(typeof confirm==='function'&&!confirm(`Xóa toàn bộ số đã nhập tay của tháng ${CR.ym[0]} (cột G, H, I, J, V, X, Y và tỷ lệ % Brand)?`))return;
  const st=crLoad();delete st[CR.ym[0]];crSave(st);drawCostRep(CR.a,CR.b);
});
