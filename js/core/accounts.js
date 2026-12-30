/* Bộ lọc tài khoản quảng cáo */

   // exBr=false: chi tiêu tổng (gồm Branding); true: loại chiến dịch Branding

/* ===== Lọc theo tài khoản quảng cáo (TKQC) ===== */
let ACC=[],SELACC=new Set(),CUR={};
const accName=id=>(NAMES.account||{})[id]||id;
const accLabel=id=>`${accName(id)} - ${id}`;
function applyAcc(){FB=(ACC.length&&SELACC.size!==ACC.length)?FBALL.filter(r=>SELACC.has(String(r[13]))):FBALL}
function syncAcc(){
  const n=ACC.length,k=SELACC.size;
  $('#accsum').textContent=k===n?`Tất cả tài khoản (${n})`:(k===0?'Chưa chọn tài khoản':(k===1?accLabel([...SELACC][0]):`${k}/${n} tài khoản`));
  $('#accpanel').innerHTML=`<label class="opt"><input type="checkbox" data-all="1"${k===n?' checked':''}><b>Tất cả tài khoản (${n})</b></label>`+
    ACC.map(id=>`<label class="opt"><input type="checkbox" data-id="${esc(id)}"${SELACC.has(id)?' checked':''}><span>${esc(accLabel(id))}</span></label>`).join('');
  $('#accs').innerHTML=`<span class="mu">Tài khoản quảng cáo (${n}):</span> `+ACC.map(id=>`<span class="achip${SELACC.has(id)?'':' off'}">${esc(accLabel(id))}</span>`).join('');
}
function buildAcc(){
  if(!ACC.length){$('#accdd').hidden=true;$('#accs').innerHTML='<span class="mu">Chưa có thông tin tài khoản quảng cáo trong dữ liệu. Hãy cập nhật file fetch_data.py rồi chạy lại workflow.</span>';return}
  $('#accdd').hidden=false;syncAcc();
}
$('#accpanel').addEventListener('change',e=>{
  const t=e.target;if(!t||!t.dataset)return;
  if(t.dataset.all)SELACC=t.checked?new Set(ACC):new Set();
  else if(t.dataset.id){if(t.checked)SELACC.add(t.dataset.id);else SELACC.delete(t.dataset.id)}
  applyAcc();syncAcc();render();
});
document.addEventListener('click',e=>{['#accdd','#notedd'].forEach(id=>{const d=$(id);if(d&&d.open&&!d.contains(e.target))d.open=false})});
