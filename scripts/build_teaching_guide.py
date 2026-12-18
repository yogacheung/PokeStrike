#!/usr/bin/env python3
"""Render docs/TEACHING_GUIDE.md into a zero-CDN interactive HTML Teaching Guide with one-click Copy Prompt buttons."""

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MD_FILE = ROOT / "docs" / "TEACHING_GUIDE.md"
OUT_FILE = ROOT / "docs" / "teaching_guide.html"


def inline_md(text: str) -> str:
    esc = html.escape(text)
    esc = re.sub(r"`([^`]+)`", r"<code>\1</code>", esc)
    esc = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", esc)
    esc = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", esc)
    return esc


def parse_guide(md: str) -> tuple[str, list[dict]]:
    lines = md.splitlines()
    title = "Teaching Guide"
    intro_lines = []
    sections = []
    cur = None
    in_code = False
    code_buf = []

    for line in lines:
        if line.startswith("# ") and title == "Teaching Guide":
            title = line[2:].strip()
            continue

        if line.strip().startswith("```"):
            if not in_code:
                in_code = True
                code_buf = []
            else:
                in_code = False
                if cur is not None:
                    cur["prompts"].append("\n".join(code_buf))
            continue

        if in_code:
            code_buf.append(line)
            continue

        if line.startswith("### ") or line.startswith("## Bonus:"):
            if cur:
                sections.append(cur)
            heading = line.lstrip("#").strip()
            slug = re.sub(r"[^a-z0-9]+", "-", heading.lower()).strip("-")
            cur = {"heading": heading, "slug": slug, "goal": "", "notes": [], "prompts": []}
            continue

        if line.startswith("## "):
            if cur is None:
                continue
            continue

        if cur is None:
            if line.strip() and not line.strip().startswith("---"):
                intro_lines.append(line.strip())
        else:
            stripped = line.strip()
            if not stripped or stripped == "---" or stripped.startswith("**Prompt to copy:**"):
                continue
            if stripped.startswith("> "):
                cur["goal"] = stripped[2:].strip()
            else:
                cur["notes"].append(stripped)

    if cur:
        sections.append(cur)

    intro = " ".join(intro_lines[:1]) if intro_lines else ""
    return title, intro, sections


def build_html(title: str, intro: str, sections: list[dict]) -> str:
    nav_items = []
    cards = []

    for idx, sec in enumerate(sections, 1):
        short_label = sec["heading"].split("—")[0].strip()
        nav_items.append(f'<a href="#{sec["slug"]}" class="nav-pill">{html.escape(short_label)}</a>')

        goal_html = f'<div class="lesson-goal">{inline_md(sec["goal"])}</div>' if sec["goal"] else ""
        notes_html = "".join(f'<p class="lesson-note">{inline_md(n)}</p>' for n in sec["notes"])
        prompts_html = ""
        for p_idx, prompt in enumerate(sec["prompts"]):
            pid = f"prompt-{idx}-{p_idx}"
            prompts_html += f"""
            <div class="prompt-box">
              <div class="prompt-bar">
                <span class="prompt-label">PROMPT TO COPY</span>
                <button type="button" class="copy-btn" data-target="{pid}">📋 Copy Prompt</button>
              </div>
              <pre id="{pid}" class="prompt-code">{html.escape(prompt)}</pre>
            </div>
            """

        cards.append(f"""
        <article id="{sec['slug']}" class="lesson-card" data-lesson="{sec['slug']}">
          <div class="lesson-head">
            <label class="done-toggle" title="Mark lesson complete">
              <input type="checkbox" class="lesson-check" data-lesson="{sec['slug']}" />
              <span>Done</span>
            </label>
            <h2>{inline_md(sec['heading'])}</h2>
          </div>
          {goal_html}
          {notes_html}
          {prompts_html}
        </article>
        """)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html.escape(title)}</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23f8fafc' stroke='%230f172a' stroke-width='4'/%3E%3Cpath d='M2 32a30 30 0 0 1 60 0z' fill='%23dc2626'/%3E%3Crect x='2' y='29' width='60' height='6' fill='%230f172a'/%3E%3Ccircle cx='32' cy='32' r='9' fill='%23f8fafc' stroke='%230f172a' stroke-width='4'/%3E%3C/svg%3E" />
  <style>
    :root {{
      --bg: #060d18;
      --surface: #0f1b2b;
      --surface-2: #0a1420;
      --border: rgba(251, 191, 36, 0.24);
      --text: #f8fafc;
      --muted: #94a3b8;
      --gold: #fbbf24;
      --crimson: #dc2626;
      --emerald: #22c55e;
      --cyan: #38bdf8;
    }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      background: radial-gradient(circle at top, #0f2c28 0%, #071320 45%, #050a14 100%);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.6;
      min-height: 100vh;
    }}
    .wrap {{
      max-width: 980px;
      margin: 0 auto;
      padding: 28px 20px 64px;
    }}
    header.hero {{
      background: linear-gradient(155deg, rgba(16, 46, 41, 0.94), rgba(10, 18, 32, 0.96));
      border: 1px solid var(--border);
      border-top: 4px solid var(--crimson);
      border-radius: 20px;
      padding: 26px 28px;
      box-shadow: 0 20px 54px rgba(0, 0, 0, 0.55);
      margin-bottom: 20px;
    }}
    .eyebrow {{
      font-size: 11px;
      font-weight: 900;
      letter-spacing: 0.12em;
      color: var(--cyan);
      text-transform: uppercase;
    }}
    h1 {{
      font-size: clamp(24px, 3.6vw, 34px);
      font-weight: 900;
      margin: 6px 0 10px;
      line-height: 1.2;
    }}
    .intro {{
      color: #cbd5e1;
      font-size: 15px;
    }}
    .hero-actions {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
    }}
    .progress-pill {{
      font-size: 13px;
      font-weight: 800;
      color: var(--gold);
      background: rgba(251, 191, 36, 0.14);
      border: 1px solid rgba(251, 191, 36, 0.45);
      padding: 6px 14px;
      border-radius: 999px;
    }}
    .link-group {{
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }}
    .btn-link {{
      text-decoration: none;
      font-size: 13px;
      font-weight: 800;
      padding: 8px 15px;
      border-radius: 10px;
      color: #fff;
      background: linear-gradient(135deg, #dc2626, #f97316);
      box-shadow: 0 6px 18px rgba(220, 38, 38, 0.35);
    }}
    .btn-link.secondary {{
      background: rgba(30, 41, 59, 0.9);
      border: 1px solid rgba(148, 163, 184, 0.3);
      box-shadow: none;
    }}
    nav.quick-nav {{
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 22px;
    }}
    .nav-pill {{
      text-decoration: none;
      font-size: 12px;
      font-weight: 800;
      color: #e2e8f0;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.25);
      padding: 6px 12px;
      border-radius: 999px;
      transition: border-color 0.15s, background 0.15s;
    }}
    .nav-pill:hover {{
      border-color: var(--gold);
      background: rgba(251, 191, 36, 0.15);
    }}
    .lesson-card {{
      background: rgba(15, 27, 43, 0.9);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 18px;
      padding: 22px 24px;
      margin-bottom: 18px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
      transition: border-color 0.2s;
    }}
    .lesson-card.completed {{
      border-color: rgba(34, 197, 94, 0.55);
    }}
    .lesson-head {{
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }}
    .lesson-head h2 {{
      font-size: 20px;
      font-weight: 900;
      color: #fef08a;
    }}
    .done-toggle {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 800;
      color: var(--emerald);
      background: rgba(34, 197, 94, 0.12);
      border: 1px solid rgba(34, 197, 94, 0.4);
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
    }}
    .done-toggle input {{
      accent-color: var(--emerald);
      width: 15px;
      height: 15px;
    }}
    .lesson-goal {{
      background: rgba(56, 189, 248, 0.1);
      border-left: 3px solid var(--cyan);
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 14px;
      color: #e0f2fe;
      margin-bottom: 12px;
    }}
    .lesson-note {{
      color: #cbd5e1;
      font-size: 14px;
      margin-bottom: 10px;
    }}
    code {{
      background: rgba(2, 6, 23, 0.8);
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 5px;
      padding: 1px 6px;
      font-size: 0.9em;
      color: #fde047;
    }}
    .prompt-box {{
      background: #060b14;
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 14px;
      overflow: hidden;
      margin-top: 10px;
    }}
    .prompt-bar {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 14px;
      background: rgba(30, 41, 59, 0.65);
      border-bottom: 1px solid rgba(148, 163, 184, 0.2);
    }}
    .prompt-label {{
      font-size: 10.5px;
      font-weight: 900;
      letter-spacing: 0.1em;
      color: var(--gold);
    }}
    .copy-btn {{
      background: linear-gradient(135deg, #f59e0b, #f97316);
      color: #0b1020;
      border: none;
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 900;
      cursor: pointer;
      transition: transform 0.12s, filter 0.12s;
    }}
    .copy-btn:hover {{
      filter: brightness(1.08);
    }}
    .copy-btn.copied {{
      background: var(--emerald);
      color: #052e16;
    }}
    .prompt-code {{
      padding: 16px;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      line-height: 1.55;
      color: #e2e8f0;
    }}
    footer {{
      text-align: center;
      margin-top: 32px;
      color: var(--muted);
      font-size: 13px;
    }}
    footer strong {{
      color: var(--gold);
    }}
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <div class="eyebrow">❄️ Interactive AI Game-Dev Workshop · 8 Lessons + Master Prompt</div>
      <h1>{inline_md(title)}</h1>
      <p class="intro">{inline_md(intro)}</p>
      <div class="hero-actions">
        <span id="progress-pill" class="progress-pill">0 / {len(sections)} Completed</span>
        <div class="link-group">
          <a href="../dist/PokeStrike-Christmas-Special.html" class="btn-link">🎮 Play Christmas Special</a>
          <a href="game_bible.html" class="btn-link secondary">📘 Game Design Bible</a>
        </div>
      </div>
    </header>

    <nav class="quick-nav" aria-label="Lesson navigation">
      {"".join(nav_items)}
    </nav>

    <main>
      {"".join(cards)}
    </main>

    <footer>
      Built by <strong>Jethro Cheung</strong> · PokéStrike: Christmas Special Teaching Guide
    </footer>
  </div>

  <script>
    (function() {{
      const KEY = 'pokestrike_guide_done_v1';
      let done = {{}};
      try {{ done = JSON.parse(localStorage.getItem(KEY) || '{{}}'); }} catch {{}}

      const checks = Array.from(document.querySelectorAll('.lesson-check'));
      const pill = document.getElementById('progress-pill');

      function updateProgress() {{
        let count = 0;
        checks.forEach((cb) => {{
          const id = cb.dataset.lesson;
          cb.checked = !!done[id];
          cb.closest('.lesson-card').classList.toggle('completed', cb.checked);
          if (cb.checked) count++;
        }});
        pill.textContent = count + ' / ' + checks.length + ' Completed';
      }}

      checks.forEach((cb) => {{
        cb.addEventListener('change', () => {{
          done[cb.dataset.lesson] = cb.checked;
          try {{ localStorage.setItem(KEY, JSON.stringify(done)); }} catch {{}}
          updateProgress();
        }});
      }});

      document.querySelectorAll('.copy-btn').forEach((btn) => {{
        btn.addEventListener('click', async () => {{
          const pre = document.getElementById(btn.dataset.target);
          if (!pre) return;
          const text = pre.textContent;
          try {{
            await navigator.clipboard.writeText(text);
          }} catch {{
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }}
          btn.textContent = '✓ Copied!';
          btn.classList.add('copied');
          setTimeout(() => {{
            btn.textContent = '📋 Copy Prompt';
            btn.classList.remove('copied');
          }}, 1600);
        }});
      }});

      updateProgress();
    }})();
  </script>
</body>
</html>
"""


def main() -> int:
    md = MD_FILE.read_text(encoding="utf-8")
    title, intro, sections = parse_guide(md)
    OUT_FILE.write_text(build_html(title, intro, sections), encoding="utf-8")
    print(f"Generated {OUT_FILE} ({OUT_FILE.stat().st_size} bytes, {len(sections)} sections)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
