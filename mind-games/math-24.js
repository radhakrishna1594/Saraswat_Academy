(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const numbersEl = $("math24-numbers");
  if (!numbersEl) return;

  const puzzles = {
    easy: [
      {n:[1,2,3,4],s:"(1 + 3) × (2 + 4)"},
      {n:[2,3,4,6],s:"(3 − 2) × 4 × 6"},
      {n:[3,4,5,6],s:"6 × (5 + 3 − 4)"},
      {n:[2,2,7,7],s:"2 × (7 − (2 − 7))"}
    ],
    medium: [
      {n:[1,3,4,6],s:"6 ÷ (1 − (3 ÷ 4))"},
      {n:[2,5,7,9],s:"(5 × 7) − (2 + 9)"},
      {n:[1,5,5,5],s:"5 × (5 − (1 ÷ 5))"}
    ],
    hard: [
      {n:[3,3,8,8],s:"8 ÷ (3 − (8 ÷ 3))"},
      {n:[1,5,5,5],s:"5 × (5 − (1 ÷ 5))"},
      {n:[1,3,4,6],s:"6 ÷ (1 − (3 ÷ 4))"}
    ]
  };
  const notes={easy:"Start with friendly numbers",medium:"Look for a clever combination",hard:"Fractions may help you reach 24"};
  let level="easy",current=null,lastIndex={easy:-1,medium:-1,hard:-1};
  function setFeedback(message,type=""){
    const el=$("math24-feedback");el.textContent=message;el.className="math24-feedback"+(type?" "+type:"");
  }
  function newChallenge(nextLevel=level){
    level=nextLevel;
    const list=puzzles[level];
    let index=Math.floor(Math.random()*list.length);
    if(list.length>1&&index===lastIndex[level])index=(index+1)%list.length;
    lastIndex[level]=index;current=list[index];
    const shuffled=current.n.slice().sort(()=>Math.random()-.5);
    current={...current,n:shuffled};
    numbersEl.innerHTML="";
    current.n.forEach((n,i)=>{
      const card=document.createElement("span");card.className="math24-number";card.textContent=n;
      card.setAttribute("aria-label","Number "+(i+1)+": "+n);numbersEl.appendChild(card);
    });
    document.querySelectorAll(".math24-level").forEach(btn=>{
      const active=btn.dataset.m24Level===level;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));
    });
    $("math24-level-note").textContent=notes[level];
    $("math24-expression").value="";
    setFeedback("Your challenge is ready. Can you make 24?");
  }
  function tokenize(source){
    const s=source.replace(/[×✕]/g,"*").replace(/[÷]/g,"/").replace(/[−–]/g,"-").replace(/\s+/g,"");
    const tokens=[];let i=0;
    while(i<s.length){
      const ch=s[i];
      if(/[0-9]/.test(ch)){
        let j=i+1;while(j<s.length&&/[0-9]/.test(s[j]))j++;
        tokens.push({type:"number",value:Number(s.slice(i,j)),raw:s.slice(i,j)});i=j;
      }else if("+-*/()".includes(ch)){tokens.push({type:ch,value:ch,raw:ch});i++;}
      else throw new Error("Use only numbers, +, −, ×, ÷ and parentheses.");
    }
    return tokens;
  }
  function evaluate(tokens){
    let pos=0;
    function primary(){
      const t=tokens[pos];
      if(!t)throw new Error("Your expression is incomplete.");
      if(t.type==="number"){pos++;return t.value;}
      if(t.type==="("){
        pos++;const v=addSub();
        if(!tokens[pos]||tokens[pos].type!==")")throw new Error("Add a closing parenthesis.");
        pos++;return v;
      }
      if(t.type==="-"){pos++;return -primary();}
      if(t.type==="+"){pos++;return primary();}
      throw new Error("Check the position of your operators.");
    }
    function mulDiv(){
      let v=primary();
      while(tokens[pos]&&(tokens[pos].type==="*"||tokens[pos].type==="/")){
        const op=tokens[pos++].type,b=primary();
        if(op==="/"&&b===0)throw new Error("Division by zero is not allowed.");
        v=op==="*"?v*b:v/b;
      }
      return v;
    }
    function addSub(){
      let v=mulDiv();
      while(tokens[pos]&&(tokens[pos].type==="+"||tokens[pos].type==="-")){
        const op=tokens[pos++].type,b=mulDiv();v=op==="+"?v+b:v-b;
      }
      return v;
    }
    const result=addSub();
    if(pos!==tokens.length)throw new Error("Check your operators and parentheses.");
    return result;
  }
  function checkAnswer(){
    const raw=$("math24-expression").value.trim();
    if(!raw){setFeedback("Enter an expression first. Use all four numbers to make 24.","error");return;}
    try{
      const tokens=tokenize(raw);
      const used=tokens.filter(t=>t.type==="number").map(t=>t.value).sort((a,b)=>a-b);
      const expected=current.n.slice().sort((a,b)=>a-b);
      if(used.length!==4||used.some((n,i)=>n!==expected[i])){
        setFeedback("Use each of the four displayed numbers exactly once. Do not add any other numbers.","error");return;
      }
      const result=evaluate(tokens);
      if(Math.abs(result-24)<1e-9){
        setFeedback("Brilliant! Your expression equals 24. You solved the challenge! 🎉","success");
      }else{
        setFeedback("Your expression equals "+Number(result.toFixed(6))+", not 24. Try changing the order or grouping.","error");
      }
    }catch(err){setFeedback(err.message||"Please check your expression.","error");}
  }
  function showHint(){
    const hint=current.s;
    $("math24-expression").value=hint;
    setFeedback("Here is one possible solution. Study how the operations and parentheses work, then try a new challenge.");
    $("math24-expression").focus();
  }
  function insertSymbol(symbol){
    const input=$("math24-expression");
    const start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;
    input.value=input.value.slice(0,start)+symbol+input.value.slice(end);
    input.focus();input.setSelectionRange(start+symbol.length,start+symbol.length);
  }
  document.querySelectorAll(".math24-level").forEach(btn=>btn.addEventListener("click",()=>newChallenge(btn.dataset.m24Level)));
  document.querySelectorAll("[data-m24-symbol]").forEach(btn=>btn.addEventListener("click",()=>insertSymbol(btn.dataset.m24Symbol)));
  $("math24-check").addEventListener("click",checkAnswer);
  $("math24-hint").addEventListener("click",showHint);
  $("math24-reset").addEventListener("click",()=>{$("math24-expression").value="";setFeedback("Expression cleared. The four numbers have not changed.");});
  $("math24-new").addEventListener("click",()=>newChallenge(level));
  $("math24-expression").addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();checkAnswer();}});
  newChallenge();
})();