import { chip, rate } from './chip.js';

// Lead sheets for three short chip arrangements. One column of the melody
// lasts an eighth note. '-' ties it over, '.' leaves space for an answer.
// The two chord symbols divide the bar in half.
const mozart = [
  ['G G',    'G4 - . D4 G4 - . D4'],
  ['G G',    'G4 D4 G4 B4 D5 - - .'],
  ['D7 D7',  'C5 - . A4 C5 - . A4'],
  ['D7 D7',  'C5 A4 F#4 A4 D4 - - .'],
  ['G G',    'G4 - - G4 B4 A4 G4 -'],
  ['D7 D7',  'G4 F#4 F#4 - A4 C5 F#4 -'],
  ['G G',    'A4 G4 G4 - B4 A4 G4 -'],
  ['D7 D7',  'G4 F#4 F#4 - A4 C5 F#4 -'],
  ['G D7',   'G4 - F#4 E4 F#4 G4 A4 -'],
  ['G D7',   'B4 - B4 C5 B4 C5 D5 -'],
  ['G C',    'D5 - - . E5 - - .'],
  ['Am G',   'C5 - C5 - B4 - B4 -'],
  ['D7 D7',  'A4 - A4 G4 F#4 E4 F#4 -'],
  ['G G',    'G4 - A4 - B4 - - .'],
  ['G C',    'D5 - - . E5 - - .'],
  ['Am G',   'D5 C5 C5 C5 C5 B4 B4 B4'],
  ['D7 D7',  'B4 A4 A4 A4 G4 F#4 E4 F#4'],
  ['G G',    'G4 - - . D4 G4 B4 D5'],
  ['D7 D7',  'C5 A4 F#4 D4 F#4 A4 C5 F#5'],
  ['G G',    'G5 - . D5 G5 - - .']
];

const march = [
  ['Bm Bm',  'B3 C#4 D4 E4 F#4 D4 F#4 -'],
  ['C# C',   'F4 C#4 F4 - E4 C4 E4 -'],
  ['Bm Bm',  'B3 C#4 D4 E4 F#4 D4 F#4 B4'],
  ['D D',    'A4 F#4 D4 F#4 A4 - - .'],
  ['Bm Bm',  'B3 C#4 D4 E4 F#4 D4 F#4 -'],
  ['C# C',   'F4 C#4 F4 - E4 C4 E4 -'],
  ['Bm Bm',  'B3 C#4 D4 E4 F#4 D4 F#4 B4'],
  ['F# Bm',  'A#4 F#4 D4 F#4 B4 - - .']
];
const grieg = [
  ...march,
  ['F# F#',  'F#3 G#3 A#3 B3 C#4 A#3 C#4 -'],
  ['Bm F#',  'D4 B3 D4 - C#4 A#3 C#4 -'],
  ['F# F#',  'F#3 G#3 A#3 B3 C#4 A#3 C#4 F#4'],
  ['Bm Bm',  'G4 D4 B3 D4 G4 - - .'],
  ['F# F#',  'F#3 G#3 A#3 B3 C#4 A#3 C#4 -'],
  ['Bm F#',  'D4 B3 D4 - C#4 A#3 C#4 -'],
  ['Em Bm',  'E4 D4 C#4 B3 D4 C#4 B3 A3'],
  ['F# F#',  'G3 F#3 F#3 . F#3 . F#3 .'],
  ...march,
  ['Bm F#',  'B3 D4 F#4 B4 A#4 F#4 C#4 A#3'],
  ['Bm Bm',  'B3 . B3 . B3 - - .']
];

const beethoven = [
  ['D A',  'F#4 - F#4 - G4 - A4 -'],
  ['D A',  'A4 - G4 - F#4 - E4 -'],
  ['D Em', 'D4 - D4 - E4 - F#4 -'],
  ['D A',  'F#4 - - E4 E4 - - .'],
  ['D A',  'F#4 - F#4 - G4 - A4 -'],
  ['D A',  'A4 - G4 - F#4 - E4 -'],
  ['Bm Em','D4 - D4 - E4 - F#4 -'],
  ['A D',  'E4 - - D4 D4 - - .'],
  ['A D',  'E4 - E4 - F#4 - D4 -'],
  ['A D',  'E4 - F#4 G4 F#4 - D4 -'],
  ['A Bm', 'E4 - F#4 G4 F#4 - E4 -'],
  ['Em A', 'D4 - E4 - A3 - - .'],
  ['D A',  'F#4 - F#4 - G4 - A4 -'],
  ['D A',  'A4 - G4 - F#4 - E4 -'],
  ['Bm G', 'D4 - D4 - E4 - F#4 -'],
  ['A D',  'E4 - - D4 D4 - - -']
];

const harmony = {
  G:[43,50,55,59], D:[38,45,50,54], D7:[38,48,54,57],
  C:[36,43,52,55], Am:[33,40,48,52], A:[33,40,49,52],
  Bm:[35,42,50,54], Em:[40,47,52,55],
  'C#':[37,44,49,53], 'F#':[42,49,54,58]
};
const pitch = note => 12*(Number(note.at(-1))+1)
  + [0,2,4,5,7,9,11]['CDEFGAB'.indexOf(note[0])] + Number(note.includes('#'));

// Each piece has its own articulation, accompaniment and dynamics.
const parts = {
  mozart: {
    bars: mozart,
    tempo: bar => bar < 18 ? 138 : 128,
    play(hit, bar, i, key, hold, chord) {
      // A clipped unison fanfare gives way to a nimble second pulse voice.
      if (key) hit(0,key,hold*.81,.094);
      if (bar < 4) {
        if (key) hit(2,key-24,hold*.69,.112);
        if (i===0 || i===4) hit(1,chord[3],.8,.046);
        return;
      }
      if (i%2===0) hit(2,chord[i%4===0 ? 0 : 1],1.32,.092);
      if (bar===19) return;
      hit(1,chord[[1,3,2,3][i%4]]+12,.95,.046);
      if (bar>=8 && i%2) hit(1,chord[2]+12,.42,.032,.5);
      if (i===2 || i===6) hit(3,1,.42,.044);
    }
  },
  grieg: {
    bars: grieg,
    tempo: bar => 104+3*bar,
    play(hit, bar, i, key, hold, chord) {
      // The march starts low. Raise it an octave and tighten the snare
      // as the last statement accelerates.
      const force = bar/25;
      const up = bar>=16 ? 12 : 0;
      if (key) hit(0,key+up,hold*.69,.076+.029*force);
      if (i%2===0) hit(2,chord[i%4===0 ? 0 : 1],1.14,.082+.04*force);
      if (bar>=4 && i%2===1) hit(1,chord[3],1,.05);
      if (bar>=8 && i%4===2) hit(3,1,.78,.074);
      if (bar>=16) {
        if (key) hit(1,key,hold*.9,.045);
        hit(3,1,.25,.037,.5);
      }
    }
  },
  beethoven: {
    bars: beethoven,
    tempo: bar => bar===15 ? 96 : 116,
    play(hit, bar, i, key, hold, chord) {
      // Start with a rounder pulse, then add a small broken-chord part.
      if (key) hit(0,key,hold*.94,.072,0,.375);
      if (i%4===0) hit(2,chord[0],3.76,.094);
      if (bar<4) {
        if (i%2===1) hit(1,chord[2],1.1,.036);
        return;
      }
      hit(1,chord[[1,2,3,2][i%4]]+12,1.22,.047);
      if (bar>=12 && key) hit(0,key+12,hold*.83,.026);
      if (bar>=8 && i%4===2) hit(3,1,.57,.042);
    }
  }
};

// Render one track at a time. Frame boundaries follow the tempo map,
// including Grieg's accelerando. The final rest separates repeated tracks.
export function arrange(ctx, id) {
  const {bars,tempo,play} = parts[id];
  const beats = bars.map((_,bar)=>Math.round(rate*30/tempo(bar)));
  const length = beats.reduce((n,beat)=>n+beat*8,0);
  const {voice,buffer} = chip(ctx,length+Math.round(.65*rate));
  let offset = 0;
  for (const [bar,[symbols,melody]] of bars.entries()) {
    const chords = symbols.split(' ').map(name=>harmony[name]);
    const notes = melody.split(' ');
    const beat = beats[bar];
    const hit = (channel,key,duration,volume,delay=0,duty=.25) =>
      voice(offset+Math.round(beat*delay),channel,key,Math.round(duration*beat),volume,duty);
    for (let i=0;i<8;i++) {
      const key = notes[i]==='-' || notes[i]==='.' ? 0 : pitch(notes[i]);
      let hold=1;
      while (notes[i+hold]==='-') hold++;
      play(hit,bar,i,key,hold,chords[i>>2]);
      offset += beat;
    }
  }
  return buffer;
}
