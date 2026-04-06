import "@/App.css";
import { useSimulation } from './store/useSimulation';
import { ControlPanel } from './components/ControlPanel';
import { CPUTimeline } from './components/CPUTimeline';
import { ProcessTable } from './components/ProcessTable';
import { MemoryView } from './components/MemoryView';
import { IOQueue } from './components/IOQueue';
import { EventLog } from './components/EventLog';
import { MetricsPanel } from './components/MetricsPanel';
import { ExplanationCard } from './components/ExplanationCard';

function App() {
  const { state, actions, getMetricsSummary } = useSimulation();

  return (
    <div className="min-h-screen bg-slate-50 font-ibm-plex" data-testid="app-container">
      {/* Control Panel - Sticky Header */}
      <ControlPanel state={state} actions={actions} />

      {/* Main Dashboard */}
      <main className="max-w-[1600px] mx-auto p-4 md:p-6">
        {/* Explanation Card */}
        <ExplanationCard state={state} />

        {/* Control Room Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {/* CPU Timeline - Large, spans 3 columns */}
          <div className="col-span-1 md:col-span-2 lg:col-span-3 row-span-2 min-h-[300px]">
            <CPUTimeline state={state} />
          </div>

          {/* Metrics Panel - Right side */}
          <div className="col-span-1 row-span-2 min-h-[300px]">
            <MetricsPanel state={state} getMetricsSummary={getMetricsSummary} />
          </div>

          {/* Process Table */}
          <div className="col-span-1 lg:col-span-2 min-h-[300px]">
            <ProcessTable state={state} />
          </div>

          {/* Memory View */}
          <div className="col-span-1 min-h-[300px]">
            <MemoryView state={state} />
          </div>

          {/* I/O Queue */}
          <div className="col-span-1 min-h-[300px]">
            <IOQueue state={state} />
          </div>

          {/* Event Log - Full width */}
          <div className="col-span-1 md:col-span-3 lg:col-span-4 min-h-[200px] max-h-[300px]">
            <EventLog state={state} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
