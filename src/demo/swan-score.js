// P. I. Tchaikovsky, Le Lac des cygnes, Op. 20a, I. Scène.
// Reduced from Eduard Langer's four-hand score, P. Jurgenson, Moscow,
// 1900, plate 25805a, pp. 2–7 (IMSLP #105426, public domain).
// The two players trade the theme. Keep both statements in their own
// registers. Thin the octave doublings and soften the repeated chords.

export const scene = [];

// The melody pairs MIDI pitches with durations in quarter notes (0 = rest).
// The second list gives the bass changes, evenly spaced within the bar.
function bar(tempo, level, melody, roots, voice='reed') {
  const notes = [];
  const note = (part, beat, key, length, weight=1) => {
    if (key) notes.push({part, beat, key, length, weight:weight*level});
  };
  let beat=0;
  for (let i=0;i<melody.length;i+=2) {
    note(voice,beat,melody[i],melody[i+1]);
    beat+=melody[i+1];
  }
  roots.forEach((key,i)=>note('bass',i*4/roots.length,key,4/roots.length));
  scene.push({seconds:240/tempo, notes});
  return note;
}

// A tremolo alternates between the voices of a chord. Keep it behind
// the melody, with a light accent at the start of each beat.
function shimmer(play, groups, level=1) {
  const span=4/groups.length;
  groups.forEach((chord,i)=>{
    if (!chord.length) return;
    const speed=chord.length===2 || chord.length===4 ? 8 : 4;
    for (let n=0;n<span*speed;n++) {
      const key=chord[n%chord.length];
      play('pulse',i*span+n/speed,key,1.48/speed,level*(n%speed===0 ? 1 : .72));
    }
  });
}

function broken(play, beat, span, keys, level=1) {
  const step=span/keys.length;
  keys.forEach((key,i)=>play('pluck',beat+i*step,key,step,level));
}

// Moderato, bars 1–9. The first player enters only after a full bar.
const up=[78,2,71,.5,73,.5,74,.5,76,.5];
const call=[78,1.5,74,.5,78,1.5,74,.5];
const turn=[78,1.5,71,.5,74,.5,71,.5,67,.5,74,.5];
const answer=[71,2.5,76,.5,74,.5,73,.5];
const minor=[59,66,62,66];
const harmonies=[
  [minor],
  [minor,[59,67,64,67]],
  [minor],
  [minor,minor,[59,65,59,64],[59,64,58,64]],
  [[59,66,62,66],[59,67,64,67],[59,69,66,69],[59,67,64,67]],
  [minor,minor,[59,65],[59,64]],
  [[59,62],[56,59],[54,61,58,61],[54,62,59,62]],
  [[54,64,58,64],[54,62,59,62],[53,62,59,62],[52,64,58,64]],
  [[54,62,59,62],[59,66,62,66],[],[]],
];
const opening=[
  [[],[]], [up,[35]], [call,[]], [turn,[0,44,43,42]],
  [answer,[35]], [up,[0,45,44,43]], [call,[42,42,40,38]],
  [turn,[49,49,47,45,44,44,43,42]], [[71,2,0,1,71,1],[35,47]],
];
for (const [i,[melody,bass]] of opening.entries()) {
  const play=bar(86.4,[.86,.82,.79,.81,.83,.85,.78,.85,.72][i],melody,bass);
  shimmer(play,harmonies[i],i===0 ? 1.6 : 1);
  if (i===0) play('pedal',0,59,4,.85);
  if (i===8) broken(play,2,1,[59,62,66]);
}

// Bars 10–18. The answering triplets pass from one hand to the other.
const rise=[73,1,74,1,76,1,78,.5,79,.5];
const crest=[81,1.5,79,.5,78,1,79,.5,81,.5];
const higher=[83,1.5,81,.5,79,1,81,.5,83,.5];
const third=1/3;
const bridge=[
  [rise,[45,43],[0,62,64,69,64,62,0,62,64,69,64,62]],
  [crest,[42],[0,57,62,66,69,74,69,0,0,0,0,0]],
  [higher,[40],[52,59,64,67,71,76,71,0,0,0,0,0]],
  [[85,1.5,83,.5,78,1,74,third,73,third,71,third],[37,42],[49,56,61,65,68,73,69,0,0,64,0,0]],
  [rise,[43,42],[0,62,64,69,64,62,0,62,64,69,64,62]],
  [crest,[42],[0,57,62,66,69,74,69,0,0,0,0,0]],
  [higher,[40,38],[52,59,64,67,71,76,71,0,0,67,71,77]],
  [[84,1.5,79,.5,76,1,79,.5,84,.5],[36,34],[48,52,55,60,64,67,72,76]],
  [[85,1.5,80,.5,85,1.5,78,.5],[44,42],[56,61,68,73,58,61,70,73]],
];
for (const [i,[melody,bass,keys]] of bridge.entries()) {
  const play=bar(86.4,[.84,.91,.97,.92,.79,.87,.99,1.13,1.18][i],melody,bass);
  broken(play,0,4,keys);
  if(i===8) shimmer(play,[[61,68,65,73],[58,70,64,73]]);
}

// Bars 19–26. At 0:50 the same phrase comes back two octaves lower.
const low=(line,down)=>line.map((n,i)=>i%2 || !n ? n : n-down);
for (const [i,melody] of [up,call,turn,answer,up,call,turn,[71,2,0,1,71,1]].entries()) {
  const play=bar(92,1.12,low(melody,24),[35],'horn');
  play('pedal',0,47,4);
  if (!i) play('reed',0,83,.85,.74);
  if (i===7) {
    broken(play,0,2,[35,40,43,47,52,55,59,64],1.18);
    broken(play,2,2,[59,64,59,55,52,47,43,40],1.18);
  } else {
    const high=[83,78,81,78];
    const upper=[[71,74,67,76],[76,71,74,71],[76,71,74,71],[74,66,76,71],
      [74,66,76,71],[71,66,74,66],[76,71,74,71]][i];
    shimmer(play,[upper],.81);
    if (i>=2) shimmer(play,[i===2||i===6 ? [83,78,79,74,82,76] : high],.44);
  }
}

// Bars 27–33. The second player takes the rising phrase.
const lower=[
  [low(rise,12),[45,43],[64,69,73,76]],
  [low(crest,12),[42],[66,69,73,78]],
  [low(higher,12),[40,38],[71,74,78,83]],
  [[73,1.5,71,.5,70,.5,62,.5,61,.5,59,.5],[37,42],[70,73,78,82]],
];
for (let i=0;i<7;i++) {
  const [melody,bass,keys]=lower[i%4];
  const play=bar(94,[.87,.91,.93,1.01,.86,.96,1.1][i],melody,bass,'horn');
  shimmer(play,[[keys[0],keys[2],keys[1],keys[3]]],1.12);
}

// Bars 34–47. Triplets tighten into the Più mosso. Fold the uppermost
// piano octaves down so the pulse harmonics stay out of the way.
const tension=[
  [[84,2,83,2],[36,40],[60,67,76,60,67,76,59,67,76,59,67,76]],
  [[82,2,83,2],[42,40],[58,66,73,58,66,73,59,67,76,59,67,76]],
];
for (let i=0;i<4;i++) {
  const [melody,bass,triplets]=tension[i%2];
  const play=bar(98,1.05+i*.04,melody,bass);
  broken(play,0,4,triplets,.72);
  play('horn',0,i%2?49:55,2,.61);
  play('horn',2,55,2,.61);
}
const surge=[
  [[84,4],[36],[72,67,72,72,67,72]],
  [[83,2,82,third*4,78,third*2],[30,42],[66,71,74,70,73,78]],
  [[84,4],[36],[72,67,72,72,67,72]],
  [[83,2,82,third*4,78,third*2],[30,42],[66,71,74,70,73,78]],
  [[84,4],[36],[72,67,72,72,67,72]],
  [[85,third*10,85,third*2],[47,40,47,47,40,47],[59,54,59,59,54,59]],
  [[86,third*2,82,third*2,86,third*2,86,third*2,82,third*2,86,third*2],[46],[62,58,62,62,58,62]],
  [[86,third*10,85,third*2],[31,43],[55,62,67,67,62,67]],
  [[],[42,30],[86,86,85,86,86,85]],
  [[],[42,30],[86,86,85,86,86,85]],
];
for (const [i,[melody,bass,keys]] of surge.entries()) {
  const play=bar([96,96,98,98,100,100,102,104,110,117][i],1.08,melody,bass);
  broken(play,0,4,keys,1.08);
  if(i>=8) {
    keys.forEach((k,j)=>play('reed',j*2/3,k-12,.64));
    play('horn',0,58,3.8,.84);
  } else {
    const root=[48,54,48,54,48,58,58,55][i];
    play('horn',0,root,3.8,.86);
    play('pedal',0,[64,66,64,66,64,64,65,70][i],4);
  }
}

// Bars 48–52. The parts cross in descending octaves, then answer in unison.
for (const [i,keys] of [[90,88,85,82],[78,76,73,70]].entries()) {
  const play=bar(127,1.18,[],[]);
  keys.forEach((key,j)=>{
    play('horn',j,key-24,.65);
    play('pluck',j,key-12,.68,1.25);
    play('reed',j+.5,key,.47);
  });
}
for (const keys of [[66,76,73,70],[66,64,62,61]]) {
  const play=bar(127,1.2,[],[]);
  keys.forEach((key,i)=>{
    play('horn',i,key-12,.86);
    play('bass',i,key-24,.86);
  });
}
{
  const play=bar(121,1.22,[],[35]);
  for(const key of [47,54,59,62,66,71]) play('pedal',0,key,4,1.2);
  shimmer(play,[minor]);
}

// Bars 53–70. The octave figures recede until only the opening shimmer
// and the low notes remain. The last chord releases into a fermata.
const climb=[71,1,73,1,74,1,76,1], sigh=[78,3,74,1];
const tail=[climb,sigh,sigh,[78,2,74,2],[71,2,66,2],[74,2,71,2],[66,2,62,2],
  [78,4],climb,sigh,sigh,[],[],[],[],[],[],[]];
for (const [i,line] of tail.entries()) {
  const level=[1.15,1.12,1.04,1.16,1.08,1.05,.99,.92,.83,.8,.76,.69,.65,.6,.54,.5,.44,.56][i];
  const tempo=[120,120,118,118,116,116,114,110,108,106,104,102,100,98,96,94,90,82][i];
  const play=bar(tempo,level,line,[]);
  if (i<7) {
    if(i<3) {
      let beat=0;
      for(let j=0;j<line.length;j+=2) {
        play('horn',beat,line[j]-12,line[j+1],.8);
        beat+=line[j+1];
      }
    } else for(const beat of [1,3]) {
      play('bass',beat,35,.68);
      play('pedal',beat,54,.78,1.22);
    }
    const keys=[];
    for(let j=0;j<line.length;j+=2) {
      for(let k=0;k<line[j+1];k++) keys.push([line[j],line[j]+12]);
    }
    shimmer(play,keys,.92);
  } else if (i<17) {
    shimmer(play,[minor],1.25);
    if(i===11) play('bass',0,42,4);
    if(i===12) [35,37,38,40].forEach((key,j)=>play('bass',j,key,1));
    if(i===13 || i===14) {
      play('bass',0,42,3);
      play('bass',3,38,1);
    }
    if(i>=15) play('bass',0,35,.65);
    if(i===16) play('bass',2,35,.65);
  } else {
    play('bass',0,35,.54);
    for (const key of [47,54,59,62,66]) play('pluck',0,key,.6,.7);
  }
}
