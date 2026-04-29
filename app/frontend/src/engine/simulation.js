import { 
  ProcessState, 
  JobProfiles, 
  SchedulingAlgorithm,
  createSystemState,
  ModeConfigs
} from './types';
import { selectNextProcess, shouldContextSwitch } from './scheduler';
import { allocateMemory, freeMemory, hasEnoughMemory } from './memory';

/**
 * Main simulation tick function
 * Advances the simulation by one time unit
 * @param {Object} state - Current system state
 * @returns {Object} - New system state and explanation
 */
export function tick(state) {
  let newState = { ...state };
  let processes = [...state.processes.map(p => ({ ...p }))];
  let readyQueue = [...state.readyQueue];
  let ioQueue = [...state.ioQueue.map(io => ({ ...io }))];
  let runningProcesses = [...state.runningProcesses];
  let memory = { ...state.memory, frames: [...state.memory.frames] };
  let logs = [...state.logs];
  let explanation = null;
  const config = state.config;

  // Helper to find process by ID
  const findProcess = (id) => processes.find(p => p.id === id);
  const updateProcess = (id, updates) => {
    const idx = processes.findIndex(p => p.id === id);
    if (idx !== -1) {
      processes[idx] = { ...processes[idx], ...updates };
    }
  };

  // 1. Admit new processes that arrive at current time
  const arrivingProcesses = processes.filter(
    p => p.arrivalTime === state.currentTime && p.state === ProcessState.NEW
  );
  
  for (const process of arrivingProcesses) {
    updateProcess(process.id, { state: ProcessState.READY });
    readyQueue.push(process.id);
    logs.push({
      time: state.currentTime,
      type: 'arrival',
      message: `[T${state.currentTime}] ${process.id} (${JobProfiles[process.jobType].name}) arrived`
    });
    explanation = `Process ${process.id} arrived - a ${JobProfiles[process.jobType].name} job requiring ${process.memoryRequired}MB memory.`;
  }

  // 2. Memory allocation for blocked processes
  const blockedProcesses = processes.filter(p => p.state === ProcessState.BLOCKED_MEMORY);
  for (const process of blockedProcesses) {
    if (hasEnoughMemory(memory, process.memoryRequired)) {
      const result = allocateMemory(memory, process.id, process.memoryRequired);
      if (result.success) {
        memory = result.memory;
        updateProcess(process.id, { 
          state: ProcessState.READY,
          allocatedMemory: process.memoryRequired
        });
        readyQueue.push(process.id);
        logs.push({
          time: state.currentTime,
          type: 'memory_allocated',
          message: `[T${state.currentTime}] ${process.id} memory allocated (${process.memoryRequired}MB)`
        });
        explanation = `Memory became available! ${process.id} moved from BLOCKED to READY.`;
      }
    }
  }

  // 3. Process I/O completions
  const completedIO = [];
  ioQueue = ioQueue.map(io => {
    const newRemaining = io.remaining - 1;
    if (newRemaining <= 0) {
      completedIO.push(io.processId);
      return null;
    }
    return { ...io, remaining: newRemaining };
  }).filter(io => io !== null);

  for (const processId of completedIO) {
    const process = findProcess(processId);
    if (process) {
      updateProcess(processId, { state: ProcessState.READY, ioRemaining: 0 });
      readyQueue.push(processId);
      logs.push({
        time: state.currentTime,
        type: 'io_complete',
        message: `[T${state.currentTime}] ${processId} I/O completed, back to READY`
      });
      explanation = `${processId}'s disk I/O completed. Process returned to READY queue.`;
    }
  }

  // 4. Allocate memory for processes in ready queue without memory
  for (const processId of readyQueue) {
    const process = findProcess(processId);
    if (process && process.allocatedMemory === 0) {
      const result = allocateMemory(memory, processId, process.memoryRequired);
      if (result.success) {
        memory = result.memory;
        updateProcess(processId, { allocatedMemory: process.memoryRequired });
        logs.push({
          time: state.currentTime,
          type: 'memory_allocated',
          message: `[T${state.currentTime}] ${processId} allocated ${process.memoryRequired}MB memory`
        });
      } else {
        // Move to blocked state - page fault
        updateProcess(processId, { state: ProcessState.BLOCKED_MEMORY });
        readyQueue = readyQueue.filter(id => id !== processId);
        logs.push({
          time: state.currentTime,
          type: 'page_fault',
          message: `[T${state.currentTime}] PAGE FAULT: ${processId} blocked (needs ${process.memoryRequired}MB, only ${memory.total - memory.used}MB free)`
        });
        explanation = `PAGE FAULT: ${processId} requires ${process.memoryRequired}MB but only ${memory.total - memory.used}MB available. Process blocked until memory frees.`;
      }
    }
  }

  // 5. CPU Scheduling and Execution (for each core)
  for (let core = 0; core < config.cpuCores; core++) {
    let currentRunning = runningProcesses[core];
    let quantumRemaining = state.cpu.quantumRemaining[core];

    // Check for context switch (Round Robin)
    if (currentRunning && state.algorithm === SchedulingAlgorithm.ROUND_ROBIN) {
      if (quantumRemaining <= 0) {
        const process = findProcess(currentRunning);
        if (process && process.state === ProcessState.RUNNING) {
          // Context switch - move back to ready queue
          updateProcess(currentRunning, { state: ProcessState.READY });
          readyQueue.push(currentRunning);
          logs.push({
            time: state.currentTime,
            type: 'context_switch',
            message: `[T${state.currentTime}] Context switch: ${currentRunning} preempted (quantum expired)`
          });
          explanation = `Context switch on Core ${core}: ${currentRunning} preempted due to Round Robin quantum expiry. Back to ready queue.`;
          
          // Apply context switch cost in local mode
          if (config.contextSwitchCost > 0) {
            // We'll handle this as a delay
          }
        }
        currentRunning = null;
        quantumRemaining = config.timeQuantum;
      }
    }

    // Select next process if CPU is idle
    if (!currentRunning && readyQueue.length > 0) {
      const nextProcessId = selectNextProcess(readyQueue, processes, state.algorithm);
      if (nextProcessId) {
        const process = findProcess(nextProcessId);
        if (process && process.allocatedMemory > 0) {
          readyQueue = readyQueue.filter(id => id !== nextProcessId);
          currentRunning = nextProcessId;
          
          const isFirstRun = process.startTime === null;
          updateProcess(nextProcessId, { 
            state: ProcessState.RUNNING,
            startTime: isFirstRun ? state.currentTime : process.startTime
          });
          
          quantumRemaining = config.timeQuantum;
          
          logs.push({
            time: state.currentTime,
            type: 'dispatch',
            message: `[T${state.currentTime}] Core ${core}: ${nextProcessId} started executing`
          });
          explanation = `Core ${core} dispatched ${nextProcessId} (${JobProfiles[process.jobType].name}) for execution.`;
        }
      }
    }

    // Execute running process
    if (currentRunning) {
      const process = findProcess(currentRunning);
      if (process) {
        const newRemaining = process.remainingTime - 1;
        
        // Record timeline history
        const history = [...(process.timelineHistory || [])];
        history.push({
          time: state.currentTime,
          state: ProcessState.RUNNING,
          core
        });
        
        // Check for I/O event (probabilistic based on job type)
        const profile = JobProfiles[process.jobType];
        const triggerIO = Math.random() < profile.ioFrequency && newRemaining > 0;

        if (triggerIO) {
          // Move to I/O waiting
          const ioDuration = profile.ioDuration + config.diskLatency;
          updateProcess(currentRunning, { 
            state: ProcessState.WAITING_IO,
            remainingTime: newRemaining,
            ioRemaining: ioDuration,
            timelineHistory: history
          });
          ioQueue.push({ processId: currentRunning, remaining: ioDuration });
          
          logs.push({
            time: state.currentTime,
            type: 'io_start',
            message: `[T${state.currentTime}] ${currentRunning} started I/O (disk access, ${ioDuration} ticks)`
          });
          explanation = `${currentRunning} triggered disk I/O for ${process.jobType === 'data_loading' ? 'dataset loading' : 'checkpoint/data access'}. Process moved to WAITING.`;
          
          currentRunning = null;
          quantumRemaining = config.timeQuantum;
        } else if (newRemaining <= 0) {
          // Process completed
          const completionTime = state.currentTime + 1;
          const turnaroundTime = completionTime - process.arrivalTime;
          const waitingTime = turnaroundTime - process.burstTime;
          
          // Free memory
          memory = freeMemory(memory, currentRunning, process.memoryRequired);
          
          updateProcess(currentRunning, {
            state: ProcessState.TERMINATED,
            remainingTime: 0,
            completionTime,
            turnaroundTime,
            waitingTime,
            allocatedMemory: 0,
            timelineHistory: history
          });
          
          logs.push({
            time: state.currentTime,
            type: 'completion',
            message: `[T${state.currentTime}] ${currentRunning} COMPLETED (TAT: ${turnaroundTime}, WT: ${waitingTime})`
          });
          explanation = `${currentRunning} has completed! Turnaround time: ${turnaroundTime} ticks. Memory freed.`;
          
          currentRunning = null;
          quantumRemaining = config.timeQuantum;
        } else {
          // Continue execution
          updateProcess(currentRunning, { 
            remainingTime: newRemaining,
            timelineHistory: history
          });
          quantumRemaining--;
        }
      }
    }

    runningProcesses[core] = currentRunning;
    newState.cpu = {
      ...newState.cpu,
      quantumRemaining: [
        ...state.cpu.quantumRemaining.slice(0, core),
        quantumRemaining,
        ...state.cpu.quantumRemaining.slice(core + 1)
      ]
    };
  }

  // Update waiting time for all processes in ready queue
  for (const processId of readyQueue) {
    const process = findProcess(processId);
    if (process) {
      updateProcess(processId, { waitingTime: process.waitingTime + 1 });
    }
  }

  // 6. Calculate metrics
  const completedProcesses = processes.filter(p => p.state === ProcessState.TERMINATED);
  const activeRunning = runningProcesses.filter(r => r !== null).length;
  const totalCoresUsed = state.currentTime > 0 ? 
    (state.currentTime * config.cpuCores - (state.metrics.totalIdleTicks + (config.cpuCores - activeRunning))) : 
    0;
  
  const metrics = {
    ...state.metrics,
    waitingTimes: completedProcesses.map(p => p.waitingTime),
    turnaroundTimes: completedProcesses.map(p => p.turnaroundTime),
    completedProcesses: completedProcesses.length,
    cpuUtilization: state.currentTime > 0 ? 
      Math.round((totalCoresUsed / ((state.currentTime + 1) * config.cpuCores)) * 100) : 0,
    throughput: state.currentTime > 0 ? 
      (completedProcesses.length / (state.currentTime + 1)).toFixed(2) : 0,
    totalIdleTicks: state.metrics.totalIdleTicks + (config.cpuCores - activeRunning)
  };

  // Check if simulation is complete
  const allTerminated = processes.length > 0 && 
    processes.every(p => p.state === ProcessState.TERMINATED);

  return {
    ...newState,
    currentTime: state.currentTime + 1,
    processes,
    readyQueue,
    ioQueue,
    runningProcesses,
    memory,
    logs,
    metrics,
    currentExplanation: explanation,
    isRunning: allTerminated ? false : state.isRunning
  };
}

/**
 * Reset simulation to initial state
 * @param {string} mode - System mode
 * @returns {Object} - Fresh system state
 */
export function resetSimulation(mode) {
  return createSystemState(mode);
}

/**
 * Add a process to the simulation
 * @param {Object} state - Current state
 * @param {Object} processData - Process configuration
 * @returns {Object} - Updated state
 */
export function addProcess(state, processData) {
  const { id, jobType, arrivalTime, burstTime, memoryRequired, priority } = processData;
  
  const newProcess = {
    id,
    jobType,
    arrivalTime,
    burstTime,
    remainingTime: burstTime,
    memoryRequired,
    allocatedMemory: 0,
    state: ProcessState.NEW,
    priority: priority || 1,
    ioRemaining: 0,
    startTime: null,
    completionTime: null,
    waitingTime: 0,
    turnaroundTime: 0,
    timelineHistory: []
  };

  return {
    ...state,
    processes: [...state.processes, newProcess],
    logs: [
      ...state.logs,
      {
        time: state.currentTime,
        type: 'created',
        message: `[T${state.currentTime}] Created ${id}: ${JobProfiles[jobType].name} (Burst: ${burstTime}, Mem: ${memoryRequired}MB, Arrival: T${arrivalTime})`
      }
    ]
  };
}

/**
 * Switch system mode
 * @param {Object} state - Current state
 * @param {string} newMode - New mode to switch to
 * @returns {Object} - Updated state with new mode config
 */
export function switchMode(state, newMode) {
  const config = ModeConfigs[newMode];
  return {
    ...createSystemState(newMode),
    processes: state.processes.map(p => ({
      ...p,
      state: ProcessState.NEW,
      remainingTime: p.burstTime,
      allocatedMemory: 0,
      startTime: null,
      completionTime: null,
      waitingTime: 0,
      turnaroundTime: 0,
      timelineHistory: []
    })),
    algorithm: state.algorithm,
    tickSpeed: state.tickSpeed,
    explanationMode: state.explanationMode,
    logs: [{
      time: 0,
      type: 'mode_switch',
      message: `Switched to ${config.name} mode (${config.cpuCores} cores, ${config.totalMemory}MB RAM)`
    }]
  };
}

/**
 * Load a preset scenario
 * @param {Object} state - Current state
 * @param {Object} scenario - Preset scenario
 * @returns {Object} - State with preset processes loaded
 */
export function loadPreset(state, scenario) {
  let newState = {
    ...createSystemState(state.mode),
    algorithm: state.algorithm,
    tickSpeed: state.tickSpeed,
    explanationMode: state.explanationMode
  };

  for (const processData of scenario.processes) {
    newState = addProcess(newState, processData);
  }

  newState.logs.unshift({
    time: 0,
    type: 'preset',
    message: `Loaded preset: ${scenario.name}`
  });

  return newState;
}
