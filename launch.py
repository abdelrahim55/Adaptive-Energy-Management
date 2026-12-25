"""Open the UI after the local backend has started."""
import socket
import threading
import time
import urllib.request
import webbrowser

URL="http://127.0.0.1:8765"
def ready():
    for _ in range(120):
        try:
            with urllib.request.urlopen(URL+"/api/health",timeout=1) as r:
                if r.status==200:
                    webbrowser.open(URL)
                    return
        except OSError:
            time.sleep(.25)
    print("Open the browser manually:", URL)

with socket.socket() as probe:
    try:
        probe.bind(("127.0.0.1",8765))
    except OSError:
        raise SystemExit("Port 8765 is busy. Close the existing Energy Lab terminal first.")
threading.Thread(target=ready,daemon=True).start()
import uvicorn
from app import app
uvicorn.run(app,host="127.0.0.1",port=8765)
