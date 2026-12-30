/* Chi phí / doanh thu theo sản phẩm, danh mục */

/* ===== Chi phí / doanh thu theo sản phẩm & danh mục ===== */
const famOfName=nm=>{const n=norm(nm);if(CFG.PRODUCT_OTHER_KW.some(k=>n.includes(k)))return'OTHER';
  const p=CFG.PRODUCTS.find(p=>p.kw.some(k=>n.includes(k)));return p?p.code:'OTHER'};
const FKEYS=['own','alloc','total','net','refund','gross','mess','pur'];
function famAgg(a,b,pj,vat){
  const mk=()=>({own:0,alloc:0,total:0,net:0,refund:0,gross:0,mess:0,pur:0}),R={};
  CFG.PRODUCTS.forEach(p=>R[p.code]=mk());R.OTHER=mk();
  const vk=(vat===undefined?COSTOPT.vat:vat)?1+CFG.VAT:1;
  let pool=0,pm=0,pp=0;const pc={};
  for(const r of FB){if(r[0]<a||r[0]>b)continue;
    const id=String(r[1]),fam=CAMPFAM[id],br=BR.has(id);
    if(fam){R[fam].mess+=r[9];R[fam].pur+=r[11];if(!br||!COSTOPT.exBr)R[fam].own+=r[4]*vk}
    else{pm+=r[9];pp+=r[11];if(!br||!COSTOPT.exBr){pool+=r[4]*vk;pc[id]=(pc[id]||0)+r[4]*vk}}}
  if(pj>=0)for(const r of REV){if(r.date<a||r.date>b)continue;
    const o=R[famOfName(String(r.dim[pj]??''))];o.net+=r.rev;o.refund+=r.canRev}
  let left=pool;
  if(COSTOPT.alloc){const ks=Object.keys(R),pos=ks.reduce((s,k)=>s+Math.max(R[k].net,0),0);
    if(pos>0&&pool>0){ks.forEach(k=>{R[k].alloc=pool*Math.max(R[k].net,0)/pos});left=0}}
  Object.values(R).forEach(o=>{o.gross=o.net+o.refund;o.total=o.own+o.alloc});
  return {R,left,pm,pp,pc};
}
const dash='<span class="t-nu">–</span>';
const nz=x=>x?f(x):dash;
const tblT=(h,r,t)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}<tr class="tot">${t.map(c=>`<td>${c}</td>`).join('')}</tr></tbody></table>`;
function sumAll(os,g){const t={own:g.left,alloc:0,total:g.left,net:0,refund:0,gross:0,mess:g.pm,pur:g.pp};os.forEach(o=>{FKEYS.forEach(k=>{t[k]+=o[k]})});return t}
function costTable(first,rows,g){
  const hd=[first,'CP chiến dịch riêng','CP chung phân bổ','Tổng chi phí','Doanh thu bán','Hoàn','Doanh thu thuần','CP / DT','Mess','Mua (Pixel)'];
  const cp=o=>(o.net>0&&o.total>0)?pill(f(o.total/o.net*100,1)+'%',stAbs(o.total/o.net*100,CFG.COST_RATIO)):dash;
  const line=(l,o)=>[l,nz(o.own),nz(o.alloc),`<b>${nz(o.total)}</b>`,f(o.gross),nz(o.refund),f(o.net),cp(o),nz(o.mess),nz(o.pur)];
  const body=rows.map(([l,o])=>line(esc(l),o));
  if(g.left>0||g.pm||g.pp)body.push([`<span class="mu">Chiến dịch chung (chưa gắn sản phẩm)</span>`,nz(g.left),dash,`<b>${nz(g.left)}</b>`,dash,dash,dash,dash,nz(g.pm),nz(g.pp)]);
  return tblT(hd,body,line('Tổng',sumAll(rows.map(x=>x[1]),g)));
}
const costOpts=()=>`<div class="opts"><label><input type="checkbox" data-opt="alloc"${COSTOPT.alloc?' checked':''}> Phân bổ chi phí chiến dịch chung theo tỷ trọng doanh thu</label><label><input type="checkbox" data-opt="vat"${COSTOPT.vat?' checked':''}> Cộng ${f(CFG.VAT*100,0)}% VAT vào chi phí</label><label><input type="checkbox" data-opt="exBr"${COSTOPT.exBr?' checked':''}> Loại trừ chi tiêu chiến dịch Branding</label></div>`;
const kpiOpts=()=>`<div class="opts"><label><input type="checkbox" data-opt="exBr"${COSTOPT.exBr?' checked':''}> Loại trừ chi tiêu chiến dịch Branding (chỉ giữ chiến dịch không chứa chữ "${esc(CFG.BRANDING_KEYWORD)}")</label><label><input type="checkbox" data-opt="alloc"${COSTOPT.alloc?' checked':''}> Phân bổ chi phí chung theo tỷ trọng doanh thu (bảng sản phẩm)</label></div>`;
function poolInfo(g,a,b){
  const ids=new Set();let brS=0;
  for(const r of FB){if(r[0]<a||r[0]>b)continue;const id=String(r[1]);if(r[4]>0)ids.add(id);if(BR.has(id))brS+=r[4]}
  let m=0;ids.forEach(id=>{if(CAMPFAM[id])m++});
  const pc=Object.entries(g.pc).sort((x,y)=>y[1]-x[1]).slice(0,15);
  return `<div class="mu" style="margin-top:6px">Nhận diện ${m}/${ids.size} chiến dịch có chi tiêu theo mã sản phẩm trong tên chiến dịch. ${COSTOPT.exBr?`Đã loại ${f(brS)} chi tiêu chiến dịch Branding.`:`Đã tính cả ${f(brS)} chi tiêu chiến dịch Branding.`}${COSTOPT.vat?' Chi phí đã gồm VAT.':''} Doanh thu thuần = cột Doanh_thu của tab Doanh_thu (đã trừ hoàn); Doanh thu bán = thuần + hoàn.</div>
  <details style="margin-top:6px"><summary class="mu" style="cursor:pointer">Xem chiến dịch chưa gắn sản phẩm (tính vào chi phí chung)</summary><div class="mu">${pc.length?pc.map(([id,s])=>`${esc((NAMES.campaign||{})[id]||id)}: ${f(s)}`).join('<br>'):'Không có'}</div></details>`;
}
const noProd=T=>`<div class="card st-warn"><h2>${T}</h2><div class="mu">Chưa tìm thấy cột sản phẩm trong tab Doanh_thu (tên cột cần chứa chữ "sản phẩm") nên chưa tính được.</div></div>`;
function costProductCard(pj,a,b){
  const T='Chi phí / doanh thu theo sản phẩm';
  if(pj<0)return noProd(T);
  const g=famAgg(a,b,pj),R=g.R,act=o=>FKEYS.some(k=>o[k]);
  const list=[...CFG.PRODUCTS.map(p=>[p.label,R[p.code]]),['Khác',R.OTHER]].filter(x=>act(x[1])).sort((x,y)=>(y[1].total-x[1].total)||(y[1].net-x[1].net));
  return `<div class="card"><h2>${T} <span class="mu" style="font-weight:400">Chi phí từ tên chiến dịch · doanh thu từ tab Doanh_thu</span></h2>${costOpts()}<div class="sc">${costTable('Sản phẩm',list,g)}</div>${poolInfo(g,a,b)}</div>`;
}
function costCatCard(pj,a,b){
  const T='Chi phí / doanh thu theo danh mục';
  if(pj<0)return noProd(T);
  const g=famAgg(a,b,pj),order=[...CFG.CATEGORIES.map(c=>c.name),CFG.CATEGORY_OTHER],C={};
  order.forEach(n=>{C[n]={own:0,alloc:0,total:0,net:0,refund:0,gross:0,mess:0,pur:0}});
  const add=(c,o)=>{FKEYS.forEach(k=>{C[c][k]+=o[k]})};
  CFG.PRODUCTS.forEach(p=>add(order.includes(p.cat)?p.cat:CFG.CATEGORY_OTHER,g.R[p.code]));add(CFG.CATEGORY_OTHER,g.R.OTHER);
  return `<div class="card"><h2>${T} <span class="mu" style="font-weight:400">Gộp từ bảng theo sản phẩm</span></h2>${costOpts()}<div class="sc">${costTable('Danh mục',order.map(n=>[n,C[n]]),g)}</div></div>`;
}
