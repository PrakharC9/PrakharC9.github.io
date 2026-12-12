// Only local commands and links from the project list. Input stays in this tab.
import { tunnel } from './tunnel.js';
import { music } from './music.js';
import { stopTunes } from './tunes.js';

const terminal = document.querySelector('#terminal');
const projects = JSON.parse(terminal.dataset.projects);
const output = terminal.querySelector('.output');
const prompt = terminal.querySelector('input');
const history = terminal.querySelector('.history');
const previous = [];
let cursor = 0;

function openTerminal() {
  terminal.showModal();
  prompt.focus({preventScroll:true});
}
function write(text, className='') {
  const row = document.createElement('div');
  row.className = className;
  row.textContent = text;
  output.appendChild(row);
  return row;
}
function commandLink(row, name) {
  const key = document.createElement('button');
  key.type = 'button';
  key.textContent = name;
  key.dataset.run = name;
  row.append(key);
}
function link(row, text, href) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  row.append(a);
  return a;
}

const scenes = {
  tunnel: 'a lost demo',
  pine: 'the pine in plain text',
  landscape: 'the lake beyond the pine',
  quine: 'a poem that writes itself',
  '4k': 'passage',
  music: 'night crossing · 8-bit'
};

const poems = {
  quine: scenes.quine,
  hills: 'recursion',
  memory: 'one stone, rule 90',
  between: 'at the water’s edge',
  dawn: 'a poem that erases itself'
};
const shores = ['landscape','cabin','still'];
// A trip on the boat leaves it on the lake for the next visit in this tab.
let sailed = false;

function isScene(name) {
  return name==='stars' || Object.hasOwn(scenes,name) || Object.hasOwn(poems,name) || shores.includes(name);
}

// A second native dialog leaves the prompt, selection and scrollback intact.
async function visit(name,arg) {
  const id = shores.includes(name) ? 'landscape' : name==='4k' ? 'passage' : name;
  const scene = document.getElementById(id) || document.getElementById('folio');
  if (scene.open) return;
  let scroll = history.scrollTop;
  const controller = new AbortController();
  const {signal} = controller;
  let dispose;
  scene.showModal();
  const exit = () => scene.close();
  const cleanup = () => {
    controller.abort();
    dispose?.();
    history.scrollTop = scroll;
  };
  scene.addEventListener('close',cleanup,{once:true});
  scene.querySelector('button[autofocus]').onclick = exit;
  window.addEventListener('pagehide',exit,{signal});
  try {
    if (name==='stars') {
      const {observatory} = await import('./stars.js');
      if (scene.open && !signal.aborted) dispose = observatory(scene,arg==='still',signal);
    } else if (name==='4k') {
      const {passage} = await import('./passage.js');
      if (scene.open && !signal.aborted) {
        stopTunes();
        dispose = passage(scene.querySelector('canvas'),scene.querySelector('.play-score'));
        sailed = true;
      }
    } else if (scene.id==='folio') {
      const {openPoem} = await import('./poems.js');
      if (scene.open && !signal.aborted) dispose = openPoem(scene,name);
    } else if (name === 'pine') {
      const drawing = scene.querySelector('.drawing');
      if (!drawing.textContent) {
        const response = await fetch(terminal.dataset.pine,{signal});
        if (!response.ok) throw Error();
        drawing.textContent = (await response.text()).trimEnd();
      }
    } else if (name === 'music') {
      stopTunes();
      dispose = music(scene, signal);
    } else if (scene.id === 'landscape' || name === 'tunnel') {
      const canvas = scene.querySelector('canvas');
      if (scene.id==='landscape') {
        const labels = {landscape:'A mountain lake at night', still:'A pine and its reflection', cabin:'The lake through the cabin window'};
        scene.setAttribute('aria-label',labels[name]);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error();
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const [render,frame] = await Promise.all([
        name === 'tunnel' ? tunnel : import('./landscape.js').then(m=>m.landscape),
        name === 'cabin' ? import('./cabin.js').then(m=>m.cabin) : undefined
      ]);
      if (scene.open && !signal.aborted) {
        const crossing = name==='landscape' && (sailed || Math.random()<1/16);
        dispose = render(canvas,ctx,name,frame,crossing);
        if (crossing) sailed=false;
      }
    }
  } catch {
    if (signal.aborted || !scene.open) return;
    exit();
    if (!terminal.open) openTerminal();
    write(name + ' is unavailable in this browser.');
    scroll = history.scrollHeight;
  }
}

function menu(entries) {
  for (const [cmd, desc] of entries) {
    const row = write('');
    commandLink(row,cmd);
    row.append(' '.repeat(10-cmd.length)+desc);
    if (cmd==='4k') {
      row.append(' · ');
      link(row,'save','/media/passage.html').download='passage.html';
    }
  }
}

function run(text) {
  const input = text.trim().toLowerCase();
  prompt.value = '';
  if (!input) return;
  previous.push(input);
  cursor = previous.length;
  write('> '+input,'typed');
  const [verb,arg] = input.split(/\s+/);
  if (isScene(verb)) {
    history.scrollTop = history.scrollHeight;
    visit(verb,arg);
    return;
  }
  switch (verb) {
    case 'help':
      menu([
        ['ls','projects'],['whoami','about Prakhar'],['contact','email'],
        ['gallery','the demo disk'],['tunnel',scenes.tunnel],['music',scenes.music],
        ['hint','a clue'],['clear','clear screen'],['exit','close terminal']
      ]);
      break;
    case 'ls':
      for (const project of projects) {
        const row = write('');
        link(row,project.slug,project.url);
        row.append('  '+project.title);
      }
      write('Try open robot-learning');
      break;
    case 'open': {
      const project = projects.find(item=>item.slug===arg);
      if (project) { terminal.close(); location.assign(project.url); return; }
      write('Use ls to see project names.');
      break;
    }
    case 'whoami':
      write('Prakhar Choudhary\nMScAC in AI at the University of Toronto.\nWorld models, robot learning and voice agents.');
      link(write(''),'More about me','/#about');
      break;
    case 'contact':
      link(write(''),'prakharchoudhary09@gmail.com','mailto:prakharchoudhary09@gmail.com');
      break;
    case 'gallery':
      menu([...Object.entries(scenes),['poems','leaves from the cabin']]);
      break;
    case 'poems':
      menu(Object.entries(poems));
      break;
    case 'hint':
      link(write(''),'Something grows in the research flask.','/#research');
      write('Three little scores. Two pines and a mountain.');
      menu([['cabin','a light across the lake'], ['still','when the wind dies'], ['stars','Toronto at midnight']]);
      link(write(''),'Take the robot all the way to step 250.','/work/world-models/#step');
      break;
    case 'clear':
      output.replaceChildren();
      terminal.querySelectorAll('.hello, .history > p').forEach(el=>{ el.hidden=true; });
      break;
    case 'exit':
      terminal.close();
      return;
    default:
      commandLink(write('Unknown command. Try '),'help');
  }
  history.scrollTop = history.scrollHeight;
}
terminal.querySelector('form').onsubmit = event=>{
  event.preventDefault();
  run(prompt.value);
};
prompt.onkeydown = event=>{
  if (event.key!=='ArrowUp' && event.key!=='ArrowDown') return;
  event.preventDefault();
  cursor = Math.min(previous.length, Math.max(0,cursor+(event.key==='ArrowUp'?-1:1)));
  prompt.value = previous[cursor] || '';
};
terminal.onclick = event=>{
  const key=event.target.closest('[data-run]');
  if (key) {
    if (isScene(key.dataset.run)) visit(key.dataset.run);
    else run(key.dataset.run);
    if (!key.isConnected) prompt.focus({preventScroll:true});
  }
  if (event.target.closest('a:not([download]), .close')) terminal.close();
  if (event.target===terminal) {
    const r=terminal.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) terminal.close();
  }
};
const launcher = document.querySelector('[data-terminal]');
const supported = typeof terminal.showModal === 'function';
launcher.hidden = !supported;
launcher.onclick = openTerminal;

const sequence=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let progress=0;
document.addEventListener('keydown',event=>{
  if (!supported || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.isComposing ||
      event.target.closest('input, textarea, [contenteditable], dialog')) return;
  if (event.key==='\u0060') {
    event.preventDefault();
    openTerminal();
    return;
  }
  progress=sequence[progress]===event.key ? progress+1 : Number(event.key===sequence[0]);
  if (progress===sequence.length) {
    progress=0;
    visit('tunnel');
  }
});
