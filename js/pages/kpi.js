/* Tiến độ KPI */
mountPage(`
<section class="page" id="pg-kpi" hidden>
  <div id="kpisec"></div>
</section>
`);


/* ===== Tiến độ KPI tháng - giai đoạn ===== */
function famOfSuffix(x){
  if(x==='khac')return'OTHER';
  const p=CFG.PRODUCTS.find(p=>{const c=norm(p.code);return c===x||c.endsWith(' '+x)||norm(p.label)===x});
  return p?p.code:null;
}
function parseKpi(t){
  const out=[];KPIP={};KPIUNK=[];
  const cols=(t&&t.cols)||[],H=cols.map(norm);
  const at=(re,fb)=>{const i=H.findIndex(h=>re.test(h));return i>=0?i:fb};
  const ci={y:at(/^nam/,0),m:at(/^thang/,1),g:at(/giai doan/,2),dt:at(/^doanh thu kpi$/,3),cp:at(/^chi tieu kpi$/,4)};
  const pcols=[];   // cột Doanh_thu_KPI_&lt;mã&gt;: dòng GĐ 01-10 = DT KPI cả tháng, dòng GĐ 11-20 = CP KPI cả tháng
  H.forEach((h,i)=>{const mt=h.match(/^doanh thu kpi (.+)$/);if(!mt)return;
    const fam=famOfSuffix(mt[1].trim());if(fam)pcols.push({i,fam});else KPIUNK.push(cols[i])});
  for(const r of (t&&t.rows)||[]){
    const y=Math.round(num(r[ci.y])),m=Math.round(num(r[ci.m])),mt=String(r[ci.g]||'').match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*-\s*(\d{1,2})\s*\/\s*(\d{1,2})/);
    if(!y||!m||!mt)continue;
    const sd=+mt[1],sm=+mt[2],ed=+mt[3],em=+mt[4],gd=sd<=10?1:(sd<=20?2:3);
    if(gd<3)pcols.forEach(pc=>{const v=num(r[pc.i]);if(v){const o=KPIP[y+'-'+m]||(KPIP[y+'-'+m]={}),q=o[pc.fam]||(o[pc.fam]={dt:0,cp:0});if(gd===1)q.dt=v;else q.cp=v}});
    out.push({y,m,sd,ed,start:`${y}-${pad(sm)}-${pad(sd)}`,end:`${y}-${pad(em)}-${pad(ed)}`,dt:num(r[ci.dt]),cp:num(r[ci.cp])});
  }
  return out;
}
const fM=x=>f(x/1e6,1)+'M';
const stUp=(x,t)=>x>=t?'ok':(x>=t*CFG.KPI.warn?'warn':'bad');
const stCost=(x,k)=>x<=k?'ok':(x<=k*CFG.KPI.costWarn?'warn':'bad');
function kpiParts(b,pj){
  const y=+b.slice(0,4),m=+b.slice(5,7),ms=`${y}-${pad(m)}-01`,N=new Date(Date.UTC(y,m,0)).getUTCDate();
  const T=`Tiến độ KPI tháng ${pad(m)}/${y} & run-rate`;
  const st=KPI.filter(k=>k.y===y&&k.m===m).sort((p,q)=>p.sd-q.sd);
  if(!st.length)return {T,empty:KPI.length?'Chưa có KPI của tháng này trong tab KPI_FB.':'Chưa có dữ liệu KPI. Cần cập nhật file fetch_data.py (đọc tab KPI_FB) rồi chạy lại workflow.'};
  let asOf=b;if(MAXREV&&MAXREV>=ms&&MAXREV<b)asOf=MAXREV;
  const n=+asOf.slice(8,10),dayP=n/N,k1=1+CFG.VAT;
  const dtR=(x,z)=>REV.reduce((s,r)=>(r.date>=x&&r.date<=z)?s+r.rev:s,0);
  const spR=(x,z)=>{let s=0;for(const r of FB){if(r[0]>=x&&r[0]<=z&&(!COSTOPT.exBr||!BR.has(String(r[1]))))s+=r[4]}return s};
  const kDT=st.reduce((s,k)=>s+k.dt,0),kCP=st.reduce((s,k)=>s+k.cp,0),kR=kDT?kCP/kDT:null;
  const dt=dtR(ms,asOf),sp=spR(ms,asOf)*k1;
  const pct=kDT?dt/kDT:null,rr=n?dt/n*N:0,need=N>n?(kDT-dt)/(N-n):null,spRR=n?sp/n*N:0;
  const cr=dt>0?sp/dt:null,oth=CFG.OTHER_COST_PCT/100;
  const s1=pct===null?'nu':stUp(pct,dayP),s2=kDT?stUp(rr/kDT,1):'nu',s3=(cr===null||kR===null)?'nu':stCost(cr,kR),s4=(cr===null||kR===null)?'nu':stCost(cr+oth,kR),s5=kCP?stCost(spRR/kCP,1):'nu';
  const cards=`<div class="grid">
    <div class="card st-${s1}"><div class="k">DT lũy kế / KPI</div><div class="v">${fM(dt)} / ${fM(kDT)}</div><div class="pb"><i class="b-${s1}" style="width:${Math.max(0,Math.min(100,(pct||0)*100))}%"></i><u style="left:${dayP*100}%"></u></div><div class="d mu">${F(pct===null?null:pct*100,0)}% KPI · vạch = tiến độ ngày ${f(dayP*100,0)}%</div></div>
    <div class="card st-${s2}"><div class="k">Run-rate DT tháng</div><div class="v">${fM(rr)}</div><div class="d mu">${F(kDT?rr/kDT*100:null,0)}% KPI · ${need!==null&&need>0?'cần '+fM(need)+'/ngày':(need===null?'hết tháng':'đã đạt KPI')}</div></div>
    <div class="card st-${s3}"><div class="k">CP QC / DT (gồm VAT)</div><div class="v">${F(cr===null?null:cr*100,1,'%')}</div><div class="d mu">KPI ${F(kR===null?null:kR*100,1)}% · CP QC ${fM(sp)}</div></div>
    <div class="card st-${s4}"><div class="k">Tổng CP / DT (ước tính)</div><div class="v">${F(cr===null?null:(cr+oth)*100,1,'%')}</div><div class="d mu">KPI ${F(kR===null?null:kR*100,1)}% · + hàng tặng &amp; CP khác ${f(CFG.OTHER_COST_PCT,1)}%</div></div>
    <div class="card st-${s5}"><div class="k">Run-rate chi QC (gồm VAT)</div><div class="v">${fM(spRR)}</div><div class="d mu">${F(kCP?spRR/kCP*100:null,0)}% ngân sách ${fM(kCP)}</div></div></div>`;
  const stRows=st.map((k,i)=>{
    const started=k.start<=asOf,e2=k.end<asOf?k.end:asOf,len=diff(k.start,k.end)+1,done=started?diff(k.start,e2)+1:0;
    const dS=started?dtR(k.start,e2):null,sS=started?spR(k.start,e2)*k1:null,kr=k.dt?k.cp/k.dt:null;
    const c=(started&&dS>0&&kr!==null)?sS/dS:null,rrS=(started&&done>0)?(done>=len?dS:dS/done*len):null;
    const lab=`GĐ${i+1} · ${k.sd}-${k.ed}/${pad(m)}`;
    return [started?lab:`<span class="mu">${lab}</span>`,f(k.dt),started?f(dS):dash,(started&&k.dt)?f(dS/k.dt*100,0)+'%':dash,`${done}/${len} ngày`,
      rrS===null?dash:f(rrS),(rrS!==null&&k.dt)?pill(f(rrS/k.dt*100,0)+'%',stUp(rrS/k.dt,1)):dash,
      f(k.cp),started?f(sS):dash,f(k.cp),kr===null?dash:f(kr*100,1)+'%',c===null?dash:pill(f(c*100,0)+'%',stCost(c,kr))];
  });
  const totSt=['Tổng tháng',f(kDT),f(dt),kDT?f(dt/kDT*100,0)+'%':dash,`${n}/${N} ngày`,f(rr),kDT?pill(f(rr/kDT*100,0)+'%',stUp(rr/kDT,1)):dash,
    f(kCP),f(sp),f(kCP),kR===null?dash:f(kR*100,1)+'%',(cr===null||kR===null)?dash:pill(f(cr*100,0)+'%',stCost(cr,kR))];
  const stTbl=tblT(['Giai đoạn','DT KPI','DT thực','% KPI','Tiến độ ngày','Run-rate DT','Run-rate / KPI','CP QC KPI (gồm VAT)','CP QC thực (gồm VAT)','CP tổng KPI','CP/DT KPI','CP QC/DT thực'],stRows,totSt);
  let prodTbl='',prodNote='';
  if(pj>=0){
    const g=famAgg(ms,asOf,pj,false),R=g.R,kExV=kR===null?null:kR/k1;
    const kp=KPIP[`${y}-${m}`]||{},hasKp=Object.keys(kp).length>0;
    const cpEx=v=>CFG.KPI_PRODUCT_CP_INCLUDES_VAT?v/k1:v;
    const items=[...CFG.PRODUCTS.map(p=>({label:p.label,o:R[p.code],k:kp[p.code]})),{label:'Khác',o:R.OTHER,k:kp.OTHER}];
    const rowOf=(label,o,k)=>{
      const rrp=n?o.net/n*N:0,dtK=(k&&k.dt)?k.dt:null,cpK=(k&&k.cp)?(k.ex?k.cp:cpEx(k.cp)):null;
      const kRt=(dtK&&cpK)?cpK/dtK:kExV,cpdt=(o.net>0&&o.total>0)?o.total/o.net:null,dim=!FKEYS.some(x=>o[x])&&!dtK&&!cpK;
      return [dim?`<span class="mu">${esc(label)}</span>`:esc(label),dtK?f(dtK):dash,nz(o.net),dtK?f(o.net/dtK*100,0)+'%':dash,nz(rrp),dtK?pill(f(rrp/dtK*100,0)+'%',stUp(rrp/dtK,1)):dash,cpK?f(cpK):dash,nz(o.total),(dtK&&cpK)?f(cpK/dtK*100,1)+'%':dash,cpdt===null?dash:pill(f(cpdt*100,1)+'%',kRt===null?stAbs(cpdt*100,CFG.COST_RATIO):stCost(cpdt,kRt))];
    };
    const body=items.map(x=>rowOf(x.label,x.o,x.k));
    if(g.left>0)body.push([`<span class="mu">Chiến dịch chung (chưa phân bổ)</span>`,dash,dash,dash,dash,dash,dash,nz(g.left),dash,dash]);
    const totRow=rowOf('Tổng',sumAll(items.map(x=>x.o),g),{dt:kDT,cp:kCP/k1,ex:true});totRow[0]='Tổng';
    prodTbl=tblT(['Sản phẩm','DT KPI','DT thực','% KPI tháng','Run-rate DT','Run-rate / KPI','CP KPI*','CP QC thực*','CP/DT KPI','CP/DT thực'],body,totRow);
    prodNote=`<div class="mu" style="margin-top:6px">* Chưa gồm VAT. CP QC thực lấy từ chiến dịch theo mã sản phẩm${COSTOPT.alloc?' + phần chi phí chung phân bổ theo tỷ trọng doanh thu':''} (đổi ở ô tích trong bảng chi phí phía trên).${hasKp?` DT KPI lấy ở dòng GĐ 01-10 và CP KPI lấy ở dòng GĐ 11-20 của cột Doanh_thu_KPI_&lt;mã&gt; trong tab KPI_FB${CFG.KPI_PRODUCT_CP_INCLUDES_VAT?`; CP KPI nhập đã gồm VAT nên bảng chia cho ${f(k1,2)}`:''}. Dòng Tổng lấy KPI tháng từ các dòng giai đoạn.`:' Chưa có KPI theo sản phẩm của tháng này: điền vào các cột Doanh_thu_KPI_&lt;mã&gt; trong tab KPI_FB (dòng GĐ 01-10: DT KPI cả tháng; dòng GĐ 11-20: CP KPI cả tháng).'}${KPIUNK.length?` Cột KPI chưa nhận diện được sản phẩm: ${esc(KPIUNK.join(', '))}.`:''}</div>`;
  }
  const asNote=asOf<b?` (doanh thu mới có đến ${asOf.slice(8,10)}/${asOf.slice(5,7)})`:'';
  const sub=`DT đến ${asOf.slice(8,10)}/${asOf.slice(5,7)} · ${n}/${N} ngày${asNote}`;
  const foot=`Tháng KPI lấy theo ngày kết thúc của bộ lọc thời gian. "Gồm VAT" = chi tiêu Facebook ${COSTOPT.exBr?'không gồm chiến dịch Branding':'tổng (gồm cả chiến dịch Branding)'} × ${f(k1,2)}. Run-rate = số lũy kế ÷ số ngày đã qua × số ngày của kỳ (từng giai đoạn hoặc cả tháng); giai đoạn đã kết thúc thì bằng số thực tế.`;
  return {T,sub,cards,stTbl,prodTbl,prodNote,foot};
}
function kpiSection(b,pj){
  const p=kpiParts(b,pj);
  if(p.empty)return `<div class="card st-warn"><h2>${p.T}</h2><div class="mu">${p.empty}</div></div>`;
  return `<div class="card"><h2>${p.T} <span class="mu" style="font-weight:400">${p.sub}</span></h2>${kpiOpts()}${p.cards}<div class="sc">${p.stTbl}</div>${p.prodTbl?`<div class="sc" style="margin-top:14px">${p.prodTbl}${p.prodNote}</div>`:''}<div class="mu" style="margin-top:6px">${p.foot}</div></div>`;
}
