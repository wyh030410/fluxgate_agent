"""Reuse the original candidate assertions on the Windows runner."""
import json
import pathlib
import sqlite3
import sys
import urllib.error
import urllib.request

import candidate_smoke as smoke

database = pathlib.Path(sys.argv[1]).resolve()
assert database.name == "usage-fixture.db" and database.is_file()
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

def seed(_action, _input, _container, _tool, command, *, input):
    assert command == "seed"
    with sqlite3.connect(database) as conn:
        for op in json.loads(input):
            conn.execute(op["SQL"], op["Args"])

def request(_container, path, token="", payload=None):
    assert path.startswith("/")
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if payload is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(
        "http://127.0.0.1:17635" + path,
        data=None if payload is None else json.dumps(payload).encode(),
        headers=headers,
    )
    try:
        response = opener.open(req, timeout=5)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        body = json.load(response)
        if token and response.status == 200 and "usage/" in path:
            print(path.removeprefix(smoke.PREFIX), json.dumps(body["data"]), flush=True)
        if token and response.status == 200 and path.endswith("logs?page=1&page_size=1"):
            for page, model, kind in [(2, "qa-claude", "studio"), (3, "qa-old", "other"), (4, None, None)]:
                page_path = f"{smoke.PREFIX}usage/logs?page={page}&page_size=1"
                status, cache, result = request(None, page_path, token)
                assert (status, cache, result["success"], result["data"]["total"]) == (200, "no-store", True, 3)
                if model:
                    entry, = result["data"]["items"]
                    assert (entry["model"], entry["client_kind"]) == (model, kind)
                else:
                    assert not result["data"]["items"]
        return response.status, response.headers.get("Cache-Control"), body

smoke.request = request
smoke.docker = seed
smoke.verify("windows-loopback")
with sqlite3.connect(database) as connection:
    for table in ("desktop_auth_codes", "desktop_sessions", "logs"):
        connection.execute(f"DELETE FROM {table} WHERE user_id IN (401,402,403)")
    connection.execute("DELETE FROM users WHERE id IN (401,402,403)")
