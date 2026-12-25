import sys
from pathlib import Path
import hashlib
import numpy as np
import pytest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from app import MODELS, SCENARIOS, run_episode, catalog
from aem.rl.checkpoints import load_checkpoint
from aem.rl.environment import EnergyEnv
from aem.rl.rewards import Reward
from aem.rl.evaluation import rollout

@pytest.mark.parametrize("name",list(MODELS))
def test_models(name):
    e=MODELS[name]
    assert hashlib.sha256(e['path'].read_bytes()).hexdigest()==e['sha256']
    result=run_episode(name,"outage_stress_test","2016-02-01")
    assert len(result["rows"])==168
    assert result["summary"]["outage_hours"]==28
    assert result["summary"]["max_balance_residual_kwh"]<1e-9
    for row in result["rows"]:
        assert abs(row["pv_to_load_kwh"]+row["battery_to_load_kwh"]+row["grid_to_load_kwh"]+row["unmet_load_kwh"]-row["load_kwh"])<1e-9
        if not row["grid_available"]:
            assert row["grid_import_kwh"]==row["grid_export_kwh"]==0

@pytest.mark.parametrize("name",["mappo_improved_seed17.pt","double_dqn_seed17.pt"])
def test_parity(name):
    model,meta=load_checkpoint(MODELS[name]['path'])
    env=EnergyEnv("outage_stress_test",Reward(**meta["reward_config"]),full_blocks=True,outage_control=meta["config"].get("outage_control"))
    ref=rollout(env,"2016-02-01",model)
    result=run_episode(name,"outage_stress_test","2016-02-01")
    for row,(_,expected) in zip(result['rows'],ref.iterrows()):
        for key in ("battery_action","grid_action","pv_generation_kwh","load_kwh","soc_after","grid_import_kwh","grid_export_kwh","battery_power_applied_kw","pv_to_load_kwh","pv_to_battery_kwh","pv_to_grid_kwh","battery_to_load_kwh","battery_to_grid_kwh","grid_to_load_kwh","grid_to_battery_kwh","net_energy_cost_eur","reward"):
            assert np.isclose(row[key],expected[key],atol=1e-12,rtol=0)

def test_catalog_and_errors():
    c=catalog()
    assert len(c["models"])==13
    assert c["scenarios"]
    with pytest.raises(ValueError): run_episode("../bad.pt","base_test")
    with pytest.raises(ValueError): run_episode("mappo_improved_seed17.pt","base_test","2000-01-01")
