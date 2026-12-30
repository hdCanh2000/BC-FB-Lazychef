/* Báo cáo doanh thu (trang) */
mountPage(`
<section class="page" id="pg-rev" hidden>
  <div id="rv"></div>
</section>
`);

function revDims(a,b,pa,pb){
  PIES.forEach(c=>c.destroy());PIES=[];PIEQ=[];BARS.forEach(c=>c.destroy());BARS=[];BARQ=[];
  const pj=DIMS.findIndex(i=>/san pham/.test(norm(RC[i]))&&!/nhom|danh muc|loai/.test(norm(RC[i])));
  let h='',done=false;
  DIMS.forEach((ci,j)=>{
    const {cur,prv,t}=aggBy(r=>String(r.dim[j]??'').trim()||'(trống)',a,b,pa,pb);
    const rows=Object.entries(cur).sort((x,y)=>y[1].rev-x[1].rev);
    if(rows.length){
      const hd=[esc(RC[ci]),'Doanh thu','Tỷ trọng','So kỳ trước'];
      if(COL.ord>=0)hd.push('Số đơn');
      if(COL.canOrd>=0){hd.push('Đơn hoàn hủy');if(COL.ord>=0)hd.push('Tỷ lệ hoàn hủy')}
      if(COL.canRev>=0)hd.push('DT hoàn hủy');
      const body=rows.map(([k,o])=>{
        const r=[esc(k),f(o.rev),f(t?o.rev/t*100:0,1)+'%',prv[k]?dHtml(pch(o.rev,prv[k]),true):'<span class="t-nu">mới</span>'];
        if(COL.ord>=0)r.push(f(o.ord));
        if(COL.canOrd>=0){r.push(f(o.canOrd));if(COL.ord>=0){const rt=o.ord?o.canOrd/o.ord*100:null;r.push(rt===null?'—':pill(f(rt,1)+'%',stAbs(rt,CFG.CANCEL_RATE)))}}
        if(COL.canRev>=0)r.push(f(o.canRev));
        return r});
      let tblHtml;
      if(j===pj){
        const tot={rev:0,ord:0,canOrd:0,canRev:0};rows.forEach(([k,o])=>{tot.rev+=o.rev;tot.ord+=o.ord;tot.canOrd+=o.canOrd;tot.canRev+=o.canRev});
        const prevTot=Object.values(prv).reduce((s2,v)=>s2+v,0);
        const tcells=['Tổng',f(tot.rev),t?'100%':'—',prevTot?dHtml(pch(tot.rev,prevTot),true):'<span class="t-nu">mới</span>'];
        if(COL.ord>=0)tcells.push(f(tot.ord));
        if(COL.canOrd>=0){tcells.push(f(tot.canOrd));if(COL.ord>=0){const rt=tot.ord?tot.canOrd/tot.ord*100:null;tcells.push(rt===null?'—':pill(f(rt,1)+'%',stAbs(rt,CFG.CANCEL_RATE)))}}
        if(COL.canRev>=0)tcells.push(f(tot.canRev));
        tblHtml=tblT(hd,body,tcells);
      }else tblHtml=tbl(hd,body);
      h+=`<div class="card"><h2>Doanh thu thực tế theo ${esc(RC[ci])}</h2>${j===pj?revVisHtml('pie-prod',rows,prv):''}<div class="sc">${tblHtml}</div></div>`}
    if(j===pj){h+=costProductCard(pj,a,b)+catCard(pj,a,b,pa,pb)+costCatCard(pj,a,b);done=true}
  });
  if(!done)h+=costProductCard(-1,a,b)+catCard(-1,a,b,pa,pb)+costCatCard(-1,a,b);
  $('#rv').innerHTML=h;$('#kpisec').innerHTML=kpiSection(b,pj);drawPies();
}
$('#rv').addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.opt){COSTOPT[t.dataset.opt]=!!t.checked;render()}});
