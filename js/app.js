/* Khởi động ứng dụng */

$('#cmpopts').addEventListener('change',optHandler);
$('#kpisec').addEventListener('change',optHandler);

fetch('data.json?v='+Date.now()).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(init)
 .catch(e=>{$('#err').textContent='Không tải được data.json ('+e.message+'). Hãy chạy workflow cập nhật dữ liệu.';console.error(e)});
showPage((typeof location!=='undefined'?location.hash:'').replace('#',''),false);
