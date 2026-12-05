#!/usr/bin/env python3
"""GM-R01 evidence collector. No install, pull, file deletion or server configuration.
Run on the actual target Mac: python3 prototype/mac-baseline.py [--model LOCAL_MODEL].
No model selected => inventory only. Writes JSON to stdout, not a certification.
"""
import argparse, hashlib, json, os, platform, shutil, subprocess, sys, time, urllib.request
def cmd(*args):
    try:
        p = subprocess.run(args, text=True, capture_output=True, timeout=30)
        return {"code":p.returncode,"stdout":p.stdout.strip(),"stderr":p.stderr.strip()}
    except (OSError, subprocess.TimeoutExpired) as e:
        return {"error":str(e)}
def api(path, payload=None):
    data=None if payload is None else json.dumps(payload).encode()
    req=urllib.request.Request("http://127.0.0.1:11434"+path,data=data,headers={"Content-Type":"application/json"})
    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req,timeout=300) as r:
        return json.load(r)
def sha(path):
    h=hashlib.sha256()
    with open(path,"rb") as f:
        for b in iter(lambda:f.read(1048576),b""):h.update(b)
    return h.hexdigest()
def mem():
    return {k:cmd(*v) for k,v in {"vm_stat":["vm_stat"],"swap":["sysctl","vm.swapusage"],"pressure":["memory_pressure","-Q"],"ollama_ps":["ollama","ps"]}.items()}
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--model")
    p.add_argument("--context",type=int,default=2048)
    a=p.parse_args()
    if platform.system()!="Darwin" or platform.machine()!="arm64":
        print(json.dumps({"status":"NOT_TARGET","platform":platform.platform()}));return 2
    if a.context<128 or a.context>8192: p.error("context outside study bound")
    out={"status":"inventory_only","scope":"actual host; no peak physical footprint or GPU timing certification","machine":cmd("sysctl","hw.model","hw.memsize","machdep.cpu.brand_string"),"os":cmd("sw_vers"),"gpu":cmd("system_profiler","SPDisplaysDataType","-json"),"ollama":cmd("ollama","--version"),"disk":cmd("df","-k","."),"before":mem()}
    binary=shutil.which("ollama")
    if binary:out["ollama_sha256"]=sha(binary)
    try:
        out["server_version"]=api("/api/version")
        tags=api("/api/tags")["models"];out["installed_models"]=tags
        if a.model:
            match=[x for x in tags if a.model in (x.get("name"),x.get("model"))]
            if not match:raise ValueError("model must already be installed; no pull performed")
            out["model"]=match[0];out["show"]=api("/api/show",{"model":a.model})
            prompts=[("arithmetic","Return only the integer result of 17*23."),("code","Return a Python function named add(a,b) which returns their sum. No explanation.")]
            results=[]
            for label,prompt in prompts:
                start=time.monotonic();r=api("/api/generate",{"model":a.model,"prompt":prompt,"stream":False,"options":{"temperature":0,"seed":42,"num_ctx":a.context,"num_predict":128}})
                elapsed=time.monotonic()-start;dur=r.get("eval_duration",0)
                results.append({"case":label,"prompt":prompt,"response":r.get("response"),"wall_seconds":elapsed,"tokens_per_second":r.get("eval_count",0)*1e9/dur if dur else None,"raw":r,"after":mem()})
            out["results"]=results;out["status"]="measured_stock_sample";out["acceptance"]="NOT_EVALUATED"
    except Exception as e:
        out["status"]="partial";out["error"]=str(e)
    out["after"]=mem();print(json.dumps(out,indent=2));return 0 if out["status"]!="partial" else 1
if __name__=="__main__":sys.exit(main())
