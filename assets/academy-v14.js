/* Linvo Academy 1.4. Free client-side exercises; no account or microphone uploads by this app. */
(function(){
"use strict";
const C=window.LINVO_ACADEMY_DATA,KEY="linvo:academy:v14",LEVELS=["A1","A2","B1","B2","C1","C2"];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=v=>String(v??"").normalize("NFC").toLocaleLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g," ").trim().replace(/[.!?]+$/,"");
const blank=()=>({completed:{grammar:[],reading:[],dialogue:[]},custom:[],exams:[],placement:null,studyDays:{},plan:{minutes:15,days:5},speech:{rate:0.9,voice:""}});
function sanitize(data){const out={};for(const l of ["en","pl"]){const x=data?.[l]||{},d=blank();
 for(const type of ["grammar","reading","dialogue"])d.completed[type]=Array.isArray(x.completed?.[type])?x.completed[type].filter(v=>typeof v==="string").slice(-300):[];
 d.custom=Array.isArray(x.custom)?x.custom.filter(v=>v&&typeof v.id==="string"&&v.id.length<=120&&typeof v.word==="string"&&typeof v.meaning==="string"&&v.word.trim()&&v.meaning.trim()&&v.word.length<=120&&v.meaning.length<=150).slice(0,300):[];
 d.exams=Array.isArray(x.exams)?x.exams.filter(v=>v&&Number.isFinite(v.score)).slice(-60):[];
 d.placement=LEVELS.includes(x.placement)?x.placement:null;
 d.studyDays=Object.fromEntries(Object.entries(x.studyDays&&typeof x.studyDays==="object"&&!Array.isArray(x.studyDays)?x.studyDays:{}).filter(([day,n])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isInteger(n)&&n>0&&n<100000).slice(-730));
 d.plan={minutes:[5,10,15,20,30].includes(x.plan?.minutes)?x.plan.minutes:15,days:[3,4,5,6,7].includes(x.plan?.days)?x.plan.days:5};
 d.speech={rate:[0.7,0.85,0.9,1,1.15].includes(x.speech?.rate)?x.speech.rate:0.9,voice:typeof x.speech?.voice==="string"?x.speech.voice.slice(0,120):""};
 out[l]=d;}return out;}
function read(){try{return sanitize(JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){return sanitize({})}}
window.LINVO_ACADEMY={create({tr,ui,language,rerender,speak,addXP,wordPool}){
 let saved=read(),tab="overview",active=null,quiz=null,step=0,dialogueFeedback="",sentence=null,feedback="",message="",recognized="";
 const T=k=>tr(k),L=()=>language(),d=()=>saved[L()],collection=type=>(type==="dialogue"?C.dialogues:C[type])[L()],day=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved));return true}catch(e){return false}};
 const log=()=>{d().studyDays[day()]=(d().studyDays[day()]||0)+1;save()};
 const title=x=>x?.title?.[ui()]||x?.title?.en||"";
 const btn=(t,action,attrs="",cls="btn outline")=>'<button type="button" class="'+cls+'" data-action="academy-'+action+'" '+attrs+'>'+esc(T(t))+'</button>';
 const panel=(head,body)=>'<section class="panel academy-panel"><h2>'+esc(head)+'</h2>'+body+'</section>';
 const info=(x,y)=>'<div class="academy-row"><strong>'+esc(x)+'</strong><span>'+esc(y)+'</span></div>';
 const basicCount=()=>collection("grammar").length+collection("reading").length+collection("dialogues").length;
 const doneCount=()=>["grammar","reading","dialogue"].reduce((s,x)=>s+d().completed[x].length,0);
 const stats=()=>({primary:basicCount(),completed:doneCount(),exams:d().exams.length,custom:d().custom.length});
 const finished=(type,id)=>d().completed[type].includes(id);
 function award(type,id){if(!finished(type,id)){d().completed[type].push(id);addXP(15,"academy:"+type+":"+id)}log()}
 function list(type){const arr=collection(type);return '<p>'+d().completed[type].length+' / '+arr.length+' '+esc(T("завершено"))+'</p><div class="academy-grid">'+arr.map(x=>'<button type="button" class="academy-topic" data-action="academy-open" data-type="'+type+'" data-id="'+esc(x.id)+'"><small>'+esc(x.level)+(finished(type,x.id)?" ✓":"")+'</small><strong>'+esc(title(x))+'</strong></button>').join("")+'</div>';}
 const modes={overview:"Огляд",grammar:"Граматика",reading:"Читання",dialogue:"Діалоги",listening:"Аудіювання",speaking:"Мовлення",builder:"Складання речень",exam:"Мінііспити",custom:"Мої слова",plan:"Навчальний план"};
 function overview(){return panel(T("Основний навчальний прогрес"),'<div class="academy-big">'+doneCount()+' / '+basicCount()+'</div><p>'+esc(T("Повторення не впливають на прогрес основного курсу."))+'</p><div class="academy-meter"><span style="width:'+Math.round(doneCount()/Math.max(1,basicCount())*100)+'%"></span></div>')+
 '<div class="academy-grid">'+Object.entries(modes).filter(x=>x[0]!=="overview").map(([key,label])=>'<button type="button" class="academy-topic" data-action="academy-tab" data-tab="'+key+'"><strong>'+esc(T(label))+'</strong><span>→</span></button>').join("")+'</div>';}
 function start(type,id){const item=collection(type).find(x=>x.id===id);if(!item)return;
 active={type,id};step=0;dialogueFeedback="";quiz=(type==="grammar"||type==="reading")?{type,lesson:item,questions:item.questions,index:0,correct:0,checked:false,selected:null}:null;rerender();}
 function exam(placement){const all=collection("grammar").flatMap(l=>l.questions.map(q=>({...q,level:l.level})));
 const q=LEVELS.flatMap(level=>all.filter(x=>x.level===level).slice(0,2)).slice(0,12);
 if(!placement)q.push(...collection("reading").flatMap(l=>l.questions.slice(0,1)));
 active={type:placement?"placement":"exam"};quiz={type:active.type,questions:q,index:0,correct:0,checked:false,selected:null};rerender();}
 function finish(){
 const q=quiz,score=Math.round(q.correct/Math.max(1,q.questions.length)*100);
 if(q.type==="placement"){d().placement=score>=85?"B2":score>=65?"B1":score>=45?"A2":"A1";message=T("Орієнтовний рівень")+": "+d().placement+". "+T("Це не сертифікаційний тест.");tab="plan";}
 else{d().exams.push({date:day(),score});d().exams=d().exams.slice(-60);message=T("Результат")+": "+score+"%";tab="exam";}
 addXP(Math.floor(score/5),"academy:"+q.type);log();active=null;quiz=null;rerender();
 }
 function question(){
 const q=quiz.questions[quiz.index],lesson=quiz.lesson,first=quiz.index===0&&!quiz.checked;
 let explanation="";
 if(first&&lesson)explanation='<div class="academy-explanation">'+(lesson.note?'<p>'+esc(lesson.note[ui()]||lesson.note.en)+'</p><p>'+esc(lesson.example)+'</p>':'<p class="academy-readable">'+lesson.text.split(/(\s+)/).map(token=>!token.trim()?token:'<button type="button" class="academy-inlineword" data-action="academy-lookup" data-word="'+esc(token)+'" aria-label="'+esc(T('Переклад слова'))+'">'+esc(token)+'</button>').join('')+'</p><p>'+esc(lesson.translation[ui()]||lesson.translation.en)+'</p>')+'</div>';
 if(quiz.checked)explanation='<div class="academy-feedback">'+esc(quiz.selected===q.right?T("Правильно!"):T("Правильна відповідь:")+" "+q.options[q.right])+'</div>';
 return explanation+'<p class="small-label">'+(quiz.index+1)+' / '+quiz.questions.length+'</p><h3>'+esc(q.prompt)+'</h3><div class="academy-answers">'+q.options.map((v,i)=>'<button type="button" class="academy-option '+(quiz.selected===i?"selected":"")+'" data-action="academy-answer" data-index="'+i+'" '+(quiz.checked?"disabled":"")+'>'+esc(v)+'</button>').join("")+'</div>'+(quiz.checked?btn(quiz.index===quiz.questions.length-1?"Завершити":"Далі","next","","btn primary"):"");
 }
 function dialogue(){
 const l=collection("dialogues").find(x=>x.id===active?.id);if(!l)return"";
 const a=l.steps[step];return '<div class="academy-bubble">'+esc(a.npc)+'</div><div class="academy-answers">'+a.options.map((x,i)=>btn(x,"dialogue",'data-index="'+i+'"',"academy-option")).join("")+'</div>'+(dialogueFeedback?'<p class="academy-feedback">'+esc(dialogueFeedback)+'</p>':"")+btn("Прослухати","hear",'data-text="'+esc(a.npc)+'"');
 }
 const candidate=()=>wordPool().filter(x=>x.term?.trim().split(/\s+/).length>=3&&x.term.length<=120);
 function newSentence(){const pool=candidate();if(!pool.length){sentence=null;rerender();return}
 const item=pool[Math.floor(Math.random()*pool.length)],parts=item.term.split(/\s+/).map((v,i)=>({v,i}));
 for(let i=parts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[parts[i],parts[j]]=[parts[j],parts[i]]}
 sentence={target:item.term,translation:item.translation,parts,chosen:[],checked:false,correct:false,rewarded:{}};feedback="";recognized="";rerender();}
 function builder(){if(!sentence)return btn("Нова вправа","sentence-new","","btn primary");
 return '<p>'+esc(sentence.translation)+'</p><p>'+esc(T("Склади речення з поданих слів."))+'</p><div class="academy-tokens">'+sentence.chosen.map((x,i)=>btn(x.v,"remove",'data-index="'+i+'"',"academy-token")).join("")+'</div><div class="academy-tokens">'+sentence.parts.map((x,i)=>btn(x.v,"add",'data-index="'+i+'"',"academy-token")).join("")+'</div>'+(sentence.checked?'<p class="academy-feedback">'+esc(sentence.correct?T("Правильно!"):T("Спробуй ще раз."))+'</p>':"")+'<div class="academy-actions">'+btn("Перевірити","sentence-check","","btn primary")+btn("Нова вправа","sentence-new")+'</div>';
 }
 function listen(speakMode=false){if(!sentence)return btn("Нова вправа","sentence-new","","btn primary");
 const unsupported=speakMode&&!(window.SpeechRecognition||window.webkitSpeechRecognition);
 return (speakMode?'<h3>'+esc(sentence.target)+'</h3><p>'+esc(T("Розпізнавання перевіряє слова, не акцент.")+" "+T("Звук може оброблятися службами браузера."))+'</p>':'<p>'+esc(T("Прослухай і запиши почуте, не бачачи тексту."))+'</p>')+
 btn("▶ "+T("Прослухати"),"hear",'data-text="'+esc(sentence.target)+'"')+
 (speakMode&&!unsupported?btn("🎙 "+T("Промовити"),"mic","","btn primary"):"")+
 (unsupported?'<p>'+esc(T("Розпізнавання недоступне. Введи текст вручну."))+'</p>':"")+
 '<form id="academy-'+(speakMode?"speech":"listen")+'-form" class="academy-form"><input name="answer" required maxlength="150" aria-label="'+esc(T("Твоя відповідь"))+'" value="'+esc(recognized)+'" placeholder="'+esc(T("Напиши відповідь"))+'"><button class="btn primary" type="submit">'+esc(T("Перевірити"))+'</button></form>'+
 (feedback?'<p role="status" class="academy-feedback">'+esc(feedback)+'</p>':"")+btn("Наступна фраза","sentence-new");
 }
 function customView(){return panel(T("Мої слова"),'<p>'+esc(T("Додавай власні фрази і переклади."))+'</p><form class="academy-form" id="academy-custom-form"><input required name="word" maxlength="120" placeholder="'+esc(T("Слово або фраза"))+'"><input required name="meaning" maxlength="150" placeholder="'+esc(T("Переклад"))+'"><button class="btn primary" type="submit">'+esc(T("Додати"))+'</button></form>'+d().custom.map(x=>info(x.word,x.meaning)+btn("×","delete",'data-id="'+esc(x.id)+'"',"academy-remove")).join(""));}
 function planView(){const p=d().plan,g=collection("grammar").find(x=>!finished("grammar",x.id)),r=collection("reading").find(x=>!finished("reading",x.id));
 return panel(T("Персональний план"),'<div class="academy-actions"><label>'+esc(T("Хвилин на день"))+'<select id="academy-minutes">'+[5,10,15,20,30].map(n=>'<option value="'+n+'" '+(p.minutes===n?"selected":"")+'>'+n+'</option>').join("")+'</select></label><label>'+esc(T("Днів на тиждень"))+'<select id="academy-days">'+[3,4,5,6,7].map(n=>'<option value="'+n+'" '+(p.days===n?"selected":"")+'>'+n+'</option>').join("")+'</select></label></div>'+
 info(T("Орієнтовний рівень"),d().placement||"A1")+info(T("Днів із заняттями"),Object.keys(d().studyDays).length)+'<p>'+esc(T("Наступна граматика"))+': '+esc(g?title(g):T("Повторення"))+'</p><p>'+esc(T("Наступне читання"))+': '+esc(r?title(r):T("Повторення"))+'</p><div class="academy-actions">'+btn("Визначити рівень","placement","","btn primary")+btn("Позначити навчання сьогодні","mark")+'</div>');}
 function view(){
 if(active&&quiz)return panel(active.type==="exam"?T("Мінііспити"):active.type==="placement"?T("Визначення рівня"):title(quiz.lesson),question());
 if(active?.type==="dialogue")return panel(title(collection("dialogues").find(x=>x.id===active.id)),dialogue());
 switch(tab){
 case "grammar":return list("grammar");case "reading":return list("reading");case "dialogue":return list("dialogue");
 case "builder":return panel(T("Складання речень"),builder());case "listening":return panel(T("Аудіювання"),listen());
 case "speaking":return panel(T("Мовлення"),listen(true));case "custom":return customView();case "plan":return planView();
 case "exam":return panel(T("Мінііспити"),'<div class="academy-actions">'+btn("Почати мінііспит","exam","","btn primary")+btn("Визначити рівень","placement")+'</div>'+d().exams.slice(-10).reverse().map(x=>info(x.date,x.score+"%")).join(""));
 default:return overview();
 }}
 function render(){const nav='<nav class="academy-tabs">'+Object.entries(modes).map(([key,label])=>btn(label,"tab",'data-tab="'+key+'" aria-pressed="'+(tab===key)+'"',"chip "+(tab===key?"selected":""))).join("")+'</nav>';
 return '<div class="academy"><div class="page-intro"><h1>'+esc(T("Академія"))+'</h1></div>'+nav+(active?btn("Назад","back"):"")+(message?'<p class="academy-feedback" role="status">'+esc(message)+'</p>':"")+view()+'</div>';}
 function click(action,ds){if(!action.startsWith("academy-"))return false;message="";const a=action.slice(8);
 switch(a){
 case "tab":if(modes[ds.tab]){tab=ds.tab;active=null;quiz=null;sentence=null;feedback="";rerender()}break;
 case "open":if(["grammar","reading","dialogue"].includes(ds.type))start(ds.type,ds.id);break;
 case "back":active=null;quiz=null;rerender();break;
 case "answer":if(quiz&&!quiz.checked){const i=Number(ds.index);if(i>=0&&i<4){quiz.selected=i;quiz.checked=true;if(i===quiz.questions[quiz.index].right)quiz.correct++;rerender()}}break;
 case "next":if(quiz?.checked){if(quiz.index<quiz.questions.length-1){quiz.index++;quiz.checked=false;quiz.selected=null;rerender()}else if(["exam","placement"].includes(quiz.type))finishExamResult();else{if(quiz.correct>=Math.ceil(quiz.questions.length*.7))award(quiz.type,active.id);message=T("Результат")+": "+quiz.correct+"/"+quiz.questions.length;active=null;quiz=null;rerender()}}break;
 case "dialogue":{const l=collection("dialogues").find(x=>x.id===active?.id);if(l?.steps[step]){if(Number(ds.index)===l.steps[step].right){step++;dialogueFeedback="";if(step===l.steps.length){award("dialogue",l.id);active=null;message=T("Діалог завершено.")}rerender()}else{dialogueFeedback=T("Спробуй ще раз.");rerender()}}break}
 case "exam":exam(false);break;case "placement":exam(true);break;
 case "sentence-new":newSentence();break;
 case "add":if(sentence&&!sentence.correct){const i=Number(ds.index);if(sentence.parts[i]){sentence.chosen.push(sentence.parts.splice(i,1)[0]);sentence.checked=false;rerender()}}break;
 case "remove":if(sentence&&!sentence.correct){const i=Number(ds.index);if(sentence.chosen[i]){sentence.parts.push(sentence.chosen.splice(i,1)[0]);sentence.checked=false;rerender()}}break;
 case "sentence-check":if(sentence){sentence.correct=norm(sentence.chosen.map(x=>x.v).join(" "))===norm(sentence.target);sentence.checked=true;if(sentence.correct&&!sentence.rewarded.builder){sentence.rewarded.builder=true;addXP(2,"academy:builder");log()}rerender()}break;
 case "lookup":{const key=norm(ds.word).replace(/[.,!?;:()]/g,'');const match=wordPool().find(w=>norm(w.term)===key);message=match?ds.word+': '+match.translation:T('Слова немає у словнику Linvo.');rerender();break}
 case "hear":speak(ds.text,"target");break;
 case "delete":d().custom=d().custom.filter(x=>x.id!==ds.id);save();rerender();break;
 case "mark":log();message=T("Заняття записано.");rerender();break;
 case "mic":{const R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!R){feedback=T("Розпізнавання недоступне. Введи текст вручну.");rerender();break;}
  try{const r=new R();r.lang=L()==="en"?"en-US":"pl-PL";r.interimResults=false;r.onresult=e=>{recognized=e.results[0][0].transcript;feedback=T("Розпізнано")+": "+recognized;rerender()};r.onerror=()=>{feedback=T("Не вдалося розпізнати мовлення.");rerender()};r.start();feedback=T("Слухаю…");rerender()}catch(e){feedback=T("Мікрофон недоступний.");rerender()}break}
 }
 return true;
 }
 function finishExamResult(){const q=quiz,score=Math.round(q.correct/q.questions.length*100);if(q.type==="placement"){d().placement=score>=85?"B2":score>=65?"B1":score>=45?"A2":"A1";tab="plan";message=T("Орієнтовний рівень")+": "+d().placement+". "+T("Це не сертифікаційний тест.");}
 else{d().exams.push({date:day(),score});d().exams=d().exams.slice(-60);tab="exam";message=T("Результат")+": "+score+"%";}
 addXP(Math.floor(score/5),"academy:"+q.type);log();quiz=null;active=null;rerender();}
 function submit(e){if(e.target.id==="academy-custom-form"){
  e.preventDefault();const f=new FormData(e.target),word=String(f.get("word")||"").trim(),meaning=String(f.get("meaning")||"").trim();
  if(word&&meaning&&word.length<=120&&meaning.length<=150&&d().custom.length<300&&!d().custom.some(x=>norm(x.word)===norm(word))){d().custom.push({id:String(Date.now())+Math.random().toString(36).slice(2,8),word,meaning});save();message=T("Слово додано.");rerender()}return true;}
 if(["academy-listen-form","academy-speech-form"].includes(e.target.id)){e.preventDefault();const typed=String(new FormData(e.target).get("answer")||"");
 if(sentence){const right=norm(typed)===norm(sentence.target);feedback=right?T("Правильно!"):T("Правильна відповідь:")+" "+sentence.target;if(right&&!sentence.rewarded[tab]){sentence.rewarded[tab]=true;log();addXP(3,"academy:"+tab)}rerender()}return true;}
 return false;}
 function change(e){if(["academy-minutes","academy-days"].includes(e.target.id)){const field=e.target.id.slice(8),v=Number(e.target.value);if((field==="minutes"?[5,10,15,20,30]:[3,4,5,6,7]).includes(v)){d().plan[field]=v;save();rerender()}return true}return false;}
 const getWords=()=>d().custom.map(x=>({id:"academy-custom:"+x.id,term:x.word,translation:x.meaning,lesson:T("Мої слова"),lessonId:"academy-custom"}));
 const exportData=()=>JSON.parse(JSON.stringify(saved));
 function importData(v,merge){if(!v||typeof v!=="object"||!["en","pl"].every(l=>v[l]&&typeof v[l]==="object"))return false;
 const prev=saved;try{const next=sanitize(v);if(merge)for(const l of ["en","pl"]){for(const k of ["grammar","reading","dialogue"])next[l].completed[k]=[...new Set([...prev[l].completed[k],...next[l].completed[k]])];next[l].custom=[...new Map([...prev[l].custom,...next[l].custom].map(x=>[norm(x.word),x])).values()].slice(0,300);next[l].exams=[...prev[l].exams,...next[l].exams].slice(-60);next[l].studyDays={...prev[l].studyDays,...next[l].studyDays};}
 saved=next;if(!save()){saved=prev;return false}rerender();return true;}catch(e){saved=prev;return false}}
 return{render,click,submit,change,stats,getWords,exportData,importData,cancelActivity:()=>{active=null;quiz=null;sentence=null;feedback="";recognized="";tab="overview"},speechPrefs:()=>d().speech,setSpeech:(field,value)=>{if(field==="rate"&&[0.7,0.85,0.9,1,1.15].includes(Number(value)))d().speech.rate=Number(value);if(field==="voice")d().speech.voice=String(value).slice(0,120);save()},reset:()=>{saved={en:blank(),pl:blank()};save();tab="overview";active=null;quiz=null;sentence=null}};
 }};
})();