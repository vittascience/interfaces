"""Check the STeaMi source and both HTML entry points without external dependencies."""

import ast
import json
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
STEAMI = ROOT / "openInterface/steami"
ENTRY_POINTS = (ROOT / "steami/index.html", STEAMI / "prodBody.html")
SHARED_JS = (
    "openInterface/interfaces/assets/js/external/skulpt/skulpt.js",
    "openInterface/interfaces/assets/js/serial/micropython/MicropythonRepl.js",
    "openInterface/interfaces/assets/js/simulator/wiring/WiringSimulator.js",
    "openInterface/interfaces/assets/js/simulator/wiring/shields.js",
    "openInterface/interfaces/assets/js/utils/misc.js",
    "openInterface/wb55/assets/js/simulator/src/bluetooth/stm32_ble_uart.js",
    "openInterface/wb55/assets/js/simulator/src/micropython/machine.js",
)
INIT = "/openInterface/steami/assets/js/constants/main/init.js"
DAPLINK = "/openInterface/microbit/assets/js/daplink/dap.umd.js"
VERSION = "/openInterface/steami/assets/js/serial/SteamiFirmwareVersion.js"
FLASHER = "/openInterface/steami/assets/js/serial/SteamiUsbFlasher.js"
CONNECTION = "/openInterface/steami/assets/js/serial/SteamiInterfaceConnection.js"
COMMUNICATION = ("definitions", "generators")
JQUERY_BOUND = ("serial-send",)


class EntryPoint(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.assets = []
        # InterfaceMonitor fills #monitor-div-btn: a button written in the HTML shows twice
        self.monitor_depth = 0
        self.monitor_tags = []
        # InterfaceInit binds the buttons with jQuery: an inline onclick on them runs the action twice
        self.inline_onclick = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id") in JQUERY_BOUND and "onclick" in attrs:
            self.inline_onclick.append(attrs["id"])
        if self.monitor_depth:
            self.monitor_tags.append(tag)
            self.monitor_depth += 1
        elif tag == "div" and attrs.get("id") == "monitor-div-btn":
            self.monitor_depth = 1
        if tag == "script" and attrs.get("src"):
            self.scripts.append(urlsplit(attrs["src"]).path)
            self.assets.append(attrs["src"])
        elif tag == "link" and attrs.get("rel") == "stylesheet" and attrs.get("href"):
            self.assets.append(attrs["href"])

    def handle_startendtag(self, tag, attrs):
        if self.monitor_depth:
            self.monitor_tags.append(tag)

    def handle_endtag(self, tag):
        if self.monitor_depth:
            self.monitor_depth -= 1


def check_entry_point(path):
    entry = EntryPoint()
    entry.feed(path.read_text(encoding="utf-8"))
    for url in entry.assets:
        asset = urlsplit(url)
        if not asset.netloc and asset.path.startswith(("/openInterface/", "/public/")):
            if not (ROOT / asset.path.lstrip("/")).is_file():
                raise SystemExit(f"{path.relative_to(ROOT)}: missing asset {asset.path}")

    if entry.monitor_tags:
        raise SystemExit(f"{path.relative_to(ROOT)}: #monitor-div-btn must stay empty, InterfaceMonitor adds its buttons")

    if entry.inline_onclick:
        raise SystemExit(
            f"{path.relative_to(ROOT)}: no inline onclick on #{', #'.join(entry.inline_onclick)}, InterfaceInit binds it"
        )

    required = (INIT, DAPLINK, VERSION, FLASHER, CONNECTION)
    required += tuple(
        f"/openInterface/steami/assets/js/blocks/{kind}/specific/communication.js"
        for kind in COMMUNICATION
    )
    for script in required:
        if entry.scripts.count(script) != 1:
            raise SystemExit(f"{path.relative_to(ROOT)}: expected exactly one import of {script}")

    if not entry.scripts.index(INIT) < entry.scripts.index(VERSION) < entry.scripts.index(CONNECTION):
        raise SystemExit(f"{path.relative_to(ROOT)}: incorrect firmware version script order")
    if not entry.scripts.index(INIT) < entry.scripts.index(FLASHER) < entry.scripts.index(CONNECTION):
        raise SystemExit(f"{path.relative_to(ROOT)}: incorrect firmware script order")
    if entry.scripts.index(DAPLINK) > entry.scripts.index(FLASHER):
        raise SystemExit(f"{path.relative_to(ROOT)}: DAPLink must load before the flasher")


def main():
    for path in ENTRY_POINTS:
        check_entry_point(path)
    scripts = sorted((STEAMI / "assets/js").rglob("*.js"))
    scripts.extend(ROOT / path for path in SHARED_JS)
    for path in scripts:
        subprocess.run(["node", "--check", str(path)], cwd=ROOT, check=True)

    shared_framebuf = ROOT / "openInterface/interfaces/assets/js/simulator/python/lib/micropython/framebuf.py"
    for path in [shared_framebuf, *(STEAMI / "assets/js/simulator").rglob("*.py")]:
        ast.parse(path.read_text(encoding="utf-8"), filename=str(path.relative_to(ROOT)))
    for path in (ROOT / "public/content/lang").glob("*/ns.json"):
        json.loads(path.read_text(encoding="utf-8"))
    print(f"Checked both STeaMi entry points and {len(scripts)} JavaScript files.")


if __name__ == "__main__":
    main()
