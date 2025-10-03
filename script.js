const sampleQuestions = [
  { id: 'q1', text: 'Aimes-tu rencontrer de nouvelles personnes ?' },
  { id: 'q2', text: 'Préfères-tu les sorties en groupe ou les moments à deux ?' },
  { id: 'q3', text: 'L’humour est-il important pour toi chez un/une partenaire ?' },
  { id: 'q4', text: 'Voyager et découvrir de nouveaux endroits est-il une priorité pour toi ?' },
  { id: 'q5', text: 'Les animaux de compagnie (chien, chat, etc.) sont-ils importants pour toi ?' },
  { id: 'q6', text: 'Tu préfères une personne plutôt calme ou plutôt énergique ?' },
  { id: 'q7', text: 'Aimes-tu les petites attentions (messages, surprises, cadeaux simples) ?' },
  { id: 'q8', text: 'Le sport et l’activité physique sont-ils importants pour toi ?' },
  { id: 'q9', text: 'Préfères-tu quelqu’un de très sociable ou plutôt réservé ?' },
  { id: 'q10', text: 'Est-ce que tu aimes discuter longtemps le soir avec quelqu’un de proche ?' }
];

const nameInput = document.getElementById('name');
const startBtn = document.getElementById('startBtn');
const questionForm = document.getElementById('questionForm');
const questionsDiv = document.getElementById('questions');
const resultsSection = document.getElementById('results');
const compatibilitySummary = document.getElementById('compatibilitySummary');
const topList = document.getElementById('topList');
const retake = document.getElementById('retake');

startBtn.addEventListener('click', () => {
  const name = nameInput.value.trim();
  if (!name) { alert('Veuillez saisir un pseudo.'); return; }
  startQuestionnaire(name);
});

function startQuestionnaire(name) {
  document.getElementById('signup').classList.add('hidden');
  questionForm.classList.remove('hidden');
  renderQuestions(sampleQuestions);
  questionForm.dataset.name = name;
}

function renderQuestions(questions) {
  questionsDiv.innerHTML = '';
  questions.forEach(q => {
    const wrapper = document.createElement('div');
    wrapper.className = 'question';
    wrapper.innerHTML = `
      <div class="q-title">${q.text}</div>
      <div class="scale" data-qid="${q.id}">
        ${[1,2,3,4,5].map(v => `
          <label>
            <input type="radio" name="${q.id}" value="${v}" ${v===3? 'checked':''}>
            <span>${v}</span>
          </label>`).join('')}
      </div>
    `;
    questionsDiv.appendChild(wrapper);
  });
}

questionForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const name = questionForm.dataset.name;
  const answers = {};
  sampleQuestions.forEach(q => {
    const val = questionForm.querySelector(`input[name="${q.id}"]:checked`).value;
    answers[q.id] = Number(val);
  });

  // envoyer au serveur
  const saved = await fetch('/api/answers', {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ name, answers })
  }).then(r=>r.json());

  const comps = await fetch('/api/comparisons', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ userId: saved.id })
  }).then(r=>r.json());

  showResults(comps);
});

function showResults(data){
  questionForm.classList.add('hidden');
  resultsSection.classList.remove('hidden');
  compatibilitySummary.innerHTML = '';
  topList.innerHTML = '';

  if (!data.top || data.top.length===0){
    compatibilitySummary.innerHTML = '<em>Pas encore d’autres personnes pour comparer.</em>';
    return;
  }

  const best = data.top[0];
  compatibilitySummary.innerHTML = `<strong>Meilleure correspondance : ${best.name} — ${best.score.toFixed(0)}%</strong>`;

  data.top.forEach(s=>{
    const li = document.createElement('li');
    li.textContent = `${s.name} : ${s.score.toFixed(0)}%`;
    topList.appendChild(li);
  });
}

retake.addEventListener('click', ()=>{
  resultsSection.classList.add('hidden');
  document.getElementById('signup').classList.remove('hidden');
  nameInput.value='';
});
