// Shares a list of jobs among the processor's cores and returns the answers in order.
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

export const isWorker = !isMainThread;
export async function answer(measure) {
  const done = [];
  for (const [i, job] of workerData) done.push([i, await measure(job)]);
  parentPort.postMessage(done);
}

export async function inParallel(script, jobs) {
  const threads = Math.min(jobs.length, Math.max(1, availableParallelism() - 4));
  const piles = Array.from({ length: threads }, (_, t) => jobs.map((job, i) => [i, job]).filter(([i]) => i % threads === t));
  const done = await Promise.all(piles.map((pile) => new Promise((resolve, reject) => {
    new Worker(new URL(script), { workerData: pile }).on('message', resolve).on('error', reject);
  })));
  return done.flat().sort(([a], [b]) => a - b).map(([, result]) => result);
}
