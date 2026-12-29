# Changelog

Newest first, grouped by day. One entry per change, in the same commit or PR as the change.

## 2026-12-29: browser faults are logged

- Takes strata-react 3.24.4 and starts its client log in the web app's `main.tsx`, so errors and slow or failed requests reach the site's collector.

## 2026-12-27

**Display P3 and Adobe RGB photos keep their colours**
- `photos.py`, `analysis/photo_analysis.py`: photos are read with strata-python's shared reader, in sRGB; a converted HEIC no longer comes out dull. Photo thumbnails are made again under a new name. `.converted.jpg` copies made earlier are not redone.
- `requirements.txt`, `pyproject.toml`, `uv.lock`: `strata-python[images]` 1.7.4 or later. Existing machine environments need `pip install -r requirements.txt` before running this.

## 2026-12-24: Python 3.13 or later

- `requires-python`, `uv.lock` and the lint and type-check targets now say 3.13, the version CI and the deployments already run.

## 2026-12-24: one CI job per PR

- `.github/workflows/ci.yml`: one Linux job with parallel steps replaces the separate jobs a PR waited for.
- `.github/workflows/extended.yml`: other platforms and older Pythons, which nothing waits for.

## 2026-12-23

**macOS CI runs in its own workflow, so nothing waits for it**
Asked: still see real macOS failures, without waiting for runners that are slow to start.

- **new** `.github/workflows/macos.yml`: the macOS jobs, moved as they were.
- The other workflows no longer have macOS in their matrices; docs that describe CI say so.

## 2026-12-16

**The edit optimiser's annealing loop is the shared one (branch `claude/use-shared-anneal`)**
strata-python 1.0.9 has `strata_python.search.anneal_state`, the loop other apps now use; the optimiser's moves (swap a technique, replace a candidate, trade a beat) and its exact evaluator stay here.
- `src/strata360/edit/optimise.py`: `anneal` builds the neighbour move and calls `anneal_state`. Plans are identical for the same seed: checked segment by segment on three seeds with 1200 annealing iterations before the change, and pinned now in `test_annealing_plans_are_pinned`.
- `requirements.txt`: strata-python, a runtime import now. `uv.lock`: strata-python at main.

## 2026-11-25

**strata-models-client at strata-models main: normal jobs go through the bulk endpoint (branch `claude/models-bulk`)**
strata-models now takes a normal or low priority job only on its bulk endpoint; the client at its newest commit sends them there, so the remote Whisper calls (normal priority) keep working after the service restarts.
- `uv.lock`: `strata-models-client` moved to strata-models 1ea290a. strata-python is left where it was.

## 2026-11-09

**Move the Python side to uv, ruff, pyright and the shared strata-python gate (branch `claude/project-thread-iw7199`)**
Jonathan asked for every Python project to use the same tooling as [python-app-template](https://github.com/jburnhams/python-app-template): uv, ruff with `ruff format`, pyright and ty, one `scripts/check` gate, and dependencies kept current. Behaviour of the program is unchanged.

- `pyproject.toml`, `uv.lock`: **new**. The light dependencies, a `dev` group (test tooling, ruff, pyright, ty, `mcp`, `numba`), git sources for `strata-python` and `strata-models-client`, tool configuration (ruff `E,F,I,B,UP,SIM,RUF,C4,PT,S,TID` with `pytest.importorskip` banned, pyright strict ratchet starting at `__init__.py`, ty). The heavy model stack stays in `requirements.txt`, `requirements-vision.txt` and `requirements-cv.txt` on purpose: torch is not locked because the right build depends on the card. On a GPU machine use `uv sync --locked --no-dev --inexact` and then the requirements files; an exact sync would remove torch. `requirements-test.txt`: **removed**.
- ruff: line length 120 and `ruff format` over `src`, `tests`, `scripts` and `format.py` (`docs/`, `spike/` and `web/` are excluded). Rules the existing code breaks are ignored with a reason in `pyproject.toml`; B023, F841, RUF071 and B005 can hide bugs and are the first to clean up.
- `src/strata360/render/preview.py`, `src/strata360/edit/blocks.py`: keep imports other modules and tests read as `preview.audio_of` and `blocks.MIN_SEG_S` (ruff's unused-import fix had removed them; the unit tests caught it).
- `src/strata360/__init__.py`, `src/strata360/edit/upscale.py`: annotations and `noqa` for the strict ratchet and for the `import torch` availability probe.
- `tests/unit`: `importorskip` of `mcp`, `numba`, `torch` and `spandrel` replaced by plain imports (they are in the dev group or installed by the torch-cpu action), so a missing dependency fails instead of skipping.
- `.github/workflows/unit.yml`, `integration.yml`: uv, current action versions, `strata-check --fast` once on Linux 3.13, CPU torch through `.github/actions/torch-cpu` (**new**); the ffmpeg and libx265 steps are unchanged. `upgrade-strata-python.yml`: **new**, weekly PR that moves the library pin after the gate. `.github/dependabot.yml`: **new**, daily, minor and patch grouped, no ignores (Actions, npm, uv, and pip for the kept requirements files).
- `scripts/check`: **new**. `README.md`, `AGENTS.md`, `tests/README.md`, `tests/unit/README.md`, `docs/`: commands for uv.
- `README.md`, `AGENTS.md`: the local setup lists the CPU torch and spandrel install that CI does with `torch-cpu`, since the tests that need them no longer skip.
- `tests/unit/test_hw.py`: the throttle test uses device `"cuda"` instead of `"mps"`. With torch now installed on the macOS CI leg, `torch.mps.synchronize()` on a VM without Metal segfaulted the interpreter; `torch.cuda.synchronize()` without CUDA only raises, which `gpu_throttled` swallows. The test checks the pause, not the sync.
- Python coverage floor stays at 74 (74.41% on the unit suite). Locally in a sandbox without DNS or torch, `test_the_network_is_blocked_in_unit_tests` and `test_upscale::TestLoad` fail for the environment, not the code; CI installs torch.
- Not adopted here: strata-python's `oslib`, settings and server skeleton, and its pytest plugin (this app has its own isolation in `tests/conftest.py`).
