import { SchedulingAlgorithm } from './types';

/**
 * Select the next process from the ready queue based on the scheduling algorithm
 * @param {Array} readyQueue - Array of process IDs in ready state
 * @param {Array} processes - All processes
 * @param {string} algorithm - Scheduling algorithm to use
 * @returns {string|null} - Process ID to run next, or null if queue is empty
 */
export function selectNextProcess(readyQueue, processes, algorithm) {
  if (readyQueue.length === 0) return null;

  const processMap = new Map(processes.map(p => [p.id, p]));

  switch (algorithm) {
    case SchedulingAlgorithm.FCFS:
      // First Come First Serve - take the first in queue
      return readyQueue[0];

    case SchedulingAlgorithm.SJF:
      // Shortest Job First - pick process with smallest remaining time
      let shortestId = readyQueue[0];
      let shortestTime = processMap.get(shortestId)?.remainingTime ?? Infinity;

      for (const pid of readyQueue) {
        const p = processMap.get(pid);
        if (p && p.remainingTime < shortestTime) {
          shortestTime = p.remainingTime;
          shortestId = pid;
        }
      }
      return shortestId;

    case SchedulingAlgorithm.ROUND_ROBIN:
      // Round Robin - take the first in queue (circular rotation handled elsewhere)
      return readyQueue[0];

    default:
      return readyQueue[0];
  }
}

/**
 * Check if context switch is needed for Round Robin
 * @param {number} quantumRemaining - Ticks remaining in current quantum
 * @param {string} algorithm - Current scheduling algorithm
 * @returns {boolean}
 */
export function shouldContextSwitch(quantumRemaining, algorithm) {
  if (algorithm !== SchedulingAlgorithm.ROUND_ROBIN) return false;
  return quantumRemaining <= 0;
}

/**
 * Get algorithm display name
 * @param {string} algorithm 
 * @returns {string}
 */
export function getAlgorithmName(algorithm) {
  switch (algorithm) {
    case SchedulingAlgorithm.FCFS:
      return 'First Come First Serve (FCFS)';
    case SchedulingAlgorithm.SJF:
      return 'Shortest Job First (SJF)';
    case SchedulingAlgorithm.ROUND_ROBIN:
      return 'Round Robin (RR)';
    default:
      return algorithm;
  }
}
