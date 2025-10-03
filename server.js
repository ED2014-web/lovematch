const express = require('express');
const cors = require('cors');
const { Low, JSONFile } = require('lowdb');
const { nanoid } = require('nanoid');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// DB (lowdb)
const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter);

async function initDB(){
  await db.read();
  db.data = db.data || { users: [] };
  await db.write();
}
initDB();

// servir le front statique
app.use(express.static(path.join(__dirname, '/')));

// POST /api/answers
app.post('/api/answers', async (req, res) => {
  const { name, answers } = req.body;
  if (!name || !answers) return res.status(400).json({ error: 'Missing name or answers' });

  await db.read();
  const id = nanoid(10);
  const user = { id, name, answers, createdAt: new Date().toISOString() };
  db.data.users.push(user);
  await db.write();
  res.json(user);
});

// POST /api/comparisons
app.post('/api/comparisons', async (req, res) => {
  const { userId } = req.body;
  await db.read();
  const me = db.data.users.find(u => u.id === userId);
  if (!me) return res.status(404).json({ error: 'User not found' });

  const others = db.data.users.filter(u => u.id !== userId);
  const nQuestions = Object.keys(me.answers).length;
  const maxDiff = nQuestions * 4;

  const results = others.map(o => {
    let diff = 0;
    for (const k of Object.keys(me.answers)) {
      diff += Math.abs((me.answers[k]||0) - (o.answers[k]||0));
    }
    const score = (1 - diff / maxDiff) * 100;
    return { id: o.id, name: o.name, score };
  });

  results.sort((a,b) => b.score - a.score);
  res.json({ top: results, all: results });
});

// GET /api/users (debug)
app.get('/api/users', async (req, res) => {
  await db.read();
  res.json(db.data.users);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server started on ${PORT}`));
