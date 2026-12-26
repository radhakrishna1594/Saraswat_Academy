(() => {
  "use strict";
  const boardEl = document.getElementById("sudoku-board");
  if (!boardEl) return;

  const puzzles = {
    easy: [
      "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
      "000260701680070090190004500820100040004602900050003028009300074040050036703018000",
      "302609005000000030000051000050000090000902000080000010000470000060000000800306204"
    ],
    medium: [
      "000900002050123400030000060700000008000050000600000003040000070001572040900006000",
      "020000060000500300003004000000010080908000201060080000000700100006009000040000090",
      "000070020100000009009400000000030600090000040006010000000008300800000005040090000"
    ],
    hard: [
      "000000010400000000020000000000050407008000300001090000300400200050100000000806000",
      "000000907000420180000705026100904000050000040000507009920103000034059000507000000",
      "000900000000070038000006500004005300010080020008100900009700000780020000000004000"
    ]
  };
  const notes = {
    easy: "A gentle start · Great for beginners",
    medium: "A little more thinking · Keep going!",
    hard: "For patient problem-solvers · You’ve got this"
  };
  let level = "easy", puzzle = [], solution = [], values = [], selected = -1, puzzleIndex = -1;

  function cloneGrid(grid) { return grid.map(row => row.slice()); }
  function parseGrid(str) { return Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>Number(str[r*9+c]))); }
  function isSafe(grid,row,col,num) {
    for(let i=0;i<9;i++) if(grid[row][i]===num || grid[i][col]===num) return false;
    const sr=Math.floor(row/3)*3, sc=Math.floor(col/3)*3;
    for(let r=sr;r<sr+3;r++) for(let c=sc;c<sc+3;c++) if(grid[r][c]===num) return false;
    return true;
  }
  function solve(grid) {
    for(let r=0;r<9;r++) for(let c=0;c<9;c++) if(grid[r][c]===0) {
      const nums=[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);
      for(const n of nums) if(isSafe(grid,r,c,n)) {
        grid[r][c]=n;
        if(solve(grid)) return true;
        grid[r][c]=0;
      }
      return false;
    }
    return true;
  }
  function getPuzzle(difficulty) {
    const choices=puzzles[difficulty];
    puzzleIndex=(puzzleIndex+1+Math.floor(Math.random()*choices.length))%choices.length;
    const grid=parseGrid(choices[puzzleIndex]);
    const solved=cloneGrid(grid);
    if(!solve(solved)) throw new Error("Unable to create a valid Sudoku puzzle.");
    return {grid,solved};
  }
  function newGame(difficulty=level) {
    level=difficulty; selected=-1;
    const result=getPuzzle(level);
    puzzle=cloneGrid(result.grid); solution=cloneGrid(result.solved); values=cloneGrid(result.grid);
    document.querySelectorAll(".level-btn").forEach(btn=>{
      const active=btn.dataset.level===level;
      btn.classList.toggle("active",active); btn.setAttribute("aria-pressed",String(active));
    });
    document.getElementById("sudoku-level-note").textContent=notes[level];
    setStatus("Ready when you are!","Choose an empty square and enter a number. Fixed numbers cannot be changed.");
    render();
  }
  function setStatus(title,message) {
    document.getElementById("sudoku-status-title").textContent=title;
    document.getElementById("sudoku-status-text").textContent=message;
  }
  function conflicts(row,col) {
    const n=values[row][col]; if(!n) return false;
    for(let i=0;i<9;i++) if(i!==col&&values[row][i]===n) return true;
    for(let i=0;i<9;i++) if(i!==row&&values[i][col]===n) return true;
    const sr=Math.floor(row/3)*3,sc=Math.floor(col/3)*3;
    for(let r=sr;r<sr+3;r++) for(let c=sc;c<sc+3;c++) if((r!==row||c!==col)&&values[r][c]===n) return true;
    return false;
  }
  function render() {
    boardEl.innerHTML="";
    const selectedRow=selected<0?-1:Math.floor(selected/9),selectedCol=selected<0?-1:selected%9;
    const selectedValue=selected<0?0:values[selectedRow][selectedCol];
    let filled=0;
    values.forEach(row=>row.forEach(n=>{if(n)filled++}));
    values.forEach((row,r)=>row.forEach((n,c)=>{
      const idx=r*9+c, cell=document.createElement("button");
      cell.type="button";cell.className="sudoku-cell";
      cell.textContent=n||"";
      cell.setAttribute("aria-label","Row "+(r+1)+", column "+(c+1)+(n?", value "+n:", empty")+(puzzle[r][c]?", fixed":""));
      if(puzzle[r][c]) {cell.classList.add("given");cell.disabled=true;}
      if(selected>=0&&(r===selectedRow||c===selectedCol||(Math.floor(r/3)===Math.floor(selectedRow/3)&&Math.floor(c/3)===Math.floor(selectedCol/3))))cell.classList.add("related");
      if(idx===selected)cell.classList.add("selected");
      if(selectedValue&&n===selectedValue)cell.classList.add("same-number");
      if(n&&conflicts(r,c)&&!puzzle[r][c])cell.classList.add("error");
      cell.addEventListener("click",()=>{selected=idx;render();});
      boardEl.appendChild(cell);
    }));
    document.getElementById("sudoku-filled").textContent=filled;
    document.getElementById("sudoku-progress-bar").style.width=(filled/81*100)+"%";
  }
  function enterNumber(n) {
    if(selected<0){setStatus("Choose a square first","Tap an empty square on the Sudoku board, then choose a number.");return;}
    const r=Math.floor(selected/9),c=selected%9;
    if(puzzle[r][c])return;
    values[r][c]=n==="clear"?0:Number(n);
    render();
    if(n!=="clear") setStatus("Number entered","Keep checking the other rows, columns and 3 × 3 boxes.");
  }
  function checkSolution() {
    let empty=0,wrong=0,conflict=0;
    for(let r=0;r<9;r++)for(let c=0;c<9;c++){
      if(!values[r][c])empty++;
      else if(values[r][c]!==solution[r][c])wrong++;
      if(values[r][c]&&!puzzle[r][c]&&conflicts(r,c))conflict++;
    }
    if(empty===0&&wrong===0){setStatus("Brilliant! Puzzle solved 🎉","Every row, column and 3 × 3 box is correct. You did it!");return;}
    if(conflict>0)setStatus("A few numbers clash","Some numbers repeat in a row, column or box. Correct the highlighted cells.");
    else if(wrong>0)setStatus("Not quite there yet","Some entries are not correct. Review them and try again.");
    else setStatus(empty+" "+(empty===1?"cell":"cells")+" still empty","You’re making progress. Fill the remaining squares and check again.");
    render();
  }
  function hint() {
    const candidates=[];
    for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(!puzzle[r][c]&&values[r][c]!==solution[r][c])candidates.push(r*9+c);
    if(!candidates.length){checkSolution();return;}
    const idx=selected>=0&&candidates.includes(selected)?selected:candidates[Math.floor(Math.random()*candidates.length)];
    const r=Math.floor(idx/9),c=idx%9;selected=idx;values[r][c]=solution[r][c];render();
    setStatus("A helpful hint","One empty square has been filled correctly. Use it to work out the neighbouring cells.");
  }
  function reset() {
    values=cloneGrid(puzzle);selected=-1;setStatus("Puzzle reset","All your entries have been cleared. The original clues are ready for you.");render();
  }
  document.querySelectorAll(".level-btn").forEach(btn=>btn.addEventListener("click",()=>newGame(btn.dataset.level)));
  document.getElementById("sudoku-number-pad").addEventListener("click",event=>{
    const btn=event.target.closest("button[data-number]");if(btn)enterNumber(btn.dataset.number);
  });
  document.addEventListener("keydown",event=>{
    if(!boardEl.contains(document.activeElement))return;
    if(/^[1-9]$/.test(event.key)){event.preventDefault();enterNumber(event.key);}
    else if(event.key==="Backspace"||event.key==="Delete"){event.preventDefault();enterNumber("clear");}
    else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)&&selected>=0){
      event.preventDefault();const r=Math.floor(selected/9),c=selected%9;
      const nr=Math.max(0,Math.min(8,r+(event.key==="ArrowDown"?1:event.key==="ArrowUp"?-1:0)));
      const nc=Math.max(0,Math.min(8,c+(event.key==="ArrowRight"?1:event.key==="ArrowLeft"?-1:0)));
      selected=nr*9+nc;render();boardEl.children[selected].focus();
    }
  });
  document.getElementById("sudoku-check").addEventListener("click",checkSolution);
  document.getElementById("sudoku-hint").addEventListener("click",hint);
  document.getElementById("sudoku-reset").addEventListener("click",reset);
  document.getElementById("sudoku-new").addEventListener("click",()=>newGame(level));
  newGame("easy");
})();