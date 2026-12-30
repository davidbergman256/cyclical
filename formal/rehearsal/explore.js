// Looked at after scoring, so these are leads, not tests: node explore.js lines.jsonl
const fs=require("fs"),{check}=require("./checklog.js");
const LO=Date.UTC(2018,0,1),MID=Date.UTC(2018,3,1),HI=Date.UTC(2019,1,1),sets={calibration:[],scored:[]};
for(const l of fs.readFileSync(process.argv[2],"utf8").trim().split("\n")){const c=JSON.parse(l),f=Math.min(...c.ev.map(e=>e[0]));if(!(f>=LO&&f<HI))continue;c.ev=c.ev.filter(e=>e[0]<HI);sets[f<MID?"calibration":"scored"].push(c);}
let seed=5;const rnd=n=>(seed=seed*48271%2147483647)%n;const P=(a,b)=>`${a}/${b} ${(100*a/b).toFixed(2)}%`;
// count rule: whenever an invoice is cleared, live receipts must be at least live invoices
const net=(c,t,a,x)=>c.ev.filter(e=>e[0]<=t&&e[1]===a).length-c.ev.filter(e=>e[0]<=t&&e[1]===x).length;
const REC=["Record Goods Receipt","Cancel Goods Receipt"],INV=["Record Invoice Receipt","Cancel Invoice Receipt"];
const cnt=c=>c.ev.some(e=>e[1]==="Clear Invoice"&&net(c,e[0],...REC)<net(c,e[0],...INV));
const withdrawn=c=>c.ev.some(e=>e[1]==="Clear Invoice"&&c.ev.some(g=>g[1]===REC[0]&&g[0]<=e[0])&&net(c,e[0],...REC)<=0);
for(const[k,s]of Object.entries(sets)){console.log("==",k);
 const three=s.filter(c=>(c.cat==="before"||c.cat==="after")&&c.ev.some(e=>e[1]==="Clear Invoice"));
 console.log("paid 3-way lines",three.length,"with several receipts",P(three.filter(c=>c.ev.filter(e=>e[1]===REC[0]).length>1).length,three.length));
 console.log("lines with a cancelled/deleted record",P(s.filter(c=>c.ev.some(e=>/^(Cancel|Delete|SRM: Deleted|Reactivate)/.test(e[1]))).length,s.length));
 console.log("paid while every receipt so far was cancelled",P(three.filter(withdrawn).length,three.length),"of which our checker flags as early clear receipt",three.filter(c=>withdrawn(c)&&check(c).includes("early clear receipt")).length);
 const multi=three.filter(c=>c.ev.filter(e=>e[1]===REC[0]).length>1);let f=0,n=0,base=0;
 for(const c of multi){if(cnt(c)){base++;continue}n++;const g=c.ev.filter(e=>e[1]===REC[0]);const d={...c};const v=g[rnd(g.length)];d.ev=c.ev.filter(e=>e!==v);f+=cnt(d);}
 console.log("count rule: multi-receipt lines already flagged",P(base,multi.length),"; deleted receipts found among the rest",P(f,n),"; all paid 3-way lines flagged",P(three.filter(cnt).length,three.length));
}
const s=sets.scored;const r=new Map,i=new Map,o=new Map;const add=(m,u)=>u&&u!=="NONE"&&!u.startsWith("batch")&&m.set(u,(m.get(u)||0)+1);
for(const c of s)for(const e of c.ev){if(e[1]===REC[0])add(r,e[2]);if(e[1]===INV[0])add(i,e[2]);if(e[1]==="Create Purchase Order Item")add(o,e[2]);}
const inter=(a,b)=>[...a.keys()].filter(u=>b.has(u));console.log("people: receipts",r.size,"invoices",i.size,"both",inter(r,i).length,inter(r,i).map(u=>[u,r.get(u),i.get(u)]).join(" ; ")," | orders",o.size,"orders and receipts",inter(o,r).length);
const w={},cm={};let tot=0;for(const c of s)if(check(c).includes("independent order+receipt person")){tot++;const O=c.ev.find(e=>e[1]==="Create Purchase Order Item"&&c.ev.some(g=>g[1]===REC[0]&&g[2]===e[2]))[2];w[O]=(w[O]||0)+1;const src=c.ev.some(e=>e[1].startsWith("SRM"))?"SRM":"other";cm[src]=(cm[src]||0)+1;}
console.log("self-received lines",tot,"by",Object.keys(w).length,"people; top",Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,5).join(" "),cm);
// what the unpaid-without-receipt lines look like
const nr=s.filter(c=>c.cat==="before"&&check(c).includes("early clear receipt"));console.log("cleared before any receipt",nr.length,"receipt came later",nr.filter(c=>c.ev.some(e=>e[1]===REC[0])).length,"never",nr.filter(c=>!c.ev.some(e=>e[1]===REC[0])).length,"of never: invoice later cancelled",nr.filter(c=>!c.ev.some(e=>e[1]===REC[0])&&c.ev.some(e=>/^Cancel.*Invoice/.test(e[1]))).length);
// How often is an order changed by someone other than whoever created it?
{ const { LABEL } = require("./labels.js"); let changes = 0, other = 0;
  for (const c of sets.scored) { const by = new Set(c.ev.filter((e) => e[1] === "Create Purchase Order Item").map((e) => e[2])); for (const e of c.ev) if (LABEL[e[1]]?.[0] === "redo" && LABEL[e[1]][1] === "create") { changes++; other += !by.has(e[2]); } }
  console.log("order changes by someone other than the creator", P(other, changes)); }
