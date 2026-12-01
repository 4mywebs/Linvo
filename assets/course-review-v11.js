/* Linvo 1.1: 80 integrated mixed-review lessons for B1–C2.
   Uses already-authored seven-language translations; no third-party translation services.
   Runs only after the existing B1, B2, C1 and C2 lesson scripts. */
(function(){
  "use strict";
  const C=window.LINVO_COURSES;
  const data=window.LINVO_DATA;
  const locales=["en","pl","uk","ru","de","ja","zh"];
  const prefixes={en:"Mixed review",pl:"Powtórka mieszana",uk:"Змішане повторення",ru:"Смешанное повторение",de:"Gemischte Wiederholung",ja:"総合復習",zh:"综合复习"};
  const guides={
    en:"Review six expressions from different lessons. Use the quiz to check your recall.",
    pl:"Powtórz sześć wyrażeń z różnych lekcji. Sprawdź pamięć w quizie.",
    uk:"Повтори шість висловів із різних уроків. Перевір пам'ять у тесті.",
    ru:"Повтори шесть выражений из разных уроков. Проверь память в тесте.",
    de:"Wiederhole sechs Ausdrücke aus verschiedenen Lektionen und teste dein Wissen.",
    ja:"異なるレッスンから六つの表現を復習し、クイズで確認しましょう。",
    zh:"复习不同课程中的六个表达，并通过测验检查掌握情况。"
  };
  const line=obj=>locales.map(locale=>obj[locale]).join("|");
  const check=w=>w&&w[2]&&locales.every(locale=>typeof w[2][locale]==="string"&&w[2][locale].trim()&&!w[2][locale].includes("|")&&!w[2][locale].includes("\\n"));
  for(const level of ["B1","B2","C1","C2"]){
    const original=data.en.lessons.filter(l=>l.level===level);
    const pool=original.flatMap(l=>l.words.filter(check).map(w=>w[2]));
    if(pool.length<120)throw Error("Not enough translated review items for "+level+": "+pool.length);
    const used=new Set();
    const choose=index=>{
      /* Choose a spaced index, probing forward only if it was used or duplicates another English phrase. */
      let p=(index*17)%pool.length, trials=0;
      while(used.has(p)&&trials<pool.length){p=(p+1)%pool.length;trials++;}
      if(trials>=pool.length)throw Error("Exhausted review items for "+level);
      used.add(p);
      return pool[p];
    };
    for(let i=0;i<20;i++){
      const rows=Array.from({length:6},(_,j)=>choose(i*6+j));
      const names=Object.fromEntries(locales.map(loc=>[loc,prefixes[loc]+" "+(i+1)]));
      C.add(level,"v11-"+level.toLowerCase()+"-review-"+String(i+1).padStart(2,"0"),"book",line(names),line(guides),rows.map(line).join("\n"));
    }
  }
  window.LINVO_MIXED_REVIEW_COUNT=80;
})();