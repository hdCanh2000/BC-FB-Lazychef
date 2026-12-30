/* Menu trái, chuyển trang */


/* ===== Menu trái: chuyển trang ===== */
const PAGES=['total','camp','rev','kpi','refund','content','cost'];
let CURPAGE='total';
function showPage(p,push){
  if(!PAGES.includes(p))p='total';
  CURPAGE=p;
  PAGES.forEach(k=>{const el=$('#pg-'+k);if(el)el.hidden=(k!==p)});
  document.querySelectorAll('#nav .nb').forEach(b=>b.classList.toggle('on',b.dataset.page===p));
  const c=$('#content');if(c)c.scrollTop=0;
  if(push){try{history.replaceState(null,'','#'+p)}catch(e){}}
  (window.requestAnimationFrame||setTimeout)(()=>{[chart,chartRef,...PIES,...BARS].forEach(x=>x&&x.resize&&x.resize())});
}
$('#brand').textContent=CFG.REPORT_NAME;
$('#nav').addEventListener('click',e=>{const t=e.target.closest?e.target.closest('[data-page]'):e.target;if(t&&t.dataset&&t.dataset.page)showPage(t.dataset.page,true)});
$('#legbtn').addEventListener('click',()=>{const l=$('#legend');l.hidden=!l.hidden;$('#legbtn').textContent=l.hidden?'Chi tiết ▴':'Thu gọn ▾'});
