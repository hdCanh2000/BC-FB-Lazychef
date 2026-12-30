/* Biểu đồ và bảng doanh thu */


let PIES=[],PIEQ=[];
const PIE_COLORS=['#1877f2','#16a34a','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#84cc16'],PIE_OTHER='#94a3b8';
const shortTxt=s=>s.length>34?s.slice(0,33)+'…':s;
function aggBy(keyOf,a,b,pa,pb){
  const cur={},prv={};let t=0;
  for(const r of REV){const k=keyOf(r);
    if(r.date>=a&&r.date<=b){const o=cur[k]||(cur[k]={rev:0,ord:0,canOrd:0,canRev:0});o.rev+=r.rev;o.ord+=r.ord;o.canOrd+=r.canOrd;o.canRev+=r.canRev;t+=r.rev}
    else if(r.date>=pa&&r.date<=pb){prv[k]=(prv[k]||0)+r.rev}}
  return {cur,prv,t};
}
const GROW_COLORS={ok:'#16a34a',warn:'#f59e0b',bad:'#ef4444'};
let BARQ=[],BARS=[],chartRef=null;
const growthSt=(cur,prev)=>{
  if(!prev)return cur>0?'ok':(cur<0?'bad':'warn');
  const pc=(cur-prev)/Math.abs(prev)*100;
  return Math.abs(pc)<CFG.TREND.stable?'warn':(pc>0?'ok':'bad');
};
const wrapLbl=(s,w=16,maxLines=3)=>{
  const lines=[];let cur='';
  for(const wd of String(s).split(/\s+/)){if(cur&&(cur+' '+wd).length>w){lines.push(cur);cur=wd}else cur=(cur?cur+' ':'')+wd}
  if(cur)lines.push(cur);
  if(lines.length>maxLines){const l=lines.slice(0,maxLines);l[maxLines-1]+='…';return l}
  return lines;
};
function revVisHtml(pre,rows,prv){
  const none=t=>`<div class="pbox"><div class="k">${t}</div><div class="mu" style="padding:60px 0;text-align:center">Không có dữ liệu trong kỳ</div></div>`;
  const pos=rows.map(([k,o])=>[String(k),Number(o.rev)||0]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);
  let pie;
  if(!pos.length)pie=none('Tỷ trọng doanh thu');
  else{
    const items=pos.slice(0,8),rest=pos.slice(8);
    if(rest.length)items.push([`Khác (${rest.length})`,rest.reduce((s,x)=>s+x[1],0)]);
    PIEQ.push({id:pre+'-rev',labels:items.map(x=>x[0]),values:items.map(x=>x[1]),other:rest.length>0});
    pie=`<div class="pbox"><div class="k">Tỷ trọng doanh thu</div><div class="pc tall"><canvas id="${pre}-rev"></canvas></div></div>`;
  }
  const cm={};rows.forEach(([k,o])=>{cm[String(k)]=o.rev});
  let its=[...new Set([...Object.keys(cm),...Object.keys(prv)])].map(k=>({k,cur:cm[k]||0,prev:prv[k]||0})).filter(x=>x.cur||x.prev).sort((x,y)=>(y.cur-x.cur)||(y.prev-x.prev));
  if(its.length>10){const rest=its.slice(10);its=its.slice(0,10);its.push({k:`Khác (${rest.length})`,cur:rest.reduce((s,x)=>s+x.cur,0),prev:rest.reduce((s,x)=>s+x.prev,0)})}
  let bar;
  if(!its.length)bar=none('So sánh doanh thu các kỳ');
  else{
    BARQ.push({id:pre+'-cmp',items:its});
    bar=`<div class="pbox"><div class="k">So sánh doanh thu các kỳ <span class="mu">· cột trái nhạt = kỳ liền trước, cột phải đậm = kỳ này · </span><span class="pill p-ok">tăng</span> <span class="pill p-warn">duy trì (±${CFG.TREND.stable}%)</span> <span class="pill p-bad">giảm</span></div><div class="pc tall"><canvas id="${pre}-cmp"></canvas></div></div>`;
  }
  return `<div class="pies2">${pie}${bar}</div><div class="mu" style="margin-bottom:10px">Biểu đồ tròn chỉ tính các dòng có doanh thu dương, tối đa 8 dòng lớn nhất, phần còn lại gộp vào "Khác". Biểu đồ cột hiển thị tối đa 10 dòng lớn nhất, phần còn lại gộp vào "Khác"; màu theo thay đổi doanh thu kỳ này so với kỳ liền trước cùng độ dài.</div>`;
}
function drawPies(){
  if(typeof Chart==='undefined'){PIEQ=[];BARQ=[];return}
  const bg=getComputedStyle(document.documentElement).getPropertyValue('--card').trim();
  PIEQ.forEach(p=>{
    const el=$('#'+p.id);if(!el)return;
    const tot=p.values.reduce((s,v)=>s+v,0);
    PIES.push(new Chart(el,{type:'pie',
      data:{labels:p.labels.map(shortTxt),datasets:[{data:p.values,borderColor:bg,borderWidth:1,
        backgroundColor:p.labels.map((_,i)=>(p.other&&i===p.labels.length-1)?PIE_OTHER:PIE_COLORS[i%PIE_COLORS.length])}]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{
        legend:{position:'bottom',labels:{boxWidth:10,font:{size:11}}},
        tooltip:{callbacks:{title:c=>p.labels[c[0].dataIndex],label:c=>`${f(c.parsed)} (${f(c.parsed/tot*100,1)}%)`}}}}}));
  });
  PIEQ=[];
  BARQ.forEach(p=>{
    const el=$('#'+p.id);if(!el)return;
    const st=p.items.map(x=>growthSt(x.cur,x.prev));
    BARS.push(new Chart(el,{type:'bar',
      data:{labels:p.items.map(x=>wrapLbl(x.k)),datasets:[
        {label:'Kỳ trước',data:p.items.map(x=>x.prev),backgroundColor:st.map(k=>GROW_COLORS[k]+'55'),borderColor:st.map(k=>GROW_COLORS[k]),borderWidth:1},
        {label:'Kỳ này',data:p.items.map(x=>x.cur),backgroundColor:st.map(k=>GROW_COLORS[k])}]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{
        title:c=>p.items[c[0].dataIndex].k,
        label:c=>{const x=p.items[c.dataIndex],base=`${c.dataset.label}: ${f(c.parsed.y)}`;return(c.datasetIndex===1&&x.prev)?`${base} (${x.cur>=x.prev?'▲':'▼'} ${f(Math.abs((x.cur-x.prev)/Math.abs(x.prev)*100),1)}%)`:base}}}},
        scales:{x:{grid:{display:false},ticks:{autoSkip:false,maxRotation:0,minRotation:0,font:{size:10}}},y:{ticks:{callback:v=>f(v/1e6,1)+'M'}}}}}));
  });
  BARQ=[];
}
const catOf=nm=>{const n=norm(nm);for(const c of CFG.CATEGORIES){if(c.kw.some(k=>n.includes(k)))return c.name}return CFG.CATEGORY_OTHER};
function catCard(pj,a,b,pa,pb){
  if(pj<0)return `<div class="card st-warn"><h2>Doanh thu thực tế theo Danh mục</h2><div class="mu">Chưa tìm thấy cột sản phẩm trong tab Doanh_thu (tên cột cần chứa chữ "sản phẩm") nên chưa phân loại được danh mục.</div></div>`;
  const order=[...CFG.CATEGORIES.map(c=>c.name),CFG.CATEGORY_OTHER],cur={},prv={},prods={};
  order.forEach(n=>{cur[n]={rev:0,ord:0,canOrd:0,canRev:0};prv[n]=0;prods[n]=new Set()});
  for(const r of REV){const nm=String(r.dim[pj]??'').trim()||'(trống)',c=catOf(nm);
    if(r.date>=a&&r.date<=b){const o=cur[c];o.rev+=r.rev;o.ord+=r.ord;o.canOrd+=r.canOrd;o.canRev+=r.canRev;prods[c].add(nm)}
    else if(r.date>=pa&&r.date<=pb){prv[c]+=r.rev}}
  const rows=order.map(n=>[n,cur[n]]);
  const hd=['Danh mục','Doanh thu thực','So với kỳ trước'];
  if(COL.ord>=0)hd.push('Số đơn mua');
  if(COL.canOrd>=0){hd.push('Số đơn hủy');if(COL.ord>=0)hd.push('Tỷ lệ hoàn hủy')}
  if(COL.canRev>=0)hd.push('DT hoàn hủy');
  const list=order.map(n=>`<div style="margin-top:4px"><b>${esc(n)}</b>: ${prods[n].size?[...prods[n]].map(esc).join('; '):'—'}</div>`).join('');
  const body=rows.map(([n,o])=>{
    const r=[esc(n),f(o.rev),prv[n]?dHtml(pch(o.rev,prv[n]),true):(o.rev?'<span class="t-nu">mới</span>':'—')];
    if(COL.ord>=0)r.push(f(o.ord));
    if(COL.canOrd>=0){r.push(f(o.canOrd));if(COL.ord>=0){const rt=o.ord?o.canOrd/o.ord*100:null;r.push(rt===null?'—':pill(f(rt,1)+'%',stAbs(rt,CFG.CANCEL_RATE)))}}
    if(COL.canRev>=0)r.push(f(o.canRev));
    return r});
  const tot={rev:0,ord:0,canOrd:0,canRev:0};rows.forEach(([n,o])=>{tot.rev+=o.rev;tot.ord+=o.ord;tot.canOrd+=o.canOrd;tot.canRev+=o.canRev});
  const prevTot=Object.values(prv).reduce((s2,v)=>s2+v,0);
  const tcells=['Tổng',f(tot.rev),prevTot?dHtml(pch(tot.rev,prevTot),true):(tot.rev?'<span class="t-nu">mới</span>':'—')];
  if(COL.ord>=0)tcells.push(f(tot.ord));
  if(COL.canOrd>=0){tcells.push(f(tot.canOrd));if(COL.ord>=0){const rt=tot.ord?tot.canOrd/tot.ord*100:null;tcells.push(rt===null?'—':pill(f(rt,1)+'%',stAbs(rt,CFG.CANCEL_RATE)))}}
  if(COL.canRev>=0)tcells.push(f(tot.canRev));
  return `<div class="card"><h2>Doanh thu thực tế theo Danh mục</h2>${revVisHtml('pie-cat',rows,prv)}<div class="sc">${tblT(hd,body,tcells)}</div><details style="margin-top:8px"><summary class="mu" style="cursor:pointer">Xem sản phẩm thuộc từng danh mục (kỳ đang xem)</summary><div class="mu">${list}</div></details></div>`;
}
