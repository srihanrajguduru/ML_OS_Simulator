# Interactive OS Simulator for ML Workloads - PRD

## Original Problem Statement
Build a production-quality Interactive OS Simulator for Machine Learning Workloads that visually demonstrates how an operating system manages ML training/inference jobs and why performance differs between a Local OS and a Data Center.

## User Personas
1. **CS Students** - Learning OS concepts (scheduling, memory, I/O)
2. **ML Engineers** - Understanding infrastructure bottlenecks
3. **Educators** - Teaching OS fundamentals visually

## Core Requirements (Static)
- Step-driven, animated, explainable simulation
- Process lifecycle and scheduling visualization
- Memory allocation with page faults
- I/O (dataset loading) delay simulation
- CPU timeline (Gantt chart)
- Local OS vs Data Center mode comparison
- Explanation mode for educational purposes

## What's Been Implemented (2026-04-06)
- [x] 3-layer architecture: Simulation Engine → State Store → Renderer
- [x] Process lifecycle: NEW → READY → RUNNING → WAITING_IO → BLOCKED_MEMORY → TERMINATED
- [x] ML Job Profiles: Training (high CPU/memory), Inference (medium), Data Loading (high I/O)
- [x] Scheduling Algorithms: FCFS, SJF, Round Robin with time quantum
- [x] Memory Module with frame allocation and page fault simulation
- [x] I/O Module with queue and disk latency
- [x] Mode Switch: Local OS (1 core, 512MB, high latency) vs Data Center (4 cores, 4096MB, low latency)
- [x] UI Components: Control Panel, CPU Timeline, Process Table, Memory View, I/O Queue, Event Log, Metrics Panel
- [x] Explanation Mode with step-by-step descriptions
- [x] Preset Scenarios: Heavy Training Load, I/O Bottleneck, Memory Pressure, Mixed Workload
- [x] Professional light theme with IBM Plex Sans/Mono fonts

## Prioritized Backlog

### P0 - Critical (Done)
- [x] Core simulation engine
- [x] All UI components
- [x] Mode comparison (Local vs Data Center)

### P1 - Important
- [ ] Side-by-side comparison chart (run both modes and overlay results)
- [ ] Export simulation results to JSON
- [ ] Custom preset creation and saving

### P2 - Nice to Have
- [ ] Priority-based scheduling algorithm
- [ ] Multi-level feedback queue
- [ ] Virtual memory paging simulation
- [ ] Network I/O simulation for distributed training

## Next Tasks
1. Add comparison view to show Local vs Data Center metrics side-by-side
2. Implement results export functionality
3. Add more advanced scheduling algorithms
