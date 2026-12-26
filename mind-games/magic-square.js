(() => {
  "use strict";
  const gridEl=document.getElementById("magic-grid");
  if(!gridEl)return;
  const base=[8,1,6,3,5,7,4,9,2];
  const clueCounts={easy:5,medium:4,hard:3};
  const levelNotes={easy:"More clues · A friendly start",medium:"Fewer clues · Think carefully",hard:"A real brain teaser · Good luck!"};
  let level="easy",solution=[],puzzle=[],values=[];
  const $=id=>document.getElementById(id);
  function makeSolution(){
    let a=base.slice();
    if(Math.random()<.5) a=[a[2],a[1],a[0],a[5],a[4],a[3],a[8],a[7],a[6]];
    const turns=Math.floor(Math.random()*4);
    for(let t=0;t<turns;t++){
      const b=Array(9);
      for(let r=0;r<3;r++)for(let c=0;c<3;c++)b[c*3+(2-r)]=a[r*3+c];
      a=b;
    }
    if(Math.random()<.5) a=[a[6],a[7],a[8],a[3],a[4],a[5],a[0],a[1],a[2]];
    return a;
  }
  function setStatus(title,message){$("magic-status-title").textContent=title;$("magic-status-text").textContent=message;}
  function newGame(nextLevel=level){
    level=nextLevel;solution=makeSolution();values=Array(9).fill(0);
    puzzle=Array(9).fill(false);
    const indices=Array.from({length:9},(_,i)=>i).sort(()=>Math.random()-.5);
    indices.slice(0,clueCounts[level]).forEach(i=>{puzzle[i]=true;values[i]=solution[i];});
    document.querySelectorAll(".magic-level").forEach(b=>{const on=b.dataset.magicLevel===level;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));});
    $("magic-level-note").textContent=levelNotes[level];
    setStatus("Ready to find the pattern?","Enter numbers in the empty boxes. Each number from 1 to 9 can be used only once.");
    render();
  }
  function render(){
    gridEl.innerHTML="";
    values.forEach((n,i)=>{
      const cell=document.createElement("input");
      cell.type="text";cell.inputMode="numeric";cell.autocomplete="off";cell.maxLength=1;
      cell.className="magic-cell"+(puzzle[i]?" magic-fixed":"");
      cell.value=n||"";cell.disabled=puzzle[i];
      cell.setAttribute("aria-label","Row "+(Math.floor(i/3)+1)+", column "+(i%3+1)+(puzzle[i]?", fixed number "+n:", enter a number"));
      if(!puzzle[i]){
        cell.addEventListener("input",()=>{
          const digit=cell.value.replace(/[^1-9]/g,"").slice(0,1);
          cell.value=digit;values[i]=digit?Number(digit):0;
          updateProgress();
        });
      }
      gridEl.appendChild(cell);
    });
    updateProgress();
  }
  function updateProgress(){
    const filled=values.filter(Boolean).length;
    $("magic-progress").textContent=filled+" of 9 boxes filled";
  }
  function check(){
    if(values.some(v=>!v)){setStatus("A few boxes are empty","Fill all nine boxes before checking your magic square.");return;}
    if(new Set(values).size!==9){setStatus("Check repeated numbers","Use every number from 1 to 9 exactly once. No number can appear twice.");return;}
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const wrong=lines.filter(line=>line.reduce((sum,i)=>sum+values[i],0)!==15).length;
    if(wrong===0&&values.every((v,i)=>v===solution[i])){
      setStatus("Fantastic! Magic solved 🎉","Every row, column and diagonal totals 15. You found the magic square!");
    }else if(wrong===0){
      setStatus("All totals are 15!","Excellent work. Your square follows every magic-sum rule.");
    }else{
      setStatus("Not quite magic yet",""+wrong+" line(s) do not total 15. Check the highlighted idea: rows, columns and both diagonals must all add to 15.");
    }
  }
  function hint(){
    const options=values.map((v,i)=>!puzzle[i]&&v!==solution[i]?i:-1).filter(i=>i>=0);
    if(!options.length){check();return;}
    const i=options[Math.floor(Math.random()*options.length)];
    values[i]=solution[i];render();
    setStatus("A helpful hint","One box has been filled with its correct number. Notice how it helps the row, column and diagonal totals.");
  }
  function reset(){
    values=values.map((v,i)=>puzzle[i]?solution[i]:0);
    setStatus("Puzzle reset","Your original clues are back. Try a fresh arrangement.");
    render();
  }
  document.querySelectorAll(".magic-level").forEach(b=>b.addEventListener("click",()=>newGame(b.dataset.magicLevel)));
  $("magic-check").addEventListener("click",check);
  $("magic-hint").addEventListener("click",hint);
  $("magic-reset").addEventListener("click",reset);
  $("magic-new").addEventListener("click",()=>newGame(level));
  newGame();
})();