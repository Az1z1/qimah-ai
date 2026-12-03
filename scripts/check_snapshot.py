"""Test the exact Git snapshot being pushed, without local credentials."""
import io
import re
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

PATTERNS = (
    rb"gsk_[A-Za-z0-9]{20,}",
    rb"fc-[A-Za-z0-9]{20,}",
    rb"sk-or-v[0-9]-[A-Za-z0-9_-]{20,}",
    rb"(?:ghp_|github_pat_|xai-)[A-Za-z0-9_]{20,}",
    rb"-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----",
)

def main():
    revision = sys.argv[1] if len(sys.argv) > 1 else "HEAD"
    archive = subprocess.check_output(["git", "archive", "--format=zip", revision])
    with zipfile.ZipFile(io.BytesIO(archive)) as snapshot:
        for entry in snapshot.infolist():
            p = Path(entry.filename)
            parts = p.parts
            if any(part in (".streamlit", ".venv", ".venv-web", ".agents") for part in parts) or (
                p.name.startswith(".env") and p.name != ".env.example"
            ) or p.suffix.lower() in {".log", ".db", ".sqlite", ".pem", ".key", ".pfx", ".zip"}:
                sys.exit(f"Private or generated file in snapshot: {entry.filename}")
            if p.suffix not in {".png", ".jpg", ".jpeg", ".webp"} and any(
                re.search(pattern, snapshot.read(entry)) for pattern in PATTERNS
            ):
                sys.exit(f"Possible credential in snapshot: {entry.filename}")
        with tempfile.TemporaryDirectory(prefix="qimah-check-") as folder:
            snapshot.extractall(folder)
            return subprocess.call([sys.executable, "-m", "pytest", "-q"], cwd=folder)

if __name__ == "__main__":
    raise SystemExit(main())
