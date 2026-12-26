(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const listEl=$("sequence-list");
  if(!listEl)return;
  const questions={
    easy:[
      {terms:[2,4,6,8,10],answer:12,hint:"Look at the difference between each pair of neighbouring numbers.",explain:"Each term increases by 2. After 10, add 2 to get 12."},
      {terms:[5,10,15,20,25],answer:30,hint:"The same amount is added each time.",explain:"Add 5 each time: 5, 10, 15, 20, 25, 30."},
      {terms:[3,6,12,24,48],answer:96,hint:"Instead of adding, check what happens when you multiply a term by the same number.",explain:"Each term is multiplied by 2. So 48 × 2 = 96."},
      {terms:[1,4,9,16,25],answer:36,hint:"These numbers can be written as products of a whole number with itself.",explain:"They are square numbers: 1², 2², 3², 4², 5². The next is 6² = 36."}
    ],
    medium:[
      {terms:[2,5,10,17,26],answer:37,hint:"Find the differences between consecutive terms. Do those differences follow a pattern?",explain:"The differences are 3, 5, 7 and 9. The next difference is 11, so 26 + 11 = 37."},
      {terms:[1,1,2,3,5],answer:8,hint:"From the third term onward, try adding the two terms immediately before it.",explain:"This is the Fibonacci pattern: 1 + 2 = 3, 2 + 3 = 5, so 3 + 5 = 8."},
      {terms:[4,7,13,22,34],answer:49,hint:"The gaps between terms are increasing by the same amount.",explain:"The differences are 3, 6, 9 and 12. The next difference is 15, so 34 + 15 = 49."},
      {terms:[81,27,9,3],answer:1,hint:"Check whether each term is obtained by dividing the previous term by the same number.",explain:"Each term is divided by 3. Therefore, 3 ÷ 3 = 1."}
    ],
    hard:[
      {terms:[2,3,5,8,13],answer:21,hint:"Each term is formed using the two terms immediately before it.",explain:"Add the previous two terms: 8 + 13 = 21. This is a Fibonacci-type sequence."},
      {terms:[1,2,6,24,120],answer:720,hint:"Think of factorials: multiply successive positive whole numbers.",explain:"These are factorials: 1!, 2!, 3!, 4!, 5!. The next is 6! = 6 × 5 × 4 × 3 × 2 × 1 = 720."},
      {terms:[2,6,12,20,30],answer:42,hint:"Each term is the product of two consecutive positive integers.",explain:"The terms are 1×2, 2×3, 3×4, 4×5 and 5×6. The next is 6×7 = 42."},
      {terms:[1,4,13,40,121],answer:364,hint:"Compare each term with the one before it. Try multiplying by 3 and then adding a small number.",explain:"Multiply by 3 and add 1 each time: 121 × 3 + 1 = 364."}
    ]
  };
  const notes={easy:"Warm up with simple patterns",medium:"Look for changing differences",hard:"Challenge your pattern skills"};
  let level="easy",current=null,lastIndex={easy:-1,medium:-1,hard:-1},hintShown=false;
  function feedback(message,type=""){
    const el=$("sequence-feedback");el.textContent=message;el.className="sequence-feedback"+(type?" "+type:"");
  }
  function newQuestion(next=level){
    level=next;
    const bank=questions[level];
    let index=Math.floor(Math.random()*bank.length);
    if(bank.length>1&&index===lastIndex[level])index=(index+1)%bank.length;
    lastIndex[level]=index;current=bank[index];hintShown=false;
    listEl.innerHTML="";
    current.terms.forEach(n=>{
      const item=document.createElement("span");item.className="sequence-number";item.textContent=n;listEl.appendChild(item);
    });
    const missing=document.createElement("span");missing.className="sequence-number missing";missing.textContent="?";missing.setAttribute("aria-label","Missing next number");listEl.appendChild(missing);
    $("sequence-level-note").textContent=notes[level];
    $("sequence-answer").value="";
    $("sequence-hint-text").hidden=true;
    $("sequence-hint-text").textContent="";
    document.querySelectorAll(".sequence-level").forEach(btn=>{
      const active=btn.dataset.seqLevel===level;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));
    });
    feedback("A new sequence is ready. Can you spot the rule?");
  }
  function check(){
    const raw=$("sequence-answer").value.trim();
    if(!raw){feedback("Enter a number before checking your answer.","error");return;}
    const answer=Number(raw);
    if(!Number.isFinite(answer)){feedback("Please enter a valid number.","error");return;}
    if(answer===current.answer){
      feedback("Correct! "+current.explain+" 🎉","success");
    }else{
      feedback("Not quite. Recheck the relationship between the terms and try again.","error");
    }
  }
  function showHint(){
    $("sequence-hint-text").textContent="Hint: "+current.hint;
    $("sequence-hint-text").hidden=false;
    hintShown=true;
  }
  document.querySelectorAll(".sequence-level").forEach(btn=>btn.addEventListener("click",()=>newQuestion(btn.dataset.seqLevel)));
  $("sequence-check").addEventListener("click",check);
  $("sequence-answer").addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();check();}});
  $("sequence-hint").addEventListener("click",showHint);
  $("sequence-reset").addEventListener("click",()=>{
    $("sequence-answer").value="";feedback("Your answer has been cleared. The sequence is unchanged.");$("sequence-answer").focus();
  });
  $("sequence-new").addEventListener("click",()=>newQuestion(level));
  newQuestion();
})();