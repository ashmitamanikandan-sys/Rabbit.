# -*- coding: utf-8 -*-
import os
import shutil
import subprocess
import sys

sys.stdout.reconfigure(encoding='utf-8')

ROOT_DIR = r"C:\Users\Manik\.gemini\antigravity\scratch\rabbit-app"
ARTIFACT_DIR = r"C:\Users\Manik\.gemini\antigravity\brain\98e48730-a8a7-4e04-a0a1-af53d508c2a8"

# 1. Update scripts/record_walkthrough.py
walkthrough_script = os.path.join(ROOT_DIR, "scripts", "record_walkthrough.py")
with open(walkthrough_script, "r", encoding="utf-8") as f:
    code = f.read()

target = '<script src="./rabbit-config.js"></script>'
replacement = '<script src="./rabbit-config.js"></script>\n        <script src="./rabbit-embedded-covers.js"></script>'
if './rabbit-embedded-covers.js' not in code:
    code = code.replace(target, replacement)
    with open(walkthrough_script, "w", encoding="utf-8") as f:
        f.write(code)
    print("Updated scripts/record_walkthrough.py with rabbit-embedded-covers.js")

# 2. Copy all screenshots from docs/screenshots to ARTIFACT_DIR
docs_screens = os.path.join(ROOT_DIR, "docs", "screenshots")
if os.path.exists(docs_screens):
    for f in os.listdir(docs_screens):
        if f.endswith(".png"):
            src = os.path.join(docs_screens, f)
            dst = os.path.join(ARTIFACT_DIR, f)
            shutil.copy2(src, dst)
            print(f"Copied screenshot to artifacts: {f}")

# Also copy devices screenshots if needed
devices_dir = os.path.join(docs_screens, "devices")
if os.path.exists(devices_dir):
    for f in os.listdir(devices_dir):
        if f.endswith(".png"):
            src = os.path.join(devices_dir, f)
            dst = os.path.join(ARTIFACT_DIR, f"device_{f}")
            shutil.copy2(src, dst)
            print(f"Copied device screenshot: device_{f}")

# 3. Run record_walkthrough.py
print("\nRunning record_walkthrough.py...")
res = subprocess.run([sys.executable, os.path.join(ROOT_DIR, "scripts", "record_walkthrough.py")], capture_output=True, text=True, encoding="utf-8")
print(res.stdout)
if res.stderr:
    print("STDERR:", res.stderr)
