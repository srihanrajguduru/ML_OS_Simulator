// Process States
export const ProcessState = {
  NEW: 'new',
  READY: 'ready',
  RUNNING: 'running',
  WAITING_IO: 'waiting_io',
  BLOCKED_MEMORY: 'blocked_memory',
  TERMINATED: 'terminated'
};

// Job Types with their profiles
export const JobType = {
  TRAINING: 'training',
  INFERENCE: 'inference',
  DATA_LOADING: 'data_loading'
};

// Scheduling Algorithms
export const SchedulingAlgorithm = {
  FCFS: 'fcfs',
  SJF: 'sjf',
  ROUND_ROBIN: 'round_robin'
};

// System Modes
export const SystemMode = {
  LOCAL: 'local',
  DATA_CENTER: 'data_center'
};

// ML Job Profiles - Define behavior characteristics
export const JobProfiles = {
  [JobType.TRAINING]: {
    name: 'Training',
    description: 'High CPU demand, high memory, moderate I/O',
    cpuMultiplier: 2.0,     // Large burst times
    memoryMultiplier: 2.0,  // High memory requirement
    ioFrequency: 0.15,      // 15% chance of I/O per tick
    ioDuration: 3,          // Ticks for I/O
    color: 'blue'
  },
  [JobType.INFERENCE]: {
    name: 'Inference',
    description: 'Medium CPU, low memory, minimal I/O',
    cpuMultiplier: 1.0,
    memoryMultiplier: 0.5,
    ioFrequency: 0.05,      // 5% chance
    ioDuration: 1,
    color: 'green'
  },
  [JobType.DATA_LOADING]: {
    name: 'Data Loading',
    description: 'Low CPU, medium memory, high I/O',
    cpuMultiplier: 0.5,
    memoryMultiplier: 1.0,
    ioFrequency: 0.4,       // 40% chance - heavy I/O
    ioDuration: 5,
    color: 'amber'
  }
};

// System Configuration Presets
export const ModeConfigs = {
  [SystemMode.LOCAL]: {
    name: 'Local OS',
    cpuCores: 1,
    totalMemory: 512,
    pageSize: 64,
    diskLatency: 3,         // High latency
    contextSwitchCost: 1,   // 1 tick penalty
    timeQuantum: 4
  },
  [SystemMode.DATA_CENTER]: {
    name: 'Data Center',
    cpuCores: 4,
    totalMemory: 4096,
    pageSize: 64,
    diskLatency: 1,         // Minimal latency (fast SSD/NVMe)
    contextSwitchCost: 0,   // Near-zero penalty
    timeQuantum: 4
  }
};

// Create a new process
export function createProcess(id, jobType, arrivalTime, burstTime, memoryRequired, priority = 1) {
  return {
    id,
    jobType,
    arrivalTime,
    burstTime,
    remainingTime: burstTime,
    memoryRequired,
    allocatedMemory: 0,
    state: ProcessState.NEW,
    priority,
    ioRemaining: 0,
    startTime: null,
    completionTime: null,
    waitingTime: 0,
    turnaroundTime: 0,
    timelineHistory: [] // Track state changes for Gantt chart
  };
}

// Create initial system state
export function createSystemState(mode = SystemMode.LOCAL) {
  const config = ModeConfigs[mode];
  return {
    mode,
    currentTime: 0,
    processes: [],
    readyQueue: [],
    ioQueue: [],
    runningProcesses: Array(config.cpuCores).fill(null), // Support multiple cores
    memory: {
      total: config.totalMemory,
      used: 0,
      pageSize: config.pageSize,
      frames: Array(Math.floor(config.totalMemory / config.pageSize)).fill(null)
    },
    cpu: {
      cores: config.cpuCores,
      timeQuantum: config.timeQuantum,
      quantumRemaining: Array(config.cpuCores).fill(config.timeQuantum)
    },
    config,
    logs: [],
    metrics: {
      waitingTimes: [],
      turnaroundTimes: [],
      cpuUtilization: 0,
      throughput: 0,
      totalIdleTicks: 0,
      completedProcesses: 0
    },
    isRunning: false,
    tickSpeed: 500,
    algorithm: SchedulingAlgorithm.ROUND_ROBIN,
    explanationMode: true,
    currentExplanation: null
  };
}

// Preset scenarios
export const PresetScenarios = {
  HEAVY_TRAINING: {
    name: 'Heavy Training Load',
    description: 'Multiple training jobs competing for resources',
    processes: [
      { id: 'P1', jobType: JobType.TRAINING, arrivalTime: 0, burstTime: 12, memoryRequired: 256, priority: 1 },
      { id: 'P2', jobType: JobType.TRAINING, arrivalTime: 2, burstTime: 10, memoryRequired: 192, priority: 2 },
      { id: 'P3', jobType: JobType.INFERENCE, arrivalTime: 3, burstTime: 4, memoryRequired: 64, priority: 1 },
      { id: 'P4', jobType: JobType.TRAINING, arrivalTime: 5, burstTime: 8, memoryRequired: 128, priority: 3 },
      { id: 'P5', jobType: JobType.INFERENCE, arrivalTime: 7, burstTime: 3, memoryRequired: 48, priority: 1 }
    ]
  },
  IO_BOTTLENECK: {
    name: 'I/O Bottleneck Scenario',
    description: 'Data loading jobs causing I/O contention',
    processes: [
      { id: 'P1', jobType: JobType.DATA_LOADING, arrivalTime: 0, burstTime: 6, memoryRequired: 128, priority: 1 },
      { id: 'P2', jobType: JobType.DATA_LOADING, arrivalTime: 1, burstTime: 5, memoryRequired: 96, priority: 2 },
      { id: 'P3', jobType: JobType.TRAINING, arrivalTime: 2, burstTime: 8, memoryRequired: 160, priority: 1 },
      { id: 'P4', jobType: JobType.DATA_LOADING, arrivalTime: 3, burstTime: 7, memoryRequired: 112, priority: 2 },
      { id: 'P5', jobType: JobType.INFERENCE, arrivalTime: 4, burstTime: 3, memoryRequired: 64, priority: 1 },
      { id: 'P6', jobType: JobType.DATA_LOADING, arrivalTime: 6, burstTime: 4, memoryRequired: 80, priority: 3 }
    ]
  },
  MEMORY_PRESSURE: {
    name: 'Memory Pressure Scenario',
    description: 'Jobs requiring more memory than available',
    processes: [
      { id: 'P1', jobType: JobType.TRAINING, arrivalTime: 0, burstTime: 10, memoryRequired: 320, priority: 1 },
      { id: 'P2', jobType: JobType.TRAINING, arrivalTime: 1, burstTime: 8, memoryRequired: 256, priority: 2 },
      { id: 'P3', jobType: JobType.INFERENCE, arrivalTime: 2, burstTime: 4, memoryRequired: 128, priority: 1 },
      { id: 'P4', jobType: JobType.DATA_LOADING, arrivalTime: 3, burstTime: 6, memoryRequired: 192, priority: 2 },
      { id: 'P5', jobType: JobType.TRAINING, arrivalTime: 4, burstTime: 12, memoryRequired: 384, priority: 3 },
      { id: 'P6', jobType: JobType.INFERENCE, arrivalTime: 6, burstTime: 3, memoryRequired: 96, priority: 1 }
    ]
  },
  MIXED_WORKLOAD: {
    name: 'Mixed Workload',
    description: 'Balanced mix of all job types',
    processes: [
      { id: 'P1', jobType: JobType.TRAINING, arrivalTime: 0, burstTime: 8, memoryRequired: 192, priority: 1 },
      { id: 'P2', jobType: JobType.INFERENCE, arrivalTime: 1, burstTime: 3, memoryRequired: 64, priority: 1 },
      { id: 'P3', jobType: JobType.DATA_LOADING, arrivalTime: 2, burstTime: 5, memoryRequired: 128, priority: 2 },
      { id: 'P4', jobType: JobType.TRAINING, arrivalTime: 4, burstTime: 6, memoryRequired: 160, priority: 2 },
      { id: 'P5', jobType: JobType.INFERENCE, arrivalTime: 5, burstTime: 2, memoryRequired: 48, priority: 1 },
      { id: 'P6', jobType: JobType.DATA_LOADING, arrivalTime: 7, burstTime: 4, memoryRequired: 96, priority: 3 }
    ]
  }
};
