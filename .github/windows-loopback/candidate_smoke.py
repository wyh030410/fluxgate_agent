"""Run real candidate HTTP requests in an offline container with disposable SQLite."""
import base64
import datetime as dt
import hashlib
import json
import math
import pathlib
import secrets
import subprocess
import time

HERE = pathlib.Path(__file__).resolve().parent
IMAGE = "fluxgate/new-api:usage-6cf0ad9-no11-rc-local"
PREFIX = "/api/v1/desktop/"
ZONE = dt.timezone(dt.timedelta(hours=8))
A, B, EMPTY = 401, 402, 403

def docker(*args, input=None):
    return subprocess.run(["docker", *args], input=input, check=True, capture_output=True, text=True).stdout

def request(container, path, token="", payload=None):
    response = json.loads(docker("exec", "-i", container, "/qa-http", input=json.dumps({
        "method": "GET" if payload is None else "POST",
        "path": path, "token": token, "body": "" if payload is None else json.dumps(payload),
    })))
    return response["status"], response["cache"], json.loads(response["body"])

def seed(container):
    now = int(time.time())
    redirect = "http://127.0.0.1:52601/callback"
    grants = {}
    statements = []
    def execute(sql, args):
        statements.append(dict(SQL=sql, Args=args))
    for uid in (A, B, EMPTY):
        code, verifier = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
        digest = hashlib.sha256(code.encode()).hexdigest()
        challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
        execute("INSERT INTO users(id,username,password,status,role,auth_version,quota) VALUES(?,?,'disabled-fixture-login',1,1,0,5000000)", (uid, f"qa-{uid}"))
        execute("""INSERT INTO desktop_auth_codes
            (code_hash,user_id,client_id,redirect_uri,code_challenge,created_at,expires_at,used_at,session_id)
            VALUES(?,?,?,?,?,?,?,0,0)""", (digest, uid, "fluxgate-agent", redirect, challenge, now, now + 120))
        grants[uid] = dict(grant_type="authorization_code", client_id="fluxgate-agent", code=code, code_verifier=verifier, redirect_uri=redirect)
    sql = """INSERT INTO logs
        (user_id,type,created_at,model_name,quota,prompt_tokens,completion_tokens,token_name,other)
        VALUES(?,?,?,?,?,?,?,?,?)"""
    for row in [
        (A,2,now-40*86400,"qa-old",4000000,1,1,"site","{}"),
        (A,2,now-36*3600,"qa-claude",500000,11,3,"Fluxgate Agent (studio_claude)","{}"),
        (A,2,now,"qa-claude",1000000,13,4,"site",'{"billing_source":"subscription","admin_info":"private"}'),
        (A,1,now,"qa-topup",4500000,0,0,"site","{}"),
        (B,2,now,"qa-private-b",5000000,101,102,"site","{}"),
    ]:
        execute(sql, row)
    docker("exec", "-i", container, "/qa-http", "seed", input=json.dumps(statements))
    return grants, now

def verify(container):
    for _ in range(60):
        try:
            status, _, health = request(container, "/api/status")
            if status == 200 and health["success"]:
                break
        except (subprocess.CalledProcessError, ValueError):
            pass
        time.sleep(1)
    else:
        raise RuntimeError("candidate failed readiness")
    assert health["data"]["version"] == "web-defb58a-no11"
    fx = health["data"]["usd_exchange_rate"]
    grants, now = seed(container)
    tokens = {}
    for uid, grant in grants.items():
        status, _, body = request(container, PREFIX+"token", payload=grant)
        assert status == 200 and body["success"], (uid, status)
        tokens[uid] = body["data"]["access_token"]
        status, _, body = request(container, PREFIX+"me", tokens[uid])
        assert status == 200 and body["data"]["user"]["id"] == uid
    print("PASS candidate health and three independent real PKCE token exchanges")
    endpoints = ("summary", "trend", "models", "logs")
    for name in endpoints:
        status, cache, body = request(container, PREFIX+"usage/"+name)
        assert (status, cache, body["reason"]) == (401, "no-store", "DESKTOP_TOKEN_MISSING")
    print("PASS all four endpoints reject missing bearer with 401 and no-store")

    def get(path, uid=A):
        status, cache, body = request(container, PREFIX+"usage/"+path, tokens[uid])
        assert status == 200 and cache == "no-store" and body["success"], (path, uid, status, body)
        return body["data"]

    def totals(row, requests, tokens_in, tokens_out, cost, balance, extra=()):
        assert set(row) == {"requests","input_tokens","output_tokens","cost","balance_cost"} | set(extra), row
        assert (row["requests"],row["input_tokens"],row["output_tokens"]) == (requests,tokens_in,tokens_out), row
        assert math.isclose(row["cost"],cost) and math.isclose(row["balance_cost"],balance), row

    totals(get("summary?range=7d"),2,24,7,3*fx,fx)
    date = lambda stamp: dt.datetime.fromtimestamp(stamp, ZONE).date().isoformat()
    trend = get("trend?range=7d")
    assert [p["date"] for p in trend] == [date(now-36*3600), date(now)]
    totals(trend[0],1,11,3,fx,fx,("date",))
    totals(trend[1],1,13,4,2*fx,0,("date",))
    model, = get("models?range=30d")
    assert model["model"] == "qa-claude"
    totals(model,2,24,7,3*fx,fx,("model",))
    logs = get("logs?page=1&page_size=1")
    assert set(logs) == {"items","total"} and logs["total"] == 3
    entry, = logs["items"]
    assert set(entry) == {"id","created_at","model","input_tokens","output_tokens","cost","client_kind","billing_type"}
    assert isinstance(entry["id"], int) and entry["id"] > 0
    assert entry["created_at"] == dt.datetime.fromtimestamp(now,dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    assert (entry["model"],entry["input_tokens"],entry["output_tokens"],entry["client_kind"],entry["billing_type"]) == ("qa-claude",13,4,"other",1)
    assert math.isclose(entry["cost"],2*fx)
    studio, = get("logs?client_kind=studio")["items"]
    assert (studio["client_kind"], studio["billing_type"], studio["input_tokens"]) == ("studio",0,11)
    assert get("logs?client_kind=studio&page=2&page_size=1") == {"items": [], "total": 1}
    assert {e["model"] for e in get("logs")["items"]} == {"qa-claude","qa-old"}
    print("PASS summary totals, UTC+8 trend, models, and paginated/filterable UTC log contract")

    totals(get("summary",B),1,101,102,10*fx,10*fx)
    other_trend, = get("trend",B)
    totals(other_trend,1,101,102,10*fx,10*fx,("date",))
    assert [m["model"] for m in get("models",B)] == ["qa-private-b"]
    assert [r["model"] for r in get("logs",B)["items"]] == ["qa-private-b"]
    totals(get("summary",EMPTY),0,0,0,0,0)
    assert get("models",EMPTY) == get("trend",EMPTY) == []
    assert get("logs",EMPTY) == {"items":[],"total":0}
    print("PASS account A/B isolation across all four routes and empty-account contract")

    for path in ("summary?range=year","trend?range=today","models?range=week","logs?page_size=101","logs?page=10000001","logs?client_kind=unknown"):
        status, _, body = request(container, PREFIX+"usage/"+path, tokens[A])
        assert (status,body["reason"]) == (400,"DESKTOP_REQUEST_INVALID"), path
    print("PASS invalid parameter contract")

if __name__ == "__main__":
    container = docker(
        "run","-d","--platform","linux/amd64","--network","none",
        "--mount",f"type=bind,source={HERE/'qa-http'},target=/qa-http,readonly",
        "-e","SQLITE_PATH=/data/qa.db","-e","SESSION_SECRET=isolated-synthetic-local-qa",
        IMAGE,
    ).strip()
    try:
        verify(container)
    except Exception:
        print(docker("logs",container))
        raise
    finally:
        docker("rm","-fv",container)
