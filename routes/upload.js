// routes/upload.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { Worker } = require('worker_threads');
const path = require('path');
const upload = multer({ dest: 'uploads/', limits: { fileSize: 50 * 1024 * 1024 } });

router.post('/upload', upload.single('file'), async (req, res, next) => {
  if (!req.file) return res.status(400).send({ error: 'file required' });

  const filePath = path.resolve(req.file.path);

  const worker = new Worker(path.resolve(__dirname, '../workers/uploadWorker.js'), {
    workerData: { filePath }
  });

  worker.on('message', (msg) => {
    if (msg.status === 'done') {
      res.json({ success: true, message: 'File processed' });
    } else if (msg.status === 'error') {
      res.status(500).json({ success: false, error: msg.error });
    }
  });

  worker.on('error', (err) => {
    res.status(500).json({ success: false, error: err.message });
  });

  worker.on('exit', (code) => {
    if (code !== 0) {
      console.error('Worker stopped with exit code', code);
    }
  });
});

module.exports = router;
