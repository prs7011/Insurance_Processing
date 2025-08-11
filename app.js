// app.js
const express = require('express');
const { connect } = require('./db');
const uploadRoute = require('./routes/upload');
const policiesRoute = require('./routes/policies');
const scheduleRoute = require('./routes/schedule');
const schedulerService = require('./services/scheduler');

const app = express();
app.use(express.json());

app.use('/api', uploadRoute);
app.use('/api/policies', policiesRoute);
app.use('/api', scheduleRoute);

const port = process.env.PORT || 3000;

async function start() {
  await connect();
  // start scheduler service
  schedulerService.start();
  app.listen(port, () => console.log(`App Started listening ${port}`));
}

start().catch(err => {
  console.error('Failed to start app', err);
  process.exit(1);
});
