/* Thẻ chỉ số */

function cards(defs,cur,prv,out){
  return defs.map(d=>{
    const x=d.fn(cur),y=d.fn(prv),pc=pch(x,y),dg=d.dg||0,u=d.u||'',al=d.al||d.l;
    const st=d.abs?(x===null?'nu':stAbs(x,d.abs)):stChange(pc,d.up);
    if(out&&st!=='nu')out.push({st,text:`${al}: ${F(x,dg,u)}`+(pc===null?'':` (${pc>=0?'tăng':'giảm'} ${f(Math.abs(pc),1)}% so với kỳ trước)`)});
    return `<div class="card st-${st}"><div class="k">${d.l}</div><div class="v">${F(x,dg,u)}</div><div class="d">${dHtml(pc,d.up)} <span class="mu">kỳ trước: ${F(y,dg,u)}</span></div></div>`}).join('');
}
