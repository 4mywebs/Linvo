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
function setup(){
 const eventHandlers={},saved=new Map();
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
 const location={hash:"#home"};
 const win={location,addEventListener(type,cb){eventHandlers["window:"+type]=cb},alert(){},confirm(){return true},speechSynthesis:{cancel(){},getVoices(){return[]},speak(){}}};
 win.LINVO_THEME={get(){return"light"},set(){return true}};
 const localStorage={getItem(key){return saved.get(key)??null},setItem(key,value){saved.set(key,String(value))}};
 const context={window:win,document:doc,localStorage,location,history:{replaceState(a,b,hash){location.hash=hash}},NodeFilter:{SHOW_TEXT:4,FILTER_REJECT:2,FILTER_ACCEPT:1},SpeechSynthesisUtterance:function(text){this.text=text},speechSynthesis:win.speechSynthesis,console,setTimeout(){},URL:{createObjectURL(){return"blob:test"},revokeObjectURL(){}}};
 for(const file of scripts){
  if(file==="assets/theme.js")continue;
  vm.runInNewContext(read(file),context,{filename:file,timeout:15000});
 }
 function click(dataset){assert.equal(typeof eventHandlers.click,"function");eventHandlers.click({target:{closest(){return{dataset}}}})}
 function go(hash){location.hash=hash;eventHandlers["window:hashchange"]()}
 return{app,win,localStorage,doc,click,go,events:eventHandlers,typedInput};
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
