/* Báo cáo tổng kênh */
mountPage(`
<section class="page" id="pg-total">
  <div class="card" id="alerts"></div>

  <div class="sec">Chỉ số tổng kênh</div>
  <div class="grid" id="kpi"></div>

  <div class="cols3">
    <div class="col"><div class="coltitle">Chi tiêu tổng kênh</div><div id="col1"></div></div>
    <div class="col"><div class="coltitle">Chi tiêu tổng kênh không gồm chiến dịch Branding</div><div id="col2"></div><div class="mu" id="realnote"></div></div>
    <div class="col"><div class="coltitle">Chi tiêu tổng kênh theo Doanh thu chiến dịch quảng cáo</div><div id="col3"></div><div class="mu">Doanh thu chiến dịch là giá trị đơn mua hàng do Facebook ghi nhận qua Pixel hoặc Conversions API, không phải doanh thu thực.</div></div>
  </div>

  <div class="card"><h2>Chi tiêu và doanh thu thực tế theo ngày</h2>
    <div style="position:relative;height:300px"><canvas id="ch"></canvas></div></div>
</section>
`);

const D_TOTAL=[
 {l:'Hiển thị',fn:o=>o.impr,up:true},
 {l:'Tiếp cận (cộng từng ngày)*',fn:o=>o.reach,up:true},
 {l:'Click vào link',fn:o=>o.clicks,up:true},
 {l:'CTR link',fn:o=>o.impr?o.clicks/o.impr*100:null,dg:2,u:'%',up:true},
 {l:'CPC link',fn:o=>o.clicks?o.spend/o.clicks:null,up:false},
 {l:'CPM',fn:o=>o.impr?o.spend/o.impr*1000:null,up:false},
 {l:'ThruPlay (view 15s)',fn:o=>o.thru,up:true},
 {l:'Tin nhắn',fn:o=>o.msg,up:true},
 {l:'Chi phí / tin nhắn',fn:o=>o.msg?o.spend/o.msg:null,up:false},
 {l:'Bình luận',fn:o=>o.cmt,up:true}
];
const D_COL1=[
 {l:'Chi tiêu',al:'Chi tiêu (tổng kênh)',fn:o=>o.spend,up:null},
 {l:'Doanh thu thực',fn:o=>o.rev,up:true},
 {l:'ROAS (Doanh thu thực / Chi tiêu)',al:'ROAS thực (tổng kênh)',fn:o=>o.spend?o.rev/o.spend:null,dg:2,up:true},
 {l:'Chi tiêu / doanh thu thực',al:'Chi tiêu / doanh thu thực (tổng kênh)',fn:o=>o.rev?o.spend/o.rev*100:null,dg:1,u:'%',up:false,abs:CFG.COST_RATIO}
];
const D_COL2=[
 {l:'Chi tiêu không bao gồm chiến dịch Branding',al:'Chi tiêu không gồm Branding',fn:o=>o.spendNB,up:null},
 {l:'Doanh thu thực',fn:o=>o.rev,up:true},
 {l:'ROAS (Doanh thu thực / Chi tiêu không gồm Branding)',al:'ROAS thực (không gồm Branding)',fn:o=>o.spendNB?o.rev/o.spendNB:null,dg:2,up:true},
 {l:'Chi tiêu / doanh thu thực',al:'Chi tiêu / doanh thu thực (không gồm Branding)',fn:o=>o.rev?o.spendNB/o.rev*100:null,dg:1,u:'%',up:false,abs:CFG.COST_RATIO}
];
const D_COL3=[
 {l:'Chi tiêu',al:'Chi tiêu (theo doanh thu chiến dịch)',fn:o=>o.spend,up:null},
 {l:'Doanh thu lấy từ các chiến dịch quảng cáo',al:'Doanh thu chiến dịch quảng cáo',fn:o=>o.frev,up:true},
 {l:'ROAS (Doanh thu chiến dịch / Chi tiêu)',al:'ROAS chiến dịch quảng cáo',fn:o=>o.spend?o.frev/o.spend:null,dg:2,up:true},
 {l:'Chi tiêu / doanh thu chiến dịch quảng cáo',fn:o=>o.frev?o.spend/o.frev*100:null,dg:1,u:'%',up:false,abs:CFG.COST_RATIO}
];
const D_CANCEL=[
 {l:'Số đơn hoàn hủy',fn:o=>o.canOrd,up:false,need:'canOrd'},
 {l:'Tỷ lệ đơn hoàn hủy',fn:o=>o.ord?o.canOrd/o.ord*100:null,dg:1,u:'%',up:false,abs:CFG.CANCEL_RATE,need:'canOrd'},
 {l:'Doanh thu hoàn hủy',fn:o=>o.canRev,up:false,need:'canRev'},
 {l:'Tỷ lệ doanh thu hoàn hủy',fn:o=>o.rev?o.canRev/o.rev*100:null,dg:1,u:'%',up:false,abs:CFG.CANCEL_RATE,need:'canRev'}
];
function alertsHtml(out){
  const ord={bad:0,warn:1,ok:2},lim={bad:99,warn:99,ok:5},cnt={bad:0,warn:0,ok:0},seen=new Set();
  const items=out.filter(x=>ord[x.st]!==undefined&&!seen.has(x.text)&&seen.add(x.text)).sort((x,y)=>ord[x.st]-ord[y.st]).filter(x=>++cnt[x.st]<=lim[x.st]);
  const lab={bad:'Cần xem xét ngay',warn:'Cần lưu ý',ok:'Điểm tốt'};
  return `<h2>Tóm tắt kỳ đang xem</h2>`+(items.length?['bad','warn','ok'].map(s=>{
    const l=items.filter(x=>x.st===s);return l.length?`<div class="mu" style="margin-top:6px">${lab[s]}</div>`+l.map(x=>`<span class="chip st-${s}">${esc(x.text)}</span>`).join(''):''}).join(''):'<div class="mu">Chưa có điểm nào nổi bật.</div>');
}
function alertsPanel(out){$('#alerts').innerHTML=alertsHtml(out)}
function legend(){
  const C=CFG;
  $('#legend').innerHTML=`<span class="pill p-ok">Xanh lá</span> điểm tốt · <span class="pill p-warn">Vàng</span> cần lưu ý · <span class="pill p-bad">Đỏ</span> cần xem xét ngay.<br>
  Chi tiêu / doanh thu (thực và chiến dịch quảng cáo): ≤${C.COST_RATIO.green}% xanh, đến ${C.COST_RATIO.red}% vàng, trên ${C.COST_RATIO.red}% đỏ. Tỷ lệ hoàn hủy: ≤${C.CANCEL_RATE.green}% xanh, đến ${C.CANCEL_RATE.red}% vàng, trên ${C.CANCEL_RATE.red}% đỏ.<br>
  Các chỉ số còn lại tô theo thay đổi so với kỳ liền trước: tốt lên từ ${C.CHANGE.warn}% là xanh, xấu đi từ ${C.CHANGE.warn}% là vàng, xấu đi từ ${C.CHANGE.alert}% là đỏ, thay đổi nhỏ hơn ${C.CHANGE.warn}% không tô màu. Chi tiêu chỉ hiển thị mức thay đổi, không tô màu. Với CPC, CPM, chi phí/tin nhắn, hoàn hủy thì giảm là tốt.<br>
  Bảng chi tiết chiến dịch: % bên phải mỗi số so với kỳ liền trước cùng độ dài, xanh = tốt lên từ ${C.TREND.stable}%, vàng = duy trì (dưới ${C.TREND.stable}%), đỏ = xấu đi từ ${C.TREND.stable}%.<br>
  Các ngưỡng trên là ước lượng mặc định, sửa trong phần CFG ở đầu đoạn script của file index.html.<br>
  Cách đọc tab Doanh_thu: cột ngày = "${esc(RC[0]||'')}"; doanh thu = "${esc(RC[COL.rev]||'không có')}"; số đơn = "${esc(RC[COL.ord]||'không có')}"; đơn hoàn hủy = "${esc(RC[COL.canOrd]||'không có')}"; doanh thu hoàn hủy = "${esc(RC[COL.canRev]||'không có')}"; cột phân loại = ${DIMS.length?DIMS.map(i=>'"'+esc(RC[i])+'"').join(', '):'không có'}.`;
}
function chartDaily(a,b){
  if(typeof Chart==='undefined')return;
  const cs=getComputedStyle(document.documentElement);
  Chart.defaults.color=cs.getPropertyValue('--mu').trim();Chart.defaults.borderColor=cs.getPropertyValue('--bd').trim();
  const ds=[],sp={},nb={},rv={};
  for(const r of FB){if(r[0]>=a&&r[0]<=b){sp[r[0]]=(sp[r[0]]||0)+r[4];if(!BR.has(String(r[1])))nb[r[0]]=(nb[r[0]]||0)+r[4]}}
  for(const r of REV){if(r.date>=a&&r.date<=b)rv[r.date]=(rv[r.date]||0)+r.rev}
  for(let d=a;d<=b;d=addDays(d,1))ds.push(d);
  if(chart)chart.destroy();
  chart=new Chart($('#ch'),{type:'bar',
    data:{labels:ds.map(d=>d.slice(5)),datasets:[
      {label:'Chi tiêu',data:ds.map(d=>sp[d]||0),backgroundColor:'#1877f2aa'},
      {label:'Chi tiêu (không Branding)',type:'line',data:ds.map(d=>nb[d]||0),borderColor:'#f59e0b',backgroundColor:'#f59e0b',borderDash:[5,4],tension:.25,pointRadius:1},
      {label:'Doanh thu thực tế',type:'line',data:ds.map(d=>rv[d]||0),borderColor:'#16a34a',backgroundColor:'#16a34a',tension:.25,pointRadius:2}]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false}}});
}
