/* Linvo: offline-first static learning app. No backend, frameworks, or API keys. */
(()=>{
  'use strict';
  const CURRICULUM=window.LINVO_DATA;
  const I18N=window.LINVO_I18N;
  const UI_KEY="linvo:interface-language:v1";
  let uiLang="en";
  try{const saved=localStorage.getItem(UI_KEY);if(I18N.languages.includes(saved))uiLang=saved;}catch(e){}
  const tr=value=>I18N.text(value,uiLang);
  const uiOptions=()=>Object.entries(I18N.locales).map(([code,name])=>`<option value="${code}" ${uiLang===code?'selected':''}>${name}</option>`).join('');
  function setUILanguage(code){if(!I18N.languages.includes(code))return;uiLang=code;
    try{localStorage.setItem(UI_KEY,code)}catch(e){}
    if(state.page==='quiz'){state.exercise=null;clearDraft();navigate('practice');}
    else render();
  }
  const STORAGE_KEY='linvo:progress:v1';
  const DRAFT_KEY='linvo:quiz-draft:v14';
  const storeDraft=()=>{try{if(state.exercise&&!state.exercise.finished)sessionStorage.setItem(DRAFT_KEY,JSON.stringify({lang:model.language,ui:uiLang,exercise:state.exercise}));else sessionStorage.removeItem(DRAFT_KEY)}catch(e){}};
  const clearDraft=()=>{try{sessionStorage.removeItem(DRAFT_KEY)}catch(e){}};
  const restoreDraft=()=>{try{
    const a=JSON.parse(sessionStorage.getItem(DRAFT_KEY)||'null'),e=a?.exercise;
    if(a?.lang!==model.language||a?.ui!==uiLang||!e||!['lesson','practice'].includes(e.type)||!['choice','typing','listening','reverse'].includes(e.mode))return null;
    if(!Array.isArray(e.questions)||e.questions.length<1||e.questions.length>12||!Number.isInteger(e.index)||e.index<0||e.index>=e.questions.length)return null;
    if(!Number.isInteger(e.correct)||e.correct<0||e.correct>e.questions.length||!Array.isArray(e.results)||e.results.length>e.questions.length)return null;
    if(e.type==='lesson'&&!CURRICULUM[model.language].lessons.some(l=>l.id===e.lessonId))return null;
    if(e.questions.some(q=>!q||!['ui','foreign','listen'].includes(q.direction)||!['wordId','term','translation','prompt','answer'].every(k=>typeof q[k]==='string')||(e.mode==='choice'&&(!Array.isArray(q.choices)||q.choices.length!==4||q.choices.some(v=>typeof v!=='string')))))return null;
    if(e.checked&&!e.results[e.index])return null;
    return e;
  }catch(x){return null}};
  const DAY_MS=86400000;
  const NAV=[['home','Головна','home'],['learn','Уроки','book'],['cards','Картки','layers'],['practice','Практика','target'],['words','Словник','list'],['progress','Прогрес','chart'],['academy','Академія','book']];
  const ICON={
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    book:'<path d="M4 19.5V4a2 2 0 0 1 2-2h14v19H6a2 2 0 0 1 0-4h14"/>',
    layers:'<rect x="3" y="3" width="15" height="15" rx="2"/><path d="M9 21h10a2 2 0 0 0 2-2V9"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    chart:'<rect x="3" y="11" width="4" height="10" rx="1"/><rect x="10" y="6" width="4" height="15" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>',
    settings:'<path d="m10 2-.4 2.1a8 8 0 0 0-2 .8L5.8 3.7 3.7 5.8l1.2 1.8a8 8 0 0 0-.8 2L2 10v4l2.1.4a8 8 0 0 0 .8 2l-1.2 1.8 2.1 2.1 1.8-1.2a8 8 0 0 0 2 .8L10 22h4l.4-2.1a8 8 0 0 0 2-.8l1.8 1.2 2.1-2.1-1.2-1.8a8 8 0 0 0 .8-2L22 14v-4l-2.1-.4a8 8 0 0 0-.8-2l1.2-1.8-2.1-2.1-1.8 1.2a8 8 0 0 0-2-.8L14 2z"/><circle cx="12" cy="12" r="3"/>',
    arrow:'<path d="m5 12 14 0m-6-6 6 6-6 6"/>',
    left:'<path d="m15 18-6-6 6-6"/>',
    right:'<path d="m9 18 6-6-6-6"/>',
    volume:'<path d="m11 5-5 4H3v6h3l5 4V5zM15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12"/>',
    check:'<path d="m5 12 5 5L20 7"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    bolt:'<path d="M13 2 5 13h7l-1 9 8-12h-7z"/>',
    flame:'<path d="M12 22c4.6 0 8-3.3 8-7.5 0-3.3-2-5.5-3-6-1 3-2 3.5-3 3-2-2-1.5-5-2-9-6 5-8 8-8 12 0 4.2 3.4 7.5 8 7.5z"/>',
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
    spark:'<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trophy:'<path d="M7 4h10v7a5 5 0 0 1-10 0V4zM7 6H4a2 2 0 0 0 2 5h1m10-5h3a2 2 0 0 1-2 5h-1M12 16v5m-4 0h8"/>',
    info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10h.01"/>',
    rotate:'<path d="M3 11a9 9 0 0 1 16-5l2 2M21 3v5h-5M21 13a9 9 0 0 1-16 5l-2-2M3 21v-5h5"/>'
  };
  const icon=(name,size=20)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[name]||ICON.spark}</svg>`;
  const escapeHTML=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const dateOffset=(iso,n)=>{const [y,m,d]=iso.split('-').map(Number);const utc=new Date(Date.UTC(y,m-1,d+n));return utc.toISOString().slice(0,10)};
  const shuffle=values=>{const out=[...values];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
  const freshLang=()=>({completed:[],review:{},mistakes:{},xp:0,answers:0,correct:0,events:[]});
  function load(){const fallback={language:'en',dailyGoal:20,langs:{en:freshLang(),pl:freshLang()}};
    try{const data=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(!data||typeof data!=='object')return fallback;
      fallback.language=['en','pl'].includes(data.language)?data.language:'en';
      fallback.dailyGoal=[10,20,30,50].includes(data.dailyGoal)?data.dailyGoal:20;
      for(const lang of ['en','pl']){const x=data.langs?.[lang];if(!x||typeof x!=='object')continue;
        fallback.langs[lang]={
          completed:Array.isArray(x.completed)?x.completed.filter(v=>typeof v==='string'):[],
          review:x.review&&typeof x.review==='object'&&!Array.isArray(x.review)?x.review:{},
          mistakes:x.mistakes&&typeof x.mistakes==='object'&&!Array.isArray(x.mistakes)?x.mistakes:{},
          xp:Number.isFinite(x.xp)?Math.max(0,x.xp):0,
          answers:Number.isFinite(x.answers)?Math.max(0,x.answers):0,
          correct:Number.isFinite(x.correct)?Math.max(0,x.correct):0,
          events:Array.isArray(x.events)?x.events.filter(e=>e&&/^\d{4}-\d\d-\d\d$/.test(e.date)&&Number.isFinite(e.xp)).slice(-500):[]
        };
      }
    }catch(e){}return fallback;
  }
  let model=load();
  const state={page:'home',lessonId:null,exercise:restoreDraft(),practiceMode:'choice',flashMode:'due',level:'all',lessonKind:'all',lessonSkill:'all',lessonQuery:'',lessonPage:0,dictPage:0,practiceFocus:'all',flashQueue:[],flashIndex:0,flipped:false,dictQuery:'',dictLesson:'all',toast:''};
  const $app=document.getElementById('app');
  const academy=window.LINVO_ACADEMY.create({tr,ui:()=>uiLang,language:()=>model.language,rerender:()=>{wordCache.clear();render()},speak:(text,mode)=>speak(text,mode),addXP:(n,reason)=>addXP(n,reason),wordPool:()=>allWords()});
  const lang=()=>CURRICULUM[model.language];
  const progress=()=>model.langs[model.language];
  const lessons=()=>lang().lessons;
  const lessonById=id=>lessons().find(x=>x.id===id);
  const lessonTitle=l=>l?.titles?.[uiLang]||tr(l?.title||'');
  const lessonTopic=l=>l?.topic?tr(l.topic):l?.level||'';
  const gloss=row=>row?.[2]?.[uiLang]||tr(row?.[1]||'');
  const glossAt=(lesson,i)=>gloss(lesson.words[i]);
  const wordCache=new Map();
  const isReviewLesson=l=>!!l.isReview||l.id.includes('-review-')||l.id.startsWith('v12-')||l.id.startsWith('v13-');
  const coreLessons=()=>lessons().filter(l=>!isReviewLesson(l));
  const coreCompleted=()=>coreLessons().filter(l=>progress().completed.includes(l.id)).length;
  const reviewCompleted=()=>progress().completed.filter(id=>lessonById(id)&&isReviewLesson(lessonById(id))).length;
  const allWords=()=>{const key=model.language+':'+uiLang;if(wordCache.has(key))return wordCache.get(key);
    const seen=new Set(),items=[];
    for(const l of lessons()){if(isReviewLesson(l))continue;for(let i=0;i<l.words.length;i++){
      const row=l.words[i],term=row[0],translation=gloss(row),signature=normalizeAnswer(term)+'|'+normalizeAnswer(translation);
      if(seen.has(signature))continue;seen.add(signature);items.push({id:l.id+':'+i,term,translation,lesson:lessonTitle(l),lessonId:l.id});
    }}items.unshift(...academy.getWords());wordCache.set(key,items);return items;};
  const getWord=(lesson,index)=>({id:`${lesson.id}:${index}`,term:lesson.words[index][0],translation:glossAt(lesson,index),lesson:lessonTitle(lesson),lessonId:lesson.id});
  const speechCode=()=>({en:'en-US',uk:'uk-UA',ru:'ru-RU',pl:'pl-PL',de:'de-DE',ja:'ja-JP',zh:'zh-CN'})[uiLang]||'en-US';
  const voiceButton=(text,which,label)=>`<button type="button" class="sound-btn voice-btn" data-action="speak" data-speech="${which}" data-text="${escapeHTML(text)}" title="${escapeHTML(label)}" aria-label="${escapeHTML(label)}">${icon('volume',19)}<small>${which==='ui'?uiLang.toUpperCase():model.language.toUpperCase()}</small></button>`;
  const guideCard=l=>{const guide=l.guide?.[uiLang]||l.guide?.en;return guide?`<section class="panel learning-guide"><div><span class="small-label">${tr('Навчальна підказка')}</span><p data-i18n-skip>${escapeHTML(guide)}</p></div>${voiceButton(guide,'ui',tr('Озвучити переклад'))}</section>`:'';};
  const save=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(model));return true}catch(e){return false}};
  const getDailyXP=day=>progress().events.filter(e=>e.date===day).reduce((sum,e)=>sum+e.xp,0);
  const getStreak=()=>{const days=new Set(progress().events.filter(e=>e.xp>0).map(e=>e.date));let cursor=today();if(!days.has(cursor))cursor=dateOffset(cursor,-1);let n=0;while(n<999&&days.has(cursor)){n++;cursor=dateOffset(cursor,-1)}return n};
  function addXP(n,reason){if(n<=0)return;const p=progress();p.xp+=n;p.events.push({date:today(),xp:n,reason});p.events=p.events.slice(-500);save()}
  function notify(message){state.toast=message;render();}
  function completeLesson(id){const p=progress();if(!p.completed.includes(id)){p.completed.push(id);addXP(30,'lesson:'+id)}}
  const percentage=(a,b)=>b>0?Math.round(a/b*100):0;
  const formatNumber=n=>new Intl.NumberFormat(({en:'en-US',uk:'uk-UA',ru:'ru-RU',pl:'pl-PL',de:'de-DE',ja:'ja-JP',zh:'zh-CN'})[uiLang]).format(n);
  const badge=(text,kind='violet')=>`<span class="badge ${kind}">${escapeHTML(text)}</span>`;
  function navButton([page,label,symbol],compact=false){const current=state.page==='lesson'||state.page==='quiz'&&state.exercise?.type==='lesson'?'learn':state.page==='quiz'?'practice':state.page;return `<button type="button" class="nav-link ${current===page?'active':''}" data-action="navigate" data-page="${page}" ${current===page?'aria-current="page"':''}>${icon(symbol,20)}<span>${label}</span></button>`}
  function selectLanguage(newLang){if(!CURRICULUM[newLang])return;model.language=newLang;save();state.exercise=null;clearDraft();academy.cancelActivity();state.dictLesson='all';state.dictQuery='';state.flashQueue=[];state.dictPage=0;state.lessonPage=0;navigate('home')}
  function navigate(page,id){const hash=page==='lesson'?`#lesson/${id}`:`#${page}`;if(window.location.hash!==hash)window.location.hash=hash;syncRoute()}
  function syncRoute(){let path;try{path=decodeURIComponent(location.hash.slice(1))}catch(e){path='home'};const [requested,id]=path.split('/');const allowed=['home','learn','cards','practice','words','progress','settings','academy'];if(requested==='lesson'&&lessonById(id)){state.page='lesson';state.lessonId=id;}else if(requested==='quiz'&&state.exercise){state.page='quiz';state.lessonId=null;}else if(allowed.includes(requested)){state.page=requested;state.lessonId=null;}else{state.page='home';state.lessonId=null;}render()}
  function textIntro(title,subtitle='',extra=''){return `<div class="page-intro"><div><h1>${title}</h1></div>${extra}</div>`}
  function statCard(title,value,symbol,foot){return `<div class="stat-card"><div class="stat-top"><span>${escapeHTML(title)}</span><span class="stat-icon">${icon(symbol,19)}</span></div><strong>${escapeHTML(value)}</strong></div>`}
  const completion=()=>percentage(coreCompleted(),coreLessons().length);
  function renderHome(){const p=progress(),next=coreLessons().find(l=>!p.completed.includes(l.id))||lessons().find(l=>!p.completed.includes(l.id))||lessons()[0];const dailyXP=getDailyXP(today());const daily=Math.min(100,percentage(dailyXP,model.dailyGoal));
    return `<section class="hero"><div class="hero-copy"><h1>Linvo<span>.</span></h1><button class="btn primary" type="button" data-action="open-lesson" data-id="${next.id}">Продовжити навчання ${icon('arrow',18)}</button></div><div class="hero-art" aria-hidden="true"><div class="letter l1">${model.language==='en'?'A':'Ł'}</div><div class="letter l2">${model.language==='en'?'B':'Ż'}</div><div class="spark s1">✦</div><div class="spark s2">✳</div><div class="bubble one"></div><div class="bubble two"></div></div></section>
      <section class="stat-grid">${statCard('Вивчено уроків',`${coreCompleted()} / ${coreLessons().length}`,'book','A1–C2')}${statCard('Твій досвід',`${formatNumber(p.xp)} XP`,'bolt','Продовжуй навчатися')}${statCard('Серія днів',`${getStreak()} дн.`,'flame','Щоденна активність')}${statCard('Завершено повторень',`${reviewCompleted()}`,'rotate','Змішані тренування')}</section>
      <div class="dashboard-grid"><section class="panel next-panel"><div class="section-head"><div><span class="small-label">НАСТУПНИЙ КРОК</span><h2>Продовжуй звідси</h2></div>${badge(next.level||'A1')}</div><div class="next-lesson"><span class="lesson-graphic">${lessonEmoji(next.icon)}</span><div><span class="muted">Урок ${lessons().indexOf(next)+1} із ${lessons().length}</span><h3>${escapeHTML(lessonTitle(next))}</h3><p>${escapeHTML(lessonTopic(next))} · ${next.minutes} хв</p></div><button type="button" class="circle-btn" aria-label="Відкрити урок ${escapeHTML(lessonTitle(next))}" data-action="open-lesson" data-id="${next.id}">${icon('arrow',21)}</button></div><div class="progress-track"><span style="width:${completion()}%"></span></div><div class="progress-caption"><span>Прогрес курсу</span><strong>${completion()}%</strong></div></section>
      <section class="panel daily-panel"><div class="section-head"><div><span class="small-label">СЬОГОДНІ</span><h2>Щоденна ціль</h2></div>${icon('target',23)}</div><div class="daily-meter"><div class="ring" style="--pct:${daily}"><div><b>${dailyXP}</b><small>із ${model.dailyGoal} XP</small></div></div><div class="daily-copy"><strong>${dailyXP>=model.dailyGoal?'Ціль досягнута!':'Ще трохи — і ціль твоя'}</strong><button type="button" class="inline-link" data-action="navigate" data-page="practice">Практикуватися ${icon('arrow',16)}</button></div></div></section></div>
      <section class="quick-section"><div class="section-head"><h2>Швидкий старт</h2><button type="button" class="inline-link" data-action="navigate" data-page="learn">Усі уроки ${icon('arrow',16)}</button></div><div class="quick-grid"><button type="button" class="quick-card" data-action="navigate" data-page="cards"><span class="quick-icon lavender">${icon('layers',23)}</span><strong>Картки слів</strong><span class="quick-arrow">${icon('arrow',18)}</span></button><button type="button" class="quick-card" data-action="navigate" data-page="practice"><span class="quick-icon mint">${icon('target',23)}</span><strong>Тренування</strong><span class="quick-arrow">${icon('arrow',18)}</span></button><button type="button" class="quick-card" data-action="navigate" data-page="academy"><span class="quick-icon lavender">${icon('book',23)}</span><strong>${tr('Академія')}</strong><span class="quick-arrow">${icon('arrow',18)}</span></button><button type="button" class="quick-card" data-action="navigate" data-page="words"><span class="quick-icon peach">${icon('list',23)}</span><strong>Мій словник</strong><span class="quick-arrow">${icon('arrow',18)}</span></button></div></section>`;
  }
  const LESSON_EMOJI={wave:'👋',users:'💬',hash:'🔢',heart:'🏡',sun:'☀️',coffee:'☕',help:'❔',plane:'✈️'};
  const lessonEmoji=name=>LESSON_EMOJI[name]||'✏️';
  const lessonMatches=()=>{const query=normalizeAnswer(state.lessonQuery);return lessons().filter(l=>
    (state.level==='all'||(l.level||'A1')===state.level)&&
    (state.lessonKind==='all'||(state.lessonKind==='review'?isReviewLesson(l):state.lessonKind==='favorite'?isFavorite(l.id):!isReviewLesson(l)))&&
    (state.lessonSkill==='all'||l.trainingSkill===state.lessonSkill)&&
    (!query||normalizeAnswer(lessonTitle(l)).includes(query)||normalizeAnswer(l.topic||'').includes(query)||l.words.some(w=>normalizeAnswer(w[0]).includes(query)||normalizeAnswer(gloss(w)).includes(query)))
  );};
  const visibleLessons=()=>lessonMatches().slice(state.lessonPage*36,state.lessonPage*36+36);
  const FAVORITES_KEY="linvo:favorites:v1";
  function loadFavorites(){try{const x=JSON.parse(localStorage.getItem(FAVORITES_KEY)||"{}");return {en:Array.isArray(x.en)?x.en.filter(s=>typeof s==="string"):[],pl:Array.isArray(x.pl)?x.pl.filter(s=>typeof s==="string"):[]}}catch(e){return {en:[],pl:[]}}}
  let favorites=loadFavorites();
  const isFavorite=id=>favorites[model.language].includes(id);
  function toggleFavorite(id){if(!lessonById(id))return;const list=favorites[model.language];favorites[model.language]=list.includes(id)?list.filter(x=>x!==id):[...list,id];try{localStorage.setItem(FAVORITES_KEY,JSON.stringify(favorites))}catch(e){}render();}
  function exportBackup(){
    const body=JSON.stringify({app:"Linvo",format:1,created:new Date().toISOString(),progress:model,favorites,academy:academy.exportData(),uiLanguage:uiLang,theme:window.LINVO_THEME.get()});
    const url=URL.createObjectURL(new Blob([body],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="linvo-backup-"+today()+".json";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  async function importBackup(file){
    if(!file||file.size>2000000){window.alert(tr("Не вдалося завантажити резервну копію."));return;}
    let snapshot=null;
    try{
      const body=JSON.parse(await file.text()),p=body.progress;
      if(body.app!=="Linvo"||body.format!==1||!p||!p.langs||!["en","pl"].every(x=>p.langs[x]&&Array.isArray(p.langs[x].completed)&&p.langs[x].review&&typeof p.langs[x].review==="object"&&!Array.isArray(p.langs[x].review)))throw Error("Unrecognized backup");
      if(body.academy&&(!["en","pl"].every(x=>body.academy[x]&&typeof body.academy[x]==="object"&&!Array.isArray(body.academy[x]))))throw Error("Invalid Academy data");
      const merge=document.querySelector('input[name="backup-mode"]:checked')?.value==="merge";
      if(!window.confirm(tr(merge?"Об’єднати прогрес з резервною копією?":"Замінити поточний прогрес даними з резервної копії?")))return;
      snapshot={progress:localStorage.getItem(STORAGE_KEY),favorites:localStorage.getItem(FAVORITES_KEY),academy:academy.exportData(),language:uiLang,theme:window.LINVO_THEME.get()};
      if(merge){for(const l of ["en","pl"]){const local=model.langs[l],remote=p.langs[l];if(!remote||!Array.isArray(remote.completed))throw Error("Invalid progress");
          remote.completed=[...new Set([...local.completed,...remote.completed])];remote.review={...local.review,...remote.review};remote.mistakes={...local.mistakes,...remote.mistakes};remote.xp=Math.max(local.xp,remote.xp||0);remote.answers=Math.max(local.answers,remote.answers||0);remote.correct=Math.max(local.correct,remote.correct||0);remote.events=[...new Map([...(local.events||[]),...(remote.events||[])].map(e=>[e.date+":"+e.reason+":"+e.xp,e])).values()].slice(-500);}}
      localStorage.setItem(STORAGE_KEY,JSON.stringify(p));
      model=load();favorites=merge?loadFavorites():{en:[],pl:[]};
      for(const lang of ["en","pl"]){if(Array.isArray(body.favorites?.[lang]))favorites[lang]=body.favorites[lang].filter(id=>typeof id==="string").slice(0,5000);}
      if(merge){for(const l of ["en","pl"]){const previous=loadFavorites()[l];favorites[l]=[...new Set([...previous,...favorites[l]])];}}
      try{localStorage.setItem(FAVORITES_KEY,JSON.stringify(favorites))}catch(e){}
      if(body.academy&&!academy.importData(body.academy,merge))throw Error("Could not restore Academy data");
      if(I18N.languages.includes(body.uiLanguage)){uiLang=body.uiLanguage;try{localStorage.setItem(UI_KEY,uiLang)}catch(e){}}
      if(["light","dark"].includes(body.theme))window.LINVO_THEME.set(body.theme);
      state.flashQueue=[];state.flashIndex=0;state.lessonPage=0;state.dictPage=0;state.exercise=null;clearDraft();wordCache.clear();navigate("home");
    }catch(e){
      if(snapshot)try{
        if(snapshot.progress===null)localStorage.removeItem(STORAGE_KEY);else localStorage.setItem(STORAGE_KEY,snapshot.progress);
        if(snapshot.favorites===null)localStorage.removeItem(FAVORITES_KEY);else localStorage.setItem(FAVORITES_KEY,snapshot.favorites);
        academy.importData(snapshot.academy,false);
        uiLang=snapshot.language;window.LINVO_THEME.set(snapshot.theme);
        model=load();favorites=loadFavorites();wordCache.clear();render();
      }catch(rollbackError){console.warn("Linvo backup rollback incomplete",rollbackError);}
      window.alert(tr("Не вдалося завантажити резервну копію."));
    }
  }
  function renderLearn(){const p=progress(),match=lessonMatches(),pages=Math.max(1,Math.ceil(match.length/36));if(state.lessonPage>=pages)state.lessonPage=pages-1;return `${textIntro('Твої уроки','Від перших слів до впевнених розмов.',badge(lessons().length+' '+tr('уроків')))}<section class="course-head"><div><span class="small-label">ОСНОВНИЙ КУРС</span><h2>${lang().flag} ${lang().native}</h2></div><div class="course-progress"><strong>${completion()}%</strong><span>завершено</span></div></section><div class="level-filters" role="group" aria-label="${tr('Рівень')}">${['all','A1','A2','B1','B2','C1','C2'].map(level=>`<button type="button" class="chip ${state.level===level?'selected':''}" data-action="filter-level" data-level="${level}" aria-pressed="${state.level===level}">${level==='all'?tr('Усі рівні'):level} <span class="level-count">${level==='all'?lessons().length:lessons().filter(l=>(l.level||'A1')===level).length}</span></button>`).join('')}</div><div class="catalog-tools"><label class="search-box">${icon('search',18)}<input id="lesson-query" type="search" autocomplete="off" value="${escapeHTML(state.lessonQuery)}" placeholder="Пошук уроків і фраз..." aria-label="Пошук уроків"></label><div class="catalog-kinds"><button type="button" class="chip ${state.lessonKind==='all'?'selected':''}" data-action="lesson-kind" data-kind="all">${tr('Усі заняття')}</button><button type="button" class="chip ${state.lessonKind==='topic'?'selected':''}" data-action="lesson-kind" data-kind="topic">${tr('Нові теми')}</button><button type="button" class="chip ${state.lessonKind==='review'?'selected':''}" data-action="lesson-kind" data-kind="review">${tr('Повторення')}</button><button type="button" class="chip ${state.lessonKind==='favorite'?'selected':''}" data-action="lesson-kind" data-kind="favorite">✦ ${tr('Збережені')}</button></div><label class="skill-filter"><span>${tr('Навичка')}</span><select id="lesson-skill"><option value="all">${tr('Усі навички')}</option>${[['listening','Аудіювання'],['reverse','Зворотний переклад'],['typing','Письмо'],['choice','Вибір відповіді'],['review','Змішані вправи']].map(([v,n])=>`<option value="${v}" ${state.lessonSkill===v?'selected':''}>${tr(n)}</option>`).join('')}</select></label><span class="catalog-count">${match.length} ${tr('занять')}</span></div><div class="lesson-grid">${visibleLessons().map((l,i)=>{const done=p.completed.includes(l.id);return `<button type="button" class="lesson-card ${done?'done':''}" data-action="open-lesson" data-id="${l.id}"><div class="lesson-card-top"><span class="lesson-graphic">${lessonEmoji(l.icon)}</span>${done?`<span class="done-icon" aria-label="Урок завершено">${icon('check',17)}</span>`:badge(l.level||'A1','quiet')}</div><span class="lesson-topic">${escapeHTML(lessonTopic(l))}</span><h3>${escapeHTML(lessonTitle(l))}</h3><div class="lesson-meta"><span>${icon('clock',15)} ${l.minutes} хв</span><span>${done?'Повторити':'Почати'} ${icon('arrow',17)}</span></div></button>`}).join('')}</div><div class="catalog-pager"><button type="button" class="btn outline" data-action="lesson-prev" ${state.lessonPage===0?'disabled':''}>${tr('Назад')}</button><span>${state.lessonPage+1} / ${pages}</span><button type="button" class="btn outline" data-action="lesson-next" ${state.lessonPage>=pages-1?'disabled':''}>${tr('Далі')}</button></div>`}
  const trainingModes=[['choice','Вибір відповіді'],['typing','Письмо'],['listening','Аудіювання'],['reverse','Зворотний переклад']];
  function renderLesson(){const l=lessonById(state.lessonId);if(!l)return renderLearn();const index=lessons().indexOf(l)+1;return `<div class="back-line"><button type="button" class="ghost-back" data-action="navigate" data-page="learn">${icon('left',18)} Усі уроки</button>${badge(`${l.level||'A1'} · ${tr('Урок')} ${index}`)}</div><section class="lesson-header"><div><span class="large-emoji">${lessonEmoji(l.icon)}</span><h1>${escapeHTML(lessonTitle(l))}</h1><p>${escapeHTML(lessonTopic(l))} · ${l.words.length} слів і фраз</p></div><div class="lesson-header-art" aria-hidden="true">${lang().flag}</div></section>${guideCard(l)}<section class="panel lesson-words"><div class="section-head"><h2>Слова уроку</h2><span class="muted">${icon('volume',17)} Натискай, щоб послухати</span></div><div class="word-list">${l.words.map(([term,translation],i)=>`<div class="word-item"><span class="word-number">${String(i+1).padStart(2,'0')}</span><div class="word-phrase"><strong>${escapeHTML(term)}</strong><span data-i18n-skip>${escapeHTML(glossAt(l,i))}</span></div><div class="word-voices">${voiceButton(term,'target',tr('Озвучити навчальною мовою'))}${voiceButton(glossAt(l,i),'ui',tr('Озвучити переклад'))}</div></div>`).join('')}</div></section><div class="lesson-methods"><span class="small-label">${tr('Способи практики')}</span><div class="lesson-mode-buttons">${trainingModes.map(([mode,label])=>`<button type="button" class="chip ${(l.trainingMode||'choice')===mode?'selected':''}" data-action="lesson-mode" data-id="${l.id}" data-mode="${mode}">${tr(label)}</button>`).join('')}</div></div><div class="lesson-bottom"><button type="button" class="btn outline" data-action="favorite" data-id="${l.id}" aria-pressed="${isFavorite(l.id)}">${isFavorite(l.id)?tr('Прибрати зі збережених'):tr('Зберегти урок')}</button><button type="button" class="btn primary" data-action="start-lesson-quiz">Почати тест ${icon('arrow',18)}</button></div>`;}
  const wordId=(word)=>word.id;
  const dueWords=()=>allWords().filter(w=>{const r=progress().review[w.id];return !r||typeof r.due!=='string'||r.due<=today()});
  function flashCandidates(){return state.flashMode==='all'?allWords():dueWords()}
  function resetFlashQueue(){state.flashQueue=shuffle(flashCandidates().map(w=>w.id)).slice(0,30);state.flashIndex=0;state.flipped=false}
  function currentFlash(){const id=state.flashQueue[state.flashIndex];return allWords().find(w=>w.id===id)}
  function renderCards(){if(state.flashQueue.length===0&&state.flashIndex===0)resetFlashQueue();const word=currentFlash(),total=allWords().length,known=allWords().filter(w=>progress().review[w.id]?.level>0).length;
    return `${textIntro('Картки слів','Перевертай картки й повторюй те, що потрібно.')}<div class="flash-top"><div class="flash-filters"><button type="button" class="chip ${state.flashMode==='due'?'selected':''}" data-action="flash-filter" data-mode="due">До повторення</button><button type="button" class="chip ${state.flashMode==='all'?'selected':''}" data-action="flash-filter" data-mode="all">Усі слова</button></div><span class="muted">${known} / ${total} знайомих слів</span></div>${word?`<div class="flash-count">${state.flashIndex+1} / ${state.flashQueue.length}</div><div class="flash-scene"><button type="button" class="flash-card ${state.flipped?'is-flipped':''}" data-action="flip" aria-label="Перевернути картку"><span class="flash-kicker">${state.flipped?'ПЕРЕКЛАД':lang().label.toUpperCase()}</span><strong>${escapeHTML(state.flipped?word.translation:word.term)}</strong><span class="flash-hint">${state.flipped?'Натисни, щоб повернути':'Натисни, щоб побачити переклад'}</span><span class="flash-index-icon">${icon('rotate',20)}</span></button></div><div class="flash-controls"><button type="button" class="btn outline" data-action="flash-repeat">${icon('rotate',18)} Повторити</button><button type="button" class="btn speaker" data-action="speak" data-speech="target" data-text="${escapeHTML(word.term)}" aria-label="Прослухати слово">${icon('volume',22)}</button>${state.flipped?`<button type="button" class="btn speaker" data-action="speak" data-speech="ui" data-text="${escapeHTML(word.translation)}" aria-label="${tr('Озвучити переклад')}" title="${tr('Озвучити переклад')}">${icon('volume',20)}</button>`:''}<button type="button" class="btn primary" data-action="flash-know">${icon('check',19)} Знаю</button></div><span class="keyboard-tip">${tr('Клавіші: пробіл — перевернути, стрілки — наступна дія.')}</span>`:`<div class="empty-state"><span>🎉</span><h2>Усі картки цього раунду готові!</h2><p>Можеш повторити всю лексику або повернутися пізніше.</p><button type="button" class="btn primary" data-action="flash-filter" data-mode="all">Усі слова ${icon('arrow',18)}</button></div>`}`;
  }
  function recordReview(known){const w=currentFlash();if(!w)return;const r=progress().review[w.id]||{level:0,due:today()};const intervals=[1,3,7,14,30];const level=known?Math.min(5,Math.max(0,r.level||0)+1):0;r.level=level;r.due=known?dateOffset(today(),intervals[level-1]):today();progress().review[w.id]=r;if(known)addXP(2,'flashcard');else save();state.flashIndex++;state.flipped=false;render();}
  function createQuestions(words,mode,limit=6){const ordered=shuffle(words).slice(0,Math.min(limit,words.length));return ordered.map(w=>{
    const askTranslation=mode==='choice'||(mode==='typing'&&Math.random()<.5);
    const listening=mode==='listening',reverse=mode==='reverse';
    const q={wordId:w.id,term:w.term,translation:w.translation,prompt:listening?w.term:askTranslation?w.term:reverse?w.translation+' ('+w.lesson+')':w.translation,answer:listening||reverse?w.term:askTranslation?w.translation:w.term,direction:listening?'listen':askTranslation?'ui':'foreign'};
    if(mode==='choice'){
      const seen=new Set([normalizeAnswer(w.translation)]),distractors=[];
      for(const candidate of shuffle([...words,...allWords()])){
        const text=candidate.translation,key=normalizeAnswer(text);
        if(text&&!seen.has(key)){seen.add(key);distractors.push(text);if(distractors.length===3)break;}
      }
      q.choices=shuffle([w.translation,...distractors]);
    }
    return q;
  });}
  function startExercise(type,lessonId=null,mode='choice'){
    const lesson=type==='lesson'?lessonById(lessonId):null;
    const pool=lesson?lesson.words.map((_,i)=>getWord(lesson,i)):type==='practice'&&state.practiceFocus==='mistakes'?mistakeWords():type==='practice'&&state.practiceFocus==='due'?dueWords():allWords();
    if(!pool?.length)return;
    state.exercise={type,lessonId,mode,questions:createQuestions(pool,mode,type==='lesson'?6:10),index:0,correct:0,checked:false,selected:null,finished:false,results:[]};
    state.page='quiz';window.location.hash='#quiz';storeDraft();render();
  }
  function mistakeWords(){return Object.keys(progress().mistakes).slice(-500).map(id=>{if(id.startsWith('academy-custom:'))return academy.getWords().find(w=>w.id===id)||null;const colon=id.lastIndexOf(':');if(colon<0)return null;const lesson=lessonById(id.slice(0,colon)),n=Number(id.slice(colon+1));return lesson&&Number.isInteger(n)&&lesson.words[n]?getWord(lesson,n):null;}).filter(Boolean)}
  function normalizeAnswer(input){return String(input).normalize('NFC').toLocaleLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:]+/g,' ').replace(/\s+/g,' ').trim()}
  function acceptableAnswer(entered,q,mode){const key=normalizeAnswer(entered);if(key===normalizeAnswer(q.answer))return true;
    if(mode==='listening')return false;
    // A shared translation can express unrelated meanings (e.g. Ukrainian "мати").
    // Only explicitly authored alternatives are accepted; do not infer synonyms from gloss equality.
    const alternatives=q.answer.includes(' / ')?q.answer.split(' / '):[q.answer];
    const expand=s=>normalizeAnswer(s).replace(/\bi'm\b/g,'i am').replace(/\bdon't\b/g,'do not').replace(/\bcan't\b/g,'cannot').replace(/\bwe're\b/g,'we are').replace(/\bit's\b/g,'it is');
    return alternatives.some(v=>normalizeAnswer(v)===key||(model.language==='en'&&expand(v)===expand(entered)));
  }
  function checkAnswer(){const e=state.exercise;if(!e||e.finished||e.checked)return;const q=e.questions[e.index];const entered=e.mode==='choice'?e.selected:document.getElementById('typed-answer')?.value;if(!entered||!String(entered).trim())return;
    const correct=e.mode==='choice'?entered===q.answer:acceptableAnswer(entered,q,e.mode);e.results.push({correct,entered});if(correct){e.correct++;addXP(5,'answer')}
    const p=progress();p.answers++;if(correct){p.correct++;delete p.mistakes[q.wordId];}else{p.mistakes[q.wordId]=Math.min(100,(p.mistakes[q.wordId]||0)+1);}save();e.checked=true;e.selected=entered;storeDraft();render();}
  function nextQuestion(){const e=state.exercise;if(!e||!e.checked)return;if(e.index<e.questions.length-1){e.index++;e.checked=false;e.selected=null;}else{e.finished=true;if(e.type==='lesson'&&e.correct>=Math.ceil(e.questions.length*.7))completeLesson(e.lessonId)}storeDraft();render()}
  function renderPractice(){return `${textIntro('Практика','Перевір себе й заробляй XP.')}<div class="practice-intro panel"><div class="practice-icon">${icon('target',40)}</div><div><span class="small-label">ШВИДКЕ ТРЕНУВАННЯ</span><h2>10 коротких запитань</h2><p>Слова з усіх уроків ${lang().native.toLowerCase()}. Помилки допомагають навчатися.</p></div><div class="practice-count">10<span>питань</span></div></div><div class="mode-section"><h2>Тип вправи</h2><div class="mode-grid"><button type="button" class="mode-card ${state.practiceMode==='choice'?'selected':''}" data-action="practice-mode" data-mode="choice"><span class="mode-circle">${icon('check',22)}</span><strong>Обери відповідь</strong><small>Знайди правильний переклад</small></button><button type="button" class="mode-card ${state.practiceMode==='typing'?'selected':''}" data-action="practice-mode" data-mode="typing"><span class="mode-circle">⌨</span><strong>Напиши переклад</strong><small>Тренуй написання слів</small></button><button type="button" class="mode-card ${state.practiceMode==='listening'?'selected':''}" data-action="practice-mode" data-mode="listening"><span class="mode-circle">🎧</span><strong>${tr('Аудіювання')}</strong><small>${tr('Слухай і записуй')}</small></button><button type="button" class="mode-card ${state.practiceMode==='reverse'?'selected':''}" data-action="practice-mode" data-mode="reverse"><span class="mode-circle">⇄</span><strong>${tr('Зворотний переклад')}</strong><small>${tr('Пиши мовою навчання')}</small></button></div></div><div class="catalog-kinds practice-focus"><button type="button" class="chip ${state.practiceFocus==='all'?'selected':''}" data-action="practice-focus" data-focus="all">${tr('Уся лексика')}</button><button type="button" class="chip ${state.practiceFocus==='due'?'selected':''}" data-action="practice-focus" data-focus="due">${tr('Потрібно повторити')}</button><button type="button" class="chip ${state.practiceFocus==='mistakes'?'selected':''}" data-action="practice-focus" data-focus="mistakes">${tr('Мої помилки')} (${mistakeWords().length})</button></div><button type="button" class="btn primary wide" data-action="start-practice" ${((state.practiceFocus==='mistakes'&&!mistakeWords().length)||(state.practiceFocus==='due'&&!dueWords().length))?'disabled':''}>Розпочати практику ${icon('arrow',19)}</button>`}
  function renderQuiz(){const e=state.exercise;if(!e)return renderPractice();if(e.finished){const passed=e.type==='lesson'&&e.correct>=Math.ceil(e.questions.length*.7);return `<div class="quiz-finish"><div class="finish-medal">${e.correct===e.questions.length?'🏆':e.correct>=e.questions.length*.7?'✨':'📘'}</div><span class="small-label">РЕЗУЛЬТАТ</span><h1>${e.correct} із ${e.questions.length}</h1><p>${e.correct===e.questions.length?'Ідеально! Усі відповіді правильні.':passed?'Чудова робота! Урок завершено.':e.type==='lesson'?'Спробуй ще раз — практика допоможе.':'Тренування завершене. Продовжуй!'}</p><div class="finish-actions">${e.type==='lesson'?`<button type="button" class="btn outline" data-action="open-lesson" data-id="${e.lessonId}">Назад до уроку</button><button type="button" class="btn primary" data-action="retry">Повторити тест ${icon('rotate',17)}</button>`:`<button type="button" class="btn outline" data-action="navigate" data-page="home">На головну</button><button type="button" class="btn primary" data-action="retry">Ще раз ${icon('rotate',17)}</button>`}</div></div>`}
    const q=e.questions[e.index],result=e.results[e.index],num=e.index+1;return `<div class="quiz-page"><div class="quiz-top"><button type="button" class="ghost-back" data-action="quiz-exit">${icon('close',18)} Завершити</button><span>Запитання ${num} / ${e.questions.length}</span></div><div class="quiz-track"><span style="width:${percentage(e.index,e.questions.length)}%"></span></div><section class="quiz-panel panel"><div class="quiz-kicker">${e.mode==='choice'?'ОБЕРИ ПРАВИЛЬНИЙ ПЕРЕКЛАД':e.mode==='listening'?tr('СЛУХАЙ І ЗАПИСУЙ'):q.direction==='ui'?tr('НАПИШИ ПЕРЕКЛАД МОВОЮ ІНТЕРФЕЙСУ'):`НАПИШИ ${model.language==='en'?'АНГЛІЙСЬКОЮ':'ПОЛЬСЬКОЮ'}`}</div><div class="quiz-prompt"><h1>${e.mode==='listening'&&!e.checked?tr('Прослухай аудіо та введи почуте'):escapeHTML(q.prompt)}</h1>${voiceButton(q.direction==='foreign'?q.translation:q.prompt,q.direction==='ui'||q.direction==='listen'?'target':'ui',tr(q.direction==='ui'?'Озвучити навчальною мовою':'Озвучити переклад'))}</div>${e.mode==='choice'?`<div class="answer-grid">${q.choices.map((choice,i)=>{const active=e.selected===choice,correct=e.checked&&choice===q.answer,wrong=e.checked&&active&&!correct;return `<button type="button" class="answer-option ${active?'picked':''} ${correct?'correct':''} ${wrong?'wrong':''}" data-action="choose-answer" data-choice="${escapeHTML(choice)}" ${e.checked?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${escapeHTML(choice)}${correct?icon('check',18):''}</button>`}).join('')}</div>`:`<form id="answer-form" class="typing-form"><label for="typed-answer">Твоя відповідь</label><input id="typed-answer" name="answer" autocomplete="off" spellcheck="false" placeholder="Введи переклад..." value="${escapeHTML(e.selected||'')}" ${e.checked?'disabled':''}><span class="muted">Регістр не має значення. Для польської використовуй правильні літери.</span></form>`}${e.checked?`<div class="quiz-feedback ${result.correct?'success':'error'}">${icon(result.correct?'check':'info',22)} <div><strong>${result.correct?'Правильно!':'Правильна відповідь:'}</strong><span>${escapeHTML(q.answer)}</span></div></div>`:''}<div class="quiz-actions"><button type="button" class="btn primary" data-action="${e.checked?'next-question':'check-answer'}" ${!e.checked&&e.mode==='choice'&&!e.selected?'disabled':''}>${e.checked?(num===e.questions.length?'Завершити':'Далі'):'Перевірити'} ${icon('arrow',18)}</button></div></section></div>`;}
  const dictMatches=()=>{const query=normalizeAnswer(state.dictQuery),category=state.dictLesson;return allWords().filter(w=>(category==='all'||w.lessonId===category)&&(!query||normalizeAnswer(w.term).includes(query)||normalizeAnswer(w.translation).includes(query)));};
  function renderDictionaryTable(){const filtered=dictMatches();
    return `<div class="dict-result-count">Знайдено: ${filtered.length} · ${Math.min(state.dictPage*50+1,filtered.length)}–${Math.min((state.dictPage+1)*50,filtered.length)}</div>${filtered.length?`<div class="dictionary-table">${filtered.slice(state.dictPage*50,state.dictPage*50+50).map(w=>`<div class="dictionary-row"><div data-i18n-skip><strong>${escapeHTML(w.term)}</strong><span>${escapeHTML(w.translation)}</span></div><small data-i18n-skip>${escapeHTML(w.lesson)}</small><div class="word-voices">${voiceButton(w.term,'target',tr('Озвучити навчальною мовою'))}${voiceButton(w.translation,'ui',tr('Озвучити переклад'))}</div></div>`).join('')}</div><div class="catalog-pager"><button type="button" class="btn outline" data-action="dict-prev" ${state.dictPage===0?'disabled':''}>${tr('Назад')}</button><span>${state.dictPage+1} / ${Math.max(1,Math.ceil(filtered.length/50))}</span><button type="button" class="btn outline" data-action="dict-next" ${(state.dictPage+1)*50>=filtered.length?'disabled':''}>${tr('Далі')}</button></div>`:`<div class="search-empty">Нічого не знайдено. Спробуй інший запит.</div>`}`}
  function renderWords(){return `${textIntro('Словник',`${allWords().length} корисних слів і фраз ${lang().native.toLowerCase()}.`)}<div class="dictionary-tools"><label class="search-box">${icon('search',21)}<input id="dict-query" aria-label="Пошук слів" type="search" placeholder="Пошук слова або перекладу..." autocomplete="off" value="${escapeHTML(state.dictQuery)}"></label><select id="dict-lesson" aria-label="Фільтр за уроком"><option value="all">Усі уроки</option><option value="academy-custom">${tr('Мої слова')}</option>${lessons().filter(l=>!isReviewLesson(l)).map(l=>`<option value="${l.id}" ${state.dictLesson===l.id?'selected':''}>${escapeHTML(lessonTitle(l))}</option>`).join('')}</select></div><div id="dictionary-results" class="panel dictionary-panel">${renderDictionaryTable()}</div>`}
  function renderProgress(){const p=progress(),daily=getDailyXP(today()),rate=percentage(p.correct,p.answers),last7=Array.from({length:7},(_,i)=>dateOffset(today(),i-6)),max=Math.max(...last7.map(d=>getDailyXP(d)),model.dailyGoal,1);
    const week=['Нд','Пн','Вт','Ср','Чт','Пт','Сб'].map(tr);return `${textIntro('Мій прогрес','Твої досягнення зберігаються на цьому пристрої.')}<section class="stat-grid">${statCard('Усього XP',formatNumber(p.xp),'bolt','За всі тренування')}${statCard('Точність',`${rate}%`,'target',`${p.correct} правильних із ${p.answers}`)}${statCard('Вивчено уроків',`${coreCompleted()} / ${coreLessons().length}`,'book','A1–B1')}</section><div class="progress-layout"><section class="panel weekly-panel"><div class="section-head"><h2>Активність за 7 днів</h2>${badge(`${daily} XP сьогодні`,'mint')}</div><div class="weekly-chart">${last7.map(date=>{const n=getDailyXP(date),height=Math.max(4,Math.round(n/max*100));const weekday=week[new Date(date+'T12:00:00').getDay()];return `<div class="day-column" title="${date}: ${n} XP"><span>${n||''}</span><div class="bar-space"><div class="week-bar ${date===today()?'today':''}" style="height:${height}%"></div></div><small>${weekday}</small></div>`}).join('')}</div></section><section class="panel detail-panel"><div class="section-head"><h2>Твої цілі</h2>${icon('trophy',23)}</div><div class="goal-row"><div class="goal-bubble">${icon('bolt',23)}</div><div><strong>Щоденна ціль</strong><span>${daily} із ${model.dailyGoal} XP</span></div></div><div class="progress-track"><span style="width:${Math.min(100,percentage(daily,model.dailyGoal))}%"></span></div><div class="goal-row"><div class="goal-bubble pink">${icon('book',23)}</div><div><strong>Прогрес курсу</strong><span>${coreCompleted()} із ${coreLessons().length} уроків</span></div></div><div class="progress-track pink"><span style="width:${completion()}%"></span></div></section></div><section class="panel academy-stats"><div class="section-head"><h2>${tr('Академія')}</h2></div><div class="academy-row"><strong>${tr('Основний навчальний прогрес')}</strong><span>${academy.stats().completed} / ${academy.stats().primary}</span></div><div class="academy-row"><strong>${tr('Завершено повторень')}</strong><span>${reviewCompleted()}</span></div><button class="btn outline" type="button" data-action="navigate" data-page="academy">${tr('Відкрити Академію')}</button></section><section class="panel mistake-summary"><div class="section-head"><h2>${tr('Мої помилки')}</h2><span class="muted">${mistakeWords().length} ${tr('Потрібно повторити')}</span></div><p>${tr('Слова, у яких були помилки, можна потренувати повторно.')}</p><button type="button" class="btn outline" data-action="mistakes-practice">${tr('Тренувати помилки')} ${icon('arrow',17)}</button></section><section class="panel completion-panel"><div class="section-head"><h2>Завершені уроки</h2><span class="muted">${coreCompleted()} / ${coreLessons().length}</span></div><div class="completed-list">${coreLessons().filter(l=>p.completed.includes(l.id)).slice(-40).reverse().map(l=>`<div class="completed-item"><span class="mini-emoji">${lessonEmoji(l.icon)}</span><span data-i18n-skip>${escapeHTML(lessonTitle(l))}</span>${p.completed.includes(l.id)?`<span class="complete-check">${icon('check',17)}</span>`:`<span class="incomplete-mark">—</span>`}</div>`).join('')}</div></section>`}
  const voiceOptions=()=>{try{return speechSynthesis.getVoices().filter(v=>v.lang?.toLowerCase().startsWith(model.language)).map(v=>({value:v.voiceURI,title:v.name+' ('+v.lang+')'}))}catch(e){return []}};
  function renderSettings(){return `${textIntro('Налаштування','Зроби навчання зручним для себе.')}<section class="panel settings-panel"><div class="settings-line"><div><strong>Тема</strong></div><div class="theme-switch" role="group" aria-label="${tr('Тема')}"><button type="button" class="chip ${window.LINVO_THEME.get()==='light'?'selected':''}" aria-pressed="${window.LINVO_THEME.get()==='light'}" data-action="theme" data-theme="light">☀ ${tr('Світла')}</button><button type="button" class="chip ${window.LINVO_THEME.get()==='dark'?'selected':''}" aria-pressed="${window.LINVO_THEME.get()==='dark'}" data-action="theme" data-theme="dark">☾ ${tr('Темна')}</button></div></div><div class="settings-line"><div><strong>Мова інтерфейсу</strong></div><label class="interface-select-wrap settings-interface"><select id="ui-language-settings" data-i18n-skip aria-label="${tr('Мова інтерфейсу')}">${uiOptions()}</select></label></div><div class="settings-line"><div><strong>Мова навчання</strong><span>Обери, що вивчати зараз</span></div><div class="settings-languages"><button type="button" class="chip ${model.language==='en'?'selected':''}" data-action="language" data-lang="en">🇬🇧 English</button><button type="button" class="chip ${model.language==='pl'?'selected':''}" data-action="language" data-lang="pl">🇵🇱 Polski</button></div></div><div class="settings-line"><div><strong>Щоденна ціль</strong><span>Скільки XP плануєш набирати щодня</span></div><div class="settings-languages">${[10,20,30,50].map(n=>`<button type="button" class="chip ${model.dailyGoal===n?'selected':''}" data-action="goal" data-goal="${n}">${n} XP</button>`).join('')}</div></div><div class="settings-line"><div><strong>${tr('Озвучення')}</strong><span>${tr('Голос залежить від браузера та пристрою.')}</span></div><div class="academy-actions"><label>${tr('Швидкість')}<select id="speech-rate">${[0.7,0.85,0.9,1,1.15].map(rate=>`<option value="${rate}" ${academy.speechPrefs().rate===rate?'selected':''}>${rate}×</option>`).join('')}</select></label><label>${tr('Голос')}<select id="speech-voice"><option value="">${tr('Автоматично')}</option>${voiceOptions().map(v=>`<option value="${escapeHTML(v.value)}" ${academy.speechPrefs().voice===v.value?'selected':''}>${escapeHTML(v.title)}</option>`).join('')}</select></label></div></div><div class="settings-line"><div><strong>${tr('Резервні копії')}</strong><span>${tr('Збережи прогрес у файл або віднови його на іншому пристрої.')}</span></div><div class="backup-buttons"><fieldset class="backup-modes"><legend>${tr('Спосіб відновлення')}</legend><label><input type="radio" name="backup-mode" value="merge" checked> ${tr('Об’єднати прогрес')}</label><label><input type="radio" name="backup-mode" value="replace"> ${tr('Замінити прогрес')}</label></fieldset><button type="button" class="btn outline" data-action="backup-export">${tr('Експортувати')}</button><label class="btn outline backup-label" for="backup-file">${tr('Імпортувати')}<input id="backup-file" class="sr-only" type="file" accept=".json,application/json"></label></div></div><div class="settings-line"><div><strong>Дані навчання</strong><span>Увесь прогрес зберігається лише в цьому браузері</span></div><button type="button" class="btn danger" data-action="reset">Скинути прогрес</button></div></section>`}
  function renderPage(){switch(state.page){case'academy':return academy.render();case'home':return renderHome();case'learn':return renderLearn();case'lesson':return renderLesson();case'cards':return renderCards();case'practice':return renderPractice();case'quiz':return renderQuiz();case'words':return renderWords();case'progress':return renderProgress();case'settings':return renderSettings();default:return renderHome()}}
  function render(){const thisLang=lang();const nav=state.page==='quiz'?'practice':state.page==='lesson'?'learn':state.page;const title=state.page==='lesson'?lessonTitle(lessonById(state.lessonId))||'Урок':NAV.find(n=>n[0]===nav)?.[1]||'Налаштування';$app.innerHTML=`<div class="shell"><aside class="sidebar"><nav class="side-nav" aria-label="Основна навігація">${NAV.map(n=>navButton(n)).join('')}</nav><div class="sidebar-bottom"><button class="settings-link ${state.page==='settings'?'active':''}" type="button" data-action="navigate" data-page="settings" aria-label="${tr('Налаштування')}">${icon('settings',19)} <span>Налаштування</span></button></div></aside><div class="workspace"><header class="topbar"><div class="crumb">${escapeHTML(title)}</div><div class="top-right"><label class="interface-select-wrap"><span class="sr-only">${tr('Мова інтерфейсу')}</span><select id="ui-language" data-i18n-skip aria-label="${tr('Мова інтерфейсу')}">${uiOptions()}</select></label><button type="button" class="ui-settings-button ${state.page==='settings'?'active':''}" data-action="navigate" data-page="settings" aria-label="${tr('Налаштування')}" title="${tr('Налаштування')}">${icon('settings',19)}</button><span class="top-xp">${icon('bolt',17)} ${formatNumber(progress().xp)} XP</span><div class="lang-switch" role="group" aria-label="Мова навчання"><button type="button" class="${model.language==='en'?'active':''}" aria-pressed="${model.language==='en'}" data-action="language" data-lang="en">🇬🇧 EN</button><button type="button" class="${model.language==='pl'?'active':''}" aria-pressed="${model.language==='pl'}" data-action="language" data-lang="pl">🇵🇱 PL</button></div></div></header><main class="content" id="main-content">${renderPage()}</main></div><nav class="mobile-nav" aria-label="Мобільна навігація">${NAV.filter(n=>['home','learn','cards','practice','academy'].includes(n[0])).map(n=>navButton(n,true)).join('')}<button type="button" class="nav-link mobile-more ${state.page==='progress'||state.page==='settings'?'active':''}" data-action="navigate" data-page="progress">${icon('chart',20)}<span>Прогрес</span></button></nav></div>`;
    I18N.apply($app,uiLang);
    document.documentElement.lang=uiLang==='zh'?'zh-CN':uiLang;
    document.title="Linvo — "+tr(title);
  }
  function speak(text,which='target'){
    if(!('speechSynthesis' in window)){window.alert(tr('Цей браузер не підтримує синтез мовлення.'));return;}
    try{
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(text);
      u.lang=which==='ui'?speechCode():lang().speech;
      u.rate=academy.speechPrefs().rate;u.pitch=1;
      const voices=speechSynthesis.getVoices();
      const preferred=voices.find(v=>v.voiceURI===academy.speechPrefs().voice&&v.lang?.slice(0,2).toLowerCase()===u.lang.slice(0,2).toLowerCase());
       const voice=preferred||voices.find(v=>v.lang?.toLowerCase()===u.lang.toLowerCase())||voices.find(v=>v.lang?.slice(0,2).toLowerCase()===u.lang.slice(0,2).toLowerCase());
      if(voice)u.voice=voice;
      speechSynthesis.speak(u);
    }catch(e){window.alert(tr('Не вдалося відтворити вимову.'))}
  }
  document.addEventListener('click',event=>{const button=event.target.closest('[data-action]');if(!button)return;const action=button.dataset.action;switch(action){
    case'navigate':navigate(button.dataset.page);break;
    case'language':selectLanguage(button.dataset.lang);break;
    case'open-lesson':navigate('lesson',button.dataset.id);break;
    case'start-lesson-quiz':startExercise('lesson',state.lessonId,lessonById(state.lessonId)?.trainingMode||'choice');break;
    case'lesson-mode':startExercise('lesson',button.dataset.id,button.dataset.mode);break;
    case'practice-mode':if(['choice','typing','listening','reverse'].includes(button.dataset.mode)){state.practiceMode=button.dataset.mode;render()}break;
    case'start-practice':startExercise('practice',null,state.practiceMode);break;
    case'choose-answer':if(state.exercise&&!state.exercise.checked){state.exercise.selected=button.dataset.choice;render()}break;
    case'check-answer':checkAnswer();break;
    case'next-question':nextQuestion();break;
    case'quiz-exit':{if(state.exercise?.type==='lesson')navigate('lesson',state.exercise.lessonId);else navigate('practice');state.exercise=null;clearDraft();break}
    case'retry':{const e=state.exercise;if(e)startExercise(e.type,e.lessonId,e.mode);break}
    case'speak':speak(button.dataset.text,button.dataset.speech||'target');break;
    case'filter-level':if(['all','A1','A2','B1','B2','C1','C2'].includes(button.dataset.level)){state.level=button.dataset.level;state.lessonPage=0;render()}break;
    case'lesson-kind':if(['all','topic','review','favorite'].includes(button.dataset.kind)){state.lessonKind=button.dataset.kind;state.lessonPage=0;render()}break;
    case'lesson-prev':state.lessonPage=Math.max(0,state.lessonPage-1);render();break;
    case'lesson-next':state.lessonPage=Math.min(Math.max(0,Math.ceil(lessonMatches().length/36)-1),state.lessonPage+1);render();break;
    case'dict-prev':state.dictPage=Math.max(0,state.dictPage-1);render();break;
    case'dict-next':state.dictPage=Math.min(Math.max(0,Math.ceil(dictMatches().length/50)-1),state.dictPage+1);render();break;
    case'mistakes-practice':state.practiceFocus='mistakes';navigate('practice');break;
    case'practice-focus':if(['all','due','mistakes'].includes(button.dataset.focus)){state.practiceFocus=button.dataset.focus;render()}break;
    case'favorite':toggleFavorite(button.dataset.id);break;
    case'backup-export':exportBackup();break;
    case'flip':state.flipped=!state.flipped;render();break;
    case'flash-know':recordReview(true);break;
    case'flash-repeat':recordReview(false);break;
    case'flash-filter':state.flashMode=button.dataset.mode;state.flashQueue=[];state.flashIndex=0;state.flipped=false;render();break;
    case'theme':if(window.LINVO_THEME.set(button.dataset.theme))render();break;
    case'goal':model.dailyGoal=Number(button.dataset.goal);save();render();break;
    case'reset':if(window.confirm(tr('Скинути увесь прогрес для обох мов? Цю дію не можна скасувати.'))){model={language:model.language,dailyGoal:model.dailyGoal,langs:{en:freshLang(),pl:freshLang()}};save();state.flashQueue=[];state.flashIndex=0;academy.reset();clearDraft();wordCache.clear();navigate('home')}break;
    default:academy.click(action,button.dataset);break;
  }});
  document.addEventListener('input',event=>{if(event.target.id==='lesson-query'){const cursor=event.target.selectionStart;state.lessonQuery=event.target.value;state.lessonPage=0;render();const el=document.getElementById('lesson-query');if(el){el.focus();try{el.setSelectionRange(cursor,cursor)}catch(e){}}return;}if(event.target.id==='dict-query'){state.dictPage=0;state.dictQuery=event.target.value;const container=document.getElementById('dictionary-results');if(container){container.innerHTML=renderDictionaryTable();I18N.apply(container,uiLang);}}});
  document.addEventListener('change',event=>{if(academy.change(event))return;if(event.target.id==='speech-rate'){academy.setSpeech('rate',event.target.value);render();return;}if(event.target.id==='speech-voice'){academy.setSpeech('voice',event.target.value);render();return;}if(event.target.id==='backup-file'){const file=event.target.files?.[0];if(file)importBackup(file);return;}if(event.target.id==='ui-language'||event.target.id==='ui-language-settings'){setUILanguage(event.target.value);return;}if(event.target.id==='lesson-skill'){state.lessonSkill=event.target.value;state.lessonPage=0;render();return;}if(event.target.id==='dict-lesson'){state.dictLesson=event.target.value;state.dictPage=0;const container=document.getElementById('dictionary-results');if(container){container.innerHTML=renderDictionaryTable();I18N.apply(container,uiLang);}}});
  document.addEventListener('submit',event=>{if(academy.submit(event))return;if(event.target.id==='answer-form'){event.preventDefault();checkAnswer()}});
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.altKey||event.metaKey||event.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;
    if(state.page==='cards'){
      if(event.code==='Space'){event.preventDefault();state.flipped=!state.flipped;render();}
      else if(event.key==='ArrowRight'){event.preventDefault();recordReview(true);}
      else if(event.key==='ArrowLeft'){event.preventDefault();recordReview(false);}
    }else if(state.page==='quiz'&&state.exercise){
      const e=state.exercise;
      if(e.checked&&event.key==='Enter'){event.preventDefault();nextQuestion();}
      else if(!e.checked&&e.mode==='choice'&&/^[1-4]$/.test(event.key)){
        const q=e.questions[e.index],index=Number(event.key)-1;
        if(q.choices[index]){event.preventDefault();e.selected=q.choices[index];render();}
      }
    }
  });

  /* Version 1.2: optimize first-paint and reduce unnecessary wake-ups. */
  window.addEventListener('hashchange',syncRoute);
  if(!location.hash)history.replaceState(null,'','#home');
  syncRoute();
})();
