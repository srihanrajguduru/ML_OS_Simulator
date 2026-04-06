import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from './ui/scroll-area';
import { ListBullets } from '@phosphor-icons/react';

const logTypeStyles = {
  arrival: 'text-blue-600',
  dispatch: 'text-emerald-600',
  completion: 'text-slate-700 font-medium',
  io_start: 'text-orange-600',
  io_complete: 'text-orange-500',
  page_fault: 'text-red-600 font-medium',
  memory_allocated: 'text-emerald-500',
  context_switch: 'text-amber-600',
  mode_switch: 'text-indigo-600',
  preset: 'text-indigo-600',
  created: 'text-slate-500'
};

export function EventLog({ state }) {
  const { logs } = state;
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);

  // Auto-scroll to bottom on new logs
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs.length]);

  // Get last N logs (most recent first for display)
  const displayLogs = [...logs].reverse().slice(0, 100);

  return (
    <div 
      data-testid="event-log"
      className="bg-white rounded-md border border-slate-200 shadow-sm h-full flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListBullets className="w-4 h-4 text-slate-500" />
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Event Log
          </h3>
        </div>
        <span className="text-xs text-slate-400">{logs.length} events</span>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 font-mono text-xs space-y-1">
          <AnimatePresence initial={false}>
            {displayLogs.map((log, idx) => (
              <motion.div
                key={`${log.time}-${log.type}-${idx}`}
                data-testid={`log-entry-${logs.length - idx - 1}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`py-1 ${logTypeStyles[log.type] || 'text-slate-600'}`}
              >
                {log.message}
              </motion.div>
            ))}
          </AnimatePresence>
          
          {logs.length === 0 && (
            <div className="text-slate-400 py-4 text-center">
              No events yet. Start the simulation.
            </div>
          )}
          
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
    </div>
  );
}
