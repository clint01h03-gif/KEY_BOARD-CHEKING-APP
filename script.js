const layout = [
  [{c:'Esc',k:'Escape'},{c:'F1'},{c:'F2'},{c:'F3'},{c:'F4'},{c:'F5'},{c:'F6'},{c:'F7'},{c:'F8'},{c:'F9'},{c:'F10'},{c:'F11'},{c:'F12'}],
  [{c:'`'},{c:'1'},{c:'2'},{c:'3'},{c:'4'},{c:'5'},{c:'6'},{c:'7'},{c:'8'},{c:'9'},{c:'0'},{c:'-'},{c:'='},{c:'Backspace',cls:'wider'}],
  [{c:'Tab',cls:'wide'},{c:'Q'},{c:'W'},{c:'E'},{c:'R'},{c:'T'},{c:'Y'},{c:'U'},{c:'I'},{c:'O'},{c:'P'},{c:'['},{c:']'},{c:'\\\\'}],
  [{c:'Caps',k:'CapsLock',cls:'wide'},{c:'A'},{c:'S'},{c:'D'},{c:'F'},{c:'G'},{c:'H'},{c:'J'},{c:'K'},{c:'L'},{c:';'},{c:"'"},{c:'Enter',cls:'wider'}],
  [{c:'Shift',k:'ShiftLeft',cls:'wider'},{c:'Z'},{c:'X'},{c:'C'},{c:'V'},{c:'B'},{c:'N'},{c:'M'},{c:','},{c:'.'},{c:'/'},{c:'Shift',k:'ShiftRight',cls:'wider'}],
  [{c:'Ctrl',k:'ControlLeft',cls:'wide'},{c:'Win',k:'MetaLeft',cls:'tiny'},{c:'Alt',k:'AltLeft',cls:'tiny'},{c:'Space',k:'Space',cls:'space'},{c:'Alt',k:'AltRight',cls:'tiny'},{c:'Win',k:'MetaRight',cls:'tiny'},{c:'Ctrl',k:'ControlRight',cls:'wide'}],
  [{c:'←',k:'ArrowLeft'},{c:'↑',k:'ArrowUp'},{c:'↓',k:'ArrowDown'},{c:'→',k:'ArrowRight'}]
];

const keyMap = {}; // code -> DOM element
const testedCodes = new Set();
const board = document.getElementById('keyboard');

layout.forEach(row => {
  const rowDiv = document.createElement('div');
  rowDiv.className = 'row';
  row.forEach(item => {
    const div = document.createElement('div');
    let code = item.k || guessCode(item.c);
    div.className = 'key' + (item.cls ? ' ' + item.cls : '');
    div.textContent = item.c;
    div.dataset.code = code;
    keyMap[code] = div;
    rowDiv.appendChild(div);
  });
  board.appendChild(rowDiv);
});

function guessCode(label) {
  if (/^[A-Z]$/.test(label)) return 'Key' + label;
  if (/^[0-9]$/.test(label)) return 'Digit' + label;
  const map = {
    '`':'Backquote', '-':'Minus', '=':'Equal', '[':'BracketLeft', ']':'BracketRight',
    '\\':'Backslash', ';':'Semicolon', "'":'Quote', ',':'Comma', '.':'Period', '/':'Slash',
    'F1':'F1','F2':'F2','F3':'F3','F4':'F4','F5':'F5','F6':'F6','F7':'F7','F8':'F8','F9':'F9','F10':'F10','F11':'F11','F12':'F12'
  };
  return map[label] || label;
}

document.getElementById('totalCount').textContent = Object.keys(keyMap).length;

window.addEventListener('keydown', (e) => {
  const el = keyMap[e.code];
  document.getElementById('lastKeyName').textContent = e.key === ' ' ? 'Space' : e.key;
  document.getElementById('lastKeyCode').textContent = 'code: ' + e.code;
  if (el) {
    el.classList.add('pressed');
    if (!testedCodes.has(e.code)) {
      testedCodes.add(e.code);
      document.getElementById('testedCount').textContent = testedCodes.size;
    }
  }
  if (e.code !== 'F5' && e.code !== 'F11' && e.code !== 'F12') e.preventDefault();
}, true);

window.addEventListener('keyup', (e) => {
  const el = keyMap[e.code];
  if (el) el.classList.remove('pressed');
});

function resetKeys() {
  testedCodes.clear();
  document.getElementById('testedCount').textContent = 0;
  document.querySelectorAll('.key').forEach(k => k.classList.remove('pressed'));
  document.getElementById('lastKeyName').textContent = 'Press a key...';
  document.getElementById('lastKeyCode').textContent = '\u00A0';
}

function testAll() {
  document.querySelectorAll('.key').forEach(k => {
    k.classList.add('pressed');
    testedCodes.add(k.dataset.code);
  });
  document.getElementById('testedCount').textContent = testedCodes.size;
  setTimeout(() => {
    document.querySelectorAll('.key').forEach(k => k.classList.remove('pressed'));
  }, 600);
}

// ---- Auto Check: goes key by key automatically and marks tested ----
let autoRunning = false;
function autoCheck() {
  if (autoRunning) return;
  autoRunning = true;
  const allKeys = Array.from(document.querySelectorAll('.key'));
  let i = 0;
  function step() {
    if (i > 0) allKeys[i - 1].classList.remove('pressed');
    if (i >= allKeys.length) {
      autoRunning = false;
      generateReport();
      return;
    }
    const el = allKeys[i];
    el.classList.add('pressed');
    testedCodes.add(el.dataset.code);
    document.getElementById('testedCount').textContent = testedCodes.size;
    document.getElementById('lastKeyName').textContent = el.textContent;
    document.getElementById('lastKeyCode').textContent = 'code: ' + el.dataset.code;
    i++;
    setTimeout(step, 60);
  }
  step();
}

// ---- Report generation ----
function generateReport() {
  const allKeys = Array.from(document.querySelectorAll('.key'));
  const total = allKeys.length;
  const testedNum = testedCodes.size;
  const untested = allKeys.filter(k => !testedCodes.has(k.dataset.code));

  const meta = document.getElementById('reportMeta');
  meta.innerHTML =
    '<div class="row-r"><span>Date</span><span>' + new Date().toLocaleString() + '</span></div>' +
    '<div class="row-r"><span>Total Keys</span><span>' + total + '</span></div>' +
    '<div class="row-r"><span>Tested (Working)</span><span class="ok">' + testedNum + '</span></div>' +
    '<div class="row-r"><span>Not Tested</span><span class="bad">' + untested.length + '</span></div>';

  const list = document.getElementById('reportList');
  if (untested.length === 0) {
    list.innerHTML = '<p class="ok">All keys have been tested. ✅</p>';
  } else {
    list.innerHTML = '<p><strong>Untested / Not Working Keys:</strong></p><p class="bad">' +
      untested.map(k => k.textContent.trim()).join(', ') + '</p>';
  }

  document.getElementById('reportBox').style.display = 'block';
  document.getElementById('reportBox').scrollIntoView({ behavior: 'smooth' });
}

function printReport() {
  generateReport();
  setTimeout(() => window.print(), 200);
}
