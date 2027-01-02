'use strict';
/* Device-level appearance and install support. No credentials, user records or API calls. */
(()=>{
 const key='xampilot.theme',media=window.matchMedia('(prefers-color-scheme: dark)'),standalone=window.matchMedia('(display-mode: standalone)');
 let preference='system',prompt=null,installed=false;
 try{const stored=localStorage.getItem(key);if(['light','dark','system'].includes(stored))preference=stored;}catch{}
 function isDark(){return preference==='dark'||preference==='system'&&media.matches;}
 function applyTheme(){
  const mode=isDark()?'dark':'light';document.documentElement.dataset.theme=mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',mode==='dark'?'#111719':'#191e20');
  window.dispatchEvent(new Event('xampilot-themechange'));
 }
 function setTheme(value){if(!['system','light','dark'].includes(value))return;preference=value;try{localStorage.setItem(key,value);}catch{}applyTheme();}
 const isInstalled=()=>installed||standalone.matches||navigator.standalone===true;
 function reflectInstall(){const button=document.getElementById('installApp');if(button&&isInstalled()){button.disabled=true;button.textContent='App installed';}}
 async function install(){
  if(isInstalled())return;
  if(!prompt){
   const message=/iPhone|iPad|iPod/.test(navigator.userAgent)?'In Safari, tap Share, then Add to Home Screen.':'Use the browser’s address-bar install icon or menu → Install app / Add to Home screen. If unavailable, use a supported browser.';
   window.alert(message);return;
  }
  const event=prompt;prompt=null;
  try{await event.prompt();const result=await event.userChoice;if(result?.outcome==='accepted'){installed=true;reflectInstall();}}catch{window.alert('Installation was not completed. Use your browser’s install option.');}
 }
 window.XamShell={themePreference:()=>preference,setTheme,isDark,isInstalled,install};
 media.addEventListener?.('change',()=>{if(preference==='system')applyTheme();});
 standalone.addEventListener?.('change',reflectInstall);
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;});
 window.addEventListener('appinstalled',()=>{installed=true;prompt=null;reflectInstall();});
 applyTheme();
 if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}),{once:true});
})();
