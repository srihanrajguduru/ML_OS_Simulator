/**
 * Attempt to allocate memory for a process
 * @param {Object} memory - Memory state object
 * @param {string} processId - Process ID requesting memory
 * @param {number} required - Memory units required
 * @returns {{ success: boolean, memory: Object, allocatedFrames: number[] }}
 */
export function allocateMemory(memory, processId, required) {
  const framesNeeded = Math.ceil(required / memory.pageSize);
  const freeFrameIndices = [];

  // Find free frames
  for (let i = 0; i < memory.frames.length && freeFrameIndices.length < framesNeeded; i++) {
    if (memory.frames[i] === null) {
      freeFrameIndices.push(i);
    }
  }

  // Check if enough frames available
  if (freeFrameIndices.length < framesNeeded) {
    return {
      success: false,
      memory,
      allocatedFrames: [],
      shortage: (framesNeeded - freeFrameIndices.length) * memory.pageSize
    };
  }

  // Allocate frames
  const newFrames = [...memory.frames];
  for (const idx of freeFrameIndices) {
    newFrames[idx] = processId;
  }

  return {
    success: true,
    memory: {
      ...memory,
      used: memory.used + required,
      frames: newFrames
    },
    allocatedFrames: freeFrameIndices
  };
}

/**
 * Free memory allocated to a process
 * @param {Object} memory - Memory state object
 * @param {string} processId - Process ID to free
 * @param {number} amount - Amount to free
 * @returns {Object} - Updated memory state
 */
export function freeMemory(memory, processId, amount) {
  const newFrames = memory.frames.map(frame => 
    frame === processId ? null : frame
  );

  return {
    ...memory,
    used: Math.max(0, memory.used - amount),
    frames: newFrames
  };
}

/**
 * Get memory statistics
 * @param {Object} memory - Memory state
 * @returns {Object}
 */
export function getMemoryStats(memory) {
  const usedFrames = memory.frames.filter(f => f !== null).length;
  const totalFrames = memory.frames.length;
  const utilizationPercent = (usedFrames / totalFrames) * 100;

  // Count processes in memory
  const processesInMemory = new Set(memory.frames.filter(f => f !== null));

  return {
    usedFrames,
    totalFrames,
    freeFrames: totalFrames - usedFrames,
    utilizationPercent: Math.round(utilizationPercent),
    usedMB: memory.used,
    totalMB: memory.total,
    freeMB: memory.total - memory.used,
    processCount: processesInMemory.size
  };
}

/**
 * Check if enough memory is available
 * @param {Object} memory 
 * @param {number} required 
 * @returns {boolean}
 */
export function hasEnoughMemory(memory, required) {
  const framesNeeded = Math.ceil(required / memory.pageSize);
  const freeFrames = memory.frames.filter(f => f === null).length;
  return freeFrames >= framesNeeded;
}
