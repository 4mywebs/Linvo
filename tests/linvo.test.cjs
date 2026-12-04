/* Linvo regression tests. No dependencies, APIs, browser binaries or paid services. */
"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(ROOT,file),"utf8");
const html=read("index.html");
const scripts=[...html.matchAll(/<script src="([^"]+)"(?:\s+defer)?><\/script>/g)].map(m=>m[1].split("?")[0]);
function setup(options={}){
 const eventHandlers={},saved=new Map(options.saved||[]),session=new Map(options.session||[]);
 const app={markup:"",set innerHTML(v){this.markup=v},get innerHTML(){return this.markup},querySelectorAll(){return[]}};
 const mockInput={value:"",selectionStart:0,focus(){},setSelectionRange(){}};
 const typedInput={value:""};
 const doc={
  documentElement:{lang:"en",setAttribute(){},dataset:{}},title:"",
  getElementById(id){return id==="app"?app:id==="lesson-query"?mockInput:id==="typed-answer"?typedInput:null},
  querySelector(){return{setAttribute(){}}},
  createTreeWalker(){return{nextNode(){return false}}},
  addEventListener(type,cb){eventHandlers[type]=cb},
  body:{appendChild(){}},
  createElement(){return{click(){},remove(){}}}
 };
 const location={hash:options.hash||"#home"};
 const win={location,addEventListener(type,cb){eventHandlers["window:"+type]=cb},alert(){},confirm(){return true},speechSynthesis:{cancel(){},getVoices(){return[]},speak(){}}};
 win.LINVO_THEME={get(){return"light"},set(){return true}};
 const localStorage={getItem(key){return saved.get(key)??null},setItem(key,value){saved.set(key,String(value))}};
 const sessionStorage={getItem:key=>session.get(key)||null,setItem:(key,value)=>session.set(key,String(value)),removeItem:key=>session.delete(key)};
 const FakeFormData=class{constructor(form){this.form=form}get(key){return this.form.fields?.[key]??null}};
 const context={window:win,document:doc,localStorage,sessionStorage,FormData:FakeFormData,location,history:{replaceState(a,b,hash){location.hash=hash}},NodeFilter:{SHOW_TEXT:4,FILTER_REJECT:2,FILTER_ACCEPT:1},SpeechSynthesisUtterance:function(text){this.text=text},speechSynthesis:win.speechSynthesis,console,setTimeout(){},URL:{createObjectURL(){return"blob:test"},revokeObjectURL(){}}};
 for(const file of scripts){
  if(file==="assets/theme.js")continue;
  vm.runInNewContext(read(file),context,{filename:file,timeout:15000});
 }
 function click(dataset){assert.equal(typeof eventHandlers.click,"function");eventHandlers.click({target:{closest(){return{dataset}}}})}
 function go(hash){location.hash=hash;eventHandlers["window:hashchange"]()}
 return{app,win,localStorage,doc,click,go,events:eventHandlers,typedInput,saved,session};
}
function idCount(markup,regex){return[...markup.matchAll(regex)].length}
test("assets are present, unique and executable in loading order",()=>{
 const set=new Set(scripts);
 assert.equal(set.size,scripts.length,"Duplicate script");
 for(const src of scripts)assert.ok(fs.existsSync(path.join(ROOT,src)),"Missing "+src);
 assert.ok(set.has("assets/course-practice-v12.js"));
 assert.ok(set.has("assets/course-skills-v13.js"));
 assert.ok(set.has("assets/i18n-v13.js"));
 assert.ok(set.has("assets/v12-not-a-script.js")===false);
});
test("1,200 extra six-entry sessions per course, fully translated and unique",()=>{
 const{win}=setup(),locales=["en","pl","uk","ru","de","ja","zh"];
 assert.equal(win.LINVO_V12_COUNT,1200);
 for(const language of ["en","pl"]){
  const lessons=win.LINVO_DATA[language].lessons;
  assert.equal(lessons.length,3340,language+" lesson total");
  assert.equal(new Set(lessons.map(l=>l.id)).size,3340);
  const newer=lessons.filter(l=>l.id.startsWith("v12-"));
  assert.equal(newer.length,1200);
  const signatures=new Set();
  for(const level of ["A1","A2","B1","B2","C1","C2"]){
   const units=newer.filter(l=>l.level===level);
   assert.equal(units.length,200,level+" count");
   for(const lesson of units){
    assert.equal(lesson.words.length,6,lesson.id);
    assert.equal(lesson.isReview,true,lesson.id);
    assert.ok(locales.every(code=>lesson.titles[code]&&lesson.guide[code]),"Lesson translations "+lesson.id);
    assert.ok(locales.every(code=>lesson.words.every(w=>w[2][code])),"Word translation "+lesson.id);
    const signature=lesson.words.map(w=>w[0]).sort().join("\u241f");
    assert.ok(!signatures.has(signature),"Repeated practice selection "+lesson.id);
    signatures.add(signature);
   }
  }
 }
});
test("course catalogue is paginated and filterable without rendering 3,340 cards",()=>{
 const{app,click,go}=setup();
 go("#learn");
 assert.equal(idCount(app.markup,/class="lesson-card /g),36);
 assert.match(app.markup,/catalog-pager/);
 click({action:"filter-level",level:"A1"});
 assert.equal(idCount(app.markup,/class="lesson-card /g),36);
 click({action:"lesson-kind",kind:"review"});
 assert.equal(idCount(app.markup,/class="lesson-card /g),36);
 click({action:"lesson-kind",kind:"topic"});
 assert.equal(idCount(app.markup,/class="lesson-card /g),36);
 click({action:"lesson-kind",kind:"favorite"});
 assert.equal(idCount(app.markup,/class="lesson-card /g),0);
});
test("new lessons load, favorites persist and seven-language glosses display",()=>{
 const{app,click,go,events,localStorage}=setup();
 go("#lesson/v12-b2-practice-001");
 assert.equal(idCount(app.markup,/class="word-item"/g),6);
 click({action:"favorite",id:"v12-b2-practice-001"});
 assert.ok(JSON.parse(localStorage.getItem("linvo:favorites:v1")).en.includes("v12-b2-practice-001"));
 events.change({target:{id:"ui-language",value:"ja"}});
 assert.match(app.markup,/総合練習/);
 click({action:"language",lang:"pl"});
 go("#lesson/v12-b2-practice-001");
 assert.equal(idCount(app.markup,/class="word-item"/g),6);
});
test("dictionary renders 50 entries per page and flashcards cap at 30",()=>{
 const{app,click,go}=setup();
 go("#words");
 assert.ok(idCount(app.markup,/class="dictionary-row"/g)<=50);
 click({action:"dict-next"});
 assert.match(app.markup,/2 \/ /);
 assert.ok(idCount(app.markup,/class="dictionary-row"/g)<=50);
 go("#cards");
 assert.ok(/1 \/ 30/.test(app.markup), "Flashcard round should have 30 items");
});
test("settings include backup import and export, quizzes have four answers",()=>{
 const{app,go,click}=setup();
 go("#settings");
 assert.match(app.markup,/backup-export/);
 assert.match(app.markup,/backup-file/);
 go("#lesson/v12-a1-practice-001");
 click({action:"start-lesson-quiz"});
 assert.equal(idCount(app.markup,/class="answer-option /g),4);
});

test("1,670 additional focused training lessons per course, in all seven UI languages",()=>{
 const{win}=setup(),locales=["en","pl","uk","ru","de","ja","zh"];
 assert.equal(win.LINVO_V13_COUNT,1670);
 const expected={A1:297,A2:289,B1:289,B2:265,C1:265,C2:265};
 for(const language of ["en","pl"]){
   const lessons=win.LINVO_DATA[language].lessons;
   const added=lessons.filter(l=>l.id.startsWith("v13-"));
   assert.equal(added.length,1670);
   for(const [level,count] of Object.entries(expected)){
     const arr=added.filter(l=>l.level===level);
     assert.equal(arr.length,count);
     assert.equal(lessons.filter(l=>(l.level||'A1')===level).length,count*2);
   }
   const modes=new Set(added.map(l=>l.trainingMode));
   for(const mode of ["choice","typing","reverse","listening"])assert.ok(modes.has(mode));
   for(const lesson of added){
     assert.equal(lesson.words.length,6,lesson.id);
     assert.equal(lesson.isReview,true);
     assert.ok(locales.every(loc=>lesson.titles?.[loc]&&lesson.guide?.[loc]),"Missing titles "+lesson.id);
     assert.ok(locales.every(loc=>lesson.words.every(w=>w[2]?.[loc])),"Missing translations "+lesson.id);
   }
 }
});
test("listening mode hides the target text and marks mistakes for retry",()=>{
 const{app,click,go,localStorage,typedInput}=setup();
 go("#lesson/v13-a1-listening-001");
 assert.equal(idCount(app.markup,/class="word-item"/g),6);
 click({action:"start-lesson-quiz"});
 assert.match(app.markup,/Listen, then type what you hear/);
 assert.match(app.markup,/data-speech="target"/);
 assert.equal(idCount(app.markup,/class="answer-option /g),0);
 typedInput.value="an incorrect answer";
 click({action:"check-answer"});
 const save=JSON.parse(localStorage.getItem("linvo:progress:v1"));
 assert.equal(Object.keys(save.langs.en.mistakes).length,1);
 go("#progress");
 assert.match(app.markup,/mistake-summary/);
 click({action:"mistakes-practice"});
 assert.match(app.markup,/data-focus="mistakes"/);
 click({action:"practice-focus",focus:"mistakes"});
 assert.match(app.markup,/\(1\)/);
 click({action:"start-practice"});
 assert.match(app.markup,/class="quiz-prompt"/);
});
test("reverse and writing modes accept text instead of multiple choice",()=>{
 const{app,go,click}=setup();
 go("#lesson/v13-b1-reverse-002");
 click({action:"start-lesson-quiz"});
 assert.equal(idCount(app.markup,/class="answer-option /g),0);
 assert.match(app.markup,/id="answer-form"/);
 go("#lesson/v13-b1-typing-003");
 click({action:"start-lesson-quiz"});
 assert.match(app.markup,/id="typed-answer"/);
 go("#practice");
 click({action:"practice-mode",mode:"listening"});
 assert.match(app.markup,/data-mode="listening"/);
 click({action:"practice-mode",mode:"reverse"});
 assert.match(app.markup,/data-mode="reverse"/);
});

test("Academy has separate English and Polish grammar, reading and dialogues with seven-language notes",()=>{
 const{win}=setup(),loc=["en","pl","uk","ru","de","ja","zh"];
 const data=win.LINVO_ACADEMY_DATA;
 for(const l of ["en","pl"]){
   assert.equal(data.grammar[l].length,10);
   assert.equal(data.reading[l].length,4);
   assert.equal(data.dialogues[l].length,3);
   for(const item of data.grammar[l]){
     assert.ok(loc.every(k=>item.title[k]&&item.note[k]),item.id);
     assert.ok(item.questions.length>=2,item.id);
   }
   for(const item of data.reading[l]){
     assert.ok(loc.every(k=>item.title[k]&&item.translation[k]),item.id);
     assert.ok(item.questions.length>=2,item.id);
   }
 }
});
test("Academy grammar and comprehension quizzes complete and persist separately from review lessons",()=>{
 const{app,click,go,localStorage}=setup();
 go("#academy");assert.match(app.markup,/Academy/);
 click({action:"academy-tab",tab:"grammar"});
 click({action:"academy-open",type:"grammar",id:"en-articles"});
 for(let i=0;i<3;i++){click({action:"academy-answer",index:"0"});click({action:"academy-next"});}
 const stored=JSON.parse(localStorage.getItem("linvo:academy:v14"));
 assert.ok(stored.en.completed.grammar.includes("en-articles"));
 click({action:"academy-tab",tab:"reading"});
 click({action:"academy-open",type:"reading",id:"morning"});
 for(let i=0;i<2;i++){click({action:"academy-answer",index:"0"});click({action:"academy-next"});}
 assert.ok(JSON.parse(localStorage.getItem("linvo:academy:v14")).en.completed.reading.includes("morning"));
 go("#progress");assert.match(app.markup,/academy-stats/);
});
test("Academy dialogues advance through answers in both study languages",()=>{
 const{app,click,go,localStorage}=setup();
 go("#academy");click({action:"academy-tab",tab:"dialogue"});
 click({action:"academy-open",type:"dialogue",id:"cafe"});
 assert.match(app.markup,/Hello! What would you like/);
 click({action:"academy-dialogue",index:"1"});assert.match(app.markup,/Try again/);
 for(let i=0;i<3;i++)click({action:"academy-dialogue",index:"0"});
 assert.ok(JSON.parse(localStorage.getItem("linvo:academy:v14")).en.completed.dialogue.includes("cafe"));
 click({action:"language",lang:"pl"});go("#academy");
 click({action:"academy-tab",tab:"dialogue"});click({action:"academy-open",type:"dialogue",id:"kawiarnia"});
 assert.match(app.markup,/Dzień dobry/);
 for(let i=0;i<3;i++)click({action:"academy-dialogue",index:"0"});
 assert.ok(JSON.parse(localStorage.getItem("linvo:academy:v14")).pl.completed.dialogue.includes("kawiarnia"));
});
test("Academy speech and listening have a manual fallback and sentence-building tokens",()=>{
 const{app,click,go}=setup();
 go("#academy");click({action:"academy-tab",tab:"builder"});
 click({action:"academy-sentence-new"});
 assert.match(app.markup,/data-action="academy-add"/);
 click({action:"academy-add",index:"0"});assert.match(app.markup,/data-action="academy-remove"/);
 click({action:"academy-tab",tab:"listening"});click({action:"academy-sentence-new"});
 assert.match(app.markup,/id="academy-listen-form"/);assert.match(app.markup,/data-action="academy-hear"/);
 click({action:"academy-tab",tab:"speaking"});click({action:"academy-sentence-new"});
 assert.match(app.markup,/manually|manuall|Type|text/i);
 assert.match(app.markup,/id="academy-speech-form"/);
});
test("Academy custom vocabulary safely appears in the dictionary and persists per language",()=>{
 const{app,click,go,events,localStorage}=setup();
 go("#academy");click({action:"academy-tab",tab:"custom"});
 const form={id:"academy-custom-form",fields:{word:"Unusual phrase",meaning:"Незвична фраза"}};
 events.submit({target:form,preventDefault(){}});
 const saved=JSON.parse(localStorage.getItem("linvo:academy:v14"));
 assert.equal(saved.en.custom.length,1);
 go("#words");assert.match(app.markup,/Unusual phrase/);
 click({action:"language",lang:"pl"});go("#academy");click({action:"academy-tab",tab:"custom"});
 assert.doesNotMatch(app.markup,/Unusual phrase/);
});
test("Academy placement check records an estimate, not a certification",()=>{
 const{app,click,go,localStorage}=setup();
 go("#academy");click({action:"academy-tab",tab:"exam"});click({action:"academy-placement"});
 for(let i=0;i<8;i++){click({action:"academy-answer",index:"0"});click({action:"academy-next"});}
 const data=JSON.parse(localStorage.getItem("linvo:academy:v14"));
 assert.equal(data.en.placement,"B2");
 assert.match(app.markup,/not a certified|not a certification|not a certified level|not a certificate/i);
});
test("Standard quizzes resume from per-tab session storage after refresh",()=>{
 const first=setup();first.go("#lesson/v12-a1-practice-001");first.click({action:"start-lesson-quiz"});
 assert.ok(first.session.has("linvo:quiz-draft:v14"));
 const second=setup({saved:first.saved,session:first.session,hash:"#quiz"});
 assert.match(second.app.markup,/quiz-page/);
 second.click({action:"quiz-exit"});
 assert.equal(second.session.has("linvo:quiz-draft:v14"),false);
});
test("Academy PWA assets and accessible voice settings are wired",()=>{
 const{app,go}=setup();go("#settings");
 assert.match(app.markup,/id="speech-rate"/);
 assert.match(app.markup,/id="speech-voice"/);
 assert.match(app.markup,/name="backup-mode"/);
 assert.match(html,/manifest.webmanifest/);
 assert.ok(fs.existsSync(path.join(ROOT,"sw.js")));
 const manifest=JSON.parse(read("manifest.webmanifest"));
 assert.equal(manifest.display,"standalone");
});

test("malformed restored quiz state is rejected before rendering",()=>{
 const broken={lang:"en",ui:"en",exercise:{type:"practice",mode:"choice",index:0,correct:0,questions:[{prompt:"a"}],results:[]}};
 const s=setup({session:[["linvo:quiz-draft:v14",JSON.stringify(broken)]],hash:"#quiz"});
 assert.doesNotMatch(s.app.markup,/class="quiz-page"/);
 assert.match(s.app.markup,/Linvo/);
});
test("reverse translation does not mistake homonyms for synonyms",()=>{
 const{win}=setup();
 const words=win.LINVO_DATA.en.lessons.filter(l=>!l.isReview).flatMap(l=>l.words.map(([term,translation])=>({term,translation})));
 const norm=s=>String(s).toLocaleLowerCase().replace(/[.,!?;:]+/g," ").trim();
 const seen=new Map();let pair;
 for(const w of words){const key=norm(w.translation),first=seen.get(key);if(first&&norm(first.term)!==norm(w.term)){pair=[first,w];break}seen.set(key,w)}
 assert.ok(pair,"Expected a pair of expressions with the same translation");
 const [first,second]=pair;
 const exercise={type:"practice",lessonId:null,mode:"reverse",questions:[{wordId:"greetings:0",term:first.term,translation:first.translation,prompt:first.translation,answer:first.term,direction:"foreign"}],index:0,correct:0,checked:false,selected:null,finished:false,results:[]};
 const s=setup({session:[["linvo:quiz-draft:v14",JSON.stringify({lang:"en",ui:"en",exercise})]],hash:"#quiz"});
 s.typedInput.value=second.term;s.click({action:"check-answer"});
 assert.match(s.app.markup,/quiz-feedback error/);
});
test("reverse translation accepts alternatives explicitly authored for one answer",()=>{
 const exercise={type:"practice",lessonId:null,mode:"reverse",questions:[{wordId:"greetings:0",term:"Hello",translation:"Привіт",prompt:"Привіт",answer:"Hello / Hi",direction:"foreign"}],index:0,correct:0,checked:false,selected:null,finished:false,results:[]};
 const s=setup({session:[["linvo:quiz-draft:v14",JSON.stringify({lang:"en",ui:"en",exercise})]],hash:"#quiz"});
 s.typedInput.value="Hi";s.click({action:"check-answer"});
 assert.match(s.app.markup,/quiz-feedback success/);
});
test("switching study language closes the previous language's Academy quiz",()=>{
 const s=setup();s.go("#academy");s.click({action:"academy-tab",tab:"grammar"});s.click({action:"academy-open",type:"grammar",id:"en-articles"});
 assert.match(s.app.markup,/data-action="academy-answer"/);
 s.click({action:"language",lang:"pl"});s.go("#academy");
 assert.doesNotMatch(s.app.markup,/en-articles/);assert.match(s.app.markup,/academy-tabs/);
});
test("Academy grants XP at most once per sentence for builder and listening",()=>{
 const s=setup();let xp=0;
 const a=s.win.LINVO_ACADEMY.create({tr:k=>k,ui:()=>"en",language:()=>"en",rerender(){},speak(){},addXP:n=>{xp+=n},wordPool:()=>[{term:"One two three",translation:"Один два три",id:"fixture"}]});
 a.click("academy-tab",{tab:"builder"});a.click("academy-sentence-new",{});
 for(const word of ["One","two","three"]){
   const options=[...a.render().matchAll(/data-action="academy-add" data-index="(\d+)"[^>]*>([^<]+)<\/button>/g)];
   const option=options.find(x=>x[2]===word);assert.ok(option,word);
   a.click("academy-add",{index:option[1]});
 }
 a.click("academy-sentence-check",{});a.click("academy-sentence-check",{});
 assert.equal(xp,2);
 a.click("academy-tab",{tab:"listening"});a.click("academy-sentence-new",{});
 const form={id:"academy-listen-form",fields:{answer:"One two three"}};
 a.submit({target:form,preventDefault(){}});a.submit({target:form,preventDefault(){}});
 assert.equal(xp,5);
});

test("invalid Academy archive is rejected without touching existing learning progress",async()=>{
 const s=setup();s.click({action:"goal",goal:"50"});
 const original=s.localStorage.getItem("linvo:progress:v1");assert.ok(original);
 s.go("#settings");
 const progress=JSON.parse(original);progress.dailyGoal=10;
 const archive={app:"Linvo",format:1,progress,academy:{en:{},pl:null}};
 s.events.change({target:{id:"backup-file",files:[{size:125,text:async()=>JSON.stringify(archive)}]}});
 await new Promise(setImmediate);
 assert.equal(s.localStorage.getItem("linvo:progress:v1"),original);
});
test("valid backup replaces both language settings without losing the app",async()=>{
 const s=setup();s.click({action:"goal",goal:"50"});s.go("#settings");
 const progress=JSON.parse(s.localStorage.getItem("linvo:progress:v1"));progress.dailyGoal=30;
 const archive={app:"Linvo",format:1,progress,uiLanguage:"pl"};
 s.events.change({target:{id:"backup-file",files:[{size:150,text:async()=>JSON.stringify(archive)}]}});
 await new Promise(setImmediate);
 assert.equal(JSON.parse(s.localStorage.getItem("linvo:progress:v1")).dailyGoal,30);
 assert.match(s.app.markup,/Linvo/);
});
