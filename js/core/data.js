/* Nạp dữ liệu, khoảng thời gian, cộng gộp */


function detectCols(){
  COL={rev:-1,ord:-1,canOrd:-1,canRev:-1};const used=new Set([0]);
  RC.forEach((h,i)=>{if(i===0)return;const n=norm(h);
    const can=/hoan|huy|cancel|return|refund/.test(n),money=/doanh|revenue|gia tri|tien|amount|gmv/.test(n);
    if(can&&money&&COL.canRev<0){COL.canRev=i;used.add(i)}
    else if(can&&/don|order/.test(n)&&COL.canOrd<0){COL.canOrd=i;used.add(i)}
    else if(!can&&/doanh thu|doanh so|revenue|gmv/.test(n)&&COL.rev<0){COL.rev=i;used.add(i)}
    else if(!can&&!money&&/^(so |tong )?don( hang)?$|so don|tong don|\borders?\b/.test(n)&&COL.ord<0){COL.ord=i;used.add(i)}});
  if(COL.rev<0){const i=RC.findIndex((h,j)=>j>0&&!used.has(j));if(i>0){COL.rev=i;used.add(i)}}
  DIMS=RC.map((h,i)=>i).filter(i=>!used.has(i)&&!CFG.HIDE_DIM_COLUMNS.includes(norm(RC[i])));
}
function init(d){
  FBALL=d.fb.rows;FB=FBALL;NAMES=d.names||{campaign:{},adset:{},ad:{}};NAMES.account=NAMES.account||{};CUR=d.currencies||{};RC=d.revenue.cols||[];GEN=d.generated_at;
  ACC=[...new Set(FBALL.map(r=>r[13]).filter(x=>x!==undefined&&x!==null&&x!==''))].map(String).sort((x,y)=>accName(x).localeCompare(accName(y),'vi'));
  SELACC=new Set(ACC);buildAcc();
  MAXFB=FBALL.length?FBALL[FBALL.length-1][0]:YEST;
  for(const id in NAMES.campaign)if(norm(NAMES.campaign[id]).includes(CFG.BRANDING_KEYWORD))BR.add(String(id));
  detectCols();
  CAMPFAM={};for(const id in NAMES.campaign){const n=norm(NAMES.campaign[id]),p=CFG.PRODUCTS.find(p=>n.includes(norm(p.code)));CAMPFAM[String(id)]=p?p.code:null}
  KPI=parseKpi(d.kpi);
  REV=d.revenue.rows.map(r=>({date:r[0],rev:COL.rev>=0?num(r[COL.rev]):0,ord:COL.ord>=0?num(r[COL.ord]):0,
    canOrd:COL.canOrd>=0?num(r[COL.canOrd]):0,canRev:COL.canRev>=0?num(r[COL.canRev]):0,dim:DIMS.map(i=>r[i])}));
  MAXREV=REV.reduce((m,r)=>r.date>m?r.date:m,'');
  $('#upd').textContent='Cập nhật lúc '+GEN+' (giờ VN) · dữ liệu quảng cáo đến '+MAXFB;
  ['preset','from','to','lv','unit'].forEach(id=>$('#'+id).addEventListener('change',render));
  render();
}
function range(p){
  const t=TODAY,y=YEST,ms=t.slice(0,8)+'01';
  const q0=Math.floor((+t.slice(5,7)-1)/3)*3+1,qs=t.slice(0,5)+pad(q0)+'-01',ys=t.slice(0,4)+'-01-01';
  const fx=(a,b)=>[a,b<a?a:b];
  switch(p){
    case 'yd':return[y,y];
    case '7':return[addDays(y,-6),y];
    case '14':return[addDays(y,-13),y];
    case 'mtd':return fx(ms,y);
    case 'lm':{const e=addDays(ms,-1);return[e.slice(0,8)+'01',e]}
    case 'qtd':return fx(qs,y);
    case 'lq':{const e=addDays(qs,-1),q=Math.floor((+e.slice(5,7)-1)/3)*3+1;return[e.slice(0,5)+pad(q)+'-01',e]}
    case 'ytd':return fx(ys,y);
    default:return[$('#from').value,$('#to').value];
  }
}
function agg(a,b){
  const o={spend:0,spendNB:0,reach:0,impr:0,clicks:0,thru:0,msg:0,cmt:0,pur:0,frev:0,rev:0,ord:0,canOrd:0,canRev:0};
  for(const r of FB){if(r[0]<a||r[0]>b)continue;
    o.spend+=r[4];if(!BR.has(String(r[1])))o.spendNB+=r[4];
    o.reach+=r[5];o.impr+=r[6];o.clicks+=r[7];o.thru+=r[8];o.msg+=r[9];o.cmt+=r[10];o.pur+=r[11];o.frev+=r[12]}
  for(const r of REV){if(r.date>=a&&r.date<=b){o.rev+=r.rev;o.ord+=r.ord;o.canOrd+=r.canOrd;o.canRev+=r.canRev}}
  return o;
}
