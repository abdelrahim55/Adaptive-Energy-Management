:::writing{variant="document" id="62841"}
# Adaptive Energy Management – Energy Lab

An intelligent energy management system powered by **Reinforcement Learning**, featuring MAPPO and Double DQN agents inside an interactive 3D energy simulation environment.

## Project Overview

This project develops an adaptive energy management system that simulates energy consumption, solar generation, battery storage, and grid interaction.

It uses trained Reinforcement Learning agents to make energy management decisions and evaluate their performance under different scenarios.

## Key Features

- **MAPPO:** Multi-Agent Proximal Policy Optimization.
- **Double DQN:** Deep Reinforcement Learning agent.
- **Energy Simulation:** Hourly energy management simulation.
- **Battery Management:** Charging, discharging, and reserve recovery.
- **Outage Scenarios:** Evaluation under grid outage conditions.
- **Interactive 3D GUI:** Real-time visualization using React and Three.js.
- **Explainable AI (XAI):** Analysis and interpretation of agent decisions.
- **Model Comparison:** Compare different trained agents under identical scenarios.

## System Architecture

```text
Interactive 3D Frontend
     React + Three.js
            |
            v
       FastAPI Backend
            |
            v
       Energy Simulator
            |
            v
    Reinforcement Learning
       /           \
     MAPPO      Double DQN
       \           /
            |
            v
    Energy Management
   Solar | Battery | Grid
```

## Technologies

| Technology | Purpose |
|---|---|
| Python | Backend and simulation |
| PyTorch | Deep Learning |
| Gymnasium | RL Environment |
| FastAPI | Backend API |
| React | Frontend |
| Three.js | 3D Visualization |
| Pandas / NumPy | Data Processing |
| Matplotlib | Evaluation and Visualization |

## Project Structure

```text
AEM_Energy_Lab/
├── app.py
├── launch.py
├── Start.bat
├── requirements.txt
├── source_code/
│   ├── artifacts/
│   ├── configs/
│   ├── data/
│   ├── notebooks/
│   ├── scripts/
│   ├── src/
│   └── tests/
├── tests/
├── web/
│   ├── dist/
│   └── src/
├── third_party_licenses/
├── README.md
└── README_AR.md
```

## Installation and Setup

### Requirements

- Windows 10/11
- Python 3.12 or 3.13 (64-bit)
- Internet connection for the initial dependency installation

### Run the Application

1. Clone the repository:

```bash
git clone https://github.com/abdelrahim55/Adaptive-Energy-Management.git
cd Adaptive-Energy-Management
```

2. Run the startup script:

```bat
Start.bat
```

3. Open the application:

```text
http://127.0.0.1:8765
```

The startup script creates the Python virtual environment and installs the required dependencies on the first run.

## Running Tests

```powershell
.\.venv\Scripts\python.exe -m pytest tests -q
```

The original research tests are also available under `source_code/tests`.

## Trained Models

The repository includes trained model checkpoints for MAPPO and Double DQN, including multiple training seeds and improved MAPPO variants.

These checkpoints allow the application to run trained agents without retraining from scratch.

## Notes

- The application uses CPU-based PyTorch.
- The original trained models and research implementation are preserved.
- The 3D environment is an interactive visualization of the energy management simulation.
- Unreal Engine and Blender are not required to run the GUI.

## Author

**Abdelrahim55**

GitHub: [@abdelrahim55](https://github.com/abdelrahim55)

---

**Adaptive Energy Management – Reinforcement Learning Research Project**
:::