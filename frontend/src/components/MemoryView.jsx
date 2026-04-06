import { motion } from 'framer-motion';
import { getMemoryStats } from '../engine/memory';

// Generate consistent colors for process IDs
const processColors = {};
const colorPalette = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-indigo-500',
  'bg-cyan-500',
  'bg-orange-500',
  'bg-pink-500'
];

function getProcessColor(processId) {
  if (!processId) return 'bg-slate-100';
  if (!processColors[processId]) {
    const idx = Object.keys(processColors).length % colorPalette.length;
    processColors[processId] = colorPalette[idx];
  }
  return processColors[processId];
}

export function MemoryView({ state }) {
  const { memory } = state;
  const stats = getMemoryStats(memory);

  // Calculate grid dimensions
  const totalFrames = memory.frames.length;
  const cols = Math.min(8, totalFrames);
  const rows = Math.ceil(totalFrames / cols);

  return (
    <div 
      data-testid="memory-view"
      className="bg-white rounded-md border border-slate-200 shadow-sm h-full flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-200">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          Memory Frames
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          {stats.usedFrames}/{stats.totalFrames} frames ({stats.utilizationPercent}%)
        </p>
      </div>

      <div className="flex-1 p-4 overflow-auto">
        {/* Memory bar */}
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-4">
          <motion.div
            className="h-full bg-blue-600"
            initial={{ width: 0 }}
            animate={{ width: `${stats.utilizationPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Memory stats */}
        <div className="flex justify-between text-xs text-slate-500 mb-4">
          <span>Used: {stats.usedMB}MB</span>
          <span>Free: {stats.freeMB}MB</span>
          <span>Total: {stats.totalMB}MB</span>
        </div>

        {/* Frame grid */}
        <div 
          className="grid gap-1"
          style={{ 
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` 
          }}
        >
          {memory.frames.map((frame, idx) => (
            <motion.div
              key={idx}
              data-testid={`memory-frame-${idx}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`
                aspect-square rounded 
                ${getProcessColor(frame)}
                ${frame ? 'text-white' : 'text-slate-400 border border-slate-200'}
                flex items-center justify-center text-xs font-mono font-medium
                transition-colors duration-200
              `}
              title={frame ? `${frame} - Frame ${idx}` : `Empty - Frame ${idx}`}
            >
              {frame || ''}
            </motion.div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(processColors).map(([pid, color]) => (
            <div key={pid} className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded ${color}`} />
              <span className="text-xs text-slate-600">{pid}</span>
            </div>
          ))}
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-slate-100 border border-slate-200" />
            <span className="text-xs text-slate-600">Free</span>
          </div>
        </div>
      </div>
    </div>
  );
}
