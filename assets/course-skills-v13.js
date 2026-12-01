/* Linvo 1.3: 1,670 additional skill-focused sessions per learning language.
   Content reuses existing vetted translations; not 1,670 new vocabulary topics.
   All session IDs and selections are stable across reloads and versions. */
(function(){
 "use strict";
 const C=window.LINVO_COURSES,D=window.LINVO_DATA;
 const locales=["en","pl","uk","ru","de","ja","zh"];
 const levelCounts={A1:297,A2:289,B1:289,B2:265,C1:265,C2:265};
 const modes=["listening","reverse","typing","choice","review"];
 const titles={
  listening:{en:"Listen and write",pl:"Słuchaj i pisz",uk:"Слухай і пиши",ru:"Слушай и пиши",de:"Hören und schreiben",ja:"聞き取りと書き取り",zh:"听力与听写"},
  reverse:{en:"Translate actively",pl:"Tłumacz samodzielnie",uk:"Перекладай самостійно",ru:"Переводи самостоятельно",de:"Aktiv übersetzen",ja:"自分で翻訳する",zh:"主动翻译"},
  typing:{en:"Spell and recall",pl:"Pisz i przypominaj sobie",uk:"Пиши й пригадуй",ru:"Пиши и вспоминай",de:"Schreiben und erinnern",ja:"綴りと記憶",zh:"拼写与回忆"},
  choice:{en:"Recognize the meaning",pl:"Rozpoznawaj znaczenie",uk:"Упізнавай значення",ru:"Узнавай значение",de:"Bedeutung erkennen",ja:"意味を見分ける",zh:"辨认词义"},
  review:{en:"Cross-topic challenge",pl:"Wyzwanie z różnych tematów",uk:"Завдання з різних тем",ru:"Задание из разных тем",de:"Themenübergreifende Übung",ja:"テーマ横断チャレンジ",zh:"跨主题挑战"}
 };
 const guides={
  listening:{en:"Listen without reading the target phrase. Type exactly what you hear.",pl:"Posłuchaj bez czytania tekstu. Napisz to, co usłyszysz.",uk:"Слухай, не читаючи фразу. Запиши те, що почув.",ru:"Слушай, не читая текст. Запиши услышанное.",de:"Höre zu, ohne den Text zu lesen. Schreibe das Gehörte auf.",ja:"文章を見ずに聞いて、聞こえたとおりに入力しましょう。",zh:"不看文字，听后准确输入听到的内容。"},
  reverse:{en:"Read the translation and recreate the original in the language you study.",pl:"Przeczytaj tłumaczenie i odtwórz oryginał w języku nauki.",uk:"Прочитай переклад і відтвори фразу мовою, яку вивчаєш.",ru:"Прочитай перевод и восстанови фразу на изучаемом языке.",de:"Lies die Übersetzung und formuliere den Ausdruck in der Lernsprache.",ja:"訳を読んで、学習する言語の表現を再現しましょう。",zh:"阅读译文，用学习语言重新表达原句。"},
  typing:{en:"Practice spelling, then test recall with a typed answer.",pl:"Ćwicz pisownię, a następnie sprawdź pamięć, wpisując odpowiedź.",uk:"Тренуй правопис і пригадування, вводячи відповідь.",ru:"Тренируй правописание и память, печатая ответ.",de:"Übe Rechtschreibung und Abrufen mit einer eingegebenen Antwort.",ja:"綴りと記憶を入力問題で練習しましょう。",zh:"通过输入答案训练拼写和记忆。"},
  choice:{en:"Read each phrase and choose its meaning from four options.",pl:"Przeczytaj wyrażenie i wybierz jego znaczenie spośród czterech opcji.",uk:"Прочитай вислів і обери його значення з чотирьох варіантів.",ru:"Прочитай выражение и выбери значение из четырёх вариантов.",de:"Lies den Ausdruck und wähle seine Bedeutung aus vier Antworten.",ja:"表現を読み、四つの選択肢から意味を選びましょう。",zh:"阅读表达，并从四个选项中选出正确意思。"},
  review:{en:"Combine expressions from six different lessons and check your recall.",pl:"Połącz wyrażenia z sześciu lekcji i sprawdź pamięć.",uk:"Поєднай вислови із шести різних уроків і перевір пам'ять.",ru:"Объедини выражения из шести разных уроков и проверь память.",de:"Kombiniere Ausdrücke aus sechs Lektionen und prüfe dein Wissen.",ja:"異なる六つのレッスンの表現を組み合わせて復習しましょう。",zh:"结合六节不同课程的表达，检验记忆。"}
 };
 const line=obj=>locales.map(l=>obj[l]).join("|");
 const usable=w=>w&&w[2]&&locales.every(l=>typeof w[2][l]==="string"&&w[2][l].trim()&&!/[|\r\n]/.test(w[2][l]));
 function random(seed){let x=seed|0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
 let count=0;
 for(const [li,level] of Object.keys(levelCounts).entries()){
   const source=D.en.lessons.filter(l=>(l.level||"A1")===level&&!l.isReview&&!l.id.includes("-review-")&&!l.id.startsWith("v12-")&&!l.id.startsWith("v13-"));
   const pool=source.flatMap(l=>l.words.filter(usable).map(w=>({owner:l.id,term:w[2].en,translations:w[2]})));
   if(source.length<6||pool.length<36)throw Error("Insufficient source content: "+level);
   const signatures=new Set(D.en.lessons.filter(l=>l.level===level&&l.isReview).map(l=>l.words.map(w=>w[0]).sort().join("\u241f")));
   for(let i=0;i<levelCounts[level];i++){
     let chosen,signature;
     for(let attempt=0;attempt<80;attempt++){
       const rng=random(0x1502ba+li*141592+i*27183+attempt*997);
       chosen=[];const usedOwners=new Set(),usedWords=new Set();
       for(let j=0;j<6;j++){
         const origin=Math.floor(rng()*pool.length);
         const jump=1+(Math.floor(rng()*pool.length)%31);
         let pick;
         for(let n=0;n<pool.length;n++){
           const item=pool[(origin+n*jump)%pool.length];
           if(!usedOwners.has(item.owner)&&!usedWords.has(item.term)){pick=item;break}
         }
         if(!pick)break;
         chosen.push(pick);usedOwners.add(pick.owner);usedWords.add(pick.term);
       }
       if(chosen.length!==6)continue;
       signature=chosen.map(w=>w.term).sort().join("\u241f");
       if(!signatures.has(signature))break;
     }
     if(chosen.length!==6||signatures.has(signature))throw Error("Unable to generate a distinct "+level+" session "+i);
     signatures.add(signature);
     const mode=modes[i%5],ordinal=String(i+1).padStart(3,"0");
     const name=Object.fromEntries(locales.map(loc=>[loc,titles[mode][loc]+" · "+level+" "+ordinal]));
     const id="v13-"+level.toLowerCase()+"-"+mode+"-"+ordinal;
     C.add(level,id,"book",line(name),line(guides[mode]),chosen.map(w=>line(w.translations)).join("\n"));
     for(const lang of ["en","pl"]){const l=D[lang].lessons[D[lang].lessons.length-1];l.isReview=true;l.trainingMode=mode==="review"?"choice":mode;l.trainingSkill=mode;l.topic="Practice • "+level}
     count++;
   }
 }
 window.LINVO_V13_COUNT=count;
})();