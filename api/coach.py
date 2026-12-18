"""DepartReady coach endpoint (Vercel serverless, Python).

POST /api/coach {kind, destination, arrival, travelMin, bufferMin,
mode, note}. Calls Gemini server side when GEMINI_API_KEY is set;
otherwise returns the same honest rule based demo plan the app builds
on device, labelled demo. The key never leaves the server.
"""
import json
import os
import re
import urllib.request
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler

MODEL = "gemini-3.5-flash-lite"
ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"

MODES = ("walk", "bus", "train", "drive", "bike")
PREP_MIN = {"walk": 10, "bus": 15, "train": 15, "drive": 10, "bike": 12}
PACKING = {
    "walk": ["Keys", "Phone and charger", "Water bottle", "Comfortable shoes", "Weather layer"],
    "bus": ["Transit card or fare", "Phone and charger", "Keys", "Water bottle", "Headphones"],
    "train": ["Ticket or transit card", "Phone and charger", "Keys", "Water and a snack", "Headphones or a book"],
    "drive": ["Car keys", "License and registration", "Phone and charger", "Water bottle", "Sunglasses"],
    "bike": ["Helmet", "Bike lock", "Lights charged", "Water bottle", "Repair kit or spare tube"],
}
TIPS = [
    "Put keys, bag and shoes by the door before your get ready time.",
    "A buffer you protect beats a shortcut you hope for.",
    "Check live traffic or transit delays before you walk out.",
]


def _clamp_int(value, default, low, high):
    try:
        return max(low, min(high, int(round(float(value)))))
    except (TypeError, ValueError):
        return default


def parse_plan(body, now=None):
    """Mirror of the app plan engine: leave by = arrival - travel - buffer."""
    now = now or datetime.now()
    mode = body.get("mode") if body.get("mode") in MODES else "train"
    travel = _clamp_int(body.get("travelMin"), 30, 0, 600)
    buffer_min = _clamp_int(body.get("bufferMin"), 10, 0, 180)
    destination = str(body.get("destination", "")).strip() or "your destination"
    match = re.match(r"^(\d{1,2}):(\d{2})$", str(body.get("arrival", "")).strip())
    if match and int(match.group(1)) <= 23 and int(match.group(2)) <= 59:
        arrival = now.replace(hour=int(match.group(1)), minute=int(match.group(2)),
                              second=0, microsecond=0)
    else:
        arrival = now + timedelta(minutes=travel + buffer_min + 60)
    leave_by = arrival - timedelta(minutes=travel + buffer_min)
    get_ready = leave_by - timedelta(minutes=PREP_MIN[mode])
    return {
        "mode": mode, "travel": travel, "buffer": buffer_min,
        "destination": destination, "arrival": arrival,
        "leave_by": leave_by, "get_ready": get_ready,
    }


def _label(moment):
    return moment.strftime("%I:%M %p").lstrip("0")


def demo_result(body, now=None):
    plan = parse_plan(body, now)
    kind = body.get("kind", "plan")
    leave, arrive, ready = _label(plan["leave_by"]), _label(plan["arrival"]), _label(plan["get_ready"])
    dest, mode = plan["destination"], plan["mode"]
    if kind == "runninglate":
        message = (f"Hi, quick heads up from me: I am heading to {dest} by {mode} and my "
                   f"leave by time was {leave}. I may arrive a little after {arrive}. "
                   "I will update you when I am close. Sorry for the delay, and thank "
                   "you for understanding.")
    elif kind == "checklist":
        items = ", ".join(PACKING[mode]).lower()
        message = (f"Packing for the {mode} trip to {dest}: {items}. Lay it all by the "
                   f"door at {ready} so leaving at {leave} takes ten seconds, not ten minutes.")
    else:
        message = (f"Leave by {leave} to reach {dest} by {arrive}. Start getting ready at "
                   f"{ready}, travel {plan['travel']} minutes by {mode}, and keep your "
                   f"{plan['buffer']} minute buffer untouched.")
    note = str(body.get("note", "")).strip()
    if note:
        message += "\n\n" + note
    return {"message": message, "tips": TIPS, "source": "demo"}


def live_result(body, key):
    plan = parse_plan(body)
    prompt = (
        "You are a calm leave on time coach. Write a short plain words message "
        "(under 160 words) for kind=" + str(body.get("kind", "plan"))
        + f", destination {plan['destination']}, mode {plan['mode']}, leave by "
        f"{_label(plan['leave_by'])}, get ready {_label(plan['get_ready'])}, arrive "
        f"{_label(plan['arrival'])}, travel {plan['travel']} minutes, buffer "
        f"{plan['buffer']} minutes. No live traffic data is available, never invent "
        "delays. Note: " + str(body.get("note", ""))[:300]
    )
    payload = json.dumps({"model": MODEL,
                          "messages": [{"role": "user", "content": prompt}]}).encode()
    req = urllib.request.Request(ENDPOINT, data=payload, headers={
        "Content-Type": "application/json", "Authorization": "Bearer " + key})
    with urllib.request.urlopen(req, timeout=20) as res:
        data = json.loads(res.read().decode())
    text = data["choices"][0]["message"]["content"].strip()
    if not text:
        raise ValueError("empty model output")
    return {"message": text, "tips": TIPS, "source": "live"}


class handler(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self._send(405, {"error": "POST only"})

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            body = json.loads(self.rfile.read(length).decode() or "{}")
            if not isinstance(body, dict):
                raise ValueError("object expected")
        except Exception:
            self._send(400, {"error": "bad input"})
            return
        key = os.environ.get("GEMINI_API_KEY", "").strip()
        if key:
            try:
                self._send(200, live_result(body, key))
                return
            except Exception:
                pass
        self._send(200, demo_result(body))
