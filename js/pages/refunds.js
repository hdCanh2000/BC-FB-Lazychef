/* Báo cáo hoàn hủy */
mountPage(`
<section class="page" id="pg-refund" hidden>
  <div class="sec">Đơn hoàn hủy</div>
  <div class="grid" id="cancel"></div>
  <div id="cancelnote"></div>

  <div class="card"><h2>So sánh theo
    <select id="unit"><option value="w">tuần</option><option value="m" selected>tháng</option><option value="q">quý</option><option value="y">năm</option></select></h2>
    <div class="opts" id="cmpopts"></div>
    <div class="pbox" style="margin-bottom:10px"><div class="k">Doanh thu hoàn hủy và tỷ lệ hoàn hủy theo kỳ <span class="mu">· cột = DT hoàn hủy, đường = tỷ lệ hoàn hủy (số đơn hoàn hủy ÷ số đơn mua) như bảng bên dưới</span></div><div class="pc tall"><canvas id="chRef"></canvas></div></div>
    <div class="sc" id="cmp"></div>
    <div class="mu" style="margin-top:6px">Kỳ gần nhất có thể chưa đủ ngày nên số liệu thấp hơn là bình thường. % là thay đổi so với kỳ ngay trước. Số đơn thực = số đơn mua − số đơn hoàn hủy. ROAS và Chi tiêu / DT thực dùng cùng cột Chi tiêu tổng (theo hai ô tích).</div></div>
</section>
`);

function compare(){
  const u=$('#unit').value,m={};
  const key=s=>{if(u==='y')return s.slice(0,4);if(u==='m')return s.slice(0,7);
    if(u==='q')return s.slice(0,4)+'-Q'+(Math.floor((+s.slice(5,7)-1)/3)+1);
    const w=(new Date(s).getUTCDay()+6)%7;return addDays(s,-w)};
  const vk=COSTOPT.vat?1+CFG.VAT:1;
  const g=k=>m[k]||(m[k]={spend:0,rev:0,ord:0,canOrd:0,canRev:0});
  for(const r of FB){if(COSTOPT.exBr&&BR.has(String(r[1])))continue;g(key(r[0])).spend+=r[4]*vk}
  for(const r of REV){const o=g(key(r.date));o.rev+=r.rev;o.ord+=r.ord;o.canOrd+=r.canOrd;o.canRev+=r.canRev}
  const ks=Object.keys(m).sort().reverse();
  if(typeof Chart!=='undefined'){
    if(chartRef){chartRef.destroy();chartRef=null}
    const ps=ks.slice(0,16).reverse(),rateOf=k=>{const o=m[k];return(COL.canOrd>=0&&COL.ord>=0&&o.ord>0)?o.canOrd/o.ord*100:null};
    chartRef=new Chart($('#chRef'),{type:'bar',
      data:{labels:ps.map(k=>u==='w'?k.slice(5):k),datasets:[
        {type:'bar',label:'DT hoàn hủy',data:ps.map(k=>COL.canRev>=0?m[k].canRev:0),backgroundColor:'#ef444499',borderColor:'#ef4444',borderWidth:1,yAxisID:'y',order:2},
        {type:'line',label:'Tỷ lệ hoàn hủy (%)',data:ps.map(rateOf),borderColor:'#1877f2',backgroundColor:'#1877f2',tension:.25,pointRadius:3,yAxisID:'y1',order:1}]},
      options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
        scales:{y:{position:'left',ticks:{callback:v=>f(v/1e6,1)+'M'},title:{display:true,text:'DT hoàn hủy'}},
          y1:{position:'right',grid:{drawOnChartArea:false},ticks:{callback:v=>f(v,0)+'%'},title:{display:true,text:'Tỷ lệ hoàn hủy'}}},
        plugins:{tooltip:{callbacks:{label:c=>c.datasetIndex===0?`DT hoàn hủy: ${f(c.parsed.y)}`:`Tỷ lệ hoàn hủy: ${c.parsed.y===null?'—':f(c.parsed.y,1)+'%'}`}}}}});
  }
  $('#cmpopts').innerHTML=`<label><input type="checkbox" data-opt="vat"${COSTOPT.vat?' checked':''}> Cộng ${f(CFG.VAT*100,0)}% VAT vào chi tiêu</label><label><input type="checkbox" data-opt="exBr"${COSTOPT.exBr?' checked':''}> Chi tiêu không gồm Branding (loại chiến dịch Branding)</label>`;
  const hd=['Kỳ','Chi tiêu tổng','% chi tiêu','Số đơn thực','Doanh thu thực','% doanh thu thực','ROAS','Chi tiêu tổng / DT thực','Số đơn hoàn hủy','DT hoàn hủy','Tỷ lệ hoàn hủy'];
  $('#cmp').innerHTML=tbl(hd,ks.slice(0,16).map((k,i)=>{
    const o=m[k],p=m[ks[i+1]]||null,ok=o.rev>0&&o.spend>0,cr=ok?o.spend/o.rev*100:null,rt=o.ord>0?o.canOrd/o.ord*100:null;
    return [u==='w'?'Tuần '+k:k,f(o.spend),p?dHtml(pch(o.spend,p.spend),null):'—',COL.ord>=0?f(o.ord-o.canOrd):dash,f(o.rev),p?dHtml(pch(o.rev,p.rev),true):'—',
      ok?f(o.rev/o.spend,2):dash,cr===null?dash:pill(f(cr,1)+'%',stAbs(cr,CFG.COST_RATIO)),COL.canOrd>=0?f(o.canOrd):dash,COL.canRev>=0?f(o.canRev):dash,
      (COL.canOrd>=0&&COL.ord>=0&&rt!==null)?pill(f(rt,1)+'%',stAbs(rt,CFG.CANCEL_RATE)):dash];
  }));
}
