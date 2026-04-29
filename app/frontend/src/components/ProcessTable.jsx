import { motion, AnimatePresence } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { ProcessState, JobProfiles } from '../engine/types';

const stateBadgeStyles = {
  [ProcessState.NEW]: 'bg-slate-200 text-slate-700',
  [ProcessState.READY]: 'bg-amber-400 text-slate-900',
  [ProcessState.RUNNING]: 'bg-blue-600 text-white',
  [ProcessState.WAITING_IO]: 'bg-orange-500 text-white',
  [ProcessState.BLOCKED_MEMORY]: 'bg-red-600 text-white animate-pulse',
  [ProcessState.TERMINATED]: 'bg-slate-700 text-white'
};

const stateLabels = {
  [ProcessState.NEW]: 'New',
  [ProcessState.READY]: 'Ready',
  [ProcessState.RUNNING]: 'Running',
  [ProcessState.WAITING_IO]: 'I/O Wait',
  [ProcessState.BLOCKED_MEMORY]: 'Blocked',
  [ProcessState.TERMINATED]: 'Done'
};

export function ProcessTable({ state }) {
  const { processes, runningProcesses } = state;

  // Sort: running first, then ready, then others
  const sortedProcesses = [...processes].sort((a, b) => {
    const order = {
      [ProcessState.RUNNING]: 0,
      [ProcessState.READY]: 1,
      [ProcessState.WAITING_IO]: 2,
      [ProcessState.BLOCKED_MEMORY]: 3,
      [ProcessState.NEW]: 4,
      [ProcessState.TERMINATED]: 5
    };
    return (order[a.state] ?? 6) - (order[b.state] ?? 6);
  });

  return (
    <div 
      data-testid="process-table"
      className="bg-white rounded-md border border-slate-200 shadow-sm h-full flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-200">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          Process Queue
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          {processes.length} processes | {processes.filter(p => p.state === ProcessState.TERMINATED).length} completed
        </p>
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="w-16 font-mono text-xs">ID</TableHead>
              <TableHead className="text-xs">Type</TableHead>
              <TableHead className="text-xs">State</TableHead>
              <TableHead className="text-xs text-right">Remaining</TableHead>
              <TableHead className="text-xs text-right">Memory</TableHead>
              <TableHead className="text-xs text-right">Arrival</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {sortedProcesses.map((process) => (
                <motion.tr
                  key={process.id}
                  data-testid={`process-row-${process.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`border-b transition-colors ${
                    process.state === ProcessState.RUNNING 
                      ? 'bg-blue-50' 
                      : process.state === ProcessState.BLOCKED_MEMORY
                        ? 'bg-red-50'
                        : ''
                  }`}
                >
                  <TableCell className="font-mono font-medium text-sm">
                    {process.id}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600">
                      {JobProfiles[process.jobType]?.name}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={`${stateBadgeStyles[process.state]} text-xs px-2 py-0.5`}
                    >
                      {stateLabels[process.state]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {process.state === ProcessState.TERMINATED ? (
                      <span className="text-slate-400">-</span>
                    ) : (
                      <span>{process.remainingTime}/{process.burstTime}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {process.allocatedMemory > 0 ? (
                      <span className="text-emerald-600">{process.allocatedMemory}MB</span>
                    ) : (
                      <span className="text-slate-400">{process.memoryRequired}MB</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm text-slate-500">
                    T{process.arrivalTime}
                  </TableCell>
                </motion.tr>
              ))}
            </AnimatePresence>
            {processes.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                  No processes. Create an ML job or load a preset.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
