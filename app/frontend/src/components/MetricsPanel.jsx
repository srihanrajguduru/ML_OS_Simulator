import { motion } from 'framer-motion';
import { ChartBar, Clock, Cpu, TrendUp } from '@phosphor-icons/react';

export function MetricsPanel({ state, getMetricsSummary }) {
  const metrics = getMetricsSummary();
  const { config, processes } = state;

  const metricCards = [
    {
      label: 'Avg Wait Time',
      value: `${metrics.avgWaitingTime}`,
      unit: 'ticks',
      icon: Clock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Avg Turnaround',
      value: `${metrics.avgTurnaroundTime}`,
      unit: 'ticks',
      icon: TrendUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      label: 'CPU Utilization',
      value: `${metrics.cpuUtilization}`,
      unit: '%',
      icon: Cpu,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50'
    },
    {
      label: 'Throughput',
      value: `${metrics.throughput}`,
      unit: 'proc/tick',
      icon: ChartBar,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    }
  ];

  return (
    <div 
      data-testid="metrics-panel"
      className="bg-white rounded-md border border-slate-200 shadow-sm h-full flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-200">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          Performance Metrics
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          {metrics.completedCount}/{metrics.totalCount} completed
        </p>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {metricCards.map((metric, idx) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            data-testid={`metric-${metric.label.toLowerCase().replace(/\s/g, '-')}`}
            className={`p-3 rounded-md ${metric.bgColor}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <metric.icon className={`w-4 h-4 ${metric.color}`} />
              <span className="text-xs text-slate-600">{metric.label}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-semibold font-mono ${metric.color}`}>
                {metric.value}
              </span>
              <span className="text-xs text-slate-500">{metric.unit}</span>
            </div>
          </motion.div>
        ))}

        {/* System Info */}
        <div className="pt-4 border-t border-slate-200">
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-3">
            System Config
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Mode</span>
              <span className="font-medium text-slate-700">{config.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">CPU Cores</span>
              <span className="font-mono text-slate-700">{config.cpuCores}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Memory</span>
              <span className="font-mono text-slate-700">{config.totalMemory}MB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Time Quantum</span>
              <span className="font-mono text-slate-700">{config.timeQuantum} ticks</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Context Switch</span>
              <span className="font-mono text-slate-700">{config.contextSwitchCost} tick</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
