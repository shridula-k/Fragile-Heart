"""Standalone Python 3 + HTML/CSS server for 'tap to shatter my heart :('.

Run with:
    python3 standalone/server.py
Then open http://localhost:8080 in your browser.
Zero JavaScript, zero external packages required.
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
import html
import random

state = {
    "cracks": 0,
    "shatters": 0,
    "apologies": 0,
    "healed": False,
    "message": "I promise I'll handle it like a mature adult. (I will not.)",
}

CRACK_STEPS = [
    ("Ow! Okay, rude.", "Was that an accidental tap or a tiny declaration of war?"),
    ("Whoa, easy there.", "I am a delicate porcelain feeling, not a stress ball."),
    ("Fine. Opening sad playlist.", "Queuing up rainy-window songs and staring at the ceiling."),
    ("One more and I'm cooked.", "Last chance to look at this cute face and reconsider."),
]

RECEIPTS = [
    ("Zero hesitation & suspiciously strong finger", "2 iced coffees, 1 nap, and a sincere pat"),
    ("Unprovoked tapping in the first degree", "Emergency chocolate & lying dramatically on the rug"),
    ("Curiosity (and a tiny bit of chaos)", "Golden tape, extra cheese, and one good meme"),
]

SNACKS = {
    "cookie": "Oh, chocolate chip? All crimes are immediately forgotten.",
    "coffee": "Heart rate doubled, mood tripled. Ready to be dramatic responsibly.",
    "hug": "Hold on, my seams are blushing. That actually worked.",
}


def render_page() -> str:
    cracks = state["cracks"]
    healed = state["healed"]

    if cracks == 0 and not healed:
        headline = "tap to shatter my heart :("
    elif 1 <= cracks <= 4:
        headline = CRACK_STEPS[cracks - 1][0]
    elif cracks >= 5:
        headline = "Well. You actually did it."
    else:
        headline = "Patched & suspiciously cheerful."

    sub = html.escape(state["message"])
    crack_lines = ""
    if cracks >= 1:
        crack_lines += '<path d="M140 53 L132 76 L146 92" fill="none" stroke="#561023" stroke-width="3.5" stroke-linecap="round"/>'
    if cracks >= 2:
        crack_lines += '<path d="M146 92 L131 124 L147 148 M132 76 L96 92" fill="none" stroke="#561023" stroke-width="3.5" stroke-linecap="round"/>'
    if cracks >= 3:
        crack_lines += '<path d="M147 148 L138 184 L140 242 M146 92 L182 108" fill="none" stroke="#561023" stroke-width="3.8" stroke-linecap="round"/>'
    if cracks >= 4:
        crack_lines += '<path d="M147 148 L184 168 M138 184 L104 196" fill="none" stroke="#420a19" stroke-width="3.8" stroke-linecap="round"/>'

    gold_seams = ""
    if healed and cracks == 0:
        gold_seams = (
            '<path d="M139 54 L131 82 L149 102 L134 134 L152 162 L140 242" '
            'fill="none" stroke="#f7c24e" stroke-width="4.5" stroke-linecap="round"/>'
            '<rect x="160" y="42" width="42" height="18" rx="6" transform="rotate(26 181 51)" '
            'fill="#fbe6c2" stroke="#a67432" stroke-width="2"/>'
        )

    if cracks >= 5:
        cause, recovery = RECEIPTS[state["shatters"] % len(RECEIPTS)]
        visual = """
        <svg viewBox="0 0 280 230" width="260" height="214" role="img" aria-label="Shattered heart">
          <g transform="translate(-28,-6) rotate(-14 90 100)">
            <path d="M140 54 C134 40 122 28 100 28 C62 28 30 56 30 98 C30 162 110 218 140 242 L130 150 L146 112 L132 76 Z"
              fill="#ef4a72" stroke="#8f1736" stroke-width="3.5" />
          </g>
          <g transform="translate(30,10) rotate(16 190 120)">
            <path d="M140 54 C146 40 158 28 180 28 C218 28 250 56 250 98 C250 162 170 218 140 242 L130 150 L146 112 L132 76 Z"
              fill="#c8254e" stroke="#8f1736" stroke-width="3.5" />
          </g>
        </svg>"""
        controls = f"""
        <div class="receipt">
          <h2>Damage report · Incident #{state['shatters']}</h2>
          <div class="row"><span>Cause</span><strong>{html.escape(cause)}</strong></div>
          <div class="row"><span>Recovery</span><strong>{html.escape(recovery)}</strong></div>
        </div>
        <div class="actions">
          <a class="btn btn-primary" href="/repair">Put it back together</a>
        </div>"""
    else:
        integrity = max(0, (5 - cracks) * 20)
        mouth = (
            '<path d="M124 146 Q140 164 156 146" fill="none" stroke="#36101b" stroke-width="4" stroke-linecap="round"/>'
            if healed or cracks == 0
            else '<path d="M125 158 Q140 144 155 158" fill="none" stroke="#36101b" stroke-width="4" stroke-linecap="round"/>'
        )
        visual = f"""
        <a href="/tap" class="heart-link" aria-label="Tap heart">
          <svg viewBox="0 0 280 268" width="260" height="248" role="img" aria-hidden="true">
            <path d="M140 242 C134 238 30 174 30 98 C30 56 62 28 100 28 C122 28 134 40 140 54 C146 40 158 28 180 28 C218 28 250 56 250 98 C250 174 146 238 140 242 Z"
              fill="#e83f67" stroke="#8f1736" stroke-width="3.8" stroke-linejoin="round" />
            {gold_seams}
            {crack_lines}
            <ellipse cx="107" cy="118" rx="11" ry="11" fill="#ffffff" stroke="#36101b" stroke-width="3" />
            <ellipse cx="173" cy="118" rx="11" ry="11" fill="#ffffff" stroke="#36101b" stroke-width="3" />
            <circle cx="107" cy="118" r="5" fill="#2d1a21" />
            <circle cx="173" cy="118" r="5" fill="#2d1a21" />
            {mouth}
          </svg>
        </a>"""
        if cracks >= 1:
            controls = f"""
            <p class="hint">Integrity · {integrity}% intact</p>
            <div class="actions">
              <a class="btn btn-soft" href="/apologize">Apologize nicely</a>
            </div>"""
        elif healed:
            controls = """
            <div class="actions">
              <a class="btn btn-soft" href="/snack?kind=cookie">Warm cookie</a>
              <a class="btn btn-soft" href="/snack?kind=coffee">Iced coffee</a>
              <a class="btn btn-soft" href="/snack?kind=hug">Tiny hug</a>
              <a class="btn btn-primary" href="/tap">Shatter again</a>
            </div>"""
        else:
            controls = '<p class="hint">Tap the heart five times · Served by Python</p>'

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>tap to shatter my heart :(</title>
  <style>
    body {{ margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px;
      background:#fff7f5; color:#2d1a21; font-family:system-ui,-apple-system,sans-serif; text-align:center; }}
    .wrap {{ max-width:520px; width:100%; }}
    h1 {{ font-family:Georgia,serif; font-size:clamp(2rem,5vw,3.1rem); margin:0 0 10px; line-height:1.1; }}
    p.sub {{ color:#6e505b; margin:0 0 22px; line-height:1.5; }}
    .heart-link {{ display:inline-block; transition:transform .15s ease; }}
    .heart-link:hover {{ transform:scale(1.04) rotate(-1.5deg); }}
    .receipt {{ margin:18px auto 0; background:#fff; border:1px solid #f0d5d1; border-radius:16px; padding:16px 20px; text-align:left; }}
    .receipt h2 {{ font-family:Georgia,serif; font-size:1rem; margin:0 0 8px; }}
    .row {{ display:flex; justify-content:space-between; gap:12px; padding:6px 0; border-top:1px solid #f4dfdc; font-size:.92rem; }}
    .row span {{ color:#6e505b; }}
    .actions {{ margin-top:18px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap; }}
    .btn {{ text-decoration:none; padding:10px 18px; border-radius:10px; font-weight:600; font-size:.9rem; }}
    .btn-primary {{ background:#e13c64; color:#fff; }}
    .btn-soft {{ background:#fff; color:#2d1a21; border:1px solid #f0d5d1; }}
    .hint {{ color:#6e505b; font-size:.86rem; margin-top:14px; }}
    footer {{ margin-top:28px; padding-top:14px; border-top:1px solid #f2dcd8; color:#6e505b; font-size:.82rem; }}
  </style>
</head>
<body>
  <main class="wrap">
    <h1>{html.escape(headline)}</h1>
    <p class="sub">{sub}</p>
    {visual}
    {controls}
    <footer>Shatters {state['shatters']} · Apologies {state['apologies']}</footer>
  </main>
</body>
</html>"""


class HeartHandler(BaseHTTPRequestHandler):
    def _send_html(self, body: str) -> None:
        encoded = body.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def do_GET(self) -> None:
        if self.path == "/tap":
            state["healed"] = False
            state["cracks"] += 1
            if state["cracks"] >= 5:
                state["shatters"] += 1
                state["message"] = random.choice([
                    "Five taps flat. Honestly, I'm a little impressed and mostly sobbing.",
                    "No worries, I'll just sweep my dignity under the couch cushions.",
                ])
            else:
                state["message"] = CRACK_STEPS[state["cracks"] - 1][1]
        elif self.path == "/apologize":
            state["cracks"] = 0
            state["apologies"] += 1
            state["message"] = "Okay fine, I forgive you. Just share your fries next time."
        elif self.path == "/repair":
            state["cracks"] = 0
            state["healed"] = True
            state["message"] = "Patched with golden glue & mild delusion."
        elif self.path.startswith("/snack"):
            kind = self.path.split("kind=")[-1]
            state["message"] = SNACKS.get(kind, SNACKS["cookie"])

        self._send_html(render_page())

    def log_message(self, format: str, *args) -> None:
        return


if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", 8080), HeartHandler)
    print("Fragile Heart running at http://127.0.0.1:8080")
    server.serve_forever()
