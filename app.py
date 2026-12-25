"""Local AEM digital twin. The original project remains the source of truth."""
from __future__ import annotations
import csv
import hashlib
import json
import math
import sys
from pathlib import Path
from functools import lru_cache
from threading import Lock

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "source_code"
sys.path.insert(0, str(SOURCE / "src"))

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import pandas as pd
import torch
from aem.rl.environment import EnergyEnv
from aem.rl.checkpoints import load_checkpoint
from aem.rl.evaluation import rollout, summarize
from aem.rl.rewards import Reward
from aem.rl.actions import AGENTS, action_label, GRID_CATALOG
from aem.scenarios import list_scenarios, load_scenario

torch.set_num_threads(1)
app = FastAPI(title="AEM Energy Lab")
MODEL_LOCK = Lock()
FINAL = SOURCE / "artifacts/phase3/final_checkpoints"
HIST = SOURCE / "artifacts/person2/gui_handoff"
MODELS = {}
with (FINAL / "CHECKPOINT_MANIFEST.csv").open(encoding="utf-8-sig") as manifest:
    for row in csv.DictReader(manifest):
        MODELS[row["file"]] = dict(path=FINAL / row["file"], sha256=row["sha256"],
             algorithm="Improved MAPPO" if row["file"].startswith("mappo") else "Double DQN", seed=int(row["seed"]), group="Final")
with (HIST / "CHECKPOINT_MANIFEST.csv").open(encoding="utf-8-sig") as manifest:
    for row in csv.DictReader(manifest):
        name=row["Model"]
        MODELS[name] = dict(path=HIST / "checkpoints" / name, sha256=row["SHA256"],
            algorithm="Original MAPPO" if name.startswith("mappo") else "Double DQN", seed=int(name.split("seed")[-1].split(".")[0]),
            group="Historical" if name.startswith("mappo") else "Final")
SCENARIOS = {name: load_scenario(name) for name in list_scenarios() if load_scenario(name).split=="test" and load_scenario(name).split_column=="split"}

def clean(value):
    if isinstance(value, dict): return {k:clean(v) for k,v in value.items()}
    if isinstance(value, (tuple,list)): return [clean(v) for v in value]
    if isinstance(value, pd.Timestamp): return value.isoformat()
    if hasattr(value,"item"): value=value.item()
    if isinstance(value,float) and not math.isfinite(value): return None
    return value

@lru_cache(maxsize=16)
def model_for(name):
    entry=MODELS[name]
    if hashlib.sha256(entry["path"].read_bytes()).hexdigest().lower()!=entry["sha256"].lower():
        raise ValueError("Checkpoint does not match the original manifest")
    return load_checkpoint(entry["path"],device="cpu")

def available_starts(scenario):
    return [block[0] for block in SCENARIOS[scenario].contiguous_blocks()]

def run_episode(name, scenario, start=None):
    if name not in MODELS: raise ValueError("Unknown checkpoint")
    if scenario not in SCENARIOS: raise ValueError("Unknown scenario")
    with MODEL_LOCK:
        model, meta = model_for(name)
        env = EnergyEnv(scenario, Reward(**meta["reward_config"]), full_blocks=True,
                        outage_control=meta["config"].get("outage_control"))
        try:
            start=start or next(iter(env.episodes))
            if start not in env.episodes: raise ValueError("Invalid episode start for scenario")
            frame=rollout(env,start,model)
            totals=summarize(frame,env.system_config.battery,include_billing=True)
            rows=[]
            cumulative_cost=cumulative_co2=cumulative_unmet=cumulative_reward=0.0
            for i, record in enumerate(frame.to_dict("records")):
                timestamp=pd.Timestamp(record["timestamp_utc"])
                cumulative_cost+=record["net_energy_cost_eur"]
                cumulative_co2+=record["import_emissions_kg"]
                cumulative_unmet+=record["unmet_load_kwh"]
                cumulative_reward+=record["reward"]
                bat,grid=int(record["battery_action"]),int(record["grid_action"])
                rows.append(clean({**record, "index":i, "timestamp_utc":timestamp.isoformat(),
                    "timestamp_local":timestamp.tz_convert("Europe/Berlin").isoformat(),
                    "battery_label":action_label("battery",bat),
                    "grid_label":action_label("grid",grid),
                    "grid_selected":{"curtailment":GRID_CATALOG[grid][0],"charge":GRID_CATALOG[grid][1],"export":GRID_CATALOG[grid][2]},
                    "cumulative_cost":cumulative_cost,"cumulative_co2":cumulative_co2,
                    "cumulative_unmet":cumulative_unmet,"cumulative_reward":cumulative_reward}))
            return clean({"checkpoint":name,"algorithm":MODELS[name]["algorithm"],"seed":meta["seed"],
                    "training_step":meta["step"],"scenario":scenario,"start":start,"outage_control":env.outage_control,
                    "battery_nominal_kwh":env.system_config.battery.usable_capacity_kwh,
                    "step_hours":env.system_config.step_hours,"summary":totals,"rows":rows})
        finally:
            env.close()

class RunRequest(BaseModel):
    checkpoint: str
    scenario: str="outage_stress_test"
    start: str|None=None

@app.get("/api/catalog")
def catalog():
    return {"models":[{"file":k, **{a:v for a,v in e.items() if a not in ("path","sha256")}} for k,e in MODELS.items()],
            "scenarios":[{"id":k,"description":s.description,"starts":available_starts(k)} for k,s in SCENARIOS.items()],
            "site":"CoSSMic residential4 · Konstanz, Germany",
            "data_period":"2016–2017","capacity_kwh":13.5,"step_hours":1}

@app.post("/api/run")
def run(req: RunRequest):
    try:
        return run_episode(req.checkpoint,req.scenario,req.start)
    except ValueError as exc:
        raise HTTPException(status_code=400,detail=str(exc))

@app.get("/api/health")
def health():
    return {"status":"ready","engine":"Original aem.rl.environment.EnergyEnv","checkpoint_count":len(MODELS)}

app.mount("/",StaticFiles(directory=ROOT/"web"/"dist",html=True),name="web")

if __name__=="__main__":
    import uvicorn
    uvicorn.run(app,host="127.0.0.1",port=8765,log_level="info")
