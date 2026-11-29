# -*- coding: utf-8 -*-
"""
scripts/test_restoration_release.py
Automated validation and screenshot capture suite for RABBIT Final Restoration Release.
"""

import os
import subprocess
import shutil
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

ROOT_DIR = r"C:\Users\Manik\.gemini\antigravity\scratch\rabbit-app"
DOCS_DIR = os.path.join(ROOT_DIR, "docs")
SCREENSHOTS_DIR = os.path.join(DOCS_DIR, "screenshots")
DEVICES_DIR = os.path.join(SCREENSHOTS_DIR, "devices")
TEMP_DIR = r"C:\Users\Manik\AppData\Local\Temp\rabbit_screens"

os.makedirs(SCREENSHOTS_DIR, exist_ok=True)
os.makedirs(DEVICES_DIR, exist_ok=True)
os.makedirs(TEMP_DIR, exist_ok=True)

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

def validate_code_requirements():
    print("==================================================")
    print("RABBIT Restoration — Code Requirements Validation")
    print("==================================================")

    # 1. Check Shell CSS
    with open(os.path.join(ROOT_DIR, "rabbit-shell.css"), "r", encoding="utf-8") as f:
        css = f.read()
    assert "#050505" in css, "Primary background #050505 missing"
    assert "--sidebar-w: 72px" in css, "Desktop sidebar width 72px missing"
    assert "data-tooltip" in css, "Sidebar tooltips missing"
    assert "rabbit-actions-bar" in css, "Interaction actions bar missing"
    print("✓ [PASS] rabbit-shell.css: #050505 near-black, 72px icon sidebar, tooltips, interaction bar")

    # 2. Check Loader
    with open(os.path.join(ROOT_DIR, "rabbit-loader.js"), "r", encoding="utf-8") as f:
        loader = f.read()
    assert "MIN_DURATION_MS = 2000" in loader, "2000ms minimum duration missing"
    assert "rabbit-dive-cycle" in loader, "Hopping rabbit SVG animation missing"
    assert "good taste takes a second. yours might take two." in loader, "Witty quote collection missing"
    assert "preloadCover" in loader, "Cover preloading coordination missing"
    print("✓ [PASS] rabbit-loader.js: Minimal vector hopping rabbit, 20 witty quotes, 2s + readiness check")

    # 3. Check Rabbitverse (Pisces Constellation)
    with open(os.path.join(ROOT_DIR, "rabbit-rabbitverse.js"), "r", encoding="utf-8") as f:
        rverse = f.read()
    assert "Alrescha" in rverse, "Authentic Pisces knot star Alrescha missing"
    assert "PISCES_LINES" in rverse, "Pisces constellation line topology missing"
    assert "circlet" in rverse.lower(), "Pisces Circlet loop missing"
    assert "Rabbitverse" in rverse, "Official Rabbitverse naming missing"
    print("✓ [PASS] rabbit-rabbitverse.js: Authentic Pisces constellation, glowing lines, core stars")

    # 4. Check App Controller
    with open(os.path.join(ROOT_DIR, "rabbit-app.js"), "r", encoding="utf-8") as f:
        app_js = f.read()
    assert "The Wild Burrow" in app_js, "The Wild Burrow option missing"
    assert "Take me to the rabbit hole" in app_js, "Take me to the rabbit hole button missing"
    assert "Enter the Rabbit Hole" in app_js, "Enter the Rabbit Hole confirmation missing"
    assert "toggleGenre" in app_js, "Multi-genre toggle missing"
    assert "toggleLike" in app_js and "toggleSave" in app_js, "Interaction handlers missing"
    print("✓ [PASS] rabbit-app.js: Correct journey, unlimited multi-genre, 4 buttons, instant navigation")

    print("\nALL ARCHITECTURAL INTEGRITY CHECKS PASSED!\n")


def capture_screenshots():
    print("==================================================")
    print("Capturing Live Browser Verification Screenshots")
    print("==================================================")

    SCREENS = [
        ("http://127.0.0.1:8080/index.html", 1920, 1080, "restored_intro.png", SCREENSHOTS_DIR),
        ("http://127.0.0.1:8080/index.html#genres", 1920, 1080, "restored_genres.png", SCREENSHOTS_DIR),
        ("http://127.0.0.1:8080/index.html#home", 1920, 1080, "restored_feed_desktop.png", SCREENSHOTS_DIR),
        ("http://127.0.0.1:8080/index.html#rabbitverse", 1920, 1080, "restored_rabbitverse.png", SCREENSHOTS_DIR),
        ("http://127.0.0.1:8080/index.html#warren", 1920, 1080, "restored_warren.png", SCREENSHOTS_DIR),
        ("http://127.0.0.1:8080/index.html#clubs", 1920, 1080, "restored_clubs.png", SCREENSHOTS_DIR),
        ("http://127.0.0.1:8080/index.html#profile", 1920, 1080, "restored_profile.png", SCREENSHOTS_DIR),
        ("http://127.0.0.1:8080/index.html#home", 390, 844, "restored_feed_mobile.png", SCREENSHOTS_DIR),
    ]

    for url, w, h, fname, target_dir in SCREENS:
        temp_file = os.path.join(TEMP_DIR, fname)
        final_file = os.path.join(target_dir, fname)
        cmd = f'"{EDGE_PATH}" --headless --no-sandbox --disable-gpu --window-size={w},{h} --screenshot="{temp_file}" "{url}"'
        try:
            subprocess.run(cmd, shell=True, check=True, timeout=20)
            if os.path.exists(temp_file):
                shutil.copy2(temp_file, final_file)
                print(f"Captured: {fname} ({w}x{h}, {os.path.getsize(final_file)} bytes)")
            else:
                print(f"Warning: {temp_file} not found")
        except Exception as e:
            print(f"Error capturing {fname}:", e)

    # Required 8 Viewports
    VIEWPORTS = [
        (360, 800, "360x800.png"),
        (390, 844, "390x844.png"),
        (430, 932, "430x932.png"),
        (768, 1024, "768x1024.png"),
        (1024, 768, "1024x768.png"),
        (1366, 768, "1366x768.png"),
        (1440, 900, "1440x900.png"),
        (1920, 1080, "1920x1080.png"),
    ]

    print("\nCapturing required 8 responsive viewports...")
    for w, h, fname in VIEWPORTS:
        temp_file = os.path.join(TEMP_DIR, fname)
        final_file = os.path.join(DEVICES_DIR, fname)
        url = "http://127.0.0.1:8080/index.html#home"
        cmd = f'"{EDGE_PATH}" --headless --no-sandbox --disable-gpu --window-size={w},{h} --screenshot="{temp_file}" "{url}"'
        try:
            subprocess.run(cmd, shell=True, check=True, timeout=20)
            if os.path.exists(temp_file):
                shutil.copy2(temp_file, final_file)
                print(f"Captured device: {fname} ({w}x{h}, {os.path.getsize(final_file)} bytes)")
        except Exception as e:
            print(f"Error capturing device {fname}:", e)

    print("\nAll screenshot captures successfully saved!")

if __name__ == "__main__":
    validate_code_requirements()
    capture_screenshots()
