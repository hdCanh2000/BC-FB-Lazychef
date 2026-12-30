/* Báo cáo chiến dịch */
mountPage(`
<section class="page" id="pg-camp" hidden>
  <div class="card"><h2>Chi tiết theo
    <select id="lv"><option value="campaign">chiến dịch</option><option value="adset">nhóm quảng cáo</option><option value="ad">quảng cáo</option></select>
    <span class="mu" style="font-weight:400;margin-left:8px">Hiển thị <select id="tbsize"><option value="5" selected>5</option><option value="10">10</option><option value="20">20</option></select> dòng mỗi trang</span>
    <input id="tbq" type="search" placeholder="Tìm theo tên hoặc ID, ví dụ 12in1" autocomplete="off">
    <label class="mu" style="font-weight:400;margin-left:12px">Sắp xếp giảm dần theo <select id="tbsort"><option value="spend" selected>Chi tiêu</option><option value="rev">Doanh thu</option><option value="roas">ROAS</option></select></label></h2>
    <div class="sc" id="tb"></div>
    <div id="tbpager"></div>
    <div class="mu" style="margin-top:6px">* Tiếp cận được cộng từ từng ngày nên cao hơn số người thực tế. Xếp giảm dần theo tiêu chí chọn ở ô Sắp xếp (mặc định chi tiêu). Doanh thu Pixel và ROAS Pixel là số do Facebook ghi nhận ở từng chiến dịch, nhóm quảng cáo hoặc quảng cáo, không phải doanh thu thực trong tab Doanh_thu. Tỷ lệ % bên phải mỗi số là thay đổi so với kỳ liền trước cùng độ dài: xanh = tốt lên, vàng = duy trì (thay đổi dưới ngưỡng), đỏ = xấu đi; chi tiêu chỉ hiện mức thay đổi (xám); "mới" = chưa có dữ liệu ở kỳ trước. Dòng Tổng cộng tất cả dòng khớp bộ lọc (thời gian, tài khoản, ô tìm kiếm), không chỉ các dòng của trang đang xem; Tiếp cận cộng từng dòng nên cao hơn số người thực tế.</div></div>
</section>
`);

let TBALL=[],TBPM={},TBN={},TBLV='campaign',TBPAGE=0,TBSIZE=5,TBSIG='',TBQ='',TBSORT='spend';
const TBM=[   // [tên cột, cách tính, định dạng, hướng tốt: true = tăng là tốt, false = giảm là tốt, null = không đánh giá]
 ['Chi tiêu',o=>o.spend,v=>f(v),null],
 ['Hiển thị',o=>o.impr,v=>f(v),true],
 ['Tiếp cận*',o=>o.reach,v=>f(v),true],
 ['Click link',o=>o.clicks,v=>f(v),true],
 ['CTR link',o=>o.impr?o.clicks/o.impr*100:null,v=>F(v,2,'%'),true],
 ['CPC link',o=>o.clicks?o.spend/o.clicks:null,v=>F(v),false],
 ['ThruPlay',o=>o.thru,v=>f(v),true],
 ['Tin nhắn',o=>o.msg,v=>f(v),true],
 ['CP/tin nhắn',o=>o.msg?o.spend/o.msg:null,v=>F(v),false],
 ['Bình luận',o=>o.cmt,v=>f(v),true],
 ['Đơn Pixel',o=>o.pur,v=>f(v),true],
 ['Doanh thu Pixel',o=>o.frev,v=>f(v),true],
 ['ROAS Pixel',o=>o.spend?o.frev/o.spend:null,v=>F(v,2),true]
];
const zero9=()=>({spend:0,reach:0,impr:0,clicks:0,thru:0,msg:0,cmt:0,pur:0,frev:0});
function aggLevelMap(a,b,ix){
  const m={};
  for(const r of FB){if(r[0]<a||r[0]>b)continue;
    const o=m[r[ix]]||(m[r[ix]]=zero9());
    o.spend+=r[4];o.reach+=r[5];o.impr+=r[6];o.clicks+=r[7];o.thru+=r[8];o.msg+=r[9];o.cmt+=r[10];o.pur+=r[11];o.frev+=r[12]}
  return m;
}
const sumO=arr=>{const t=zero9();for(const e of arr)for(const k in t)t[k]+=e[1][k];return t};
function trendHtml(pc,up,hasPrev){
  if(!hasPrev)return '<span class="tr nu">mới</span>';
  if(pc===null)return '<span class="tr nu">—</span>';
  const txt=`${pc>=0?'▲':'▼'} ${f(Math.abs(pc),1)}%`;
  if(up===null)return `<span class="tr nu">${txt}</span>`;
  const st=Math.abs(pc)<CFG.TREND.stable?'warn':((up?pc>0:pc<0)?'ok':'bad');
  return `<span class="tr p-${st}">${txt}</span>`;
}
function cellTr(cur,prv,m,hasPrev){
  const x=m[1](cur),y=prv?m[1](prv):null;
  return `<span class="vc"><span>${m[2](x)}</span>${trendHtml(pch(x,y),m[3],hasPrev!==undefined?hasPrev:!!prv)}</span>`;
}
function levelTable(a,b,pa,pb){
  const lv=$('#lv').value,ix={campaign:1,adset:2,ad:3}[lv];
  const cur=aggLevelMap(a,b,ix),prv=pa?aggLevelMap(pa,pb,ix):{};
  TBALL=Object.entries(cur).sort((x,y)=>y[1].spend-x[1].spend);TBPM=prv;TBLV=lv;
  const nm=NAMES[lv]||{};TBN={};
  for(const k of [...Object.keys(cur),...Object.keys(prv)])TBN[k]=norm(nm[k]||k)+' '+norm(k);
  const sig=[a,b,lv,FB===FBALL?'all':[...SELACC].join(',')].join('|');
  if(sig!==TBSIG){TBPAGE=0;TBSIG=sig}
  drawTb();
}
function drawTb(){
  const lv=TBLV,q=norm(TBQ).trim(),nm=NAMES[lv]||{},hit=k=>!q||(TBN[k]||'').includes(q);
  const keyF={spend:o=>o.spend,rev:o=>o.frev,roas:o=>o.spend?o.frev/o.spend:0}[TBSORT]||(o=>o.spend);
  const rows=TBALL.filter(e=>hit(e[0])).sort((x,y)=>(keyF(y[1])-keyF(x[1]))||(y[1].spend-x[1].spend)),tot=rows.length,pages=Math.max(1,Math.ceil(tot/TBSIZE));
  TBPAGE=Math.max(0,Math.min(TBPAGE,pages-1));
  const s0=TBPAGE*TBSIZE,slice=rows.slice(s0,s0+TBSIZE);
  const prevRows=Object.entries(TBPM).filter(e=>hit(e[0])),hd=['Tên','ID',...TBM.map(m=>m[0])];
  if(!tot){
    $('#tb').innerHTML=`<div class="note st-warn">${q?`Không có ${lv==='campaign'?'chiến dịch':lv==='adset'?'nhóm quảng cáo':'quảng cáo'} nào khớp "${esc(TBQ.trim())}" trong kỳ này.`:'Không có dữ liệu trong kỳ này.'}</div>`;
    $('#tbpager').innerHTML='';return;
  }
  const body=slice.map(([k,o])=>{const p=TBPM[k];return [esc(nm[k]||k),`<span class="mu">${esc(k)}</span>`,...TBM.map(m=>cellTr(o,p,m))]});
  const totRow=[`Tổng (${f(tot)} dòng)`,'',...TBM.map(m=>cellTr(sumO(rows),sumO(prevRows),m,prevRows.length>0))];
  $('#tb').innerHTML=tblT(hd,body,totRow);
  $('#tbpager').innerHTML=`<div class="pager"><button data-dir="-1"${TBPAGE<=0?' disabled':''}>‹ Trước</button><span class="mu">Trang ${TBPAGE+1}/${pages} · dòng ${s0+1}-${s0+slice.length} / ${f(tot)}${q?` (đang lọc "${esc(TBQ.trim())}")`:''}</span><button data-dir="1"${TBPAGE>=pages-1?' disabled':''}>Sau ›</button></div>`;
}
$('#tbsize').addEventListener('change',()=>{TBSIZE=+$('#tbsize').value||5;TBPAGE=0;drawTb()});
$('#tbsort').addEventListener('change',()=>{TBSORT=$('#tbsort').value;TBPAGE=0;drawTb()});
$('#tbq').addEventListener('input',()=>{TBQ=$('#tbq').value;TBPAGE=0;drawTb()});
$('#tbpager').addEventListener('click',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.dir)return;TBPAGE=Math.max(0,TBPAGE+(+t.dataset.dir));drawTb()});
