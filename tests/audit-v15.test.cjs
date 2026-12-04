/* Linvo structural and bilingual curriculum integrity tests. */
"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const html=read("index.html");
const scripts=[...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(m=>m[1].split("?")[0]);
const styles=[...html.matchAll(/<link\b[^>]*href="([^"]+\.css)(?:\?[^"]*)?"/g)].map(m=>m[1]);
test("all referenced JS/CSS files exist and script order is unique and correct",()=>{
 assert.equal(scripts.length,new Set(scripts).size);
 for(const p of [...scripts,...styles])assert.ok(fs.existsSync(path.join(root,p)),p);
 assert.ok(scripts.indexOf("assets/course-core.js")<scripts.indexOf("assets/course-a1.js"));
 assert.ok(scripts.indexOf("assets/i18n.js")<scripts.indexOf("assets/i18n-v14.js"));
 assert.equal(scripts.at(-1),"assets/app.js");
});
const context={window:{},console};vm.createContext(context);
for(const p of scripts){if(["assets/theme.js","assets/app.js"].includes(p))continue;vm.runInContext(read(p),context,{filename:p,timeout:15000})}
const locales=["en","pl","uk","ru","de","ja","zh"];
test("English and Polish curricula have valid unique identifiers and complete translations",()=>{
 const d=context.window.LINVO_DATA;
 for(const language of ["en","pl"]){
   const lessons=d[language].lessons;assert.equal(lessons.length,3340);
   assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
   for(const l of lessons){
     assert.ok(["A1","A2","B1","B2","C1","C2"].includes(l.level||"A1"),l.id);
     assert.ok(Array.isArray(l.words)&&l.words.length>=6,l.id);
     assert.ok(l.words.every(w=>Array.isArray(w)&&typeof w[0]==="string"&&w[0].trim()&&typeof w[1]==="string"&&w[1].trim()),l.id);
     if(l.titles){
       for(const locale of locales){assert.ok(l.titles[locale]?.trim(),l.id+" title "+locale);assert.ok(l.guide[locale]?.trim(),l.id+" guide "+locale)}
       for(const row of l.words)for(const locale of locales)assert.ok(row[2]?.[locale]?.trim(),l.id+" translation "+locale);
     }
   }
 }
 assert.equal(d.en.lessons.map(l=>l.id).join("|"),d.pl.lessons.map(l=>l.id).join("|"));
});
test("all Academy grammar, reading and dialogue questions use valid answer indexes",()=>{
 const d=context.window.LINVO_ACADEMY_DATA;
 for(const lang of ["en","pl"]){
   for(const kind of ["grammar","reading"])for(const l of d[kind][lang]){
     for(const key of ["title",kind==="grammar"?"note":"translation"])for(const locale of locales)assert.ok(l[key]?.[locale]?.trim(),l.id+" "+locale);
     assert.ok(l.questions.length>=2,l.id);
     for(const q of l.questions){assert.ok(Array.isArray(q.options)&&q.options.length===4,l.id);assert.ok(q.options.every(v=>typeof v==="string"&&v.trim()),l.id);assert.ok(Number.isInteger(q.right)&&q.right>=0&&q.right<4,l.id)}
   }
   for(const l of d.dialogues[lang]){assert.ok(l.steps.length>=2,l.id);for(const step of l.steps){assert.ok(step.options.length>=2,l.id);assert.ok(Number.isInteger(step.right)&&step.right>=0&&step.right<step.options.length,l.id)}}
 }
});
test("service-worker pre-cache matches current script URLs and all app icons are present",()=>{
 const sw=read("sw.js"),manifest=JSON.parse(read("manifest.webmanifest"));assert.match(sw,/linvo-study-v15/);
 for(const match of html.matchAll(/<script\b[^>]*src="([^"]+)"/g))assert.ok(sw.includes("./"+match[1]),"Missing precache: "+match[1]);
 for(const icon of manifest.icons)assert.ok(fs.existsSync(path.join(root,icon.src.replace(/^\.\//,""))));
});
