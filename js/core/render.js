/* Vẽ lại toàn bộ khi đổi bộ lọc */

function render(){
  const p=$('#preset').value;$('#cu').hidden=p!=='custom';
  const [a,b]=range(p);if(!a||!b||a>b)return;
  if(p!=='custom'){$('#from').value=a;$('#to').value=b}
  const n=diff(a,b)+1,pb=addDays(a,-1),pa=addDays(a,-n);
  $('#rng').textContent=`Kỳ xem ${a} → ${b} (${n} ngày) · so với ${pa} → ${pb}`;
  const cur=agg(a,b),prv=agg(pa,pb),out=[];
  const nt=[];
  if(ACC.length&&SELACC.size!==ACC.length)nt.push(`Đang lọc ${SELACC.size}/${ACC.length} tài khoản quảng cáo. Các chỉ số lấy từ Facebook (chi tiêu, hiển thị, click, tin nhắn...) chỉ tính các tài khoản đã chọn. Doanh thu thực, số đơn và hoàn hủy lấy từ tab Doanh_thu không tách theo tài khoản nên luôn là toàn kênh, vì vậy ROAS thực và tỷ lệ chi tiêu/doanh thu chỉ mang tính tham khảo.`);
  const curs=[...new Set([...SELACC].map(id=>CUR[id]).filter(Boolean))];
  if(curs.length>1)nt.push(`Các tài khoản đang chọn dùng nhiều đơn vị tiền tệ (${curs.join(', ')}); số tiền đang được cộng thẳng nên không chính xác.`);
  if(MAXFB<YEST)nt.push(`Dữ liệu quảng cáo mới đến ngày ${MAXFB}, chưa có các ngày sau đó.`);
  if(!MAXREV)nt.push('Tab Doanh_thu chưa có dòng dữ liệu nào đọc được, nên các chỉ số doanh thu thực đang bằng 0.');
  else if(MAXREV<MAXFB)nt.push(`Doanh thu thực mới nhập đến ngày ${MAXREV}, trong khi dữ liệu quảng cáo đến ${MAXFB}. ROAS và tỷ lệ chi tiêu/doanh thu của các ngày gần nhất có thể chưa chính xác.`);
  $('#notes').innerHTML=nt.map(t=>`<div class="note st-warn">${esc(t)}</div>`).join('');
  $('#notedd').hidden=!nt.length;$('#notesum').textContent=`⚠ ${nt.length} cảnh báo`;
  $('#kpi').innerHTML=cards(D_TOTAL,cur,prv,out);
  $('#col1').innerHTML=cards(D_COL1,cur,prv,out);
  $('#col2').innerHTML=cards(D_COL2,cur,prv,out);
  $('#col3').innerHTML=cards(D_COL3,cur,prv,out);
  const brSpend=cur.spend-cur.spendNB;
  $('#realnote').textContent=`Chi tiêu Branding đã loại trong kỳ: ${f(brSpend)} (${BR.size} chiến dịch có chữ "${CFG.BRANDING_KEYWORD}" trong tên). Doanh thu thực lấy toàn bộ từ tab Doanh_thu.`;
  chartDaily(a,b);levelTable(a,b,pa,pb);revDims(a,b,pa,pb);drawCostRep(a,b);
  const defs=D_CANCEL.filter(d=>COL[d.need]>=0);
  $('#cancel').innerHTML=cards(defs,cur,prv,out);
  $('#cancelnote').innerHTML=defs.length?(COL.ord<0&&COL.canOrd>=0?'<div class="note st-warn">Chưa nhận diện được cột tổng số đơn trong tab Doanh_thu nên chưa tính được tỷ lệ đơn hoàn hủy.</div>':''):
    '<div class="note st-warn">Chưa nhận diện được cột đơn hoàn hủy hoặc doanh thu hoàn hủy trong tab Doanh_thu. Tên cột cần chứa chữ "hoàn" hoặc "hủy".</div>';
  compare();bestAds(a,b,cur,out);
  alertsPanel(out);legend();
  LAST={a,b,pa,pb,out};if(RP.open)rpStale();
}
