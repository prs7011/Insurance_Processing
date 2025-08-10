// master.js
const cluster = require('cluster');
const os = require('os');
const pidusage = require('pidusage'); // npm i pidusage
const { spawn } = require('child_process');

const CHECK_INTERVAL_MS = 5000;
const CPU_THRESHOLD_PERCENT = 70;

if (cluster.isMaster) {
  console.log('Master process starting...');

  // Fork initial worker
  function forkWorker() {
    const worker = cluster.fork();
    console.log('Forked worker', worker.process.pid);
    return worker;
  }

  let worker = forkWorker();

  // Monitor system CPU usage periodically
  setInterval(async () => {
    try {
      const usage = await pidusage(process.pid);
      // usage.cpu gives % CPU used by master process; to get system CPU usage you can use os.loadavg or other library.
      // For practical restart on high total system CPU we'll use os.loadavg on multi-core normalized:
      const loadAvg = os.loadavg()[0]; // 1-min load average
      const cpuCount = os.cpus().length;
      const normalized = (loadAvg / cpuCount) * 100;

     // console.log(`System normalized CPU (~1m): ${normalized.toFixed(2)}%  | pid cpu: ${usage.cpu.toFixed(2)}%`);

      if (normalized > CPU_THRESHOLD_PERCENT) {
        console.warn('CPU threshold exceeded. Restarting worker...');
        if (worker && worker.process) {
          worker.process.kill('SIGTERM'); // worker will exit; cluster forks on exit
        }
      }
    } catch (err) {
      console.error('cpu monitor error', err);
    }
  }, CHECK_INTERVAL_MS);

  cluster.on('exit', (w, code, signal) => {
    console.log(`Worker ${w.process.pid} exited (code ${code} signal ${signal}). Forking new worker.`);
    worker = forkWorker();
  });

} else {
  // Worker runs the app
  require('./app');
}
