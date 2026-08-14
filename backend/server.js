const express = require('express');
const cors = require('cors');
require('dotenv').config();

const jobs = require('./data/jobs');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/jobs', (req, res) => {
  res.json(jobs);
});

app.get('/api/jobs/:id', (req, res) => {
  const job = jobs.find(j => j.id === parseInt(req.params.id, 10));
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
