/* Persist the user's appearance choice and apply it before the first paint. */
(function () {
  "use strict";
  const key="linvo:theme:v1";
  const themes=["light","dark"];
  let theme="light";
  try {
    const saved=localStorage.getItem(key);
    if(themes.includes(saved))theme=saved;
  } catch(e) {}
  function apply(value) {
    if(!themes.includes(value))return;
    theme=value;
    document.documentElement.setAttribute("data-theme",theme);
    document.documentElement.style.colorScheme=theme;
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute("content",theme==="dark"?"#0e101a":"#f7f9fd");
  }
  apply(theme);
  window.LINVO_THEME={
    get(){return theme;},
    set(value){
      if(!themes.includes(value))return false;
      apply(value);
      try{localStorage.setItem(key,value)}catch(e){}
      return true;
    }
  };
  window.addEventListener("storage",function(event){
    if(event.key===key)apply(themes.includes(event.newValue)?event.newValue:"light");
  });
})();
