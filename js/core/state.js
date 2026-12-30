/* Trạng thái dùng chung */

let FBALL=[],FB=[],REV=[],COL={},DIMS=[],RC=[],NAMES={},BR=new Set(),MAXFB='',MAXREV='',chart,GEN='';

let KPI=[],KPIP={},KPIUNK=[],CAMPFAM={};
let CR={a:'',b:'',ym:[],edit:false,mode:'prop',unmatched:{}};
const COSTOPT={alloc:true,vat:false,exBr:false};
const optHandler=e=>{const t=e.target;if(t&&t.dataset&&t.dataset.opt){COSTOPT[t.dataset.opt]=!!t.checked;render()}};
