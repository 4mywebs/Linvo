/* Linvo 1.2: 1,200 distinct mixed-review practice sessions per course.
   200 at each level A1–C2. Reuses vetted seven-language text from distinct lessons;
   exercises are new combinations, not 7,200 newly authored vocabulary entries. */
(function(){
 "use strict";
 const C=window.LINVO_COURSES,D=window.LINVO_DATA;
 const languages=["en","pl","uk","ru","de","ja","zh"];
 const prefixes={
  en:"Mixed practice",pl:"Powtórka mieszana",uk:"Змішана практика",
  ru:"Смешанная практика",de:"Gemischtes Training",ja:"総合練習",zh:"综合练习"
 };
 const guides={
  en:"Practise six expressions from different topics. Listen, recall and use the quiz to check your understanding.",
  pl:"Przećwicz sześć wyrażeń z różnych tematów. Posłuchaj, przypomnij je sobie i sprawdź się w quizie.",
  uk:"Попрактикуй шість висловів із різних тем. Слухай, пригадуй і перевір знання в тесті.",
  ru:"Повтори шесть выражений из разных тем. Слушай, вспоминай и проверяй знания в тесте.",
  de:"Übe sechs Ausdrücke aus verschiedenen Themen. Höre zu, rufe sie ab und überprüfe dich im Quiz.",
  ja:"異なるテーマの六つの表現を練習し、聞いて思い出し、クイズで確認しましょう。",
  zh:"练习六个不同主题的表达，听发音、回忆并通过测验检验掌握程度。"
 };
 const asLine=obj=>languages.map(lang=>obj[lang]).join("|");
 const usable=row=>row&&row[2]&&languages.every(k=>typeof row[2][k]==="string"&&row[2][k].trim()&&!/[|\\r\\n]/.test(row[2][k]));
 function rng(seed){let s=seed|0;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;}}
 const stages=["revisit","strengthen","recall","connect","master"];
 let total=0;
 for(const [li,level] of ["A1","A2","B1","B2","C1","C2"].entries()){
   const sourceLessons=D.en.lessons.filter(l=>(l.level||"A1")===level&&!l.id.includes("-review-")&&!l.id.startsWith("v12-"));
   const pool=sourceLessons.flatMap(l=>l.words.filter(usable).map(w=>({lesson:l.id,term:w[2].en,values:w[2]})));
   if(sourceLessons.length<6||pool.length<36)throw Error("Insufficient validated content for "+level);
   const signatures=new Set();
   for(let i=0;i<200;i++){
     let chosen, signature;
     for(let attempt=0;attempt<30;attempt++){
       const next=rng((li+1)*190193+(i+1)*83021+attempt*71);
       const usedLessons=new Set(),usedTerms=new Set();
       chosen=[];
       for(let turn=0;turn<6;turn++){
         const start=Math.floor(next()*pool.length);
         const step=37+((i+turn*11)%29)*2;
         let selected=null;
         for(let probe=0;probe<pool.length;probe++){
           const item=pool[(start+probe*step)%pool.length];
           if(!usedLessons.has(item.lesson)&&!usedTerms.has(item.term)){selected=item;break;}
         }
         if(!selected)break;
         chosen.push(selected);
         usedLessons.add(selected.lesson);usedTerms.add(selected.term);
       }
       if(chosen.length!==6)continue;
       signature=chosen.map(x=>x.lesson+":"+x.term).sort().join("¦");
       if(!signatures.has(signature))break;
     }
     if(chosen.length!==6||signatures.has(signature))throw Error("Nonunique practice session "+level+" "+i);
     signatures.add(signature);
     const ordinal=String(i+1).padStart(3,"0");
     const names=Object.fromEntries(languages.map(k=>[k,prefixes[k]+" "+level+" · "+ordinal]));
     const id="v12-"+level.toLowerCase()+"-practice-"+ordinal;
     C.add(level,id,"book",asLine(names),asLine(guides),chosen.map(x=>asLine(x.values)).join("\n"));
     for(const lang of ["en","pl"]){const lesson=D[lang].lessons[D[lang].lessons.length-1];lesson.isReview=true;lesson.practiceStage=stages[Math.floor(i/40)];lesson.topic="Review • "+level;}
     total++;
   }
 }
 window.LINVO_V12_COUNT=total;
})();