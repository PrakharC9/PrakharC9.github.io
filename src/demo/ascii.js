// A small, fixed-pitch character set. Every number is one five-bit scanline.
const glyphs = {
  '.': [0,0,0,0,0,0,4],
  ',': [0,0,0,0,0,4,4,8],
  ':': [0,0,4,0,0,4],
  ';': [0,0,4,0,0,4,4,8],
  "'": [4,4,8],
  '-': [0,0,0,31],
  '_': [0,0,0,0,0,0,31],
  '=': [0,0,31,0,31],
  '~': [0,0,0,9,22],
  '+': [0,4,4,31,4,4],
  '*': [0,4,21,14,21,4],
  '^': [4,10,17],
  '/': [1,1,2,4,8,16,16],
  '\\': [16,16,8,4,2,1,1],
  '|': [4,4,4,4,4,4,4],
  '(': [2,4,8,8,8,4,2],
  ')': [8,4,2,2,2,4,8],
  '{': [3,4,4,8,4,4,3],
  '}': [24,4,4,2,4,4,24],
  'Y': [17,17,10,4,4,4,4],
  'X': [17,17,10,4,10,17,17],
  'x': [0,0,17,10,4,10,17],
  'o': [0,0,14,17,17,17,14],
  'O': [14,17,17,17,17,17,14],
  '&': [12,18,20,8,21,18,13],
  '#': [10,10,31,10,31,10,10],
  '%': [24,25,2,4,8,19,3],
  '$': [4,15,20,14,5,30,4],
  '@': [14,17,23,21,23,16,14],
};

// Draw to an indexed grid at build time. The browser needs no font or renderer.
export function paper(cols, rows) {
  const cells = new Array(cols*rows);
  function mark(x,y,char,ink) {
    if (x>=0 && y>=0 && x<cols && y<rows)
      cells[y*cols+x] = {char, ink: Math.round(ink)};
  }

  function raster(palette) {
    const width = cols*6, height = rows*9;
    const data = new Uint8Array(width*height*4);
    cells.forEach(({char,ink},index)=>{
      const x = (index%cols)*6, y = Math.floor(index/cols)*9;
      const rgba = palette[Math.max(0,Math.min(palette.length-1,ink))];
      glyphs[char].forEach((row,j)=>{
        for (let i=0;i<5;i++) {
          if (row & (16>>i)) data.set(rgba, 4*((y+j)*width+x+i));
        }
      });
    });
    return {data,raw:{width,height,channels:4}};
  }

  function text() {
    return Array.from({length:rows},(_,y)=>
      Array.from({length:cols},(_,x)=>cells[y*cols+x]?.char || ' ').join('').trimEnd()
    ).join('\n')+'\n';
  }
  return {mark,raster,text};
}

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
}
