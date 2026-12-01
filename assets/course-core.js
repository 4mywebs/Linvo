/* Linvo expanded courses. Each entry is fully translated into all interface languages. */
(function(){
 "use strict";
 const langs=["en","pl","uk","ru","de","ja","zh"];
 const parse=line=>{
   const cols=line.split("|").map(s=>s.trim());
   if(cols.length!==7 || cols.some(x=>!x))throw Error("Course translation requires seven nonempty fields: "+line);
   return Object.fromEntries(langs.map((l,i)=>[l,cols[i]]));
 };
 const existing=new Set(window.LINVO_DATA.en.lessons.map(l=>l.id));
 window.LINVO_COURSES={
   count:0,
   add(level,id,icon,name,guide,rows){
     if(!["A1","A2","B1","B2","C1","C2"].includes(level)||!id||existing.has(id))throw Error("Invalid or duplicate lesson "+id);
     const titles=parse(name),guides=parse(guide);
     const words=rows.trim().split("\n").filter(Boolean).map(parse);
     if(words.length<6)throw Error("Too few items in "+id);
     const topics={A1:"A1 • Basics",A2:"A2 • Everyday life",B1:"B1 • Communication",B2:"B2 • Independent communication",C1:"C1 • Advanced language",C2:"C2 • Nuanced expression"};
     for(const learningLanguage of ["en","pl"]){
       window.LINVO_DATA[learningLanguage].lessons.push({
         id,level,icon,minutes:Math.max(8,Math.ceil(words.length*1.25)),
         title:titles.uk,titles,topic:topics[level],guide:guides,
         words:words.map(row=>[row[learningLanguage],row.uk,{...row}])
       });
     }
     existing.add(id);this.count++;
   }
 };
})();
