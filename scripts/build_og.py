"""Keep the original preview command available after moving the art to JS."""
import subprocess
from pathlib import Path

if __name__ == "__main__":
    subprocess.run(["node", "scripts/build_og.mjs"], cwd=Path(__file__).resolve().parents[1], check=True)
