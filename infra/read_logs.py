import subprocess
import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

env = os.environ.copy()
env["PYTHONIOENCODING"] = "utf-8"
env["PYTHONUTF8"] = "1"

stream_name = "2026/08/21/[$LATEST]7f9463c815a44a65a31138990410a053"
cmd = [
    "aws", "logs", "get-log-events",
    "--log-group-name", "/aws/lambda/moodscape-agent",
    "--log-stream-name", stream_name,
    "--region", "us-east-1",
    "--output", "json"
]

res = subprocess.run(cmd, capture_output=True, text=True, env=env, encoding='utf-8')
if res.returncode == 0:
    data = json.loads(res.stdout)
    print(f"Total Log Events: {len(data.get('events', []))}\n")
    for e in data.get('events', []):
        print(f"[{e.get('timestamp')}] {e.get('message', '').strip()}")
else:
    print("Error:", res.stderr)
