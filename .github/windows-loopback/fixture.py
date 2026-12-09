import hashlib
import html
import http.client
import http.server
import json
import pathlib
import secrets
import sqlite3
import sys
import time
import urllib.parse

db = pathlib.Path(sys.argv[1]).resolve()
assert db.name == "usage-fixture.db" and db.is_file()
account = pathlib.Path(sys.argv[2])
with sqlite3.connect(db) as conn:
    for uid, name, quota in [(401, "qa-usage-a", 5000000), (402, "qa-usage-b", 10000000), (403, "qa-usage-c", 0)]:
        conn.execute(
            "INSERT INTO users(id,username,password,status,role,auth_version,quota) "
            "VALUES(?,?,'disabled-fixture-login',1,1,0,?)", (uid, name, quota))
    now = int(time.time())
    conn.executemany(
        "INSERT INTO logs(user_id,type,created_at,model_name,quota,prompt_tokens,completion_tokens,token_name,other) "
        "VALUES(?,?,?,?,?,?,?,?,?)",
        [
            (401, 2, now - 40 * 86400, "qa-old", 4000000, 1, 1, "site", "{}"),
            (401, 2, now - 36 * 3600, "qa-claude", 500000, 11, 3, "Fluxgate Agent (studio_claude)", "{}"),
            (401, 2, now, "qa-claude", 1000000, 13, 4, "site", '{"billing_source":"subscription"}'),
            (401, 1, now, "qa-topup", 4500000, 0, 0, "site", "{}"),
            (402, 2, now, "qa-private-b", 5000000, 101, 102, "site", "{}"),
        ],
    )

class Proxy(http.server.BaseHTTPRequestHandler):
    def log_message(self, *unused):
        pass

    def respond(self, status, body=b"", **headers):
        self.send_response(status)
        for name, value in headers.items():
            self.send_header(name.replace("_", "-"), value)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def handle_request(self):
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.scheme or parsed.netloc:
            self.respond(400)
            return
        if parsed.path == "/oauth/desktop/authorize":
            print(self.command, parsed.path, flush=True)
            query = dict(urllib.parse.parse_qsl(parsed.query))
            if self.command == "GET":
                target = html.escape(self.path, quote=True)
                self.respond(200, (
                    '<!doctype html><title>Isolated QA consent</title><h1>Isolated QA consent</h1>'
                    f'<form method="POST" action="{target}"><button>Approve QA account</button></form>'
                ).encode(), Content_Type="text/html", Cache_Control="no-store")
                return
            redirect = urllib.parse.urlsplit(query.get("redirect_uri", ""))
            if (redirect.scheme != "http" or redirect.hostname != "127.0.0.1"
                or not redirect.port or redirect.path != "/callback" or redirect.query
                or query.get("client_id") != "fluxgate-agent"
                or query.get("code_challenge_method") != "S256"):
                self.respond(400)
                return
            uid = int(account.read_text(encoding="utf-8-sig").strip())
            if uid not in (401, 402, 403):
                self.respond(400)
                return
            code = secrets.token_urlsafe(32)
            stamp = int(time.time())
            with sqlite3.connect(db) as conn:
                conn.execute(
                    "INSERT INTO desktop_auth_codes "
                    "(code_hash,user_id,client_id,redirect_uri,code_challenge,created_at,expires_at,used_at,session_id) "
                    "VALUES(?,?,?,?,?,?,?,0,0)",
                    (hashlib.sha256(code.encode()).hexdigest(), uid, "fluxgate-agent",
                     query["redirect_uri"], query["code_challenge"], stamp, stamp + 120),
                )
            print("Synthetic consent approved", uid, flush=True)
            self.respond(303, Location=query["redirect_uri"] + "?" + urllib.parse.urlencode(
                {"code": code, "state": query["state"]}), Cache_Control="no-store")
            return
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.command == "POST" and parsed.path == "/api/v1/desktop/token":
            try:
                grant = json.loads(body).get("grant_type")
                print("Desktop token grant:", grant if grant in
                      ("authorization_code", "refresh_token") else "other", flush=True)
            except (ValueError, AttributeError):
                print("Desktop token grant: unrecognized", flush=True)
        upstream = http.client.HTTPConnection("127.0.0.1", 17635, timeout=20)
        try:
            headers = {k: v for k, v in self.headers.items() if k.lower() not in
                       {"connection", "accept-encoding", "transfer-encoding"}}
            upstream.request(self.command, self.path, body=body, headers=headers)
            response = upstream.getresponse()
            raw = response.read()
            if parsed.path.startswith("/api/"):
                print(self.command, parsed.path, response.status, response.getheader("Cache-Control"),
                      "bearer-present" if self.headers.get("Authorization") else "anonymous", flush=True)
            if parsed.path.startswith("/api/v1/desktop/usage/") and response.status == 200:
                query = dict(urllib.parse.parse_qsl(parsed.query))
                usage_query = {key: value for key, value in query.items()
                               if key in {"range", "page", "page_size", "client_kind"}}
                print("Usage query", parsed.path, json.dumps(usage_query, sort_keys=True), flush=True)
            if parsed.path == "/api/v1/desktop/me" and response.status == 200:
                print("Desktop session account:", json.loads(raw)["data"]["user"]["id"], flush=True)
            if parsed.path == "/api/v1/desktop/workbench/keys" and response.status == 200:
                print("Workbench key grant account:", json.loads(raw)["data"]["user_id"], flush=True)
            self.respond(response.status, raw, **{
                k: v for k, v in response.getheaders() if k.lower() not in
                {"server", "date", "content-length", "connection", "transfer-encoding"}
            })
        finally:
            upstream.close()

    do_GET = do_POST = handle_request

http.server.ThreadingHTTPServer(("127.0.0.1", 17634), Proxy).serve_forever()
