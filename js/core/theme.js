/* Giao diện sáng / tối */


/* ===== Giao diện sáng / tối ===== */
const THEME_SEL=$('#theme');
function applyTheme(t){
  const r=document.documentElement;
  if(t==='light'||t==='dark')r.setAttribute('data-theme',t);else r.removeAttribute('data-theme');
  try{if(t==='light'||t==='dark')localStorage.setItem('theme',t);else localStorage.removeItem('theme')}catch(e){}
}
let savedTheme='auto';
try{savedTheme=localStorage.getItem('theme')||'auto'}catch(e){}
THEME_SEL.value=(savedTheme==='light'||savedTheme==='dark')?savedTheme:'auto';
THEME_SEL.addEventListener('change',()=>{applyTheme(THEME_SEL.value);if(FBALL.length)render()});
if(window.matchMedia)window.matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(FBALL.length)render()});
