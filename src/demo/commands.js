// Only local commands and links from the project list. Input stays in this tab.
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
  document.dispatchEvent(new Event('console-visibility'));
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

function run(text) {
  const input = text.trim().toLowerCase();
  prompt.value = '';
  if (!input) return;
  previous.push(input);
  cursor = previous.length;
  write('> '+input,'typed');
  const [verb,arg] = input.split(/\s+/);
  switch (verb) {
    case 'help':
      for (const [cmd, desc] of [
        ['ls','project directory'],['whoami','about Prakhar'],['contact','email address'],
        ['gallery','the original cover art'],['tunnel','a lost demo'],
        ['hint','a clue'],['clear','wipe the screen'],['exit','return to the site']
      ]) {
        const row = write('');
        commandLink(row,cmd);
        row.append(' '.repeat(10-cmd.length)+desc);
      }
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
    case 'gallery': {
      write('From the first demo disk. Four project illustrations.');
      const gallery = write('','gallery');
      for (const item of projects.filter(item=>item.archive)) {
        const image = new Image(660,320);
        image.alt = item.title;
        image.src = '/media/'+item.slug+'.svg';
        link(gallery,'',image.src).append(image);
      }
      link(write(''),'The original landscape','/media/dusk.webp');
      break;
    }
    case 'hint':
      link(write(''),'Something grows in the research flask.','/#research');
      link(write(''),'Take the robot all the way to step 250.','/work/world-models/#step');
      break;
    case 'tunnel':
      visitTunnel();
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
    run(key.dataset.run);
    if (!key.isConnected) prompt.focus({preventScroll:true});
  }
  if (event.target.closest('a, .close')) terminal.close();
  if (event.target===terminal) {
    const r=terminal.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) terminal.close();
  }
};
terminal.onclose=()=>document.dispatchEvent(new Event('console-visibility'));
document.querySelector('[data-terminal]').onclick=openTerminal;

const sequence=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let progress=0;
document.addEventListener('keydown',event=>{
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.isComposing ||
      event.target.closest('input, textarea, [contenteditable], dialog')) return;
  if (event.key==='\u0060') {
    event.preventDefault();
    openTerminal();
    return;
  }
  progress=sequence[progress]===event.key ? progress+1 : Number(event.key===sequence[0]);
  if (progress===sequence.length) {
    progress=0;
    visitTunnel();
  }
});
