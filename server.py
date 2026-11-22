#!/usr/bin/env python3
"""Serve the local, read-only Mavi site and Huntress archive."""

import mimetypes
import html
import json
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "4173"))
HOST = os.environ.get("HOST", "0.0.0.0")
mimetypes.add_type("image/webp", ".webp")
PROJECT_ARCHIVE = json.loads((ROOT / "mavi-projects.json").read_text(encoding="utf-8"))
ARCHIVE_PROJECTS = PROJECT_ARCHIVE.get("projects", [])
ARCHIVE_RELATIONSHIPS = PROJECT_ARCHIVE.get("relationships", [])
PUBLIC_PROJECTS = [project for project in ARCHIVE_PROJECTS if project.get("visibility") == "public"]
HIDDEN_PROJECT_IDS = {
    value
    for project in ARCHIVE_PROJECTS
    if project.get("visibility") != "public"
    for value in (project.get("id"), project.get("slug"))
    if value
}
PUBLIC_PROJECT_ARCHIVE = {
    **PROJECT_ARCHIVE,
    "projects": PUBLIC_PROJECTS,
    "relationships": [
        relation for relation in ARCHIVE_RELATIONSHIPS
        if relation.get("from") not in HIDDEN_PROJECT_IDS
        and relation.get("to") not in HIDDEN_PROJECT_IDS
    ],
}
PUBLIC_GRAPH_ARCHIVE = {
    "families": [
        {key: family.get(key) for key in ("id", "order", "title")}
        for family in PROJECT_ARCHIVE.get("families", [])
    ],
    "projects": [
        {
            key: project.get(key)
            for key in ("id", "slug", "title", "titleFr", "titlePt", "tags", "familyIds")
        } | {"visibility": "public"}
        for project in PUBLIC_PROJECTS
    ],
}
PROJECTS = {
    project["slug"]: project
    for project in PUBLIC_PROJECTS
    if re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", project.get("slug", ""))
}
PUBLIC_FILES = {
    "index.html", "mavi.css", "mavi-work.css", "mavi-deck.css", "mavi-taxonomy.css", "mavi-prelude.css", "mavi-intro.css", "mavi-intro.js", "mavi-i18n.js", "mavi.js", "mavi-data.json", "mavi-projects.json", "mavi-graph.json", "robots.txt", "favicon.svg", "404.html",
    "projects/index.html", "projects/detail.html", "projects/projects.css", "projects/projects.js", "projects/project-detail.js", "projects/graph/index.html", "projects/graph/graph.js", "projects/graph/graph.css",
    "profile/index.html", "profile/profile.css", "profile/profile.js",
    "certifications/index.html", "last_6_months/index.html", "last_6_months/recent.js", "last_6_months/recent.css", "last_6_months/recent.json",
    "huntress-2026/index.html", "huntress-2026/app.js", "huntress-2026/pre-intro.js",
    "huntress-2026/i18n.js", "huntress-2026/styles.css", "huntress-2026/overrides.css",
    "huntress-2026/favicon.svg", "huntress-2026/assets/certificate.png",
    "huntress-2026/assets/mavi-stats.json", "huntress-2026/assets/mavi-times.json", "huntress-2026/assets/mavi-ranks.json",
    "assets/project-covers/reverse-engineering.webp", "assets/project-covers/iot-hardware.webp", "assets/project-covers/automation.webp", "assets/project-covers/mobile-apps.webp", "assets/project-covers/game-development.webp",
    "assets/project-covers/family-os-systems.webp", "assets/project-covers/family-security.webp", "assets/project-covers/family-game.webp", "assets/project-covers/family-iot.webp", "assets/project-covers/family-mobile.webp", "assets/project-covers/family-hardware.webp",
    "assets/project-covers/family-dev-tools.webp", "assets/project-covers/family-automation.webp", "assets/project-covers/family-web-data.webp", "assets/project-covers/family-ai.webp",
    "assets/project-covers/family-hardware-cyan.webp", "assets/project-covers/family-os-systems-blue.webp", "assets/project-covers/family-mobile-violet.webp",
    "assets/huntress-ctf-2025-certificate.png",
    "assets/mavi/domains/domain-reverse.svg", "assets/mavi/domains/domain-ctf.svg", "assets/mavi/domains/domain-ai.svg", "assets/mavi/domains/domain-infra.svg", "assets/mavi/domains/domain-software.svg", "assets/mavi/domains/domain-research.svg",
    "assets/mavi/families/family-cyber.svg", "assets/mavi/families/family-reverse.svg", "assets/mavi/families/family-ctf.svg", "assets/mavi/families/family-ai.svg", "assets/mavi/families/family-bots.svg", "assets/mavi/families/family-automation.svg", "assets/mavi/families/family-systems.svg", "assets/mavi/families/family-devops.svg", "assets/mavi/families/family-web.svg", "assets/mavi/families/family-mobile.svg", "assets/mavi/families/family-iot.svg", "assets/mavi/families/family-games.svg", "assets/mavi/families/family-research.svg",
    "assets/mavi/families/family-cyber.webp", "assets/mavi/families/family-reverse.webp", "assets/mavi/families/family-ctf.webp", "assets/mavi/families/family-ai.webp", "assets/mavi/families/family-bots.webp", "assets/mavi/families/family-bots-v2.webp", "assets/mavi/families/family-automation.webp", "assets/mavi/families/family-systems.webp", "assets/mavi/families/family-devops.webp", "assets/mavi/families/family-web.webp", "assets/mavi/families/family-mobile.webp", "assets/mavi/families/family-iot.webp", "assets/mavi/families/family-games.webp", "assets/mavi/families/family-research.webp",
    "assets/project-covers/nav-profile.webp", "assets/project-covers/nav-projects.webp", "assets/project-covers/nav-contact.webp",
    "huntress-2026/writeups/index.html", "huntress-2026/writeups/documentation.html", "huntress-2026/writeups/documentation.css", "huntress-2026/writeups/documentation-page.js", "huntress-2026/writeups/writeups.css", "huntress-2026/writeups/writeups.js", "huntress-2026/writeups/writeup-a-little-based-override.js", "huntress-2026/writeups/writeup-welcome-robots-override.js", "huntress-2026/writeups/writeup-power-play-override.js", "huntress-2026/writeups/writeup-evidence-append.js", "huntress-2026/writeups/writeup-tree.json", "huntress-2026/writeups/writeup-content.json", "huntress-2026/writeups/writeup-content-catalog.json", "huntress-2026/writeups/writeup-template.json",
    "huntress-2026/play/index.html", "huntress-2026/play/play.css", "huntress-2026/play/play.js",
    "hack-the-box/index.html", "hack-the-box/styles.css", "hack-the-box/app.js",
}
# The writeup archive is generated as static files before publication. Keep
# the local preview allowlist in sync with that manifest without exposing the
# source WRITEUP folder itself.
try:
    WRITEUP_TREE = json.loads((ROOT / "huntress-2026/writeups/writeup-tree.json").read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError):
    WRITEUP_TREE = {}
try:
    WRITEUP_CATALOG = json.loads((ROOT / "huntress-2026/writeups/writeup-content-catalog.json").read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError):
    WRITEUP_CATALOG = {}

# The write-up content manifest is split into day-sized JSON chunks to keep
# the initial archive payload small.  Keep every generated chunk public just
# like the manifest itself; otherwise the browser can read the index but gets
# a 404 while loading the actual write-up and remains stuck on "loading".
try:
    WRITEUP_CONTENT = json.loads((ROOT / "huntress-2026/writeups/writeup-content.json").read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError):
    WRITEUP_CONTENT = {}

for chunk_name in (WRITEUP_CONTENT.get("chunks", {}) or {}).values():
    if (
        isinstance(chunk_name, str)
        and Path(chunk_name).name == chunk_name
        and chunk_name.lower().endswith(".json")
    ):
        PUBLIC_FILES.add(f"huntress-2026/writeups/{chunk_name}")


def add_writeup_routes(node):
    writeup = node.get("writeup") if isinstance(node, dict) else None
    if isinstance(writeup, dict) and isinstance(writeup.get("url"), str):
        route = writeup["url"].removeprefix("./")
        PUBLIC_FILES.add(f"huntress-2026/writeups/{route}index.html")
    for child in (node.get("directories", []) if isinstance(node, dict) else []):
        add_writeup_routes(child)


add_writeup_routes(WRITEUP_TREE.get("tree", {}))
for row in (WRITEUP_CATALOG.get("entries", {}) or {}).values():
    file = str(row.get("file", "")).removeprefix("./").replace("\\", "/")
    if file and ".." not in file:
        PUBLIC_FILES.add(f"huntress-2026/writeups/{file}")
# Project covers are data-driven. Keep public cover assets routable when the
# inventory changes, while never exposing covers belonging to hidden entries.
PUBLIC_FILES.update(
    f"assets/project-covers/{cover}"
    for project in PUBLIC_PROJECTS
    for cover in [project.get("cover", "")]
    if cover and Path(cover).name == cover and cover.lower().endswith((".webp", ".png", ".jpg", ".jpeg"))
)
PUBLIC_FILES.update(
    media.replace("\\", "/")
    for project in PUBLIC_PROJECTS
    for media in project.get("media", [])
    if isinstance(media, str)
    and media.replace("\\", "/").startswith("assets/project-covers/")
    and all(part not in ("", ".", "..") for part in media.replace("\\", "/").split("/"))
)


class Handler(BaseHTTPRequestHandler):
    def end_headers(self):
        writeup_route = urlsplit(self.path).path.startswith("/huntress-2026/writeups/day_")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN" if writeup_route else "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        script_policy = "script-src 'self' 'unsafe-inline'" if writeup_route else "script-src 'self'"
        frame_policy = "frame-ancestors 'self'" if writeup_route else "frame-ancestors 'none'"
        self.send_header(
            "Content-Security-Policy",
            f"default-src 'self'; {script_policy}; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; "
            "connect-src 'self'; object-src 'none'; base-uri 'self'; "
            f"form-action 'self'; {frame_policy}",
        )
        super().end_headers()

    def do_GET(self):
        self.serve_file(send_body=True)

    def do_HEAD(self):
        self.serve_file(send_body=False)

    def do_POST(self):
        self.send_error(405, "Method not allowed")

    def serve_file(self, send_body):
        try:
            path = unquote(urlsplit(self.path).path, errors="strict")
            if path == "/huntress-2026":
                self.send_response(308)
                self.send_header("Location", "/huntress-2026/")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            if path == "/huntress-2026/writeups":
                self.send_response(308)
                self.send_header("Location", "/huntress-2026/writeups/")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            if path == "/projects":
                self.send_response(308)
                self.send_header("Location", "/projects/")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            if path == "/projects/graph":
                self.send_response(308)
                self.send_header("Location", "/projects/graph/")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            if path == "/profile":
                self.send_response(308)
                self.send_header("Location", "/profile/")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            if path == "/last_3_months" or path == "/last_3_months/":
                self.send_response(308)
                self.send_header("Location", "/last_6_months/")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            if path in ("/certifications", "/last_6_months"):
                self.send_response(308)
                self.send_header("Location", f"{path}/")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            parts = [part for part in path.replace("\\", "/").split("/") if part]
            if any(part.startswith(".") or part == ".." for part in parts):
                self.send_error(404)
                return
            project = None
            if len(parts) == 2 and parts[0] == "projects" and parts[1] != "graph" and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", parts[1]):
                project = PROJECTS.get(parts[1])
                if project is None:
                    self.send_error(404)
                    return
                relative = Path("projects/detail.html")
            elif not parts:
                relative = Path("index.html")
            else:
                relative = Path(*parts)
                if path.endswith("/"):
                    relative /= "index.html"
            public_path = relative.as_posix()
            if public_path not in PUBLIC_FILES:
                self.send_error(404)
                return
            file_path = (ROOT / relative).resolve()
            virtual_json = public_path in {"mavi-projects.json", "mavi-graph.json"}
            if not file_path.is_relative_to(ROOT) or (not virtual_json and not file_path.is_file()):
                self.send_error(404)
                return
            if public_path == "mavi-projects.json":
                body = json.dumps(PUBLIC_PROJECT_ARCHIVE, ensure_ascii=False).encode("utf-8")
            elif public_path == "mavi-graph.json":
                body = json.dumps(PUBLIC_GRAPH_ARCHIVE, ensure_ascii=False).encode("utf-8")
            else:
                body = file_path.read_bytes()
            if project:
                page = body.decode("utf-8")
                title = html.escape(f"{project['title']} — Mavi", quote=True)
                description = html.escape(project.get("summary", "Technical project case study by Mavi."), quote=True)
                page = page.replace("{{PROJECT_TITLE}}", title).replace("{{PROJECT_DESCRIPTION}}", description)
                body = page.encode("utf-8")
            content_type = mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
            if content_type.startswith(("text/", "application/javascript", "application/json")):
                content_type += "; charset=utf-8"
            query = urlsplit(self.path).query
            if project or public_path.startswith("hack-the-box/") or public_path.endswith(".html") or public_path == "mavi-projects.json":
                cache_control = "no-cache"
            elif re.search(r"(?:^|&)v=[^&]+(?:&|$)", query):
                cache_control = "public, max-age=31536000, immutable"
            else:
                cache_control = "public, max-age=3600"
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Cache-Control", cache_control)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if send_body:
                self.wfile.write(body)
        except (UnicodeError, ValueError):
            self.send_error(400, "Bad request")


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Mavi site running at http://{HOST}:{PORT}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

