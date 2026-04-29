import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ProcessState, JobProfiles } from '../engine/types';

const stateColors = {
  [ProcessState.RUNNING]: 'bg-blue-600',
  [ProcessState.READY]: 'bg-amber-400',
  [ProcessState.WAITING_IO]: 'bg-orange-500',
  [ProcessState.BLOCKED_MEMORY]: 'bg-red-600',
  [ProcessState.TERMINATED]: 'bg-slate-700',
  [ProcessState.NEW]: 'bg-slate-300'
};

const jobTypeColors = {
  training: 'bg-blue-600',
  inference: 'bg-emerald-600',
  data_loading: 'bg-amber-600'
};

export function CPUTimeline({ state }) {
  const scrollRef = useRef(null);
  const { processes, currentTime, config, runningProcesses } = state;

  // Auto-scroll to latest time
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [currentTime]);

  // Build timeline data
  const timelineWidth = Math.max(currentTime + 10, 30);
  const tickWidth = 40; // pixels per tick

  // Generate time markers
  const timeMarkers = Array.from({ length: timelineWidth }, (_, i) => i);

  return (
    <div 
      data-testid="cpu-timeline"
      className="bg-white rounded-md border border-slate-200 shadow-sm h-full flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-200">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          CPU Timeline (Gantt Chart)
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          {config.cpuCores} Core{config.cpuCores > 1 ? 's' : ''} | {state.mode === 'local' ? 'Local OS' : 'Data Center'}
        </p>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-x-auto overflow-y-hidden p-4"
      >
        <div style={{ minWidth: timelineWidth * tickWidth + 100 }}>
          {/* Time axis */}
          <div className="flex items-end h-6 mb-2 ml-16">
            {timeMarkers.map((t) => (
              <div
                key={t}
                className="flex-shrink-0 text-xs text-slate-400 font-mono"
                style={{ width: tickWidth }}
              >
                {t % 5 === 0 ? t : ''}
              </div>
            ))}
          </div>

          {/* Core lanes */}
          {Array.from({ length: config.cpuCores }).map((_, coreIdx) => (
            <div key={coreIdx} className="flex items-center mb-2">
              <div className="w-16 flex-shrink-0 text-xs font-medium text-slate-600">
                Core {coreIdx}
              </div>
              <div 
                className="flex-1 h-10 bg-slate-100 rounded relative"
                style={{ width: timelineWidth * tickWidth }}
              >
                {/* Grid lines */}
                <div className="absolute inset-0 flex">
                  {timeMarkers.map((t) => (
                    <div
                      key={t}
                      className={`h-full border-l ${t === currentTime ? 'border-red-400 border-2' : 'border-slate-200'}`}
                      style={{ width: tickWidth }}
                    />
                  ))}
                </div>

                {/* Process blocks */}
                {processes.map((process) => {
                  const history = process.timelineHistory?.filter(h => h.core === coreIdx) || [];
                  if (history.length === 0) return null;

                  // Sort history by time
                  const sortedHistory = [...history].sort((a, b) => a.time - b.time);

                  // Group consecutive ticks into segments
                  const segments = [];
                  let currentSegment = null;

                  for (const entry of sortedHistory) {
                    if (!currentSegment) {
                      currentSegment = {
                        processId: process.id,
                        jobType: process.jobType,
                        startTime: entry.time,
                        endTime: entry.time + 1
                      };
                    } else if (currentSegment.endTime === entry.time) {
                      // Consecutive tick
                      currentSegment.endTime = entry.time + 1;
                    } else {
                      // Gap - start new segment
                      segments.push(currentSegment);
                      currentSegment = {
                        processId: process.id,
                        jobType: process.jobType,
                        startTime: entry.time,
                        endTime: entry.time + 1
                      };
                    }
                  }
                  if (currentSegment) segments.push(currentSegment);

                  return segments.map((segment, idx) => (
                    <motion.div
                      key={`${process.id}-${segment.startTime}-${idx}`}
                      data-testid={`timeline-block-${process.id}`}
                      initial={{ opacity: 0, scaleX: 0 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      className={`absolute h-8 top-1 ${jobTypeColors[segment.jobType]} rounded flex items-center justify-center text-white text-xs font-medium shadow-sm`}
                      style={{
                        left: segment.startTime * tickWidth + 2,
                        width: Math.max((segment.endTime - segment.startTime) * tickWidth - 4, 20),
                        transformOrigin: 'left'
                      }}
                    >
                      {segment.processId}
                    </motion.div>
                  ));
                })}

                {/* Current time indicator */}
                <motion.div
                  className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                  style={{ left: currentTime * tickWidth }}
                  layoutId={`time-indicator-${coreIdx}`}
                />
              </div>
            </div>
          ))}

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 ml-16">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-600" />
              <span className="text-xs text-slate-600">Training</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-emerald-600" />
              <span className="text-xs text-slate-600">Inference</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-amber-600" />
              <span className="text-xs text-slate-600">Data Loading</span>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <div className="w-0.5 h-4 bg-red-500" />
              <span className="text-xs text-slate-600">Current Time</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
