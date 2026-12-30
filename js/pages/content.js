/* Báo cáo content */
mountPage(`
<section class="page" id="pg-content" hidden>
  <div id="best"></div>
</section>
`);

/* ===== Quảng cáo tốt / kém ===== */
let ADSORT='combo',ADCTX=null,ADLIST={good:[],poor:[]},ADPAGE={good:0,poor:0};
const adRoas=o=>o.spend?o.frev/o.spend:0;
const adName=id=>(NAMES.ad||{})[id]||id;
function sortGood(arr,mode){
  const rk=fn=>{const mp=new Map();[...arr].sort((x,y)=>fn(y)-fn(x)).forEach((o,i)=>mp.set(o,i));return mp};
  const r1=rk(o=>o.frev),r2=rk(adRoas);
  const key=mode==='rev'?(o=>-o.frev):(mode==='roas'?(o=>-adRoas(o)):(o=>r1.get(o)+r2.get(o)));
  return [...arr].sort((x,y)=>(key(x)-key(y))||(y.frev-x.frev));
}
function adCard(o,rank,kind){
  const ratio=o.frev>0?o.spend/o.frev*100:null,st=ratio===null?'bad':stAbs(ratio,CFG.COST_RATIO),fq=o.reach?o.impr/o.reach:null;
  const L=(l,v)=>`<div class="ln"><span>${l}</span><b>${v}</b></div>`;
  return `<div class="card st-${st}"><div class="k">#${rank} · ${kind}</div><div class="bn">${esc(adName(o.id))}</div><div class="mu">ID: ${esc(o.id)}</div><div class="mg">`+
    L('Chi tiêu',f(o.spend))+L('Hiển thị',f(o.impr))+L('Tiếp cận*',f(o.reach))+L('ThruPlay',f(o.thru))+L('Click link',f(o.clicks))+L('Tin nhắn',f(o.msg))+L('Bình luận',f(o.cmt))+
    L('Lượt mua',f(o.pur))+L('Doanh thu',f(o.frev))+L('ROAS',F(adRoas(o),2))+L('Chi tiêu / doanh thu',F(ratio,1,'%'))+L('Tần suất*',F(fq,2))+
    L('CTR link',F(o.impr?o.clicks/o.impr*100:null,2,'%'))+L('CPM',F(o.impr?o.spend/o.impr*1000:null))+L('CPC link',F(o.clicks?o.spend/o.clicks:null))+`</div></div>`;
}
function pagerHtml(k,total){
  const P=CFG.ADS.page,pages=Math.max(1,Math.ceil(total/P)),p=Math.min(ADPAGE[k],pages-1);
  return pages>1?`<div class="pager"><button data-pg="${k}" data-dir="-1"${p<=0?' disabled':''}>‹ Trước</button><span class="mu">Trang ${p+1}/${pages} · ${total} quảng cáo</span><button data-pg="${k}" data-dir="1"${p>=pages-1?' disabled':''}>Sau ›</button></div>`:`<div class="mu" style="text-align:center">${total} quảng cáo</div>`;
}
function drawAds(){
  const P=CFG.ADS.page,box=(k,list,kind)=>{const pages=Math.max(1,Math.ceil(list.length/P));ADPAGE[k]=Math.max(0,Math.min(ADPAGE[k],pages-1));const st=ADPAGE[k]*P;return list.slice(st,st+P).map((o,i)=>adCard(o,st+i+1,kind)).join('')};
  const g=ADLIST.good,po=ADLIST.poor,sel=v=>ADSORT===v?' selected':'';
  $('#best').innerHTML=`<div class="card"><h2>Quảng cáo có doanh thu và ROAS tốt nhất</h2>
    <div class="opts"><label>Xếp hạng theo <select id="adsort"><option value="combo"${sel('combo')}>Doanh thu và ROAS (cộng thứ hạng)</option><option value="rev"${sel('rev')}>Doanh thu</option><option value="roas"${sel('roas')}>ROAS</option></select></label>
    <label><input type="checkbox" data-opt="exBr"${COSTOPT.exBr?' checked':''}> Loại trừ quảng cáo thuộc chiến dịch Branding</label></div>
    ${g.length?`<div class="adgrid">${box('good',g,'tốt')}</div>${pagerHtml('good',g.length)}`:'<div class="note st-warn">Chưa có quảng cáo nào ghi nhận doanh thu trong kỳ này.</div>'}
    <div class="mu" style="margin-top:6px">Lượt mua, doanh thu và ROAS ở cấp quảng cáo do Facebook ghi nhận (Pixel hoặc Conversions API), khác doanh thu thực trong tab Doanh_thu. * Tiếp cận cộng từ từng ngày nên Tần suất (hiển thị ÷ tiếp cận) thấp hơn thực tế khi xem nhiều ngày. Chỉ xếp hạng quảng cáo có doanh thu; quảng cáo chiếm dưới ${f(CFG.BEST.minSpendShare*100,0)}% tổng chi tiêu xếp sau; quảng cáo thuộc nhóm kém chỉ được dùng để bù cho đủ ${CFG.ADS.minGood} khi không đủ quảng cáo tốt.</div></div>
  <div class="card"><h2 class="t-bad">Quảng cáo hiệu quả kém cần xem lại</h2>
    ${po.length?`<div class="adgrid">${box('poor',po,'kém')}</div>${pagerHtml('poor',po.length)}`:'<div class="note st-ok">Không có quảng cáo nào đạt tiêu chí kém trong kỳ này.</div>'}
    <div class="mu" style="margin-top:6px">Kém = chi tiêu từ ${f(CFG.POOR.minSpendShare*100,1)}% tổng chi tiêu và (không có doanh thu hoặc chi tiêu / doanh thu trên ${f(CFG.COST_RATIO.red,0)}%), xếp theo chi tiêu giảm dần. Nếu có ít hơn ${CFG.ADS.minPoor} quảng cáo đạt tiêu chí, trang hiển thị ${CFG.ADS.minPoor} quảng cáo có ROAS thấp nhất. Quảng cáo nhận diện thương hiệu hoặc nhắn tin có thể không có doanh thu Pixel, Sếp xem thêm cột tin nhắn trước khi kết luận.</div></div>`;
}
function bestAds(a,b,cur,out){
  ADCTX={a,b,cur};
  const m={};
  for(const r of FB){if(r[0]<a||r[0]>b)continue;const cid=String(r[1]);if(COSTOPT.exBr&&BR.has(cid))continue;
    const o=m[r[3]]||(m[r[3]]={id:r[3],cid,spend:0,reach:0,impr:0,thru:0,clicks:0,msg:0,cmt:0,pur:0,frev:0});
    o.spend+=r[4];o.reach+=r[5];o.impr+=r[6];o.thru+=r[8];o.clicks+=r[7];o.msg+=r[9];o.cmt+=r[10];o.pur+=r[11];o.frev+=r[12]}
  const ads=Object.values(m).filter(o=>o.spend>0),tot=ads.reduce((s,o)=>s+o.spend,0);
  const minG=tot*CFG.BEST.minSpendShare,minP=tot*CFG.POOR.minSpendShare,thr=CFG.COST_RATIO.red/100;
  const isPoor=o=>o.spend>=minP&&(o.frev>0?o.spend/o.frev>thr:!(CFG.POOR.spareIfMessages&&o.msg>0));
  const poorSet=new Set(ads.filter(isPoor)),withRev=ads.filter(o=>o.frev>0);
  const rank=arr=>[...sortGood(arr.filter(o=>o.spend>=minG),ADSORT),...sortGood(arr.filter(o=>o.spend<minG),ADSORT)];
  let good=rank(withRev.filter(o=>!poorSet.has(o)));
  if(good.length<CFG.ADS.minGood)good=good.concat(rank(withRev.filter(o=>poorSet.has(o))).slice(0,CFG.ADS.minGood-good.length));
  let poor=[...poorSet].sort((x,y)=>(y.spend-x.spend)||(adRoas(x)-adRoas(y)));
  if(poor.length<CFG.ADS.minPoor){const have=new Set(poor);
    poor=poor.concat(ads.filter(o=>o.spend>=minP&&!have.has(o)).sort((x,y)=>adRoas(x)-adRoas(y)).slice(0,CFG.ADS.minPoor-poor.length))}
  ADLIST={good,poor};ADPAGE={good:0,poor:0};
  if(good.length)out.push({st:'ok',text:`Quảng cáo tốt nhất: ${adName(good[0].id)} (ROAS ${F(adRoas(good[0]),2)})`});
  if(poorSet.size)out.push({st:'warn',text:`${poorSet.size} quảng cáo hiệu quả kém, tổng chi tiêu ${f([...poorSet].reduce((s,o)=>s+o.spend,0))}`});
  drawAds();
}
$('#best').addEventListener('change',e=>{const t=e.target;if(t&&t.id==='adsort'){ADSORT=t.value;if(ADCTX)bestAds(ADCTX.a,ADCTX.b,ADCTX.cur,[])}else optHandler(e)});
$('#best').addEventListener('click',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.pg)return;ADPAGE[t.dataset.pg]=Math.max(0,(ADPAGE[t.dataset.pg]||0)+(+t.dataset.dir));drawAds()});
