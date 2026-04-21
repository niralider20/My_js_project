/* ---- TABS ---- */
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab + '-panel').classList.add('active');
  });
});

/* ======================================================
   CALCULATOR
====================================================== */
let expr = '', done = false;

function cIn(v) {
  if (done) { expr = ''; done = false; }
  expr += v;
  document.getElementById('calc-expr').textContent = expr.replace(/\*/g, '×').replace(/\//g, '÷');
}

function cClear() {
  expr = ''; done = false;
  document.getElementById('calc-expr').innerHTML = '&nbsp;';
  document.getElementById('calc-num').textContent = '0';
}

function cDel() {
  if (done) return;
  expr = expr.slice(0, -1);
  document.getElementById('calc-expr').textContent = expr.replace(/\*/g, '×').replace(/\//g, '÷') || '\u00a0';
}

function cEq() {
  try {
    let res = Function('"use strict";return(' + expr + ')')();
    res = Math.round(res * 1e10) / 1e10;
    document.getElementById('calc-expr').textContent = expr.replace(/\*/g, '×').replace(/\//g, '÷') + ' =';
    document.getElementById('calc-num').textContent = res;
    expr = String(res);
    done = true;
  } catch {
    document.getElementById('calc-num').textContent = 'Error';
    expr = ''; done = false;
  }
}

/* ======================================================
   QUIZ
====================================================== */
const questions = [
  { q: "JavaScript mein variable declare karne ke liye kaun sa keyword use hota hai?", opts: ["int", "var", "string", "float"], ans: 1 },
  { q: "typeof null kya return karta hai?", opts: ["null", "undefined", "object", "number"], ans: 2 },
  { q: "Strict equality check ke liye kaun sa operator use hota hai?", opts: ["=", "==", "===", "!=="], ans: 2 },
  { q: "Console mein output print karne ka sahi tarika kya hai?", opts: ["print()", "log()", "console.log()", "echo()"], ans: 2 },
  { q: "Ek sahi variable name kaun sa hai?", opts: ["1name", "@name", "_myName", "#name"], ans: 2 },
  { q: "Array mein values add karne ke liye kaun sa method use hota hai?", opts: ["add()", "push()", "insert()", "append()"], ans: 1 },
  { q: "NaN ka matlab kya hota hai?", opts: ["Not a Name", "Not a Number", "New Array Node", "None above"], ans: 1 },
  { q: "HTML mein JavaScript file kaise link karte hain?", opts: ["<js>", "<link>", "<script src=''>", "<style>"], ans: 2 },
];

let qIdx = 0, qScore = 0;

function qStart() {
  qIdx = 0; qScore = 0;
  document.getElementById('q-active').style.display = 'block';
  document.getElementById('q-result').style.display = 'none';
  document.getElementById('q-score-live').textContent = 0;
  qRender();
}

function qRender() {
  const q = questions[qIdx];
  const pct = (qIdx / questions.length) * 100;
  document.getElementById('q-bar').style.width = pct + '%';
  document.getElementById('q-count').textContent = `Question ${qIdx + 1} / ${questions.length}`;
  document.getElementById('q-text').textContent = q.q;
  document.getElementById('q-next').style.display = 'none';

  const optsEl = document.getElementById('q-opts');
  optsEl.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'q-opt';
    btn.textContent = opt;
    btn.onclick = () => qAnswer(i);
    optsEl.appendChild(btn);
  });
}

function qAnswer(chosen) {
  const ans = questions[qIdx].ans;
  document.querySelectorAll('.q-opt').forEach((btn, i) => {
    btn.disabled = true;
    if (i === ans) btn.classList.add('correct');
    else if (i === chosen) btn.classList.add('wrong');
  });
  if (chosen === ans) {
    qScore++;
    document.getElementById('q-score-live').textContent = qScore;
  }
  document.getElementById('q-next').style.display = 'inline-block';
}

function qNext() {
  qIdx++;
  if (qIdx < questions.length) { qRender(); return; }
  document.getElementById('q-bar').style.width = '100%';
  document.getElementById('q-active').style.display = 'none';
  document.getElementById('q-result').style.display = 'block';
  document.getElementById('q-big').textContent = qScore + '/8';
  const pct = Math.round((qScore / questions.length) * 100);
  document.getElementById('q-msg').textContent =
    pct >= 75 ? '🏆 Bahut badhiya! Tum JS expert ho!' :
    pct >= 50 ? '👍 Theek hai! Thoda aur padhna padega.' :
                '📚 Koi baat nahi, revision karo aur phir try karo!';
}

qStart();

/* ======================================================
   MONEY MANAGER
====================================================== */
let mBal = 0, mInc = 0, mExp = 0;

function mAdd() {
  const type = document.getElementById('m-type').value;
  const desc = document.getElementById('m-desc').value.trim();
  const amt  = parseFloat(document.getElementById('m-amt').value);

  if (!desc || !amt || amt <= 0) { alert('Puri details bharo!'); return; }

  if (type === 'inc') { mBal += amt; mInc += amt; }
  else                { mBal -= amt; mExp += amt; }

  document.getElementById('m-bal').textContent = mBal.toFixed(0);
  document.getElementById('m-inc').textContent = mInc.toFixed(0);
  document.getElementById('m-exp').textContent = mExp.toFixed(0);

  const div = document.createElement('div');
  div.className = 'txn-item ' + type;
  div.innerHTML = `<span class="txn-name">${type === 'inc' ? '📈' : '📉'} ${desc}</span>
                   <span class="txn-amt">${type === 'inc' ? '+' : '-'}₹${amt.toFixed(0)}</span>`;
  document.getElementById('m-list').prepend(div);

  document.getElementById('m-desc').value = '';
  document.getElementById('m-amt').value = '';
}

/* ======================================================
   BIRTHDAY COUNTDOWN
====================================================== */
let bInterval = null, bTarget = null;

function bSet() {
  const val = document.getElementById('b-date').value;
  if (!val) { alert('Pehle date choose karo!'); return; }

  const [, m, d] = val.split('-').map(Number);
  const now = new Date();
  let next = new Date(now.getFullYear(), m - 1, d);
  if (next <= now) next = new Date(now.getFullYear() + 1, m - 1, d);
  bTarget = next.getTime();

  if (bInterval) clearInterval(bInterval);
  bTick();
  bInterval = setInterval(bTick, 1000);
}

function bTick() {
  const diff = bTarget - Date.now();
  if (diff <= 0) {
    ['b-d', 'b-h', 'b-m', 'b-s'].forEach(id => document.getElementById(id).textContent = '00');
    const msg = document.getElementById('b-msg');
    msg.textContent = '🎉 Happy Birthday! Bahut bahut badhai ho! 🎂🥳';
    msg.className = 'bday-msg-box party';
    clearInterval(bInterval);
    return;
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  document.getElementById('b-d').textContent = String(d).padStart(2, '0');
  document.getElementById('b-h').textContent = String(h).padStart(2, '0');
  document.getElementById('b-m').textContent = String(m).padStart(2, '0');
  document.getElementById('b-s').textContent = String(s).padStart(2, '0');
  document.getElementById('b-msg').textContent = `Tumhare birthday mein sirf ${d} din baaki hain! 🎈`;
  document.getElementById('b-msg').className = 'bday-msg-box';
}

/* ======================================================
   WORD COUNTER
====================================================== */
document.getElementById('w-area').addEventListener('input', function () {
  const txt = this.value;
  document.getElementById('w-words').textContent = txt.trim() ? txt.trim().split(/\s+/).length : 0;
  document.getElementById('w-chars').textContent = txt.length;
  document.getElementById('w-lines').textContent = txt ? txt.split('\n').filter(l => l.trim()).length : 0;
});

function wClear() {
  document.getElementById('w-area').value = '';
  ['w-words', 'w-chars', 'w-lines'].forEach(id => document.getElementById(id).textContent = 0);
}

function wCopy() {
  const txt = document.getElementById('w-area').value;
  if (!txt) return;
  navigator.clipboard.writeText(txt).then(() => alert('Text copy ho gaya! ✅'));
}
