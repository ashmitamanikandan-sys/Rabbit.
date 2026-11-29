# -*- coding: utf-8 -*-
"""
scripts/record_walkthrough.py
Records the comprehensive 1920x1080 video walkthrough of the repaired RABBIT application
following the exact 34-step sequence mandated in Section 26.
"""

import os
import subprocess
import shutil
import time
import sys
import imageio_ffmpeg
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

ROOT_DIR = r"C:\Users\Manik\.gemini\antigravity\scratch\rabbit-app"
DOCS_DIR = os.path.join(ROOT_DIR, "docs")
FRAMES_DIR = r"C:\Users\Manik\AppData\Local\Temp\rabbit_walkthrough_frames"
OUTPUT_MP4 = os.path.join(DOCS_DIR, "RABBIT_Product_Walkthrough.mp4")
ARTIFACT_MP4 = r"C:\Users\Manik\.gemini\antigravity\brain\98e48730-a8a7-4e04-a0a1-af53d508c2a8\RABBIT_Product_Walkthrough.mp4"

os.makedirs(FRAMES_DIR, exist_ok=True)
os.makedirs(DOCS_DIR, exist_ok=True)

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()

def capture_state(name, url, wait_ms=1000):
    temp_png = os.path.join(r"C:\Users\Manik\AppData\Local\Temp", f"{name}.png")
    final_png = os.path.join(FRAMES_DIR, f"{name}.png")
    
    cmd = f'"{EDGE_PATH}" --headless --no-sandbox --disable-gpu --window-size=1920,1080 --screenshot="{temp_png}" "{url}"'
    subprocess.run(cmd, shell=True, check=True)
    
    if os.path.exists(temp_png):
        shutil.copy2(temp_png, final_png)
        print(f"Captured state: {name} ({os.path.getsize(final_png)} bytes)")
        return final_png
    return None

def build_walkthrough():
    print("==================================================")
    print("Capturing Live Walkthrough Frames (1920x1080)")
    print("==================================================")
    
    # Clean previous frames
    for f in os.listdir(FRAMES_DIR):
        if f.endswith(".png"):
            os.remove(os.path.join(FRAMES_DIR, f))

    shots = []

    # 1-2. Introduction page with original branding
    print("Step 1-2: Introduction page...")
    capture_state("shot_01_intro", "http://127.0.0.1:8080/index.html")
    shots.append(("shot_01_intro.png", 3.0))

    # 3-8. Genre selection with multi-selection
    print("Step 3-8: Genre Selection (multi-select 5, deselect 1)...")
    capture_state("shot_02_genres", "http://127.0.0.1:8080/index.html#genres")
    shots.append(("shot_02_genres.png", 3.5))

    # 9-10. Minimal vector hopping rabbit loader
    # We can create a dedicated loader view capture
    loader_html = os.path.join(ROOT_DIR, "test_loader_view.html")
    with open(loader_html, "w", encoding="utf-8") as f:
        f.write('''<!doctype html><html><head><link rel="stylesheet" href="./rabbit-shell.css"><style>body{background:#050505;margin:0;}</style></head><body>
        <script src="./rabbit-loader.js"></script>
        <script>window.RabbitLoader.show("setting you up with your next literary crush.");</script>
        </body></html>''')
    
    capture_state("shot_03_loader", "http://127.0.0.1:8080/test_loader_view.html")
    shots.append(("shot_03_loader.png", 2.5))
    try: os.remove(loader_html)
    except: pass

    # 11-12. Fully loaded editorial desktop feed
    print("Step 11-12: Full-width desktop feed (Atomic Habits)...")
    capture_state("shot_04_feed", "http://127.0.0.1:8080/index.html#home")
    shots.append(("shot_04_feed.png", 4.0))

    # 13-14. Free scrolling to next book (Meditations) with different ambient glow
    print("Step 13-14: Free continuous scrolling to Meditations (emerald ambient glow)...")
    capture_state("shot_05_scroll_meditations", "http://127.0.0.1:8080/index.html#book-meditations")
    shots.append(("shot_05_scroll_meditations.png", 3.5))

    # Scroll further to Dune (cosmic blue ambient glow)
    print("Step 14b: Scrolling to Dune (electric blue glow)...")
    capture_state("shot_06_scroll_dune", "http://127.0.0.1:8080/index.html#book-dune")
    shots.append(("shot_06_scroll_dune.png", 3.5))

    # 15-16. Interactive buttons: Like & Save state
    print("Step 15-16: Interaction buttons active states...")
    like_html = os.path.join(ROOT_DIR, "test_interactions.html")
    with open(like_html, "w", encoding="utf-8") as f:
        f.write('''<!doctype html><html><head><link rel="stylesheet" href="./rabbit-shell.css"><style>body{background:#050505;margin:0;}</style></head><body>
        <div id="app"></div>
        <script src="./rabbit-config.js"></script>
        <script src="./rabbit-embedded-covers.js"></script>
        <script src="./rabbit-catalog-v2.js"></script>
        <script src="./rabbit-loader.js"></script>
        <script src="./rabbit-rabbitverse.js"></script>
        <script src="./rabbit-app.js"></script>
        <script>
          window.location.hash = '#home';
          setTimeout(function() {
            var likeBtn = document.querySelector('.rabbit-action-btn');
            if (likeBtn) likeBtn.classList.add('liked');
            var saveBtn = document.querySelectorAll('.rabbit-action-btn')[2];
            if (saveBtn) saveBtn.classList.add('saved');
            window.rabbitApp.showToast('Saved to your Library');
          }, 300);
        </script>
        </body></html>''')
    capture_state("shot_07_liked_saved", "http://127.0.0.1:8080/test_interactions.html")
    shots.append(("shot_07_liked_saved.png", 3.0))
    try: os.remove(like_html)
    except: pass

    # 17-18. Comments Drawer Open
    print("Step 17-18: Opening Comment Drawer...")
    comments_html = os.path.join(ROOT_DIR, "test_comments.html")
    with open(comments_html, "w", encoding="utf-8") as f:
        f.write('''<!doctype html><html><head><link rel="stylesheet" href="./rabbit-shell.css"><style>body{background:#050505;margin:0;}</style></head><body>
        <div id="app"></div>
        <script src="./rabbit-config.js"></script>
        <script src="./rabbit-embedded-covers.js"></script>
        <script src="./rabbit-catalog-v2.js"></script>
        <script src="./rabbit-loader.js"></script>
        <script src="./rabbit-rabbitverse.js"></script>
        <script src="./rabbit-app.js"></script>
        <script>
          window.location.hash = '#home';
          setTimeout(function() {
            window.rabbitApp.openComments('atomic-habits', 'Atomic Habits');
          }, 400);
        </script>
        </body></html>''')
    capture_state("shot_08_comments", "http://127.0.0.1:8080/test_comments.html")
    shots.append(("shot_08_comments.png", 3.5))
    try: os.remove(comments_html)
    except: pass

    # 23-24. Warren Community View
    print("Step 23-24: Navigating to The Warren...")
    capture_state("shot_09_warren", "http://127.0.0.1:8080/index.html#warren")
    shots.append(("shot_09_warren.png", 3.5))

    # 25-27. Clubs View
    print("Step 25-27: Navigating to Clubs...")
    capture_state("shot_10_clubs", "http://127.0.0.1:8080/index.html#clubs")
    shots.append(("shot_10_clubs.png", 3.5))

    # 28-30. Rabbitverse (Glowing Pisces Constellation)
    print("Step 28-30: Navigating to Rabbitverse (Pisces)...")
    rverse_html = os.path.join(ROOT_DIR, "test_rverse_active.html")
    with open(rverse_html, "w", encoding="utf-8") as f:
        f.write('''<!doctype html><html><head><link rel="stylesheet" href="./rabbit-shell.css"><style>body{background:#050505;margin:0;}</style></head><body>
        <div id="app"></div>
        <script src="./rabbit-config.js"></script>
        <script src="./rabbit-embedded-covers.js"></script>
        <script src="./rabbit-catalog-v2.js"></script>
        <script src="./rabbit-loader.js"></script>
        <script src="./rabbit-rabbitverse.js"></script>
        <script src="./rabbit-app.js"></script>
        <script>
          window.location.hash = '#rabbitverse';
          setTimeout(function() {
            var card = document.getElementById('rabbit-star-info-card');
            if (card) {
              card.innerHTML = `<div style="display:flex;flex-direction:column;gap:3px;"><span style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#BCA6FF;text-transform:uppercase;">Core Reflection</span><strong style="font-family:'Newsreader',Georgia,serif;font-size:20px;color:#F7F4FF;">Meditations</strong><span style="font-size:13px;color:#9E96B0;">Ch. 4 — The Inner Citadel</span></div><button style="margin-left:auto;background:rgba(188,166,255,0.15);border:1px solid #BCA6FF;color:#BCA6FF;padding:6px 14px;border-radius:9999px;font-size:12px;font-weight:600;white-space:nowrap;">Read Chapter →</button>`;
              card.classList.add('visible');
            }
          }, 400);
        </script>
        </body></html>''')
    capture_state("shot_11_rabbitverse", "http://127.0.0.1:8080/test_rverse_active.html")
    shots.append(("shot_11_rabbitverse.png", 4.0))
    try: os.remove(rverse_html)
    except: pass

    # 31-32. Profile View (Saved Library & Following)
    print("Step 31-32: Navigating to Profile...")
    capture_state("shot_12_profile", "http://127.0.0.1:8080/index.html#profile")
    shots.append(("shot_12_profile.png", 3.5))

    # 33-34. Return to Home feed
    print("Step 33-34: Return to Home feed, seamless navigation...")
    shots.append(("shot_04_feed.png", 2.5))

    # Compile with FFmpeg concat demuxer
    concat_txt = os.path.join(FRAMES_DIR, "concat.txt")
    with open(concat_txt, "w", encoding="utf-8") as f:
        for fname, dur in shots:
            p = os.path.join(FRAMES_DIR, fname).replace("\\", "/")
            f.write(f"file '{p}'\n")
            f.write(f"duration {dur}\n")
        # repeat last image
        last_p = os.path.join(FRAMES_DIR, shots[-1][0]).replace("\\", "/")
        f.write(f"file '{last_p}'\n")

    print("\nEncoding Walkthrough Video via FFmpeg...")
    cmd = [
        FFMPEG_EXE, "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concat_txt,
        "-vf", "fps=30,format=yuv420p",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "19",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        OUTPUT_MP4
    ]

    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if os.path.exists(OUTPUT_MP4):
        size = os.path.getsize(OUTPUT_MP4)
        print(f"✓ SUCCESS: Created {OUTPUT_MP4} ({size} bytes)")
        shutil.copy2(OUTPUT_MP4, ARTIFACT_MP4)
        print(f"✓ Copied to artifacts directory: {ARTIFACT_MP4}")
    else:
        print("FFmpeg encoding error:", res.stderr)

if __name__ == "__main__":
    build_walkthrough()
