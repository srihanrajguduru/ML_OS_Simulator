import { useState } from 'react';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  Play, 
  Pause, 
  ArrowClockwise, 
  CaretRight,
  Plus,
  Lightning,
  Desktop,
  CloudArrowUp,
  Info
} from '@phosphor-icons/react';
import { 
  SystemMode, 
  SchedulingAlgorithm, 
  JobType, 
  PresetScenarios 
} from '../engine/types';

export function ControlPanel({ state, actions }) {
  const [newProcess, setNewProcess] = useState({
    id: '',
    jobType: JobType.TRAINING,
    arrivalTime: 0,
    burstTime: 8,
    memoryRequired: 128,
    priority: 1
  });

  const handleCreateProcess = () => {
    if (!newProcess.id) {
      const nextId = `P${state.processes.length + 1}`;
      actions.createProcess({ ...newProcess, id: nextId });
    } else {
      actions.createProcess(newProcess);
    }
    setNewProcess({
      id: '',
      jobType: JobType.TRAINING,
      arrivalTime: 0,
      burstTime: 8,
      memoryRequired: 128,
      priority: 1
    });
  };

  const speedLabels = {
    250: 'Very Fast',
    500: 'Fast',
    1000: 'Normal',
    2000: 'Slow'
  };

  return (
    <div 
      data-testid="control-panel"
      className="bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-50"
    >
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-4">
        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          {/* Title */}
          <div className="flex items-center gap-2">
            <Lightning weight="fill" className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 font-ibm-plex">
              ML OS Simulator
            </h1>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 rounded-md">
            <Desktop className="w-4 h-4 text-slate-600" />
            <span className={`text-sm font-medium ${state.mode === SystemMode.LOCAL ? 'text-slate-900' : 'text-slate-400'}`}>
              Local
            </span>
            <Switch
              data-testid="mode-toggle"
              checked={state.mode === SystemMode.DATA_CENTER}
              onCheckedChange={(checked) => 
                actions.switchMode(checked ? SystemMode.DATA_CENTER : SystemMode.LOCAL)
              }
            />
            <span className={`text-sm font-medium ${state.mode === SystemMode.DATA_CENTER ? 'text-slate-900' : 'text-slate-400'}`}>
              Data Center
            </span>
            <CloudArrowUp className="w-4 h-4 text-slate-600" />
          </div>

          {/* Algorithm Selector */}
          <Select
            value={state.algorithm}
            onValueChange={actions.setAlgorithm}
          >
            <SelectTrigger data-testid="algorithm-select" className="w-[180px]">
              <SelectValue placeholder="Algorithm" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SchedulingAlgorithm.FCFS}>FCFS</SelectItem>
              <SelectItem value={SchedulingAlgorithm.SJF}>SJF</SelectItem>
              <SelectItem value={SchedulingAlgorithm.ROUND_ROBIN}>Round Robin</SelectItem>
            </SelectContent>
          </Select>

          {/* Preset Selector */}
          <Select onValueChange={actions.loadPreset}>
            <SelectTrigger data-testid="preset-select" className="w-[200px]">
              <SelectValue placeholder="Load Preset..." />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PresetScenarios).map(([key, scenario]) => (
                <SelectItem key={key} value={key}>
                  {scenario.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Speed Slider */}
          <div className="flex items-center gap-3 min-w-[180px]">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Speed</span>
            <Slider
              data-testid="speed-slider"
              value={[state.tickSpeed]}
              onValueChange={([val]) => actions.setTickSpeed(val)}
              min={250}
              max={2000}
              step={250}
              className="w-24"
            />
            <span className="text-xs text-slate-600 w-16">{speedLabels[state.tickSpeed]}</span>
          </div>

          {/* Explanation Toggle */}
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-slate-500" />
            <span className="text-sm text-slate-600">Explain</span>
            <Switch
              data-testid="explanation-toggle"
              checked={state.explanationMode}
              onCheckedChange={actions.toggleExplanationMode}
            />
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Create Job Button */}
          <Dialog>
            <DialogTrigger asChild>
              <Button data-testid="create-job-btn" variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Create ML Job
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New ML Job</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="jobId" className="text-right">ID</Label>
                  <Input
                    id="jobId"
                    data-testid="job-id-input"
                    placeholder={`P${state.processes.length + 1}`}
                    value={newProcess.id}
                    onChange={(e) => setNewProcess({ ...newProcess, id: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Type</Label>
                  <Select
                    value={newProcess.jobType}
                    onValueChange={(val) => setNewProcess({ ...newProcess, jobType: val })}
                  >
                    <SelectTrigger data-testid="job-type-select" className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={JobType.TRAINING}>Training</SelectItem>
                      <SelectItem value={JobType.INFERENCE}>Inference</SelectItem>
                      <SelectItem value={JobType.DATA_LOADING}>Data Loading</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="arrival" className="text-right">Arrival Time</Label>
                  <Input
                    id="arrival"
                    data-testid="arrival-input"
                    type="number"
                    value={newProcess.arrivalTime}
                    onChange={(e) => setNewProcess({ ...newProcess, arrivalTime: parseInt(e.target.value) || 0 })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="burst" className="text-right">Burst Time</Label>
                  <Input
                    id="burst"
                    data-testid="burst-input"
                    type="number"
                    value={newProcess.burstTime}
                    onChange={(e) => setNewProcess({ ...newProcess, burstTime: parseInt(e.target.value) || 1 })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="memory" className="text-right">Memory (MB)</Label>
                  <Input
                    id="memory"
                    data-testid="memory-input"
                    type="number"
                    value={newProcess.memoryRequired}
                    onChange={(e) => setNewProcess({ ...newProcess, memoryRequired: parseInt(e.target.value) || 64 })}
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button data-testid="create-job-submit" onClick={handleCreateProcess}>
                    Create Job
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Playback Controls */}
          <div className="flex items-center gap-2">
            <Button
              data-testid="step-btn"
              variant="outline"
              size="icon"
              onClick={actions.stepForward}
              disabled={state.isRunning || state.processes.length === 0}
            >
              <CaretRight className="w-4 h-4" />
            </Button>
            
            {state.isRunning ? (
              <Button
                data-testid="pause-btn"
                variant="default"
                size="icon"
                onClick={actions.pause}
              >
                <Pause className="w-4 h-4" weight="fill" />
              </Button>
            ) : (
              <Button
                data-testid="play-btn"
                variant="default"
                size="icon"
                onClick={actions.start}
                disabled={state.processes.length === 0}
              >
                <Play className="w-4 h-4" weight="fill" />
              </Button>
            )}
            
            <Button
              data-testid="reset-btn"
              variant="outline"
              size="icon"
              onClick={actions.reset}
            >
              <ArrowClockwise className="w-4 h-4" />
            </Button>
          </div>

          {/* Time Display */}
          <div className="px-3 py-1.5 bg-slate-900 text-white rounded-md font-mono text-sm">
            T: {state.currentTime}
          </div>
        </div>
      </div>
    </div>
  );
}
