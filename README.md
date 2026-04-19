# OS ML Simulator

A fully interactive, visually rich OS simulation web application that demonstrates how an operating system manages machine learning workloads. The project visualizes process scheduling, memory management, and I/O handling, contrasting localized OS performance with Data Center execution modes.

## Tech Stack

- **Frontend:** React 19, Tailwind CSS, Shadcn UI
- **Build Tool:** Create React App with Craco
- **Icons & Animation:** Phosphor Icons, Framer Motion
- **Backend (Optional):** FastAPI, MongoDB (for remote status checks)

## Features

- **Process Lifecycle Simulation:** Visualizes transitions between NEW, READY, RUNNING, WAITING, BLOCKED, and TERMINATED states.
- **Dynamic Scheduling Algorithms:** Includes FCFS, SJF, and Round Robin.
- **Memory Management Visualization:** Highlights frame allocation and page faults.
- **Real-Time Dashboards:** Features interactive Gantt charts, process tables, an event log, and metrics panel.
- **Comparison Modes:** Run workloads natively or in an emulated high-performance data center mode.

## Project Structure

```
app/
├── frontend/             # Single-page React application
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── engine/       # Simulation logic and types
│   │   ├── hooks/        # Custom React hooks
│   │   ├── lib/          # Utilities
│   │   └── store/        # State management (useSimulation)
│   └── public/           # Static assets
└── backend/              # Optional Python tracking backend
```

## How to Run

### Frontend (Local Development)
1. Open a terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npm start
   ```
The application will automatically open in your default browser at `http://localhost:3000`.

### Backend (Optional)
This project focuses on the frontend, but if you want to run the backend:
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and start it:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # On Windows
   # source venv/bin/activate  # On macOS/Linux
   ```
3. Install the requirements and run the server:
   ```bash
   pip install -r requirements.txt
   uvicorn server:app --reload
   ```

## Deployment

### Deploying to Vercel
This project includes a `vercel.json` file in the root directory configured to build and deploy the React frontend automatically.

1. Import the repository in your Vercel Dashboard.
2. Vercel will automatically detect the settings from `vercel.json` and build your `frontend` directory.
3. Once built, your site will be live on the generated Vercel domain.
