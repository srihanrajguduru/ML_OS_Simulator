import { motion, AnimatePresence } from 'framer-motion';
import { Progress } from './ui/progress';
import { HardDrives, Timer } from '@phosphor-icons/react';
import { JobProfiles } from '../engine/types';

export function IOQueue({ state }) {
  const { ioQueue, processes, config } = state;

  // Get process details for each IO item
  const ioItems = ioQueue.map(io => {
    const process = processes.find(p => p.id === io.processId);
    return {
      ...io,
      process
    };
  });

  return (
    <div 
      data-testid="io-queue"
      className="bg-white rounded-md border border-slate-200 shadow-sm h-full flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <HardDrives className="w-4 h-4 text-slate-500" />
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            I/O Queue
          </h3>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {ioQueue.length} waiting | Latency: {config.diskLatency}
        </p>
      </div>

      <div className="flex-1 p-4 overflow-auto">
        <AnimatePresence mode="popLayout">
          {ioItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-slate-400 text-sm"
            >
              No I/O operations in progress
            </motion.div>
          ) : (
            <div className="space-y-3">
              {ioItems.map((item) => (
                <motion.div
                  key={item.processId}
                  data-testid={`io-item-${item.processId}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-3 bg-orange-50 border border-orange-200 rounded-md"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium text-sm text-slate-900">
                        {item.processId}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.process ? JobProfiles[item.process.jobType]?.name : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-orange-600">
                      <Timer className="w-3 h-3" />
                      <span className="text-xs font-mono">{item.remaining} ticks</span>
                    </div>
                  </div>
                  
                  <Progress 
                    value={100 - (item.remaining / (item.process?.ioRemaining || item.remaining + 1)) * 100}
                    className="h-1.5"
                  />
                  
                  <div className="mt-1 text-xs text-slate-500">
                    {item.process?.jobType === 'data_loading' 
                      ? 'Loading dataset from disk...'
                      : item.process?.jobType === 'training'
                        ? 'Saving checkpoint...'
                        : 'Disk I/O in progress...'}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Disk latency info */}
        <div className="mt-4 p-3 bg-slate-50 rounded-md">
          <div className="text-xs text-slate-500">
            <strong>Disk Latency:</strong> {config.diskLatency === 1 ? 'Low (SSD/NVMe)' : 'High (HDD)'}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {state.mode === 'local' 
              ? 'Local disk access adds significant delay'
              : 'Data center uses high-speed storage'}
          </div>
        </div>
      </div>
    </div>
  );
}
