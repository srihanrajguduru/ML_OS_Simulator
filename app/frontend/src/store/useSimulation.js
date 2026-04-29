import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  createSystemState, 
  SystemMode, 
  SchedulingAlgorithm,
  PresetScenarios
} from '../engine/types';
import { 
  tick, 
  resetSimulation, 
  addProcess, 
  switchMode as switchModeEngine,
  loadPreset as loadPresetEngine
} from '../engine/simulation';

export function useSimulation() {
  const [state, setState] = useState(() => createSystemState(SystemMode.LOCAL));
  const intervalRef = useRef(null);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Start simulation
  const start = useCallback(() => {
    if (state.processes.length === 0) return;
    
    setState(prev => ({ ...prev, isRunning: true }));
    
    intervalRef.current = setInterval(() => {
      setState(prev => {
        if (!prev.isRunning) {
          clearInterval(intervalRef.current);
          return prev;
        }
        const newState = tick(prev);
        if (!newState.isRunning) {
          clearInterval(intervalRef.current);
        }
        return newState;
      });
    }, state.tickSpeed);
  }, [state.tickSpeed, state.processes.length]);

  // Pause simulation
  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState(prev => ({ ...prev, isRunning: false }));
  }, []);

  // Reset simulation
  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState(prev => ({
      ...resetSimulation(prev.mode),
      algorithm: prev.algorithm,
      tickSpeed: prev.tickSpeed,
      explanationMode: prev.explanationMode
    }));
  }, []);

  // Step forward one tick
  const stepForward = useCallback(() => {
    if (state.isRunning) return;
    setState(prev => tick(prev));
  }, [state.isRunning]);

  // Add a new process
  const createProcess = useCallback((processData) => {
    setState(prev => addProcess(prev, processData));
  }, []);

  // Switch between Local and Data Center mode
  const switchMode = useCallback((mode) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState(prev => switchModeEngine(prev, mode));
  }, []);

  // Change scheduling algorithm
  const setAlgorithm = useCallback((algorithm) => {
    setState(prev => ({ ...prev, algorithm }));
  }, []);

  // Change tick speed
  const setTickSpeed = useCallback((speed) => {
    setState(prev => ({ ...prev, tickSpeed: speed }));
    
    // If running, restart with new speed
    if (state.isRunning && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setState(prev => {
          if (!prev.isRunning) {
            clearInterval(intervalRef.current);
            return prev;
          }
          const newState = tick(prev);
          if (!newState.isRunning) {
            clearInterval(intervalRef.current);
          }
          return newState;
        });
      }, speed);
    }
  }, [state.isRunning]);

  // Toggle explanation mode
  const toggleExplanationMode = useCallback(() => {
    setState(prev => ({ ...prev, explanationMode: !prev.explanationMode }));
  }, []);

  // Load preset scenario
  const loadPreset = useCallback((presetKey) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    const scenario = PresetScenarios[presetKey];
    if (scenario) {
      setState(prev => loadPresetEngine(prev, scenario));
    }
  }, []);

  // Calculate summary metrics
  const getMetricsSummary = useCallback(() => {
    const { metrics, processes } = state;
    const completed = processes.filter(p => p.state === 'terminated');
    
    if (completed.length === 0) {
      return {
        avgWaitingTime: 0,
        avgTurnaroundTime: 0,
        cpuUtilization: 0,
        throughput: 0,
        completedCount: 0,
        totalCount: processes.length
      };
    }

    const avgWaitingTime = completed.reduce((sum, p) => sum + p.waitingTime, 0) / completed.length;
    const avgTurnaroundTime = completed.reduce((sum, p) => sum + p.turnaroundTime, 0) / completed.length;

    return {
      avgWaitingTime: avgWaitingTime.toFixed(1),
      avgTurnaroundTime: avgTurnaroundTime.toFixed(1),
      cpuUtilization: metrics.cpuUtilization,
      throughput: metrics.throughput,
      completedCount: completed.length,
      totalCount: processes.length
    };
  }, [state]);

  return {
    state,
    actions: {
      start,
      pause,
      reset,
      stepForward,
      createProcess,
      switchMode,
      setAlgorithm,
      setTickSpeed,
      toggleExplanationMode,
      loadPreset
    },
    getMetricsSummary
  };
}
