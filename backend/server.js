const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// the password can come from a docker secret (file) or a normal env variable
function getDbPassword() {
  if (process.env.MONGO_PASSWORD_FILE) {
    return fs.readFileSync(process.env.MONGO_PASSWORD_FILE, 'utf8').trim();
  }
  return process.env.MONGO_PASSWORD || '';
}

function buildMongoUri() {
  const host = process.env.MONGO_HOST || 'localhost';
  const db = process.env.MONGO_DB || 'taskmanager';

  // no user set -> plain local mongo without auth
  if (!process.env.MONGO_USER) {
    return `mongodb://${host}:27017/${db}`;
  }

  const user = encodeURIComponent(process.env.MONGO_USER);
  const pass = encodeURIComponent(getDbPassword());
  return `mongodb://${user}:${pass}@${host}:27017/${db}?authSource=admin`;
}

async function connectToDb() {
  try {
    await mongoose.connect(buildMongoUri());
    console.log('connected to mongodb');
  } catch (err) {
    console.log('mongodb not ready, retrying in 5 seconds...', err.message);
    setTimeout(connectToDb, 5000);
  }
}

// used by the docker healthcheck
app.get('/api/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'db not connected' });
});

app.use('/api/tasks', taskRoutes);

app.listen(PORT, () => {
  console.log(`backend running on port ${PORT}`);
  connectToDb();
});
