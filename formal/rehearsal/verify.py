# independent recount straight from the raw XES text, not from lines.jsonl
import re,sys,datetime as D
from zoneinfo import ZoneInfo
from collections import Counter
A=ZoneInfo("Europe/Amsterdam");ev=Counter();n=early=clr=enter=enov=same_ir=same_or=both=0;ntest=0
rel=Counter()
with open(sys.argv[1],encoding="utf8") as f:
    buf="";done=False
    def traces():
        buf=""
        while True:
            d=f.read(1<<24)
            if not d: return
            buf+=d;p=buf.split("</trace>");buf=p.pop()
            yield from p
    for t in traces():
        t=t[t.index("<trace>"):] if "<trace>" in t else t
        head,*es=t.split("<event>")
        cat=re.search(r'key="Item Category" value="([^"]*)"',head).group(1)
        E=[]
        for e in es:
            g=lambda k:(re.search(r'key="%s" value="([^"]*)"'%re.escape(k),e) or [None,""])[1]
            E.append((D.datetime.fromisoformat(g("time:timestamp").replace("Z","+00:00")),g("concept:name"),g("User")))
        lo=min(x[0] for x in E);u=D.timezone.utc
        if not D.datetime(2018,4,1,tzinfo=u)<=lo<D.datetime(2019,2,1,tzinfo=u): continue
        E=[x for x in E if x[0]<D.datetime(2019,2,1,tzinfo=u)];ntest+=1
        for x in E: ev[x[1]]+=1
        T=lambda k:[x[0] for x in E if x[1]==k]
        gr=T("Record Goods Receipt");vi=T("Vendor creates invoice")
        if "before GR" in cat:
            for c in T("Clear Invoice"): clr+=1; early+= not any(g<=c for g in gr)
        if cat.startswith("3"):
            for c in T("Record Invoice Receipt"): enter+=1; enov+= not any(v.astimezone(A).date()<=c.astimezone(A).date() for v in vi)
        U=lambda k:{x[2] for x in E if x[1]==k and x[2] not in("","NONE")}
        r,i,o=U("Record Goods Receipt"),U("Record Invoice Receipt"),U("Create Purchase Order Item")
        if cat.startswith("3") and r and i: both+=1; same_ir+=bool(r&i)
        same_or+=any(not x.startswith("batch") for x in r&o)
print("lines",ntest,"events",sum(ev.values()),"kinds",len(ev))
print("cleared without receipt (3-way before)",early,clr,"| invoice before vendor's",enov,enter)
print("lines with receipt and invoice users",both,"same person/user",same_ir,"| order=receipt person",same_or)
