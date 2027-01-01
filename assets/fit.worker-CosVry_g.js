var fa=Object.defineProperty;var ua=(H0,m1,X1)=>m1 in H0?fa(H0,m1,{enumerable:!0,configurable:!0,writable:!0,value:X1}):H0[m1]=X1;var c1=(H0,m1,X1)=>ua(H0,typeof m1!="symbol"?m1+"":m1,X1);(function(){"use strict";var jo;const H0=e=>e.split(" ").filter(Boolean).map(n=>{const o=/^take\((\d+)\)$/.exec(n);return o?{take:Number(o[1])}:n}),m1=(e,n,o,t,s={})=>{const a=H0(o),L=a.reduce((r,i)=>r+(typeof i=="object"?i.take:0),0);return{family:e,variant:n,recipe:a,takes:L,said:t,...a.includes("finish")?{finishes:!0}:{},...s}},X1="take(1) make keep",ne="take(2) make keep",oe="take(3) make keep",Ne="bar make keep",P1={castOn:m1("castOn","longTail","strand make keep","cast on",{perStitch:!0,effort:"castOn"}),k1:m1("work","knit",X1,"knit",{otherSide:"p1",perStitch:!0,effort:"knit"}),p1:m1("work","purl",X1,"purl",{otherSide:"k1",purlwise:!0,perStitch:!0,effort:"purl"}),k1tbl:m1("work","knitTbl",X1,"knit",{after:"tbl",otherSide:"p1tbl",perStitch:!0,effort:"tbl"}),p1tbl:m1("work","purlTbl",X1,"purl",{after:"tbl",otherSide:"k1tbl",purlwise:!0,perStitch:!0,effort:"tbl"}),m1:m1("increase","m1",Ne,"m1",{otherSide:"m1p",effort:"makeOne"}),m1p:m1("increase","m1p",Ne,"m1p",{otherSide:"m1",purlwise:!0,effort:"makeOne"}),m1r:m1("increase","m1r",Ne,"m1r",{otherSide:"m1p",effort:"makeOne"}),kfb:m1("split","kfb",X1,"KFB",{makesTwo:!0,otherSide:"pbf",effort:"kfb"}),kbf:m1("split","kbf",X1,"KBF",{makesTwo:!0,otherSide:"pfb",effort:"kfb"}),pfb:m1("split","pfb",X1,"PFB",{makesTwo:!0,otherSide:"kbf",purlwise:!0,effort:"kfb"}),pbf:m1("split","pbf",X1,"PBF",{makesTwo:!0,otherSide:"kfb",purlwise:!0,effort:"kfb"}),k2tog:m1("decrease","k2tog",ne,"k2tog",{otherSide:"p2tog",effort:"decrease"}),p2tog:m1("decrease","p2tog",ne,"p2tog",{otherSide:"k2tog",purlwise:!0,effort:"decrease"}),ssk:m1("decrease","ssk",ne,"ssk",{otherSide:"ssp",effort:"decrease"}),ssp:m1("decrease","ssp",ne,"ssp",{otherSide:"ssk",purlwise:!0,effort:"decrease"}),s2kp:m1("decrease","s2kp",oe,"s2kp",{otherSide:"s2pp",effort:"doubleDecrease"}),s2pp:m1("decrease","s2pp",oe,"s2pp",{otherSide:"s2kp",purlwise:!0,effort:"doubleDecrease"}),sk2p:m1("decrease","sk2p",oe,"sk2p",{otherSide:"p2sps",effort:"doubleDecrease"}),p2sps:m1("decrease","p2sps",oe,"p2sps",{otherSide:"sk2p",purlwise:!0,effort:"doubleDecrease"}),sl1po:m1("slip","passCastOnOver","take(1) slip passOver keep","slip 1 and pass the cast-on over",{effort:"decrease"}),pickUp:m1("pickUp","knit","edge make keep","pick up and knit",{otherSide:"pickUpPurl",perStitch:!0,effort:"pickUp"}),pickUpPurl:m1("pickUp","purl","edge make keep","pick up and purl",{otherSide:"pickUp",purlwise:!0,perStitch:!0,effort:"pickUp"}),bindOff:m1("bindOff","knitwise","take(1) make finish","bind off",{otherSide:"bindOffPurl",perStitch:!0,effort:"bindOff"}),bindOffPurl:m1("bindOff","purlwise","take(1) make finish","bind off purlwise",{otherSide:"bindOff",purlwise:!0,perStitch:!0,effort:"bindOff"}),join:m1("step","join","","join in the round",{effort:"join"}),needles:m1("step","needles","","change needles",{effort:"needles"}),hold:m1("step","hold","take(1) slip","put stitches on hold",{effort:"hold"}),resume:m1("step","resume","","take up the held stitches",{effort:"resume"}),turn:m1("step","german","","turn and make a double stitch",{effort:"turn"}),graft:m1("step","kitchener","take(2) finish","graft",{effort:"graft"}),marker:m1("step","marker","","place a marker")},r3=e=>!!e&&P1[e].family==="step",Ko=e=>!!e&&!!P1[e].makesTwo,L3=e=>P1[e].otherSide??e,qo=e=>P1[e.type].family==="step",b0=e=>e.id!==0&&!qo(e),T1=e=>e.links.slice(0,P1[e.type].takes),te=(e,n)=>!!e&&E2(e)&&Ko(n==null?void 0:n.type),E2=e=>P1[e.type].family==="increase",k2=e=>e.wrongSide?L3(e.type):e.type,Yo=1,V1=e=>{const n=[];for(let o=0;o<e.length;){let t=o+1;for(;t<e.length&&e[t]===e[o];)t++;n.push(e[o],t-o),o=t}return n},s2=e=>{const n=[];for(let o=0;o<e.length;){let t=o+1;for(;t<e.length&&e[t]===e[t-1]+1;)t++;n.push(e[o],t-o),o=t}return n},a2=()=>{const e=new Map,n=[];return{of:t=>{let s=e.get(t);return s===void 0&&(s=n.length,e.set(t,s),n.push(t)),s},values:n}},zo=["from","holder","count","wrap","marker","removed","begins"],Xo=(e,n,o,t)=>{const s=a2(),a=a2(),L=a2(),r=a2(),i=a2(),c={},l=[],h=[],d=a2(),S=[];e.stitches.forEach((A,f)=>{if(A.id!==f)throw new Error(`stitch ${A.id} is not at ${f}`);const O={};for(const p of zo)A[p]!==void 0&&(O[p]=A[p]);Object.keys(O).length&&(c[f]=O),A.spacer&&l.push(f),A.catch&&h.push(f),A.bead&&S.push(f)});const u=e.stitches;return{schema:Yo,design:n,size:o,edition:t,stitches:{count:u.length,type:V1(u.map(A=>s.of(k2(A)))),slot:V1(u.map(A=>a.of(A.slot))),piece:V1(u.map(A=>L.of(A.piece))),side:V1(u.map(A=>A.wrongSide?1:0)),fabric:V1(u.map(A=>r.of(`${A.width??""}|${A.rise??""}`))),needles:V1(u.map(A=>A.needles??null)),link:V1(u.map(A=>i.of(A.links.map(f=>A.id-f).join(",")))),types:s.values,slots:a.values,pieces:L.values,fabrics:r.values,links:i.values,spacers:s2(l),...h.length?{catches:h.map((A,f)=>A-(h[f-1]??0))}:{},...S.length?{beads:{kind:S.map(A=>d.of(u[A].bead)),kinds:d.values,at:S.map((A,f)=>A-(S[f-1]??0))}}:{},extras:c},rounds:e.rounds.map(s2),roundLabels:V1(e.roundLabels),roundPieces:V1(e.roundPieces),roundKinds:V1(e.roundKinds),holds:e.holds.map(A=>({holder:A.holder,stitches:s2(A.stitches),parts:A.parts.map(f=>({at:f.at,stitches:s2(f.stitches)})),...A.edge?{edge:s2(A.edge)}:{},heldAt:A.heldAt,...A.resumedAt!==void 0?{resumedAt:A.resumedAt}:{}})),needleChanges:e.needleChanges,checks:e.checks,roundHeight:e.roundHeight,knitting:{rounds:e.knitting.rounds.map(s2),roundKinds:V1(e.knitting.roundKinds),roundPieces:V1(e.knitting.roundPieces),roundHeight:e.knitting.roundHeight},...e.bottomUp?{bottomUp:!0}:{},...e.twins?{twins:Vo(e.twins)}:{}}},Vo=({from:e,fabric:n,over:o})=>({...e===void 0?{}:{from:e},fabric:V1([...n].map((t,s)=>t-(s>0?n[s-1]:0))),over:[...o].sort(([t],[s])=>t-s).flat()}),Zo=e=>{const{stitches:n,rounds:o,roundPieces:t,roundKinds:s,holds:a,needleChanges:L,checks:r,knitting:i,bottomUp:c,twins:l}=e,{fabrics:h,fabric:d,...S}=n;return JSON.stringify({stitches:S,rounds:o,roundPieces:t,roundKinds:s,holds:a,needleChanges:L,checks:r,knitting:{rounds:i.rounds,roundKinds:i.roundKinds,roundPieces:i.roundPieces},...c?{bottomUp:c,twins:l}:{}})},i3=async(e,n,o)=>{const t=Xo(e,n,o,""),s=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(Zo(t)));return{...t,edition:[...new Uint8Array(s)].map(a=>a.toString(16).padStart(2,"0")).join("").slice(0,12)}},Ue="the beginning of the round",c3=e=>Object.assign(e,{spacer:!0}),l3=e=>!!(e!=null&&e.spacer),_e=(e,n)=>{let o=n;for(;o>0&&!b0(e[o]);)o--;return o},h3=(e,n)=>{let o=n;for(;o<e.length-1&&!b0(e[o]);)o++;return o},S3=new WeakMap,A3=(e,n,o)=>{const t=o.rounds[o.rounds.length-1],s=o.off===void 0&&t?e.rounds[n.get(t.start)??-1]:void 0;return s?{...o,ends:s[s.length-1]}:o},Qo=e=>{var L;const{stitches:n,knitting:o}=e,t=S3.get(n);if(t)return t;const s=new Map;o.rounds.forEach((r,i)=>r.forEach(c=>s.set(c,i)));const a=[];for(const r of n){if(r.type!=="marker"||r.removed||r.begins||!r.marker)continue;const i=(L=n.find(u=>u.id>r.id&&u.type==="marker"&&u.removed&&u.marker===r.marker))==null?void 0:L.id;let c=_e(n,r.id),l=h3(n,r.id+1),h=s.get(c);if(h!==void 0&&s.get(l)!==void 0&&s.get(l)!==h){a.push(A3(o,s,{marker:r.marker,placed:r.id,off:i,rounds:et(e,s.get(l),i)}));continue}if(h===void 0||s.get(l)!==h)continue;const d=o.roundPieces[h],S=[{before:c,after:l,start:o.rounds[h][0]}];for(;++h<o.rounds.length;){const u=o.rounds[h];if(i!==void 0&&i<u[u.length-1]){i>u[0]&&S.push({before:_e(n,i),after:h3(n,i+1),start:u[0],takenOff:!0});break}const A=o.roundPieces[h]===d?nt(n,u,c):void 0;if(!A)break;({before:c,after:l}=A),S.push({...A,start:u[0]})}a.push(A3(o,s,{marker:r.marker,placed:r.id,off:i,rounds:S}))}return S3.set(n,a),a},et=({stitches:e,knitting:n},o,t)=>{var a;const s=[];for(let L=o;L<n.rounds.length;L++){const r=n.rounds[L];if(t!==void 0&&t<r[0])break;const i=_e(e,r[0]-1);if(L>o&&(((a=e[r[0]])==null?void 0:a.type)==="castOn"||e.slice(i+1,r[0]).some(l=>l.type==="resume")))break;const c=n.roundKinds[L]==="right"||n.roundKinds[L]==="wrong";s.push({before:i,after:r[0],start:r[0],atStart:!0,...c?{turned:c}:{}})}return s},nt=(e,n,o)=>{const t=n.map((i,c)=>{const l=e[i],h=T1(l);if(h.length>0)return h[0]<=o;if(c>0&&te(l,e[n[c-1]]))return e[n[c-1]].links[0]<=o});let s=-1;for(let i=0;i<n.length;i++)t[i]&&(s=i);let a=s+1;for(;a<n.length&&t[a]===void 0;)a++;if(s<0||a>=n.length||t[a]!==!1)return;const L=n.slice(s+1,a),r=L.find(i=>E2(e[i]));return{before:L.length>0?L[L.length-1]:n[s],after:n[a],...r===void 0?{}:{makeOne:r}}},Je=(e,n,o,{longest:t=7,every:s=!1}={})=>{const a=[];return n.forEach((L,r)=>{const i=o[r]==="round";if(!i&&!s)return;const c=L.filter(f=>b0(e[f])),l=c.map(f=>e[f].slot);if(new Set(l).size<2)return;const h=l.length,d=i?l.findIndex((f,O)=>f!==l[(O+h-1)%h]):0,S=new Set;for(let f=0;f<h;){let O=1;for(;f+O<h&&l[(d+f+O)%h]===l[(d+f)%h];)O++;const p=new Set(l.slice(f+O)),B=i||l.slice(0,f).some(b=>b!==l[(d+f)%h]&&p.has(b));if(O>t&&B){const b=Math.ceil(O/t)-1;for(let E=1;E<=b;E++){const w=Math.min(O-2,Math.max(1,Math.round(O*E/(b+1))-1+r%2));S.add((d+f+w)%h)}}f+=O}const u=[...new Set(l)].sort(),A=f=>(i||f>0&&f<h-1)&&l[f]===l[(f+1)%h]&&l[f]===l[(f+h-1)%h];for(const f of s&&u.length>2?u:[]){const O=b=>l[b]===f||S.has(b),p=l.indexOf(f),B=i?h:l.lastIndexOf(f)-p;for(let b=1;b<B;){if(O((p+b)%h)){b++;continue}let E=1;for(;b+E<B&&!O((p+b+E)%h);)E++;const w=E>t?Math.ceil(E/t)-1:0;for(let g=1;g<=w;g++){const D=Math.min(E-1,Math.round(E*g/(w+1))-1+r%2),k=[0,-1,1].map(m=>D+m).filter(m=>m>=0&&m<E).map(m=>(p+b+m)%h);S.add(k.find(A)??k[0])}b+=E}}for(const f of S)a.push(c[f])}),a},ot=e=>{var _o;const n=e.stitches,o=n.length,t=C=>C>0&&C<o&&b0(n[C]),s=C=>{throw new Error(`turning the knitting over: ${C}`)},a=new Int32Array(o).fill(-1),L=new Int32Array(o).fill(-1);e.rounds.forEach((C,x)=>C.forEach((W,U)=>{a[W]=x,L[W]=U}));const r=new Int32Array(o).fill(-1);for(const C of n)if(t(C.id))for(const x of T1(C))r[x]>=0&&s(`stitch ${x} is worked into twice`),r[x]=C.id;const i=new Int32Array(o).fill(-1);let c=0;for(let C=0;C<o;C++)t(C)&&(i[C]=c++);const l=[];e.roundPieces.forEach((C,x)=>{const W=l[l.length-1];(W==null?void 0:W.piece)===C?W.rounds.push(x):l.push({piece:C,rounds:[x]})}),new Set(l.map(C=>C.piece)).size!==l.length&&s("a piece is knitted in more than one run of rounds");const[h,d,...S]=l;(!h||!d||S.length===0)&&s("a sweater knitted from the top down is a yoke, a body and sleeves");const u=new Map(l.map(C=>[C.piece,C])),A=d.rounds[0],f=h.rounds[h.rounds.length-1],O=new Map,p=new Map;for(const C of e.holds){C.resumedAt===void 0&&s(`${C.holder} is never taken up again`);let x=C.resumedAt+1;for(;x<o&&!t(x);)x++;const W=u.get((_o=n[x])==null?void 0:_o.piece);(!W||W===h||W===d||a[x]!==W.rounds[0])&&s(`${C.holder} begins no sleeve`),O.set(W.piece,{run:W,held:C,graftTo:new Map});for(const U of C.edge??[])p.set(U,C.holder)}O.size!==S.length&&s("a sleeve is not begun from held stitches");const B=new Set;for(const C of e.rounds[A])n[C].type==="castOn"&&!p.has(C)&&r[C]<0&&B.add(C);const b=new Set,E=new Map;for(const C of O.values()){const x=e.rounds[C.run.rounds[0]],W=new Set(C.held.stitches),U=x.filter(t1=>T1(n[t1]).some(e1=>W.has(e1))),K=L[U[0]],z=L[U[U.length-1]],Y=new Map;for(const t1 of x){if(P1[n[t1].type].family!=="pickUp")continue;const e1=n[t1].from;(e1===void 0||!p.has(e1))&&s(`stitch ${t1} is picked up out of nothing`),Y.set(e1,[...Y.get(e1)??[],t1])}for(const[t1,e1]of Y){const f1=L[e1[0]]<K;!f1&&L[e1[0]]<=z&&s(`stitch ${e1[0]} is picked up among the held stitches`);const u1=f1?e1[0]:e1[e1.length-1];b.add(u1),C.graftTo.set(t1,u1);for(const x1 of e1)x1!==u1&&E.set(x1,f1?-1:1)}for(const t1 of C.held.edge??[])C.graftTo.has(t1)||s(`edge stitch ${t1} has nothing picked up out of it`)}const w=C=>p.has(C)||b.has(C),g=h.rounds.filter(C=>e.roundKinds[C]!=="round"),D=new Set(g);g.some((C,x)=>x>0&&C!==g[x-1]+1)&&s("the short rows are not one run of rows");const k=g.length>0?g[0]-1:-1,m=g.length>0?g[g.length-1]+1:-1;g.length>0&&(k<1||e.roundKinds[m]!=="round"||e.roundPieces[m]!==h.piece)&&s("the short rows are not between two rounds of the yoke");const y=C=>D.has(C)||C===m,M=new Uint8Array(o),T=new Int32Array(o).fill(-1),v=new Map,F=new Map,N=new Map,J=(C,x,W)=>{const K=x[{k2tog:1,p2tog:1,ssk:0,ssp:0,s2kp:1,s2pp:1,sk2p:0,p2sps:0}[n[C].type]??0];return K!==void 0&&!M[K]?K:W[0]},$=(C,x)=>{if(x.length>0){const K=x.find(z=>F.has(z));return K===void 0?s(`stitch ${C} is knitted into nothing that is made`):F.get(K)}const W=E.get(C);if(W!==void 0)return{to:W};const U=n[C];if(E2(U)){const K=n[C-1];return te(U,K)?{to:-1,by:k2(K)==="kbf"?"ssk":"k2tog"}:U.type==="m1r"?{to:-1}:{to:1}}return s(`stitch ${C}, a ${U.type}, is worked into nothing`)},R=new Map,V=C=>{let x=R.get(C);return x===void 0&&(x=C>0&&!D.has(C)&&e.rounds[C].every(W=>{const U=P1[n[W].type].family,K=k2(n[W]);return U!=="bindOff"&&K!=="p1"&&K!=="p1tbl"}),R.set(C,x)),x},i1=(C,x,W)=>{const U=e.rounds[a[C]];for(const K of[x.to,-x.to])for(let z=L[C]+K,Y=1;z>=0&&z<U.length;z+=K,Y++)if(!W(U[z]))return{n:U[z],distance:Y,lean:K===x.to?x:{to:K}}},Q=(C,x,W,U)=>{const K=N.get(C)??[];K.push({x,side:W.to,distance:U,...W.by?{by:W.by}:{}}),N.set(C,K)},X=[];e.rounds.forEach((C,x)=>{if(x===0)return;const W=new Set;for(const U of C){if(w(U))continue;if(B.has(U)){M[U]=1;continue}const K=T1(n[U]),z=K.filter(Y=>!M[Y]);if(z.length>0){const Y=J(U,K,z);T[U]=Y;for(const t1 of z)t1!==Y&&(w(t1)&&s(`held stitch ${t1} would be made`),v.set(t1,t1<Y?"m1r":"m1"));continue}F.set(U,$(U,K)),W.add(U)}for(const U of W){const K=F.get(U);if(y(x)){const t1=T1(n[U])[0];t1!==void 0&&a[t1]===k?X.push({x:U,parent:t1,lean:K}):M[U]=1;continue}const z=i1(U,K,t1=>W.has(t1)||!!M[t1]),Y=z&&T[z.n];z&&Y!==void 0&&Y>=0&&V(a[Y])?(F.set(U,z.lean),Q(Y,U,z.lean,z.distance)):M[U]=1}});for(const{x:C,parent:x,lean:W}of X){const U=i1(x,W,z=>!!M[z]),K=U?r[U.n]:-1;(!U||K<0||T[K]!==U.n||!V(k))&&s(`the short rows' column over ${x} cannot be taken in`),Q(U.n,C,U.lean,U.distance)}const j=new Map,G=new Map;for(const C of new Set([...N.keys()].map(x=>a[x]))){const x=[...e.rounds[C]].reverse().filter(e1=>!M[e1]),W=[],U=[],K=new Int8Array(x.length),z=[];x.forEach((e1,f1)=>{var g2,Jo;const u1=r[e1]>=0&&T[r[e1]]===e1?r[e1]:void 0,x1=N.get(e1)??[];x1.length>0&&u1===void 0&&s(`stitch ${e1} takes in stitches but is knitted into nothing of its own`);const Y1=new Set(x1.map(z1=>z1.side)).size>1;Y1&&x1.length!==2&&s(`more stitches lean to ${u1} from both sides than one decrease takes in`),x1.length>0&&!Y1&&(K[f1]=x1[0].side<0?1:-1),z[f1]=Y1?"s2kp":(g2=x1.find(z1=>z1.by))==null?void 0:g2.by;const Q2=[...x1].sort((z1,ee)=>z1.distance-ee.distance).map(z1=>z1.x),y2=Y1?[...x1].sort((z1,ee)=>z1.side-ee.side).flatMap((z1,ee)=>ee===0?[z1.x,u1]:[z1.x]):((Jo=x1[0])==null?void 0:Jo.side)<0?[...Q2.reverse(),u1]:u1===void 0?[]:[u1,...Q2];for(const z1 of y2)W.push(z1),U.push(f1)});const Y=new Int32Array(x.length);for(const e1 of U)Y[e1]++;const t1=e1=>z[e1]==="s2kp"?3:2;for(let e1=0;e1<x.length;e1++)for(let f1=e1;Y[f1]>t1(f1);){const u1=f1+K[f1];(K[f1]===0||u1<0||u1>=x.length)&&s(`round ${C+1}'s decreases run off the end of the round`);const x1=K[f1]>0?U.lastIndexOf(f1):U.indexOf(f1);U[x1]=u1,Y[f1]--,Y[u1]++,K[u1]||(K[u1]=K[f1]),f1=u1}x.forEach((e1,f1)=>{const u1=W.filter((x1,Y1)=>U[Y1]===f1);j.set(e1,u1),u1.length===3&&z[f1]==="s2kp"?G.set(e1,"s2kp"):u1.length===2?G.set(e1,z[f1]==="s2kp"?s(`stitch ${e1} would take in only two of three`):z[f1]??(K[f1]>0?"k2tog":"ssk")):u1.length>2&&s(`stitch ${e1} would take in ${u1.length}`)})}const P=C=>j.get(C)??(r[C]>=0&&T[r[C]]===C?[r[C]]:[]),H=new Map,I=new Map,n1=new Map,q=(C,x,W)=>C.set(x,[...C.get(x)??[],W]),s1=C=>[...e.rounds[C]].reverse().find(x=>!M[x])??s(`round ${C+1} is all left out`),l1=C=>e.rounds[C].find(x=>!M[x])??s(`round ${C+1} is all left out`),d1=(C,x,W)=>{t(x)&&!M[x]&&a[x]===a[W]?q(H,x,C):t(W)&&!M[W]?q(I,W,C):s(`nowhere to put a marker for ${C.marker}`)},L1=C=>{let x=C;for(;x!==void 0&&a[x]>=0&&e.roundKinds[a[x]]!=="round";)x=T1(n[x])[0];return x},L0=(C,x)=>{let W=C;const U=a[C.before];for(let K=U+1;K<e.rounds.length&&e.roundPieces[K]===e.roundPieces[U];K++){const z=e.rounds[K];if(x<z[z.length-1])break;if(e.roundKinds[K]!=="round")continue;const Y=z.map((f1,u1)=>{const x1=T1(n[f1])[0]??(u1>0&&te(n[f1],n[z[u1-1]])?T1(n[z[u1-1]])[0]:void 0),Y1=L1(x1);return Y1===void 0?void 0:Y1<=W.before});let t1=-1;for(let f1=0;f1<z.length;f1++)Y[f1]&&(t1=f1);let e1=t1+1;for(;e1<z.length&&Y[e1]===void 0;)e1++;if(t1<0||e1>=z.length||Y[e1]!==!1)break;W={before:z[e1-1],after:z[e1],start:z[0]}}return W};for(const C of Qo(e)){const x=C.rounds.some(Y=>Y.atStart);let W=[...C.rounds].reverse().find(Y=>!Y.takenOff);if(!W)continue;!x&&C.off!==void 0&&(W=L0(W,C.off));const U={type:"marker",marker:C.marker};if(C.off===void 0){x||s(`${C.marker} is never taken off, part way round`);const Y=n[W.start].piece;n1.set(Y,[...n1.get(Y)??[],U])}else x?q(H,s1(a[W.start]),U):d1(U,W.before,W.after);const K=C.rounds[0],z={type:"marker",marker:C.marker,removed:!0};if(x){const Y=a[K.start],t1=u.get(e.roundPieces[Y]);if(C.off===void 0&&t1.rounds[1]===Y)continue;q(I,l1(Y),z)}else d1(z,K.before,K.after)}const $1=n.find(C=>C.type==="marker"&&C.begins);let g1=-1,k0;if($1){g1=A+1;const C=e.roundLabels[g1]??"";let x=$1.id-1;for(;x>0&&a[x]<0;)x--;(a[x]!==A||!e.rounds[g1]||e.rounds[g1].length>=e.rounds[A].length)&&s(`${C}: a new beginning of the round is knitted on to only straight after the divide`),k0=$1.marker;const W=r[e.rounds[g1][0]];W<0&&s("the stitches knitted on to the new beginning are knitted into nothing"),q(I,W,{type:"marker",marker:k0,begins:!0}),q(H,s1(g1),{type:"marker",marker:Ue,removed:!0})}const Z=[],r1=new Int32Array(o).fill(-1),_=[],o1=[],A1=[],O1=[],C1=[],t2=[],u0=[];let P0,x0="",m0;const C2=C=>{const x={id:Z.length,...C};return Z.push(x),x},D1=C=>{const x=Z[Z.length-1];return C2({links:[],slot:(x==null?void 0:x.slot)??"A",piece:x0,...(x==null?void 0:x.width)!==void 0?{width:x.width}:{},...(x==null?void 0:x.rise)!==void 0?{rise:x.rise}:{},...m0!==void 0?{needles:m0}:{},...C})},q1=(C,x,W,U={})=>{const K=n[C],z=W.map(t1=>r1[t1]>=0?r1[t1]:s(`stitch ${C} is knitted into ${t1} before it is knitted`));for(const t1 of H.get(C)??[])D1(t1);const Y=C2({links:P0===void 0?z:[...z,P0],type:x,slot:K.slot,piece:K.piece,...K.width!==void 0?{width:K.width}:{},...K.rise!==void 0?{rise:K.rise}:{},...K.needles!==void 0?{needles:K.needles}:{},...K.bead?{bead:K.bead}:{},...U});l3(K)&&c3(Y),r1[C]=Y.id,_[Y.id]=C,P0=Y.id;for(const t1 of I.get(C)??[])D1(t1);return Y.id},o0=(C,x,W)=>{o1.push(C),A1.push(x),O1.push(x0),C1.push(W)},O0=C=>{const x=n[C].needles;x!==void 0&&m0!==void 0&&x!==m0&&o1.length>0&&(m0=x,D1({type:"needles",needles:x}),t2.push(o1.length)),x!==void 0&&(m0=x)},V2=(C,x)=>{var W;if(a[C]===0)return((W=Z[r1[x[0]]])==null?void 0:W.type)==="p1"?"bindOffPurl":"bindOff";if(x.length===0)return P1[n[C].type].family==="bindOff"?"castOn":v.get(C)??s(`stitch ${C} is made out of nothing, and is no make-one`);if(x.length===1){const U=k2(n[C]);return U==="p1"||U==="k1tbl"||U==="p1tbl"?U:"k1"}return x.length===2||x.length===3?G.get(C)??s(`stitch ${C} decreases, but no way`):s(`stitch ${C} would take in ${x.length}`)},T0=C=>[...e.rounds[C]].reverse().filter(x=>!M[x]).map(x=>{const W=P(x);return q1(x,V2(x,W),W)}),p0=C=>{x0=C.piece,P0=void 0;const x=C.rounds[C.rounds.length-1];e.rounds[x].some(U=>P1[n[U].type].family!=="bindOff")&&s(`${C.piece} does not end bound off`),O0(e.rounds[x][0]),Z.length===0&&C2({links:[],type:"castOn",slot:n[s1(x)].slot,piece:x0,...m0!==void 0?{needles:m0}:{}});const W=T0(x);o0(W,d3(e.roundLabels[x]),"round"),Z[W[0]].links=[W[W.length-1]],D1({type:"join"});for(const U of n1.get(C.piece)??[])D1(U)},Te=(C,x,W)=>{for(let U=C.rounds.length-2;U>=0&&C.rounds[U]>=x;U--){const K=C.rounds[U];O0(s1(K));const z=T0(K);o0(z,Ke(e.roundLabels[K],z,Z),"round")}},t3=new Map,Io=new Map;for(const C of S){p0(C),Te(C,C.rounds[0]);const x=o1[o1.length-1],W=[];let U;for(let Y=0;Y<x.length;){const t1=b.has(_[x[Y]]);let e1=Y;for(;e1<x.length&&b.has(_[x[e1]])===t1;)e1++;const f1=x.slice(Y,e1);let u1=0;for(const x1 of f1)u1=D1({type:"hold",holder:t1?`${C.piece}-underarm`:C.piece,links:[x1]}).id;t1?W.push({at:u1,stitches:f1}):U?s(`${C.piece}'s top is not all together`):U={at:u1,stitches:f1},Y=e1}(!U||W.length===0)&&s(`${C.piece} has no underarm, or nothing to join`);const K={holder:`${C.piece}-underarm`,stitches:[...W].reverse().flatMap(Y=>Y.stitches),parts:W,heldAt:W[0].at},z={holder:C.piece,stitches:U.stitches,parts:[U],heldAt:U.at};u0.push(K,z),Io.set(C.piece,K),t3.set(C.piece,z)}p0(d),Te(d,A+1),O0(s1(A));const M0=T0(A);o0(M0,Ke(e.roundLabels[A],M0,Z),"round"),x0=h.piece,O0(s1(f));const Ro=[];let i0=0;const Po=new Map,s3=()=>{const C=i0;for(;i0<M0.length&&p.has(_[M0[i0]]);)i0++;if(i0===C)return;const x=M0.slice(C,i0),W=p.get(_[x[0]]);x.some(Y=>p.get(_[Y])!==W)&&s("two underarms are side by side");const U=`body-${W.replace(/^sleeve-/,"")}-underarm`;let K=0;for(const Y of x)K=D1({type:"hold",holder:U,links:[Y]}).id;const z={holder:U,stitches:x,parts:[{at:K,stitches:x}],heldAt:K};u0.push(z),Po.set(W,z)},He=new Map;for(const C of[...e.rounds[f]].reverse()){if(M[C])continue;const x=P(C);x.length===0&&s(`the joining round's stitch ${C} is knitted into nothing`);const W=n[x[0]].piece;for(const U of H.get(C)??[])D1(U);if(H.delete(C),W===d.piece){for(;M0[i0]!==r1[x[0]];)(i0>=M0.length||!p.has(_[M0[i0]]))&&s("the joining round knits into the body out of order"),s3();i0+=x.length}else{s3();const U=t3.get(W)??s(`the joining round knits into ${W}, which is not held`);U.resumedAt===void 0&&(U.resumedAt=D1({type:"resume",holder:W,count:U.stitches.length}).id,He.set(W,0));const K=He.get(W);x.some((z,Y)=>r1[z]!==U.stitches[K+Y])&&s(`the joining round knits into ${W} out of order`),He.set(W,K+x.length)}Ro.push(q1(C,V2(C,x),x))}s3(),i0!==M0.length&&s("the joining round leaves some of the body unknitted");for(const[C,x]of t3)He.get(C)!==x.stitches.length&&s(`the joining round leaves some of ${C} unknitted`);const To=o1.length;o0(Ro,e.roundLabels[f],"round");for(let C=h.rounds.length-2;C>=0;C--){const x=h.rounds[C];if(D.has(x)){x===g[0]&&Sa();continue}O0(s1(x));const W=T0(x);o0(W,x===0?d3(e.roundLabels[x]):Ke(e.roundLabels[x],W,Z),"round")}function Sa(){const C=e.rounds[k],x=C.length,W=new Map;C.forEach((z,Y)=>W.set(z,Y));const U=Array.from({length:x},()=>[]);for(const z of g)for(const Y of e.rounds[z]){if(M[Y])continue;const t1=T1(n[Y])[0],e1=W.get(t1);e1===void 0&&s(`short-row stitch ${Y} is in no column`),W.set(Y,e1),U[e1].push(Y)}const K=new Int32Array(x);O0(s1(g[0])),g.forEach((z,Y)=>{const t1=[],e1=e.roundKinds[z]==="wrong";for(const f1 of e.rounds[z]){if(M[f1])continue;const u1=W.get(f1),x1=U[x-1-u1],Y1=x1[x1.length-1-K[u1]++];Y1===void 0&&s(`the short rows raise the column at ${u1} more than from the top down`);const Q2=P(Y1),y2=V2(Y1,Q2),g2=y2==="p1"||y2==="k1tbl"||y2==="p1tbl"?y2:"k1";t1.push(q1(Y1,e1?P1[g2].otherSide??g2:g2,Q2,e1?{wrongSide:!0}:{}))}o0(t1,e.roundLabels[z],e.roundKinds[z]),Y<g.length-1&&D1({type:"turn"})}),U.forEach((z,Y)=>{K[x-1-Y]!==z.length&&s(`the short rows raise the column at ${x-1-Y} less than from the top down`)})}for(const C of S){const x=O.get(C.piece),W=Po.get(x.held.holder),U=Io.get(C.piece);W||s(`${C.piece}'s underarm is never held on the body`);const K=W.stitches.map(t1=>[t1,r1[x.graftTo.get(_[t1])]]),z=new Set(U.stitches);(K.length!==z.size||K.some(([,t1])=>!z.has(t1)))&&s(`${C.piece}'s underarm does not graft stitch for stitch`),x0=C.piece;let Y;for(const t1 of K){const e1=D1({type:"graft",holder:U.holder,links:t1,slot:Z[t1[0]].slot}).id;Y??(Y=e1)}W.resumedAt=Y,U.resumedAt=Y}for(const[C,x]of[...H,...I])x.length>0&&r1[C]<0&&s(`a marker by stitch ${C}, which is left out`);for(let C=1;C<o;C++)t(C)&&!M[C]&&r1[C]<0&&s(`stitch ${C} is never knitted`);const Ho=/^(.*), row (\d+)$/,a3=new Map;for(const C of A1){const x=Ho.exec(C);x&&a3.set(x[1],Math.max(a3.get(x[1])??0,Number(x[2])))}A1.forEach((C,x)=>{const W=Ho.exec(C);W&&(A1[x]=`${W[1]}, row ${a3.get(W[1])+1-Number(W[2])}`)});const Z2=A1[To];A1[To]=/, row \d+$/.test(Z2)?`${Z2.startsWith("Yoke,")?"":"Yoke · "}${Z2}, joining round`:`${Z2.includes(" · ")?Z2.split(" · ")[0]:"Yoke"} · joining round`,u0.sort((C,x)=>C.heldAt-x.heldAt);const Aa=Je(n,e.rounds,e.roundKinds,{every:!0}).every(C=>n[C].catch);for(const C of Je(Z,o1,C1,{every:Aa}))Z[C].catch=!0;const We=new Int32Array(Z.length).fill(-1);let Wo=0;for(const C of Z)C.id>0&&b0(C)&&(We[C.id]=Wo++);for(const C of n)C.bead&&r1[C.id]<0&&s(`stitch ${C.id} has a bead, and no twin to have it`);const No=new Int32Array(Wo);for(const C of Z)We[C.id]>=0&&(No[We[C.id]]=i[_[C.id]]);const Uo=new Map;e.rounds.forEach((C,x)=>{const W=e.roundKinds[x]==="round";C.forEach((U,K)=>{if(M[U]||r1[U]<0)return;const z=e1=>{const f1=W?(K+e1+C.length)%C.length:K+e1,u1=C[f1];return u1!==void 0&&M[u1]&&!B.has(u1)?u1:void 0},Y=z(-1),t1=z(1);Y===void 0!=(t1===void 0)&&Uo.set(We[r1[U]],i[Y??t1])})});const da={fabric:No,over:Uo};return{stitches:Z,rounds:o1,roundLabels:A1,roundPieces:O1,roundKinds:C1,holds:u0,needleChanges:t2,checks:{},roundHeight:e.roundHeight,knitting:{fromSeam:!0,stitches:Z,rounds:o1,roundKinds:C1,roundPieces:O1,roundHeight:e.roundHeight},bottomUp:!0,twins:da}},d3=e=>e.endsWith("bind off")?`${e.slice(0,-8)}cast on`:e.endsWith("cast on")?`${e.slice(0,-7)}bind off`:e,Ke=(e,n,o)=>{const t=/^(.*) · (plain round|shaping round|dividing round|pick-up round)$/.exec(e);if(!t)return e;const s=n.some(a=>{const L=P1[o[a].type].family;return L==="increase"||L==="decrease"||L==="split"});return`${t[1]} · ${s?"shaping":"plain"} round`},qe={stitches:2.8,rounds:3.2},Ye=12,F1=[{name:"Peerie I",rounds:5,repeat:6},{name:"Border",rounds:9,repeat:12},{name:"Peerie II",rounds:3,repeat:4},{name:"OXO",rounds:17,repeat:24},{name:"Border II",rounds:7,repeat:12}],f3=5,tt=20,st=20,u3=1,v0=(e,n,o,t,s,a,L,r,i,c)=>({id:e,label:n,toFitChestCm:o,finished:{chestCm:t,neckCm:s,yokeDepthCm:a,bodyLengthCm:L,upperArmCm:r,sleeveLengthCm:i,cuffCm:c}}),at=[v0("xs","XS",76,86,44,19,35,29,43,19),v0("s","S",86,96,45,20,36,31,44,19.5),v0("m","M",96,106,46,21,37,33,45,20),v0("l","L",106,116,47,22,38,35.5,46,21),v0("xl","XL",116,126,48,23,39,38,47,22),v0("2xl","2XL",126,136,49,24,40,41,47,23),v0("3xl","3XL",136,146,50,25,41,44,48,24),v0("4xl","4XL",146,156,51,26,42,47,48,25)],Q1=(e,n)=>Math.max(n,Math.round(e/n)*n),m3=Ye,O3=e=>({first:Math.round(e*.16),extend:Math.round(e*.05),pairs:3}),ze=(e,n,o="")=>{const t=Q1(e.neckCm*n.stitches,4),s=Q1(e.chestCm*n.stitches,4),a=Math.min(20,Math.max(8,Q1(s*.04,2))),L=(s-2*a)/2;if(L%2!==0)throw new Error(`${o}: the back will not split at its middle`);let r;for(const l of[0,2,-2,4,-4,6,-6]){const h=Q1(e.upperArmCm*n.stitches,2)+l;if((s+2*h-4*a)%12===0){r=h;break}}if(r===void 0)throw new Error(`${o}: no sleeve top makes the yoke a whole number of repeats`);const i=r-a,c=Q1(e.cuffCm*n.stitches,4);return{neck:t,body:s,underarm:a,half:L,top:r,sleeve:i,yoke:2*L+2*i,cuff:c}},p3=(e,n,o,t,s="",a=0)=>{const L=Math.round(e.bodyLengthCm*n.rounds)-a,r=L-1-f3-tt-u3;if(r<1)throw new Error(`${s}: the body is too short for its hem`);const i=(o-t)/2;if(!Number.isInteger(i)||i<0)throw new Error(`${s}: the cuff is not even`);const c=Math.round(e.sleeveLengthCm*n.rounds),l=c-1-f3-st-u3,h=8,d=8,S=l-h-d,u=i>0?Math.floor(S/i):S;if(u<2)throw new Error(`${s}: the sleeve decreases too fast`);const A=i>0?S-u*i:0,f=[...A>0?[{every:u+1,times:A}]:[],{every:u,times:i-A}];return{bodyRounds:r,firstDecrease:h,decreases:f,sleeveTail:d,sleeveRounds:c,bodyTotal:L}},rt=(e,n=qe)=>{const o=e.finished,{neck:t,underarm:s,half:a,top:L,sleeve:r,yoke:i,cuff:c}=ze(o,n,e.id),l=Math.round(o.yokeDepthCm*n.rounds),h=Ye+1+F1.reduce((m,y)=>m+y.rounds+1,0);let d=l-h;if(d<1)throw new Error(`${e.id}: the yoke is too shallow for the bands`);const S=[1,0,0,0,0];d-=1;for(let m=0;m<2;m++)for(let y=1;y<5&&d>0;y++)S[y]+=1,d-=1;const u=d,A=[];let f=Ye+1;F1.forEach((m,y)=>{f+=S[y]+1,A.push(f),f+=m.rounds});const O=l*.6,p=F1.map((m,y)=>y===F1.length-1?i:t+(i-t)*Math.min(1,A[y]/O)),B=[...p];for(let m=F1.length-2;m>=0;m--){const{repeat:y}=F1[m],M=Math.floor((B[m+1]-1)/y)*y;B[m]=Math.min(Q1(p[m],y),M)}for(let m=0;m<2;m++)for(let y=1;y<F1.length-1;y++){const M=B[y-1],T=B[y+1];if(B[y]/M>=1.05&&T/B[y]>=1.05)continue;const{repeat:v}=F1[y],F=Q1(Math.sqrt(M*T),v);F>M&&F<T&&(B[y]=F)}const b=Q1(Math.sqrt(t*B[0]),4);if(B.forEach((m,y)=>{const M=y===0?b:B[y-1];if(m>2*M)throw new Error(`${e.id}: increase ${y+1} more than doubles`);if(m<=M)throw new Error(`${e.id}: increase ${y+1} does not increase`);if(m%F1[y].repeat!==0)throw new Error(`${e.id}: increase ${y+1}`)}),B[B.length-1]!==i)throw new Error(`${e.id}: the yoke does not divide`);const{bodyRounds:E,firstDecrease:w,decreases:g,sleeveTail:D}=p3(o,n,L,c,e.id),k=O3(t);return{id:e.id,label:e.label,toFitChestCm:e.toFitChestCm,finished:e.finished,grade:{neck:t,shortRows:k,first:b,incs:B,plain:S,pad:u,underarm:s,back:a,front:a,sleeve:r,bodyRounds:E,firstDecrease:w,decreases:g,sleeveTail:D}}},b3=(e,n)=>Math.ceil(e/n)*n,W0=e=>Math.round(e*2)/2,D3=(e,n,o)=>{const t=ze(e,n,"fitted"),s=Math.round(e.yokeDepthCm*n.rounds)+1,a=o.done===0,L=o.worked+(a?2:0),r=s-L,i=Math.round(1.5*n.rounds),c=F1.map((V,i1)=>i1).slice(o.done),l=[];let h=0;for(const V of c){if(h+1+F1[V].rounds>r+i)break;h+=1+F1[V].rounds,l.push(V)}const d=c.slice(l.length);let S=r-h;const u=Math.max(0,-S),A=l.map(()=>0);for(let V=0;V<2;V++)for(let i1=0;i1<l.length&&S>0;i1++)A[i1]+=1,S-=1;const f=Math.max(0,S),O=l[l.length-1],p=O===void 0?o.count:Math.max(b3(o.count,F1[O].repeat),Q1(t.yoke,F1[O].repeat)),B=s*.6;let b=L,E=o.count,w;const g=l.map((V,i1)=>{b+=A[i1]+1;const{repeat:Q,rounds:X}=F1[V],j=o.neck+(p-o.neck)*Math.min(1,b/B),G=V===O?p:Math.min(Math.max(Q1(j,Q),b3(E,Q)),Math.floor(p/Q)*Q);if(G<E)throw new Error(`fitted: ${F1[V].name} has no count between ${E} and ${p}`);if(a&&i1===0){if(w=Q1(Math.sqrt(E*G),4),w<=E||w>=G)throw new Error(`fitted: no first increase between ${E} and ${G}`);E=w}if(G>2*E)throw new Error(`fitted: the increase before ${F1[V].name} more than doubles`);return b+=X,E=G,G}),D=p-t.yoke,k=Math.abs(D)>.02*t.yoke?Q1(t.body*p/t.yoke,4):t.body,m=(k-2*t.underarm)/2,y=(p-2*m)/2;if(m%2!==0||!Number.isInteger(y)||y<2)throw new Error(`fitted: ${p} stitches can't be divided evenly for the body and sleeves`);const M=y+t.underarm,T=t.cuff,{bodyRounds:v,firstDecrease:F,decreases:N,sleeveTail:J,sleeveRounds:$,bodyTotal:R}=p3(e,n,M,T,"fitted",u);return{...w===void 0?{}:{first:w},bands:l.map((V,i1)=>({band:V,plain:A[i1],to:g[i1]})),dropped:d,pad:f,yoke:p,over:D,deeper:u,below:{back:m,front:m,sleeve:y,underarm:t.underarm,bodyRounds:v,firstDecrease:F,decreases:N,sleeveTail:J},finished:{chestCm:W0(k/n.stitches),neckCm:W0(o.neck/n.stitches),yokeDepthCm:W0((L+h+A.reduce((V,i1)=>V+i1,0)+f-1)/n.rounds),bodyLengthCm:W0(R/n.rounds),upperArmCm:W0(M/n.stitches),sleeveLengthCm:W0($/n.rounds),cuffCm:W0(T/n.stitches)}}};F1.map(e=>e.name);const B3=F1.map(e=>e.rounds),x2=(e,n,o)=>{const t=o[0][0].length,s=o.map(([a,L,r],i)=>{if(a.length!==t)throw new Error(`${e}: row ${o.length-i} is not ${t} wide`);return[...a].map(c=>{if(c!=="x"&&c!==".")throw new Error(`${e}: "${c}" is not x or .`);return{slot:c==="x"?r:L}})});return{id:e,name:n,rows:s.reverse()}},w3=(e,n,o,t)=>({id:e,name:n,fabric:t,rows:o.map(([s,a])=>[{slot:s},{slot:s},{slot:a,symbol:"purl"},{slot:a,symbol:"purl"}]).reverse()}),Xe=(e,n)=>{const o=n-e;if(o<=0||o>e)throw new Error(`cannot increase ${e} stitches to ${n} in one round`);const t=Math.floor(e/o),s=e%o,a=[];for(let i=0;i<o;i++){const c=Math.floor((i+1)*s/o)-Math.floor(i*s/o);a.push(t+c)}const L=Math.ceil(a[0]/2),r=[{work:"k",times:L},{work:"m1"}];for(let i=1;i<a.length;){let c=1;for(;a[i+c]===a[i];)c++;const l=[{work:"k",times:a[i]},{work:"m1"}];c===1?r.push(...l):r.push({repeat:l,times:c}),i+=c}return a[0]-L>0&&r.push({work:"k",times:a[0]-L}),r},Ve=[{work:"k",times:1},{work:"k2tog"},{repeat:[{work:"k",times:1}],untilRemaining:3},{work:"ssk"},{work:"k",times:1}],C3=(e,n)=>{const o=e-n;if(o<=0||2*o>e)throw new Error(`cannot decrease ${e} stitches to ${n} in one round`);const t=e-2*o,s=Math.floor(t/o),a=t%o,L=[];for(let c=0;c<o;c++){const l=Math.floor((c+1)*a/o)-Math.floor(c*a/o);L.push(s+l)}const r=Math.ceil(L[0]/2),i=[];r>0&&i.push({work:"k",times:r}),i.push({work:"k2tog"});for(let c=1;c<L.length;){let l=1;for(;L[c+l]===L[c];)l++;const h=L[c]>0?[{work:"k",times:L[c]},{work:"k2tog"}]:[{work:"k2tog"}];l===1?i.push(...h):i.push({repeat:h,times:l}),c+=l}return L[0]-r>0&&i.push({work:"k",times:L[0]-r}),i},Lt=w3("neck-rib","Neck rib",[["F","A"],["F","A"],["F","A"],["E","A"],["E","A"],["E","A"],["E","A"],["E","A"],["E","A"],["F","A"],["F","A"],["F","A"]],"rib"),it=w3("edge-rib","Rib",[["F","A"],["F","A"],["F","A"],...Array.from({length:14},()=>["E","A"]),["F","A"],["F","A"],["F","A"]],"rib"),ct=x2("peerie","Peerie",[["...x..","A","E"],["..x.x.","A","E"],[".x.x.x","A","F"],["..x.x.","A","E"],["...x..","A","E"]]),lt=x2("border","Border",[["x.x.x.x.x.x.","A","E"],["x..x..x.....","B","F"],["..x.x..x...x","B","F"],[".x...x..x.x.","C","H"],["x..x..x..x..","D","G"],[".x...x..x.x.","C","H"],["..x.x..x...x","B","F"],["x..x..x.....","B","F"],["x.x.x.x.x.x.","A","E"]]),ht=x2("seeds","Peerie seeds",[[".x..","A","F"],["x.x.","A","G"],[".x..","A","F"]]),St=x2("oxo","OXO",[["..xx.x.x.xx.......x.....","A","E"],[".x..x...x..x.....x.x....","A","E"],["x.....x.....x...x.x.x...","B","F"],["......x......x...x.x...x","B","F"],[".....x.x......x...x...x.","C","H"],["....x...x......x.....x..","C","H"],["...x..x..x......x.x.x...","D","G"],["..x..x.x..x......x.x....","D","G"],[".x..x.x.x..x....x.x.x...","D","G"],["..x..x.x..x......x.x....","D","G"],["...x..x..x......x.x.x...","D","G"],["....x...x......x.....x..","C","H"],[".....x.x......x...x...x.","C","H"],["......x......x...x.x...x","B","F"],["x.....x.....x...x.x.x...","B","F"],[".x..x...x..x.....x.x....","A","E"],["..xx.x.x.xx.......x.....","A","E"]]),At=x2("lozenges","Lozenges",[["x.....x.....","A","E"],[".x...x.x...x","B","F"],["..x.x...x.x.","C","H"],["x..x..x..x..","D","G"],["..x.x...x.x.","C","H"],[".x...x.x...x","B","F"],["x.....x.....","A","E"]]),se=[Lt,ct,lt,ht,St,At,it],H1=(e,n="A")=>e>0?[{type:"rounds",count:e,slot:n}]:[],F0=(e,n,o)=>({type:"shaping",slot:"A",ops:Xe(e,n),to:n,check:o}),N0=(e,n)=>({type:"chart",chart:e,rows:[1,n]}),y3=[...H1(1),N0("seeds",3),...H1(1)],g3=()=>[{type:"needles",to:"rib"},{type:"chart",chart:"edge-rib",rows:[1,20]},{type:"bindOff",slot:"A",fabric:"rib"}],E3=(e,n,o)=>{let s=o.sleeve+o.underarm;const a=[];for(const{every:L,times:r}of o.decreases)for(let i=0;i<r;i++)s-=2,a.push({type:"shaping",slot:"A",ops:Ve,to:s}),a.push(...H1(L-1));return{label:n,piece:e,rounds:[{type:"piece",held:e,before:o.underarm/2,after:o.underarm/2,slot:"A",check:`${e}:top`},...H1(o.firstDecrease),...a,...H1(o.sleeveTail),...y3.map((L,r)=>r===0?{...L,check:`${e}:cuff`}:L),...g3()]}},dt=e=>[{label:"Neck",piece:"yoke",rounds:[{type:"castOn",count:e.neck,slot:"A",fabric:"rib",check:"neck"},{type:"join"},{type:"chart",chart:"neck-rib",rows:[1,12]}]},{label:"Yoke",piece:"yoke",rounds:[{type:"needles",to:"main"},{type:"shortRows",...e.shortRows,slot:"A"},F0(e.neck,e.first,"first"),...H1(e.plain[0]),F0(e.first,e.incs[0],"peerie"),N0("peerie",5),...H1(e.plain[1]),F0(e.incs[0],e.incs[1],"border"),N0("border",9),...H1(e.plain[2]),F0(e.incs[1],e.incs[2],"seeds"),N0("seeds",3),...H1(e.plain[3]),F0(e.incs[2],e.incs[3],"oxo"),N0("oxo",17),...H1(e.plain[4]),F0(e.incs[3],e.incs[4],"lozenges"),N0("lozenges",7),...H1(e.pad)]},...k3(e)],k3=e=>[{label:"Body",piece:"body",rounds:[{type:"divide",slot:"A",segments:[{work:e.back/2},{hold:"sleeve-right",count:e.sleeve,castOn:e.underarm},{work:e.front},{hold:"sleeve-left",count:e.sleeve,castOn:e.underarm},{work:e.back/2}],check:"body"},...H1(e.bodyRounds),...y3,...g3()]},E3("sleeve-left","Left sleeve",e),E3("sleeve-right","Right sleeve",e)],ft=e=>{const n=e.sleeve+e.underarm,o=n-2*e.decreases.reduce((t,{times:s})=>t+s,0);return{neck:e.neck,first:e.first,peerie:e.incs[0],border:e.incs[1],seeds:e.incs[2],oxo:e.incs[3],lozenges:e.incs[4],body:e.back+e.front+2*e.underarm,"sleeve-left:top":n,"sleeve-left:cuff":o,"sleeve-right:top":n,"sleeve-right:cuff":o}},r2=["peerie","border","seeds","oxo","lozenges"],x3=e=>r2.findIndex((n,o)=>e===`${se.find(t=>t.id===n).name}, row ${B3[o]}`),M3=(e,n,o,t=[])=>{let s=e.first??n;const a=[...e.first===void 0?[]:[F0(n,e.first,"first"),...H1(1)],...e.bands.flatMap(({band:S,plain:u,to:A})=>{const f=A>s?F0(s,A,r2[S]):{type:"rounds",count:1,slot:"A",check:r2[S]};return s=A,[...H1(u),f,N0(r2[S],B3[S])]}),...H1(e.pad)],L=e.below.sleeve+e.below.underarm,r=L-2*e.below.decreases.reduce((S,{times:u})=>S+u,0),i=S=>S.map(u=>se.find(A=>A.id===r2[u]).name).join(", "),c=[e.bands.length>0?`The yoke has ${i(e.bands.map(({band:S})=>S))} ${t.length>0?"":"still to come, "}and grows from ${n} stitches to ${e.yoke}.`:"The yoke is as deep as it is to be at this tension: it divides for the body and sleeves once its plain rounds are done.",...e.dropped.length>0?[`Left out, for want of depth at this tension: ${i(e.dropped)}.`]:[],...e.deeper>0?[`The yoke comes ${e.deeper} round${e.deeper===1?"":"s"} deeper than the size's, which the body is shorter by.`]:[],...Math.abs(e.over)>.02*(e.yoke-e.over)?[`The yoke divides on ${e.yoke} stitches, ${Math.abs(e.over)} ${e.over>0?"more":"fewer"} than this tension wants for the size. They are shared between the body and the sleeves: the chest comes to ${e.finished.chestCm}cm for ${o.chestCm}cm, the upper arm to ${e.finished.upperArmCm}cm for ${o.upperArmCm}cm.`]:[]],[l,...h]=t;return{sections:[...l?[l,...h,{label:"Yoke",piece:"yoke",rounds:a}]:a.length>0?[{label:"Yoke",piece:"yoke",rounds:a}]:[],...k3(e.below)],charts:se,checks:{...e.first===void 0?{}:{first:e.first},...Object.fromEntries(e.bands.map(({band:S,to:u})=>[r2[S],u])),body:e.below.back+e.below.front+2*e.below.underarm,"sleeve-left:top":L,"sleeve-left:cuff":r,"sleeve-right:top":L,"sleeve-right:cuff":r},finished:e.finished,notes:c}},ut={cutAfter:(e,n)=>{for(let o=Math.max(1,n);o<=e.rounds.length;o++){if(e.roundPieces[o-1]!=="yoke")return;if(e.roundKinds[o-1]==="round"&&x3(e.roundLabels[o-1])>=0)return o}},plan:({finished:e,tension:n,from:o})=>{const t={stitches:n.stitchesPer10cm/10,rounds:n.roundsPer10cm/10};if(!o){const{neck:c}=ze(e,t,"fitted"),l=D3(e,t,{neck:c,count:c,worked:1+m3,done:0}),h=M3(l,c,e,[{label:"Neck",piece:"yoke",rounds:[{type:"castOn",count:c,slot:"A",fabric:"rib",check:"neck"},{type:"join"},{type:"chart",chart:"neck-rib",rows:[1,m3]}]},{label:"Yoke",piece:"yoke",rounds:[{type:"needles",to:"main"},{type:"shortRows",...O3(c),slot:"A"}]}]);return{...h,checks:{neck:c,...h.checks}}}const{knitted:s,round:a}=o,L=x3(s.roundLabels[a-1]??"")+1;if(L===0||s.roundPieces[a-1]!=="yoke")throw new Error(`the rest can't be planned from round ${a}: it is not the last round of a band of the yoke`);const r=s.rounds[a-1].length,i=s.roundKinds.slice(0,a).filter(c=>c==="round").length;return M3(D3(e,t,{neck:s.rounds[0].length,count:r,worked:i,done:L}),r,e)}},mt=at.map(e=>rt(e)),Ot={id:"hamefarin",name:"Hamefarin",designer:"Sweat Shop",story:"A homecoming jumper: a ribbed neck, a peerie and a border, then the OXO round the widest part of the yoke, where its diagonals have room to run, and a chain of lozenges to finish before the sleeves are set aside. Knitted from the neck down in one piece, so it can be tried on as it grows, with the smallest peerie echoed above the hem and the cuffs. Every band is the same either way up, so the charts are knitted as drawn.",credit:"An original design for Sweat Shop",pieces:[{id:"yoke",label:"Yoke"},{id:"body",label:"Body"},{id:"sleeve-left",label:"Left sleeve"},{id:"sleeve-right",label:"Right sleeve"}],fitting:ut,slots:["A","B","C","D","E","F","G","H"],slotRoles:{A:"body and darkest ground",B:"dark ground",C:"middle ground",D:"light ground",E:"lightest pattern",F:"warm pattern",G:"accent",H:"light pattern"},tensions:{rib:{stitch:.9}},stitchNotes:{m1:{abbreviation:"M1L",lean:"left",how:"Pick up the bar between the stitches from front to back with the left needle, and knit it through the back of the loop."},pickUp:{how:"Insert the needle under both legs of the next stitch cast on at the underarm, wrap the yarn and draw a loop through."}},charts:se,colourways:[{id:"simmer-dim",wool:"jamieson-s-of-shetland-spindrift",name:"Simmer Dim",brand:"Jamieson's of Shetland",yarn:"2ply Jumper Weight (Spindrift)",url:"https://www.jamiesonsofshetland.co.uk",ballMetres:105,ballGrams:25,shades:[{slot:"A",name:"Admiral Navy",code:"727",hex:"#2a2a3b",source:"library",wool:"jamieson-s-of-shetland-spindrift-727"},{slot:"B",name:"Nighthawk",code:"1020",hex:"#2e5560",source:"library",wool:"jamieson-s-of-shetland-spindrift-1020"},{slot:"C",name:"Mermaid",code:"688",hex:"#327c7f",source:"library",wool:"jamieson-s-of-shetland-spindrift-688"},{slot:"D",name:"Cloud",code:"764",hex:"#b6d2d5",source:"library",wool:"jamieson-s-of-shetland-spindrift-764"},{slot:"E",name:"Natural White",code:"104",hex:"#eae5c6",source:"library",wool:"jamieson-s-of-shetland-spindrift-104"},{slot:"F",name:"Gold",code:"289",hex:"#cfb151",source:"library",wool:"jamieson-s-of-shetland-spindrift-289"},{slot:"G",name:"Madder",code:"587",hex:"#891e25",source:"library",wool:"jamieson-s-of-shetland-spindrift-587"},{slot:"H",name:"Buttermilk",code:"179",hex:"#ead094",source:"library",wool:"jamieson-s-of-shetland-spindrift-179"}]},{id:"hairst",wool:"jamieson-smith-2ply-jumper-weight",name:"Hairst",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",ballMetres:115,ballGrams:25,shades:[{slot:"A",name:"Brown",code:"80",hex:"#452c29",source:"library",wool:"jamieson-smith-2ply-jumper-weight-80"},{slot:"B",name:"Orange Rust Mix",code:"FC38",hex:"#94361b",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc38"},{slot:"C",name:"Tan",code:"FC45",hex:"#bd7c41",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc45"},{slot:"D",name:"Light Fawn",code:"202",hex:"#c9c0a4",source:"library",wool:"jamieson-smith-2ply-jumper-weight-202"},{slot:"E",name:"Natural White",code:"1A",hex:"#efe8c9",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1a"},{slot:"F",name:"Mustard Yellow",code:"28",hex:"#e5ac35",source:"library",wool:"jamieson-smith-2ply-jumper-weight-28"},{slot:"G",name:"Dark Green",code:"82",hex:"#3a5d5a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-82"},{slot:"H",name:"Grass Green",code:"FC12",hex:"#675b2d",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc12"}]},{id:"moorit",wool:"uradale-yarns-2ply-jumper-weight",name:"Moorit",brand:"Uradale",yarn:"2ply Jumper Weight, organic",url:"https://www.uradale.com",ballMetres:86,ballGrams:25,shades:[{slot:"A",name:"Graeff (Shetland black)",hex:"#352c2c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-graeff-shetland-black"},{slot:"B",name:"Moorit (Shetland brown)",hex:"#4a3930",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moorit-shetland-brown"},{slot:"C",name:"Laebrak (dark grey)",hex:"#605753",source:"library",wool:"uradale-yarns-2ply-jumper-weight-laebrak-dark-grey"},{slot:"D",name:"Glansin (light grey)",hex:"#ebeae8",source:"library",wool:"uradale-yarns-2ply-jumper-weight-glansin-light-grey"},{slot:"E",name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"},{slot:"F",name:"Aess (dark fawn)",hex:"#cbb0af",source:"library",wool:"uradale-yarns-2ply-jumper-weight-aess-dark-fawn"},{slot:"G",name:"Shoormal (mid grey)",hex:"#676261",source:"library",wool:"uradale-yarns-2ply-jumper-weight-shoormal-mid-grey"},{slot:"H",name:"Aetmeal (light fawn)",hex:"#f6efe3",source:"library",wool:"uradale-yarns-2ply-jumper-weight-aetmeal-light-fawn"}]}],sizes:mt.map(({grade:e,...n})=>({...n,stitchesPer10cm:qe.stitches*10,roundsPer10cm:qe.rounds*10,needlesMm:3.25,ribNeedlesMm:2.75,sections:dt(e),checks:ft(e)}))},pt={plain:"44",k1:"+4+4+4++4+4+4+",k2:"++",k4:"++++4++++4",k6:"++4++4",k8:"++4+4+4++4+4+4",x9:"+4+4+4+4",l1:`44${"+4".repeat(16)}44`,x1:"+4++4+"},bt=(e,n)=>{const[o,t]=[`${e}A`,`${e}B`],s=a=>[...a].flatMap((L,r)=>{const i=r%2===0?o:t;return L==="+"?[{slot:i},{slot:i,symbol:"kfb"},{slot:i,symbol:"m1"},{slot:i},{slot:i}]:[{slot:i},{slot:i},{slot:i},{slot:i}]});return{id:`colour-${e}-${n}`,name:`Colour ${e}`,fabric:"colour",rows:[s("44"),s("44"),s("44"),s("44"),s(pt[n])]}},G0={kids12:["k1","k2","plain","k4","plain","k6","plain"],kids34:["k1","k2","plain","k4","plain","k6","plain","k8"],small:["k2","plain","k4","plain","k6","plain","k8","plain","x9"],large:["l1","k2","plain","k4","plain","k6","plain","k8","plain","x9","plain"],largest:["x1","k1","k2","plain","k4","plain","k6","plain","k8","plain","x9","plain"]},v3=Object.values(G0).flatMap(e=>e.map((n,o)=>bt(o+1,n))).filter((e,n,o)=>o.findIndex(t=>t.id===e.id)===n),a1=e=>({work:"k",times:e}),I1=e=>({work:"p",times:e}),S1={work:"kfb"},t0={work:"pfb"},ae={work:"kbf"},k1=(e,...n)=>({repeat:n,times:e}),re=[a1(3),S1,a1(8),S1,k1(7,a1(9),S1),a1(8),S1,a1(4)],Le=[a1(2),S1,a1(5),S1,k1(11,a1(7),S1),a1(5),S1,a1(3)],Dt=[a1(3),S1,k1(2,a1(7),S1),k1(7,a1(9),S1),k1(2,a1(7),S1),a1(4)],F3=[k1(2,a1(6),S1),k1(10,a1(8),S1),k1(2,a1(6),S1)],Bt=[a1(4),S1,k1(2,a1(8),S1),k1(7,a1(10),S1),k1(2,a1(8),S1),a1(4)],G3=[a1(4),S1,a1(8),S1,k1(9,a1(10),S1),a1(8),S1,a1(4)],ie={pairs:5,wrong:[I1(2),t0,k1(2,I1(6),t0),I1(3)],right:[a1(2),S1,k1(2,a1(6),S1),a1(3)]},ce={pairs:6,wrong:[I1(5),t0,k1(3,I1(4),t0),I1(3)],right:[a1(5),S1,k1(3,a1(4),S1),a1(3)]},wt={pairs:6,wrong:[I1(3),t0,k1(2,I1(7),t0),I1(4)],right:[a1(3),S1,k1(2,a1(7),S1),a1(4)]},$3={pairs:7,extendLast:5,wrong:[k1(5,t0,I1(4)),t0,I1(3)],right:[k1(5,S1,a1(4)),S1,a1(3)]},Ct={pairs:7,wrong:[k1(5,I1(4),t0),I1(3)],right:[k1(5,a1(4),S1),a1(3)]},Ze={pairs:7,wrong:[I1(2),t0,k1(2,I1(9),t0),I1(5)],right:[a1(2),S1,k1(2,a1(9),S1),a1(5)]},M2={k1:{neck:96,rib:16,setUp:re,shortRows:ie,group:"kids12",plain:4,raglan:[33,46,66],increases:3,underarm:[3,4],body:38,hem:22,sleeve:[4,7,3],cuff:26},k2:{neck:96,rib:16,setUp:re,shortRows:ie,group:"kids12",plain:4,raglan:[34,44,68],increases:5,underarm:[3,4],body:43,hem:22,sleeve:[6,7,5],cuff:29},k3:{neck:96,rib:18,setUp:re,shortRows:ie,group:"kids34",plain:4,raglan:[39,50,78],increases:3,underarm:[3,4],body:43,hem:26,sleeve:[7,8,8],cuff:33},k4:{neck:96,rib:18,setUp:re,shortRows:ie,group:"kids34",plain:4,raglan:[39,50,78],increases:5,underarm:[3,4],body:56,hem:26,sleeve:[9,8,8],cuff:37},"2xs":{neck:106,rib:20,setUp:Le,shortRows:ce,group:"small",plain:4,raglan:[41,62,82],increases:5,underarm:[4,5],body:72,hem:31,sleeve:[9,12,4],cuff:41},xs:{neck:106,rib:20,setUp:Le,shortRows:ce,group:"small",plain:4,raglan:[42,60,84],increases:7,underarm:[4,5],body:72,hem:31,sleeve:[8,13,4],cuff:41},s:{neck:106,rib:20,setUp:Le,shortRows:ce,group:"small",plain:4,raglan:[43,58,86],increases:9,underarm:[4,5],body:68,hem:31,sleeve:[7,14,4],cuff:41},m1:{neck:106,rib:20,setUp:Le,shortRows:ce,group:"small",plain:4,raglan:[44,56,88],increases:11,underarm:[4,5],body:64,hem:31,sleeve:[6,15,7],cuff:41},m2:{neck:110,rib:20,setUp:Dt,shortRows:wt,group:"small",plain:4,raglan:[45,54,90],increases:13,underarm:[4,5],body:64,hem:31,sleeve:[6,14,10],cuff:41},l:{neck:118,rib:20,setUp:F3,shortRows:$3,group:"large",plain:6,raglan:[54,72,108],increases:7,underarm:[4,5],body:70,hem:31,sleeve:[5,16,12],cuff:41},xl:{neck:118,rib:20,setUp:F3,shortRows:$3,group:"large",plain:4,raglan:[55,70,110],increases:8,underarm:[5,6],body:75,hem:31,sleeve:[5,16,12],cuff:41},"2xl":{neck:122,rib:20,setUp:Bt,shortRows:Ct,group:"large",plain:4,raglan:[56,68,112],increases:10,underarm:[6,7],body:75,hem:31,sleeve:[5,16,12],cuff:41},"3xl":{neck:126,rib:20,setUp:G3,shortRows:Ze,group:"largest",plain:11,raglan:[66,84,132],increases:4,underarm:[6,7],body:75,hem:31,sleeve:[5,16,12],cuff:41},"4xl":{neck:126,rib:20,setUp:G3,shortRows:Ze,group:"largest",plain:4,raglan:[66,84,132],increases:8,underarm:[7,8],body:75,hem:31,sleeve:[4,20,8],cuff:41},"5xl":{neck:130,rib:20,setUp:[a1(13),S1,k1(6,a1(16),S1),a1(13),S1],shortRows:Ze,group:"largest",plain:4,raglan:[67,82,134],increases:11,underarm:[9,10],body:75,hem:31,sleeve:[4,20,8],cuff:41},"6xl":{neck:136,rib:20,setUp:[a1(13),S1,k1(6,a1(17),S1),a1(13),S1],shortRows:{pairs:8},group:"largest",plain:4,raglan:[68,80,136],increases:15,underarm:[10,11],body:75,hem:31,sleeve:[4,21,3],cuff:41}},yt=([e,n,o])=>[a1(e-1),ae,S1,a1(n-2),ae,S1,a1(o-2),ae,S1,a1(n-2),ae,S1,a1(e-1)],M1={setUp:[106,106,106,106,120,120,120,120,122,132,132,134,138,138,138,144],shortRows:[112,112,112,112,128,128,128,128,128,144,144,144,144,144,144,144],raglan:[248,264,280,296,328,344,360,376,392,416,424,440,464,496,520,552],body:[156,168,180,188,200,212,224,236,248,260,272,288,304,324,348,372],top:[60,62,64,68,82,84,86,88,90,96,98,102,106,116,124,132],cuff:[46,48,48,52,58,58,58,58,62,64,66,70,74,76,84,90],mainMetres:[350,430,500,620,870,910,930,950,1e3,1030,1080,1160,1190,1280,1410,1570],bandMetres:[25,25,25,25,25,25,25,25,25,30,30,30,34,34,34,34]},gt=(e,n)=>({MC:M1.mainMetres[n],...Object.fromEntries(G0[e.group].flatMap((o,t)=>[[`${t+1}A`,M1.bandMetres[n]],[`${t+1}B`,M1.bandMetres[n]]]))}),L2=(e,n)=>e>0?[{type:"rounds",count:e,slot:"MC",...n?{fabric:n}:{}}]:[],Qe=e=>({type:"rounds",count:e,slot:"MC",sequence:["k","p"],fabric:"rib"}),j3={type:"bindOff",slot:"MC",sequence:["k","p"],fabric:"rib"},v2=["the right back raglan line","the right front raglan line","the left front raglan line","the left back raglan line"],Et="the new beginning of the round",I3=(e,n)=>`section ${e} of ${n}`,R3=(e,n,o)=>{let t=M1.shortRows[n];return G0[e.group].map((s,a)=>t=o[a+1]??t)},P3=(e,n,o)=>{const[t,s,a]=e.raglan,L=R3(e,n,o),r=G0[e.group].indexOf("k4"),i=L[r-1]/20,c=L[L.length-1],l=Array.from({length:i-1},(O,p)=>({after:24*(p+1),place:I3(p+2,i)})),h=Array.from({length:i-1},(O,p)=>({after:c/i*(p+1),remove:I3(p+2,i)})),d=[];for(let O=0;O<e.increases;O++){const p=[t+O,s+2*O,a+2*O];O>0&&d.push(...L2(1)),d.push({type:"shaping",slot:"MC",ops:yt(p),to:2*p[0]+2*p[1]+p[2]+8,...O===e.increases-1?{check:"raglan"}:{}})}const[S,u]=e.underarm,A=s+2*e.increases,f=(O,p)=>{const[B,b,E]=e.sleeve,w=[];for(let g=0;g<b;g++)w.push(...L2(B)),w.push({type:"shaping",slot:"MC",ops:Ve,to:A+2*u-2*(g+1)});return{label:p,piece:O,rounds:[{type:"piece",held:O,before:u,after:u,slot:"MC",check:`${O}:top`},...w,...L2(E),{type:"needles",to:"rib"},{...L2(2,"rib")[0],check:`${O}:cuff`},Qe(e.cuff),j3]}};return[{label:"Neck",piece:"yoke",rounds:[{type:"castOn",count:e.neck,slot:"MC",fabric:"rib",check:"neck"},{type:"join"},Qe(e.rib)]},{label:"Back neck",piece:"yoke",rounds:[{type:"needles",to:"main"},{type:"shaping",slot:"MC",ops:e.setUp,to:M1.setUp[n],check:"setUp"},{type:"shortRows",first:5,extend:4,pairs:e.shortRows.pairs,slot:"MC",...e.shortRows.extendLast?{extendLast:e.shortRows.extendLast}:{},...e.shortRows.wrong?{shaping:{wrong:e.shortRows.wrong,right:e.shortRows.right}}:{},check:"shortRows"}]},{label:"Colourwork",piece:"yoke",rounds:[{type:"needles",to:"colour"},...G0[e.group].flatMap((O,p)=>{const[B,b]=[`colour-${p+1}-${O}`,`colour-${p+1}`];return p===r?[{type:"chart",chart:B,rows:[1,4]},{type:"chart",chart:B,rows:[5,5],markers:l,check:b}]:[{type:"chart",chart:B,rows:[1,5],check:b}]})]},{label:"Raglan",piece:"yoke",rounds:[{type:"needles",to:"main"},{type:"rounds",count:e.plain,slot:"MC",markers:h},{type:"rounds",count:1,slot:"MC",markers:[t,t+s,t+s+a,t+2*s+a].map((O,p)=>({after:O,place:v2[p]}))},...d]},{label:"Body",piece:"body",rounds:[{type:"divide",slot:"MC",segments:[{work:t+e.increases},{remove:v2[0]},{hold:"sleeve-right",count:A,wrap:!0,thenRemove:v2[1],castOn:S+u-1,close:"slipPassOver",marker:{after:S,place:Et,begins:!0}},{work:a+2*e.increases},{remove:v2[2]},{hold:"sleeve-left",count:A,wrap:!0,thenRemove:v2[3],castOn:S+u-1,close:"slipPassOver"},{work:t+e.increases}],check:"body"},{type:"walk",slot:"MC"},...L2(e.body),{type:"needles",to:"rib"},...L2(2,"rib"),Qe(e.hem),j3]},f("sleeve-right","Right sleeve"),f("sleeve-left","Left sleeve")]},R1=(e,n,o,t,s,a,L)=>({neckCm:e,chestCm:n,upperArmCm:o,yokeDepthCm:t,bodyLengthCm:s,sleeveLengthCm:a,cuffCm:L}),e5={1:128,2:160,4:192,6:224},T3={...e5,8:256},F2={1:160,3:192,5:224,7:256,9:288},n5={1:160,2:200,4:240,6:280,8:320,10:360},le={1:168,2:192,3:240,5:288,7:336,9:384,11:432},D0=[{id:"k1",label:"Kids 1",fits:"2–3 years",finished:R1(36,71,27.5,19,17.5,18.5,16),colours:e5},{id:"k2",label:"Kids 2",fits:"3–5 years",finished:R1(36,76.5,28,20.5,19,24,16.5),colours:e5},{id:"k3",label:"Kids 3",fits:"5–7 years",finished:R1(36,82,29,21,20,30,16.5),colours:T3},{id:"k4",label:"Kids 4",fits:"7–9 years",finished:R1(36,85.5,31,22,24,36,18),colours:T3},{id:"2xs",label:"2XS",finished:R1(40,91,37.5,24.5,29.5,47.5,20),colours:F2},{id:"xs",label:"XS",finished:R1(40,96.5,38,26,29.5,46.5,20),colours:F2},{id:"s",label:"S",finished:R1(40,102,39,27,28.5,45,20),colours:F2},{id:"m1",label:"M1",finished:R1(40,107.5,40,28,27.5,44,20),colours:F2},{id:"m2",label:"M2",finished:R1(41.5,112.5,41,29.5,27.5,43,21.5),colours:F2},{id:"l",label:"L",finished:R1(44.5,118,43.5,30.5,29,43,22),colours:n5},{id:"xl",label:"XL",finished:R1(44.5,123.5,44.5,30.5,30.5,43,23),colours:n5},{id:"2xl",label:"2XL",finished:R1(46,131,46.5,32,30.5,43,24),colours:n5},{id:"3xl",label:"3XL",finished:R1(47.5,138,48,32,30.5,43,25.5),colours:le},{id:"4xl",label:"4XL",finished:R1(47.5,147.5,52.5,32.5,30.5,43,26),colours:le},{id:"5xl",label:"5XL",finished:R1(49,158,56.5,34.5,30.5,43,29),colours:le},{id:"6xl",label:"6XL",finished:R1(51.5,169,60,37,30.5,43,31),colours:le}],H3=(e,n)=>{const o=M2[e.id];return{neck:o.neck,setUp:M1.setUp[n],shortRows:M1.shortRows[n],...Object.fromEntries(R3(o,n,e.colours).map((t,s)=>[`colour-${s+1}`,t])),raglan:M1.raglan[n],body:M1.body[n],"sleeve-left:top":M1.top[n],"sleeve-left:cuff":M1.cuff[n],"sleeve-right:top":M1.top[n],"sleeve-right:cuff":M1.cuff[n]}},he={stitches:2.2,rounds:3.4},kt=.04,W3=e=>e.rib+1+G0[e.group].length*5*(34/27)+e.plain+1+(2*e.increases-1),o5=e=>e.body+2+e.hem,t5=({sleeve:[e,n,o],cuff:t})=>(e+1)*n+o+2+t,$0=e=>Math.round(e*2)/2,xt=e=>2*Math.round(e/2),Mt={plan:({finished:e,tension:n,from:o})=>{if(o)throw new Error("the Paul Klee Sweater can only be planned whole, from the cast-on");const[t,s]=[n.stitchesPer10cm/10/he.stitches,n.roundsPer10cm/10/he.rounds],a=(F,N)=>F.reduce((J,$,R)=>N($,R)<N(F[J],J)?R:J,0),L=D0.findIndex(F=>Object.keys(F.finished).every(N=>F.finished[N]===e[N])),r=L>=0?L:a(D0,F=>Math.abs(F.finished.chestCm-e.chestCm)),i=M1.body[r]*t,c=a(M1.body,F=>Math.abs(F-i));if(Math.abs(M1.body[c]-i)>kt*i)throw new Error(`no size of the pattern has the ${Math.round(i)} stitches round the body that ${D0[r].label} wants at this tension: the ${c===0?"smallest":"largest"}, ${D0[c].label}, has ${M1.body[c]}`);const[l,h]=[M2[D0[r].id],M2[D0[c].id]],d=Math.round(l.rib*s),[S,u]=[Math.round(l.hem*s),Math.round(l.cuff*s)],A=W3({...h,rib:d})/s-W3(l),f=Math.round((o5(l)-A)*s)-2-S,O=Math.round((t5(l)-A)*s)-2-u;if(f<1)throw new Error("the yoke comes as deep as the whole body is long at this tension");const p=M1.top[c],B=Math.min(p,xt(M1.cuff[r]*t)),b=(p-B)/2,E=Math.max(1,Math.round(l.sleeve[2]*s)),w=b>0?Math.floor((O-E)/b)-1:0;if(O<1||b>0&&w<1)throw new Error(`a sleeve of ${Math.max(0,O)} rounds is too short to taper from ${p} stitches to ${B}`);const g={...h,rib:d,body:f,hem:S,cuff:u,sleeve:[w,b,O-(w+1)*b]},[D,k]=[D0[r],D0[c]],m={neckCm:$0(k.finished.neckCm/t),chestCm:$0(k.finished.chestCm/t),upperArmCm:$0(k.finished.upperArmCm/t),yokeDepthCm:$0(D.finished.yokeDepthCm+A/he.rounds),bodyLengthCm:$0(D.finished.bodyLengthCm*o5(g)/(o5(l)*s)),sleeveLengthCm:$0(D.finished.sleeveLengthCm*t5(g)/(t5(l)*s)),cuffCm:$0(D.finished.cuffCm*B/(M1.cuff[r]*t))},[y,M]=[G0[h.group].length,G0[l.group].length],T=$0(Math.abs(A)/he.rounds),v=[c===r?`Your stitches are near enough the pattern's that no other size's counts come nearer than ${D.label}'s own: its yoke is knitted as written, and the ribs, the body and the sleeves are worked out again for your rounds.`:`The yoke is the pattern's size ${k.label}, as written: at your tension its ${M1.body[c]} stitches round the body come nearest ${D.label}'s measurements. The ribs, the body and the sleeves are as long as ${D.label}'s, in your rounds, and each sleeve tapers to ${D.label}'s cuff.`,`The chest comes to ${m.chestCm}cm for ${D.finished.chestCm}cm, the upper arm to ${m.upperArmCm}cm for ${D.finished.upperArmCm}cm, and the neck to ${m.neckCm}cm for ${D.finished.neckCm}cm.`,...y!==M?[`${k.label}'s yoke has ${y} bands of squares where ${D.label}'s has ${M}, so it knits ${y>M?"more":"fewer"} colours: 1 to ${y}.`]:[],...T>=1?[`The yoke comes about ${T}cm ${A>0?"deeper":"shallower"} than ${D.label}'s, and the body and the sleeves are as much ${A>0?"shorter":"longer"}.`]:[]];return{sections:P3(g,c,k.colours),charts:v3,checks:{...H3(k,c),"sleeve-left:cuff":B,"sleeve-right:cuff":B},finished:m,notes:v}}},w1=(e,n,o,t)=>({slot:e,name:n,code:o,hex:t,source:"library",wool:`jamieson-s-of-shetland-spindrift-${o}`}),s5=(e,n,o)=>({id:e,wool:"jamieson-s-of-shetland-spindrift",name:n,brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",ballMetres:105,ballGrams:25,shades:o}),vt=["MC",...Array.from({length:12},(e,n)=>[`${n+1}A`,`${n+1}B`]).flat()],Ft={id:"paul-klee",name:"Paul Klee Sweater",designer:"Midori Hirose",story:"A circular yoke of squares, after Paul Klee's paintings: band upon band of blocks four stitches wide and five rounds deep, each band in two colours of its own and set off from the band below, so the squares never line up. Knitted from the neck down, with short rows across the back of the neck, a looser gauge for the colourwork than Fair Isle usually has, and a raglan below the yoke before the sleeves are set aside.",credit:"© Midori Hirose 2022. Transcribed from the pattern for its owner's own knitting; not to be shared.",pieces:[{id:"yoke",label:"Yoke"},{id:"body",label:"Body"},{id:"sleeve-right",label:"Right sleeve"},{id:"sleeve-left",label:"Left sleeve"}],fitting:Mt,slots:vt,slotRoles:Object.fromEntries([["MC","main colour"],...Array.from({length:12},(e,n)=>[[`${n+1}A`,`colour ${n+1}, A`],[`${n+1}B`,`colour ${n+1}, B`]]).flat()]),tensions:{rib:{stitch:.8},colour:{round:34/27}},stitchNotes:{castOn:{label:"Cable cast-on",how:"The neck is cable cast on with the rib's needles: firm, with an edge that matches the rib above it. The pattern casts on one more than the round keeps, and the join passes it over.",steps:["Make a slip knot on the left needle. Knit into it, draw the loop through and put it on the left needle beside it: two stitches.","Put the right needle between the first two stitches on the left needle, from front to back.","Wrap the yarn, draw a loop through between them and put it on the left needle: one more stitch.","Go on between the last two stitches each time until all are on.","Check that the cast-on goes over your head. If it is too tight, try a double start cast-on instead, as the pattern suggests."],alternative:"A double start cast-on, which the pattern recommends where the cable cast-on comes out too tight for the neck."},castOnUnderarm:{label:"Cable cast-on, at the underarm",how:"With the sleeve's stitches on hold, turn the work and cable cast on the underarm, with the marker for the new beginning of the round half way along the stitches that will stay cast on at the right underarm; then turn back. One more is cast on than stays: the stitch after them closes it up.",steps:["Turn the work, so the wrong side faces you.","Cable cast on: put the right needle between the first two stitches on the left needle, draw a loop through and put it on the left needle. Repeat for each stitch.","At the right underarm, place the marker for the new beginning of the round half way: the body's rounds begin there.","Turn the work back, right side facing: the next stitch slips, and the last stitch cast on is passed over it."]},join:{how:"Slip the first stitch cast on from the left needle to the right, and pass the last stitch cast on over it and off, pulling it snug: the round is joined, one stitch fewer than was cast on."},kbf:{how:"Slip a stitch knitwise and back to the left needle purlwise, knit it, then put the left needle into the right leg of the stitch below it, from back to front, and knit that through the back loop. One stitch becomes two, the new one to its right - a KFB's mirror - before each raglan marker."},bindOff:{how:"Bind off loosely in pattern: knit the knit stitches and purl the purl stitches as you go, lifting the stitch before over each.",alternative:"Lori's Twisty Bind Off, which the pattern suggests for a more elastic edge."},bindOffPurl:{how:"Purl the stitch, then lift the stitch before it over it and off the needle: the rib's purls bound off as purls."}},charts:v3,colourways:[s5("klee","Klee",[w1("MC","Rosewood","236","#3f3c3c"),w1("1A","Ivy","815","#56643e"),w1("1B","Mermaid","688","#327c7f"),w1("2A","Peacock","258","#3e687c"),w1("2B","Yell Sound Blue","240","#6b8588"),w1("3A","China Blue","655","#aac6dc"),w1("3B","Caspian","760","#66aeb4"),w1("4A","White","304","#f1f1e7"),w1("4B","Mint","770","#75b398"),w1("5A","Lemon","350","#f0e693"),w1("5B","Natural White","104","#eae5c6"),w1("6A","Bramble","155","#71464f"),w1("6B","Fjord","170","#767b94"),w1("7A","Oxford","123","#4b4a47"),w1("7B","Pacific","763","#576375"),w1("8A","Buttercup","182","#f4b85a"),w1("8B","Sandalwood","861","#da7153"),w1("9A","Cocoa","870","#a94a35"),w1("9B","Buttermilk","179","#ead094"),w1("10A","Daffodil","390","#e5c84a"),w1("10B","Anemone","616","#9878ad"),w1("11A","Ivory","343","#e3d9be"),w1("11B","Petrol","750","#2f6095"),w1("12A","Nutmeg","1200","#d4724f"),w1("12B","Redcurrant","572","#8e2f3c")]),s5("grey-and-blue","Grey and Blue",[w1("MC","Rosewood","236","#3f3c3c"),...[1,2,3,4,5,6,7,8,9,10,11,12].flatMap(e=>{const n=[[["White","304","#f1f1e7"],["Storm","243","#777d79"]],[["Eggshell","768","#c8d0c3"],["Black Ice","1341","#5b5d62"]],[["Mist","180","#b1abaf"],["Bluebell","665","#6385c5"]],[["Storm","243","#777d79"],["White","304","#f1f1e7"]],[["Black Ice","1341","#5b5d62"],["Eggshell","768","#c8d0c3"]],[["Bluebell","665","#6385c5"],["Mist","180","#b1abaf"]]],[o,t]=n[(e-1)%n.length];return[w1(`${e}A`,...o),w1(`${e}B`,...t)]})]),s5("green-and-grey","Green and Grey",[w1("MC","Eggshell","768","#c8d0c3"),...[1,2,3,4,5,6,7,8,9,10,11,12].flatMap(e=>{const n=[[["Willow","769","#a6b699"],["White","304","#f1f1e7"]],[["Orchid","547","#d1c0c0"],["Mist","180","#b1abaf"]],[["White","304","#f1f1e7"],["Willow","769","#a6b699"]],[["Mist","180","#b1abaf"],["Orchid","547","#d1c0c0"]]],[o,t]=n[(e-1)%n.length];return[w1(`${e}A`,...o),w1(`${e}B`,...t)]})])],sizes:D0.map((e,n)=>({id:e.id,label:e.label,...e.fits?{fits:e.fits}:{},toFitChestCm:Math.round(e.finished.chestCm-20),finished:e.finished,stitchesPer10cm:22,roundsPer10cm:34,needlesMm:3,ribNeedlesMm:2.75,colourNeedlesMm:3.75,yardage:gt(M2[e.id],n),sections:P3(M2[e.id],n,e.colours),checks:H3(e,n)}))};var Gt={id:"sww14-shwook-hat",year:2014,name:"Shwook Hat",designer:"Hazel Tindall",credit:"Shwook hat © Hazel Tindall, 2014",patternUrl:"https://www.hazeltindall.com",colourway:{name:"Colour 1",shades:{A:{name:"Moorit",hex:"#834f3d",wool:"jamieson-smith-2ply-jumper-weight-4"},B:{name:"Light Fawn",hex:"#c9c0a4",wool:"jamieson-smith-2ply-jumper-weight-202"},C:{name:"Dark Grey",hex:"#5c5b57",wool:"jamieson-smith-2ply-jumper-weight-54"},D:{name:"Natural White",hex:"#efe8c9",wool:"jamieson-smith-2ply-jumper-weight-1a"},E:{name:"Dyed Shetland Black",hex:"#614030",wool:"jamieson-smith-2ply-jumper-weight-5"}}},gauge:{stitches:33,rounds:34},charts:{A:["B-B-B-C-C-C-","B-B-C-B-C-B-","B-C-B-C-B-B-","C-C-C-B-B-B-"],B:["C-C-D-C-D-C-D-C-C-C-D-C-C-C-C-C-D-C-C-C-D-C-D-C-D-C-C-C-","C-D-C-D-C-D-C-C-C-C-D-D-C-C-C-D-D-C-C-C-C-D-C-D-C-D-C-C-","D-C-D-C-D-C-C-C-C-C-D-D-D-C-D-D-D-C-C-C-C-C-D-C-D-C-D-C-","E-B-E-B-E-E-E-B-B-B-E-E-E-B-E-E-E-B-B-B-E-E-E-B-E-B-E-B-","B-E-B-E-E-E-E-E-B-B-E-E-B-B-B-E-E-B-B-E-E-E-E-E-B-E-B-E-","E-B-E-E-E-B-E-E-E-B-E-B-B-E-B-B-E-B-E-E-E-B-E-E-E-B-E-B-","B-A-A-A-B-A-B-A-A-A-B-B-A-A-A-B-B-A-A-A-B-A-B-A-A-A-B-A-","E-B-E-E-E-B-E-E-E-B-E-B-B-E-B-B-E-B-E-E-E-B-E-E-E-B-E-B-","B-E-B-E-E-E-E-E-B-B-E-E-B-B-B-E-E-B-B-E-E-E-E-E-B-E-B-E-","E-B-E-B-E-E-E-B-B-B-E-E-E-B-E-E-E-B-B-B-E-E-E-B-E-B-E-B-","D-C-D-C-D-C-C-C-C-C-D-D-D-C-D-D-D-C-C-C-C-C-D-C-D-C-D-C-","C-D-C-D-C-D-C-C-C-C-D-D-C-C-C-D-D-C-C-C-C-D-C-D-C-D-C-C-","C-C-D-C-D-C-D-C-C-C-D-C-C-C-C-C-D-C-C-C-D-C-D-C-D-C-C-C-"],C:["A-A-B-A-B-A-A-A-B-A-A-A-A-A-B-A-A-A-B-A-B-A-A-A-","A-B-A-B-A-A-A-A-B-B-A-A-A-B-B-A-A-A-A-B-A-B-A-A-","B-A-B-A-A-A-A-A-B-B-B-A-B-B-B-A-A-A-A-A-B-A-B-A-","C-D-C-C-C-D-D-D-C-C-C-D-C-C-C-D-D-D-C-C-C-D-C-D-","D-C-C-C-C-C-D-D-C-C-D-D-D-C-C-D-D-C-C-C-C-C-D-C-","C-C-C-D-C-C-C-D-C-D-D-C-D-D-C-D-C-C-C-D-C-C-C-D-","E-E-D-E-D-E-E-E-D-D-E-E-E-D-D-E-E-E-D-E-D-E-E-E-","C-C-C-D-C-C-C-D-C-D-D-C-D-D-C-D-C-C-C-D-C-C-C-D-","D-C-C-C-C-C-D-D-C-C-D-D-D-C-C-D-D-C-C-C-C-C-D-C-","C-D-C-C-C-D-D-D-C-C-C-D-C-C-C-D-D-D-C-C-C-D-C-D-","B-A-B-A-A-A-A-A-B-B-B-A-B-B-B-A-A-A-A-A-B-A-B-A-","A-B-A-B-A-A-A-A-B-B-A-A-A-B-B-A-A-A-A-B-A-B-A-A-","A-A-B-A-B-A-A-A-B-A-A-A-A-A-B-A-A-A-B-A-B-A-A-A-"],D:["B-E-E-E-B-B-B-EsB-B-B-E-E-E-","E-D-D-D-E-D-D-D-D-D-E-D-D-D-","E-E-D-D-D-E-DsE-D-D-D-E-","D-E-E-D-D-E-E-E-D-D-E-E-","E-E-D-D-D-EsD-D-D-E-","E-D-D-D-E-E-E-D-D-D-","C-D-D-D-CsD-D-D-","C-D-D-C-C-C-D-D-","C-D-D-CsD-D-","C-D-C-C-C-D-","C-D-CsD-","A-A-A-A-","A-As"]},colourways:[{id:"js-1",name:"Colour 1",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Moorit",code:"4",hex:"#834f3d",source:"library",wool:"jamieson-smith-2ply-jumper-weight-4"},B:{name:"Light Fawn",code:"202",hex:"#c9c0a4",source:"library",wool:"jamieson-smith-2ply-jumper-weight-202"},C:{name:"Dark Grey",code:"54",hex:"#5c5b57",source:"library",wool:"jamieson-smith-2ply-jumper-weight-54"},D:{name:"Natural White",code:"1A",hex:"#efe8c9",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1a"},E:{name:"Dyed Shetland Black",code:"5",hex:"#614030",source:"library",wool:"jamieson-smith-2ply-jumper-weight-5"}}},{id:"js-2",name:"Colour 2",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Medium Green",code:"118",hex:"#5f9251",source:"library",wool:"jamieson-smith-2ply-jumper-weight-118"},B:{name:"Mustard Yellow",code:"28",hex:"#e5ac35",source:"library",wool:"jamieson-smith-2ply-jumper-weight-28"},C:{name:"Dark Red",code:"9113",hex:"#ac262e",source:"library",wool:"jamieson-smith-2ply-jumper-weight-9113"},D:{name:"Natural White",code:"1A",hex:"#efe8c9",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1a"},E:{name:"Navy",code:"21",hex:"#293e6a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-21"}}},{id:"js-3",name:"Colour 3",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Light Grey",code:"203",hex:"#a7a89f",source:"library",wool:"jamieson-smith-2ply-jumper-weight-203"},B:{name:"Medium Green",code:"118",hex:"#5f9251",source:"library",wool:"jamieson-smith-2ply-jumper-weight-118"},C:{name:"Natural White",code:"1A",hex:"#efe8c9",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1a"},D:{name:"Navy",code:"21",hex:"#293e6a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-21"},E:{name:"Mustard Yellow",code:"28",hex:"#e5ac35",source:"library",wool:"jamieson-smith-2ply-jumper-weight-28"}}},{id:"jamiesons-1",name:"Colour 1",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Moorit",code:"108",hex:"#725c49",source:"library",wool:"jamieson-s-of-shetland-spindrift-108"},B:{name:"Eesit",code:"105",hex:"#d7cdb3",source:"library",wool:"jamieson-s-of-shetland-spindrift-105"},C:{name:"Shaela",code:"102",hex:"#625d54",source:"library",wool:"jamieson-s-of-shetland-spindrift-102"},D:{name:"Natural White",code:"104",hex:"#eae5c6",source:"library",wool:"jamieson-s-of-shetland-spindrift-104"},E:{name:"Shetland Black",code:"101",hex:"#2d2824",source:"library",wool:"jamieson-s-of-shetland-spindrift-101"}}},{id:"jamiesons-2",name:"Colour 2",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Leaf",code:"788",hex:"#2c4828",source:"library",wool:"jamieson-s-of-shetland-spindrift-788"},B:{name:"Gold",code:"289",hex:"#cfb151",source:"library",wool:"jamieson-s-of-shetland-spindrift-289"},C:{name:"Maroon",code:"595",hex:"#571a22",source:"library",wool:"jamieson-s-of-shetland-spindrift-595"},D:{name:"White",code:"304",hex:"#f1f1e7",source:"library",wool:"jamieson-s-of-shetland-spindrift-304"},E:{name:"Prussian",code:"726",hex:"#373e59",source:"library",wool:"jamieson-s-of-shetland-spindrift-726"}}},{id:"jamiesons-3",name:"Colour 3",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Granite",code:"122",hex:"#c1c1b5",source:"library",wool:"jamieson-s-of-shetland-spindrift-122"},B:{name:"Maroon",code:"595",hex:"#571a22",source:"library",wool:"jamieson-s-of-shetland-spindrift-595"},C:{name:"White",code:"304",hex:"#f1f1e7",source:"library",wool:"jamieson-s-of-shetland-spindrift-304"},D:{name:"Prussian",code:"726",hex:"#373e59",source:"library",wool:"jamieson-s-of-shetland-spindrift-726"},E:{name:"Gold",code:"289",hex:"#cfb151",source:"library",wool:"jamieson-s-of-shetland-spindrift-289"}}},{id:"organic-fawn",name:"Organic · Fawn",brand:"Shetland Organics",yarn:"Organic Jumper Weight",url:"https://www.shetlandorganics.com",ballGrams:50,shades:{A:{name:"Moorit",hex:"#4a3930",source:"approximate"},B:{name:"Fawn",hex:"#b9a488",source:"approximate"},C:{name:"Dark Grey",hex:"#605753",source:"approximate"},D:{name:"Flukkra (white)",hex:"#eef0e2",source:"approximate"},E:{name:"Shetland Black",hex:"#352c2c",source:"approximate"}}},{id:"organic-silver",name:"Organic · Silver",brand:"Shetland Organics",yarn:"Organic Jumper Weight",url:"https://www.shetlandorganics.com",ballGrams:50,shades:{A:{name:"Moorit",hex:"#4a3930",source:"approximate"},B:{name:"Silver",hex:"#9b9893",source:"approximate"},C:{name:"Dark Grey",hex:"#605753",source:"approximate"},D:{name:"Flukkra (white)",hex:"#eef0e2",source:"approximate"},E:{name:"Shetland Black",hex:"#352c2c",source:"approximate"}}}]},$t={id:"sww15-baa-ble-hat",year:2015,name:"Baa-ble Hat",designer:"Donna Smith",credit:"© Donna Smith",patternUrl:"https://www.ravelry.com/patterns/library/baa-ble-hat",colourway:{name:"Jamieson's Heather Aran",shades:{A:{name:"Autumn",hex:"#896d45",wool:"jamieson-s-of-shetland-heather-aran-998"},B:{name:"Natural White",hex:"#f2efdd",wool:"jamieson-s-of-shetland-heather-aran-104"},C:{name:"Shetland Black",hex:"#37312c",wool:"jamieson-s-of-shetland-heather-aran-101"},D:{name:"Highland Mist",hex:"#9aa6aa",wool:"jamieson-s-of-shetland-heather-aran-1390"}}},gauge:{stitches:23,rounds:26},charts:{A:["A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-A-A-B-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-A-B-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-C-A-C-A-A-A-A-A-C-A-A-C-A-A-A-A-A-C-A-C-A-A-C-A-C-A-A-A-A-A-C-A-C-A-A-A-A-A-C-A-A-C-A-A-A-A-A-C-A-C-A-A-C-A-C-A-A-A-","A-A-C-A-C-A-A-A-A-A-C-A-A-C-A-A-A-A-A-C-A-C-A-A-C-A-C-A-A-A-A-A-C-A-C-A-A-A-A-A-C-A-A-C-A-A-A-A-A-C-A-C-A-A-C-A-C-A-A-A-","A-A-B-B-B-A-A-A-A-A-B-B-B-B-A-A-A-A-A-B-B-B-B-B-B-B-B-A-A-A-A-A-B-B-B-A-A-A-A-A-B-B-B-B-A-A-A-A-A-B-B-B-B-B-B-B-B-A-A-A-","A-B-B-B-B-B-A-A-A-B-B-B-B-B-B-A-A-A-B-B-B-B-B-B-B-B-B-B-A-A-A-B-B-B-B-B-A-A-A-B-B-B-B-B-B-A-A-A-B-B-B-B-B-B-B-B-B-B-A-A-","B-B-B-B-B-B-B-A-B-B-B-B-B-B-B-B-A-B-B-B-B-B-B-B-B-B-B-B-B-A-B-B-B-B-B-B-B-A-B-B-B-B-B-B-B-B-A-B-B-B-B-B-B-B-B-B-B-B-B-A-","B-B-B-C-B-B-B-C-B-B-B-C-C-B-B-B-C-B-B-C-C-B-B-B-B-B-B-B-B-C-B-B-B-C-B-B-B-C-B-B-B-C-C-B-B-B-C-B-B-C-C-B-B-B-B-B-B-B-B-C-","B-B-C-C-C-B-B-C-B-B-B-C-C-B-B-B-C-B-B-C-C-B-B-B-B-B-B-B-B-C-B-B-C-C-C-B-B-C-B-B-B-C-C-B-B-B-C-B-B-C-C-B-B-B-B-B-B-B-B-C-","C-B-B-B-B-B-C-C-B-B-C-C-C-C-B-B-C-B-C-C-C-C-B-B-B-B-B-B-B-C-C-B-B-B-B-B-C-C-B-B-C-C-C-C-B-B-C-B-C-C-C-C-B-B-B-B-B-B-B-C-","D-D-B-B-B-D-D-D-D-B-B-B-B-B-B-D-D-D-B-B-B-B-B-B-B-B-B-B-D-D-D-D-B-B-B-D-D-D-D-B-B-B-B-B-B-D-D-D-B-B-B-B-B-B-B-B-B-B-D-D-","D-B-D-D-D-B-D-B-D-D-B-B-B-B-D-D-B-D-D-B-B-B-B-B-B-B-B-D-D-B-D-B-D-D-D-B-D-B-D-D-B-B-B-B-D-D-B-D-D-B-B-B-B-B-B-B-B-D-D-B-","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-B-D-","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-D-D-B-","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-B-D-D-D-","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-D-Dk","D-B-D-D-D-B-D-D-B-D-D-D-B-D-D-D-B-D-D-B-D-D-D-B-D-D-D-B-D-D-B-D-D-D-B-D-D-D-B-D-D-B-D-D-D-B-D-D-D-B-D-D-B-D-D-","D-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-D-D-Dk","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","B-D-D-B-D-D-B-D-DkB-D-D-B-D-D-B-D-DkB-D-D-B-D-D-B-D-DkB-D-D-B-D-D-B-D-DkB-D-D-B-D-D-B-D-Dk","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-D-D-D-D-D-DkD-D-D-D-D-D-D-DkD-D-D-D-D-D-D-DkD-D-D-D-D-D-D-DkD-D-D-D-D-D-D-Dk","D-D-B-D-D-B-D-D-D-D-B-D-D-B-D-D-D-D-B-D-D-B-D-D-D-D-B-D-D-B-D-D-D-D-B-D-D-B-D-D-","D-D-D-D-D-D-DkD-D-D-D-D-D-DkD-D-D-D-D-D-DkD-D-D-D-D-D-DkD-D-D-D-D-D-Dk","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-B-D-D-B-DkD-B-D-D-B-DkD-B-D-D-B-DkD-B-D-D-B-DkD-B-D-D-B-Dk","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-D-D-DkD-D-D-D-DkD-D-D-D-DkD-D-D-D-DkD-D-D-D-Dk","D-D-B-D-D-D-D-B-D-D-D-D-B-D-D-D-D-B-D-D-D-D-B-D-D-","D-D-D-DkD-D-D-DkD-D-D-DkD-D-D-DkD-D-D-Dk","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-DkD-D-DkD-D-DkD-D-DkD-D-Dk","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-DkD-DkD-DkD-DkD-Dk","DkDkDkDkDk"]},colourways:[{id:"jamiesons",name:"Jamieson's Heather Aran",brand:"Jamieson's of Shetland",yarn:"Heather Aran",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-heather-aran",ballGrams:50,shades:{A:{name:"Autumn",code:"998",hex:"#896d45",source:"library",wool:"jamieson-s-of-shetland-heather-aran-998"},B:{name:"Natural White",code:"104",hex:"#f2efdd",source:"library",wool:"jamieson-s-of-shetland-heather-aran-104"},C:{name:"Shetland Black",code:"101",hex:"#37312c",source:"library",wool:"jamieson-s-of-shetland-heather-aran-101"},D:{name:"Highland Mist",code:"1390",hex:"#9aa6aa",source:"library",wool:"jamieson-s-of-shetland-heather-aran-1390"}}},{id:"jamieson-smith",name:"Jamieson & Smith Worsted Aran",brand:"Jamieson & Smith",yarn:"Worsted Aran",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-shetland-aran-worsted",ballGrams:50,shades:{A:{name:"Peat",hex:"#56302c",source:"library",wool:"jamieson-smith-shetland-aran-worsted-peat"},B:{name:"Snaa White",hex:"#e8e0b8",source:"library",wool:"jamieson-smith-shetland-aran-worsted-snaa-white"},C:{name:"Coll Black",hex:"#363636",source:"library",wool:"jamieson-smith-shetland-aran-worsted-coll-black"},D:{name:"Silver Grey",hex:"#938c7d",source:"library",wool:"jamieson-smith-shetland-aran-worsted-silver-grey"}}}]},jt={id:"sww16-crofthoose-hat",year:2016,name:"Crofthoose Hat",designer:"Ella Gordon",credit:"© 2016 Ella Gordon Designs",patternUrl:"https://www.ravelry.com/patterns/library/crofthoose-hat",colourway:{name:"Colourway 1",shades:{A:{name:"Marled Brown Mix",hex:"#886555",wool:"jamieson-smith-2ply-jumper-weight-fc58"},B:{name:"Blue Mix",hex:"#40778e",wool:"jamieson-smith-2ply-jumper-weight-fc39"},C:{name:"Bright Grass Green",hex:"#678322",wool:"jamieson-smith-2ply-jumper-weight-fc11"},D:{name:"Grey Fawn",hex:"#ebd8b6",wool:"jamieson-smith-2ply-jumper-weight-2"},E:{name:"Light Fawn",hex:"#c9c0a4",wool:"jamieson-smith-2ply-jumper-weight-202"}}},gauge:{stitches:26,rounds:26},charts:{A:["ApA-ApA-ApA-ApA-ApA-ApA-","ApB-ApB-ApB-ApB-ApB-ApB-","ApC-ApC-ApC-ApC-ApC-ApC-","ApD-ApD-ApD-ApD-ApD-ApD-","ApE-ApE-ApE-ApE-ApE-ApE-","ApD-ApD-ApD-ApD-ApD-ApD-","ApC-ApC-ApC-ApC-ApC-ApC-","ApB-ApB-ApB-ApB-ApB-ApB-","A-A-A-A-A-A-A-A-A-A-A-A-","A-E-A-E-A-E-A-E-A-E-A-E-","E-E-E-E-E-E-E-E-E-E-E-E-","E-B-B-B-E-B-B-B-E-E-B-E-","E-B-E-B-E-B-E-B-E-B-E-B-","E-B-B-B-B-B-B-B-E-E-E-E-","E-C-C-C-C-C-C-C-E-E-C-E-","E-C-C-C-C-C-C-C-E-C-E-C-","E-B-B-E-E-E-B-B-E-E-E-E-","E-B-B-E-E-E-B-B-E-E-B-E-","E-E-E-E-E-E-E-E-E-E-E-E-","D-E-D-E-D-E-D-E-D-E-D-E-","D-D-D-D-D-D-D-D-D-D-D-D-","A-A-D-D-A-D-D-A-A-A-D-A-","D-A-D-A-D-A-D-A-D-A-D-A-","A-A-D-D-D-D-D-A-A-A-A-A-","B-B-D-D-B-D-D-B-B-B-B-B-","B-B-D-B-D-B-D-B-B-B-B-B-","A-A-D-D-D-D-D-A-A-D-D-D-","A-A-D-D-A-D-D-A-A-D-D-D-","D-D-D-D-D-D-D-D-D-D-D-D-","D-E-D-E-D-E-D-E-D-E-D-E-","E-E-E-E-E-E-E-E-E-E-E-E-","E-B-B-B-E-B-B-B-E-E-B-E-","E-B-E-B-E-B-E-B-E-B-E-B-","E-B-B-B-B-B-B-B-E-E-E-E-","E-C-C-C-C-C-C-C-E-E-C-E-","E-C-C-C-C-C-C-C-E-C-E-C-","E-B-B-E-E-E-B-B-E-E-E-E-","E-B-B-E-E-E-B-B-E-E-B-E-","E-E-E-E-E-E-E-E-E-E-E-E-","A-E-A-E-A-E-A-E-A-E-A-E-","A-A-A-A-A-A-A-A-A-A-A-A-"],B:["A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-D-A-D-A-D-A-D-A-D-A-AsA-D-A-D-A-D-A-D-A-D-","A-D-A-D-D-D-D-A-D-D-D-D-D-D-D-A-D-D-D-D-A-D-","A-D-D-A-D-D-A-A-A-D-AsD-A-A-A-D-D-A-D-D-","A-D-D-D-A-D-D-A-D-D-D-D-D-A-D-D-A-D-D-D-","B-B-E-E-E-B-E-E-E-BsE-E-E-B-E-E-E-B-","C-E-C-E-E-E-C-E-E-E-E-E-C-E-E-E-C-E-","B-E-E-B-E-E-E-B-BsB-E-E-E-B-E-E-","A-D-D-D-A-D-D-D-D-D-D-D-A-D-D-D-","A-A-D-D-D-A-D-AsD-A-D-D-D-A-","A-D-A-D-D-D-A-D-A-D-D-D-A-D-","B-E-E-B-E-E-BsE-E-B-E-E-","C-C-E-E-C-E-E-E-C-E-E-C-","B-E-B-E-E-BsE-E-B-E-","A-D-D-A-D-D-D-A-D-D-","A-A-D-D-AsD-D-A-","A-D-A-D-D-D-A-D-","B-E-E-BsE-E-","C-C-E-E-E-C-","B-E-BsE-","A-D-D-D-","A-As"]},colourways:[{id:"jamieson-smith",name:"Colourway 1",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Marled Brown Mix",code:"FC58",hex:"#886555",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc58"},B:{name:"Blue Mix",code:"FC39",hex:"#40778e",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc39"},C:{name:"Bright Grass Green",code:"FC11",hex:"#678322",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc11"},D:{name:"Grey Fawn",code:"2",hex:"#ebd8b6",source:"library",wool:"jamieson-smith-2ply-jumper-weight-2"},E:{name:"Light Fawn",code:"202",hex:"#c9c0a4",source:"library",wool:"jamieson-smith-2ply-jumper-weight-202"}}},{id:"shetland-organics",name:"Colourway 2",brand:"Shetland Organics",yarn:"Shetland Organic Jumper Weight",url:"https://www.shetlandorganics.com",ballGrams:25,shades:{A:{name:"Shetland Black",hex:"#443721",source:"approximate"},B:{name:"Moorit",hex:"#60441b",source:"approximate"},C:{name:"Fawn",hex:"#9a7f55",source:"approximate"},D:{name:"Mid Grey",hex:"#9b9186",source:"approximate"},E:{name:"White",hex:"#e1d4bf",source:"approximate"}}},{id:"jamiesons",name:"Colourway 3",brand:"Jamieson's of Shetland",yarn:"Shetland Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Purple Heather",code:"239",hex:"#5f323a",source:"library",wool:"jamieson-s-of-shetland-spindrift-239"},B:{name:"Osprey",code:"238",hex:"#7d6965",source:"library",wool:"jamieson-s-of-shetland-spindrift-238"},C:{name:"Titanic",code:"151",hex:"#5d7477",source:"library",wool:"jamieson-s-of-shetland-spindrift-151"},D:{name:"Dewdrop",code:"720",hex:"#acc0b7",source:"library",wool:"jamieson-s-of-shetland-spindrift-720"},E:{name:"Pebble",code:"127",hex:"#d2cfbb",source:"library",wool:"jamieson-s-of-shetland-spindrift-127"}}},{id:"naturally-dyed",name:"Colourway 4",brand:"Spindrift Crafts",yarn:"Naturally dyed 2ply Jumper Weight",url:"https://www.spindriftcrafts.com",ballGrams:25,shades:{A:{name:"Woad and Marigold",hex:"#7d8897",source:"approximate"},B:{name:"Madder 1",hex:"#cc4a2b",source:"approximate"},C:{name:"Madder 2",hex:"#f48e58",source:"approximate"},D:{name:"Woad",hex:"#786551",source:"approximate"},E:{name:"Willow Bark",hex:"#d6d9d8",source:"approximate"}}}]},It={id:"sww17-bousta-beanie",year:2017,name:"Bousta Beanie",designer:"Gudrun Johnston",credit:"© Gudrun Johnston",patternUrl:"https://www.shetlandwoolweek.com/wp-content/uploads/2017/10/Bousta-Beanie-hat-pattern.pdf",colourway:{name:"Colourway 1",shades:{A:{name:"Blue Mix",hex:"#40778e",wool:"jamieson-smith-2ply-jumper-weight-fc39"},B:{name:"Dark Azure Blue",hex:"#1e68a0",wool:"jamieson-smith-2ply-jumper-weight-142"},C:{name:"Dark Teal Blue",hex:"#1b4159",wool:"jamieson-smith-2ply-jumper-weight-fc41"}}},gauge:{stitches:31,rounds:31},charts:{A:["B-A-A-A-","A-B-A-A-","A-B-B-A-","A-B-B-B-","A-B-B-A-","A-B-A-A-","B-A-A-A-","A-A-A-C-","A-A-C-A-","A-C-C-A-","C-C-C-A-","A-C-C-A-","A-A-C-A-","A-A-A-C-"],B:["A-A-A-C-A-A-CkA-A-A-C-","A-A-C-A-A-C-A-A-A-C-A-","A-C-C-A-A-AkA-C-C-A-","C-C-C-A-A-A-C-C-C-A-","A-C-C-A-AkA-C-C-A-","A-A-C-A-A-A-A-C-A-","A-A-A-CkA-A-A-C-","B-A-A-A-B-A-A-A-","A-B-AkA-B-Ak","A-B-B-A-B-B-"]},colourways:[{id:"jamieson-smith",name:"Colourway 1",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Blue Mix",code:"FC39",hex:"#40778e",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc39"},B:{name:"Dark Azure Blue",code:"142",hex:"#1e68a0",source:"library",wool:"jamieson-smith-2ply-jumper-weight-142"},C:{name:"Dark Teal Blue",code:"FC41",hex:"#1b4159",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc41"}}},{id:"jamiesons",name:"Colourway 2",brand:"Jamieson's of Shetland",yarn:"Shetland Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Mirry Dancers",code:"1400",hex:"#232321",source:"library",wool:"jamieson-s-of-shetland-spindrift-1400"},B:{name:"Wren",code:"246",hex:"#998266",source:"library",wool:"jamieson-s-of-shetland-spindrift-246"},C:{name:"Burnt Ochre",code:"423",hex:"#b68f49",source:"library",wool:"jamieson-s-of-shetland-spindrift-423"}}},{id:"uradale",name:"Colourway 3",brand:"Uradale Yarns",yarn:"Organic Jumper Weight, undyed",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:173,ballGrams:50,shades:{A:{name:"Aetmeal (light fawn)",hex:"#f6efe3",source:"library",wool:"uradale-yarns-2ply-jumper-weight-aetmeal-light-fawn"},B:{name:"Beremeal (mid fawn)",hex:"#dfd4d5",source:"library",wool:"uradale-yarns-2ply-jumper-weight-beremeal-mid-fawn"},C:{name:"Moorit (Shetland brown)",hex:"#4a3930",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moorit-shetland-brown"}}}]},Rt={id:"sww18-merrie-dancers-toorie",year:2018,name:"Merrie Dancers Toorie",designer:"Elizabeth Johnston",credit:"© Elizabeth Johnston (Shetland Handspun)",patternUrl:"https://www.ravelry.com/patterns/library/merrie-dancers-toorie-2",colourway:{name:"Jamieson & Smith",shades:{A:{name:"Dark Navy",hex:"#24222a",wool:"jamieson-smith-2ply-jumper-weight-36"},B:{name:"Dark Green Grey",hex:"#6d6850",wool:"jamieson-smith-2ply-jumper-weight-fc46"},C:{name:"Mid Fawn Green Mix",hex:"#957b66",wool:"jamieson-smith-2ply-jumper-weight-fc64"},D:{name:"Dark Fawn",hex:"#af8067",wool:"jamieson-smith-2ply-jumper-weight-78"},E:{name:"Lavender",hex:"#8e787f",wool:"jamieson-smith-2ply-jumper-weight-fc21"}}},gauge:{stitches:27,rounds:27},charts:{B:["A-A-B-A-A-A-B-A-A-A-B-A-","A-B-B-B-A-B-B-B-A-B-B-B-","A-A-B-A-A-A-B-A-A-A-B-A-","A-A-A-A-A-A-A-A-A-A-A-A-","E-A-A-E-E-E-A-E-E-E-A-A-","A-A-A-E-A-E-A-E-A-E-A-A-","E-A-A-E-E-E-A-E-E-E-A-A-","A-A-D-A-A-A-D-A-A-A-D-A-","A-D-D-D-A-D-D-D-A-D-D-D-","A-A-D-A-A-A-D-A-A-A-D-A-","E-A-A-E-E-E-A-E-E-E-A-A-","A-A-A-E-A-E-A-E-A-E-A-A-","E-A-A-E-E-E-A-E-E-E-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-","A-A-B-A-A-A-B-A-A-A-B-A-","A-B-B-B-A-B-B-B-A-B-B-B-","A-A-B-A-A-A-B-A-A-A-B-A-","E-A-A-A-E-A-A-A-E-A-A-A-","E-E-A-E-E-E-A-E-E-E-A-E-","E-A-A-A-E-A-A-A-E-A-A-A-","A-A-C-A-A-A-C-A-A-A-C-A-","A-C-C-C-A-C-C-C-A-C-C-C-","A-A-C-A-A-A-C-A-A-A-C-A-","A-A-A-A-A-A-A-A-A-A-A-A-","D-A-A-D-D-D-A-D-D-D-A-A-","A-A-A-D-A-D-A-D-A-D-A-A-","D-A-A-D-D-D-A-D-D-D-A-A-","A-A-E-A-A-A-E-A-A-A-E-A-","A-E-E-E-A-E-E-E-A-E-E-E-","A-A-E-A-A-A-E-A-A-A-E-A-","D-A-A-D-D-D-A-D-D-D-A-A-","A-A-A-D-A-D-A-D-A-D-A-A-","D-A-A-D-D-D-A-D-D-D-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-"],A:["B-B-ApAp","B-B-ApAp","C-C-ApAp","C-C-ApAp","D-D-ApAp","D-D-ApAp","B-B-ApAp","B-B-ApAp","C-C-ApAp","C-C-ApAp","D-D-ApAp","D-D-ApAp"],C:["C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-","C-C-A-C-C-C-A-C-C-C-A-AsA-C-C-C-A-C-C-C-A-C-","C-A-A-A-C-A-A-A-C-A-A-C-A-A-C-A-A-A-C-A-A-A-","A-A-A-A-A-A-A-A-A-A-AsA-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-E-A-A-A-E-A-A-AsA-A-E-A-A-A-E-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-AsA-A-A-A-A-A-A-","E-A-A-A-E-A-A-A-E-A-A-A-E-A-A-A-","A-A-A-A-A-A-A-AsA-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-E-A-A-A-AsA-A-A-E-A-","A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-AsA-A-A-A-","E-A-A-A-A-E-A-A-A-A-","A-A-A-A-AsA-A-A-","A-A-A-A-A-A-A-A-","B-A-A-AsA-A-","B-B-A-A-A-B-","B-A-AsA-","A-As"]},colourways:[{id:"jamieson-smith",name:"Jamieson & Smith",brand:"Jamieson & Smith",yarn:"Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Dark Navy",code:"36",hex:"#24222a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-36"},B:{name:"Dark Green Grey",code:"FC46",hex:"#6d6850",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc46"},C:{name:"Mid Fawn Green Mix",code:"FC64",hex:"#957b66",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc64"},D:{name:"Dark Fawn",code:"78",hex:"#af8067",source:"library",wool:"jamieson-smith-2ply-jumper-weight-78"},E:{name:"Lavender",code:"FC21",hex:"#8e787f",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc21"}}},{id:"jamiesons",name:"Jamieson's of Shetland",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Oxford",code:"123",hex:"#4b4a47",source:"library",wool:"jamieson-s-of-shetland-spindrift-123"},B:{name:"Damask",code:"567",hex:"#9e6a6f",source:"library",wool:"jamieson-s-of-shetland-spindrift-567"},C:{name:"Fog",code:"272",hex:"#c0afa0",source:"library",wool:"jamieson-s-of-shetland-spindrift-272"},D:{name:"White",code:"304",hex:"#f1f1e7",source:"library",wool:"jamieson-s-of-shetland-spindrift-304"},E:{name:"Rye",code:"140",hex:"#d3d2af",source:"library",wool:"jamieson-s-of-shetland-spindrift-140"}}},{id:"uradale",name:"Uradale Yarns",brand:"Uradale Yarns",yarn:"Jumper Weight",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballGrams:50,shades:{A:{name:"Graeff (Shetland black)",hex:"#352c2c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-graeff-shetland-black"},B:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"},C:{name:"Beremeal (mid fawn)",hex:"#dfd4d5",source:"library",wool:"uradale-yarns-2ply-jumper-weight-beremeal-mid-fawn"},D:{name:"Speedwell",hex:"#5fccff",source:"library",wool:"uradale-yarns-2ply-jumper-weight-speedwell"},E:{name:"Moss Heath",hex:"#cdc391",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moss-heath"}}},{id:"jamiesons-dk",name:"Jamieson's of Shetland",brand:"Jamieson's of Shetland",yarn:"DK",url:"https://www.jamiesonsofshetland.co.uk",ballGrams:25,shades:{A:{name:"Oxford",code:"123",hex:"#4b4a47",source:"approximate"},B:{name:"Damask",code:"567",hex:"#9e6a6f",source:"approximate"},C:{name:"Fog",code:"272",hex:"#c0afa0",source:"approximate"},D:{name:"White",code:"304",hex:"#f1f1e7",source:"approximate"},E:{name:"Rye",code:"140",hex:"#d3d2af",source:"approximate"}}},{id:"uradale-dk",name:"Uradale Yarns",brand:"Uradale Yarns",yarn:"DK",url:"https://www.uradale.com",ballGrams:50,shades:{A:{name:"Graeff (Shetland black)",hex:"#352c2c",source:"approximate"},B:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"approximate"},C:{name:"Beremeal (mid fawn)",hex:"#dfd4d5",source:"approximate"},D:{name:"Speedwell",hex:"#5fccff",source:"approximate"},E:{name:"Moss Heath",hex:"#cdc391",source:"approximate"}}}]},Pt={id:"sww19-roadside-beanie",year:2019,name:"Roadside Beanie",designer:"Sandra Manson, for Oliver Henry",credit:"© Sandra Manson; charted by Ella Gordon; for Oliver Henry",patternUrl:"https://www.ravelry.com/patterns/library/roadside-beanie-2",colourway:{name:"Colourway 1",shades:{A:{name:"Light Marled Blue Green",hex:"#93a092",wool:"jamieson-smith-2ply-jumper-weight-1280"},B:{name:"Brown",hex:"#452c29",wool:"jamieson-smith-2ply-jumper-weight-80"},C:{name:"Bright Purple Mix",hex:"#4e3858",wool:"jamieson-smith-2ply-jumper-weight-fc56"},D:{name:"Light Turquoise",hex:"#75bfc7",wool:"jamieson-smith-2ply-jumper-weight-75"},E:{name:"Pale Lemon",hex:"#ead293",wool:"jamieson-smith-2ply-jumper-weight-96"},F:{name:"Bleached/Optic White",hex:"#f0efe4",wool:"jamieson-smith-2ply-jumper-weight-1"},G:{name:"Light Grey Green Mix",hex:"#839882",wool:"jamieson-smith-2ply-jumper-weight-fc62"}}},gauge:{stitches:32,rounds:28},charts:{A:["A-A-ApAp","A-A-ApAp","A-A-ApAp","B-B-ApAp","B-B-ApAp","C-C-ApAp","C-C-ApAp","D-D-ApAp","D-D-ApAp","E-E-ApAp","E-E-ApAp","F-F-ApAp","F-F-ApAp","A-A-ApAp"],B:["A-A-","A-A-","C-A-"],C:["C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-","C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-C-","F-C-C-C-C-F-C-F-C-C-C-C-F-C-C-C-C-C-F-C-C-C-F-C-C-C-C-C-","F-C-C-C-F-F-F-F-F-C-C-C-F-C-C-C-C-C-F-C-C-C-F-C-C-C-C-C-","F-C-C-F-F-F-F-F-F-F-C-C-F-C-C-C-F-F-F-F-F-F-F-F-F-C-C-C-","F-C-F-F-F-F-F-F-F-F-F-C-F-C-C-F-F-F-F-F-F-F-F-F-F-F-C-C-","F-C-F-F-F-F-F-F-F-F-F-C-F-C-C-F-F-F-F-F-F-F-F-F-F-F-C-C-","F-C-F-F-F-F-F-F-F-F-F-C-F-C-C-F-F-F-F-F-F-F-F-F-F-F-C-C-","F-G-F-F-F-F-F-F-F-F-F-G-F-G-G-F-F-F-F-F-F-F-F-F-F-G-G-G-","F-G-G-F-F-F-F-F-F-F-G-G-F-G-G-F-F-F-F-F-F-F-F-F-F-F-G-G-","F-G-G-G-F-F-F-F-F-G-G-G-F-G-G-G-F-F-F-F-F-F-F-F-F-F-G-G-","F-G-F-G-G-F-F-F-G-G-F-G-F-G-G-G-G-G-G-G-G-G-F-F-F-F-G-G-","F-G-F-G-G-F-F-F-G-G-F-G-F-G-G-G-G-G-G-G-G-G-F-F-F-F-G-G-","F-G-G-F-F-G-G-G-F-F-G-G-F-G-G-G-G-G-G-G-G-F-G-G-G-G-F-G-","G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-","G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-G-"],D:["A-G-A-G-","G-A-G-G-","A-G-G-G-","D-D-A-D-","D-A-D-D-","F-F-D-D-","D-D-F-F-"],E:["D-D-D-B-B-B-B-B-D-D-D-D-","D-D-B-B-B-B-B-B-B-D-D-D-","D-B-B-B-B-B-B-B-B-B-D-D-","B-B-B-B-B-B-B-B-B-B-B-D-","D-D-D-B-D-D-B-B-B-D-D-D-","D-D-D-B-D-D-B-B-B-D-D-D-","D-D-D-B-D-D-B-B-B-D-D-D-","D-D-D-B-D-D-D-D-D-D-D-D-","D-D-D-E-D-D-D-D-D-D-D-D-","D-D-D-D-D-D-D-D-D-D-D-D-","D-D-D-D-D-D-D-D-D-D-D-D-","G-D-G-D-G-D-G-D-G-D-G-D-"],F:["B-G-G-G-G-G-G-G-G-B-G-G-G-G-G-G-G-G-G-G-","B-B-G-G-G-G-G-G-B-G-B-G-G-G-G-G-G-G-Gk","B-G-B-G-G-G-G-B-G-B-G-B-G-G-G-G-G-Gk","B-G-B-B-G-G-G-G-B-G-B-G-G-G-G-G-Gk","B-G-B-G-B-G-G-G-G-B-G-G-G-G-G-Gk","B-G-B-G-B-B-G-G-G-G-G-G-G-G-Gk","C-E-C-E-C-E-C-E-E-E-E-E-E-Ek","C-E-C-E-C-E-C-C-E-E-E-E-Ek","C-E-C-E-C-E-C-E-C-E-E-Ek","C-E-C-E-C-E-C-E-C-C-Ek","C-E-C-E-C-E-C-E-C-Ek","C-E-C-E-C-E-C-E-Ek","D-F-D-F-D-F-D-Fk","D-F-D-F-D-F-Fk","D-F-D-F-D-Fk","D-F-D-F-Fk","A-F-A-Fk","A-F-Fk","A-Fk","Fk"]},colourways:[{id:"jamieson-smith",name:"Colourway 1",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Light Marled Blue Green",code:"1280",hex:"#93a092",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1280"},B:{name:"Brown",code:"80",hex:"#452c29",source:"library",wool:"jamieson-smith-2ply-jumper-weight-80"},C:{name:"Bright Purple Mix",code:"FC56",hex:"#4e3858",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc56"},D:{name:"Light Turquoise",code:"75",hex:"#75bfc7",source:"library",wool:"jamieson-smith-2ply-jumper-weight-75"},E:{name:"Pale Lemon",code:"96",hex:"#ead293",source:"library",wool:"jamieson-smith-2ply-jumper-weight-96"},F:{name:"Bleached/Optic White",code:"1",hex:"#f0efe4",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1"},G:{name:"Light Grey Green Mix",code:"FC62",hex:"#839882",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc62"}}},{id:"foula",name:"Colourway 2",brand:"Foula Wool",yarn:"Jumper Weight",url:"https://www.foulawool.co.uk",ballMetres:90,ballGrams:25,shades:{A:{name:"Moorit",hex:"#6b472b",source:"approximate"},B:{name:"Black",hex:"#2a2724",source:"approximate"},C:{name:"Mioget",hex:"#c9a961",source:"approximate"},D:{name:"Grey",hex:"#8c8a85",source:"approximate"},E:{name:"Light Grey",hex:"#c2c0ba",source:"approximate"},F:{name:"White",hex:"#efe9dd",source:"approximate"},G:{name:"Fawn",hex:"#b9a488",source:"approximate"}}},{id:"jamiesons",name:"Colourway 3",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Twilight",code:"175",hex:"#7e8596",source:"library",wool:"jamieson-s-of-shetland-spindrift-175"},B:{name:"Grouse",code:"235",hex:"#3c312a",source:"library",wool:"jamieson-s-of-shetland-spindrift-235"},C:{name:"Moss",code:"147",hex:"#515e36",source:"library",wool:"jamieson-s-of-shetland-spindrift-147"},D:{name:"Dewdrop",code:"720",hex:"#acc0b7",source:"library",wool:"jamieson-s-of-shetland-spindrift-720"},E:{name:"Mist",code:"180",hex:"#b1abaf",source:"library",wool:"jamieson-s-of-shetland-spindrift-180"},F:{name:"White",code:"304",hex:"#f1f1e7",source:"library",wool:"jamieson-s-of-shetland-spindrift-304"},G:{name:"Autumn",code:"998",hex:"#866b3d",source:"library",wool:"jamieson-s-of-shetland-spindrift-998"}}},{id:"uradale",name:"Colourway 4",brand:"Uradale Yarns",yarn:"Jumper Weight Organic Yarn",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:173,ballGrams:50,shades:{A:{name:"Forget-me-not",hex:"#90b9e6",source:"approximate"},B:{name:"Bilberry Heath",hex:"#564e97",source:"library",wool:"uradale-yarns-2ply-jumper-weight-bilberry-heath"},C:{name:"Sea Pink",hex:"#d991a2",source:"approximate"},D:{name:"Speedwell",hex:"#5fccff",source:"library",wool:"uradale-yarns-2ply-jumper-weight-speedwell"},E:{name:"Ling Heath",hex:"#ac5284",source:"library",wool:"uradale-yarns-2ply-jumper-weight-ling-heath"},F:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"},G:{name:"Sundew Heath",hex:"#9ebf72",source:"library",wool:"uradale-yarns-2ply-jumper-weight-sundew-heath"}}}]},Tt={id:"sww20-katies-kep",year:2020,name:"Katie's Kep",designer:"Wilma Malcolmson",credit:"© Wilma Malcolmson",patternUrl:"https://www.ravelry.com/patterns/library/katies-kep",colourway:{name:"Colourway 1",shades:{A:{name:"Bleached/Optic White",hex:"#f0efe4",wool:"jamieson-smith-2ply-jumper-weight-1"},B:{name:"Cool Mid Purple",hex:"#ac5c97",wool:"jamieson-smith-2ply-jumper-weight-123"},C:{name:"Bright Green Mix",hex:"#779669",wool:"jamieson-smith-2ply-jumper-weight-1282"},D:{name:"Mid Purple Blue",hex:"#394574",wool:"jamieson-smith-2ply-jumper-weight-fc37"},E:{name:"Mid Marled Pink",hex:"#d28184",wool:"jamieson-smith-2ply-jumper-weight-1283"}}},gauge:{stitches:30,rounds:32},charts:{A:["ApApB-B-","ApApB-B-","ApApB-B-","ApApC-C-","ApApC-C-","ApApD-D-","ApApD-D-","ApApD-D-"],B:["A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","E-A-A-E-E-E-A-A-E-A-A-E-E-E-A-A-E-A-A-E-E-E-A-A-","A-A-E-A-A-A-E-A-A-A-E-A-A-A-E-A-A-A-E-A-A-A-E-A-","E-E-A-A-E-A-A-E-E-E-A-A-E-A-A-E-E-E-A-A-E-A-A-E-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","B-A-A-A-B-B-A-B-B-A-A-A-B-A-A-A-B-B-A-B-B-A-A-A-","A-A-A-A-B-B-A-B-B-A-A-A-A-A-A-A-B-B-A-B-B-A-A-A-","A-A-B-B-A-A-B-A-A-B-B-A-A-A-B-B-A-A-B-A-A-B-B-A-","A-A-D-D-A-D-D-D-A-D-D-A-A-A-D-D-A-D-D-D-A-D-D-A-","D-A-A-A-D-D-A-D-D-A-A-A-D-A-A-A-D-D-A-D-D-A-A-A-","A-A-D-D-A-D-D-D-A-D-D-A-A-A-D-D-A-D-D-D-A-D-D-A-","A-A-B-B-A-A-B-A-A-B-B-A-A-A-B-B-A-A-B-A-A-B-B-A-","A-A-A-A-B-B-A-B-B-A-A-A-A-A-A-A-B-B-A-B-B-A-A-A-","B-A-A-A-B-B-A-B-B-A-A-A-B-A-A-A-B-B-A-B-B-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","E-E-A-A-E-A-A-E-E-E-A-A-E-A-A-E-E-E-A-A-E-A-A-E-","A-A-E-A-A-A-E-A-A-A-E-A-A-A-E-A-A-A-E-A-A-A-E-A-","E-A-A-E-E-E-A-A-E-A-A-E-E-E-A-A-E-A-A-E-E-E-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-","A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-","C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-D-A-A-A-D-A-A-A-D-A-A-A-D-A-A-A-D-A-A-A-D-A-","A-D-D-A-A-D-A-D-A-A-D-D-A-D-D-A-A-D-A-D-A-A-D-D-","D-D-A-D-D-A-A-A-D-D-A-D-D-D-A-D-D-A-A-A-D-D-A-D-","B-A-B-B-A-A-A-A-A-B-B-A-B-A-B-B-A-A-A-A-A-B-B-A-","A-B-B-A-A-A-B-A-A-A-B-B-A-B-B-A-A-A-B-A-A-A-B-B-","B-A-B-B-A-A-A-A-A-B-B-A-B-A-B-B-A-A-A-A-A-B-B-A-","D-D-A-D-D-A-A-A-D-D-A-D-D-D-A-D-D-A-A-A-D-D-A-D-","A-D-D-A-A-D-A-D-A-A-D-D-A-D-D-A-A-D-A-D-A-A-D-D-","A-A-D-A-A-A-D-A-A-A-D-A-A-A-D-A-A-A-D-A-A-A-D-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-","A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-A-C-","A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-"],C:["DkA-A-A-A-A-DkA-A-A-A-A-DkA-A-A-A-A-DkA-A-A-A-A-","A-D-A-A-A-D-A-D-A-A-A-D-D-D-A-A-A-D-A-D-A-A-A-D-","A-A-D-A-D-A-A-A-D-A-D-DxD-A-D-A-A-A-D-A-D-A-","D-A-A-D-A-A-D-A-A-D-D-D-D-D-A-A-D-A-A-D-A-A-","A-D-A-A-D-A-A-A-D-D-DxD-D-A-A-A-D-A-A-D-","B-A-B-A-A-B-A-B-B-B-B-B-B-B-A-B-A-A-B-A-","B-B-A-B-A-A-B-B-B-AxB-B-B-A-A-B-A-B-","B-A-B-A-A-B-B-B-A-A-A-B-B-B-A-A-B-A-","A-B-A-A-B-B-B-A-AxA-B-B-B-A-A-B-","B-A-A-B-B-B-A-A-A-A-A-B-B-B-A-A-","A-A-C-C-C-A-A-CxA-A-C-C-C-A-","A-C-C-C-A-A-C-C-C-A-A-C-C-C-","C-C-C-A-A-C-CxC-A-A-C-C-","C-C-A-A-C-C-C-C-C-A-A-C-","E-A-A-E-E-AxE-E-A-A-","A-A-E-E-A-A-A-E-E-A-","A-E-E-A-AxA-E-E-","E-E-A-A-A-A-A-E-","D-A-A-DxA-A-","A-A-D-D-D-A-","A-D-DxD-","A-D-D-D-","A-Dx"]},colourways:[{id:"jamieson-smith",name:"Colourway 1",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Bleached/Optic White",code:"1",hex:"#f0efe4",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1"},B:{name:"Cool Mid Purple",code:"123",hex:"#ac5c97",source:"library",wool:"jamieson-smith-2ply-jumper-weight-123"},C:{name:"Bright Green Mix",code:"1282",hex:"#779669",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1282"},D:{name:"Mid Purple Blue",code:"FC37",hex:"#394574",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc37"},E:{name:"Mid Marled Pink",code:"1283",hex:"#d28184",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1283"}}},{id:"uradale",name:"Colourway 2",brand:"Uradale Yarns",yarn:"2ply Jumper Weight",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:86,ballGrams:25,shades:{A:{name:"Juniper Heath",hex:"#4061b1",source:"library",wool:"uradale-yarns-2ply-jumper-weight-juniper-heath"},B:{name:"Speedwell",hex:"#5fccff",source:"library",wool:"uradale-yarns-2ply-jumper-weight-speedwell"},C:{name:"Tormentil Heath",hex:"#d3a94e",source:"library",wool:"uradale-yarns-2ply-jumper-weight-tormentil-heath"},D:{name:"Speedwell Heath",hex:"#83c0e6",source:"library",wool:"uradale-yarns-2ply-jumper-weight-speedwell-heath"},E:{name:"Moss",hex:"#d1d67c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moss"}}},{id:"shetland-handspun",name:"Colourway 3",brand:"Shetland Handspun",yarn:"Handspun 2ply, sold as a kit by the metre",url:"https://www.shetlandhandspun.com",shades:{A:{name:"Silver",hex:"#d6d0c4",source:"approximate"},B:{name:"Onion/Cochineal",hex:"#b5702f",source:"approximate"},C:{name:"Logwood",hex:"#7d8894",source:"approximate"},D:{name:"Moorit",hex:"#6b4a30",source:"approximate"},E:{name:"Logwood/Onion",hex:"#7d7449",source:"approximate"}}},{id:"jamiesons",name:"Colourway 4",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Cosmos",code:"1340",hex:"#222325",source:"library",wool:"jamieson-s-of-shetland-spindrift-1340"},B:{name:"Spice",code:"526",hex:"#c63d45",source:"library",wool:"jamieson-s-of-shetland-spindrift-526"},C:{name:"Pacific",code:"763",hex:"#576375",source:"library",wool:"jamieson-s-of-shetland-spindrift-763"},D:{name:"Madder",code:"587",hex:"#891e25",source:"library",wool:"jamieson-s-of-shetland-spindrift-587"},E:{name:"Foxglove",code:"273",hex:"#875373",source:"library",wool:"jamieson-s-of-shetland-spindrift-273"}}}]},Ht={id:"sww21-da-crofters-kep",year:2021,name:"Da Crofter's Kep",designer:"Wilma Malcolmson",credit:"© Wilma Malcolmson",patternUrl:"https://www.ravelry.com/patterns/library/da-crofters-kep",colourway:{name:"Colourway 1",shades:{A:{name:"Eclipse",hex:"#2a283c",wool:"jamieson-s-of-shetland-spindrift-707"},B:{name:"Fjord",hex:"#767b94",wool:"jamieson-s-of-shetland-spindrift-170"},C:{name:"Twilight",hex:"#7e8596",wool:"jamieson-s-of-shetland-spindrift-175"},D:{name:"Pacific",hex:"#576375",wool:"jamieson-s-of-shetland-spindrift-763"},E:{name:"Blueberry",hex:"#4a3648",wool:"jamieson-s-of-shetland-spindrift-294"},F:{name:"Mist",hex:"#b1abaf",wool:"jamieson-s-of-shetland-spindrift-180"}}},gauge:{stitches:34,rounds:32},charts:{A:["ApApB-B-","ApApB-B-","ApApB-B-","ApApB-B-","ApApC-C-","ApApC-C-","ApApD-D-","ApApD-D-","ApApD-D-","ApApD-D-"],B:["A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","B-B-A-A-B-A-A-B-B-B-A-A-B-A-A-B-B-B-A-A-B-A-A-B-","B-A-A-B-A-B-A-A-B-A-A-B-A-B-A-A-B-A-A-B-A-B-A-A-","A-A-B-A-A-A-B-A-A-A-B-A-A-A-B-A-A-A-B-A-A-A-B-A-","A-B-A-A-B-A-A-B-A-B-A-A-B-A-A-B-A-B-A-A-B-A-A-B-","B-A-A-B-B-B-A-A-B-A-A-B-B-B-A-A-B-A-A-B-B-B-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-D-A-A-D-D-A-D-D-A-A-D-A-A-D-D-A-D-D-A-A-D-A-","A-D-A-A-D-D-A-D-D-A-A-D-D-D-A-A-D-D-A-D-D-A-A-D-","D-A-A-D-D-A-D-D-A-A-D-D-D-D-D-A-A-D-D-A-D-D-A-A-","A-A-C-C-A-C-C-A-A-A-A-C-C-C-A-A-A-A-C-C-A-C-C-A-","A-C-C-A-C-C-A-A-C-C-A-A-C-A-A-C-C-A-A-C-C-A-C-C-","C-C-A-C-C-A-A-A-C-C-C-A-C-A-C-C-C-A-A-A-C-C-A-C-","F-E-F-E-E-E-F-E-E-F-F-E-F-E-F-F-E-E-F-E-E-E-F-E-","F-E-F-E-E-F-F-F-E-E-E-F-E-F-E-E-E-F-F-F-E-E-F-E-","B-A-B-A-B-B-B-B-B-B-B-A-A-A-B-B-B-B-B-B-B-A-B-A-","F-E-F-E-E-F-F-F-E-E-E-F-E-F-E-E-E-F-F-F-E-E-F-E-","F-E-F-E-E-E-F-E-E-F-F-E-F-E-F-F-E-E-F-E-E-E-F-E-","C-C-A-C-C-A-A-A-C-C-C-A-C-A-C-C-C-A-A-A-C-C-A-C-","A-C-C-A-C-C-A-A-C-C-A-A-C-A-A-C-C-A-A-C-C-A-C-C-","A-A-C-C-A-C-C-A-A-A-A-C-C-C-A-A-A-A-C-C-A-C-C-A-","D-A-A-D-D-A-D-D-A-A-D-D-D-D-D-A-A-D-D-A-D-D-A-A-","A-D-A-A-D-D-A-D-D-A-A-D-D-D-A-A-D-D-A-D-D-A-A-D-","A-A-D-A-A-D-D-A-D-D-A-A-D-A-A-D-D-A-D-D-A-A-D-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","B-A-A-B-B-B-A-A-B-A-A-B-B-B-A-A-B-A-A-B-B-B-A-A-","A-B-A-A-B-A-A-B-A-B-A-A-B-A-A-B-A-B-A-A-B-A-A-B-","A-A-B-A-A-A-B-A-A-A-B-A-A-A-B-A-A-A-B-A-A-A-B-A-","B-A-A-B-A-B-A-A-B-A-A-B-A-B-A-A-B-A-A-B-A-B-A-A-","B-B-A-A-B-A-A-B-B-B-A-A-B-A-A-B-B-B-A-A-B-A-A-B-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-"],C:["DkA-A-A-A-A-DkA-A-A-A-A-DkA-A-A-A-A-DkA-A-A-A-A-","A-D-A-A-A-D-D-D-A-A-A-D-D-D-A-A-A-D-D-D-A-A-A-D-","A-A-D-A-A-A-D-A-A-A-D-DxD-A-A-A-D-A-A-A-D-A-","D-A-A-D-A-A-A-A-A-D-D-D-D-D-A-A-A-A-A-D-A-A-","D-D-A-A-D-A-A-A-D-D-AxD-D-A-A-A-D-A-A-D-","A-C-C-A-A-C-A-C-C-A-A-A-C-C-A-C-A-A-C-C-","A-A-C-C-A-A-C-C-A-AxA-C-C-A-A-C-C-A-","A-C-C-A-A-C-C-A-A-A-A-A-C-C-A-A-C-C-","C-C-A-A-C-C-A-A-CxA-A-C-C-A-A-C-","C-A-A-C-C-A-A-C-C-C-A-A-C-C-A-A-","E-E-F-F-E-E-F-FxF-E-E-F-F-E-","E-F-F-E-E-F-F-F-F-F-E-E-F-F-","F-F-E-E-F-F-ExF-F-E-E-F-","F-E-E-F-F-E-E-E-F-F-E-E-","A-A-B-B-A-AxA-B-B-A-","A-B-B-A-A-A-A-A-B-B-","B-B-A-A-BxA-A-B-","B-A-A-B-B-B-A-A-","A-A-D-DxD-A-","A-D-D-D-D-D-","A-D-DxD-","A-D-D-D-","A-Dx"]},colourways:[{id:"jamiesons",name:"Colourway 1",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Eclipse",code:"707",hex:"#2a283c",source:"library",wool:"jamieson-s-of-shetland-spindrift-707"},B:{name:"Fjord",code:"170",hex:"#767b94",source:"library",wool:"jamieson-s-of-shetland-spindrift-170"},C:{name:"Twilight",code:"175",hex:"#7e8596",source:"library",wool:"jamieson-s-of-shetland-spindrift-175"},D:{name:"Pacific",code:"763",hex:"#576375",source:"library",wool:"jamieson-s-of-shetland-spindrift-763"},E:{name:"Blueberry",code:"294",hex:"#4a3648",source:"library",wool:"jamieson-s-of-shetland-spindrift-294"},F:{name:"Mist",code:"180",hex:"#b1abaf",source:"library",wool:"jamieson-s-of-shetland-spindrift-180"}}},{id:"jamieson-smith",name:"Colourway 2",brand:"Jamieson & Smith",yarn:"Shetland Supreme Jumper Weight (A) and 2ply Jumper Weight (B-F)",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Shetland Black",code:"2005",hex:"#4a3f3b",source:"library",wool:"jamieson-smith-shetland-supreme-jumper-weight-2005"},B:{name:"Dark Green Grey",code:"FC46",hex:"#6d6850",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc46"},C:{name:"Dark Mixed Orange",code:"122",hex:"#9c4821",source:"library",wool:"jamieson-smith-2ply-jumper-weight-122"},D:{name:"Orange Rust Mix",code:"FC38",hex:"#94361b",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc38"},E:{name:"Dark Green",code:"82",hex:"#3a5d5a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-82"},F:{name:"Bright Tan",code:"32",hex:"#c7641a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-32"}}},{id:"uradale",name:"Colourway 3",brand:"Uradale Yarns",yarn:"2ply Jumper Weight",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:86,ballGrams:25,shades:{A:{name:"Aetmeal (light fawn)",hex:"#f6efe3",source:"library",wool:"uradale-yarns-2ply-jumper-weight-aetmeal-light-fawn"},B:{name:"Tormentil Heath",hex:"#d3a94e",source:"library",wool:"uradale-yarns-2ply-jumper-weight-tormentil-heath"},C:{name:"Moss Heath",hex:"#cdc391",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moss-heath"},D:{name:"Moorit (Shetland brown)",hex:"#4a3930",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moorit-shetland-brown"},E:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"},F:{name:"Moss",hex:"#d1d67c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moss"}}},{id:"shetland-handspun",name:"Colourway 4",brand:"Shetland Handspun",yarn:"Handspun 2ply, sold in skeins",url:"https://www.shetlandhandspun.com",shades:{A:{name:"Silver",hex:"#b8b8b4",source:"approximate"},B:{name:"Rouge",hex:"#a33a35",source:"approximate"},C:{name:"Wine",hex:"#6e2733",source:"approximate"},D:{name:"Maroon",hex:"#7c3038",source:"approximate"},E:{name:"Cloud",hex:"#e3e0da",source:"approximate"},F:{name:"Midnight",hex:"#23252e",source:"approximate"}}},{id:"foula",name:"Colourway 5",brand:"Foula Wool",yarn:"Jumper Weight",url:"https://www.foulawool.co.uk",ballMetres:90,ballGrams:25,shades:{A:{name:"Black",hex:"#2a2724",source:"approximate"},B:{name:"Grey",hex:"#8c8a85",source:"approximate"},C:{name:"Mioget",hex:"#c9a961",source:"approximate"},D:{name:"Fawn",hex:"#b9a488",source:"approximate"},E:{name:"Moorit",hex:"#6b472b",source:"approximate"},F:{name:"Light Grey",hex:"#c2c0ba",source:"approximate"}}}]},Wt={id:"sww22-bonnie-isle-hat",year:2022,name:"Bonnie Isle Hat",designer:"Linda Shearer",credit:"© Linda Shearer",patternUrl:"https://www.ravelry.com/patterns/library/bonnie-isle-hat",colourway:{name:"Colourway 1",shades:{A:{name:"Granite",hex:"#c1c1b5",wool:"jamieson-s-of-shetland-spindrift-122"},B:{name:"Stonewash",hex:"#41565b",wool:"jamieson-s-of-shetland-spindrift-677"},C:{name:"Dove",hex:"#707476",wool:"jamieson-s-of-shetland-spindrift-630"},D:{name:"Oxford",hex:"#4b4a47",wool:"jamieson-s-of-shetland-spindrift-123"},E:{name:"Natural White",hex:"#eae5c6",wool:"jamieson-s-of-shetland-spindrift-104"}}},gauge:{stitches:32,rounds:36},charts:{A:["A-ApA-ApA-ApA-ApA-Ap","B-ApB-ApB-ApB-ApB-Ap","B-ApB-ApB-ApB-ApB-Ap","B-ApB-ApB-ApB-ApB-Ap","A-A-A-A-A-A-A-A-A-A-","A-A-C-C-C-A-A-C-C-C-","C-C-A-A-A-C-C-A-A-A-","C-C-A-A-A-C-C-A-A-A-","A-A-C-C-C-A-A-C-C-C-","A-A-A-A-A-A-A-A-A-A-","B-ApB-ApB-ApB-ApB-Ap","B-ApB-ApB-ApB-ApB-Ap","B-ApB-ApB-ApB-ApB-Ap"],B:["A-A-A-A-A-A-A-A-A-A-A-A-","D-D-A-A-A-D-D-D-A-A-A-D-","A-A-D-A-D-A-A-A-D-A-D-A-","D-A-A-D-A-A-D-A-A-D-A-A-","A-A-D-A-D-A-A-A-D-A-D-A-","D-D-A-A-A-D-D-D-A-A-A-D-","A-A-A-A-A-A-A-A-A-A-A-A-","C-C-C-C-C-C-C-C-C-C-C-C-","E-E-E-C-E-E-E-E-E-C-E-E-","E-E-C-C-C-E-E-E-C-C-C-E-","E-C-C-E-C-C-E-C-C-E-C-C-","C-E-C-C-E-C-C-E-C-C-E-C-","C-C-E-E-C-C-C-C-E-E-C-C-","C-C-C-C-C-C-C-C-C-C-C-C-"],C:["A-A-A-A-A-A-A-A-A-A-A-A-A-","B-A-A-A-A-B-B-B-B-A-A-A-A-","A-A-A-A-B-A-B-B-A-B-A-A-A-","B-A-A-B-A-A-B-B-A-A-B-A-A-","A-A-B-B-B-A-B-B-A-B-B-B-A-","C-E-E-C-E-E-C-C-E-E-C-E-E-","E-C-E-E-E-E-C-C-E-E-E-E-C-","C-E-E-E-E-E-C-C-E-E-E-E-E-","A-C-A-A-C-C-C-C-C-C-A-A-C-","D-A-A-A-A-A-D-D-A-A-A-A-A-","A-D-A-A-A-D-A-A-D-A-A-A-D-","D-A-A-A-A-A-D-D-A-A-A-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-"],D:["C-C-C-C-C-C-C-C-C-C-C-C-","E-E-E-C-E-E-E-E-E-C-E-E-","E-E-C-C-C-E-E-E-C-C-C-E-","E-C-C-E-C-C-E-C-C-E-C-C-","C-E-C-C-E-C-C-E-C-C-E-C-","C-C-E-E-C-C-C-C-E-E-C-C-","C-C-C-C-C-C-C-C-C-C-C-C-","A-A-A-A-A-A-A-A-A-A-A-A-","D-D-A-A-A-D-D-D-A-A-A-D-","A-A-D-A-D-A-A-A-D-A-D-A-","D-A-A-D-A-A-D-A-A-D-A-A-","A-A-D-A-D-A-A-A-D-A-D-A-","D-D-A-A-A-D-D-D-A-A-A-D-","A-A-A-A-A-A-A-A-A-A-A-A-"],E:["B-B-B-B-B-B-B-B-B-B-B-B-B-B-B-B-","B-B-B-B-B-B-B-B-B-B-B-B-B-B-B-B-","B-A-A-A-B-A-A-A-B-A-A-A-B-A-A-A-","A-B-A-A-A-A-A-B-B-B-A-A-A-A-A-B-","B-A-B-A-A-A-A-BxA-A-A-A-B-A-","A-B-A-A-A-A-B-B-B-A-A-A-A-B-","C-A-A-A-A-A-CxA-A-A-A-A-","C-A-A-A-A-C-C-C-A-A-A-A-","C-E-E-E-E-CxE-E-E-E-","C-E-E-E-C-C-C-E-E-E-","D-E-E-E-DxE-E-E-","D-E-E-D-D-D-E-E-","D-A-A-DxA-A-","B-A-B-B-B-A-","B-A-BxA-","A-B-B-B-","A-Bx","A-B-","Bk"]},colourways:[{id:"jamiesons",name:"Colourway 1",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Granite",code:"122",hex:"#c1c1b5",source:"library",wool:"jamieson-s-of-shetland-spindrift-122"},B:{name:"Stonewash",code:"677",hex:"#41565b",source:"library",wool:"jamieson-s-of-shetland-spindrift-677"},C:{name:"Dove",code:"630",hex:"#707476",source:"library",wool:"jamieson-s-of-shetland-spindrift-630"},D:{name:"Oxford",code:"123",hex:"#4b4a47",source:"library",wool:"jamieson-s-of-shetland-spindrift-123"},E:{name:"Natural White",code:"104",hex:"#eae5c6",source:"library",wool:"jamieson-s-of-shetland-spindrift-104"}}},{id:"jamieson-smith",name:"Colourway 2",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Dark Teal Blue",code:"FC41",hex:"#1b4159",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc41"},B:{name:"Egg Yolk Yellow",code:"91",hex:"#db8c00",source:"library",wool:"jamieson-smith-2ply-jumper-weight-91"},C:{name:"Marled Peachy Orange",code:"1281",hex:"#b48958",source:"library",wool:"jamieson-smith-2ply-jumper-weight-1281"},D:{name:"Pale Lemon",code:"96",hex:"#ead293",source:"library",wool:"jamieson-smith-2ply-jumper-weight-96"},E:{name:"Dark Red",code:"9113",hex:"#ac262e",source:"library",wool:"jamieson-smith-2ply-jumper-weight-9113"}}},{id:"uradale",name:"Colourway 3",brand:"Uradale Yarns",yarn:"2ply Jumper Weight",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:86,ballGrams:25,shades:{A:{name:"Aetmeal (light fawn)",hex:"#f6efe3",source:"library",wool:"uradale-yarns-2ply-jumper-weight-aetmeal-light-fawn"},B:{name:"Roanberry Meal",hex:"#ff5425",source:"library",wool:"uradale-yarns-2ply-jumper-weight-roanberry-meal"},C:{name:"Roanberry Heath",hex:"#fa7657",source:"library",wool:"uradale-yarns-2ply-jumper-weight-roanberry-heath"},D:{name:"Graeff (Shetland black)",hex:"#352c2c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-graeff-shetland-black"},E:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"}}},{id:"laxdale",name:"Colourway 4",brand:"Laxdale Yarn",yarn:"2ply Jumper Weight",url:"https://www.laxdaleyarn.com",wool:"laxdale-yarn-2ply-jumper-weight",ballMetres:90,ballGrams:25,shades:{A:{name:"Fern",hex:"#3b4533",source:"library",wool:"laxdale-2ply-fern"},B:{name:"Lichen",hex:"#ffcc5b",source:"library",wool:"laxdale-2ply-lichen"},C:{name:"Buttermilk",hex:"#fdcd6d",source:"library",wool:"laxdale-2ply-buttermilk"},D:{name:"Winter Sky",hex:"#e6f5ff",source:"library",wool:"laxdale-2ply-winter-sky"},E:{name:"Artichoke",hex:"#888367",source:"library",wool:"laxdale-2ply-artichoke"}}},{id:"aister-oo",name:"Colourway 5",brand:"Aister Oo",yarn:"2ply Jumper Weight",url:"https://www.mackenziesfarmshop.co.uk",wool:"aister-oo-2ply-jumper-weight",ballMetres:71,ballGrams:25,shades:{A:{name:"Moonshine",hex:"#e5f5d9",source:"library",wool:"aister-oo-2ply-jumper-weight-moonshine"},B:{name:"Cluve",hex:"#f6c9cc",source:"library",wool:"aister-oo-2ply-jumper-weight-cluve"},C:{name:"Holsas",hex:"#904d7f",source:"library",wool:"aister-oo-2ply-jumper-weight-holsas"},D:{name:"Midsetter",hex:"#4055b4",source:"library",wool:"aister-oo-2ply-jumper-weight-midsetter"},E:{name:"Blinnd Moorie",hex:"#c6d2d4",source:"library",wool:"aister-oo-2ply-jumper-weight-blinnd-moorie"}}}]},Nt={id:"sww23-buggiflooer-beanie",year:2023,name:"Buggiflooer Beanie",designer:"Alison Rendall",credit:"Design and pattern © Alison Rendall 2023",patternUrl:"https://www.ravelry.com/patterns/library/buggiflooer-beanie",colourway:{name:"Jamieson & Smith",shades:{A:{name:"Dyed Black",hex:"#1e1e1e",wool:"jamieson-smith-2ply-jumper-weight-77"},B:{name:"Light Orangey Yellow",hex:"#fda038",wool:"jamieson-smith-2ply-jumper-weight-90"},C:{name:"Bright Turquoise Mix",hex:"#5eb0b8",wool:"jamieson-smith-2ply-jumper-weight-fc34"},D:{name:"Light Blue",hex:"#9ac4de",wool:"jamieson-smith-2ply-jumper-weight-14"},E:{name:"Pale Lemon",hex:"#ead293",wool:"jamieson-smith-2ply-jumper-weight-96"},F:{name:"Orangey Red",hex:"#c32c2c",wool:"jamieson-smith-2ply-jumper-weight-9097"}}},gauge:{stitches:34,rounds:38},charts:{A:["A-A-C-C-","A-A-CpCp","A-A-CpCp","A-A-CpCp","A-A-DpDp","A-A-DpDp","A-A-DpDp","A-A-CpCp","A-A-CpCp","A-A-CpCp"],B:["A-A-A-B-","B-A-B-B-","B-B-B-A-","A-B-A-A-"],C:["A-C-A-A-C-A-A-A-A-A-A-A-C-C-C-A-A-A-A-A-C-C-C-A-A-A-A-A-A-A-C-A-A-C-","A-A-C-A-C-A-A-A-A-A-A-C-C-C-C-C-A-A-A-C-C-C-C-C-A-A-A-A-A-A-C-A-C-A-","A-A-A-C-C-A-C-A-A-A-C-C-A-A-A-C-C-A-C-C-A-A-A-C-C-A-A-A-C-A-C-C-A-A-","A-C-C-C-C-A-C-A-A-C-C-A-A-A-A-A-C-C-C-A-A-A-A-A-C-C-A-A-C-A-C-C-C-C-","A-A-A-A-A-C-C-A-C-C-A-A-A-A-A-A-A-C-A-A-A-A-A-A-A-C-C-A-C-C-A-A-A-A-","A-A-A-D-D-D-D-A-D-D-A-A-A-A-D-D-A-A-A-D-D-A-A-A-A-D-D-A-D-D-D-D-A-A-","D-A-A-A-A-A-A-D-D-D-A-A-A-D-D-D-D-A-D-D-D-D-A-A-A-D-D-D-A-A-A-A-A-A-","D-D-A-A-A-D-D-D-D-D-A-A-A-D-D-D-D-A-D-D-D-D-A-A-A-D-D-D-D-D-A-A-A-D-","D-A-A-A-D-D-A-A-A-A-A-D-D-A-D-D-D-A-D-D-D-A-D-D-A-A-A-A-A-D-D-A-A-A-","A-A-A-E-E-A-A-A-A-A-E-E-E-E-A-E-E-A-E-E-A-E-E-E-E-A-A-A-A-A-E-E-A-A-","A-A-A-E-E-A-A-A-A-A-E-E-E-E-E-A-E-A-E-A-E-E-E-E-E-A-A-A-A-A-E-E-A-A-","E-A-A-A-E-E-A-A-E-A-A-E-E-E-E-E-A-E-A-E-E-E-E-E-A-A-E-A-A-E-E-A-A-A-","F-F-A-A-A-F-F-A-A-F-A-A-A-A-A-A-F-F-F-A-A-A-A-A-A-F-A-A-F-F-A-A-A-F-","E-A-A-A-E-E-A-A-E-A-A-E-E-E-E-E-A-E-A-E-E-E-E-E-A-A-E-A-A-E-E-A-A-A-","A-A-A-E-E-A-A-A-A-A-E-E-E-E-E-A-E-A-E-A-E-E-E-E-E-A-A-A-A-A-E-E-A-A-","A-A-A-E-E-A-A-A-A-A-E-E-E-E-A-E-E-A-E-E-A-E-E-E-E-A-A-A-A-A-E-E-A-A-","D-A-A-A-D-D-A-A-A-A-A-D-D-A-D-D-D-A-D-D-D-A-D-D-A-A-A-A-A-D-D-A-A-A-","D-D-A-A-A-D-D-D-D-D-A-A-A-D-D-D-D-A-D-D-D-D-A-A-A-D-D-D-D-D-A-A-A-D-","D-A-A-A-A-A-A-D-D-D-A-A-A-D-D-D-D-A-D-D-D-D-A-A-A-D-D-D-A-A-A-A-A-A-","A-A-A-D-D-D-D-A-D-D-A-A-A-A-D-D-A-A-A-D-D-A-A-A-A-D-D-A-D-D-D-D-A-A-","A-A-A-A-A-C-C-A-C-C-A-A-A-A-A-A-A-C-A-A-A-A-A-A-A-C-C-A-C-C-A-A-A-A-","A-C-C-C-C-A-C-A-A-C-C-A-A-A-A-A-C-C-C-A-A-A-A-A-C-C-A-A-C-A-C-C-C-C-","A-A-A-C-C-A-C-A-A-A-C-C-A-A-A-C-C-A-C-C-A-A-A-C-C-A-A-A-C-A-C-C-A-A-","A-A-C-A-C-A-A-A-A-A-A-C-C-C-C-C-A-A-A-C-C-C-C-C-A-A-A-A-A-A-C-A-C-A-","A-C-A-A-C-A-A-A-A-A-A-A-C-C-C-A-A-A-A-A-C-C-C-A-A-A-A-A-A-A-C-A-A-C-"],D:["A-B-A-A-","B-B-B-A-","B-A-B-B-","A-A-A-B-"],E:["A-A-C-C-A-A-A-C-A-A-C-A-C-A-A-C-A-A-A-C-C-A-","A-C-C-C-C-A-A-A-A-C-C-A-C-C-A-A-A-A-C-C-C-C-","A-C-C-C-A-C-A-A-A-A-A-C-A-A-A-A-A-C-A-C-C-C-","A-C-C-A-C-C-C-A-A-C-C-A-C-C-A-A-C-C-C-A-C-C-","A-C-A-C-C-C-C-A-A-A-C-A-C-A-A-A-C-C-C-C-A-C-","C-A-C-C-C-C-A-A-C-A-A-C-A-A-C-A-A-C-C-C-C-A-","F-F-A-A-A-A-A-F-A-A-A-F-A-A-A-F-A-A-A-A-A-F-","E-A-E-E-E-E-A-A-E-A-EsA-E-A-A-E-E-E-E-A-","A-E-A-E-E-E-E-A-A-A-E-A-A-A-E-E-E-E-A-E-","A-E-E-A-E-E-E-A-A-EsA-A-E-E-E-A-E-E-","A-E-E-E-A-E-A-A-A-E-A-A-A-E-A-E-E-E-","A-E-E-E-E-A-A-A-EsA-A-A-E-E-E-E-","A-A-E-E-A-A-E-A-E-A-E-A-A-E-E-A-","D-A-A-A-A-D-A-DsA-D-A-A-A-A-","D-A-A-A-D-A-A-D-A-A-D-A-A-A-","A-D-A-D-A-A-DsA-A-D-A-D-","A-D-D-A-A-A-D-A-A-A-D-D-","D-A-A-A-A-DsA-A-A-A-","A-D-D-A-A-D-A-A-D-D-","A-D-A-A-DsA-A-D-","D-A-A-A-D-A-A-A-","D-A-A-DsA-A-","D-A-A-D-A-A-","D-A-DsA-","D-A-D-A-","A-Ds"]},colourways:[{id:"jamieson-smith",name:"Jamieson & Smith",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Dyed Black",code:"77",hex:"#1e1e1e",source:"library",wool:"jamieson-smith-2ply-jumper-weight-77"},B:{name:"Light Orangey Yellow",code:"90",hex:"#fda038",source:"library",wool:"jamieson-smith-2ply-jumper-weight-90"},C:{name:"Bright Turquoise Mix",code:"FC34",hex:"#5eb0b8",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc34"},D:{name:"Light Blue",code:"14",hex:"#9ac4de",source:"library",wool:"jamieson-smith-2ply-jumper-weight-14"},E:{name:"Pale Lemon",code:"96",hex:"#ead293",source:"library",wool:"jamieson-smith-2ply-jumper-weight-96"},F:{name:"Orangey Red",code:"9097",hex:"#c32c2c",source:"library",wool:"jamieson-smith-2ply-jumper-weight-9097"}}},{id:"uradale",name:"Uradale Yarns",brand:"Uradale Yarns",yarn:"2ply Jumper Weight, organic",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:86,ballGrams:25,shades:{A:{name:"Graeff (Shetland black)",hex:"#352c2c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-graeff-shetland-black"},B:{name:"Sea Pink Meal",hex:"#fea5d4",source:"library",wool:"uradale-yarns-2ply-jumper-weight-sea-pink-meal"},C:{name:"Laebrak (dark grey)",hex:"#605753",source:"library",wool:"uradale-yarns-2ply-jumper-weight-laebrak-dark-grey"},D:{name:"Beremeal (mid fawn)",hex:"#dfd4d5",source:"library",wool:"uradale-yarns-2ply-jumper-weight-beremeal-mid-fawn"},E:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"},F:{name:"Forget-Me-Not Heath",hex:"#90b9e6",source:"library",wool:"uradale-yarns-2ply-jumper-weight-forget-me-not-heath"}}},{id:"jamiesons",name:"Jamieson's of Shetland",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Cashew",code:"342",hex:"#c9a975",source:"library",wool:"jamieson-s-of-shetland-spindrift-342"},B:{name:"Ivy",code:"815",hex:"#56643e",source:"library",wool:"jamieson-s-of-shetland-spindrift-815"},C:{name:"Sunrise",code:"187",hex:"#5a2425",source:"library",wool:"jamieson-s-of-shetland-spindrift-187"},D:{name:"Rust",code:"578",hex:"#9c2726",source:"library",wool:"jamieson-s-of-shetland-spindrift-578"},E:{name:"Ginger",code:"462",hex:"#c32321",source:"library",wool:"jamieson-s-of-shetland-spindrift-462"},F:{name:"Mustard",code:"425",hex:"#d99221",source:"library",wool:"jamieson-s-of-shetland-spindrift-425"}}},{id:"aister-oo",name:"Aister Oo",brand:"Aister Oo",yarn:"2ply Jumper Weight",url:"https://www.lodgeshetland.co.uk",wool:"aister-oo-2ply-jumper-weight",ballMetres:142,ballGrams:50,shades:{A:{name:"Mellishon",hex:"#343639",source:"library",wool:"aister-oo-2ply-lambswool-jumper-weight-mellishon"},B:{name:"Moonshine",hex:"#e5f5d9",source:"library",wool:"aister-oo-2ply-jumper-weight-moonshine"},C:{name:"Moonshine",hex:"#e5f5d9",source:"library",wool:"aister-oo-2ply-jumper-weight-moonshine"},D:{name:"Moonshine",hex:"#e5f5d9",source:"library",wool:"aister-oo-2ply-jumper-weight-moonshine"},E:{name:"Moonshine",hex:"#e5f5d9",source:"library",wool:"aister-oo-2ply-jumper-weight-moonshine"},F:{name:"Froad",hex:"#ffba83",source:"library",wool:"aister-oo-2ply-jumper-weight-froad"}}},{id:"laxdale",name:"Laxdale Yarn",brand:"Laxdale Yarn",yarn:"2ply Jumper Weight",url:"https://laxdaleyarn.com",wool:"laxdale-yarn-2ply-jumper-weight",ballMetres:90,ballGrams:25,shades:{A:{name:"Ruby Red",hex:"#4e0e1e",source:"library",wool:"laxdale-2ply-ruby-red"},B:{name:"Lichen",hex:"#ffcc5b",source:"library",wool:"laxdale-2ply-lichen"},C:{name:"Lichen",hex:"#ffcc5b",source:"library",wool:"laxdale-2ply-lichen"},D:{name:"Lichen",hex:"#ffcc5b",source:"library",wool:"laxdale-2ply-lichen"},E:{name:"Lichen",hex:"#ffcc5b",source:"library",wool:"laxdale-2ply-lichen"},F:{name:"Begonia",hex:"#ff893a",source:"library",wool:"laxdale-2ply-begonia"}}}]},Ut={id:"sww24-islesburgh-toorie",year:2024,name:"Islesburgh Toorie",designer:"Anne Doull, for the Doull family",credit:"© The Doull Family",patternUrl:"https://www.ravelry.com/patterns/library/islesburgh-toorie",colourway:{name:"Colourway 1",shades:{A:{name:"Pot-Pourri",hex:"#af8f93",wool:"jamieson-s-of-shetland-spindrift-603"},B:{name:"Purple Heather",hex:"#5f323a",wool:"jamieson-s-of-shetland-spindrift-239"},C:{name:"Foxglove",hex:"#875373",wool:"jamieson-s-of-shetland-spindrift-273"},D:{name:"Prairie",hex:"#4b6637",wool:"jamieson-s-of-shetland-spindrift-812"},E:{name:"Earth",hex:"#393629",wool:"jamieson-s-of-shetland-spindrift-227"}}},gauge:{stitches:32,rounds:37},charts:{A:["B-B-ApAp","B-B-ApAp","C-C-ApAp","D-D-ApAp","E-E-ApAp","D-D-ApAp","C-C-ApAp","B-B-ApAp","B-B-ApAp"],B:["A-A-A-A-A-B-B-B-","B-A-A-A-B-A-A-A-","A-B-A-A-B-A-A-A-","A-A-B-A-A-B-B-A-","A-C-A-C-A-A-A-A-","C-A-A-A-C-A-A-A-","A-A-C-A-A-C-A-C-","A-D-A-D-A-A-D-A-","D-A-A-A-D-A-A-A-","A-A-A-A-A-E-A-E-","A-A-E-A-A-A-E-A-"],C:["A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-","A-A-B-A-A-A-A-A-A-B-B-B-A-A-A-A-A-A-B-A-","A-B-A-B-A-A-A-A-B-A-A-A-B-A-A-A-A-B-A-B-","A-A-B-A-A-A-A-A-B-A-A-A-B-A-A-A-A-A-B-A-","C-A-A-A-A-C-C-C-A-A-A-A-A-C-C-C-A-A-A-A-","A-A-A-C-C-A-A-C-A-A-A-A-A-C-A-A-C-C-A-A-","A-A-D-D-A-A-A-D-A-A-A-A-A-D-A-A-A-D-D-A-","A-A-E-A-A-E-A-E-A-E-A-E-A-E-A-E-A-A-E-A-","A-A-D-A-A-D-D-D-A-A-A-A-A-D-D-D-A-A-D-A-","A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-A-A-C-A-","A-A-C-A-A-A-A-A-A-C-C-C-A-A-A-A-A-A-C-A-","A-A-B-B-A-A-A-A-B-A-A-A-B-A-A-A-A-B-B-A-","A-A-A-B-A-A-A-B-B-A-A-A-B-B-A-A-A-B-A-A-","A-A-A-B-B-B-B-B-A-A-A-A-A-B-B-B-B-B-A-A-","A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-A-"],D:["A-A-E-A-A-A-E-A-","A-E-A-E-A-A-A-A-","D-A-A-A-D-A-A-A-","A-A-D-A-A-D-A-D-","A-C-A-C-A-A-C-A-","C-A-A-A-C-A-A-A-","A-A-A-A-A-C-A-C-","A-B-B-A-A-A-B-A-","B-A-A-A-A-B-A-A-","B-A-A-A-B-A-A-A-","A-B-B-B-A-A-A-A-","A-A-A-A-A-A-A-A-"],E:["B-A-A-A-A-A-A-B-A-A-A-A-B-A-A-A-A-B-A-A-A-A-A-A-","A-B-A-A-A-A-B-A-B-A-A-B-B-B-A-A-B-A-B-A-A-A-A-B-","A-A-B-A-A-A-A-B-A-A-B-BsB-A-A-B-A-A-A-A-B-A-","A-B-A-A-B-A-A-A-A-B-B-B-B-B-A-A-A-A-B-A-A-B-","B-A-A-B-A-B-A-A-B-B-AsB-B-A-A-B-A-B-A-A-","A-B-A-A-B-A-A-B-B-A-A-A-B-B-A-A-B-A-A-B-","A-A-B-A-A-A-B-B-A-AsA-B-B-A-A-A-B-A-","A-B-A-A-A-B-B-A-A-A-A-A-B-B-A-A-A-B-","C-A-A-A-C-C-A-A-CsA-A-C-C-A-A-A-","A-A-A-C-C-A-A-C-C-C-A-A-C-C-A-A-","A-A-C-C-A-A-C-CsC-A-A-C-C-A-","A-C-C-A-A-C-C-C-C-C-A-A-C-C-","D-D-A-A-D-D-AsD-D-A-A-D-","D-A-A-D-D-A-A-A-D-D-A-A-","A-A-D-D-A-AsA-D-D-A-","A-D-D-A-A-A-A-A-D-D-","E-E-A-A-EsA-A-E-","E-A-A-E-E-E-A-A-","A-A-E-EsE-A-","A-E-E-E-E-E-","E-E-AsE-","E-E-A-E-","E-As"]},colourways:[{id:"jamiesons",name:"Colourway 1",brand:"Jamieson's of Shetland",yarn:"2ply Jumper Weight (Spindrift)",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Pot-Pourri",code:"603",hex:"#af8f93",source:"library",wool:"jamieson-s-of-shetland-spindrift-603"},B:{name:"Purple Heather",code:"239",hex:"#5f323a",source:"library",wool:"jamieson-s-of-shetland-spindrift-239"},C:{name:"Foxglove",code:"273",hex:"#875373",source:"library",wool:"jamieson-s-of-shetland-spindrift-273"},D:{name:"Prairie",code:"812",hex:"#4b6637",source:"library",wool:"jamieson-s-of-shetland-spindrift-812"},E:{name:"Earth",code:"227",hex:"#393629",source:"library",wool:"jamieson-s-of-shetland-spindrift-227"}}},{id:"jamieson-smith",name:"Colourway 2",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Dark Navy",code:"36",hex:"#24222a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-36"},B:{name:"Bright Pink",code:"8",hex:"#ff6566",source:"library",wool:"jamieson-smith-2ply-jumper-weight-8"},C:{name:"Bright Orange",code:"73",hex:"#d54400",source:"library",wool:"jamieson-smith-2ply-jumper-weight-73"},D:{name:"Light Blue",code:"14",hex:"#9ac4de",source:"library",wool:"jamieson-smith-2ply-jumper-weight-14"},E:{name:"Purpley Blue",code:"131",hex:"#5966b6",source:"library",wool:"jamieson-smith-2ply-jumper-weight-131"}}},{id:"uradale",name:"Colourway 3",brand:"Uradale",yarn:"2ply Jumper Weight, organic",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:86,ballGrams:25,shades:{A:{name:"Moorit (Shetland brown)",hex:"#4a3930",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moorit-shetland-brown"},B:{name:"Glansin (light grey)",hex:"#ebeae8",source:"library",wool:"uradale-yarns-2ply-jumper-weight-glansin-light-grey"},C:{name:"Beremeal (mid fawn)",hex:"#dfd4d5",source:"library",wool:"uradale-yarns-2ply-jumper-weight-beremeal-mid-fawn"},D:{name:"Aetmeal (light fawn)",hex:"#f6efe3",source:"library",wool:"uradale-yarns-2ply-jumper-weight-aetmeal-light-fawn"},E:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"}}}]},_t={id:"sww25-aal-ower-toorie",year:2025,name:"Aal Ower Toorie",designer:"Rachel Hunter, for the Shetland Guild of Spinners, Knitters, Weavers and Dyers",credit:"© Shetland Guild of Spinners, Knitters, Weavers and Dyers",patternUrl:"https://www.ravelry.com/patterns/library/aal-ower-toorie",colourway:{name:"Vintage",shades:{A:{name:"Moorit",hex:"#725c49",wool:"jamieson-s-of-shetland-spindrift-108"},B:{name:"Eesit",hex:"#d7cdb3",wool:"jamieson-s-of-shetland-spindrift-105"},C:{name:"Sapphire",hex:"#4679a7",wool:"jamieson-s-of-shetland-spindrift-676"},D:{name:"Daffodil",hex:"#e5c84a",wool:"jamieson-s-of-shetland-spindrift-390"},E:{name:"Madder",hex:"#891e25",wool:"jamieson-s-of-shetland-spindrift-587"},F:{name:"Natural White",hex:"#eae5c6",wool:"jamieson-s-of-shetland-spindrift-104"},G:{name:"Moss",hex:"#515e36",wool:"jamieson-s-of-shetland-spindrift-147"},H:{name:"Nutmeg",hex:"#d4724f",wool:"jamieson-s-of-shetland-spindrift-1200"}}},gauge:{stitches:34,rounds:36},charts:{A:["A-B-A-A-A-A-A-B-B-B-B-B-A-A-A-A-A-B-","B-A-A-A-A-A-B-B-B-B-B-B-B-A-A-A-A-A-","A-B-A-A-A-B-B-B-B-A-B-B-B-B-A-A-A-B-","C-C-C-C-D-D-C-D-D-C-D-D-C-D-D-C-C-C-","C-C-C-D-D-D-D-C-D-C-D-C-D-D-D-D-C-C-","E-E-F-F-F-E-F-F-E-E-E-F-F-E-F-F-F-E-","E-F-F-F-E-E-E-F-E-F-E-F-E-E-E-F-F-F-","E-E-F-F-F-E-F-F-E-E-E-F-F-E-F-F-F-E-","C-C-C-D-D-D-D-C-D-C-D-C-D-D-D-D-C-C-","C-C-C-C-D-D-C-D-D-C-D-D-C-D-D-C-C-C-","A-B-A-A-A-B-B-B-B-A-B-B-B-B-A-A-A-B-","B-A-A-A-A-A-B-B-B-B-B-B-B-A-A-A-A-A-","A-B-A-A-A-A-A-B-B-B-B-B-A-A-A-A-A-B-","G-G-H-G-H-G-G-G-H-H-H-G-G-G-H-G-H-G-","H-G-G-H-G-G-G-G-G-H-G-G-G-G-G-H-G-G-","G-G-H-G-H-G-G-G-H-H-H-G-G-G-H-G-H-G-"],B:["G-G-H-G-H-G-G-H-HsH-G-G-H-G-H-G-","H-G-G-H-G-G-G-G-H-G-G-G-G-H-G-G-","G-G-H-G-H-G-G-HsG-G-H-G-H-G-","A-B-A-A-A-A-A-B-A-A-A-A-A-B-","B-A-A-A-A-A-BsA-A-A-A-A-","A-B-A-A-A-B-B-B-A-A-A-B-","C-C-C-C-D-DsD-C-C-C-","C-C-C-D-D-D-D-D-C-C-","E-E-F-F-FsF-F-E-","E-F-F-F-E-F-F-F-","E-F-F-FsF-F-","C-D-D-D-D-D-","C-C-DsC-","B-C-B-C-","A-Bs","Ak"]},colourways:[{id:"vintage",name:"Vintage",brand:"Jamieson's of Shetland",yarn:"2ply Jumper Weight (Spindrift)",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,shades:{A:{name:"Moorit",code:"108",hex:"#725c49",source:"library",wool:"jamieson-s-of-shetland-spindrift-108"},B:{name:"Eesit",code:"105",hex:"#d7cdb3",source:"library",wool:"jamieson-s-of-shetland-spindrift-105"},C:{name:"Sapphire",code:"676",hex:"#4679a7",source:"library",wool:"jamieson-s-of-shetland-spindrift-676"},D:{name:"Daffodil",code:"390",hex:"#e5c84a",source:"library",wool:"jamieson-s-of-shetland-spindrift-390"},E:{name:"Madder",code:"587",hex:"#891e25",source:"library",wool:"jamieson-s-of-shetland-spindrift-587"},F:{name:"Natural White",code:"104",hex:"#eae5c6",source:"library",wool:"jamieson-s-of-shetland-spindrift-104"},G:{name:"Moss",code:"147",hex:"#515e36",source:"library",wool:"jamieson-s-of-shetland-spindrift-147"},H:{name:"Nutmeg",code:"1200",hex:"#d4724f",source:"library",wool:"jamieson-s-of-shetland-spindrift-1200"}}},{id:"kaleyard",name:"Kaleyard",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,shades:{A:{name:"Bright Purple Mix",code:"FC56",hex:"#4e3858",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc56"},B:{name:"Mustard Yellow",code:"28",hex:"#e5ac35",source:"library",wool:"jamieson-smith-2ply-jumper-weight-28"},C:{name:"Light Purple Mix",code:"FC9",hex:"#614a60",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc9"},D:{name:"Medium Yellow",code:"66",hex:"#ffe377",source:"library",wool:"jamieson-smith-2ply-jumper-weight-66"},E:{name:"Bright Pink Mix",code:"FC22",hex:"#b95a82",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc22"},F:{name:"Pale Lemon",code:"96",hex:"#ead293",source:"library",wool:"jamieson-smith-2ply-jumper-weight-96"},G:{name:"Dark Green",code:"82",hex:"#3a5d5a",source:"library",wool:"jamieson-smith-2ply-jumper-weight-82"},H:{name:"Dark Teal",code:"141",hex:"#619289",source:"library",wool:"jamieson-smith-2ply-jumper-weight-141"}}},{id:"shetland-naturals",name:"Shetland Naturals",brand:"Uradale",yarn:"2ply Jumper Weight, organic",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:86,ballGrams:25,shades:{A:{name:"Graeff (Shetland black)",hex:"#352c2c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-graeff-shetland-black"},B:{name:"Laebrak (dark grey)",hex:"#605753",source:"library",wool:"uradale-yarns-2ply-jumper-weight-laebrak-dark-grey"},C:{name:"Graeff (Shetland black)",hex:"#352c2c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-graeff-shetland-black"},D:{name:"Glansin (light grey)",hex:"#ebeae8",source:"library",wool:"uradale-yarns-2ply-jumper-weight-glansin-light-grey"},E:{name:"Moorit (Shetland brown)",hex:"#4a3930",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moorit-shetland-brown"},F:{name:"Flukkra (natural white)",hex:"#eef0e2",source:"library",wool:"uradale-yarns-2ply-jumper-weight-flukkra-natural-white"},G:{name:"Graeff (Shetland black)",hex:"#352c2c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-graeff-shetland-black"},H:{name:"Glansin (light grey)",hex:"#ebeae8",source:"library",wool:"uradale-yarns-2ply-jumper-weight-glansin-light-grey"}}}]},Jt={id:"sww26-birsie-beanny",year:2026,name:"Birsie Beanny",designer:"Helen Robertson",credit:"© Helen Robertson",patternUrl:"https://payhip.com/b/Zozyp",colourway:{name:"Sea Anemone",shades:{A:{name:"Port Wine",hex:"#382229",wool:"jamieson-s-of-shetland-spindrift-293"},B:{name:"Cloud",hex:"#b6d2d5",wool:"jamieson-s-of-shetland-spindrift-764"},C:{name:"Pacific",hex:"#576375",wool:"jamieson-s-of-shetland-spindrift-763"},D:{name:"Orchid",hex:"#d1c0c0",wool:"jamieson-s-of-shetland-spindrift-547"},E:{name:"Gentian",hex:"#302f4f",wool:"jamieson-s-of-shetland-spindrift-710"},F:{name:"Lilac",hex:"#bbb3c4",wool:"jamieson-s-of-shetland-spindrift-620"}}},gauge:{stitches:28,rounds:35},charts:{Body:["D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-D-","C-D-D-D-D-D-C-C-D-D-D-D-C-D-D-D-C-D-D-D-C-D-D-D-D-C-C-D-D-D-D-D-","C-C-D-D-C-D-D-C-C-D-D-C-C-C-D-C-C-C-D-C-C-C-D-D-C-C-D-D-C-D-D-C-","D-C-C-D-D-D-D-D-C-C-D-D-C-D-C-D-C-D-C-D-C-D-D-C-C-D-D-D-D-D-C-C-","D-D-C-C-D-D-C-D-D-C-C-D-D-C-C-C-D-C-C-C-D-D-C-C-D-D-C-D-D-C-C-D-","A-A-B-A-A-B-B-B-B-B-A-A-B-B-A-B-A-B-A-B-B-A-A-B-B-B-B-B-A-A-B-A-","A-A-A-B-A-A-B-B-A-B-B-A-A-B-B-A-A-A-B-B-A-A-B-B-A-B-B-A-A-B-A-A-","A-A-A-B-B-A-A-B-B-B-B-B-A-A-B-B-A-B-B-A-A-B-B-B-B-B-A-A-B-B-A-A-","A-A-B-B-B-B-A-A-B-B-A-B-B-A-A-B-B-B-A-A-B-B-A-B-B-A-A-B-B-B-B-A-","D-D-C-C-C-D-D-C-C-D-D-D-D-D-C-C-D-C-C-D-D-D-D-D-C-C-D-D-C-C-C-D-","D-C-C-C-C-C-D-D-C-C-D-D-C-D-D-C-C-C-D-D-C-D-D-C-C-D-D-C-C-C-C-C-","D-C-C-C-C-C-D-D-D-C-C-D-D-D-D-D-C-D-D-D-D-D-C-C-D-D-D-C-C-C-C-C-","D-D-C-C-C-D-D-D-D-D-C-C-D-D-C-D-D-D-C-D-D-C-C-D-D-D-D-D-C-C-C-D-","E-E-F-F-F-E-E-E-F-F-F-E-E-F-F-F-F-F-F-F-E-E-F-F-F-E-E-E-F-F-F-E-","E-E-E-F-E-E-E-E-E-F-F-F-E-E-F-F-E-F-F-E-E-F-F-F-E-E-E-E-E-F-E-E-","E-E-E-F-E-E-E-E-E-F-F-F-F-E-E-F-F-F-E-E-F-F-F-F-E-E-E-E-E-F-E-E-","E-E-F-F-F-E-E-E-F-F-F-F-F-F-E-E-F-E-E-F-F-F-F-F-F-E-E-E-F-F-F-E-","B-B-A-A-A-B-B-B-A-A-A-B-B-B-B-A-A-A-B-B-B-B-A-A-A-B-B-B-A-A-A-B-","B-A-A-A-A-A-B-A-A-A-A-A-B-B-B-B-A-B-B-B-B-A-A-A-A-A-B-A-A-A-A-A-","B-A-A-A-A-A-B-A-A-A-A-A-B-B-B-B-A-B-B-B-B-A-A-A-A-A-B-A-A-A-A-A-","B-B-A-A-A-B-B-B-A-A-A-B-B-B-B-A-A-A-B-B-B-B-A-A-A-B-B-B-A-A-A-B-","E-E-F-F-F-E-E-E-F-F-F-F-F-F-E-E-F-E-E-F-F-F-F-F-F-E-E-E-F-F-F-E-","E-E-E-F-E-E-E-E-E-F-F-F-F-E-E-F-F-F-E-E-F-F-F-F-E-E-E-E-E-F-E-E-","E-E-E-F-E-E-E-E-E-F-F-F-E-E-F-F-E-F-F-E-E-F-F-F-E-E-E-E-E-F-E-E-","E-E-F-F-F-E-E-E-F-F-F-E-E-F-F-F-F-F-F-F-E-E-F-F-F-E-E-E-F-F-F-E-","D-D-C-C-C-D-D-D-D-D-C-C-D-D-C-D-D-D-C-D-D-C-C-D-D-D-D-D-C-C-C-D-","D-C-C-C-C-C-D-D-D-C-C-D-D-D-D-D-C-D-D-D-D-D-C-C-D-D-D-C-C-C-C-C-","D-C-C-C-C-C-D-D-C-C-D-D-C-D-D-C-C-C-D-D-C-D-D-C-C-D-D-C-C-C-C-C-","D-D-C-C-C-D-D-C-C-D-D-D-D-D-C-C-D-C-C-D-D-D-D-D-C-C-D-D-C-C-C-D-","A-A-B-B-B-B-A-A-B-B-A-B-B-A-A-B-B-B-A-A-B-B-A-B-B-A-A-B-B-B-B-A-","A-A-A-B-B-A-A-B-B-B-B-B-A-A-B-B-A-B-B-A-A-B-B-B-B-B-A-A-B-B-A-A-","A-A-A-B-A-A-B-B-A-B-B-A-A-B-B-A-A-A-B-B-A-A-B-B-A-B-B-A-A-B-A-A-","A-A-B-A-A-B-B-B-B-B-A-A-B-B-A-A-A-A-A-B-B-A-A-B-B-B-B-B-A-A-B-A-","B-B-A-A-B-B-A-B-B-A-A-B-B-A-A-A-B-A-A-A-B-B-A-A-B-B-A-B-B-A-A-B-","B-A-A-B-B-B-B-B-A-A-B-B-A-A-A-B-B-B-A-A-A-B-B-A-A-B-B-B-B-B-A-A-","A-A-B-B-A-B-B-A-A-B-B-A-A-A-B-A-B-A-B-A-A-A-B-B-A-A-B-B-A-B-B-A-","C-D-D-D-D-D-C-C-D-D-C-C-C-D-D-D-C-D-D-D-C-C-C-D-D-C-C-D-D-D-D-D-","D-D-C-D-D-C-C-D-D-C-C-C-D-C-D-C-C-C-D-C-D-C-C-C-D-D-C-C-D-D-C-D-","D-D-D-D-C-C-D-D-C-C-C-D-D-D-C-C-D-C-C-D-D-D-C-C-C-D-D-C-C-D-D-D-"],Crown:["DsD-C-C-D-D-C-C-C-D-C-D-C-C-D-D-D-C-C-D-C-D-C-C-C-D-D-C-C-D-","C-C-C-D-D-C-C-C-D-D-D-C-C-D-C-D-C-D-C-C-D-D-D-C-C-C-D-D-C-C-","EsF-F-E-E-E-F-E-F-E-E-F-F-F-E-F-F-F-E-E-F-E-F-E-E-E-F-F-","F-F-E-E-E-F-F-F-E-E-F-E-F-E-E-E-F-E-F-E-E-F-F-F-E-E-E-F-","FsE-E-F-E-F-E-E-F-F-F-E-E-F-E-E-F-F-F-E-E-F-E-F-E-E-","F-E-F-F-F-E-E-F-E-F-E-E-F-F-F-E-E-F-E-F-E-E-F-F-F-E-","FsE-F-E-E-F-F-F-E-E-F-E-F-E-F-E-E-F-F-F-E-E-F-E-","D-C-C-C-D-C-D-C-C-D-D-D-C-D-D-D-C-C-D-C-D-C-C-C-","DsC-D-D-D-C-C-D-C-D-C-C-C-D-C-D-C-C-D-D-D-C-","D-C-C-D-C-C-D-D-D-C-C-D-C-C-D-D-D-C-C-D-C-C-","DsC-C-C-D-C-D-C-C-D-D-D-C-C-D-C-D-C-C-C-","B-B-A-B-B-B-A-A-B-A-B-A-B-A-A-B-B-B-A-B-","BsB-A-B-A-A-B-B-B-A-B-B-B-A-A-B-A-B-","B-B-A-A-A-B-A-B-A-A-A-B-A-B-A-A-A-B-","BsB-A-B-B-B-A-A-B-A-A-B-B-B-A-B-","B-B-A-A-B-A-A-B-B-B-A-A-B-A-A-B-","BsB-A-A-A-B-A-B-A-B-A-A-A-B-","B-B-B-A-B-B-B-A-B-B-B-A-B-B-","DsD-C-C-D-C-C-C-D-C-C-D-","D-D-D-C-C-C-D-C-C-C-D-D-","DsD-D-C-D-D-D-C-D-D-","D-D-D-C-C-D-C-C-D-D-","FsF-F-E-E-E-F-F-","F-F-F-F-E-F-F-F-","FsF-F-F-F-F-","F-F-F-F-F-F-","FsF-F-F-","F-F-F-F-","FsF-"],Rib:["AtAtApAp","AtAtApAp","AtAtApAp"],Hem:["A-A-ApAp","A-A-ApAp","A-A-ApAp","A-A-ApAp","E-E-E-E-","E-E-EpEp","E-E-EpEp","E-E-EpEp","C-C-C-C-","C-C-CpCp","C-C-CpCp","C-C-CpCp","C-C-CpCp","C-C-CpCp","C-C-CpCp","C-C-CpCp","E-E-E-E-","E-E-EpEp","E-E-EpEp","E-E-EpEp","A-A-A-A-","A-A-ApAp","A-A-ApAp","A-A-ApAp"]},colourways:[{id:"sea-anemone",name:"Sea Anemone",brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",wool:"jamieson-s-of-shetland-spindrift",ballMetres:105,ballGrams:25,part:"1-2",shades:{A:{name:"Port Wine",code:"293",hex:"#382229",source:"library",wool:"jamieson-s-of-shetland-spindrift-293"},B:{name:"Cloud",code:"764",hex:"#b6d2d5",source:"library",wool:"jamieson-s-of-shetland-spindrift-764"},C:{name:"Pacific",code:"763",hex:"#576375",source:"library",wool:"jamieson-s-of-shetland-spindrift-763"},D:{name:"Orchid",code:"547",hex:"#d1c0c0",source:"library",wool:"jamieson-s-of-shetland-spindrift-547"},E:{name:"Gentian",code:"710",hex:"#302f4f",source:"library",wool:"jamieson-s-of-shetland-spindrift-710"},F:{name:"Lilac",code:"620",hex:"#bbb3c4",source:"library",wool:"jamieson-s-of-shetland-spindrift-620"}}},{id:"funky",name:"Funky",brand:"Jamieson & Smith",yarn:"2ply Jumper Weight",url:"https://www.shetlandwoolbrokers.co.uk",wool:"jamieson-smith-2ply-jumper-weight",ballMetres:115,ballGrams:25,part:"1-2",shades:{A:{name:"Dark Purple Mix",code:"FC14",hex:"#443f4d",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc14"},B:{name:"Salmon Pink",code:"9144",hex:"#cb5246",source:"library",wool:"jamieson-smith-2ply-jumper-weight-9144"},C:{name:"Aubergine",code:"134",hex:"#9e4463",source:"library",wool:"jamieson-smith-2ply-jumper-weight-134"},D:{name:"Bright Orange",code:"73",hex:"#d54400",source:"library",wool:"jamieson-smith-2ply-jumper-weight-73"},E:{name:"Dark Red Mix",code:"FC13",hex:"#351818",source:"library",wool:"jamieson-smith-2ply-jumper-weight-fc13"},F:{name:"Bright Turquoise",code:"71",hex:"#4cd9cc",source:"library",wool:"jamieson-smith-2ply-jumper-weight-71"}}},{id:"heddery-hills",name:"Heddery Hills",brand:"Uradale Yarns",yarn:"2ply Jumper Weight",url:"https://www.uradale.com",wool:"uradale-yarns-2ply-jumper-weight",ballMetres:86,ballGrams:25,part:"3-4",shades:{A:{name:"Clover Heath",hex:"#6eaf89",source:"library",wool:"uradale-yarns-2ply-jumper-weight-clover-heath"},B:{name:"Sea Pink Heath",hex:"#edbee0",source:"library",wool:"uradale-yarns-2ply-jumper-weight-sea-pink-heath"},C:{name:"Meadowsweet",hex:"#fdde9a",source:"library",wool:"uradale-yarns-2ply-jumper-weight-meadowsweet"},D:{name:"Moss",hex:"#d1d67c",source:"library",wool:"uradale-yarns-2ply-jumper-weight-moss"}}},{id:"nostalgia",name:"Nostalgia",brand:"Foula Wool",yarn:"2ply",url:"https://www.foulawool.co.uk",ballMetres:89,ballGrams:25,part:"3-4",shades:{A:{name:"Shetland Black",hex:"#2e2a28",source:"approximate"},B:{name:"Grey",hex:"#8d8b86",source:"approximate"},C:{name:"Natural White",hex:"#efe9dd",source:"approximate"},D:{name:"Moiget",hex:"#c8a35e",source:"approximate"}}}],printings:{"3-4":{Body:["AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA","AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA","BAAAAABBAAAABAAABAAABAAAABBAAAAA","BBAABAABBAABBBABBBABBBAABBAABAAB","ABBAAAAABBAABABABABABAABBAAAAABB","AABBAABAABBAABBBABBBAABBAABAABBA","CCACCAAAAACCAACACACAACCAAAAACCAC","CCCACCAACAACCAACCCAACCAACAACCACC","CCCAACCAAAAACCAACAACCAAAAACCAACC","CCAAAACCAACAACCAAACCAACAACCAAAAC","AABBBAABBAAAAABBABBAAAAABBAABBBA","ABBBBBAABBAABAABBBAABAABBAABBBBB","ABBBBBAAABBAAAAABAAAAABBAAABBBBB","AABBBAAAAABBAABAAABAABBAAAAABBBA","DDAAADDDAAADDAAAAAAADDAAADDDAAAD","DDDADDDDDAAADDAADAADDAAADDDDDADD","DDDADDDDDAAAADDAAADDAAAADDDDDADD","DDAAADDDAAAAAADDADDAAAAAADDDAAAD","AACCCAAACCCAAAACCCAAAACCCAAACCCA","ACCCCCACCCCCAAAACAAAACCCCCACCCCC","ACCCCCACCCCCAAAACAAAACCCCCACCCCC","AACCCAAACCCAAAACCCAAAACCCAAACCCA","DDAAADDDAAAAAADDADDAAAAAADDDAAAD","DDDADDDDDAAAADDAAADDAAAADDDDDADD","DDDADDDDDAAADDAADAADDAAADDDDDADD","DDAAADDDAAADDAAAAAAADDAAADDDAAAD","AABBBAAAAABBAABAAABAABBAAAAABBBA","ABBBBBAAABBAAAAABAAAAABBAAABBBBB","ABBBBBAABBAABAABBBAABAABBAABBBBB","AABBBAABBAAAAABBABBAAAAABBAABBBA","CCAAAACCAACAACCAAACCAACAACCAAAAC","CCCAACCAAAAACCAACAACCAAAAACCAACC","CCCACCAACAACCAACCCAACCAACAACCACC","CCACCAAAAACCAACCCCCAACCAAAAACCAC","AABBAABAABBAABBBABBBAABBAABAABBA","ABBAAAAABBAABBBAAABBBAABBAAAAABB","BBAABAABBAABBBABABABBBAABBAABAAB","DAAAAADDAADDDAAADAAADDDAADDAAAAA","AADAADDAADDDADADDDADADDDAADDAADA","AAAADDAADDDAAADDADDAAADDDAADDAAA"],Crown:["AADDAADDDADADDAAADDADADDDAADDA","DDDAADDDAAADDADADADDAAADDDAADD","BAABBBABABBAAABAAABBABABBBAA","AABBBAAABBABABBBABABBAAABBBA","ABBABABBAAABBABBAAABBABABB","ACAAACCACACCAAACCACACCAAAC","ACACCAAACCACACACCAAACCAC","ACCCACACCAAACAAACCACACCC","ABAAABBABABBBABABBAAAB","ABBABBAAABBABBAAABBABB","ABBBABABBAAABBABABBB","AADAAADDADADADDAAADA","AADADDAAADAAADDADA","AADDDADADDDADADDDA","AADAAADDADDAAADA","AADDADDAAADDADDA","AABBBABABABBBA","AAABAAABAAABAA","AABBABBBABBA","AAACCCACCCAA","AAACAAACAA","AAACCACCAA","AAABBBAA","AAAABAAA","AAAAAA","AAAAAA","AAAA","AAAA","AA"],Rib:["BBBB","BBBB","BBBB"],Hem:["BBBB","BBBB","BBBB","BBBB","CCCC","CCCC","CCCC","CCCC","DDDD","DDDD","DDDD","DDDD","DDDD","DDDD","DDDD","DDDD","CCCC","CCCC","CCCC","CCCC","BBBB","BBBB","BBBB","BBBB"]}}};const N3=[Gt,$t,jt,It,Rt,Pt,Tt,Ht,Wt,Nt,Ut,_t,Jt],U0=e=>{const n=N3.find(o=>o.year===e);if(!n)throw new Error(`no Wool Week hat for ${e}`);return n},i2=16,U3=Array.from({length:2*i2+1},(e,n)=>i2+1-Math.abs(n-i2)),Kt=U3.reduce((e,n)=>e+n,0),_3=e=>Float64Array.from({length:e+1},(n,o)=>o/e),J3=(e,n)=>{const o=n.length,t=e.length-1,s=new Float64Array(o+1);let a=!1;for(let c=0;c<o;c++)s[c+1]=s[c]+(n[c]?0:1),n[c]&&(a=!0);if(s[o]!==t)throw new Error(`a round of ${o} with ${o-s[o]} made does not follow one of ${t}`);if(!a)return e;const L=c=>{const l=Math.floor(c/t),h=c-l*t,d=Math.min(t-1,Math.floor(h));return e[d]+(h-d)*(e[d+1]-e[d])+l},r=c=>{const l=Math.floor(c/o);return s[c-l*o]+l*t},i=new Float64Array(o+1);for(let c=0;c<=o;c++){let l=0;for(let h=-i2;h<=i2;h++)l+=U3[h+i2]*r(c+h);i[c]=L(l/Kt)}return i};var a5={sectors:48,stepCm:.5,sizes:JSON.parse('{"xs":{"chestCm":86,"room":[[92,92,92,92,92,92,92,92,92,92,92,91,92,92,92,92,92,92,92,92,92,92,92,92,92],[1,1,2,3,4,4,4,4,3,2,2,3,4,4,5,5,5,4,4,4,3,3,2,2,2],[3,3,4,5,5,6,6,5,5,4,4,4,4,5,6,6,6,6,6,5,5,5,5,4,4],[3,3,3,4,6,6,6,6,5,5,3,3,4,5,6,6,6,6,5,6,6,5,4,5,4],[2,3,4,5,6,7,7,6,6,4,4,3,3,4,5,6,6,6,5,6,6,6,6,4,5],[2,2,3,4,5,7,8,8,6,5,4,4,3,4,5,7,6,6,6,6,7,6,5,5,4],[2,2,3,4,6,7,8,8,7,6,4,3,3,4,5,6,7,6,6,7,7,8,7,5,5],[2,3,3,5,6,8,8,8,7,5,4,3,4,4,5,6,6,7,7,6,7,7,6,6,5],[2,2,3,4,6,7,9,8,7,6,5,4,3,4,4,6,8,7,7,7,7,6,6,5,5],[3,4,4,4,5,7,8,9,8,6,4,3,3,3,6,7,8,9,7,7,5,6,6,5,5],[2,1,3,5,7,7,8,8,8,7,5,3,3,4,5,7,8,8,8,6,6,5,5,5,5],[2,2,3,3,5,7,9,9,9,6,5,4,3,4,5,8,9,8,7,6,5,5,5,6,5],[2,3,3,5,6,7,7,9,8,8,5,4,3,3,6,8,9,8,6,5,6,6,6,5,5],[2,2,3,4,4,5,7,9,9,7,5,4,4,5,6,8,8,8,5,5,4,5,5,5,5],[1,2,3,3,4,5,8,8,9,7,6,4,3,4,7,8,8,7,6,5,5,5,4,5,5],[1,1,1,3,5,6,8,9,8,8,6,5,4,5,6,8,8,6,5,4,4,4,6,5,5],[0,1,2,3,3,5,8,9,9,6,6,4,4,5,7,10,9,7,4,3,4,5,4,5,6],[1,1,2,2,4,5,7,8,9,7,5,4,4,5,8,9,8,5,4,4,4,4,4,4,4],[2,2,3,2,0,2,5,10,9,9,5,4,3,5,8,9,8,5,2,3,4,5,5,5,4],[2,2,1,2,1,3,4,8,9,7,6,4,4,5,7,9,7,4,2,2,3,4,4,4,5],[1,2,2,2,2,3,5,7,8,7,5,4,3,5,7,8,6,3,1,1,3,3,4,4,3],[1,2,2,1,0,2,5,7,9,8,6,3,5,5,8,8,6,2,0,1,3,4,4,4,4],[2,2,2,2,0,0,3,7,10,9,7,4,4,6,7,7,6,3,1,0,1,3,4,3,4],[1,1,1,0,-1,-1,2,7,11,8,6,4,4,5,7,8,5,2,0,0,2,3,4,4,3],[2,2,1,0,-1,-2,2,7,9,9,6,4,4,6,7,7,4,1,-1,1,1,3,3,3,4],[1,1,2,2,-1,-2,0,4,10,9,6,3,4,5,7,5,3,1,0,-1,1,2,3,4,4],[1,1,1,0,-1,-2,0,5,9,8,6,4,4,5,5,5,2,0,-1,0,1,2,3,4,3],[0,0,-1,-1,-1,-2,1,4,8,7,6,4,4,5,5,4,2,0,-1,-1,0,3,4,4,4],[1,1,0,-1,-2,-2,0,4,7,7,5,4,4,5,6,4,2,0,-1,0,2,2,3,3,4],[0,-1,-1,-1,-1,-2,0,3,7,7,5,3,4,5,5,4,2,0,0,1,1,2,3,4,4],[-1,0,0,-1,-1,-2,0,3,7,6,5,3,3,4,4,2,1,0,0,0,2,3,3,4,4],[-1,-1,-1,-1,-1,-2,0,2,6,6,4,3,4,4,3,2,1,0,0,1,1,2,3,3,3],[-1,-1,-2,-1,-2,-1,0,2,5,4,4,3,4,4,4,2,1,-1,0,1,2,3,3,3,3],[-1,-2,-1,-1,-1,-2,0,3,6,4,3,2,3,3,3,2,0,0,1,1,2,2,3,4,4],[-1,-1,-2,-3,-2,-2,1,4,7,6,3,2,2,3,2,1,1,0,1,1,2,3,4,3,3],[-1,-1,-2,-2,-2,-1,2,4,7,5,2,1,2,3,2,1,0,1,0,1,2,2,3,3,3],[-1,-2,-2,-2,-2,-2,0,3,6,4,3,2,3,3,2,0,-1,-1,0,1,2,3,3,3,3],[0,-1,-2,-3,-2,-2,1,3,7,6,4,2,2,3,1,0,0,0,1,1,2,3,3,3,3],[-1,-1,-1,-2,-2,-2,0,4,6,6,4,3,3,3,2,1,-1,0,0,1,2,3,3,3,2],[-2,-1,-2,-1,-1,-1,2,5,9,9,5,3,2,3,1,0,-1,-1,0,2,2,3,3,2,2],[-1,-2,-2,-3,-2,-1,2,6,10,8,5,2,3,4,1,0,-1,0,1,2,3,3,3,3,3],[-1,-2,-3,-3,-2,-1,3,7,12,9,6,3,4,3,2,0,-2,0,1,1,2,3,3,2,2],[-1,-1,-1,-2,-2,-2,1,6,10,9,6,4,4,5,2,0,0,-1,0,2,2,2,2,1,1],[-3,-3,-3,-2,-2,-1,2,6,11,10,7,6,5,5,3,1,0,0,0,1,1,2,1,1,0],[-1,-2,-2,-2,-1,-1,2,6,9,9,7,6,6,4,0,-1,-1,0,0,0,1,1,0,2,2],[-2,-1,-2,-3,-2,-1,1,5,9,9,8,6,6,3,1,0,-1,0,0,1,1,0,1,0,1],[-1,-2,-2,-2,-2,-2,3,7,11,8,6,4,5,4,1,-1,0,1,0,0,0,1,0,1,0],[-2,-2,-2,-2,-2,-1,2,6,10,9,6,5,6,4,1,-1,-1,0,0,0,-1,-1,0,0,1],[-1,-1,-1,-1,-1,-1,1,5,9,7,7,5,5,2,-1,-2,-1,0,0,-1,0,0,0,1,1],[-2,-1,-2,-2,-1,-1,2,4,6,7,6,6,5,2,0,0,0,0,0,-1,-1,-1,1,0,1],[-2,-2,-1,-1,-1,-1,0,3,5,5,5,5,5,3,1,0,0,1,0,0,-1,0,0,1,0],[-2,-2,-1,-1,-2,-2,0,2,5,5,6,7,6,5,1,0,0,0,0,-1,0,0,0,0,1],[-1,-1,-1,-1,-1,-1,0,2,3,5,6,7,7,5,2,0,0,0,0,1,0,0,0,0,-1],[-1,-1,-2,-1,-1,-1,0,2,3,4,3,5,7,5,2,0,0,1,0,0,0,0,0,0,0],[-2,-3,-2,-2,-1,-1,0,2,4,2,2,2,5,5,4,2,1,1,0,0,0,0,0,0,0],[-2,-2,-1,-2,-2,-1,1,4,7,5,3,3,6,5,4,1,1,0,0,0,0,0,0,0,0],[-2,-1,-2,-1,-2,-1,0,3,5,5,6,6,7,6,3,2,1,1,1,0,0,0,0,0,0],[-2,-2,-2,-2,0,-1,1,3,7,8,6,5,6,6,4,1,1,1,0,-1,-1,-1,-1,-1,0],[-2,-2,-1,-1,-1,-1,-1,3,5,7,6,7,9,8,5,3,1,0,0,0,0,0,0,0,-1],[-2,-2,-2,-1,-1,0,0,3,7,8,7,7,7,8,5,3,2,1,0,0,0,0,0,-1,-1],[-2,-2,-2,-2,-2,-2,0,3,7,10,8,8,7,7,5,3,1,1,0,0,0,-1,-1,-1,-2],[-3,-2,-2,-1,-1,-1,-1,2,5,7,7,6,8,7,5,3,1,1,0,-1,-1,0,-1,-2,-1],[-1,-2,-1,-2,-2,-1,-2,1,3,6,5,5,7,8,7,4,2,0,0,0,-1,-1,-1,-1,-2],[-3,-2,-2,-1,-1,-1,-1,2,5,7,6,7,7,9,7,4,1,1,0,0,0,-1,-1,-1,-1],[-2,-2,-2,-2,-1,-2,-1,2,5,8,6,7,9,10,8,4,2,0,-1,0,0,-1,-1,-2,-2],[-1,-2,-2,-2,-3,-2,-2,0,1,4,5,7,9,10,7,5,1,0,0,-1,-1,-1,-2,-1,-1],[-2,-1,-1,-1,-1,-1,-3,-1,1,6,6,6,6,7,6,3,1,0,-1,0,-1,-1,-1,-2,-2],[-1,-1,-1,-1,-1,-1,-2,-1,1,3,3,4,5,6,4,3,1,0,0,0,0,-1,-1,-1,-2],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]]},"s":{"chestCm":96,"room":[[94,94,95,95,95,95,95,95,95,95,95,94,93,93,94,95,95,95,95,95,95,94,94,94,94],[2,2,2,3,4,4,4,3,3,3,2,3,4,5,5,5,5,5,4,3,3,3,2,2,2],[2,3,3,4,5,5,5,5,5,4,4,3,4,5,6,6,6,6,6,6,4,4,4,3,3],[3,3,4,5,6,7,6,6,4,4,3,4,4,4,5,6,7,6,6,5,6,5,4,4,4],[2,3,4,5,5,6,7,6,6,4,4,3,3,5,6,7,7,7,6,6,5,5,5,5,4],[3,3,4,5,6,7,7,7,6,5,4,3,3,3,5,6,7,7,7,7,7,7,6,5,4],[3,3,4,4,6,7,8,8,6,5,3,3,3,4,4,6,7,7,7,7,6,6,5,4,5],[3,3,3,5,6,7,8,7,7,5,4,4,3,3,5,6,7,8,7,7,7,6,6,5,5],[3,3,4,5,7,8,9,8,6,5,4,3,3,3,4,6,7,8,8,7,6,6,6,6,5],[3,3,4,5,6,7,7,8,7,6,4,3,3,4,4,6,8,10,9,7,6,6,5,6,6],[3,3,4,5,6,8,8,8,7,5,5,3,3,3,4,6,9,9,8,7,6,5,6,5,5],[3,4,4,6,7,7,8,7,6,6,4,4,3,3,5,7,8,8,7,6,5,6,6,6,6],[3,3,4,4,6,7,7,7,7,6,5,3,3,3,5,7,9,8,7,6,6,5,5,5,5],[3,3,4,5,6,7,8,8,8,6,5,4,3,4,6,8,9,9,7,5,6,6,5,5,5],[2,2,3,4,5,5,7,8,7,6,4,4,3,4,4,7,8,8,6,6,5,6,6,5,5],[2,2,4,5,5,6,7,7,8,6,6,4,3,3,6,8,9,8,7,5,5,5,6,6,6],[2,3,3,3,5,6,7,8,7,7,5,4,4,4,5,8,9,7,5,5,5,5,5,6,6],[2,3,3,4,5,5,7,7,7,5,4,3,2,4,6,8,8,7,5,4,5,5,5,5,6],[3,3,3,4,4,5,6,7,7,6,5,4,3,3,6,8,7,6,5,5,5,5,6,5,5],[2,3,4,3,3,4,6,7,7,6,5,3,3,4,6,7,7,5,4,4,4,5,4,5,4],[3,3,3,3,2,4,5,8,8,7,4,3,3,4,5,7,7,5,4,4,5,6,5,6,6],[2,2,3,4,3,4,6,8,7,6,4,3,3,4,5,7,6,5,2,4,4,5,6,5,5],[2,3,3,3,3,3,4,7,8,7,5,3,3,4,6,7,6,3,3,2,5,5,5,4,4],[3,3,3,3,1,1,3,7,10,8,5,3,2,3,6,8,7,4,2,2,3,4,5,5,4],[2,3,2,2,0,1,3,7,9,8,6,4,3,4,7,7,7,4,1,1,4,5,5,4,5],[3,2,3,0,0,0,4,7,9,8,5,3,3,4,6,7,6,2,1,1,2,4,4,4,4],[1,2,2,2,0,0,3,6,9,8,5,3,4,5,6,7,5,2,0,0,2,3,4,5,4],[1,1,1,1,0,0,0,5,9,8,6,3,2,5,7,7,5,2,0,0,1,3,4,4,4],[1,1,1,0,0,-2,1,4,8,8,6,3,3,4,5,7,4,2,-1,0,2,3,4,5,5],[1,0,-1,0,-1,-1,1,5,9,8,7,4,3,4,7,7,4,1,0,0,1,3,4,4,4],[0,0,0,-1,-1,-2,0,4,8,8,6,4,3,4,6,6,4,0,-1,1,2,3,4,4,4],[-1,0,0,1,-1,-1,0,3,8,8,6,3,3,5,5,5,3,1,0,0,1,3,3,4,4],[-2,-1,-1,-1,-1,-2,0,3,8,9,7,4,3,4,6,6,4,2,0,0,2,3,4,4,4],[0,-1,-1,-1,-2,-2,0,4,7,7,6,3,3,4,5,6,3,1,0,1,1,2,3,4,4],[-1,-1,-2,-2,-2,-2,1,2,7,6,5,3,3,4,5,5,2,0,0,0,2,3,4,4,4],[-1,-1,-2,-2,-1,-2,0,3,6,6,5,2,3,4,5,4,2,1,0,1,2,3,4,4,4],[-1,-2,-1,-3,-2,-2,0,3,7,6,4,2,2,3,5,4,3,1,0,1,2,2,3,3,4],[-1,-1,-2,-1,-2,-2,1,4,8,7,6,2,3,4,5,4,1,0,0,1,2,3,4,4,3],[-2,-2,-2,-2,-2,-1,1,4,8,7,4,2,3,3,3,2,0,-1,1,1,2,4,4,3,3],[0,-1,-2,-3,-2,-3,1,4,8,7,5,3,2,4,3,1,-1,0,0,2,2,3,3,3,4],[0,-1,-2,-3,-2,-2,0,3,8,7,5,2,4,4,4,1,0,-1,0,1,3,3,4,4,3],[-2,-2,-2,-2,-2,-1,1,5,7,7,5,3,3,4,3,1,0,0,1,2,3,4,3,2,1],[-2,-2,-3,-2,-2,-1,2,5,9,7,4,2,2,4,3,1,0,-1,1,2,2,3,3,3,3],[-2,-2,-2,-3,-2,-1,1,4,8,8,6,3,3,3,3,1,-1,0,0,2,3,3,3,1,1],[-1,-2,-2,-3,-2,-2,2,6,9,8,5,3,4,4,4,1,0,-1,1,1,2,3,1,1,1],[-2,-2,-2,-2,-2,-1,2,6,10,8,5,3,4,6,5,2,1,0,1,2,1,1,1,2,1],[-2,-2,-3,-2,-2,-2,2,5,9,8,5,5,5,5,2,0,-1,0,0,0,1,0,1,0,1],[-1,-1,-2,-3,-3,-2,1,5,8,7,4,4,6,7,3,0,-2,-1,0,0,0,0,0,1,0],[-2,-2,-2,-2,-1,-1,1,5,7,8,5,5,5,6,4,2,0,0,0,0,0,0,-1,0,0],[-1,-2,-1,-2,-2,-1,0,3,6,8,7,6,5,7,4,1,0,0,0,0,-1,0,0,0,1],[-3,-2,-2,-2,-2,-2,0,3,7,8,5,5,5,5,1,0,-1,1,0,-1,-1,-1,0,0,0],[-2,-2,-2,-2,-2,-1,1,5,9,8,6,4,3,4,1,0,0,0,0,-1,-1,-1,-1,0,0],[-1,-1,-1,-1,-1,-2,0,4,7,9,6,6,5,5,3,3,1,1,-1,-1,-1,-1,0,1,1],[-3,-3,-3,-2,-2,-1,0,2,5,6,5,6,5,5,2,1,0,0,0,-1,-1,-1,0,0,1],[-1,-1,-1,-2,-1,-2,-1,1,3,5,4,4,4,5,4,2,1,0,0,-1,-1,-1,-1,0,-1],[-2,-2,-2,-1,-2,-1,-2,0,1,4,4,5,4,5,3,3,2,1,0,-1,-1,-1,0,0,1],[-2,-2,-2,-2,-2,-2,-2,-1,0,4,4,6,5,6,3,3,1,1,0,0,-1,0,0,0,1],[-2,-3,-2,-1,-1,-1,-2,0,2,6,6,6,4,4,4,2,2,1,0,-1,-1,-1,0,0,0],[-2,-1,-2,-2,-2,-1,-2,1,3,7,6,7,5,5,4,4,3,2,0,1,0,0,-1,0,0],[-2,-2,-1,-2,-1,-1,-1,1,3,8,7,7,5,8,5,6,1,1,0,0,0,-1,0,0,0],[-3,-2,-2,-1,-1,-1,-2,0,3,7,5,6,5,7,7,6,2,1,0,-1,-1,0,0,0,-1],[-2,-2,-1,-1,-1,-2,-3,-1,1,6,6,6,4,6,6,5,3,0,-1,0,0,-1,-1,-1,-1],[-2,-3,-3,-2,-2,-1,-2,0,0,5,5,6,4,6,5,4,2,1,0,0,0,0,0,0,0],[-2,-1,-2,-2,-1,-1,-2,-1,2,8,7,6,4,5,6,5,2,0,0,0,0,0,0,-1,0],[-2,-2,-1,-1,-2,-2,-3,0,4,10,9,8,5,6,6,5,3,1,0,0,0,-1,-1,-1,-1],[-1,-1,-2,-2,-2,-1,-3,2,5,12,9,8,4,7,7,5,2,1,0,0,-1,0,-1,-1,-2],[-2,-3,-2,-2,-2,-2,-1,2,6,12,10,9,6,9,7,6,2,0,-1,-1,0,0,-1,-1,-1],[-2,-1,-1,-2,-1,-1,-2,3,8,15,11,10,8,11,9,7,2,0,0,0,-1,-1,-1,-1,-1],[-1,-1,-1,0,-1,-2,-1,3,6,10,8,8,6,7,6,4,2,1,0,0,0,-1,0,-1,-1]]},"m":{"chestCm":106,"room":[[97,97,97,97,98,98,98,97,97,97,97,97,97,98,98,98,98,98,97,97,97,96,96,96,96],[2,2,3,3,3,3,3,4,4,4,3,4,4,4,5,5,4,4,4,3,2,2,1,0,0],[3,4,4,4,4,5,6,5,5,4,5,5,6,6,6,6,7,6,6,5,3,2,1,1,0],[4,3,3,5,6,6,5,6,5,4,4,4,5,6,6,7,7,7,6,5,4,3,2,1,2],[2,3,4,5,5,5,6,6,5,5,4,4,4,5,6,7,7,8,7,5,5,3,3,2,2],[3,3,4,4,5,6,7,6,5,4,3,3,4,5,6,7,8,7,7,7,5,5,3,3,2],[3,4,4,5,5,6,7,7,7,5,4,3,3,4,5,6,7,8,7,7,6,5,4,4,4],[3,3,4,4,5,7,7,7,6,5,4,4,3,3,5,7,8,8,8,7,6,5,5,4,3],[3,3,3,4,6,6,7,7,6,5,4,3,3,4,5,6,7,8,8,7,7,6,5,5,5],[3,3,3,4,6,8,8,7,5,4,4,3,3,3,4,6,8,9,9,8,7,6,6,4,4],[3,3,4,5,6,7,7,7,6,5,4,3,3,3,4,5,7,8,9,8,7,6,5,5,5],[2,2,4,5,6,7,7,6,5,5,4,4,3,3,4,7,8,9,9,9,7,6,5,5,4],[3,3,3,5,7,7,7,6,5,4,4,4,3,4,5,6,8,9,9,8,7,6,5,4,5],[3,3,3,4,5,7,7,6,6,5,5,3,3,3,4,6,9,10,9,9,8,6,5,5,4],[2,3,3,4,6,7,7,6,5,5,4,4,3,3,4,7,8,9,9,8,6,6,5,4,5],[2,2,3,4,5,5,6,6,6,5,4,4,3,3,5,6,8,9,10,8,8,6,5,5,4],[3,3,4,4,5,6,5,5,5,5,5,4,4,4,4,7,8,10,9,8,6,5,5,4,5],[3,2,3,5,5,5,5,5,5,5,5,4,3,3,5,7,9,9,8,7,7,6,5,5,5],[3,3,3,3,4,3,5,5,6,6,5,4,4,4,5,7,9,10,9,7,6,5,5,5,4],[3,3,4,3,3,5,4,5,5,5,4,4,4,4,5,7,9,8,7,8,6,6,5,5,5],[2,3,3,4,3,2,3,5,5,5,5,5,4,4,5,6,7,8,8,7,6,6,6,5,5],[3,4,4,4,3,3,3,4,5,5,5,4,4,4,5,6,8,8,7,7,7,6,5,5,5],[3,3,3,3,2,2,3,4,6,6,5,4,4,3,4,7,7,7,7,6,6,6,5,6,5],[2,2,4,4,4,2,2,4,5,6,6,5,4,4,5,6,7,7,5,5,6,6,6,4,5],[2,2,2,3,3,3,2,2,5,6,6,5,4,4,5,6,7,6,6,6,6,6,6,5,4],[2,3,3,2,1,0,2,4,5,6,6,5,4,4,5,6,6,6,5,5,6,7,5,5,5],[3,2,2,2,2,1,2,3,5,6,6,5,4,4,4,6,6,5,4,4,5,6,6,4,4],[1,2,2,2,1,1,1,2,5,6,6,5,4,4,5,6,7,5,4,4,5,5,5,5,4],[1,1,2,2,1,0,0,3,4,6,6,5,4,4,5,6,7,5,3,2,4,5,6,5,4],[1,2,2,2,2,1,0,1,4,6,5,5,4,3,5,6,7,6,3,2,3,4,5,4,5],[1,0,1,1,1,0,0,1,3,5,6,5,4,4,5,7,7,5,3,2,3,5,4,5,4],[0,1,0,1,1,1,-1,-1,2,4,6,5,4,4,5,7,8,5,3,1,3,4,5,4,4],[0,0,0,0,0,-1,0,1,2,4,4,4,4,4,5,6,7,4,2,1,2,4,4,5,4],[0,0,0,0,0,0,-1,0,2,5,6,5,3,3,5,7,6,4,1,1,2,3,5,4,4],[-1,-1,-1,-1,0,0,-1,-1,1,4,5,5,3,3,5,5,7,4,3,1,2,4,4,4,4],[0,-1,-1,0,-1,-1,-1,0,1,3,5,4,4,2,4,6,6,4,1,1,2,3,4,4,4],[-1,-1,0,-1,0,-1,-2,-2,1,3,5,5,3,4,4,6,6,3,1,0,1,3,3,4,4],[0,0,-2,-2,-2,-2,-1,-1,0,3,4,4,4,3,5,6,5,3,0,0,1,3,4,4,4],[0,-1,-1,-2,-2,-1,-1,-1,1,4,5,4,2,2,4,6,5,3,1,1,2,3,4,4,4],[0,0,-2,-2,-2,-1,-2,-1,1,3,5,4,2,3,4,5,4,3,1,1,2,2,3,4,4],[-2,-1,-1,-1,-1,-2,-2,-1,1,4,5,4,3,2,3,5,4,2,1,0,1,3,4,3,3],[0,-1,-1,-2,-3,-2,-1,-2,0,2,5,4,3,2,4,4,3,0,0,1,2,3,3,4,3],[-1,-1,-2,-3,-2,-2,-2,-1,0,3,5,5,2,2,3,4,3,1,0,1,3,3,4,3,4],[0,-1,-1,-1,-3,-2,-2,-1,0,3,4,3,2,2,3,3,2,1,0,1,2,3,3,3,3],[-1,-1,-2,-3,-2,-2,-1,-1,1,3,5,4,2,1,2,3,1,0,-1,0,2,3,4,3,2],[-1,-1,-2,-2,-2,-2,-1,-1,1,3,4,3,2,2,2,2,1,0,0,1,2,3,3,2,2],[-2,-2,-1,-2,-3,-2,-2,0,0,3,5,5,3,2,2,3,1,0,0,1,3,3,2,2,2],[-1,0,-1,-2,-3,-2,-1,-1,2,4,6,4,2,2,3,3,2,0,0,1,1,3,3,1,1],[0,-1,-1,-2,-2,-3,-2,0,1,2,3,3,2,1,1,2,0,0,0,1,2,2,1,2,1],[-2,-1,-2,-2,-3,-2,-1,-1,2,4,5,4,2,2,2,2,0,-1,-1,1,2,1,1,0,-1],[-1,-2,-2,-2,-2,-2,-2,0,2,5,7,5,3,1,2,2,1,0,-1,1,0,1,-1,-1,-1],[-2,-2,-1,-2,-2,-3,-2,-1,1,5,6,5,3,2,1,1,0,0,0,-1,0,0,0,0,0],[-2,-1,-2,-1,-2,-2,-3,-1,1,3,5,5,2,2,1,2,0,0,-1,-1,-1,-2,-2,-1,-1],[-1,-1,-1,-2,-2,-2,-1,-1,1,3,5,5,3,2,2,1,1,0,-1,-1,-2,-2,-1,-1,0],[-2,-2,-2,-2,-2,-2,-2,-2,-1,1,5,5,5,2,1,2,1,0,0,-1,-2,-2,-2,0,0],[-1,-2,0,-1,-1,-2,-2,-3,-2,0,4,7,5,3,2,1,1,1,0,-1,-1,-2,-1,-1,0],[-2,-1,-2,-1,-1,-2,-2,-3,-1,2,6,7,6,3,1,1,1,0,-1,-1,-3,-2,-2,-1,-1],[-2,-2,-2,-1,-2,-2,-2,-2,0,3,8,8,6,2,2,1,1,2,0,-2,-2,-2,-1,0,1],[-2,-2,-2,-2,-2,-1,-2,-2,-2,1,6,8,6,3,1,2,3,2,1,-1,-2,-2,-1,-1,-1],[-1,-2,-1,-2,-1,-2,-1,-2,-1,3,7,10,7,4,2,3,5,3,1,-1,-2,-2,-1,0,0],[-3,-2,-2,-1,-1,-1,-2,-2,-2,0,4,7,6,3,2,3,4,3,1,-1,-1,-1,0,0,0],[-1,-1,-1,-1,-2,-2,-2,-2,-2,0,2,6,5,4,2,4,4,3,1,-1,-2,-1,-1,0,1],[-2,-2,-2,-2,-1,-1,-1,-1,-1,1,3,6,5,3,3,4,5,3,1,-1,-1,-1,0,0,0],[-3,-3,-2,-2,-2,-2,-2,-2,-2,1,4,7,6,4,3,5,5,3,1,0,-1,0,-1,0,0],[-1,-1,-2,-2,-2,-2,-1,-1,-1,1,5,8,5,4,4,5,5,3,0,-1,0,-1,0,0,0],[-2,-3,-2,-1,-1,-1,-2,-2,-2,1,5,8,7,5,4,5,6,2,1,-1,-1,0,0,-1,-1],[-2,-1,-2,-2,-2,-2,-2,-2,-2,0,2,5,5,4,5,7,7,3,1,0,0,-1,-1,0,0],[-2,-2,-2,-3,-2,-1,-1,-1,0,3,7,9,7,5,5,7,7,5,1,0,0,0,0,-1,-1],[-2,-2,-3,-2,-2,-2,-1,-1,0,4,9,12,9,6,6,9,8,4,1,-1,0,0,-1,0,0]]},"l":{"chestCm":116,"room":[[100,100,100,100,100,100,100,100,100,100,100,101,101,101,100,100,99,99,99,99,98,98,98,98,98],[2,3,3,4,4,4,3,3,3,3,4,5,6,6,5,3,3,1,0,-1,-1,-2,-3,-3,-3],[4,4,4,4,5,4,4,4,4,4,5,6,9,9,8,6,3,2,1,-1,-2,-3,-3,-3,-3],[4,3,5,5,4,4,5,5,5,5,6,7,8,9,8,6,5,3,1,0,-1,-1,-2,-3,-3],[4,5,4,5,5,5,5,5,5,5,5,7,9,9,9,7,5,3,2,0,0,-2,-2,-2,-2],[3,4,5,4,4,5,5,5,5,5,5,7,9,10,9,8,5,4,2,1,0,0,-1,-1,-2],[5,4,4,5,5,4,5,6,6,4,4,6,9,11,10,8,7,5,3,2,0,0,0,-1,0],[4,4,5,5,5,5,5,5,5,5,4,4,6,9,10,9,7,5,3,2,1,0,-1,0,-1],[5,5,5,5,4,5,5,5,5,4,4,4,6,9,10,9,7,6,5,3,2,1,1,-1,0],[4,4,5,4,5,4,5,5,5,5,3,3,5,7,9,10,9,7,5,4,3,2,1,1,1],[5,5,5,4,4,4,4,5,5,4,4,4,3,6,8,9,9,8,6,4,3,2,2,1,1],[4,5,4,5,4,5,5,5,4,5,4,2,3,4,7,9,9,8,7,5,4,3,2,2,1],[5,4,5,4,4,4,4,4,5,5,4,3,2,4,6,9,10,9,7,6,5,4,3,3,2],[3,4,4,4,4,4,5,5,5,5,4,3,2,3,6,8,9,9,8,7,5,5,4,3,4],[4,4,3,3,3,3,3,4,5,5,4,3,1,2,4,7,9,9,8,7,6,5,4,4,4],[4,4,4,4,3,4,4,4,5,5,5,3,2,1,4,7,9,9,9,7,6,5,5,4,4],[4,4,3,3,4,3,3,4,4,5,5,3,1,1,3,6,9,10,8,8,7,6,5,5,4],[3,3,3,3,3,3,3,4,5,6,5,3,2,1,3,6,8,8,9,8,7,6,5,4,4],[3,3,3,4,3,3,2,3,4,5,5,4,1,1,3,6,8,10,9,8,7,6,5,5,5],[3,3,4,3,3,2,3,3,5,5,5,3,2,2,2,5,8,9,9,9,7,6,6,5,5],[3,3,3,3,2,2,2,3,5,6,5,4,2,0,3,6,8,9,10,8,8,6,5,5,4],[3,3,3,3,3,2,2,3,4,5,5,3,1,1,2,5,8,9,9,9,7,6,6,5,5],[3,3,3,3,2,2,3,4,5,5,5,3,2,1,3,5,8,9,9,8,8,7,5,5,5],[3,3,3,3,3,2,3,4,5,5,4,3,1,1,3,6,8,9,9,8,7,6,6,6,6],[3,3,3,2,2,3,3,4,5,5,3,2,2,2,3,6,8,10,8,8,7,6,5,5,5],[3,3,3,2,2,2,4,5,5,4,4,3,2,2,3,5,8,9,10,9,7,6,5,4,4],[3,3,3,3,2,2,3,5,5,5,4,3,2,2,3,5,8,9,9,8,7,6,6,6,5],[3,3,2,2,2,3,4,4,5,4,4,3,3,2,3,6,8,9,8,8,7,7,5,5,5],[3,3,3,2,2,2,3,4,5,5,4,4,3,3,5,7,8,9,8,7,6,5,5,4,5],[2,2,2,2,2,3,3,4,4,5,5,4,4,4,4,6,8,8,8,7,7,6,5,5,4],[3,3,2,2,2,2,3,4,4,4,4,4,4,4,4,6,8,9,9,8,6,6,5,4,5],[2,1,1,1,1,3,3,4,5,5,5,5,3,3,5,6,8,8,7,6,6,5,5,5,4],[2,3,2,2,2,1,3,3,5,6,5,4,4,3,5,6,8,8,7,6,6,6,5,4,4],[2,1,1,1,2,2,2,4,4,5,5,4,3,4,4,7,8,7,6,5,6,5,5,4,4],[1,2,1,1,1,2,2,3,5,5,5,4,4,3,5,7,8,8,6,5,5,5,4,4,3],[2,1,2,1,1,1,2,2,3,5,5,5,3,4,5,6,8,7,6,5,5,5,5,3,3],[1,1,0,1,1,2,1,2,4,5,6,4,4,3,4,6,8,7,6,4,4,5,4,4,3],[0,0,1,1,1,0,0,1,3,5,5,5,4,4,5,7,8,8,5,4,4,3,4,3,3],[2,1,0,0,0,0,0,0,2,5,6,5,3,3,4,7,8,7,5,3,3,4,3,3,3],[0,0,0,0,1,0,1,1,3,4,5,4,4,3,5,7,9,7,4,2,2,4,4,3,3],[-1,0,0,0,0,1,-1,0,2,3,4,4,3,4,5,7,8,6,4,2,3,3,4,4,3],[1,0,0,0,0,-1,0,0,1,4,5,4,4,3,5,7,7,7,3,3,2,3,3,3,3],[1,1,0,0,-1,0,-1,-1,0,3,4,5,3,3,5,6,8,5,3,1,2,3,3,3,4],[0,0,-1,-1,-1,-1,-2,-1,0,2,4,4,3,3,4,7,7,5,2,1,2,3,3,3,2],[0,0,0,-1,-1,-1,-1,-1,1,2,4,4,4,3,5,7,8,4,2,1,1,2,4,4,4],[0,0,-1,-1,0,-1,-1,-1,0,2,3,3,3,2,5,7,8,5,2,0,2,3,3,3,3],[-2,-1,-1,-1,-2,-1,-1,-1,0,2,3,4,2,3,4,6,7,4,2,1,2,3,3,3,3],[0,-1,-1,-1,-1,-1,-1,-1,-1,0,2,3,3,2,5,6,7,4,2,0,2,4,3,3,3],[0,-1,-1,-2,0,-1,-1,-2,-2,1,2,2,2,2,4,6,8,4,1,1,2,2,4,3,3],[0,0,-1,-1,-2,-1,-2,-1,-1,0,3,3,2,2,4,6,6,3,1,1,2,4,3,3,2],[-2,-1,-1,-1,-1,-1,-1,-2,-1,0,2,2,2,2,4,6,6,3,2,0,2,2,3,3,3],[-2,-2,-1,-1,-1,-1,-1,-1,-1,0,1,2,2,1,3,4,5,3,1,1,3,3,3,2,2],[-1,-1,-1,0,-1,-2,-2,-2,-1,0,2,2,2,2,3,5,5,2,1,1,2,3,2,2,1],[0,-1,-2,-2,-1,-1,-1,-1,-1,0,1,1,1,1,3,4,4,2,1,1,2,3,3,2,2],[-2,-1,-1,-1,-1,-1,-1,-2,-2,-2,0,1,1,1,2,3,3,2,1,1,2,3,2,1,0],[0,-1,0,-1,-2,-1,-1,-2,-1,0,2,2,1,0,1,2,3,1,0,0,2,2,1,1,0],[-2,-1,-1,-1,-1,-2,-2,-1,0,0,1,0,0,0,2,2,1,0,0,0,0,0,0,-1,0],[-2,-2,-1,-1,-1,-2,-2,-2,-1,0,0,1,1,0,0,1,1,0,-1,0,0,-1,-2,-1,-2],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,0,1,0,1,1,1,0,-1,-2,-2,-2,-2,-2,-2,-1],[-2,-2,-1,-1,-2,-2,-2,-1,-1,1,2,1,1,0,0,0,-1,-1,-2,-2,-3,-3,-2,-1,-1],[-1,-1,-1,0,-1,-1,-1,-2,0,1,3,2,1,0,0,0,-1,-2,-2,-3,-3,-3,-2,-2,0],[-1,0,-1,-1,-1,-2,-2,-2,0,1,3,2,1,0,-1,-1,-2,-1,-1,-2,-4,-4,-3,-1,0],[-1,-1,-1,-1,-1,-1,-1,0,0,2,2,2,0,-1,-2,-2,-1,-1,-2,-3,-3,-3,-1,0,0],[-2,-2,0,0,0,-1,-1,-1,0,1,2,1,0,0,-1,-1,-1,0,-1,-2,-3,-2,-2,-1,-1],[-2,-1,-1,0,-1,-1,-2,-1,0,1,1,2,1,0,-1,0,0,0,0,-2,-2,-3,-1,-1,0],[-1,-1,0,0,0,-1,-1,-1,0,1,2,2,2,0,0,0,2,2,0,-1,-2,-1,-1,0,0],[-1,-1,-1,-1,-1,-1,-1,0,0,2,3,3,2,-1,-1,0,3,3,2,0,-2,-1,-1,0,0],[-2,-2,-1,-1,-1,-1,-1,-2,-1,1,3,4,2,1,0,0,3,3,1,-1,-1,-1,0,0,0],[-2,-1,-1,-1,-1,-1,-1,-1,0,0,2,3,3,1,0,2,3,3,2,-1,-1,-1,0,0,0]]},"xl":{"chestCm":126,"room":[[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,99,99,99,98,98,98,98,98,98],[2,2,3,3,4,4,3,3,3,3,4,4,5,5,4,3,2,1,-1,-1,-2,-2,-2,-2,-2],[4,4,4,5,5,4,5,5,5,5,5,6,6,6,6,4,3,1,1,-1,-2,-3,-3,-3,-3],[4,4,5,5,5,5,4,4,4,5,5,6,7,7,6,5,4,3,1,0,-1,-2,-3,-2,-2],[4,4,4,5,5,5,5,4,5,5,6,7,7,7,6,5,4,2,1,0,-1,-2,-2,-3,-3],[4,5,5,5,4,4,5,5,5,5,7,7,7,6,6,5,4,4,2,0,-1,-1,-1,-2,-2],[4,4,5,4,5,5,4,5,4,5,6,8,8,8,6,6,5,3,2,1,0,-1,-2,-1,-1],[4,5,5,6,5,4,4,4,5,5,6,8,8,7,6,6,5,4,2,1,1,0,0,-1,-1],[4,4,5,5,4,5,5,5,5,6,6,7,8,7,7,5,5,4,3,2,0,0,0,0,0],[5,5,5,4,5,4,5,5,4,4,6,7,8,8,7,7,6,4,4,2,2,1,0,0,0],[4,4,4,5,4,5,5,5,5,4,5,6,8,8,7,6,5,5,3,3,2,2,1,1,0],[5,5,5,4,4,4,5,5,4,4,4,6,8,8,8,6,6,6,4,3,2,2,2,1,1],[5,4,4,5,5,5,4,4,5,4,4,5,7,8,8,8,7,6,5,4,3,2,2,1,2],[4,5,5,4,4,4,5,5,4,4,4,4,6,7,7,7,7,6,6,5,4,3,2,3,2],[5,5,4,4,4,4,4,4,5,5,4,4,5,5,7,8,8,7,6,5,4,4,3,2,3],[5,4,5,4,4,4,4,5,4,4,4,4,3,5,6,7,7,7,6,5,5,4,3,3,2],[4,5,4,4,4,4,4,4,5,5,4,3,3,5,6,7,8,8,7,7,5,4,4,4,4],[4,4,4,4,3,3,3,4,4,4,3,3,2,4,6,8,8,8,8,6,5,4,4,4,4],[4,4,4,4,4,4,4,3,4,4,3,2,2,3,5,7,8,8,8,8,7,5,4,3,3],[4,4,4,4,3,2,3,4,5,4,4,2,2,3,5,7,8,9,8,7,6,6,5,4,4],[4,4,4,3,3,3,3,4,4,4,3,2,1,2,4,6,8,8,8,8,7,5,5,5,5],[4,4,3,4,3,3,3,4,5,5,4,3,2,3,4,7,7,9,9,8,7,6,5,5,4],[4,4,4,3,3,3,3,4,4,5,4,2,2,2,4,5,8,8,8,8,7,7,5,5,5],[4,4,4,3,3,2,3,4,5,5,4,3,2,2,3,6,7,8,9,8,8,6,6,5,5],[4,4,4,3,2,3,4,4,5,4,4,3,1,2,4,5,7,8,8,8,6,7,6,6,6],[4,4,3,3,3,2,3,4,5,5,3,2,2,2,3,5,7,8,8,8,8,6,6,5,5],[3,3,4,4,3,3,2,4,4,5,4,3,2,2,3,6,7,9,9,8,7,7,6,6,6],[4,4,4,3,2,2,3,4,5,5,4,2,1,2,4,5,7,7,7,7,7,7,7,6,5],[3,3,3,3,3,3,4,4,4,4,4,3,2,2,4,6,7,8,8,7,7,6,6,6,6],[4,3,3,3,3,3,3,4,5,5,3,2,2,2,3,5,7,8,8,8,7,7,6,5,5],[3,4,3,3,3,3,4,4,4,4,4,3,2,3,4,6,7,7,7,7,7,6,6,6,6],[3,2,3,3,2,3,3,4,5,4,3,2,2,2,5,6,7,7,8,7,7,7,5,5,5],[2,3,2,2,3,3,4,5,4,4,4,3,2,3,4,6,7,8,7,7,7,6,6,5,5],[3,2,2,2,2,4,4,4,5,5,4,3,3,4,4,6,7,8,8,8,6,6,5,6,5],[2,2,2,3,3,2,3,4,5,4,4,4,3,3,5,6,8,8,7,7,6,5,5,4,5],[2,2,2,1,2,3,4,5,5,5,4,3,3,3,4,7,8,8,8,6,6,5,5,5,4],[2,3,2,2,2,2,3,4,5,6,5,3,3,3,5,6,9,8,7,6,6,6,5,4,5],[2,1,1,2,2,3,4,4,5,5,5,5,3,4,5,7,8,8,7,5,5,5,5,5,3],[1,1,1,0,1,2,3,4,5,5,5,4,4,3,5,7,8,8,7,6,4,4,4,4,4],[1,1,1,1,1,2,3,4,5,5,5,4,3,4,5,7,9,9,6,5,5,4,4,4,4],[1,1,0,1,1,2,2,3,5,6,5,5,4,3,5,8,9,7,6,4,4,5,4,3,4],[1,1,1,0,1,1,1,3,4,7,6,5,4,4,5,7,9,9,6,5,4,4,4,4,3],[1,0,0,0,1,1,2,2,5,6,7,5,4,4,6,8,9,8,6,4,4,4,4,4,4],[0,0,-1,0,0,1,1,2,3,5,6,5,4,4,5,8,9,8,6,4,3,4,4,3,3],[-1,0,0,0,1,0,0,2,3,4,5,5,4,4,6,8,10,8,5,3,3,3,3,3,3],[1,0,0,0,0,0,0,1,3,6,6,5,4,4,7,9,10,7,4,2,3,3,4,3,3],[0,0,0,0,0,0,0,0,3,4,6,5,4,4,6,9,10,7,3,1,2,4,3,4,3],[0,1,0,0,-1,-1,0,1,3,5,5,5,4,3,6,9,10,6,3,2,3,3,4,3,3],[0,-1,0,0,0,0,0,0,1,3,4,4,4,4,6,8,9,6,3,1,2,3,3,2,3],[0,0,0,-1,0,-1,-1,0,2,3,4,4,3,4,6,9,9,6,2,1,2,3,4,3,2],[-1,-1,-1,-1,-1,-1,-1,0,1,3,3,3,3,4,7,8,9,5,3,1,2,3,3,3,3],[0,0,-1,-1,-2,-2,-1,-1,1,2,3,4,4,4,6,9,9,5,2,1,2,3,3,2,2],[-1,-1,-1,-1,-1,-1,-1,0,0,1,3,2,2,3,6,7,7,5,2,1,2,4,3,2,1],[-1,-1,-1,-2,-1,-1,-1,-1,1,3,3,3,3,4,5,8,7,4,1,1,3,3,3,2,2],[0,-1,-1,-1,-2,-1,-2,0,0,1,2,3,2,3,5,6,6,3,2,2,2,2,2,2,1],[-1,0,-1,-1,-1,-2,-1,-2,0,2,3,2,2,3,5,6,5,3,1,1,3,3,2,1,1],[-1,-1,-1,-1,-2,-1,-2,0,0,2,2,3,2,2,4,6,5,2,1,1,1,3,1,2,1],[-2,-2,-1,-2,-1,-2,-1,-2,0,1,3,2,2,3,5,5,4,2,1,2,2,1,1,1,1],[-2,-2,-2,-1,-1,-1,-2,-1,0,2,3,2,1,2,4,5,3,1,-1,0,1,0,0,1,1],[-2,-1,-1,-1,-2,-1,-1,-1,0,2,2,2,0,2,3,4,2,0,0,-1,-1,0,0,0,1],[-1,-1,-1,-1,-1,-1,-2,-1,0,2,3,2,2,1,3,4,2,0,-1,-1,0,-1,0,0,0],[-1,-2,-1,-1,-1,-2,-1,-2,-1,0,3,3,2,2,3,3,2,0,-2,-1,-1,0,0,1,1],[-2,-2,-2,-1,-1,-1,-2,-2,-1,1,2,2,1,2,2,3,0,-1,-1,-1,-1,-1,0,0,0],[-2,-2,-1,-2,-1,-2,-2,-2,-1,1,3,2,2,1,2,2,1,0,-1,-1,-1,-1,-1,0,1],[-2,-1,-2,-1,-2,-1,-1,-2,-1,0,2,3,2,2,2,3,1,1,-2,-2,-3,-2,-1,0,0],[-1,-1,-1,-1,-1,-2,-2,-2,-1,-1,3,2,2,1,1,2,2,0,-1,-2,-2,-2,-1,-1,0],[-2,-1,-1,-1,-2,-2,-2,-2,-2,0,2,3,2,1,1,1,1,1,-1,-2,-2,-2,-1,0,-1],[-1,-2,-1,-1,-1,-1,-1,-2,-1,0,2,2,1,1,1,2,1,1,0,-2,-2,-1,-1,-1,0],[-2,-1,-1,0,-1,-2,-2,-2,-1,0,0,1,1,0,0,1,2,2,1,0,-2,-2,-1,0,0]]},"2xl":{"chestCm":136,"room":[[102,103,103,103,103,103,102,102,102,102,103,103,103,103,103,102,102,101,101,101,101,100,100,100,100],[4,3,3,4,4,3,3,3,3,4,3,5,6,6,5,3,1,1,0,-1,-2,-2,-3,-3,-3],[4,4,5,5,4,4,4,4,4,4,6,7,8,8,6,4,2,1,0,-1,-3,-4,-4,-4,-4],[4,5,6,5,5,4,4,4,5,5,6,7,9,9,7,5,3,1,0,-2,-2,-3,-3,-3,-3],[4,5,4,5,4,4,4,5,4,4,6,9,10,10,8,5,3,2,0,0,-2,-2,-3,-3,-3],[5,5,5,5,4,4,4,4,5,5,6,8,11,10,8,6,4,2,1,-1,-1,-2,-2,-2,-2],[4,4,5,5,5,5,4,4,4,4,5,8,10,11,9,6,4,2,1,0,-1,-1,-1,-2,-1],[5,5,6,5,5,4,5,5,5,5,4,6,10,12,10,8,5,3,1,0,0,-1,-1,-1,-2],[5,5,5,5,4,4,5,5,4,4,5,7,9,11,10,7,5,4,3,2,0,0,-1,-1,-1],[5,5,5,4,4,4,4,5,5,4,4,5,8,10,10,9,6,5,3,1,1,0,0,0,0],[6,5,5,4,4,4,4,4,4,3,4,4,6,8,10,9,8,5,4,3,2,1,1,1,1],[5,6,5,4,3,4,5,4,4,4,3,4,6,7,10,9,8,6,4,4,3,2,1,1,1],[5,5,4,5,4,4,4,5,5,4,4,3,3,6,7,9,8,7,6,4,3,3,2,1,1],[5,5,5,4,4,3,4,4,4,5,4,4,3,4,6,9,9,8,6,5,4,3,3,3,2],[6,5,5,4,3,3,3,4,4,4,3,3,3,4,6,8,9,8,7,6,5,4,3,3,3],[4,5,4,4,3,3,3,4,5,5,4,2,1,2,5,7,8,9,7,6,5,5,4,3,4],[5,4,4,3,4,3,3,3,4,4,4,2,2,2,4,7,9,8,8,7,6,5,5,4,3],[4,4,4,3,2,2,3,4,4,5,4,3,1,2,4,6,7,8,8,8,7,6,5,5,5],[4,4,3,3,2,3,2,3,4,4,4,2,1,1,3,6,8,9,8,7,7,6,5,5,4],[5,5,4,4,3,2,2,3,4,5,4,3,1,1,2,5,7,8,9,9,8,7,6,5,6],[4,4,4,3,2,2,3,3,5,5,5,3,1,0,2,5,7,7,8,8,8,7,6,5,5],[4,4,3,3,3,2,2,3,4,5,4,2,1,1,3,5,7,8,8,8,7,7,6,6,6],[4,4,4,2,2,2,2,4,5,5,5,3,1,0,2,5,7,8,8,8,8,7,7,7,6],[4,4,3,3,2,2,2,3,4,5,4,3,1,1,3,4,7,8,8,8,7,7,7,6,6],[5,4,4,4,3,2,3,3,4,4,3,2,1,2,2,5,7,8,8,7,8,7,7,7,7],[5,5,5,3,3,3,3,4,5,5,4,3,2,1,3,5,6,7,8,8,7,7,7,6,6],[4,4,3,3,2,2,3,4,4,4,4,2,2,2,3,4,6,8,8,8,8,8,6,7,7],[4,4,4,4,4,3,4,4,4,4,3,3,2,2,3,5,7,8,8,8,7,7,7,7,6],[4,4,4,3,3,3,3,4,5,4,3,2,2,2,3,4,6,8,9,8,8,7,7,6,6],[4,4,4,4,3,4,4,4,4,3,3,3,2,2,3,5,7,7,8,8,8,7,6,6,7],[3,4,3,3,3,3,4,5,4,3,3,3,3,3,4,6,7,8,8,8,7,7,7,7,6],[4,4,4,3,3,4,5,4,4,4,3,3,3,3,3,5,7,8,8,8,7,6,6,6,6],[5,3,3,3,3,4,4,5,4,4,4,4,3,3,4,5,7,8,8,8,8,7,6,6,6],[3,4,4,4,3,3,4,4,5,4,4,3,4,3,4,5,7,8,9,9,7,7,6,5,6],[4,4,3,3,3,4,5,5,4,4,4,4,3,4,4,6,7,8,8,8,8,6,6,6,5],[4,4,3,2,3,4,4,5,5,5,4,4,4,3,4,6,7,8,8,7,7,7,5,5,5],[3,3,2,3,3,4,5,5,5,5,5,4,3,4,5,6,8,8,8,7,6,6,6,5,5],[3,3,3,2,3,3,5,5,5,4,4,4,4,3,4,5,7,8,7,7,7,6,5,5,5],[4,3,2,2,3,4,4,5,5,5,5,4,4,4,5,6,8,8,8,7,7,6,6,4,4],[3,3,3,3,3,4,4,5,5,6,5,5,4,4,4,6,7,8,8,7,6,5,4,5,4],[2,2,2,2,2,3,4,5,5,5,5,4,4,4,5,6,8,8,8,7,6,6,5,4,3],[2,2,2,2,3,3,4,4,6,6,6,5,4,4,4,6,8,8,7,6,6,5,5,4,4],[2,1,1,2,2,3,3,4,6,6,5,5,4,4,5,7,8,9,7,6,5,5,4,3,3],[2,2,1,1,2,2,3,4,5,6,6,5,5,4,5,6,8,8,7,5,4,4,4,3,3],[0,0,0,1,2,3,3,3,5,6,7,5,4,4,5,7,9,10,7,5,4,4,4,4,4],[0,1,1,1,1,1,2,4,6,6,6,5,5,4,5,8,9,9,8,5,3,3,4,4,4],[1,1,1,1,0,0,1,2,5,6,6,5,4,5,5,7,10,10,7,4,3,4,4,4,3],[1,1,1,0,1,0,1,3,5,6,7,5,5,4,6,9,10,9,5,3,3,3,3,3,3],[0,0,0,0,-1,-1,1,2,6,7,6,6,4,4,5,8,10,9,5,3,2,4,4,4,4],[0,-1,-1,-1,-1,0,0,3,5,7,7,5,5,4,6,9,11,9,6,2,3,3,4,3,3],[0,0,0,0,0,-1,0,1,3,5,5,5,4,4,7,9,11,9,5,2,2,4,4,4,4],[-1,-1,-1,-1,-1,-1,-1,1,2,5,6,6,4,5,6,10,12,8,4,2,3,4,5,4,3],[0,0,-2,-2,-2,-1,-1,-1,2,4,4,4,4,4,7,10,12,9,4,2,3,4,4,3,4],[-1,-1,-1,-1,-1,-1,-1,0,1,3,5,5,4,4,7,10,12,8,4,2,2,3,3,4,3],[-1,-1,-1,-2,-1,-1,-1,-1,1,4,4,5,4,4,7,10,11,8,4,2,3,4,4,3,3],[-1,-1,-1,-1,-1,-1,-2,-1,0,2,4,4,4,4,7,10,12,7,4,2,3,4,4,4,3],[0,0,-1,-2,-2,-2,-1,-1,0,3,3,4,3,4,7,10,11,8,4,2,3,5,4,3,2],[-3,-3,-2,-1,-1,-1,-2,-1,0,2,3,3,3,4,7,10,10,5,2,2,3,3,3,3,2],[-2,-2,-2,-1,-1,-1,-2,-2,-1,1,3,3,2,3,7,9,9,6,3,1,3,4,2,2,2],[-2,-2,-2,-2,-1,-1,-1,-1,0,1,2,2,2,3,6,8,8,4,2,1,1,2,2,1,1],[-1,-1,-1,-1,-1,-2,-2,-2,-1,1,2,2,2,3,5,7,7,4,1,1,2,2,1,1,1],[-3,-2,-1,-1,-1,-1,-1,-1,-1,0,2,2,1,2,4,7,6,2,0,-1,-1,0,0,0,0],[-1,-2,-1,-1,-1,-1,-2,-2,-2,0,1,2,2,2,4,5,4,2,-1,-1,-1,-1,0,0,0],[-2,-2,-2,-1,-2,-2,-2,-3,-1,0,1,1,1,2,3,4,3,1,-1,-2,-1,-2,-1,-1,-1],[-2,-1,-1,-1,-1,-2,-2,-2,-2,-1,1,2,2,1,3,3,1,-1,-2,-2,-2,-2,-2,-1,-1],[-1,-1,0,0,-1,-2,-2,-2,-1,-1,0,0,0,1,1,2,0,0,-2,-2,-3,-2,-2,-1,0],[-3,-2,-2,-1,-2,-2,-2,-2,-2,-1,1,1,1,1,1,1,-1,-2,-2,-3,-2,-3,-2,-1,-1],[-1,0,0,0,-1,-1,-2,-1,-1,0,1,1,0,1,0,0,-1,-2,-2,-2,-3,-2,-1,-1,0],[-1,-1,-1,0,0,-2,-2,-2,-1,0,0,1,0,0,1,1,-1,-1,-2,-2,-3,-3,-2,-1,-1]]},"3xl":{"chestCm":146,"room":[[105,105,105,105,105,105,105,105,105,105,105,106,106,106,106,105,105,104,104,104,103,103,103,103,103],[3,3,4,4,4,3,3,2,3,3,4,5,6,7,5,4,2,1,0,-1,-1,-2,-3,-3,-3],[4,5,5,5,5,4,3,4,4,4,5,7,9,9,8,5,3,2,0,-1,-2,-3,-3,-3,-3],[5,5,5,6,4,4,4,5,4,5,6,7,9,9,7,6,3,2,0,-1,-2,-2,-2,-3,-3],[4,5,5,5,5,4,4,4,5,4,5,8,10,11,9,6,4,2,1,0,-1,-2,-2,-2,-2],[5,4,6,5,4,4,4,4,4,5,5,6,9,10,10,7,6,3,2,0,-1,-1,-2,-2,-2],[5,5,5,5,5,4,5,5,5,4,4,6,9,11,9,8,5,4,2,0,0,-1,-1,-1,-1],[5,5,5,4,4,5,4,5,4,4,4,6,8,10,11,9,7,5,3,2,1,0,0,-1,-1],[5,5,5,5,4,4,5,4,5,4,4,4,6,8,9,9,7,5,3,2,1,1,0,0,0],[6,6,5,5,4,4,4,4,4,4,3,3,5,8,10,10,8,6,5,3,2,1,1,1,1],[5,5,5,4,4,3,4,4,4,4,3,4,4,6,8,9,9,7,5,4,3,3,2,2,1],[5,5,5,4,4,4,4,5,5,4,4,3,3,5,7,9,9,8,6,5,4,3,2,2,2],[6,6,5,4,3,3,4,4,4,4,3,3,3,4,6,9,9,9,7,6,5,4,4,3,3],[5,5,5,4,4,4,3,4,4,5,4,2,2,3,5,8,9,8,7,6,5,4,4,3,4],[5,5,4,4,3,3,3,4,5,4,4,3,1,1,4,6,9,9,9,7,6,5,4,5,4],[5,4,4,3,3,2,3,3,4,5,4,3,1,1,3,6,7,8,7,7,7,7,6,4,4],[4,4,4,4,3,3,3,3,4,4,4,2,1,1,3,6,8,8,8,8,7,6,5,6,5],[4,5,4,3,2,2,2,4,4,5,4,3,1,1,2,5,7,8,9,8,8,7,6,5,6],[5,4,4,3,3,2,2,3,4,4,5,2,1,0,2,4,6,8,8,8,8,7,7,6,6],[4,4,3,3,2,2,3,3,4,5,4,3,1,1,2,4,7,7,8,9,8,8,7,7,6],[5,5,4,3,3,2,2,3,4,5,4,3,1,0,2,4,6,7,8,8,8,7,7,6,6],[5,4,4,3,2,2,2,3,5,5,5,2,2,1,2,3,6,8,8,8,8,8,7,7,7],[4,5,4,4,3,3,3,4,4,5,4,3,1,0,1,4,6,7,8,8,8,8,8,7,7],[5,5,4,3,2,2,2,3,4,4,4,3,2,1,2,4,6,7,8,8,8,7,7,7,7],[6,5,5,4,3,2,3,3,4,4,4,3,2,2,3,3,5,8,8,8,7,8,7,8,7],[5,5,4,4,3,3,4,4,5,4,3,3,1,1,2,4,6,7,9,8,8,7,8,7,7],[4,4,4,3,4,4,3,4,4,4,4,2,2,2,2,4,6,8,8,9,8,8,7,7,7],[4,5,5,4,3,3,4,4,4,4,3,3,3,2,3,5,6,7,7,8,8,8,8,7,7],[5,4,4,4,4,4,4,5,4,4,3,3,2,3,3,4,6,7,8,8,8,8,7,7,7],[5,5,4,4,3,3,4,4,5,3,4,3,3,2,3,5,7,8,8,8,8,7,7,7,7],[4,4,4,4,4,4,4,4,4,4,3,3,3,3,3,4,6,7,8,8,8,8,7,7,7],[5,5,5,4,4,4,4,5,4,4,4,4,4,3,4,5,6,8,8,9,8,8,7,7,6],[5,5,4,4,3,4,5,5,5,4,4,4,3,3,3,5,7,8,9,8,8,7,7,6,7],[6,5,5,3,4,4,4,5,4,4,4,3,4,4,4,5,6,7,8,8,8,7,7,6,6],[4,5,3,4,3,4,5,4,4,4,3,4,3,3,4,5,6,8,8,9,8,8,6,7,6],[5,4,4,4,4,4,5,5,5,4,5,4,4,4,4,5,7,8,8,8,8,7,7,6,7],[4,4,4,3,4,4,4,4,4,5,4,4,4,3,4,5,6,7,9,8,8,7,6,6,6],[4,4,3,3,3,4,5,5,6,5,5,4,4,4,4,5,7,8,8,8,7,7,7,6,5],[4,4,4,4,4,5,5,5,5,5,5,5,4,4,5,6,7,8,7,7,8,7,6,5,4],[5,4,3,3,3,4,4,5,4,5,4,4,4,4,4,5,7,7,8,8,7,7,6,5,5],[4,4,3,3,3,4,5,6,6,5,5,4,4,4,4,5,6,7,8,7,7,6,5,4,4],[3,3,4,3,4,4,5,5,5,5,5,5,4,4,4,5,7,9,8,8,7,7,5,5,4],[2,3,2,3,3,4,4,4,5,6,5,5,4,4,5,6,7,8,8,7,7,5,5,4,4],[2,1,2,2,4,3,4,5,6,6,6,4,4,3,4,6,8,9,8,7,6,6,5,4,3],[2,3,2,2,2,3,4,4,6,6,6,5,4,4,5,6,8,9,8,7,5,5,5,4,4],[1,1,1,1,2,3,3,4,6,7,7,6,5,4,4,6,8,9,8,5,5,4,4,4,4],[1,0,0,1,1,2,3,5,6,6,6,5,5,4,5,7,10,11,8,6,3,4,4,4,4],[0,0,0,1,1,2,3,4,7,7,7,5,4,5,4,7,9,11,8,5,4,4,5,4,4],[0,1,0,0,1,0,2,4,7,7,7,6,5,4,5,8,10,11,8,5,3,4,4,5,4],[1,0,0,0,-1,0,1,3,6,8,8,5,4,4,5,8,10,11,8,5,3,3,4,4,4],[0,0,0,0,0,-1,1,4,7,8,8,6,5,4,5,8,11,10,7,4,3,4,5,3,4],[0,0,0,-1,-1,-1,1,3,6,8,7,7,5,5,6,8,11,11,7,3,2,4,4,4,4],[0,0,-1,-2,-2,-1,-1,1,4,6,7,6,5,4,6,9,11,10,8,4,3,3,5,5,4],[-1,0,-1,-1,-1,-1,0,1,3,6,6,5,4,4,5,8,12,11,7,4,4,4,4,4,4],[-1,-2,-2,-1,-1,-1,-1,1,3,5,5,6,5,5,7,11,13,11,6,3,2,4,5,4,4],[0,-1,-1,-2,-1,-1,-1,0,2,4,5,5,5,4,7,11,13,10,5,2,3,4,4,4,3],[-2,-1,-2,-1,-2,-1,-2,-1,0,4,6,6,4,5,7,11,14,11,6,3,3,5,4,4,4],[-2,-2,-1,-2,-1,-2,-1,-1,1,4,5,5,5,5,7,10,13,10,6,3,3,4,4,3,2],[-2,-2,-2,-2,-1,-1,-2,-2,0,3,4,5,4,4,7,11,13,10,5,2,3,4,4,3,3],[-1,-2,-1,-1,-1,-2,-2,-1,0,2,3,4,3,3,7,10,13,10,5,3,3,5,4,4,3],[-3,-2,-2,-1,-1,-1,-2,-2,-1,1,3,3,3,4,7,11,12,8,4,2,3,3,3,1,1],[-3,-3,-2,-2,-2,-1,-1,-1,0,2,2,3,3,4,7,10,11,8,3,1,1,3,1,1,0],[-1,-1,-1,-1,-1,-2,-2,-1,-1,1,2,3,2,2,7,10,11,6,3,0,1,1,0,0,0],[-3,-3,-2,-1,-1,-1,-2,-2,-1,0,2,2,2,2,5,8,9,6,1,-1,-1,-1,0,-1,-1],[-2,-1,-1,-1,-1,-2,-2,-3,-2,0,2,2,2,2,4,7,8,3,0,-2,-2,-1,-2,-1,-1],[-2,-2,-2,-1,-2,-2,-2,-2,-2,-1,1,2,1,2,3,5,5,2,-1,-2,-2,-2,-1,-1,-1],[-1,-1,-1,-1,-1,-2,-2,-2,-2,-1,1,1,2,1,2,3,3,1,-2,-3,-3,-3,-2,-1,-1],[-1,-1,0,-1,-2,-2,-3,-2,-1,-1,1,1,1,0,2,2,2,0,-1,-3,-3,-3,-2,-2,-1],[-3,-1,-1,0,-1,-1,-2,-2,-1,-1,0,1,0,1,1,2,0,-1,-2,-3,-3,-3,-3,-1,-1]]},"4xl":{"chestCm":156,"room":[[108,108,108,108,108,108,107,107,108,108,108,108,109,109,109,108,107,107,107,106,106,106,106,106,106],[3,3,4,4,4,3,3,3,3,3,3,5,6,7,6,5,3,1,0,0,-1,-2,-3,-3,-3],[4,5,5,6,5,4,4,4,4,4,5,7,8,10,8,6,4,2,0,-1,-2,-2,-2,-2,-2],[5,5,6,5,4,4,4,5,4,5,5,7,10,11,9,6,4,3,2,0,-1,-2,-2,-2,-2],[5,5,5,5,4,4,4,4,5,4,4,6,9,11,10,7,5,3,1,0,0,-1,-1,-2,-2],[5,5,5,5,5,4,4,5,4,4,4,5,8,10,10,8,5,4,3,1,0,0,-1,0,0],[5,5,5,5,4,4,4,4,5,4,3,5,7,11,10,10,7,5,3,2,0,0,0,-1,-1],[5,5,5,4,4,4,5,5,4,4,3,4,6,9,10,9,7,6,4,3,2,1,0,0,0],[5,6,6,5,4,4,4,4,5,4,4,3,4,7,9,10,8,6,5,3,2,1,2,1,1],[6,5,5,5,5,4,4,4,3,3,3,3,4,5,8,9,9,8,5,4,3,3,2,2,2],[6,6,5,4,4,4,4,4,5,5,4,3,2,4,6,9,10,8,7,5,4,3,2,2,2],[6,6,6,5,3,3,4,4,4,4,4,3,2,2,6,8,9,8,7,6,5,4,4,4,3],[5,5,4,3,4,3,4,5,4,4,4,2,2,2,4,7,9,9,7,6,6,5,4,4,4],[5,5,5,5,3,4,3,3,5,5,4,3,1,1,3,6,9,9,9,8,6,6,5,4,4],[5,4,4,3,3,2,2,4,4,5,4,3,1,1,2,6,8,9,8,7,7,6,6,6,5],[4,5,4,3,3,3,3,3,4,4,4,2,1,0,2,5,7,8,8,8,8,7,6,5,6],[5,5,4,4,2,2,2,3,4,5,4,3,1,0,2,4,7,8,8,8,8,7,7,6,6],[5,4,3,3,3,2,3,3,4,4,4,3,1,0,1,4,6,7,8,8,8,8,7,7,6],[5,5,4,3,2,3,2,3,4,5,5,3,1,0,1,3,5,7,8,9,8,8,7,7,7],[5,4,4,3,3,2,2,3,4,5,4,3,2,0,1,3,6,7,8,8,9,8,8,7,7],[5,6,5,3,2,2,3,3,4,4,5,3,1,0,1,3,5,7,8,9,8,8,8,7,7],[5,4,4,4,3,2,2,4,4,5,5,3,2,1,2,3,6,8,8,8,8,8,8,8,8],[5,5,4,3,3,3,3,3,4,5,4,3,2,1,1,3,6,7,8,8,8,8,7,7,7],[6,5,4,4,3,3,3,4,5,4,4,3,2,1,2,4,5,7,8,8,8,8,8,8,7],[5,6,5,4,3,3,3,3,4,4,3,3,2,1,2,3,6,7,8,8,8,8,8,8,8],[6,5,5,5,4,3,4,4,4,4,4,3,2,2,2,3,5,7,8,9,9,8,8,7,8],[5,6,5,4,4,3,4,5,4,3,3,3,3,2,2,4,5,8,9,8,8,8,8,8,7],[5,5,5,4,3,4,4,4,5,4,3,3,2,3,3,3,6,7,7,8,8,8,7,8,8],[6,5,5,5,4,4,4,5,4,4,4,3,3,2,3,4,5,7,8,9,8,9,8,7,8],[5,5,5,4,4,4,5,4,4,3,3,3,4,3,3,4,6,7,8,8,8,7,8,8,7],[5,5,4,4,4,4,4,5,5,4,4,4,3,3,3,4,6,7,8,8,8,8,7,7,7],[6,5,5,4,4,4,4,4,4,5,4,4,4,3,3,5,6,7,8,8,9,8,8,8,7],[5,6,5,5,4,5,5,5,4,4,4,3,3,4,4,5,6,8,8,9,8,8,7,7,7],[6,6,5,4,4,4,4,4,5,4,4,4,4,3,4,4,6,7,8,8,9,8,8,7,7],[6,6,5,5,4,4,4,5,4,4,4,4,3,4,3,5,6,7,9,9,8,8,7,7,7],[6,5,5,4,4,4,5,5,5,5,4,4,4,3,4,4,6,8,8,9,8,8,7,7,7],[5,5,4,4,4,5,5,5,5,4,5,4,4,4,4,5,6,7,8,8,9,8,8,7,7],[4,5,4,4,5,4,5,4,4,5,4,4,4,3,4,5,6,8,8,8,8,8,7,6,6],[6,5,5,4,4,5,5,5,5,4,5,5,4,4,4,5,7,7,8,8,8,7,7,6,6],[5,4,4,4,4,5,5,6,5,5,4,4,3,4,4,5,6,8,8,8,7,8,7,6,5],[5,5,4,4,4,4,5,5,5,5,5,4,4,3,4,5,6,7,8,8,8,7,6,5,5],[5,6,5,4,3,4,5,5,5,5,5,5,4,4,4,5,6,7,8,8,8,7,6,5,5],[3,3,4,4,4,5,4,5,5,5,5,4,4,4,4,4,6,8,8,8,8,7,6,5,4],[4,3,3,4,5,4,5,5,5,6,5,5,5,4,4,6,7,8,8,8,7,7,6,5,4],[3,3,2,3,4,5,5,5,6,5,5,4,4,4,4,5,7,9,9,8,7,6,5,5,5],[2,3,2,2,3,4,5,4,6,7,6,5,4,3,4,6,8,9,8,7,6,6,5,4,4],[1,1,2,2,2,3,4,5,6,6,7,5,4,4,5,6,7,9,9,8,6,5,5,4,4],[1,1,1,1,2,3,3,5,6,6,6,6,5,4,4,6,8,9,9,6,5,5,5,5,4],[1,1,0,2,2,3,4,5,7,7,7,5,4,4,4,6,9,11,8,6,4,4,4,5,5],[1,0,1,1,2,2,3,5,7,7,7,5,5,4,4,7,10,11,9,6,4,4,5,4,4],[0,1,0,0,0,1,3,5,8,9,7,6,5,4,5,7,9,12,9,6,4,4,4,5,5],[0,0,0,-1,-1,-1,3,5,9,9,9,6,5,4,4,8,11,12,8,6,3,4,5,4,4],[0,-1,-1,-1,-1,0,1,5,8,9,8,6,4,5,5,8,11,13,9,5,3,4,5,5,5],[0,0,-1,-1,-1,-2,0,3,7,8,9,7,5,4,5,8,12,12,9,4,3,4,4,4,4],[0,0,-1,-1,-1,0,0,2,6,8,7,6,5,4,5,8,12,13,9,5,3,4,6,4,4],[-1,-1,-1,-2,-1,-1,0,3,4,8,7,7,5,5,5,9,11,13,9,5,3,4,4,5,5],[-1,0,-2,-1,-2,-1,-1,0,4,6,6,6,5,4,5,8,12,14,10,6,4,4,5,5,5],[-2,-3,-2,-2,-1,-2,-1,1,2,6,7,6,5,5,5,9,13,13,9,5,3,5,5,5,4],[-2,-2,-1,-2,-2,-1,-1,-1,2,5,7,7,5,4,6,10,13,12,8,4,3,4,5,3,3],[-3,-2,-2,-2,-1,-2,-2,-1,1,5,6,6,5,5,7,11,14,13,7,4,4,5,4,4,3],[-2,-2,-2,-1,-1,-2,-2,-2,1,3,4,5,5,5,7,11,15,13,8,4,3,4,5,4,3],[-2,-3,-2,-2,-2,-1,-2,-1,0,3,5,5,4,3,7,11,14,12,7,4,3,5,3,3,2],[-3,-2,-2,-1,-1,-1,-2,-1,-1,2,3,4,4,4,6,11,14,12,6,3,3,4,3,1,1],[-2,-2,-1,-1,-1,-2,-2,-2,0,2,4,4,3,4,8,11,15,10,6,2,2,2,1,1,-1],[-2,-2,-2,-2,-1,-1,-1,-1,0,1,2,3,3,3,6,11,13,9,3,0,0,1,0,-1,-1],[-3,-2,-1,-1,-2,-2,-2,-2,-2,0,3,3,3,2,6,10,12,8,3,-1,-1,-1,-1,-2,-2],[-1,-2,-2,-1,-1,-2,-3,-2,-1,1,2,2,2,2,6,9,11,6,1,-2,-2,-2,-2,-1,-1],[-2,-1,-1,-1,-2,-2,-2,-3,-2,-1,1,2,1,2,5,8,9,5,0,-3,-4,-3,-2,-1,-1],[-2,-1,-1,-1,-2,-2,-3,-2,-2,-1,1,2,2,1,4,6,7,3,-1,-4,-3,-3,-2,-2,-1]]}}')};const W1=a5.sectors,_0=W1/2,K3=Object.values(a5.sizes).map(({chestCm:e,room:n})=>{const o=[];for(const t of n)o.push(o.length?t.map((s,a)=>o[o.length-1][a]+s):t);return{chestCm:e,room:o}}),r5=e=>{const n=K3.reduce((t,s)=>Math.abs(s.chestCm-e)<Math.abs(t.chestCm-e)?s:t),o=Math.min(...K3.map(t=>t.chestCm));return{stepCm:a5.stepCm*Math.min(1,e/o),room:n.room}},qt=12,Yt=e=>{const n=e.reduce((s,a)=>s+a,0),o=e.map(s=>s/n),t=new Float64Array(W1+1);t[0]=-o[0]/2;for(let s=0;s<W1;s++)t[s+1]=t[s]+o[s];return{share:o,edge:t}},q3=(e,{share:n,edge:o})=>{const t=e.length-1,s=c=>{const l=c*W1+.5,h=Math.floor(l),d=(h%W1+W1)%W1;return(h-d)/W1+o[d]+n[d]*(l-h)},a=new Float64Array(t);for(let c=0;c<t;c++)a[c]=s(e[c])-c/t;const L=Math.min(qt,Math.floor(t/6));let r=0;for(let c=-L;c<=L;c++)r+=L+1-Math.abs(c);const i=new Float64Array(t+1);for(let c=0;c<t;c++){let l=0;for(let h=-L;h<=L;h++)l+=(L+1-Math.abs(h))*a[((c+h)%t+t)%t];i[c]=c/t+l/r}return i[t]=i[0]+1,i},Y3=(e,n)=>{const o=n-Math.floor(n-e[0]);let t=0,s=W1;for(;s-t>1;){const a=t+s>>1;e[a]<=o?t=a:s=a}return t},z3=(e,n)=>{const o=new Float64Array(W1);for(let t=0;t+1<e.length;t++){const s=e[t+1]-e[t];if(s<=0)continue;let a=e[t];const L=e[t+1];for(;a<L-1e-12;){const r=Y3(n,a+1e-12),i=Math.floor(a+1e-12-n[0]),c=Math.min(L,n[r+1]+i);o[r]+=(c-a)/s,a=c}}return o},Se=e=>Math.min(e,W1-e),zt=4,Xt=[.5,.2,.8,.35,.65],X3=4;class L5{constructor(n){c1(this,"B");c1(this,"rounds",0);c1(this,"recent",[]);this.setup=n,this.B=_3(n.neck)}division(){return Float64Array.from(this.B)}extra(n){const{first:o,extend:t,pairs:s}=this.setup.shortRows,a=Math.min(n,1-n)*this.setup.neck;let L=0;for(let r=0;r<s;r++)a<o+r*t&&(L+=2);return L}shares(){const{body:n,roundsPerCm:o}=this.setup,t=n.room.length-1,s=Array.from({length:W1},(a,L)=>{const r=(this.rounds+this.extra(L/W1)+.5)/o/n.stepCm,i=Math.min(t,Math.floor(r)),c=Math.min(t,i+1),l=Math.min(1,r-i);return n.room[i][Se(L)]*(1-l)+n.room[c][Se(L)]*l});return Yt(s)}unevenness(){const n=this.shares(),o=z3(q3(this.B,n),n.edge),t=this.B.length-1;let s=0;for(let a=0;a<W1;a++)o[a]>0&&(s+=o[a]*Math.log(n.share[a]*t/o[a])**2);return Math.sqrt(s/t)}knit(n){const o=this.B.length-1;if(this.B=J3(this.B,n),n.length>o){const t=[];for(let s=0;s<n.length;s++)n[s]&&t.push((this.B[s]+this.B[s+1])/2);this.recent.push(t),this.recent.length>zt&&this.recent.shift()}this.rounds++}knitAt(n,o){const t=new Uint8Array(n);for(const s of o)t[s]=1;this.knit(t)}place(n){const o=this.B.length-1,t=n-o;if(t<=0)return[];const s=this.shares(),a=q3(this.B,s),L=z3(a,s.edge),r=Math.floor(o/2),i=[];for(let w=0;w<r;w++)i.push(Math.max(i[w-1]??0,Se(Y3(s.edge,(a[w]+a[w+1])/2))));const c=new Array(_0+1).fill(0);for(let w=0;w<W1;w++)c[Se(w)]+=(s.share[w]*n-L[w])/2;const l=new Array(_0+1).fill(0),h=new Array(_0+1).fill(-1);i.forEach((w,g)=>{l[w]++,h[w]<0&&(h[w]=g)});const d=new Array(_0+1).fill(0);for(let w=Math.floor(t/2);w>0;w--){let g=-1,D=-1/0;for(let k=0;k<=_0;k++){if(d[k]>=l[k]-1)continue;const m=c[k]-d[k];m>D&&(D=m,g=k)}if(g<0)break;d[g]++}const S=d.reduce((w,g)=>w+g,0);let[u,A,f]=[0,0,0];for(let w=0;w<=_0;w++){u+=d[w],f+=l[w];const g=S*f/Math.max(r,1),D=Math.min(Math.max(u,Math.ceil(g-X3)),Math.max(Math.floor(g+X3),0));d[w]=Math.max(0,Math.min(D-A,l[w]-1)),A+=d[w]}const O=new Set,p=this.recent.flatMap((w,g)=>w.map(D=>({u:D,weight:1+.6*(this.recent.length-1-g)}))),B=w=>{let g=1/0;for(const D of w){const k=this.B[D];for(const m of p){const y=Math.abs(k-m.u)%1;g=Math.min(g,Math.min(y,1-y)*o*m.weight)}}return g};for(let w=0;w<=_0;w++){if(!d[w])continue;let g=[],D=-1/0;for(const k of Xt){const m=[...new Set(Array.from({length:d[w]},(M,T)=>Math.max(1,h[w]+Math.floor((T+k)*l[w]/d[w]))))];if(m.length!==d[w]||m.some(M=>O.has(M)||M>=o-M))continue;const y=B(m);y>D&&(D=y,g=m)}for(const k of g)O.add(k),O.add(o-k)}for(let w=Math.ceil(o/2);O.size<t&&w>=1;w--)O.has(w)||O.add(w),O.size<t&&!O.has(o-w)&&o-w>0&&O.add(o-w);if(O.size!==t)throw new Error(`a round of ${o} has no room for ${t} more`);const b=[];let E=0;for(let w=0;w<o;w++)O.has(w)&&b.push(w+E++);return b}}const Vt=e=>{var n;return((n=P1[e])==null?void 0:n.family)==="increase"},Zt=(e,n,o)=>{const t=new L5(o);for(let s=0;s<n;s++){if(e.roundKinds[s]!=="round")continue;const a=e.rounds[s].filter(L=>!r3(e.stitches[L].type));t.knit(a.map(L=>s>0&&Vt(e.stitches[L].type)?1:0))}return t};var i5={yarns:JSON.parse('{"101":{"name":"Shetland Black","code":"101","hex":"#2d2824","wool":"jamieson-s-of-shetland-spindrift-101"},"102":{"name":"Shaela","code":"102","hex":"#625d54","wool":"jamieson-s-of-shetland-spindrift-102"},"103":{"name":"Sholmit","code":"103","hex":"#999789","wool":"jamieson-s-of-shetland-spindrift-103"},"104":{"name":"Natural White","code":"104","hex":"#eae5c6","wool":"jamieson-s-of-shetland-spindrift-104"},"105":{"name":"Eesit","code":"105","hex":"#d7cdb3","wool":"jamieson-s-of-shetland-spindrift-105"},"106":{"name":"Mooskit","code":"106","hex":"#bdb099","wool":"jamieson-s-of-shetland-spindrift-106"},"107":{"name":"Mogit","code":"107","hex":"#a08b73","wool":"jamieson-s-of-shetland-spindrift-107"},"108":{"name":"Moorit","code":"108","hex":"#725c49","wool":"jamieson-s-of-shetland-spindrift-108"},"109":{"name":"Black/Shaela","code":"109","hex":"#59524a","wool":"jamieson-s-of-shetland-spindrift-109"},"110":{"name":"Black/Sholmit","code":"110","hex":"#7e786d","wool":"jamieson-s-of-shetland-spindrift-110"},"111":{"name":"Sholmit/Shaela","code":"111","hex":"#8a8579","wool":"jamieson-s-of-shetland-spindrift-111"},"113":{"name":"Sholmit/White","code":"113","hex":"#c0bdaa","wool":"jamieson-s-of-shetland-spindrift-113"},"114":{"name":"Mooskit/White","code":"114","hex":"#cfc6ad","wool":"jamieson-s-of-shetland-spindrift-114"},"115":{"name":"Mooskit/Shaela","code":"115","hex":"#98907d","wool":"jamieson-s-of-shetland-spindrift-115"},"116":{"name":"Moorit/Eesit","code":"116","hex":"#aa9277","wool":"jamieson-s-of-shetland-spindrift-116"},"117":{"name":"Moorit/Black","code":"117","hex":"#55473b","wool":"jamieson-s-of-shetland-spindrift-117"},"118":{"name":"Moorit/Shaela","code":"118","hex":"#68594a","wool":"jamieson-s-of-shetland-spindrift-118"},"119":{"name":"Sholmit/Mooskit","code":"119","hex":"#aea793","wool":"jamieson-s-of-shetland-spindrift-119"},"120":{"name":"Eesit/White","code":"120","hex":"#e1dac2","wool":"jamieson-s-of-shetland-spindrift-120"},"121":{"name":"Mogit/Eesit","code":"121","hex":"#b8a78f","wool":"jamieson-s-of-shetland-spindrift-121"},"123":{"name":"Oxford","code":"123","hex":"#4b4a47","wool":"jamieson-s-of-shetland-spindrift-123"},"125":{"name":"Slate","code":"125","hex":"#797878","wool":"jamieson-s-of-shetland-spindrift-125"},"126":{"name":"Charcoal","code":"126","hex":"#2c2c2a","wool":"jamieson-s-of-shetland-spindrift-126"},"130":{"name":"Sky","code":"130","hex":"#a0afb3","wool":"jamieson-s-of-shetland-spindrift-130"},"134":{"name":"Blue Danube","code":"134","hex":"#9caecc","wool":"jamieson-s-of-shetland-spindrift-134"},"135":{"name":"Surf","code":"135","hex":"#a4c3c0","wool":"jamieson-s-of-shetland-spindrift-135"},"140":{"name":"Rye","code":"140","hex":"#d3d2af","wool":"jamieson-s-of-shetland-spindrift-140"},"141":{"name":"Camel","code":"141","hex":"#bba080","wool":"jamieson-s-of-shetland-spindrift-141"},"144":{"name":"Turf","code":"144","hex":"#697d6b","wool":"jamieson-s-of-shetland-spindrift-144"},"147":{"name":"Moss","code":"147","hex":"#515e36","wool":"jamieson-s-of-shetland-spindrift-147"},"150":{"name":"Atlantic","code":"150","hex":"#4a5560","wool":"jamieson-s-of-shetland-spindrift-150"},"151":{"name":"Titanic","code":"151","hex":"#5d7477","wool":"jamieson-s-of-shetland-spindrift-151"},"153":{"name":"Wild Violet","code":"153","hex":"#c6a4a4","wool":"jamieson-s-of-shetland-spindrift-153"},"155":{"name":"Bramble","code":"155","hex":"#71464f","wool":"jamieson-s-of-shetland-spindrift-155"},"160":{"name":"Midnight","code":"160","hex":"#3e4155","wool":"jamieson-s-of-shetland-spindrift-160"},"162":{"name":"Neptune","code":"162","hex":"#595e82","wool":"jamieson-s-of-shetland-spindrift-162"},"165":{"name":"Dusk","code":"165","hex":"#3c3648","wool":"jamieson-s-of-shetland-spindrift-165"},"168":{"name":"Clyde Blue","code":"168","hex":"#526b9b","wool":"jamieson-s-of-shetland-spindrift-168"},"170":{"name":"Fjord","code":"170","hex":"#767b94","wool":"jamieson-s-of-shetland-spindrift-170"},"175":{"name":"Twilight","code":"175","hex":"#7e8596","wool":"jamieson-s-of-shetland-spindrift-175"},"179":{"name":"Buttermilk","code":"179","hex":"#ead094","wool":"jamieson-s-of-shetland-spindrift-179"},"180":{"name":"Mist","code":"180","hex":"#b1abaf","wool":"jamieson-s-of-shetland-spindrift-180"},"182":{"name":"Buttercup","code":"182","hex":"#f4b85a","wool":"jamieson-s-of-shetland-spindrift-182"},"183":{"name":"Sand","code":"183","hex":"#deccb2","wool":"jamieson-s-of-shetland-spindrift-183"},"185":{"name":"Sunglow","code":"185","hex":"#f8ae9c","wool":"jamieson-s-of-shetland-spindrift-185"},"187":{"name":"Sunrise","code":"187","hex":"#5a2425","wool":"jamieson-s-of-shetland-spindrift-187"},"190":{"name":"Tundra","code":"190","hex":"#85533e","wool":"jamieson-s-of-shetland-spindrift-190"},"195":{"name":"Moorland","code":"195","hex":"#7e5a57","wool":"jamieson-s-of-shetland-spindrift-195"},"198":{"name":"Peat","code":"198","hex":"#3a2423","wool":"jamieson-s-of-shetland-spindrift-198"},"227":{"name":"Earth","code":"227","hex":"#393629","wool":"jamieson-s-of-shetland-spindrift-227"},"230":{"name":"Yellow Ochre","code":"230","hex":"#c28c36","wool":"jamieson-s-of-shetland-spindrift-230"},"232":{"name":"Blue Lovat","code":"232","hex":"#6b7d77","wool":"jamieson-s-of-shetland-spindrift-232"},"233":{"name":"Spagnum","code":"233","hex":"#504c31","wool":"jamieson-s-of-shetland-spindrift-233"},"235":{"name":"Grouse","code":"235","hex":"#3c312a","wool":"jamieson-s-of-shetland-spindrift-235"},"236":{"name":"Rosewood","code":"236","hex":"#3f3c3c","wool":"jamieson-s-of-shetland-spindrift-236"},"238":{"name":"Osprey","code":"238","hex":"#7d6965","wool":"jamieson-s-of-shetland-spindrift-238"},"239":{"name":"Purple Heather","code":"239","hex":"#5f323a","wool":"jamieson-s-of-shetland-spindrift-239"},"240":{"name":"Yell Sound Blue","code":"240","hex":"#6b8588","wool":"jamieson-s-of-shetland-spindrift-240"},"242":{"name":"Ruby","code":"242","hex":"#4d2b2a","wool":"jamieson-s-of-shetland-spindrift-242"},"243":{"name":"Storm","code":"243","hex":"#777d79","wool":"jamieson-s-of-shetland-spindrift-243"},"248":{"name":"Havana","code":"248","hex":"#372729","wool":"jamieson-s-of-shetland-spindrift-248"},"249":{"name":"Fern","code":"249","hex":"#425d46","wool":"jamieson-s-of-shetland-spindrift-249"},"252":{"name":"Birch","code":"252","hex":"#4e3e31","wool":"jamieson-s-of-shetland-spindrift-252"},"253":{"name":"Seaweed","code":"253","hex":"#6f674d","wool":"jamieson-s-of-shetland-spindrift-253"},"258":{"name":"Peacock","code":"258","hex":"#3e687c","wool":"jamieson-s-of-shetland-spindrift-258"},"261":{"name":"Paprika","code":"261","hex":"#a34741","wool":"jamieson-s-of-shetland-spindrift-261"},"268":{"name":"Dog Rose","code":"268","hex":"#e9c4c1","wool":"jamieson-s-of-shetland-spindrift-268"},"271":{"name":"Flame","code":"271","hex":"#fb7363","wool":"jamieson-s-of-shetland-spindrift-271"},"272":{"name":"Fog","code":"272","hex":"#c0afa0","wool":"jamieson-s-of-shetland-spindrift-272"},"274":{"name":"Green Mist","code":"274","hex":"#bac7bd","wool":"jamieson-s-of-shetland-spindrift-274"},"286":{"name":"Moorgrass","code":"286","hex":"#759372","wool":"jamieson-s-of-shetland-spindrift-286"},"289":{"name":"Gold","code":"289","hex":"#cfb151","wool":"jamieson-s-of-shetland-spindrift-289"},"290":{"name":"Oyster","code":"290","hex":"#d8b9a3","wool":"jamieson-s-of-shetland-spindrift-290"},"292":{"name":"Pine Forest","code":"292","hex":"#273233","wool":"jamieson-s-of-shetland-spindrift-292"},"293":{"name":"Port Wine","code":"293","hex":"#382229","wool":"jamieson-s-of-shetland-spindrift-293"},"294":{"name":"Blueberry","code":"294","hex":"#4a3648","wool":"jamieson-s-of-shetland-spindrift-294"},"301":{"name":"Salmon","code":"301","hex":"#df9790","wool":"jamieson-s-of-shetland-spindrift-301"},"304":{"name":"White","code":"304","hex":"#f1f1e7","wool":"jamieson-s-of-shetland-spindrift-304"},"308":{"name":"Tangerine","code":"308","hex":"#ff8344","wool":"jamieson-s-of-shetland-spindrift-308"},"319":{"name":"Artichoke","code":"319","hex":"#7a7b62","wool":"jamieson-s-of-shetland-spindrift-319"},"320":{"name":"Steel","code":"320","hex":"#aeb0a9","wool":"jamieson-s-of-shetland-spindrift-320"},"322":{"name":"Lomond","code":"322","hex":"#808893","wool":"jamieson-s-of-shetland-spindrift-322"},"323":{"name":"Cardinal","code":"323","hex":"#822232","wool":"jamieson-s-of-shetland-spindrift-323"},"329":{"name":"Laurel","code":"329","hex":"#8da080","wool":"jamieson-s-of-shetland-spindrift-329"},"336":{"name":"Conifer","code":"336","hex":"#3c5141","wool":"jamieson-s-of-shetland-spindrift-336"},"337":{"name":"Oatmeal","code":"337","hex":"#bfa076","wool":"jamieson-s-of-shetland-spindrift-337"},"342":{"name":"Cashew","code":"342","hex":"#c9a975","wool":"jamieson-s-of-shetland-spindrift-342"},"343":{"name":"Ivory","code":"343","hex":"#e3d9be","wool":"jamieson-s-of-shetland-spindrift-343"},"350":{"name":"Lemon","code":"350","hex":"#f0e693","wool":"jamieson-s-of-shetland-spindrift-350"},"375":{"name":"Flax","code":"375","hex":"#d9b665","wool":"jamieson-s-of-shetland-spindrift-375"},"390":{"name":"Daffodil","code":"390","hex":"#e5c84a","wool":"jamieson-s-of-shetland-spindrift-390"},"400":{"name":"Mimosa","code":"400","hex":"#f4e22a","wool":"jamieson-s-of-shetland-spindrift-400"},"410":{"name":"Cornfield","code":"410","hex":"#f1a115","wool":"jamieson-s-of-shetland-spindrift-410"},"423":{"name":"Burnt Ochre","code":"423","hex":"#b68f49","wool":"jamieson-s-of-shetland-spindrift-423"},"425":{"name":"Mustard","code":"425","hex":"#d99221","wool":"jamieson-s-of-shetland-spindrift-425"},"429":{"name":"Old Gold","code":"429","hex":"#715424","wool":"jamieson-s-of-shetland-spindrift-429"},"435":{"name":"Apricot","code":"435","hex":"#fbb388","wool":"jamieson-s-of-shetland-spindrift-435"},"440":{"name":"Peach","code":"440","hex":"#fbcca7","wool":"jamieson-s-of-shetland-spindrift-440"},"462":{"name":"Ginger","code":"462","hex":"#c32321","wool":"jamieson-s-of-shetland-spindrift-462"},"470":{"name":"Pumpkin","code":"470","hex":"#f1481f","wool":"jamieson-s-of-shetland-spindrift-470"},"478":{"name":"Amber","code":"478","hex":"#db5f23","wool":"jamieson-s-of-shetland-spindrift-478"},"500":{"name":"Scarlet","code":"500","hex":"#e11c2d","wool":"jamieson-s-of-shetland-spindrift-500"},"517":{"name":"Mantilla","code":"517","hex":"#72273d","wool":"jamieson-s-of-shetland-spindrift-517"},"524":{"name":"Poppy","code":"524","hex":"#c42c31","wool":"jamieson-s-of-shetland-spindrift-524"},"525":{"name":"Crimson","code":"525","hex":"#af1b2b","wool":"jamieson-s-of-shetland-spindrift-525"},"526":{"name":"Spice","code":"526","hex":"#c63d45","wool":"jamieson-s-of-shetland-spindrift-526"},"530":{"name":"Fuchsia","code":"530","hex":"#f2294f","wool":"jamieson-s-of-shetland-spindrift-530"},"540":{"name":"Coral","code":"540","hex":"#e8847d","wool":"jamieson-s-of-shetland-spindrift-540"},"547":{"name":"Orchid","code":"547","hex":"#d1c0c0","wool":"jamieson-s-of-shetland-spindrift-547"},"550":{"name":"Rose","code":"550","hex":"#ebbdbe","wool":"jamieson-s-of-shetland-spindrift-550"},"555":{"name":"Blossom","code":"555","hex":"#f0b2af","wool":"jamieson-s-of-shetland-spindrift-555"},"562":{"name":"Cyclamen","code":"562","hex":"#ab7783","wool":"jamieson-s-of-shetland-spindrift-562"},"563":{"name":"Rouge","code":"563","hex":"#97415b","wool":"jamieson-s-of-shetland-spindrift-563"},"570":{"name":"Sorbet","code":"570","hex":"#df8195","wool":"jamieson-s-of-shetland-spindrift-570"},"572":{"name":"Redcurrant","code":"572","hex":"#8e2f3c","wool":"jamieson-s-of-shetland-spindrift-572"},"580":{"name":"Cherry","code":"580","hex":"#7f1d31","wool":"jamieson-s-of-shetland-spindrift-580"},"581":{"name":"Peony","code":"581","hex":"#a64b5b","wool":"jamieson-s-of-shetland-spindrift-581"},"587":{"name":"Madder","code":"587","hex":"#891e25","wool":"jamieson-s-of-shetland-spindrift-587"},"595":{"name":"Maroon","code":"595","hex":"#571a22","wool":"jamieson-s-of-shetland-spindrift-595"},"596":{"name":"Clover","code":"596","hex":"#70455d","wool":"jamieson-s-of-shetland-spindrift-596"},"598":{"name":"Mulberry","code":"598","hex":"#312833","wool":"jamieson-s-of-shetland-spindrift-598"},"599":{"name":"Zodiac","code":"599","hex":"#452d4c","wool":"jamieson-s-of-shetland-spindrift-599"},"603":{"name":"Pot-Pourri","code":"603","hex":"#af8f93","wool":"jamieson-s-of-shetland-spindrift-603"},"610":{"name":"Purple","code":"610","hex":"#665887","wool":"jamieson-s-of-shetland-spindrift-610"},"615":{"name":"Hyacinth","code":"615","hex":"#938ca6","wool":"jamieson-s-of-shetland-spindrift-615"},"616":{"name":"Anemone","code":"616","hex":"#9878ad","wool":"jamieson-s-of-shetland-spindrift-616"},"617":{"name":"Lavender","code":"617","hex":"#a992ab","wool":"jamieson-s-of-shetland-spindrift-617"},"620":{"name":"Lilac","code":"620","hex":"#bbb3c4","wool":"jamieson-s-of-shetland-spindrift-620"},"633":{"name":"Jupiter","code":"633","hex":"#745466","wool":"jamieson-s-of-shetland-spindrift-633"},"640":{"name":"Stonehenge","code":"640","hex":"#495760","wool":"jamieson-s-of-shetland-spindrift-640"},"655":{"name":"China Blue","code":"655","hex":"#aac6dc","wool":"jamieson-s-of-shetland-spindrift-655"},"660":{"name":"Lagoon","code":"660","hex":"#7ca0c5","wool":"jamieson-s-of-shetland-spindrift-660"},"665":{"name":"Bluebell","code":"665","hex":"#6385c5","wool":"jamieson-s-of-shetland-spindrift-665"},"676":{"name":"Sapphire","code":"676","hex":"#4679a7","wool":"jamieson-s-of-shetland-spindrift-676"},"677":{"name":"Stonewash","code":"677","hex":"#41565b","wool":"jamieson-s-of-shetland-spindrift-677"},"684":{"name":"Cobalt","code":"684","hex":"#363f73","wool":"jamieson-s-of-shetland-spindrift-684"},"685":{"name":"Delph","code":"685","hex":"#556aa0","wool":"jamieson-s-of-shetland-spindrift-685"},"688":{"name":"Mermaid","code":"688","hex":"#327c7f","wool":"jamieson-s-of-shetland-spindrift-688"},"707":{"name":"Eclipse","code":"707","hex":"#2a283c","wool":"jamieson-s-of-shetland-spindrift-707"},"710":{"name":"Gentian","code":"710","hex":"#302f4f","wool":"jamieson-s-of-shetland-spindrift-710"},"720":{"name":"Dewdrop","code":"720","hex":"#acc0b7","wool":"jamieson-s-of-shetland-spindrift-720"},"722":{"name":"Mirage","code":"722","hex":"#627691","wool":"jamieson-s-of-shetland-spindrift-722"},"726":{"name":"Prussian","code":"726","hex":"#373e59","wool":"jamieson-s-of-shetland-spindrift-726"},"727":{"name":"Admiral Navy","code":"727","hex":"#2a2a3b","wool":"jamieson-s-of-shetland-spindrift-727"},"730":{"name":"Dark Navy","code":"730","hex":"#1e1e24","wool":"jamieson-s-of-shetland-spindrift-730"},"750":{"name":"Petrol","code":"750","hex":"#2f6095","wool":"jamieson-s-of-shetland-spindrift-750"},"757":{"name":"Splash","code":"757","hex":"#2a94b7","wool":"jamieson-s-of-shetland-spindrift-757"},"760":{"name":"Caspian","code":"760","hex":"#66aeb4","wool":"jamieson-s-of-shetland-spindrift-760"},"763":{"name":"Pacific","code":"763","hex":"#576375","wool":"jamieson-s-of-shetland-spindrift-763"},"764":{"name":"Cloud","code":"764","hex":"#b6d2d5","wool":"jamieson-s-of-shetland-spindrift-764"},"766":{"name":"Sage","code":"766","hex":"#58685b","wool":"jamieson-s-of-shetland-spindrift-766"},"768":{"name":"Eggshell","code":"768","hex":"#c8d0c3","wool":"jamieson-s-of-shetland-spindrift-768"},"769":{"name":"Willow","code":"769","hex":"#a6b699","wool":"jamieson-s-of-shetland-spindrift-769"},"770":{"name":"Mint","code":"770","hex":"#75b398","wool":"jamieson-s-of-shetland-spindrift-770"},"785":{"name":"Apple","code":"785","hex":"#94c686","wool":"jamieson-s-of-shetland-spindrift-785"},"788":{"name":"Leaf","code":"788","hex":"#2c4828","wool":"jamieson-s-of-shetland-spindrift-788"},"790":{"name":"Celtic","code":"790","hex":"#388c48","wool":"jamieson-s-of-shetland-spindrift-790"},"794":{"name":"Eucalyptus","code":"794","hex":"#66897d","wool":"jamieson-s-of-shetland-spindrift-794"},"800":{"name":"Tartan","code":"800","hex":"#1e3f2e","wool":"jamieson-s-of-shetland-spindrift-800"},"805":{"name":"Spruce","code":"805","hex":"#356e53","wool":"jamieson-s-of-shetland-spindrift-805"},"812":{"name":"Prairie","code":"812","hex":"#4b6637","wool":"jamieson-s-of-shetland-spindrift-812"},"815":{"name":"Ivy","code":"815","hex":"#56643e","wool":"jamieson-s-of-shetland-spindrift-815"},"820":{"name":"Bottle","code":"820","hex":"#1e2f2d","wool":"jamieson-s-of-shetland-spindrift-820"},"821":{"name":"Rosemary","code":"821","hex":"#3c5954","wool":"jamieson-s-of-shetland-spindrift-821"},"825":{"name":"Olive","code":"825","hex":"#3d3925","wool":"jamieson-s-of-shetland-spindrift-825"},"868":{"name":"Leather","code":"868","hex":"#3d312a","wool":"jamieson-s-of-shetland-spindrift-868"},"870":{"name":"Cocoa","code":"870","hex":"#a94a35","wool":"jamieson-s-of-shetland-spindrift-870"},"879":{"name":"Copper","code":"879","hex":"#582424","wool":"jamieson-s-of-shetland-spindrift-879"},"880":{"name":"Coffee","code":"880","hex":"#523327","wool":"jamieson-s-of-shetland-spindrift-880"},"890":{"name":"Mocha","code":"890","hex":"#4f3f2f","wool":"jamieson-s-of-shetland-spindrift-890"},"929":{"name":"Aqua","code":"929","hex":"#82bab8","wool":"jamieson-s-of-shetland-spindrift-929"},"970":{"name":"Espresso","code":"970","hex":"#2d201d","wool":"jamieson-s-of-shetland-spindrift-970"},"998":{"name":"Autumn","code":"998","hex":"#866b3d","wool":"jamieson-s-of-shetland-spindrift-998"},"999":{"name":"Black","code":"999","hex":"#1c1c1c","wool":"jamieson-s-of-shetland-spindrift-999"},"1010":{"name":"Seabright","code":"1010","hex":"#649eaf","wool":"jamieson-s-of-shetland-spindrift-1010"},"1020":{"name":"Nighthawk","code":"1020","hex":"#2e5560","wool":"jamieson-s-of-shetland-spindrift-1020"},"1130":{"name":"Lichen","code":"1130","hex":"#bfb992","wool":"jamieson-s-of-shetland-spindrift-1130"},"1140":{"name":"Granny Smith","code":"1140","hex":"#a5ab59","wool":"jamieson-s-of-shetland-spindrift-1140"},"1160":{"name":"Scotch Broom","code":"1160","hex":"#e2ab3f","wool":"jamieson-s-of-shetland-spindrift-1160"},"1190":{"name":"Burnt Umber","code":"1190","hex":"#9b5d30","wool":"jamieson-s-of-shetland-spindrift-1190"},"1200":{"name":"Nutmeg","code":"1200","hex":"#d4724f","wool":"jamieson-s-of-shetland-spindrift-1200"},"1260":{"name":"Raspberry","code":"1260","hex":"#7b3751","wool":"jamieson-s-of-shetland-spindrift-1260"},"1270":{"name":"Purple Haze","code":"1270","hex":"#6f5d6b","wool":"jamieson-s-of-shetland-spindrift-1270"},"1290":{"name":"Loganberry","code":"1290","hex":"#4f3453","wool":"jamieson-s-of-shetland-spindrift-1290"},"1300":{"name":"Aubretia","code":"1300","hex":"#55458b","wool":"jamieson-s-of-shetland-spindrift-1300"},"1340":{"name":"Cosmos","code":"1340","hex":"#222325","wool":"jamieson-s-of-shetland-spindrift-1340"},"1341":{"name":"Black Ice","code":"1341","hex":"#5b5d62","wool":"jamieson-s-of-shetland-spindrift-1341"},"1390":{"name":"Highland Mist","code":"1390","hex":"#929da0","wool":"jamieson-s-of-shetland-spindrift-1390"}}'),palettes:JSON.parse(`[{"id":"naturals","family":"Shetland and Fair Isle","name":"Shetland naturals","note":"Undyed: the sheep's own colours, by their Shetland names.","yarns":["104","105","106","103","107","108","102","101"],"light":{"maps":{"2014":{"B":"104","D":"101","A":"107","C":"107","E":"108"},"2015":{"B":"104","C":"101","D":"103","A":"103"},"2016":{"E":"104","D":"105","A":"108","B":"101","C":"102"},"2017":{"A":"104","B":"108","C":"102"},"2018":{"A":"104","B":"108","C":"102","D":"101","E":"102"},"2019":{"F":"104","D":"103","G":"101","A":"102","C":"103","B":"101","E":"108"},"2020":{"A":"104","B":"102","C":"108","D":"101","E":"108"},"2021":{"A":"104","E":"104","B":"102","C":"102","D":"108","F":"101"},"2022":{"A":"104","C":"108","E":"104","B":"102","D":"101"},"2023":{"A":"104","B":"102","C":"102","D":"101","E":"101","F":"108"},"2024":{"A":"104","B":"101","C":"102","D":"108","E":"101"},"2025":{"A":"104","C":"104","E":"104","G":"104","B":"102","D":"102","F":"101","H":"108"},"2026":{"B":"104","D":"104","F":"104","A":"101","C":"108","E":"102"}}},"dark":{"maps":{"2014":{"B":"101","D":"104","A":"107","C":"107","E":"103"},"2015":{"B":"104","C":"101","D":"101","A":"108"},"2016":{"E":"101","D":"108","A":"106","B":"103","C":"105"},"2017":{"A":"101","B":"103","C":"106"},"2018":{"A":"101","B":"103","C":"106","D":"104","E":"105"},"2019":{"F":"104","D":"101","G":"102","A":"103","C":"101","B":"105","E":"106"},"2020":{"A":"101","B":"105","C":"103","D":"104","E":"106"},"2021":{"A":"101","E":"101","B":"106","C":"105","D":"103","F":"104"},"2022":{"A":"101","C":"103","E":"101","B":"105","D":"106"},"2023":{"A":"101","B":"105","C":"106","D":"105","E":"104","F":"103"},"2024":{"A":"101","B":"105","C":"103","D":"106","E":"104"},"2025":{"A":"101","C":"101","E":"101","G":"101","B":"105","D":"106","F":"104","H":"103"},"2026":{"B":"101","D":"101","F":"101","A":"106","C":"103","E":"105"}}}},{"id":"early","family":"Shetland and Fair Isle","name":"Indigo, madder and white","note":"Early Fair Isle: natural white and moorit with imported indigo and madder and a plant-dyed yellow.","yarns":["104","105","230","676","108","587","727"],"light":{"maps":{"2014":{"B":"104","D":"727","A":"676","C":"676","E":"108"},"2015":{"B":"104","C":"727","D":"230","A":"230"},"2016":{"E":"104","D":"105","A":"587","B":"727","C":"108"},"2017":{"A":"104","B":"108","C":"727"},"2018":{"A":"104","B":"108","C":"587","D":"587","E":"727"},"2019":{"F":"104","D":"230","G":"676","A":"727","C":"230","B":"587","E":"108"},"2020":{"A":"104","B":"587","C":"108","D":"727","E":"108"},"2021":{"A":"104","E":"104","B":"587","C":"587","D":"108","F":"727"},"2022":{"A":"104","C":"108","E":"104","B":"727","D":"587"},"2023":{"A":"104","B":"587","C":"587","D":"727","E":"727","F":"108"},"2024":{"A":"104","B":"587","C":"108","D":"108","E":"727"},"2025":{"A":"104","C":"104","E":"104","G":"104","B":"587","D":"587","F":"727","H":"108"},"2026":{"B":"104","D":"104","F":"104","A":"587","C":"108","E":"727"}}},"dark":{"maps":{"2014":{"B":"727","D":"104","A":"676","C":"676","E":"230"},"2015":{"B":"104","C":"727","D":"727","A":"108"},"2016":{"E":"727","D":"108","A":"105","B":"104","C":"230"},"2017":{"A":"727","B":"105","C":"104"},"2018":{"A":"727","B":"230","C":"105","D":"104","E":"105"},"2019":{"F":"104","D":"727","G":"108","A":"105","C":"727","B":"104","E":"230"},"2020":{"A":"727","B":"105","C":"230","D":"104","E":"230"},"2021":{"A":"727","E":"727","B":"105","C":"105","D":"230","F":"104"},"2022":{"A":"727","C":"230","E":"727","B":"104","D":"105"},"2023":{"A":"727","B":"105","C":"105","D":"104","E":"104","F":"230"},"2024":{"A":"727","B":"105","C":"230","D":"230","E":"104"},"2025":{"A":"727","C":"727","E":"727","G":"727","B":"105","D":"105","F":"104","H":"230"},"2026":{"B":"727","D":"727","F":"727","A":"105","C":"230","E":"104"}}}},{"id":"twenties","family":"Shetland and Fair Isle","name":"Fawn and grey, 1920s","note":"The Prince of Wales years: grounds of fawn or grey, the bands in blue, gold, red, green, brown and black.","yarns":["104","105","289","106","108","102","525","147","684","101"],"light":{"maps":{"2014":{"B":"105","D":"101","A":"108","C":"102","E":"147"},"2015":{"B":"104","C":"101","D":"102","A":"108"},"2016":{"E":"105","D":"104","A":"108","B":"684","C":"147"},"2017":{"A":"105","B":"684","C":"101"},"2018":{"A":"105","B":"108","C":"147","D":"525","E":"102"},"2019":{"F":"104","D":"101","G":"102","A":"106","C":"684","B":"102","E":"147"},"2020":{"A":"105","B":"525","C":"102","D":"684","E":"108"},"2021":{"A":"105","E":"105","B":"684","C":"102","D":"108","F":"101"},"2022":{"A":"105","C":"108","E":"105","B":"102","D":"101"},"2023":{"A":"105","B":"525","C":"102","D":"684","E":"147","F":"108"},"2024":{"A":"105","B":"684","C":"102","D":"147","E":"101"},"2025":{"A":"105","C":"105","E":"105","G":"105","B":"102","D":"525","F":"147","H":"108"},"2026":{"B":"105","D":"105","F":"105","A":"101","C":"102","E":"684"}}},"dark":{"maps":{"2014":{"B":"101","D":"104","A":"147","C":"102","E":"108"},"2015":{"B":"104","C":"101","D":"102","A":"102"},"2016":{"E":"102","D":"101","A":"106","B":"105","C":"289"},"2017":{"A":"102","B":"106","C":"105"},"2018":{"A":"102","B":"106","C":"105","D":"289","E":"104"},"2019":{"F":"104","D":"102","G":"101","A":"106","C":"102","B":"105","E":"289"},"2020":{"A":"102","B":"105","C":"289","D":"104","E":"106"},"2021":{"A":"102","E":"102","B":"289","C":"105","D":"106","F":"104"},"2022":{"A":"102","C":"106","E":"102","B":"104","D":"105"},"2023":{"A":"102","B":"289","C":"105","D":"104","E":"104","F":"106"},"2024":{"A":"102","B":"105","C":"106","D":"289","E":"104"},"2025":{"A":"102","C":"102","E":"102","G":"102","B":"105","D":"289","F":"104","H":"106"},"2026":{"B":"102","D":"102","F":"102","A":"289","C":"106","E":"105"}}}},{"id":"vintage","family":"Shetland and Fair Isle","name":"Vintage allover, 1930s","note":"The Aal Ower Toorie's own Vintage yarns, from the Guild's 1930s graph book, over every year.","yarns":["104","105","390","1200","676","108","147","587"],"light":{"maps":{"2014":{"B":"105","D":"147","A":"1200","C":"1200","E":"1200"},"2015":{"B":"104","C":"587","D":"1200","A":"1200"},"2016":{"E":"105","D":"104","A":"108","B":"676","C":"147"},"2017":{"A":"105","B":"676","C":"108"},"2018":{"A":"105","B":"676","C":"147","D":"587","E":"108"},"2019":{"F":"104","D":"1200","G":"147","A":"105","C":"1200","B":"587","E":"147"},"2020":{"A":"105","B":"147","C":"676","D":"587","E":"108"},"2021":{"A":"105","E":"105","B":"108","C":"147","D":"676","F":"587"},"2022":{"A":"105","C":"676","E":"105","B":"147","D":"108"},"2023":{"A":"105","B":"108","C":"108","D":"147","E":"587","F":"676"},"2024":{"A":"105","B":"587","C":"676","D":"108","E":"147"},"2025":{"A":"105","C":"105","E":"105","G":"105","B":"108","D":"147","F":"587","H":"676"},"2026":{"B":"105","D":"105","F":"105","A":"587","C":"676","E":"108"}}},"dark":{"maps":{"2014":{"B":"147","D":"104","A":"1200","C":"1200","E":"1200"},"2015":{"B":"104","C":"587","D":"108","A":"1200"},"2016":{"E":"108","D":"676","A":"105","B":"104","C":"390"},"2017":{"A":"108","B":"105","C":"104"},"2018":{"A":"108","B":"390","C":"105","D":"104","E":"105"},"2019":{"F":"104","D":"108","G":"676","A":"105","C":"108","B":"104","E":"390"},"2020":{"A":"108","B":"105","C":"390","D":"104","E":"390"},"2021":{"A":"108","E":"108","B":"105","C":"105","D":"390","F":"104"},"2022":{"A":"108","C":"390","E":"108","B":"104","D":"105"},"2023":{"A":"108","B":"105","C":"105","D":"104","E":"104","F":"390"},"2024":{"A":"108","B":"104","C":"105","D":"390","E":"104"},"2025":{"A":"108","C":"108","E":"108","G":"108","B":"105","D":"105","F":"104","H":"390"},"2026":{"B":"108","D":"108","F":"108","A":"105","C":"390","E":"104"}}}},{"id":"lopi","family":"North Atlantic and Scandinavia","name":"Icelandic greys","note":"Lopapeysa colours: natural greys from near-white to black, a grey ground and black-and-white pattern.","yarns":["104","113","103","111","110","102","101"],"light":{"maps":{"2014":{"B":"113","D":"101","A":"111","C":"111","E":"102"},"2015":{"B":"104","C":"101","D":"103","A":"103"},"2016":{"E":"113","D":"104","A":"102","B":"101","C":"110"},"2017":{"A":"113","B":"110","C":"102"},"2018":{"A":"113","B":"110","C":"102","D":"101","E":"102"},"2019":{"F":"104","D":"103","G":"101","A":"102","C":"103","B":"101","E":"102"},"2020":{"A":"113","B":"102","C":"110","D":"101","E":"110"},"2021":{"A":"113","E":"113","B":"102","C":"102","D":"110","F":"101"},"2022":{"A":"113","C":"110","E":"113","B":"102","D":"101"},"2023":{"A":"113","B":"102","C":"102","D":"101","E":"101","F":"110"},"2024":{"A":"113","B":"102","C":"110","D":"110","E":"101"},"2025":{"A":"113","C":"113","E":"113","G":"113","B":"102","D":"102","F":"101","H":"110"},"2026":{"B":"113","D":"113","F":"113","A":"101","C":"110","E":"102"}}},"dark":{"maps":{"2014":{"B":"102","D":"104","A":"103","C":"103","E":"103"},"2015":{"B":"104","C":"101","D":"102","A":"102"},"2016":{"E":"102","D":"110","A":"104","B":"113","C":"103"},"2017":{"A":"102","B":"103","C":"113"},"2018":{"A":"102","B":"103","C":"113","D":"104","E":"113"},"2019":{"F":"104","D":"102","G":"110","A":"113","C":"102","B":"104","E":"103"},"2020":{"A":"102","B":"113","C":"103","D":"104","E":"103"},"2021":{"A":"102","E":"102","B":"113","C":"113","D":"103","F":"104"},"2022":{"A":"102","C":"103","E":"102","B":"113","D":"104"},"2023":{"A":"102","B":"113","C":"113","D":"104","E":"104","F":"103"},"2024":{"A":"102","B":"104","C":"103","D":"103","E":"113"},"2025":{"A":"102","C":"102","E":"102","G":"102","B":"113","D":"113","F":"104","H":"103"},"2026":{"B":"102","D":"102","F":"102","A":"104","C":"103","E":"113"}}}},{"id":"selbu","family":"North Atlantic and Scandinavia","name":"Black and white","note":"Selbu, Setesdal and the Faroes: two undyed colours, a grey only where a picture needs a third, and a touch of red.","yarns":["104","103","587","101"],"light":{"maps":{"2014":{"B":"104","D":"101","A":"103","C":"103","E":"103"},"2015":{"B":"104","C":"101","D":"103","A":"103"},"2016":{"E":"104","D":"103","A":"101","B":"101","C":"101"},"2017":{"A":"104","B":"101","C":"101"},"2018":{"A":"104","B":"101","C":"101","D":"101","E":"101"},"2019":{"F":"104","D":"103","G":"101","A":"104","C":"101","B":"101","E":"587"},"2020":{"A":"104","B":"101","C":"101","D":"101","E":"101"},"2021":{"A":"104","E":"104","B":"101","C":"101","D":"101","F":"101"},"2022":{"A":"104","C":"101","E":"104","B":"101","D":"101"},"2023":{"A":"104","B":"587","C":"101","D":"101","E":"101","F":"587"},"2024":{"A":"104","B":"101","C":"101","D":"101","E":"101"},"2025":{"A":"104","C":"104","E":"104","G":"104","B":"101","D":"101","F":"101","H":"101"},"2026":{"B":"104","D":"104","F":"104","A":"101","C":"101","E":"101"}}},"dark":{"maps":{"2014":{"B":"101","D":"104","A":"103","C":"103","E":"103"},"2015":{"B":"104","C":"101","D":"101","A":"103"},"2016":{"E":"101","D":"103","A":"104","B":"104","C":"104"},"2017":{"A":"101","B":"104","C":"104"},"2018":{"A":"101","B":"104","C":"104","D":"104","E":"104"},"2019":{"F":"104","D":"101","G":"103","A":"104","C":"101","B":"104","E":"104"},"2020":{"A":"101","B":"104","C":"104","D":"104","E":"104"},"2021":{"A":"101","E":"101","B":"104","C":"104","D":"104","F":"104"},"2022":{"A":"101","C":"104","E":"101","B":"104","D":"104"},"2023":{"A":"101","B":"104","C":"104","D":"104","E":"104","F":"103"},"2024":{"A":"101","B":"104","C":"104","D":"104","E":"104"},"2025":{"A":"101","C":"101","E":"101","G":"101","B":"104","D":"104","F":"104","H":"104"},"2026":{"B":"101","D":"101","F":"101","A":"104","C":"104","E":"104"}}}},{"id":"marius","family":"North Atlantic and Scandinavia","name":"Marius: navy, white, red","note":"Norway's Mariusgenser of 1953, in the flag's three colours.","yarns":["104","500","730"],"light":{"maps":{"2014":{"B":"104","D":"730","A":"500","C":"500","E":"500"},"2015":{"B":"104","C":"730","D":"500","A":"500"},"2016":{"E":"104","D":"500","A":"730","B":"730","C":"500"},"2017":{"A":"104","B":"500","C":"730"},"2018":{"A":"104","B":"500","C":"730","D":"730","E":"730"},"2019":{"F":"104","D":"500","G":"730","A":"104","C":"500","B":"730","E":"730"},"2020":{"A":"104","B":"730","C":"500","D":"730","E":"500"},"2021":{"A":"104","E":"104","B":"730","C":"500","D":"500","F":"730"},"2022":{"A":"104","C":"500","E":"104","B":"730","D":"730"},"2023":{"A":"104","B":"730","C":"500","D":"730","E":"730","F":"500"},"2024":{"A":"104","B":"730","C":"500","D":"500","E":"730"},"2025":{"A":"104","C":"104","E":"104","G":"104","B":"730","D":"500","F":"730","H":"500"},"2026":{"B":"104","D":"104","F":"104","A":"730","C":"500","E":"730"}}},"dark":{"maps":{"2014":{"B":"730","D":"104","A":"500","C":"500","E":"500"},"2015":{"B":"104","C":"730","D":"730","A":"500"},"2016":{"E":"730","D":"500","A":"104","B":"104","C":"500"},"2017":{"A":"730","B":"500","C":"104"},"2018":{"A":"730","B":"500","C":"104","D":"104","E":"104"},"2019":{"F":"104","D":"730","G":"500","A":"104","C":"730","B":"104","E":"500"},"2020":{"A":"730","B":"104","C":"500","D":"104","E":"500"},"2021":{"A":"730","E":"730","B":"500","C":"104","D":"500","F":"104"},"2022":{"A":"730","C":"500","E":"730","B":"104","D":"104"},"2023":{"A":"730","B":"104","C":"500","D":"104","E":"104","F":"500"},"2024":{"A":"730","B":"104","C":"500","D":"500","E":"104"},"2025":{"A":"730","C":"730","E":"730","G":"730","B":"104","D":"500","F":"104","H":"500"},"2026":{"B":"730","D":"730","F":"730","A":"104","C":"500","E":"104"}}}},{"id":"bohus","family":"North Atlantic and Scandinavia","name":"Bohus blues","note":"Bohus Stickning's way: many close, heathered shades of one colour, soft contrast, one small bright.","yarns":["655","134","1010","175","722","150","160"],"light":{"maps":{"2014":{"B":"655","D":"160","A":"175","C":"175","E":"722"},"2015":{"B":"655","C":"160","D":"175","A":"175"},"2016":{"E":"655","D":"175","A":"160","B":"150","C":"722"},"2017":{"A":"655","B":"722","C":"150"},"2018":{"A":"655","B":"722","C":"150","D":"160","E":"150"},"2019":{"F":"655","D":"175","G":"150","A":"655","C":"175","B":"160","E":"150"},"2020":{"A":"655","B":"150","C":"722","D":"160","E":"722"},"2021":{"A":"655","E":"655","B":"150","C":"150","D":"722","F":"160"},"2022":{"A":"655","C":"722","E":"655","B":"150","D":"160"},"2023":{"A":"655","B":"150","C":"150","D":"160","E":"160","F":"722"},"2024":{"A":"655","B":"160","C":"722","D":"150","E":"160"},"2025":{"A":"655","C":"655","E":"655","G":"655","B":"150","D":"150","F":"160","H":"722"},"2026":{"B":"655","D":"655","F":"655","A":"150","C":"722","E":"160"}}},"dark":{"maps":{"2014":{"B":"160","D":"655","A":"722","C":"722","E":"175"},"2015":{"B":"655","C":"160","D":"160","A":"722"},"2016":{"E":"160","D":"722","A":"655","B":"134","C":"175"},"2017":{"A":"160","B":"175","C":"134"},"2018":{"A":"160","B":"175","C":"134","D":"655","E":"134"},"2019":{"F":"655","D":"160","G":"722","A":"134","C":"160","B":"655","E":"1010"},"2020":{"A":"160","B":"134","C":"175","D":"655","E":"175"},"2021":{"A":"160","E":"160","B":"134","C":"134","D":"175","F":"655"},"2022":{"A":"160","C":"175","E":"160","B":"655","D":"134"},"2023":{"A":"160","B":"1010","C":"134","D":"655","E":"655","F":"175"},"2024":{"A":"160","B":"134","C":"175","D":"175","E":"655"},"2025":{"A":"160","C":"160","E":"160","G":"160","B":"134","D":"134","F":"655","H":"175"},"2026":{"B":"160","D":"160","F":"160","A":"655","C":"175","E":"134"}}}},{"id":"muhu","family":"The Baltic","name":"Muhu brights","note":"Estonia's Muhu island: black grounds with fluorescent pink, orange, yellow and red, and white in older pieces.","yarns":["104","410","470","530","790","500","999"],"light":{"maps":{"2014":{"B":"104","D":"999","A":"530","C":"790","E":"500"},"2015":{"B":"104","C":"999","D":"790","A":"790"},"2016":{"E":"104","D":"410","A":"500","B":"999","C":"790"},"2017":{"A":"104","B":"790","C":"999"},"2018":{"A":"104","B":"470","C":"790","D":"530","E":"999"},"2019":{"F":"104","D":"999","G":"790","A":"410","C":"790","B":"470","E":"790"},"2020":{"A":"104","B":"500","C":"790","D":"999","E":"530"},"2021":{"A":"104","E":"104","B":"530","C":"790","D":"470","F":"999"},"2022":{"A":"104","C":"530","E":"104","B":"790","D":"999"},"2023":{"A":"104","B":"530","C":"790","D":"999","E":"500","F":"470"},"2024":{"A":"104","B":"500","C":"530","D":"790","E":"999"},"2025":{"A":"104","C":"104","E":"104","G":"104","B":"790","D":"500","F":"999","H":"470"},"2026":{"B":"104","D":"104","F":"104","A":"500","C":"790","E":"999"}}},"dark":{"maps":{"2014":{"B":"999","D":"104","A":"500","C":"790","E":"530"},"2015":{"B":"104","C":"999","D":"999","A":"790"},"2016":{"E":"999","D":"790","A":"410","B":"104","C":"790"},"2017":{"A":"999","B":"790","C":"470"},"2018":{"A":"999","B":"790","C":"104","D":"410","E":"530"},"2019":{"F":"104","D":"999","G":"790","A":"410","C":"999","B":"104","E":"470"},"2020":{"A":"999","B":"530","C":"790","D":"104","E":"500"},"2021":{"A":"999","E":"999","B":"530","C":"790","D":"500","F":"104"},"2022":{"A":"999","C":"790","E":"999","B":"104","D":"470"},"2023":{"A":"999","B":"470","C":"790","D":"104","E":"410","F":"500"},"2024":{"A":"999","B":"530","C":"500","D":"790","E":"410"},"2025":{"A":"999","C":"999","E":"999","G":"999","B":"790","D":"410","F":"104","H":"500"},"2026":{"B":"999","D":"999","F":"999","A":"470","C":"790","E":"530"}}}},{"id":"latvia","family":"The Baltic","name":"Latvian white ground","note":"Zemgale mittens: bright bands of red, green, blue and yellow on white, or on a deep red.","yarns":["304","1160","790","525","684","595"],"light":{"maps":{"2014":{"B":"304","D":"595","A":"1160","C":"790","E":"790"},"2015":{"B":"304","C":"595","D":"1160","A":"1160"},"2016":{"E":"304","D":"1160","A":"525","B":"684","C":"790"},"2017":{"A":"304","B":"684","C":"595"},"2018":{"A":"304","B":"790","C":"595","D":"525","E":"684"},"2019":{"F":"304","D":"1160","G":"684","A":"790","C":"1160","B":"595","E":"790"},"2020":{"A":"304","B":"684","C":"790","D":"595","E":"525"},"2021":{"A":"304","E":"304","B":"684","C":"525","D":"790","F":"595"},"2022":{"A":"304","C":"525","E":"304","B":"684","D":"595"},"2023":{"A":"304","B":"525","C":"684","D":"595","E":"595","F":"790"},"2024":{"A":"304","B":"595","C":"525","D":"790","E":"684"},"2025":{"A":"304","C":"304","E":"304","G":"304","B":"684","D":"525","F":"595","H":"790"},"2026":{"B":"304","D":"304","F":"304","A":"595","C":"790","E":"684"}}},"dark":{"maps":{"2014":{"B":"595","D":"304","A":"790","C":"790","E":"1160"},"2015":{"B":"304","C":"595","D":"595","A":"790"},"2016":{"E":"595","D":"684","A":"1160","B":"304","C":"790"},"2017":{"A":"595","B":"790","C":"304"},"2018":{"A":"595","B":"790","C":"1160","D":"1160","E":"304"},"2019":{"F":"304","D":"595","G":"684","A":"790","C":"595","B":"304","E":"1160"},"2020":{"A":"595","B":"1160","C":"790","D":"304","E":"790"},"2021":{"A":"595","E":"595","B":"1160","C":"1160","D":"790","F":"304"},"2022":{"A":"595","C":"790","E":"595","B":"304","D":"1160"},"2023":{"A":"595","B":"1160","C":"1160","D":"304","E":"304","F":"790"},"2024":{"A":"595","B":"304","C":"790","D":"790","E":"1160"},"2025":{"A":"595","C":"595","E":"595","G":"595","B":"1160","D":"1160","F":"304","H":"790"},"2026":{"B":"595","D":"595","F":"595","A":"1160","C":"790","E":"304"}}}},{"id":"andes","family":"Further afield","name":"Cochineal and indigo","note":"Andean chullos: cochineal reds and indigo with white and plant yellows.","yarns":["104","1160","470","805","525","580","727"],"light":{"maps":{"2014":{"B":"104","D":"727","A":"470","C":"805","E":"525"},"2015":{"B":"104","C":"727","D":"805","A":"805"},"2016":{"E":"104","D":"1160","A":"580","B":"727","C":"805"},"2017":{"A":"104","B":"580","C":"727"},"2018":{"A":"104","B":"805","C":"580","D":"525","E":"727"},"2019":{"F":"104","D":"470","G":"805","A":"727","C":"805","B":"727","E":"580"},"2020":{"A":"104","B":"580","C":"805","D":"727","E":"525"},"2021":{"A":"104","E":"104","B":"580","C":"525","D":"805","F":"727"},"2022":{"A":"104","C":"805","E":"104","B":"727","D":"580"},"2023":{"A":"104","B":"525","C":"805","D":"727","E":"580","F":"470"},"2024":{"A":"104","B":"580","C":"525","D":"805","E":"727"},"2025":{"A":"104","C":"104","E":"104","G":"104","B":"805","D":"580","F":"727","H":"470"},"2026":{"B":"104","D":"104","F":"104","A":"580","C":"805","E":"727"}}},"dark":{"maps":{"2014":{"B":"580","D":"104","A":"470","C":"470","E":"470"},"2015":{"B":"104","C":"727","D":"580","A":"805"},"2016":{"E":"580","D":"727","A":"470","B":"104","C":"1160"},"2017":{"A":"580","B":"1160","C":"104"},"2018":{"A":"580","B":"470","C":"1160","D":"1160","E":"104"},"2019":{"F":"104","D":"580","G":"727","A":"470","C":"580","B":"104","E":"1160"},"2020":{"A":"580","B":"1160","C":"470","D":"104","E":"470"},"2021":{"A":"580","E":"580","B":"1160","C":"1160","D":"470","F":"104"},"2022":{"A":"580","C":"470","E":"580","B":"104","D":"1160"},"2023":{"A":"580","B":"1160","C":"1160","D":"104","E":"104","F":"470"},"2024":{"A":"580","B":"104","C":"470","D":"1160","E":"104"},"2025":{"A":"580","C":"580","E":"580","G":"580","B":"1160","D":"1160","F":"104","H":"470"},"2026":{"B":"580","D":"580","F":"580","A":"1160","C":"470","E":"104"}}}},{"id":"sanquhar","family":"Further afield","name":"Sanquhar peat and gold","note":"Dumfriesshire's two-colour gloves: black and white, or brown and yellow; here the brown and yellow.","yarns":["289","1190","198"],"light":{"maps":{"2014":{"B":"289","D":"198","A":"1190","C":"1190","E":"1190"},"2015":{"B":"289","C":"198","D":"1190","A":"1190"},"2016":{"E":"289","D":"1190","A":"198","B":"198","C":"198"},"2017":{"A":"289","B":"198","C":"198"},"2018":{"A":"289","B":"198","C":"198","D":"198","E":"198"},"2019":{"F":"289","D":"1190","G":"198","A":"289","C":"198","B":"198","E":"198"},"2020":{"A":"289","B":"198","C":"198","D":"198","E":"198"},"2021":{"A":"289","E":"289","B":"198","C":"198","D":"198","F":"198"},"2022":{"A":"289","C":"198","E":"289","B":"198","D":"198"},"2023":{"A":"289","B":"198","C":"198","D":"198","E":"198","F":"1190"},"2024":{"A":"289","B":"198","C":"198","D":"198","E":"198"},"2025":{"A":"289","C":"289","E":"289","G":"289","B":"198","D":"198","F":"198","H":"198"},"2026":{"B":"289","D":"289","F":"289","A":"198","C":"198","E":"198"}}},"dark":{"maps":{"2014":{"B":"198","D":"289","A":"1190","C":"1190","E":"1190"},"2015":{"B":"289","C":"198","D":"198","A":"1190"},"2016":{"E":"198","D":"1190","A":"289","B":"289","C":"289"},"2017":{"A":"198","B":"289","C":"289"},"2018":{"A":"198","B":"289","C":"289","D":"289","E":"289"},"2019":{"F":"289","D":"198","G":"1190","A":"289","C":"198","B":"289","E":"289"},"2020":{"A":"198","B":"289","C":"289","D":"289","E":"289"},"2021":{"A":"198","E":"198","B":"289","C":"289","D":"289","F":"289"},"2022":{"A":"198","C":"289","E":"198","B":"289","D":"289"},"2023":{"A":"198","B":"289","C":"289","D":"289","E":"289","F":"1190"},"2024":{"A":"198","B":"289","C":"289","D":"289","E":"289"},"2025":{"A":"198","C":"198","E":"198","G":"198","B":"289","D":"289","F":"289","H":"289"},"2026":{"B":"198","D":"198","F":"198","A":"289","C":"289","E":"289"}}}},{"id":"buggiflooer","family":"From the hats","name":"Buggiflooer brights","note":"2023's black ground with turquoise, blue, lemon and its one red round, over every year.","yarns":["350","182","660","757","524","999"],"light":{"maps":{"2014":{"B":"350","D":"999","A":"660","C":"757","E":"524"},"2015":{"B":"350","C":"999","D":"660","A":"660"},"2016":{"E":"350","D":"182","A":"999","B":"757","C":"757"},"2017":{"A":"350","B":"757","C":"999"},"2018":{"A":"350","B":"757","C":"999","D":"999","E":"999"},"2019":{"F":"350","D":"660","G":"524","A":"999","C":"660","B":"999","E":"524"},"2020":{"A":"350","B":"999","C":"757","D":"999","E":"757"},"2021":{"A":"350","E":"350","B":"999","C":"757","D":"757","F":"999"},"2022":{"A":"350","C":"757","E":"350","B":"999","D":"999"},"2023":{"A":"350","B":"524","C":"757","D":"999","E":"999","F":"757"},"2024":{"A":"350","B":"999","C":"757","D":"757","E":"999"},"2025":{"A":"350","C":"350","E":"350","G":"350","B":"757","D":"999","F":"999","H":"757"},"2026":{"B":"350","D":"350","F":"350","A":"999","C":"757","E":"999"}}},"dark":{"maps":{"2014":{"B":"999","D":"350","A":"524","C":"757","E":"660"},"2015":{"B":"350","C":"999","D":"999","A":"757"},"2016":{"E":"999","D":"757","A":"182","B":"350","C":"660"},"2017":{"A":"999","B":"660","C":"182"},"2018":{"A":"999","B":"660","C":"182","D":"182","E":"350"},"2019":{"F":"350","D":"999","G":"757","A":"182","C":"999","B":"350","E":"524"},"2020":{"A":"999","B":"182","C":"660","D":"350","E":"660"},"2021":{"A":"999","E":"999","B":"182","C":"182","D":"660","F":"350"},"2022":{"A":"999","C":"660","E":"999","B":"350","D":"182"},"2023":{"A":"999","B":"182","C":"660","D":"350","E":"350","F":"524"},"2024":{"A":"999","B":"182","C":"660","D":"660","E":"350"},"2025":{"A":"999","C":"999","E":"999","G":"999","B":"182","D":"182","F":"350","H":"660"},"2026":{"B":"999","D":"999","F":"999","A":"182","C":"660","E":"350"}}}},{"id":"anemone","family":"From the hats","name":"Sea anemone","note":"2026's Sea Anemone yarns, port wine and gentian, cloud, orchid and lilac, over every year.","yarns":["764","547","620","763","710","293"],"light":{"maps":{"2014":{"B":"764","D":"293","A":"763","C":"763","E":"763"},"2015":{"B":"764","C":"293","D":"763","A":"763"},"2016":{"E":"764","D":"620","A":"710","B":"763","C":"293"},"2017":{"A":"764","B":"763","C":"710"},"2018":{"A":"764","B":"763","C":"710","D":"293","E":"710"},"2019":{"F":"764","D":"763","G":"293","A":"547","C":"710","B":"293","E":"710"},"2020":{"A":"764","B":"710","C":"763","D":"293","E":"763"},"2021":{"A":"764","E":"764","B":"710","C":"710","D":"763","F":"293"},"2022":{"A":"764","C":"763","E":"764","B":"710","D":"293"},"2023":{"A":"764","B":"710","C":"710","D":"293","E":"293","F":"763"},"2024":{"A":"764","B":"293","C":"710","D":"763","E":"293"},"2025":{"A":"764","C":"764","E":"764","G":"764","B":"710","D":"710","F":"293","H":"763"},"2026":{"B":"764","D":"764","F":"764","A":"293","C":"763","E":"710"}}},"dark":{"maps":{"2014":{"B":"293","D":"547","A":"763","C":"763","E":"763"},"2015":{"B":"764","C":"293","D":"293","A":"763"},"2016":{"E":"293","D":"763","A":"547","B":"620","C":"764"},"2017":{"A":"293","B":"620","C":"547"},"2018":{"A":"293","B":"620","C":"764","D":"547","E":"764"},"2019":{"F":"764","D":"293","G":"763","A":"620","C":"293","B":"547","E":"620"},"2020":{"A":"293","B":"547","C":"620","D":"764","E":"620"},"2021":{"A":"293","E":"293","B":"547","C":"547","D":"620","F":"764"},"2022":{"A":"293","C":"620","E":"293","B":"764","D":"547"},"2023":{"A":"293","B":"547","C":"547","D":"764","E":"764","F":"620"},"2024":{"A":"293","B":"547","C":"620","D":"620","E":"764"},"2025":{"A":"293","C":"293","E":"293","G":"293","B":"547","D":"547","F":"764","H":"620"},"2026":{"B":"293","D":"293","F":"293","A":"547","C":"620","E":"764"}}}},{"id":"classic","family":"The samplers' first colours","name":"Aa ae colour, classic","note":"The six yarns the samplers were first knitted in, put on by ground and figure.","yarns":["104","106","423","688","587","727"],"light":{"maps":{"2014":{"B":"104","D":"727","A":"423","C":"423","E":"688"},"2015":{"B":"104","C":"727","D":"423","A":"423"},"2016":{"E":"104","D":"106","A":"587","B":"688","C":"727"},"2017":{"A":"104","B":"688","C":"727"},"2018":{"A":"104","B":"688","C":"587","D":"587","E":"727"},"2019":{"F":"104","D":"423","G":"688","A":"727","C":"423","B":"727","E":"587"},"2020":{"A":"104","B":"587","C":"688","D":"727","E":"688"},"2021":{"A":"104","E":"104","B":"587","C":"587","D":"688","F":"727"},"2022":{"A":"104","C":"688","E":"104","B":"727","D":"587"},"2023":{"A":"104","B":"587","C":"587","D":"727","E":"727","F":"688"},"2024":{"A":"104","B":"727","C":"587","D":"688","E":"727"},"2025":{"A":"104","C":"104","E":"104","G":"104","B":"587","D":"587","F":"727","H":"688"},"2026":{"B":"104","D":"104","F":"104","A":"587","C":"688","E":"727"}}},"dark":{"maps":{"2014":{"B":"727","D":"104","A":"688","C":"688","E":"423"},"2015":{"B":"104","C":"727","D":"727","A":"688"},"2016":{"E":"727","D":"688","A":"106","B":"104","C":"423"},"2017":{"A":"727","B":"423","C":"106"},"2018":{"A":"727","B":"423","C":"106","D":"104","E":"106"},"2019":{"F":"104","D":"727","G":"688","A":"106","C":"727","B":"104","E":"423"},"2020":{"A":"727","B":"106","C":"423","D":"104","E":"423"},"2021":{"A":"727","E":"727","B":"106","C":"106","D":"423","F":"104"},"2022":{"A":"727","C":"423","E":"727","B":"104","D":"106"},"2023":{"A":"727","B":"106","C":"106","D":"104","E":"104","F":"423"},"2024":{"A":"727","B":"106","C":"423","D":"423","E":"104"},"2025":{"A":"727","C":"727","E":"727","G":"727","B":"106","D":"106","F":"104","H":"423"},"2026":{"B":"727","D":"727","F":"727","A":"106","C":"423","E":"104"}}}}]`),many:JSON.parse(`[{"id":"journey","family":"Many colours","name":"Colour journey","note":"One step round the colour circle each year, from 2014's peat browns through gold, moss, sea, blue and heather to madder at the cuffs: related hues at every join, pale near-natural grounds, heathered figures.","mode":"light","trims":["768","764","547","763","821","890","198","1340","730","999"],"maps":{"2014":{"B":"547","D":"111","A":"880","C":"198","E":"155"},"2015":{"B":"104","C":"999","A":"118","D":"890"},"2016":{"E":"768","D":"103","A":"233","B":"825","C":"815"},"2017":{"A":"768","B":"147","C":"788"},"2018":{"A":"768","B":"788","C":"805","D":"820","E":"821"},"2019":{"F":"104","D":"821","G":"1340","A":"770","C":"766","B":"135","E":"768"},"2020":{"A":"764","B":"1020","C":"800","D":"258","E":"999"},"2021":{"A":"764","E":"720","B":"1020","C":"258","D":"820","F":"730"},"2022":{"A":"764","C":"258","E":"720","B":"726","D":"727"},"2023":{"A":"763","B":"660","C":"134","D":"655","E":"617","F":"620"},"2024":{"A":"547","B":"610","C":"710","D":"684","E":"730"},"2025":{"A":"547","C":"120","E":"268","G":"274","B":"1290","D":"596","F":"707","H":"1270"},"2026":{"B":"547","D":"120","F":"268","A":"1260","C":"239","E":"595"}}},{"id":"night-journey","family":"Many colours","name":"Night journey","note":"The same walk round the colour circle after dark, from midnight blue through violet, rose, madder, ochre and moss: deep grounds, lit figures, the sheep on dusk so their faces show.","mode":"dark","trims":["1270","677","1020","160","890","294","165","825","227","868","198","999"],"maps":{"2014":{"B":"1020","D":"1340","A":"655","C":"760","E":"929"},"2015":{"B":"104","C":"999","A":"763","D":"677"},"2016":{"E":"160","D":"170","A":"655","B":"272","C":"660"},"2017":{"A":"165","B":"617","C":"620"},"2018":{"A":"294","B":"617","C":"620","D":"550","E":"120"},"2019":{"F":"104","D":"1270","G":"293","A":"550","C":"155","B":"153","E":"120"},"2020":{"A":"198","B":"555","C":"301","D":"603","E":"440"},"2021":{"A":"868","E":"970","B":"440","C":"185","D":"141","F":"116"},"2022":{"A":"890","C":"337","E":"868","B":"440","D":"1130"},"2023":{"A":"825","B":"1130","C":"140","D":"337","E":"104","F":"329"},"2024":{"A":"227","B":"140","C":"769","D":"329","E":"104"},"2025":{"A":"336","C":"820","E":"999","G":"236","B":"770","D":"720","F":"768","H":"116"},"2026":{"B":"820","D":"336","F":"999","A":"929","C":"764","E":"329"}}},{"id":"journey-in-step","family":"Many colours","name":"Colour journey, in step","note":"The colour journey's route, peat browns through gold, moss, sea, blue and heather to madder, each band's hue set by how far down the jumper it sits rather than by its year: the yoke takes the first part of the circle, then the body and sleeves walk the rest together from the underarm, so each body band and the sleeve band level with it share a hue.","mode":"light","trims":["768","764","547","274","258","1020","233","198","293","730","999"],"maps":{"2014":{"B":"547","D":"111","A":"880","C":"117","E":"198"},"2015":{"B":"104","C":"999","A":"253","D":"233"},"2016":{"E":"768","D":"103","A":"788","B":"812","C":"820"},"2017":{"A":"274","B":"805","C":"800"},"2018":{"A":"764","B":"1020","C":"258","D":"820","E":"730"},"2019":{"F":"104","D":"258","G":"292","A":"655","C":"1020","B":"660","E":"134"},"2020":{"A":"547","B":"684","C":"710","D":"162","E":"730"},"2021":{"A":"547","E":"120","B":"596","C":"1290","D":"707","F":"1270"},"2022":{"A":"274","C":"805","E":"120","B":"800","D":"336"},"2023":{"A":"1020","B":"760","C":"135","D":"768","E":"929","F":"104"},"2024":{"A":"764","B":"258","C":"726","D":"727","E":"1020"},"2025":{"A":"547","C":"120","E":"655","G":"764","B":"684","D":"710","F":"610","H":"730"},"2026":{"B":"547","D":"120","F":"268","A":"596","C":"1290","E":"293"}},"steps":{"at":[0,0.025,0.05,0.075,0.1,0.125,0.15,0.175,0.2,0.225,0.25,0.275,0.3,0.325,0.35,0.375,0.4,0.425,0.45,0.475,0.5,0.525,0.55,0.575,0.6,0.625,0.65,0.675,0.7,0.725,0.75,0.775,0.8,0.825,0.85,0.875,0.9,0.925,0.95,0.975,1],"years":{"2014":{"B":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"C":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"E":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"D":["120","120","120","120","547","113","113","113","113","113","113","720","720","720","120","120","120","120","720","720","720","720","720","720","720","720","720","720","720","720","720","120","120","120","120","120","120","120","120","120","120"],"A":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"]},"2015":{"B":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"C":["999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999"],"A":["195","118","118","118","118","118","253","253","233","233","766","336","336","336","336","336","821","821","821","821","821","1020","1020","1020","1020","1020","258","763","763","763","763","763","763","1270","1270","1270","1270","1270","633","633","633"],"D":["117","117","890","890","890","890","233","233","253","253","336","766","766","766","766","766","766","766","766","151","151","151","151","258","258","258","1020","1020","160","160","160","160","160","160","160","160","160","596","239","239","239"]},"2016":{"E":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"D":["111","111","111","111","103","103","103","103","103","103","103","103","103","103","243","232","232","232","232","232","240","240","240","322","322","322","322","322","322","322","322","322","322","322","322","322","322","322","125","125","125"],"A":["880","880","880","880","429","429","429","233","147","147","147","812","788","788","788","788","800","800","800","800","800","336","336","1020","1020","1020","1020","726","726","684","684","684","684","684","1290","1290","1290","596","1290","239","517"],"B":["198","117","117","233","880","825","825","825","788","788","788","788","812","805","820","820","101","1340","1340","1340","336","800","820","820","726","726","726","1020","707","710","710","710","710","710","707","596","596","1290","293","595","595"],"C":["190","190","190","190","117","117","117","815","235","235","820","820","820","820","805","805","805","805","805","821","258","258","258","258","258","258","258","258","750","750","750","162","610","610","610","707","707","293","596","596","596"]},"2017":{"A":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"B":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"C":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"]},"2018":{"A":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"B":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"C":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"D":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"],"E":["117","117","117","117","970","970","970","970","970","999","999","999","999","821","821","999","999","999","999","999","999","730","730","730","730","727","727","730","999","999","730","730","730","730","293","1300","1270","1270","1270","730","563"]},"2019":{"F":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"D":["195","118","118","118","118","118","253","253","233","233","766","336","336","336","336","336","821","821","821","821","821","1020","1020","1020","1020","1020","258","763","763","763","763","160","160","160","1270","1270","1270","1270","633","633","633"],"G":["242","198","198","107","107","107","227","227","115","115","235","329","794","794","794","794","1340","1340","1340","1340","1340","794","1010","1010","1010","175","292","727","727","727","727","170","170","615","707","707","598","598","293","293","293"],"A":["185","185","440","440","440","179","179","1130","140","140","1130","104","785","785","785","785","770","770","929","929","760","135","764","764","764","655","660","660","660","660","660","655","655","550","617","617","617","617","617","550","555"],"C":["890","252","252","890","890","890","233","233","253","253","336","766","766","766","766","766","766","766","766","151","766","151","151","258","258","258","1020","160","160","160","160","763","763","1270","160","160","160","160","239","239","239"],"B":["301","440","337","337","337","342","342","337","1130","1130","329","329","329","770","770","770","135","135","764","764","135","760","760","760","760","660","134","134","134","134","134","134","134","134","134","620","620","620","153","570","570"],"E":["116","141","290","290","1130","116","290","179","329","329","140","769","140","140","140","768","768","768","329","1390","768","768","720","720","720","134","655","655","655","655","655","660","660","617","655","550","550","550","550","620","320"]},"2020":{"A":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"B":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"C":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"D":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"],"E":["117","117","117","117","970","970","970","970","970","999","999","999","999","821","821","999","999","999","999","999","999","730","730","730","730","727","727","730","999","999","730","730","730","730","293","1300","1270","1270","1270","730","563"]},"2021":{"A":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"E":["120","120","120","120","547","113","113","113","113","113","113","720","720","720","120","120","120","120","720","720","720","720","720","720","720","720","720","720","720","720","720","120","120","120","120","120","120","120","120","120","120"],"B":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"C":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"D":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"],"F":["117","117","117","117","970","970","970","970","970","999","999","999","999","821","821","999","999","999","999","999","999","730","730","730","730","727","727","730","999","999","730","730","730","730","293","1300","1270","1270","1270","730","563"]},"2022":{"A":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"C":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"E":["120","120","120","120","547","113","113","113","113","113","113","720","720","720","120","120","120","120","720","720","720","720","720","720","720","720","720","720","720","720","720","120","120","120","120","120","120","120","120","120","120"],"B":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"D":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"]},"2023":{"A":["195","118","118","118","118","118","253","253","233","233","766","336","336","336","336","336","821","821","821","821","821","1020","1020","1020","1020","1020","258","763","763","763","763","160","160","160","1270","1270","1270","1270","633","633","633"],"B":["185","185","440","440","337","342","179","1130","1130","1130","1130","785","785","770","770","770","770","770","929","929","760","760","760","760","655","655","660","660","660","660","660","134","134","134","617","617","617","617","617","550","555"],"C":["301","440","337","337","440","179","342","337","140","329","329","329","329","785","785","785","135","135","764","764","135","135","135","655","760","660","134","134","134","134","134","660","660","617","134","620","620","620","153","570","570"],"D":["116","141","290","290","1130","116","290","179","329","140","140","140","140","140","140","768","768","768","329","1390","768","768","768","660","660","134","655","655","655","655","655","655","655","655","655","550","550","550","550","620","320"],"E":["440","116","116","141","342","290","104","104","104","104","104","104","104","116","116","116","116","116","760","760","929","929","929","929","929","760","760","760","120","617","617","617","617","660","660","120","603","603","603","617","440"],"F":["555","337","141","116","141","104","1390","342","337","769","769","769","770","104","104","104","104","104","770","770","104","104","660","120","134","120","120","120","617","120","620","620","620","620","620","603","120","120","120","603","603"]},"2024":{"A":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"B":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"C":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"D":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"],"E":["117","117","117","117","970","970","970","970","970","999","999","999","999","821","821","999","999","999","999","999","999","730","730","730","730","727","727","730","999","999","730","730","730","730","293","1300","1270","1270","1270","730","563"]},"2025":{"A":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"C":["120","120","120","120","547","113","113","113","113","113","113","720","720","720","120","120","120","120","720","720","720","720","720","720","720","720","720","720","720","720","720","120","120","120","120","120","120","120","120","120","120"],"E":["113","113","113","113","113","547","104","104","104","104","104","104","104","104","720","720","720","720","104","104","104","104","104","104","104","104","104","104","104","104","104","655","655","655","655","274","274","268","268","268","268"],"G":["268","768","768","768","768","768","274","274","274","274","274","274","274","274","768","768","135","135","274","135","135","135","135","135","135","135","135","655","655","655","547","764","764","720","274","720","268","274","274","113","113"],"B":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"D":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"F":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"],"H":["117","117","117","117","970","970","970","970","970","999","999","999","999","821","821","999","999","999","999","999","999","730","730","730","730","727","727","730","999","999","730","730","730","730","293","1300","1270","1270","1270","730","563"]},"2026":{"B":["547","547","547","547","120","120","768","768","768","768","768","768","768","768","274","274","274","274","764","764","764","764","764","764","764","764","764","764","764","764","764","547","547","547","547","547","547","547","547","547","547"],"D":["120","120","120","120","547","113","113","113","113","113","113","720","720","720","120","120","120","120","720","720","720","720","720","720","720","720","720","720","720","720","720","120","120","120","120","120","120","120","120","120","120"],"F":["113","113","113","113","113","547","104","104","104","104","104","104","104","104","720","720","720","720","104","104","104","104","104","104","104","104","104","104","104","104","104","655","655","655","655","274","274","268","268","268","268"],"A":["190","190","190","429","429","429","429","233","147","147","147","812","788","788","805","805","805","805","805","821","1020","1020","1020","1020","1020","258","258","750","750","750","750","684","684","610","610","1290","1290","596","596","596","1260"],"C":["880","880","880","880","880","825","825","825","788","788","788","788","812","805","788","800","800","800","800","800","800","258","258","258","258","1020","726","726","726","726","684","710","710","710","599","610","596","1290","1290","239","239"],"E":["198","198","198","198","117","117","117","815","235","235","820","820","820","820","820","336","336","336","821","805","258","820","820","820","820","726","1020","727","707","707","710","162","610","684","1300","707","707","293","293","595","595"]}}}},{"id":"journey-gentle","family":"Many colours","name":"Colour journey, in step, gentler","note":"In step, on half the circle: peat browns through gold and moss to sea green. Smaller steps between neighbouring bands, so the whole jumper reads as one gradual turn.","mode":"light","trims":["768","764","547","274","336","890","820","198","730","999"],"maps":{"2014":{"B":"547","D":"111","A":"880","C":"117","E":"198"},"2015":{"B":"104","C":"999","A":"118","D":"890"},"2016":{"E":"768","D":"103","A":"233","B":"825","C":"815"},"2017":{"A":"768","B":"147","C":"788"},"2018":{"A":"768","B":"788","C":"812","D":"820","E":"999"},"2019":{"F":"104","D":"336","G":"794","A":"785","C":"766","B":"770","E":"768"},"2020":{"A":"764","B":"805","C":"800","D":"821","E":"999"},"2021":{"A":"764","E":"720","B":"1020","C":"258","D":"820","F":"730"},"2022":{"A":"768","C":"147","E":"113","B":"788","D":"820"},"2023":{"A":"336","B":"785","C":"770","D":"140","E":"116","F":"104"},"2024":{"A":"274","B":"805","C":"800","D":"336","E":"999"},"2025":{"A":"764","C":"720","E":"104","G":"135","B":"805","D":"800","F":"821","H":"999"},"2026":{"B":"764","D":"720","F":"104","A":"1020","C":"258","E":"820"}},"steps":{"at":[0,0.025,0.05,0.075,0.1,0.125,0.15,0.175,0.2,0.225,0.25,0.275,0.3,0.325,0.35,0.375,0.4,0.425,0.45,0.475,0.5,0.525,0.55,0.575,0.6,0.625,0.65,0.675,0.7,0.725,0.75,0.775,0.8,0.825,0.85,0.875,0.9,0.925,0.95,0.975,1],"years":{"2014":{"B":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"C":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"E":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"D":["120","120","120","120","120","120","547","547","113","113","113","113","113","113","113","113","113","113","113","720","720","720","720","720","120","120","120","120","120","120","120","720","720","720","720","720","720","720","720","720","720"],"A":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"]},"2015":{"B":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"C":["999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999"],"A":["195","118","118","118","118","118","118","118","118","118","253","253","253","253","233","233","233","766","766","249","336","336","336","336","336","336","336","821","821","821","821","821","821","821","821","821","1020","1020","1020","1020","1020"],"D":["117","117","117","252","890","890","890","890","890","890","233","233","233","233","253","253","253","233","336","788","766","766","766","766","766","766","766","766","766","766","766","766","151","151","151","151","151","151","151","258","258"]},"2016":{"E":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"D":["111","111","111","111","111","111","103","103","103","103","103","103","103","103","103","103","103","103","103","103","103","103","103","103","243","243","232","232","232","232","232","232","232","232","240","240","240","240","240","322","322"],"A":["880","880","880","880","880","880","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","788","788","788","800","800","800","800","800","800","800","800","800","336","336","336","1020","1020"],"B":["198","117","117","117","117","233","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","820","820","820","101","101","1340","1340","1340","1340","1340","336","336","800","800","820","820","820"],"C":["190","190","190","190","190","190","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","805","805","805","805","805","805","805","805","821","821","805","258","258","258","258","258","258"]},"2017":{"A":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"B":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"C":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"]},"2018":{"A":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"B":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"C":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"D":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"],"E":["117","117","117","117","117","117","117","970","970","970","970","970","970","970","970","970","999","999","999","999","999","999","999","821","821","999","999","999","999","999","999","999","999","999","999","999","730","730","730","730","730"]},"2019":{"F":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"D":["195","118","118","118","118","118","118","118","118","118","253","253","253","253","233","233","233","766","766","249","336","336","336","336","336","336","336","821","821","821","821","821","821","821","821","821","1020","1020","1020","1020","1020"],"G":["242","198","198","198","107","107","107","107","107","115","227","227","227","227","115","115","115","235","329","329","329","794","794","794","794","794","794","286","1340","1340","1340","1340","1340","1340","1340","1340","794","794","1010","1010","1010"],"A":["185","185","440","440","440","440","440","440","179","179","179","179","1130","1130","140","140","140","1130","104","104","104","785","785","785","785","785","785","274","770","770","770","929","929","929","760","760","135","135","764","764","764"],"C":["890","252","252","252","890","890","890","890","890","890","233","233","233","233","253","253","253","233","336","788","766","766","766","766","766","766","766","766","766","766","766","766","151","151","766","258","151","151","151","258","258"],"B":["301","301","185","337","337","337","337","337","337","342","342","342","337","337","1130","1130","1130","329","329","329","329","329","770","770","770","770","770","770","135","135","135","764","764","764","135","135","760","760","760","760","760"],"E":["116","116","141","290","290","290","290","1130","1130","116","290","290","179","179","329","329","329","140","769","769","769","140","140","140","140","768","768","120","768","768","768","329","329","1390","768","768","768","768","720","720","720"]},"2020":{"A":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"B":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"C":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"D":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"],"E":["117","117","117","117","117","117","117","970","970","970","970","970","970","970","970","970","999","999","999","999","999","999","999","821","821","999","999","999","999","999","999","999","999","999","999","999","730","730","730","730","730"]},"2021":{"A":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"E":["120","120","120","120","120","120","547","547","113","113","113","113","113","113","113","113","113","113","113","720","720","720","720","720","120","120","120","120","120","120","120","720","720","720","720","720","720","720","720","720","720"],"B":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"C":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"D":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"],"F":["117","117","117","117","117","117","117","970","970","970","970","970","970","970","970","970","999","999","999","999","999","999","999","821","821","999","999","999","999","999","999","999","999","999","999","999","730","730","730","730","730"]},"2022":{"A":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"C":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"E":["120","120","120","120","120","120","547","547","113","113","113","113","113","113","113","113","113","113","113","720","720","720","720","720","120","120","120","120","120","120","120","720","720","720","720","720","720","720","720","720","720"],"B":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"D":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"]},"2023":{"A":["195","118","118","118","118","118","118","118","118","118","253","253","253","253","233","233","233","766","766","249","336","336","336","336","336","336","336","821","821","821","821","821","821","821","821","821","1020","1020","1020","1020","1020"],"B":["185","185","440","440","440","440","440","337","337","342","179","179","1130","1130","1130","1130","1130","1130","769","785","785","785","770","770","770","770","770","770","770","770","770","929","929","929","760","760","760","760","760","760","760"],"C":["301","301","185","337","337","337","337","440","179","179","342","342","337","337","140","329","329","329","329","329","329","329","785","785","785","785","785","135","135","135","135","764","764","764","135","135","135","135","135","655","655"],"D":["116","116","141","290","290","290","290","1130","1130","116","290","290","179","179","329","140","140","140","140","140","140","140","140","140","140","768","768","768","768","768","768","329","329","1390","768","768","768","768","768","929","660"],"E":["440","440","116","116","141","141","141","342","104","290","104","104","104","104","104","104","104","104","104","104","104","104","116","116","116","116","116","116","116","116","116","770","760","760","929","929","929","929","929","660","929"],"F":["555","141","337","141","116","116","342","141","342","104","1390","1390","342","342","337","769","769","769","1130","769","769","770","104","104","104","104","104","104","104","104","929","760","770","770","770","104","104","104","660","120","120"]},"2024":{"A":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"B":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"C":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"D":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"],"E":["117","117","117","117","117","117","117","970","970","970","970","970","970","970","970","970","999","999","999","999","999","999","999","821","821","999","999","999","999","999","999","999","999","999","999","999","730","730","730","730","730"]},"2025":{"A":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"C":["120","120","120","120","120","120","547","547","113","113","113","113","113","113","113","113","113","113","113","720","720","720","720","720","120","120","120","120","120","120","120","720","720","720","720","720","720","720","720","720","720"],"E":["113","113","113","113","113","113","113","113","547","547","104","104","104","104","104","104","104","104","104","104","104","104","104","104","720","720","720","720","720","720","720","104","104","104","104","104","104","104","104","104","104"],"G":["268","268","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","274","274","274","274","274","274","274","768","768","768","135","135","135","135","274","135","135","135","135","135","135","135","135","135"],"B":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"D":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"F":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"],"H":["117","117","117","117","117","117","117","970","970","970","970","970","970","970","970","970","999","999","999","999","999","999","999","821","821","999","999","999","999","999","999","999","999","999","999","999","730","730","730","730","730"]},"2026":{"B":["547","547","547","547","547","547","120","120","120","120","768","768","768","768","768","768","768","768","768","768","768","768","768","768","274","274","274","274","274","274","274","764","764","764","764","764","764","764","764","764","764"],"D":["120","120","120","120","120","120","547","547","113","113","113","113","113","113","113","113","113","113","113","720","720","720","720","720","120","120","120","120","120","120","120","720","720","720","720","720","720","720","720","720","720"],"F":["113","113","113","113","113","113","113","113","547","547","104","104","104","104","104","104","104","104","104","104","104","104","104","104","720","720","720","720","720","720","720","104","104","104","104","104","104","104","104","104","104"],"A":["190","190","190","190","190","429","429","429","429","429","429","233","233","147","147","147","147","147","812","812","788","788","788","788","805","805","805","805","805","805","805","805","821","821","1020","1020","1020","1020","1020","1020","1020"],"C":["880","880","880","880","880","880","880","880","890","825","825","825","825","825","788","788","788","788","788","788","812","812","812","805","788","800","800","800","800","800","800","800","800","800","800","800","800","258","258","258","258"],"E":["198","198","198","198","198","198","198","117","868","117","117","815","815","117","235","235","235","820","820","820","820","820","820","820","820","336","336","336","336","336","821","821","805","805","805","258","258","820","820","820","820"]}}}},{"id":"night-in-step","family":"Many colours","name":"Night journey, in step","note":"The night journey's route, midnight blue through violet, rose, madder, ochre and moss to sea green, in step down the jumper: each body band and the sleeve band level with it share a hue.","mode":"dark","trims":["118","677","336","890","294","825","227","292","198","101","293","999"],"maps":{"2014":{"B":"292","D":"763","A":"655","C":"660","E":"134"},"2015":{"B":"104","C":"999","A":"763","D":"677"},"2016":{"E":"294","D":"615","A":"550","B":"120","C":"617"},"2017":{"A":"293","B":"550","C":"153"},"2018":{"A":"198","B":"555","C":"301","D":"603","E":"440"},"2019":{"F":"104","D":"118","G":"107","A":"440","C":"238","B":"337","E":"290"},"2020":{"A":"825","B":"140","C":"1130","D":"329","E":"104"},"2021":{"A":"336","E":"820","B":"770","C":"720","D":"768","F":"116"},"2022":{"A":"293","C":"550","E":"294","B":"153","D":"603"},"2023":{"A":"198","B":"555","C":"301","D":"440","E":"603","F":"185"},"2024":{"A":"890","B":"337","C":"440","D":"290","E":"141"},"2025":{"A":"227","C":"101","E":"999","G":"233","B":"140","D":"1130","F":"329","H":"104"},"2026":{"B":"336","D":"820","F":"999","A":"770","C":"720","E":"768"}},"steps":{"at":[0,0.025,0.05,0.075,0.1,0.125,0.15,0.175,0.2,0.225,0.25,0.275,0.3,0.325,0.35,0.375,0.4,0.425,0.45,0.475,0.5,0.525,0.55,0.575,0.6,0.625,0.65,0.675,0.7,0.725,0.75,0.775,0.8,0.825,0.85,0.875,0.9,0.925,0.95,0.975,1],"years":{"2014":{"B":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"C":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"E":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"D":["820","292","1020","727","727","727","727","160","165","727","707","598","598","598","293","294","294","294","294","880","880","880","252","970","868","868","868","235","101","101","101","101","101","336","227","820","820","820","336","336","336"],"A":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"]},"2015":{"B":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"C":["999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999"],"A":["677","258","763","763","763","763","763","763","763","763","1270","1270","1270","1270","1270","1270","1270","1270","195","195","195","195","238","238","118","118","118","118","118","253","253","253","766","766","766","766","766","766","766","821","821"],"D":["258","677","677","677","677","677","677","677","677","677","150","150","150","596","155","155","155","155","155","155","109","109","118","118","238","238","238","238","238","109","109","109","109","109","821","821","821","821","821","766","766"]},"2016":{"E":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"D":["1340","1340","763","722","722","175","170","763","763","170","170","615","617","617","238","1270","1270","1270","195","195","195","195","238","238","110","110","110","110","115","319","319","319","319","144","999","999","999","999","766","766","766"],"A":["655","655","655","655","655","655","655","134","134","620","620","550","120","120","550","550","550","550","555","555","555","555","185","440","440","440","440","440","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"B":["760","660","660","134","134","120","272","660","660","550","550","120","343","343","620","617","153","301","301","301","301","301","301","185","290","290","342","342","104","179","140","1130","1130","769","329","329","785","720","135","135","764"],"C":["929","134","134","660","660","660","660","655","655","617","617","617","617","617","617","153","603","603","603","603","603","603","440","301","141","337","116","116","337","337","337","329","329","329","140","140","140","768","768","768","329"]},"2017":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"B":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"C":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"]},"2018":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"B":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"C":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"D":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"],"E":["660","760","760","760","120","617","617","617","617","660","134","120","120","120","120","603","120","120","440","440","440","440","116","116","116","141","141","141","104","104","104","104","104","104","104","104","116","116","116","116","770"]},"2019":{"F":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"D":["677","258","763","763","763","763","763","763","763","763","1270","1270","1270","1270","1270","1270","1270","1270","195","195","195","195","238","238","118","118","118","118","118","253","253","253","766","766","766","766","766","766","766","821","821"],"G":["322","292","292","727","727","727","727","727","727","727","727","598","598","598","293","293","293","293","293","198","198","198","198","868","198","107","115","115","115","227","227","227","235","329","820","820","820","820","820","1390","1390"],"A":["655","655","655","655","655","134","134","134","134","134","620","620","620","550","550","550","550","550","555","555","555","555","185","440","440","440","440","440","179","1130","1130","140","140","104","769","769","770","770","770","120","120"],"C":["258","677","677","677","677","677","677","677","677","677","150","150","150","596","155","155","155","155","155","155","155","109","118","118","238","238","238","238","238","109","109","109","109","109","821","821","821","821","821","766","766"],"B":["760","134","134","134","134","655","655","655","655","655","550","550","550","620","620","153","153","301","301","301","301","301","301","185","290","337","337","337","337","179","140","1130","1130","769","140","140","785","720","135","770","929"],"E":["929","760","760","120","120","120","120","620","620","620","760","760","141","141","141","120","120","120","440","440","440","440","440","301","141","290","290","1130","1130","337","337","119","119","140","104","104","140","768","768","135","274"]},"2020":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"B":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"C":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"D":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"],"E":["660","760","760","760","120","617","617","617","617","660","134","120","120","120","120","603","120","120","440","440","440","440","116","116","116","141","141","141","104","104","104","104","104","104","104","104","116","116","116","116","770"]},"2021":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"E":["820","292","1020","727","727","727","727","160","165","727","707","598","598","598","293","294","294","294","294","880","880","880","252","970","868","868","868","235","101","101","101","101","101","336","227","820","820","820","336","336","336"],"B":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"C":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"D":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"],"F":["660","760","760","760","120","617","617","617","617","660","134","120","120","120","120","603","120","120","440","440","440","440","116","116","116","141","141","141","104","104","104","104","104","104","104","104","116","116","116","116","770"]},"2022":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"C":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"E":["820","292","1020","727","727","727","727","160","165","727","707","598","598","598","293","294","294","294","294","880","880","880","252","970","868","868","868","235","101","101","101","101","101","336","227","820","820","820","336","336","336"],"B":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"D":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"]},"2023":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"B":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"C":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"D":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"],"E":["660","760","760","760","120","617","617","617","617","660","134","120","120","120","120","603","120","120","440","440","440","440","116","116","116","141","141","141","104","104","104","104","104","104","104","104","116","116","116","116","770"],"F":["120","120","120","120","1390","120","120","620","620","620","660","134","603","603","603","120","617","570","570","550","185","185","555","141","337","116","116","116","141","116","329","769","769","1130","770","770","104","104","104","104","760"]},"2024":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"B":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"C":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"D":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"],"E":["660","760","760","760","120","617","617","617","617","660","134","120","120","120","120","603","120","120","440","440","440","440","116","116","116","141","141","141","104","104","104","104","104","104","104","104","116","116","116","116","770"]},"2025":{"A":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"C":["820","292","1020","727","727","727","727","160","165","727","707","598","598","598","293","294","294","294","294","880","880","880","252","970","868","868","868","235","101","101","101","101","101","336","227","820","820","820","336","336","336"],"E":["730","730","730","730","730","730","730","730","730","730","999","730","730","730","123","123","123","123","123","999","999","999","999","252","970","970","970","970","117","233","233","999","999","101","999","999","999","999","999","999","999"],"G":["236","726","726","1340","707","707","707","707","123","123","123","123","123","123","598","248","248","248","198","117","117","117","970","198","235","890","252","227","999","999","999","233","233","999","101","236","236","236","236","236","236"],"B":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"D":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"F":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"],"H":["660","760","760","760","120","617","617","617","617","660","134","120","120","120","120","603","120","120","440","440","440","440","116","116","116","141","141","141","104","104","104","104","104","104","104","104","116","116","116","116","770"]},"2026":{"B":["1020","1020","292","160","160","160","160","727","727","165","165","165","294","294","294","293","293","293","293","198","198","198","198","868","252","252","890","890","825","825","825","825","227","227","336","336","336","336","820","820","820"],"D":["820","292","1020","727","727","727","727","160","165","727","707","598","598","598","293","294","294","294","294","880","880","880","252","970","868","868","868","235","101","101","101","101","101","336","227","820","820","820","336","336","336"],"F":["730","730","730","730","730","730","730","730","730","730","999","730","730","730","123","123","123","123","123","999","999","999","999","252","970","970","970","970","117","233","233","999","999","101","999","999","999","999","999","999","999"],"A":["655","655","655","660","660","660","134","134","134","134","617","617","617","617","550","550","550","550","555","555","555","555","185","440","440","440","440","337","179","1130","1130","140","140","140","769","769","770","770","770","770","929"],"C":["760","660","660","655","134","134","660","660","660","617","620","620","620","620","617","617","153","301","301","301","301","301","301","185","290","337","337","1130","337","179","140","1130","1130","769","329","329","785","720","135","135","764"],"E":["929","134","134","134","655","655","655","655","655","655","550","550","550","550","153","153","603","603","603","603","603","603","440","301","141","290","290","440","1130","337","337","329","329","329","140","140","140","768","768","768","329"]}}}},{"id":"night-gentle","family":"Many colours","name":"Night journey, in step, gentler","note":"In step, on half the circle: midnight blue through violet and rose to madder, deep grounds and lit figures in smaller steps.","mode":"dark","trims":["1270","677","1020","160","294","165","198","293","730","999"],"maps":{"2014":{"B":"1020","D":"730","A":"655","C":"660","E":"134"},"2015":{"B":"104","C":"999","A":"763","D":"677"},"2016":{"E":"160","D":"170","A":"655","B":"272","C":"660"},"2017":{"A":"165","B":"134","C":"617"},"2018":{"A":"165","B":"617","C":"620","D":"550","E":"120"},"2019":{"F":"104","D":"1270","G":"598","A":"550","C":"596","B":"620","E":"141"},"2020":{"A":"293","B":"550","C":"153","D":"603","E":"120"},"2021":{"A":"198","E":"880","B":"555","C":"301","D":"603","F":"440"},"2022":{"A":"165","C":"134","E":"727","B":"617","D":"655"},"2023":{"A":"165","B":"617","C":"620","D":"550","E":"120","F":"134"},"2024":{"A":"294","B":"617","C":"620","D":"550","E":"120"},"2025":{"A":"293","C":"294","E":"123","G":"248","B":"550","D":"153","F":"603","H":"120"},"2026":{"B":"198","D":"880","F":"999","A":"555","C":"301","E":"603"}},"steps":{"at":[0,0.025,0.05,0.075,0.1,0.125,0.15,0.175,0.2,0.225,0.25,0.275,0.3,0.325,0.35,0.375,0.4,0.425,0.45,0.475,0.5,0.525,0.55,0.575,0.6,0.625,0.65,0.675,0.7,0.725,0.75,0.775,0.8,0.825,0.85,0.875,0.9,0.925,0.95,0.975,1],"years":{"2014":{"B":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"C":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"E":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"D":["820","292","292","292","730","730","727","727","727","727","727","727","727","727","160","160","165","727","727","707","707","598","598","598","598","598","598","293","293","294","294","294","294","294","294","294","239","880","880","880","880"],"A":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"]},"2015":{"B":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"C":["999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999","999"],"A":["677","258","258","763","763","763","763","763","763","763","763","763","763","763","763","763","763","763","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","195","195","195","195","195","195","195"],"D":["258","677","677","677","677","677","677","677","677","677","677","677","677","677","677","677","677","677","150","150","150","150","150","150","150","150","596","155","155","155","155","155","155","155","155","155","155","155","155","109","109"]},"2016":{"E":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"D":["1340","1340","1340","730","763","763","722","722","722","175","175","175","170","170","763","763","763","170","170","170","615","615","615","615","617","617","238","238","238","1270","1270","1270","1270","1270","1270","195","195","195","195","195","195"],"A":["655","655","655","655","655","660","655","655","655","655","655","655","655","655","134","134","134","620","620","620","550","550","550","550","120","120","550","550","550","550","550","550","550","550","555","555","555","555","555","555","555"],"B":["760","760","660","660","660","655","134","134","134","120","120","120","272","272","660","660","660","764","550","550","120","120","120","120","343","343","620","620","620","617","153","153","153","153","301","301","301","301","301","301","301"],"C":["929","660","134","134","134","134","660","660","660","660","660","660","660","660","655","655","655","617","617","617","617","617","617","617","617","617","617","617","617","153","617","603","603","603","603","603","603","603","603","603","603"]},"2017":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"B":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"]},"2018":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"B":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"D":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"],"E":["660","134","760","760","760","760","120","120","120","120","617","617","617","617","617","617","617","660","660","134","134","120","120","120","120","120","120","120","603","603","603","120","120","120","440","440","440","440","440","440","440"]},"2019":{"F":["104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104","104"],"D":["677","258","258","763","763","763","763","763","763","763","763","763","763","763","763","763","763","763","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","1270","195","195","195","195","195","195","195"],"G":["322","292","292","292","292","292","727","727","727","727","727","727","727","727","727","727","727","727","727","727","727","598","598","598","598","598","598","598","293","293","293","293","293","293","293","293","198","198","198","198","198"],"A":["655","655","655","655","655","655","655","655","655","134","134","134","134","134","134","134","134","134","134","620","620","620","620","620","620","620","550","550","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["258","677","677","677","677","677","677","677","677","677","677","677","677","677","677","677","677","677","150","150","150","150","150","150","150","596","596","155","155","155","155","155","155","155","155","155","155","155","155","155","109"],"B":["760","760","134","134","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","620","620","620","153","153","153","153","153","301","301","301","301","301","301","301"],"E":["929","134","760","760","760","120","120","120","120","120","120","120","120","620","620","620","620","620","620","760","760","760","141","141","141","141","141","141","141","120","120","120","120","120","440","440","440","440","440","440","440"]},"2020":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"B":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"D":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"],"E":["660","134","760","760","760","760","120","120","120","120","617","617","617","617","617","617","617","660","660","134","134","120","120","120","120","120","120","120","603","603","603","120","120","120","440","440","440","440","440","440","440"]},"2021":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"E":["820","292","292","292","730","730","727","727","727","727","727","727","727","727","160","160","165","727","727","707","707","598","598","598","598","598","598","293","293","294","294","294","294","294","294","294","239","880","880","880","880"],"B":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"D":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"],"F":["660","134","760","760","760","760","120","120","120","120","617","617","617","617","617","617","617","660","660","134","134","120","120","120","120","120","120","120","603","603","603","120","120","120","440","440","440","440","440","440","440"]},"2022":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"C":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"E":["820","292","292","292","730","730","727","727","727","727","727","727","727","727","160","160","165","727","727","707","707","598","598","598","598","598","598","293","293","294","294","294","294","294","294","294","239","880","880","880","880"],"B":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"D":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"]},"2023":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"B":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"D":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"],"E":["660","134","760","760","760","760","120","120","120","120","617","617","617","617","617","617","617","660","660","134","134","120","120","120","120","120","120","120","603","603","603","120","120","120","440","440","440","440","440","440","440"],"F":["120","929","120","120","120","120","760","1390","617","617","120","120","120","620","620","620","620","620","620","660","660","134","603","603","603","603","603","603","120","120","120","617","570","570","570","570","570","550","550","185","185"]},"2024":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"B":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"D":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"],"E":["660","134","760","760","760","760","120","120","120","120","617","617","617","617","617","617","617","660","660","134","134","120","120","120","120","120","120","120","603","603","603","120","120","120","440","440","440","440","440","440","440"]},"2025":{"A":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"C":["820","292","292","292","730","730","727","727","727","727","727","727","727","727","160","160","165","727","727","707","707","598","598","598","598","598","598","293","293","294","294","294","294","294","294","294","239","880","880","880","880"],"E":["730","730","730","730","1020","160","730","730","730","730","730","730","730","730","730","730","730","730","730","999","999","730","730","730","730","730","730","123","123","123","123","123","123","123","123","123","999","999","999","999","999"],"G":["236","726","726","726","726","727","1340","707","707","707","707","707","707","707","707","707","123","123","123","123","123","123","123","123","123","123","123","598","598","598","248","248","248","248","198","198","1260","117","117","117","117"],"B":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"D":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"F":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"],"H":["660","134","760","760","760","760","120","120","120","120","617","617","617","617","617","617","617","660","660","134","134","120","120","120","120","120","120","120","603","603","603","120","120","120","440","440","440","440","440","440","440"]},"2026":{"B":["1020","1020","1020","1020","292","292","160","160","160","160","160","160","160","160","727","727","727","165","165","165","165","165","165","294","294","294","294","294","294","293","293","293","293","293","293","293","198","198","198","198","198"],"D":["820","292","292","292","730","730","727","727","727","727","727","727","727","727","160","160","165","727","727","707","707","598","598","598","598","598","598","293","293","294","294","294","294","294","294","294","239","880","880","880","880"],"F":["730","730","730","730","1020","160","730","730","730","730","730","730","730","730","730","730","730","730","730","999","999","730","730","730","730","730","730","123","123","123","123","123","123","123","123","123","999","999","999","999","999"],"A":["655","655","655","655","655","660","660","660","660","660","660","660","134","134","134","134","134","134","134","617","617","617","617","617","617","617","617","617","550","550","550","550","550","550","555","555","555","555","555","555","555"],"C":["760","760","660","660","660","655","655","134","134","134","134","134","660","660","660","660","660","617","617","620","620","620","620","620","620","620","620","550","617","617","153","153","153","153","301","301","301","301","301","301","301"],"E":["929","660","134","134","134","134","134","655","655","655","655","655","655","655","655","655","655","655","655","550","550","550","550","550","550","550","550","153","153","153","617","603","603","603","603","603","603","603","603","603","603"]}}}},{"id":"landscape","family":"Many colours","name":"Shetland landscape","note":"Each year a place - peat bank, hill park, crofts, the voe, simmer dim, roadside, heather and thrift, drystone dyke, cliffs, buggiflooers, heather moor, the allover and the shore - in soft heathers on natural or pale grounds.","mode":"light","trims":["183","768","764","547","121","1390","286","688","102","101","293","999"],"maps":{"2014":{"B":"183","D":"115","A":"880","C":"118","E":"198"},"2015":{"B":"104","C":"999","A":"319","D":"286"},"2016":{"E":"183","D":"116","A":"880","B":"150","C":"815"},"2017":{"A":"764","B":"258","C":"1020"},"2018":{"A":"1390","B":"1270","C":"150","D":"160","E":"1270"},"2019":{"F":"104","D":"688","G":"292","A":"1130","C":"1020","B":"104","E":"375"},"2020":{"A":"547","B":"596","C":"1270","D":"1290","E":"239"},"2021":{"A":"1390","E":"113","B":"640","C":"677","D":"123","F":"102"},"2022":{"A":"768","C":"150","E":"104","B":"292","D":"258"},"2023":{"A":"101","B":"1160","C":"929","D":"350","E":"182","F":"555"},"2024":{"A":"121","B":"239","C":"1290","D":"815","E":"880"},"2025":{"A":"121","C":"120","E":"183","G":"104","B":"147","D":"1200","F":"676","H":"587"},"2026":{"B":"764","D":"620","F":"120","A":"293","C":"633","E":"1290"}}},{"id":"undyed-grounds","family":"Many colours","name":"Undyed grounds, dyed figures","note":"The Shetland Museum's rule, that there is always a natural however many dyed shades go in: every ground the sheep's own colour, every figure a dyed shade near its own hat's.","mode":"light","trims":["120","114","106","121","102","118","879","595","101","999"],"maps":{"2014":{"B":"114","D":"115","A":"879","C":"147","E":"323"},"2015":{"B":"104","C":"999","A":"118","D":"101"},"2016":{"E":"114","D":"107","A":"879","B":"684","C":"812"},"2017":{"A":"106","B":"750","C":"684"},"2018":{"A":"106","B":"815","C":"879","D":"190","E":"1260"},"2019":{"F":"104","D":"102","G":"101","A":"770","C":"117","B":"555","E":"179"},"2020":{"A":"120","B":"563","C":"788","D":"684","E":"595"},"2021":{"A":"121","E":"114","B":"610","C":"1290","D":"1260","F":"595"},"2022":{"A":"114","C":"815","E":"104","B":"788","D":"595"},"2023":{"A":"101","B":"230","C":"770","D":"660","E":"179","F":"185"},"2024":{"A":"121","B":"879","C":"596","D":"805","E":"684"},"2025":{"A":"121","C":"114","E":"120","G":"106","B":"815","D":"788","F":"147","H":"870"},"2026":{"B":"120","D":"114","F":"106","A":"599","C":"610","E":"1300"}}},{"id":"shaded","family":"Many colours","name":"Shaded Fair Isle","note":"Fair Isle's own way with many colours: in every band the ground steps through four shades of one family and the pattern four of another, edge to centre and back, a bright in the centre round of every deep band. 2025's allover, which shades itself, keeps its own yarns.","mode":"light","trims":["290","620","106","320","342","180","153","760","286","688","102","727"],"maps":{"2014":{"B":"106","A":"1190","C":"1190","E":"1190","D":"106"},"2015":{"D":"286","A":"286","B":"104","C":"999"},"2016":{"E":"342","D":"342","A":"572","B":"572","C":"572"},"2017":{"A":"760","B":"685","C":"685"},"2018":{"A":"320","B":"610","C":"610","D":"610","E":"610"},"2019":{"D":"688","G":"688","C":"688","F":"104","B":"770","E":"770","A":"770"},"2020":{"A":"153","B":"812","C":"812","D":"812","E":"812"},"2021":{"A":"180","E":"180","B":"726","C":"726","D":"726","F":"726"},"2022":{"A":"320","E":"320","B":"258","C":"258","D":"258"},"2023":{"A":"102","B":"425","C":"425","D":"425","E":"425","F":"425"},"2024":{"A":"153","B":"1190","C":"1190","D":"1190","E":"1190"},"2025":{"A":"290","C":"655","E":"343","G":"1130","B":"253","D":"233","F":"825","H":"870"},"2026":{"B":"620","D":"620","F":"620","A":"633","C":"633","E":"633"}},"shading":{"2014":{"G":["106","183","120","104"],"F":["1190","880","198","970"],"h":["104","106","106","106"],"m":["970","423","423","423"],"c":"423"},"2015":{"G":["286","319","812","147"],"F":["1130","274","768","104"],"h":["147","147","286","286"],"m":["104","104","425","425"],"c":"425"},"2016":{"G":["342","183","179","343"],"F":["572","587","595","293"],"h":["343","342","342","342"],"m":["293","790","790","790"],"c":"790"},"2017":{"G":["760","135","764","104"],"F":["685","684","727","730"],"h":["104","104","760","760"],"m":["730","676","676","676"],"c":"676"},"2018":{"G":["320","113","768","104"],"F":["610","1300","599","598"],"h":["104","104","320","320"],"m":["598","598","610","425"],"c":"425"},"2019":{"G":["688","258","1020","292"],"F":["770","929","135","764"],"h":["292","292","292","688"],"m":["764","764","470","470"],"c":"470"},"2020":{"G":["153","555","547","268"],"F":["812","788","800","820"],"h":["268","153","153","153"],"m":["820","530","530","530"],"c":"530"},"2021":{"G":["180","620","547","104"],"F":["726","710","727","730"],"h":["104","104","104","180"],"m":["730","730","665","665"],"c":"665"},"2022":{"G":["320","113","768","104"],"F":["258","1020","292","820"],"h":["104","104","320","320"],"m":["820","820","258","1140"],"c":"1140"},"2023":{"G":["102","123","126","999"],"F":["425","1160","182","350"],"h":["999","999","102","102"],"m":["350","470","470","470"],"c":"470"},"2024":{"G":["153","555","547","268"],"F":["1190","880","198","970"],"h":["268","153","153","153"],"m":["970","616","616","616"],"c":"616"},"2026":{"G":["620","547","764","104"],"F":["633","1260","1290","293"],"h":["104","104","104","620"],"m":["293","616","616","616"],"c":"616"}}},{"id":"hats-hues","family":"Many colours","name":"The hats' own hues","note":"Every band in its own hat's hues, set on one plan of pale grounds and deep figures, the sheep and the Buggiflooer on dark: each band like its hat, every round legible.","mode":"light","trims":["768","764","268","114","655","290","113","620","688","102","1341","123"],"maps":{"2014":{"B":"114","D":"115","A":"880","C":"123","E":"118"},"2015":{"B":"104","C":"999","A":"998","D":"1341"},"2016":{"E":"114","D":"107","A":"880","B":"1020","C":"812"},"2017":{"A":"655","B":"750","C":"726"},"2018":{"A":"620","B":"253","C":"890","D":"879","E":"109"},"2019":{"F":"104","D":"688","G":"788","A":"274","C":"610","B":"153","E":"350"},"2020":{"A":"768","B":"563","C":"788","D":"710","E":"595"},"2021":{"A":"620","E":"550","B":"763","C":"160","D":"677","F":"126"},"2022":{"A":"113","C":"1341","E":"104","B":"292","D":"123"},"2023":{"A":"123","B":"375","C":"760","D":"764","E":"350","F":"540"},"2024":{"A":"268","B":"239","C":"596","D":"805","E":"101"},"2025":{"A":"290","C":"655","E":"343","G":"1130","B":"253","D":"233","F":"825","H":"870"},"2026":{"B":"764","D":"620","F":"104","A":"293","C":"763","E":"726"}}},{"id":"bohus-heathers","family":"Many colours","name":"Bohus heathers","note":"After Bohus Stickning: many close heathered blues, blue-greys and lilacs, mid-light grounds and deeper figures, a small warm surprise in the middles, and the softest contrast here.","mode":"light","trims":["764","274","655","1390","617","615","168","150","1020","160","726","999"],"maps":{"2014":{"B":"274","D":"615","A":"633","C":"160","E":"150"},"2015":{"B":"104","C":"999","A":"150","D":"168"},"2016":{"E":"274","D":"615","A":"633","B":"726","C":"722"},"2017":{"A":"655","B":"750","C":"726"},"2018":{"A":"1390","B":"677","C":"258","D":"160","E":"162"},"2019":{"F":"104","D":"1020","G":"319","A":"135","C":"162","B":"104","E":"770"},"2020":{"A":"274","B":"685","C":"677","D":"684","E":"633"},"2021":{"A":"615","E":"620","B":"258","C":"150","D":"160","F":"722"},"2022":{"A":"274","C":"677","E":"130","B":"258","D":"726"},"2023":{"A":"150","B":"104","C":"929","D":"655","E":"764","F":"620"},"2024":{"A":"617","B":"633","C":"684","D":"1020","E":"677"},"2025":{"A":"1390","C":"134","E":"274","G":"770","B":"1020","D":"722","F":"258","H":"726"},"2026":{"B":"764","D":"620","F":"615","A":"160","C":"162","E":"684"}}},{"id":"muhu-stockings","family":"Many colours","name":"Muhu stockings","note":"After Muhu's island stockings, which went from black, faded red and white to near-neon pink and orange in a generation: black grounds, pink, orange, coral and gold figures, the sheep on raspberry so their faces show.","mode":"dark","trims":["633","1260","126","101","1340","999"],"maps":{"2014":{"B":"999","D":"123","A":"570","C":"478","E":"435"},"2015":{"B":"104","C":"999","A":"633","D":"1260"},"2016":{"E":"999","D":"123","A":"271","B":"1160","C":"581"},"2017":{"A":"999","B":"425","C":"526"},"2018":{"A":"999","B":"540","C":"478","D":"524","E":"1160"},"2019":{"F":"104","D":"633","G":"126","A":"308","C":"1260","B":"555","E":"400"},"2020":{"A":"999","B":"530","C":"410","D":"570","E":"462"},"2021":{"A":"999","E":"126","B":"425","C":"562","D":"500","F":"526"},"2022":{"A":"999","C":"581","E":"126","B":"308","D":"530"},"2023":{"A":"999","B":"470","C":"271","D":"1160","E":"550","F":"462"},"2024":{"A":"999","B":"524","C":"410","D":"540","E":"478"},"2025":{"A":"999","C":"126","E":"1340","G":"101","B":"425","D":"562","F":"435","H":"526"},"2026":{"B":"999","D":"126","F":"1340","A":"570","C":"470","E":"500"}}},{"id":"seasons","family":"Many colours","name":"Shetland seasons","note":"The jumper as a year: a winter yoke of grey, ice blue and white, a body from spring greens into summer pinks and golds, autumn sleeves of ochre, rust, madder and heather.","mode":"light","trims":["768","764","547","274","253","195","258","102","293","970","730","999"],"maps":{"2014":{"B":"764","D":"322","A":"640","C":"292","E":"730"},"2015":{"B":"104","C":"999","A":"1020","D":"258"},"2016":{"E":"764","D":"243","A":"820","B":"236","C":"1020"},"2017":{"A":"274","B":"800","C":"249"},"2018":{"A":"768","B":"788","C":"147","D":"820","E":"999"},"2019":{"F":"104","D":"253","G":"227","A":"179","C":"233","B":"342","E":"350"},"2020":{"A":"547","B":"596","C":"239","D":"293","E":"1270"},"2021":{"A":"768","E":"113","B":"429","C":"880","D":"198","F":"117"},"2022":{"A":"547","C":"190","E":"120","B":"880","D":"198"},"2023":{"A":"195","B":"185","C":"301","D":"440","E":"116","F":"435"},"2024":{"A":"547","B":"187","C":"323","D":"261","E":"970"},"2025":{"A":"547","C":"120","E":"268","G":"274","B":"596","D":"1290","F":"293","H":"1270"},"2026":{"B":"547","D":"120","F":"274","A":"1290","C":"707","E":"610"}}}]`)},c5={2014:{ground:["B"],middle:["A","C","E"],figure:["D"]},2015:{ground:["D","A"],figure:["B","C"],pins:{B:"lightest",C:"darkest"}},2016:{ground:["E","D"],figure:["A","B","C"]},2017:{ground:["A"],figure:["B","C"]},2018:{ground:["A"],figure:["B","C","D","E"]},2019:{ground:["D","G","C"],figure:["F","B","E","A"],pins:{F:"lightest"}},2020:{ground:["A"],figure:["B","C","D","E"]},2021:{ground:["A","E"],figure:["B","C","D","F"]},2022:{ground:["A","E"],figure:["B","C","D"]},2023:{ground:["A"],figure:["B","C","D","E","F"]},2024:{ground:["A"],figure:["B","C","D","E"]},2025:{ground:["A","C","E","G"],figure:["B","D","F","H"]},2026:{ground:["B","D","F"],figure:["A","C","E"]}};const Qt={2014:[["free","A",1,4,"Peerie"],["frame","B",1,3,"Border, below",1,"B"],["core","B",4,10,"28-stitch stars",0,"B"],["frame","B",11,13,"Border, above",1,"B"],["frame","C",1,3,"Border, below",1,"C"],["core","C",4,10,"24-stitch stars",0,"C"],["frame","C",11,13,"Border, above",1,"C"]],2015:[["free","A",2,2,"Seeds"],["free","A",4,4,"Seeds"],["free","A",6,15,"Sheep"],["free","A",17,17,"Snow"],["free","A",19,19,"Snow"],["free","A",21,21,"Snow"],["free","A",24,24,"Snow"]],2016:[["free","A",10,10,"Seed round"],["free","A",12,18,"Blue houses"],["free","A",20,20,"Seed round"],["free","A",22,28,"Brown houses"],["free","A",30,30,"Seed round"],["free","A",32,38,"Blue houses"],["free","A",40,40,"Seed round"]],2017:[["free","A",1,7,"Zigzag, blue"],["free","A",8,14,"Zigzag, teal"]],2018:[["free","B",1,3,"Plusses, the hat's border"],["free","B",5,13,"Dancers"],["free","B",15,23,"Plusses"],["free","B",25,33,"Dancers"]],2019:[["free","B",3,3,"Seeds"],["free","C",3,14,"Sheep on the roadside"],["free","D",1,3,"Peerie"],["free","D",4,5,"Peerie"],["free","D",6,7,"Peerie"],["free","E",1,9,"Boat"],["free","E",12,12,"Seed round"]],2020:[["frame","B",3,5,"Peerie",1,"1"],["core","B",7,15,"Stars",0,"1"],["frame","B",17,19,"Peerie",1,"1"],["frame","B",22,24,"Zigzag",1,"2"],["core","B",26,34,"Large stars",0,"2"],["frame","B",36,38,"Zigzag",1,"2"]],2021:[["frame","B",3,7,"Border",1],["core","B",10,26,"Lattice and crosses"],["frame","B",29,33,"Border",1]],2022:[["frame","B",2,6,"Peerie on A",2],["frame","B",9,13,"Peerie on E",1],["core","C",2,12,"Anchor"],["frame","D",2,6,"Peerie on E",1],["frame","D",9,13,"Peerie on A",2]],2023:[["frame","B",1,4,"Peerie",1],["core","C",1,25,"Buggiflooer"],["frame","D",1,4,"Peerie",1]],2024:[["frame","B",1,11,"Waves",1],["core","C",2,14,"Ram"],["frame","D",1,11,"Waves, upside down",1]],2025:[["free","A",1,16,"Allover"]],2026:[["frame","Body",3,10,"Outer bands",3],["frame","Body",11,14,"Second band",2],["frame","Body",15,18,"First band",1],["core","Body",19,22,"Centre"],["frame","Body",23,26,"First band",1],["frame","Body",27,30,"Second band",2],["frame","Body",31,40,"Outer bands",3]]},e6=new Set([2014,2021,2026]),n6=Object.entries(Qt).flatMap(([e,n])=>n.map(([o,t,s,a,L,r=0,i=""])=>({year:Number(e),chart:t,from:s,to:a,kind:o,name:L,level:r,group:i,aligned:e6.has(Number(e))&&o!=="free"}))),G2=(e,n,o)=>n6.find(t=>t.year===e&&t.chart===n&&t.from<=o&&o<=t.to),o6=c5,V3=new Map,Z3=(e,n)=>{const o=`${e}${n}`;let t=V3.get(o);return t||V3.set(o,t=c0(e,n)),t},t6=new Set(["B","D","F","H"]),l5=(e,n,o,t)=>{const s=Z3(e,n)[o-1],a=s[t%s.length],L=o<=3||o>=11;if(e===2014)return n==="C"?L?a==="A":a!=="D":n==="B"?L?a==="C":a!=="B"&&a!=="D":a==="B";if(e===2025){const i=Math.min(Math.abs(t%18-9),18-Math.abs(t%18-9)),c=((o-7)%16+16)%16,l=Math.min(c,16-c),h=i/9+l/8<=1+1e-9;return t6.has(a)===h}const r=o6[e].ground;return(e===2016||e===2019)&&new Set(s).size===2&&s.every(i=>r.includes(i))?!0:r.includes(a)},s6={2017:["A"],2019:["D","E"]},a6=(e,n,o)=>{const t=r=>new Set(Z3(e,r.chart)[r.row-1]).size===1;if(t(n)||t(o))return!1;const s=G2(e,n.chart,n.row),a=G2(e,o.chart,o.row);if(!s||!a||s===a||s.aligned&&a.aligned&&s.chart===a.chart&&s.group===a.group)return!1;const L=s6[e];return!(L!=null&&L.includes(n.chart)&&L.includes(o.chart))},Ae=[{year:2014,full:[["A",1,4],["B",1,13],["A",1,4],["C",1,13],["A",1,4]],options:[{label:"Chart C, the whole star",parts:[["C",1,13]]},{label:"Chart C between peeries",parts:[["A",1,4],["C",1,13],["A",1,4]]},{label:"Both stars",parts:[["B",1,13],["C",1,13]]},{label:"Both stars, peerie between",parts:[["B",1,13],["A",1,4],["C",1,13]]},{label:"As the hat",parts:[["A",1,4],["B",1,13],["A",1,4],["C",1,13],["A",1,4]]}]},{year:2015,options:[{label:"Sheep",parts:[["A",6,15]]},{label:"Sheep between checks",parts:[["A",3,18]]},{label:"With seeds and the first snow",parts:[["A",1,20]]},{label:"As the hat, all the sky",parts:[["A",1,25]]}]},{year:2016,options:[{label:"One strip of houses",parts:[["A",21,29]]},{label:"One strip between seed rounds",parts:[["A",19,31]]},{label:"Two strips",parts:[["A",11,29]]},{label:"Three strips",parts:[["A",11,39]]},{label:"Three strips with seed borders",parts:[["A",9,41]]}]},{year:2017,options:[{label:"One band",parts:[["A",1,7]]},{label:"Two bands",parts:[["A",1,14]]},{label:"Three bands",parts:[["A",1,14],["A",1,7]]},{label:"Four bands",parts:[["A",1,14],["A",1,14]]},{label:"Five bands",parts:[["A",1,14],["A",1,14],["A",1,7]]},{label:"Seven bands, as the hat",parts:[["A",1,14],["A",1,14],["A",1,14],["A",1,7]]}]},{year:2018,options:[{label:"Dancers",parts:[["B",4,14]]},{label:"Plusses",parts:[["B",14,24]]},{label:"Dancers between two plus rows",parts:[["B",1,17]]},{label:"Dancers and plusses",parts:[["B",4,24]]},{label:"Dancers, plusses, dancers",parts:[["B",4,34]]},{label:"As the hat",parts:[["B",1,34]]}]},{year:2019,options:[{label:"Sheep",parts:[["C",3,14]]},{label:"Sheep with their one-colour rounds",parts:[["C",1,16]]},{label:"Boat on the waves",parts:[["D",1,7],["E",1,12]]},{label:"Sheep and boat",parts:[["C",3,14],["E",1,12]]},{label:"As the hat",parts:[["B",1,3],["C",1,16],["D",1,7],["E",1,12]]}]},{year:2020,options:[{label:"First stars",parts:[["B",6,16]]},{label:"First stars with their peeries",parts:[["B",3,19]]},{label:"Second stars with their peeries",parts:[["B",22,38]]},{label:"Both star bands",parts:[["B",6,35]]},{label:"As the hat",parts:[["B",1,40]]}]},{year:2021,centred:{chart:"B",centre:18,most:8,neat:[16,13,10]},options:[{label:"Centre, inmost",parts:[["B",16,20]]},{label:"Centre, middle",parts:[["B",13,23]]},{label:"Centre",parts:[["B",10,26]]},{label:"Centre with one-colour rounds",parts:[["B",8,28]]},{label:"With its borders",parts:[["B",3,33]]}]},{year:2022,options:[{label:"Anchors",parts:[["C",1,13]]},{label:"Anchors and waves",parts:[["B",8,14],["C",1,13],["D",1,7]]},{label:"Anchors, waves and ropes",parts:[["B",1,14],["C",1,13],["D",1,14]]}]},{year:2023,centred:{chart:"C",centre:13,most:12,neat:[10,6,4,1]},options:[{label:"Flower centres",parts:[["C",10,16]]},{label:"Flowers, cropped",parts:[["C",6,20]]},{label:"Flowers",parts:[["C",1,25]]},{label:"Flowers between peeries",parts:[["B",1,4],["C",1,25],["D",1,4]]}]},{year:2024,options:[{label:"Rams",parts:[["C",1,15]]},{label:"Rams between zigzags",parts:[["B",5,11],["C",1,15],["D",1,7]]},{label:"As the hat",parts:[["B",1,11],["C",1,15],["D",1,12]]}]},{year:2025,centred:{chart:"A",centre:7,most:6,neat:[6,4,1]},options:[{label:"Three strips",parts:[["A",1,13]]},{label:"With the dotted strip",parts:[["A",1,16]]},{label:"Twice, dotted strip between",parts:[["A",1,16],["A",1,13]]},{label:"As the hat",parts:[["A",1,16],["A",1,16],["A",1,13]]}]},{year:2026,full:[["Body",1,40]],centred:{chart:"Body",centre:20.5,most:13,neat:[19,15,11,7]},options:[{label:"Cropped to 28",parts:[["Body",7,34]]},{label:"As the hat",parts:[["Body",3,40]]}]}],r6=e=>{const n=Ae.find(o=>o.year===e);if(!n)throw new Error(`no cuts for ${e}`);return n},c0=(e,n,o)=>{var a,L;const t=U0(e);if(o){const r=(L=(a=t.printings)==null?void 0:a[o])==null?void 0:L[n];if(!r)throw new Error(`${e} has no chart ${n} in printing ${o}`);return r.map(i=>[...i])}const s=t.charts[n];if(!s)throw new Error(`${e} has no chart ${n}`);return s.map(r=>(r.match(/../g)??[]).map(i=>i[0]))},de=e=>new Set(e).size===1,L6=(e,n,o,t)=>{const s=c0(e,n).slice(o-1,t),a=s[0].length;for(let L=1;L<a;L++)if(a%L===0&&s.every(r=>r.every((i,c)=>i===r[c%L])))return L;return a},i6=e=>{const n=r6(e),o=n.options.map(t=>({...t,neat:!0}));if(n.centred){const{chart:t,centre:s,most:a,neat:L}=n.centred;for(let r=1;r<=a;r++){const i=s%1?s+.5-r:s-r,c=s%1?s-.5+r:s+r;o.some(l=>l.parts.length===1&&l.parts[0][1]===i&&l.parts[0][2]===c)||o.push({label:`Cropped to ${c-i+1}`,parts:[[t,i,c]],neat:L.includes(i)})}}return o.map(t=>Q3(e,t))},Q3=(e,n)=>{const o=n.parts.flatMap(([L,r,i])=>c0(e,L).slice(r-1,i));let t=0,s=o.length;for(;t<s&&de(o[t]);)t++;for(;s>t&&de(o[s-1]);)s--;const a=en(e,c2(e,n.parts)).length;return{...n,height:o.length+a,core:s-t+a,edgeBottom:t,edgeTop:o.length-s}},en=(e,n)=>n.flatMap((o,t)=>t>0&&a6(e,n[t-1],o)?[t]:[]),c2=(e,n)=>[...n].reverse().flatMap(([o,t,s])=>{const a=L6(e,o,t,s);return Array.from({length:s-t+1},(L,r)=>({chart:o,row:s-r,w:a}))}),c6=(e,n)=>{const o=new Map;for(const[t,s,a]of n)for(const L of c0(e,t).slice(s-1,a))for(const r of L)o.set(r,(o.get(r)??0)+1);return[...o].sort((t,s)=>s[1]-t[1])[0][0]},h5=e=>"plain"in e?[e.plain]:c0(e.year,e.chart)[e.row-1],nn=e=>de(h5(e)),l6=(e,n)=>{const o=(n?e.slice(0,3):e.slice(-3)).map(h5),t=new Map;let s=0;for(const r of o)for(const i of r)t.set(i,(t.get(i)??0)+1/r.length),s+=1/r.length;const[a,L]=[...t].sort((r,i)=>i[1]-r[1])[0];return{letter:a,share:L/s,plain:nn(n?e[0]:e[e.length-1])}},on=2026,h6="3-4",$2=e=>String(e).slice(2),S5=(e,n,o)=>{const t=c0(e,n)[o-1];if(e!==on)return t.map(a=>$2(e)+a);const s=c0(e,n,h6)[o-1];return t.map((a,L)=>$2(e)+a+s[L])},S6=[..."ghfm"].flatMap(e=>[0,1,2,3].map(n=>`${e}${n}`)).concat("c"),A5=e=>e.split("/")[0],fe=(e,n)=>{const o=A5(e);return o.length===4,o[2]},A6=e=>{var n;return((n=c5[e])==null?void 0:n.pins)??{}},tn=new Map,d6=(e,n,o,t)=>{const s=S5(e,n,o);if(!t)return s;const a=`${e}${n}${o}:${t.step}${t.centre?"c":""}`,L=tn.get(a);if(L)return L;const r=c0(e,n)[o-1],i=new Map;r.forEach((A,f)=>{const O=i.get(A)??[0,0];O[l5(e,n,o,f)?0:1]++,i.set(A,O)});const c=[...i.keys()].filter(A=>!A6(e)[A]).sort((A,f)=>i.get(f)[0]+i.get(f)[1]-(i.get(A)[0]+i.get(A)[1])),l=A=>i.get(A)[0]>=i.get(A)[1],h=c.filter(l),d=c.filter(A=>!l(A)),S=A=>l(A)?`${h.indexOf(A)<=0?"g":"h"}${t.step}`:t.centre&&d.length===1&&d[0]===A&&h.length?"c":`${d.indexOf(A)<=0?"f":"m"}${t.step}`,u=s.map((A,f)=>`${A}/${S(r[f])}`);return tn.set(a,u),u},l2="trim",ue=e=>`${l2}/${[...new Set(e)].sort().map($2).join("+")}`,sn=e=>e.split("/")[1].split("+").map(n=>2e3+Number(n)),j0=e=>2e3+Number(e.slice(0,2)),an=(()=>{const e=new Set;for(const n of Ae){const o=[...n.options.flatMap(t=>t.parts),...n.full??[]];n.centred&&o.push([n.centred.chart,1,c0(n.year,n.centred.chart).length]);for(const t of c2(n.year,o))for(const s of S5(n.year,t.chart,t.row))e.add(s)}return[...e].sort()})(),h2=an.flatMap(e=>[e,...S6.map(n=>`${e}/${n}`)]),f6=(()=>{const e=[...new Set(an.map(j0))];return[...e.map(n=>ue([n])),...e.flatMap((n,o)=>e.slice(o+1).map(t=>ue([n,t])))]})(),rn=(e,n)=>{var t;if(e!==on)return $2(e)+n;const o=new Map;for(const s of Ae.filter(a=>a.year===e))for(const a of c2(e,s.full??[]))for(const L of S5(e,a.chart,a.row))L[2]===n&&o.set(L,(o.get(L)??0)+1);return((t=[...o].sort((s,a)=>a[1]-s[1])[0])==null?void 0:t[0])??$2(e)+n+n},d5=i5.yarns,u6=i5.palettes,Ln=i5.many,cn={brand:"Jamieson's of Shetland",yarn:"2ply Jumper Weight (Spindrift)",wool:"jamieson-s-of-shetland-spindrift",url:"https://www.jamiesonsofshetland.co.uk",ballMetres:105,ballGrams:25},j2=(e,n)=>{const o=d5[n];return{slot:e,wool:o.wool,name:o.name,code:o.code,hex:o.hex,source:"library"}},m6=[["dark","all dark"],["light","all light"]],me=(e,n,o)=>{var c,l;const t=j0(n),s=fe(n),a=e[t][s],L=n.split("/")[1],r=o==null?void 0:o[t];if(!L||!r||(l=(c=c5[t])==null?void 0:c.pins)!=null&&l[s])return a;if(L==="c")return r.c;const i=Number(L.slice(1));return{g:r.G,h:r.h,f:r.F,m:r.m}[L[0]][i]},ln=e=>{const n=parseInt(d5[e].hex.slice(1),16),o=s=>(s/=255)<=.04045?s/12.92:((s+.055)/1.055)**2.4,t=.2126*o(n>>16)+.7152*o(n>>8&255)+.0722*o(n&255);return 116*(t>.008856?Math.cbrt(t):7.787*t+16/116)-16},hn=e=>f6.map(n=>{const o=new Set(sn(n)),t=h2.filter(s=>o.has(j0(s))).map(e);return j2(n,t.reduce((s,a)=>ln(a)<ln(s)?a:s))}),O6=u6.flatMap(e=>m6.map(([n,o])=>{const{maps:t}=e[n];return{id:`${e.id}-${n}`,name:`${e.name}, ${o}`,family:e.family,...cn,shades:[...h2.map(s=>j2(s,me(t,s))),...hn(s=>me(t,s))],trims:e.yarns.map(s=>j2(l2,s))}})),Sn=Ln.map(e=>({id:`${e.id}-${e.mode}`,name:e.name,family:e.family,...cn,shades:[...h2.map(n=>j2(n,me(e.maps,n,e.shading))),...hn(n=>me(e.maps,n,e.shading))],trims:e.trims.map(n=>j2(l2,n)),...e.steps?{stepped:!0}:{}})),An="muhu-stockings-dark",p6=[...Sn.filter(e=>e.id===An),...Sn.filter(e=>e.id!==An),...O6],b6=Object.fromEntries(Ln.flatMap(e=>{if(!e.steps)return[];const n=[],o=new Map,t=a=>{if(!o.has(a)){const{wool:L,name:r,hex:i}=d5[a];o.set(a,n.push({wool:L,name:r,code:a,hex:i,source:"library"})-1)}return o.get(a)},s=Object.fromEntries(Object.entries(e.steps.years).map(([a,L])=>[a,{slots:Object.keys(L).map(r=>h2.filter(i=>j0(i)===Number(a)&&fe(i)===r)),wools:Object.values(L).map(r=>r.map(t))}]));return[[`${e.id}-${e.mode}`,{at:e.steps.at,wools:n,bands:s}]]})),D6=512,B6=(e,n,o)=>e.slot===n.slot&&(o||e.symbol===n.symbol&&e.spacer===n.spacer),dn=(e,n,o)=>{if(e.length%n!==0)return!1;const t=e.length/n;for(let s=t;s<e.length;s++)if(!B6(e[s],e[s-t],o))return!1;return!0},fn=(e,n)=>{for(let o=e.length;o>1;o--)if(dn(e,o,n))return o;return 1},f5=(e,n)=>{const o=[];for(const t of e.rounds[n-1]){const s=e.stitches[t];if(!r3(s.type)){if(s.type!=="k1"&&s.type!=="m1")return;o.push({slot:s.slot,...s.type==="m1"?{symbol:"m1"}:{},...l3(s)?{spacer:!0}:{}})}}return o},Oe=e=>e.every(n=>n.slot===e[0].slot),u5=e=>e.flatMap((n,o)=>n.symbol==="m1"?[o]:[]),un=e=>e.map(({slot:n,spacer:o})=>({slot:n,...o?{spacer:o}:{}})),w6=(e,n)=>{const o=f5(e,n);return!!o&&o.length>0&&Oe(o)},mn=(e,n,o)=>{const t=[];for(let i=n+1;i<=o;i++){const c=e.roundKinds[i-1]==="round"?f5(e,i):void 0;if(!c||c.length===0)return;t.push(c)}const s=i=>j0(A5(i[0].slot)),a=[];let L=0;const r=f5(e,n);for(let i=0;i<t.length;){const c=t[i];if(Oe(c)){const f=u5(c);a.push({year:s(c),kept:{cells:[{slot:c[0].slot}],reps:c.length,...f.length?{places:f}:{}}}),i++;continue}const l=f=>u5(f).length>0&&fn(f,!1)<fn(un(f),!0);let h=i+1;for(;h<t.length&&!Oe(t[h])&&!l(t[h]);)h++;const d=l(c)?un(c):c,S=[d,...t.slice(i+1,h)];let u=1;for(let f=Math.min(D6-1,...S.map(O=>O.length));f>1;f--)if(S.every(O=>dn(O,f,!1))){u=f;break}const A=i===0&&!!r&&!Oe(r)&&d===c;S.forEach((f,O)=>{const p=O===0&&d!==c?u5(c):void 0;a.push({year:s(f),kept:{cells:f.slice(0,f.length/u),reps:u,run:L,...A?{carried:!0}:{},...p?{places:p}:{}}})}),L++,i=h}return a},h1=(e,n)=>({label:e,parts:n}),I2=30,m5={2014:[[0,h1("Both stars, peerie between",[["B",1,13],["A",1,4],["C",1,13]])],[1,h1("Chart C between peeries",[["A",1,4],["C",1,13],["A",1,4]])]],2015:[[0,1,25],[3,1,22],[3,3,22],[4,3,20],[6,3,18],[7,5,18]].map(([e,n,o])=>[e,h1(n>1?`Sheep, ${25-o} sky and ${n-1} field rows off`:o<25?`Sheep, ${25-o} sky rows off`:"As the hat, all the sky",[["A",n,o]])]),2016:[[0,h1("Three strips with seed borders",[["A",9,41]])],[2.5,h1("Three strips, seed border below",[["A",9,39]])],[2,h1("Three strips",[["A",11,39]])]],2017:[[0,h1("Four bands",[["A",1,14],["A",1,14]])],[1,h1("Three bands",[["A",1,14],["A",1,7]])],[25,h1("Two bands",[["A",1,14]])]],2018:[[0,h1("Dancers, plusses, dancers",[["B",4,34]])],[6,h1("Dancers and plusses",[["B",4,24]])],[10,h1("Dancers between two plus rows",[["B",1,17]])]],2019:[[0,h1("Sheep and boat, a round between",[["C",3,14],["E",1,12]])]],2020:[[0,h1("As the hat",[["B",2,39]])],[20.5,h1("Both star bands, peerie below",[["B",2,35]])],[20,h1("Both star bands",[["B",6,35]])]],2021:[[0,h1("With its borders",[["B",3,33]])],[I2-2,h1("Centre",[["B",10,26]])]],2022:[[0,h1("Anchors, waves and ropes",[["B",1,14],["C",1,13],["D",1,14]])],[2.5,h1("Anchors and waves, ropes below",[["B",1,14],["C",1,13],["D",1,7]])],[2,h1("Anchors and waves",[["B",8,14],["C",1,13],["D",1,7]])],[12.5,h1("Anchors, waves below",[["B",8,14],["C",1,13]])],[12,h1("Anchors",[["C",1,13]])]],2023:[[0,h1("Flowers between peeries",[["B",1,4],["C",1,25],["D",1,4]])],[6.5,h1("Flowers, peerie below",[["B",1,4],["C",1,25]])],[6,h1("Flowers",[["C",1,25]])],[I2+9,h1("Flowers, cropped to 21",[["C",3,23]])],[I2+10,h1("Flowers, cropped to 15",[["C",6,20]])]],2024:[[0,h1("As the hat",[["B",1,11],["C",1,15],["D",1,12]])],[3.5,h1("Rams between zigzags, border below",[["B",1,11],["C",1,15],["D",1,7]])],[3,h1("Rams between zigzags",[["B",5,11],["C",1,15],["D",1,7]])],[11.5,h1("Rams, zigzag below",[["B",5,11],["C",1,15]])],[11,h1("Rams",[["C",1,15]])]],2025:[[0,h1("As the hat",[["A",1,16],["A",1,16],["A",1,13]])],[1,h1("Twice, dotted strip between",[["A",1,16],["A",1,13]])],[8,h1("Between dotted strips",[["A",14,16],["A",1,16]])],[I2-1,h1("With the dotted strip",[["A",1,16]])],[9,h1("Three strips",[["A",1,13]])]],2026:[[0,h1("Cropped to 36",[["Body",3,38]])],[4,h1("Cropped to 32",[["Body",5,36]])],[5,h1("Cropped to 28",[["Body",7,34]])],[7,h1("Cropped to 24",[["Body",9,32]])],[8,h1("Five bands",[["Body",11,30]])],[9,h1("Four bands",[["Body",11,26]])],[11,h1("Three bands",[["Body",15,26]])],[13,h1("Two bands",[["Body",19,26]])]]},On=new WeakMap,J0=(e,n)=>{var t;let o=On.get(e);return o||On.set(e,o=[void 0,void 0]),o[t=n?0:1]??(o[t]=l6(e,n))},C6=(e,n)=>{const o=c2(e,n.parts),t=o.map(a=>({year:e,...a})),s=[0,...en(e,o),t.length];return s.slice(1).map((a,L)=>t.slice(s[L],a))},pn=(e,n)=>{const o=n?e.slice(0,3):e.slice(-3),t=new Map;for(const s of o){const a=h5(s);a.forEach((L,r)=>{("plain"in s||l5(s.year,s.chart,s.row,r))&&t.set(L,(t.get(L)??0)+1/a.length)})}return t.size?[...t].sort((s,a)=>a[1]-s[1])[0][0]:J0(e,n).letter},K0=e=>{let n=0;for(;n<e.length&&nn(e[n]);)n++;return n},O5={mirror:!0,share:!1},bn=e=>{const n=e.blocks.length,o=new Map;if(n<3||n%2===0)return o;for(let t=0;t<(n-1)/2;t++)e.blocks[t].length===e.blocks[n-1-t].length&&(o.set(t,n-1-t),o.set(n-1-t,t));return o},Dn=(e,n,o,t=O5)=>{const{share:s}=t,a=e.flatMap((d,S)=>d.blocks.map((u,A)=>({i:S,j:A}))),L=({i:d,j:S})=>e[d].blocks[S],r=(d,S,u)=>{const A=d?J0(L(d),!1):null,f=S?J0(L(S),!0):null;if(!(!u&&A&&f&&(A.plain||f.plain)))return A?!f||!u&&f.plain&&!A.plain?d:!u&&A.plain&&!f.plain||f.share>A.share?S:d:S},i=a[a.length-1],c=[o.top&&!J0(L(a[0]),!0).plain?a[0]:void 0];for(let d=1;d<a.length;d++)c.push(r(a[d-1],a[d],a[d].i===a[d-1].i));c.push(o.bottom&&!J0(L(i),!1).plain?i:void 0);const l=a.map((d,S)=>{const u=p5(c,a,S,S,s)+K0(L(d)),A=p5(c,a,S+1,S,s)+K0([...L(d)].reverse());return{top:Math.max(0,A-u),bottom:Math.max(0,u-A),framed:Math.max(u,A)}});a.forEach((d,S)=>{l[S].framed===0&&(l[S]={top:1,bottom:1,framed:1})}),t.mirror&&a.forEach((d,S)=>{const u=bn(e[d.i]).get(d.j);if(u===void 0)return;const A=l[a.findIndex(O=>O.i===d.i&&O.j===u)],f=Math.max(0,A.framed-l[S].framed);l[S]={top:l[S].top+f,bottom:l[S].bottom+f,framed:l[S].framed+f}});const h=e.reduce((d,S)=>d+S.rounds.length,0)+c.filter(d=>d!==void 0).length+l.reduce((d,S)=>d+S.top+S.bottom,0);return{spare:n-h,spots:a,gaps:c,framing:l}},p5=(e,n,o,t,s)=>{const a=e[o];if(!a)return 0;if(a.i===n[t].i&&a.j===n[t].j)return 1;const L=n[o===t?t-1:t+1];return s&&L&&L.i===n[t].i&&a.i===L.i&&a.j===L.j?1:0},y6=(e,n,o,t=O5)=>{const{spare:s,spots:a,gaps:L,framing:r}=Dn(e,n,o,t),{share:i}=t;if(s<0)throw new Error(`${e.map(m=>m.year).join(", ")} will not go in ${n} rounds`);const c=({i:m,j:y})=>e[m].blocks[y],l=m=>{const[y,M]=[J0(c(a[m]),!0),J0(c(a[m]),!1)];return{k:m,patterned:!y.plain&&!M.plain,share:y.share+M.share}},h=a.map((m,y)=>l(y)).sort((m,y)=>y.share-m.share),d=r.map(m=>({...m})),S=a.map(()=>0),u=(m,y)=>p5(L,a,m,y,i),A=m=>u(m,m)+d[m].top+K0(c(a[m])),f=m=>{const y=t.mirror?bn(e[a[m].i]).get(a[m].j):void 0;return y===void 0?void 0:a.findIndex(M=>M.i===a[m].i&&M.j===y)},O=m=>f(m)===void 0?1:2;for(let m=Math.floor(s/2),y=0;m>0;){const M=h.filter($=>S[$.k]<2&&O($.k)<=m),T=$=>u($+1,$)+d[$].bottom+K0([...c(a[$])].reverse()),v=$=>+(($>0?T($-1):0)+A($)+1>2)+ +(T($)+1+($<a.length-1?A($+1):0)>2),F=$=>(S[$-1]??0)+(S[$+1]??0),N=($,R)=>v($.k)-v(R.k)||Number(R.patterned)-Number($.patterned)||A($.k)-A(R.k)||F($.k)-F(R.k)||R.k-$.k;let J=M.length?M.reduce(($,R)=>N(R,$)<0?R:$):void 0;for(let $=0;!J&&$<h.length;$++){const R=h[y++%h.length];O(R.k)<=m&&(J=R)}if(!J)break;for(const $ of[J.k,f(J.k)])$!==void 0&&(S[$]++,d[$].top++,d[$].bottom++,m--)}const p=a.map(m=>pn(c(m),!0)),B=a.map(m=>pn(c(m),!1)),b=(m,y)=>({year:e[a[m].i].year,plain:(y?p:B)[m]}),E=m=>{const y=L[m];if(y===void 0)return[];const M=a.findIndex(T=>y&&T.i===y.i&&T.j===y.j);return[b(M,M===m)]},w=e.map(()=>[]),g=[];a.forEach((m,y)=>{const M=w[m.i],T=E(y);T.length&&w[L[y].i].push(...T);for(let v=0;v<d[y].top;v++)M.push(b(y,!0));M.push(...c(m));for(let v=0;v<d[y].bottom;v++)M.push(b(y,!1));y===a.length-1&&M.push(...E(y+1)),g.push({year:e[m.i].year,above:A(y),below:u(y+1,y)+d[y].bottom+K0([...c(m)].reverse())})});const D=w.flat(),k=e.map((m,y)=>({year:m.year,height:w[y].length,cut:Q3(m.year,{...m.state,neat:!0}),ground:c6(m.year,m.state.parts)}));return{rows:D,strips:k,frames:g}},g6=(e,n)=>{const o=C6(e,n);return{year:e,state:n,blocks:o,rounds:o.flat()}},E6=new Set(["2019 Boat on the waves"]),Bn=new Map,k6=e=>{let n=Bn.get(e);if(!n){const o=m5[e],t=r=>c2(e,r.parts).length,s=t(o[0][1]),a=Math.min(...o.map(([,r])=>t(r))),L=i6(e).filter(r=>r.height<a&&!E6.has(`${e} ${r.label}`)).filter(r=>{const i=c2(e,r.parts).map(c=>({year:e,...c}));return K0(i)<2&&K0([...i].reverse())<2}).sort((r,i)=>i.height-r.height).filter((r,i,c)=>i===0||r.height<c[i-1].height).map(r=>[100+100*(1-r.height/s),h1(r.label,r.parts)]);Bn.set(e,n=[...o,...L])}return n},wn=new Map,x6=(e,n,o)=>{const t=n[o][1],s=`${e} ${JSON.stringify(t.parts)}`;let a=wn.get(s);return a||wn.set(s,a=g6(e,t)),a},Cn=[O5,{mirror:!0,share:!0},{mirror:!1,share:!0}],M6=(e,n,o)=>{for(const[t,s]of[m5,Object.fromEntries(e.map(a=>[a,k6(a)]))].entries()){const a=e.map(L=>s[L]);for(const[L,r]of Cn.entries()){const i=e.map(()=>0),c=()=>a.map((O,p)=>x6(e[p],O,i[p])),l=()=>Dn(c(),n,o,r).spare;for(;l()<0;){const O=a.map((p,B)=>{var b;return{i:B,rank:(b=p[i[B]+1])==null?void 0:b[0]}}).filter(p=>p.rank!==void 0).sort((p,B)=>p.rank-B.rank)[0];if(!O)break;i[O.i]++}if(l()<0)continue;const h=a.map((O,p)=>Math.max(i[p],O.reduce((B,[b],E)=>b<I2?E:B,0))),d=h.reduce((O,p)=>O*(p+1),1),S=()=>a.map((O,p)=>O[i[p]][0]).sort((O,p)=>p-O),u=(O,p)=>{for(let B=0;B<O.length;B++)if(O[B]!==p[B])return O[B]<p[B];return!1},A=O=>({at:[...i],key:[Math.floor(O/2),...S(),O]});let f=A(l());if(d<=v6){const O=p=>{if(p===a.length){const B=l();if(B<0)return;const b=A(B);u(b.key,f.key)&&(f=b);return}for(let B=0;B<=h[p];B++)i[p]=B,O(p+1)};O(0)}return f.at.forEach((O,p)=>i[p]=O),{placed:c(),mode:r,depth:t*Cn.length+L}}}return null},v6=2e4,F6=Object.keys(m5).map(Number),G6=e=>"plain"in e?{year:e.year,plain:e.plain}:e,R2=new Map,P2=(e,n,o)=>{if(n.length===0)return{years:n,total:0,depth:0,placed:[],rows:[],strips:[],frames:[]};const t=`${e} ${n.join(",")} ${o}`;if(R2.has(t))return R2.get(t);const s={top:!0,bottom:e!=="yoke"},a=M6(n,o,s),L=a&&y6(a.placed,o,s,a.mode),r=a&&L?{years:n,total:o,depth:a.depth,placed:a.placed,rows:L.rows.map(G6),strips:L.strips,frames:L.frames}:void 0;return R2.size>4e3&&R2.clear(),R2.set(t,r),r},yn=(e,n,o)=>{const t=(Math.max(0,n.yoke)+n.body+n.sleeve)/e.length,s=n.yoke>=.6*t,a=[];for(let i=0;i<=e.length-2&&!(i>0&&!s);i++)for(let c=1;c<=e.length-i-1;c++){const l=e.length-i-c;for(let h=i>0?-o:0;h<=(i>0?o:0);h++){const d=i>0?n.yoke+h:0,S=[...i>0?[d/i]:[],(n.body+n.yoke-d)/c,n.sleeve/l];a.push({k:i,m:c,dy:h,dev:Math.max(...S.map(u=>Math.abs(u/t-1)))+(s&&i===0?10:0)})}}const L=i=>i.frames.reduce((c,l)=>c+Math.max(0,l.above-1)+Math.max(0,l.below-1),0);let r;for(const{k:i,m:c,dy:l}of a.sort((h,d)=>Math.abs(h.dev-d.dev)<1e-9?0:h.dev-d.dev).slice(0,24)){if(r&&(i!==r.k||c!==r.m))continue;const h=P2("yoke",e.slice(0,i),i>0?n.yoke+l:0),d=h&&P2("body",e.slice(i,i+c),n.body+n.yoke-h.rows.length+1),S=d&&P2("sleeve",e.slice(i+c),n.sleeve+1);if(!(h&&d&&S))continue;const[u,A]=[h.depth+d.depth+S.depth,L(h)+L(d)+L(S)];if((!r||u<r.depth||u===r.depth&&A<r.over)&&(r={laid:{yoke:h,body:d,sleeve:S},depth:u,over:A,k:i,m:c}),r.depth===0&&r.over===0)break}return r==null?void 0:r.laid},b5=(e=I0)=>Math.round(2.1*e.rounds),$6=(e,n)=>{const o=yn(F6,be(e,n),b5(n));if(!o)throw new Error("the years will not go in this size");const{yoke:t,body:s,sleeve:a}=o;return{strips:{yoke:t.strips,body:s.strips,sleeve:a.strips},rows:{yoke:t.rows,body:s.rows,sleeve:a.rows},depth:{yoke:t.rows.length,body:s.rows.length,sleeve:a.rows.length},frames:{yoke:t.frames,body:s.frames,sleeve:a.frames}}},j6=[.05,.1,.15,.25,.4,.6],gn=6,I6=e=>2*e.depth+e.frames.reduce((n,o)=>n+Math.max(0,o.above-1)+Math.max(0,o.below-1),0),R6=(e,n,o)=>{const t=P2(o?"body":"yoke",[e],n);return t&&t.rows.length===n?t:void 0},D5=(e,n)=>({years:e.flatMap(o=>o.years),total:n,depth:Math.max(0,...e.map(o=>o.depth)),placed:e.flatMap(o=>o.placed),rows:e.flatMap(o=>o.rows),strips:e.flatMap(o=>o.strips),frames:e.flatMap(o=>o.frames)}),pe=new Map,En=(e,n,o,t)=>{if(e.length===0)return{strips:[],cost:0};const s=`${e.join(",")} ${n} ${o} ${t}`,a=pe.get(s);if(a!==void 0)return a;let L=null;for(let r=0;r<=3;r++){const i=(n-r)/e.length,c=Math.max(1,Math.round((1-o)*i)),l=Math.round((1+o)*i);let h=new Map([[0,{cost:0,strips:[]}]]);e.forEach((S,u)=>{const A=new Map;for(const[f,O]of h)for(let p=c;p<=l&&f+p<=n-r;p++){const B=R6(S,p,t&&u===e.length-1);if(!B)continue;const b=O.cost+I6(B),E=A.get(f+p);(!E||b<E.cost)&&A.set(f+p,{cost:b,strips:[...O.strips,B]})}h=A});const d=h.get(n-r);d&&(!L||d.cost+gn*r<L.cost)&&(L={strips:d.strips,cost:d.cost+gn*r})}return pe.size>4e3&&pe.clear(),pe.set(s,L),L},kn=(e,n,o)=>{const t=e.length;if(t===0)return;const s=Math.max(0,n.yoke)+n.body+1,a=s/t,L=n.yoke>=.5*a;for(const r of L?[!0,!1]:[!1])for(const i of j6){const c=Math.max(1,Math.round((1-i)*a)),l=Math.round((1+i)*a),h=Math.round(n.yoke/a),d=(r?[h,h-1,h+1]:[0]).filter(u=>u>=(r?1:0)&&u<=t-1).flatMap(u=>{if(u===0)return[{k:u,depth:0,off:0}];const A=Math.max(u*c,s-(t-u)*l),f=Math.min(u*l,s-(t-u)*c);if(A>f)return[];const O=Math.max(A,Math.min(f,n.yoke));return[{k:u,depth:O,off:Math.abs(O-n.yoke)}]}).sort((u,A)=>u.off-A.off);let S;for(const{k:u,depth:A,off:f}of d){if(S&&f>S.off)break;let O=!1;for(const p of u>0?Array.from({length:2*o+1},(B,b)=>(b%2?-1:1)*Math.ceil(b/2)):[0]){if(O&&Math.abs(p)>2)break;if(u>0&&Math.abs(A+p-n.yoke)>Math.max(o,f))continue;const B=En(e.slice(0,u),A+p,i,!1);if(!B)continue;const b=D5(B.strips,A+p),E=En(e.slice(u),s-b.rows.length,i,!0);if(!E)continue;const w=E.strips.slice(0,-1),g=n.sleeve+1-w.reduce((m,y)=>m+y.rows.length,0),D=[0,-1,1,-2,2].map(m=>P2("sleeve",[e[t-1]],g+m)).find(m=>m!==void 0);if(!D)continue;O=!0;const k=B.cost+E.cost+(u>0?1.5*Math.abs(b.rows.length-A):0);S&&k>=S.cost||(S={yoke:b,body:D5(E.strips,s-b.rows.length),sleeve:D5([...w,D],n.sleeve+1),cost:k,off:f})}}if(S)return{yoke:S.yoke,body:S.body,sleeve:S.sleeve}}},P6=Ae.map(e=>e.year),T6=(e,n)=>{const o=kn(P6,be(e,n),b5(n));if(!o)throw new Error("the years will not go in this size");const{yoke:t,body:s,sleeve:a}=o;return{strips:{yoke:t.strips,body:s.strips,sleeve:a.strips},rows:{yoke:t.rows,body:s.rows,sleeve:a.rows},depth:{yoke:t.rows.length,body:s.rows.length,sleeve:a.rows.length},frames:{yoke:t.frames,body:s.frames,sleeve:a.frames}}},I0={stitches:3.2,rounds:3.8},B5={neck:9/3.8,hem:14/3.8,cuff:14/3.8},T2=e=>({neck:Math.round(B5.neck*e.rounds),hem:Math.round(B5.hem*e.rounds),cuff:Math.round(B5.cuff*e.rounds)}),H2=e=>"kept"in e,w5=e=>e.kept.cells.every(n=>n.slot===e.kept.cells[0].slot)&&e.kept.run===void 0,be=(e,n=I0)=>{const o=T2(n);return{yoke:Math.round(e.yokeDepthCm*n.rounds)-o.neck-1,body:Math.round(e.bodyLengthCm*n.rounds)-o.hem-2,sleeve:Math.round(e.sleeveLengthCm*n.rounds)-o.cuff-2}},C5=(e,n,o=I0)=>n.kind==="lined"?T6(e,o):$6(e,o),S2=(e,n)=>{const o=e.length,t=new Map,s=[];for(let a=0;a<o;a++)for(let L=0;L<n;L++){if(!e[a][L]||t.has(a*n+L))continue;const r=s.length,i=[];let c=!1;const l=[[a,L]];for(t.set(a*n+L,[r,L]);l.length;){const[h,d]=l.pop();i.push([h,d]);for(let S=-1;S<=1;S++)for(let u=-1;u<=1;u++){const A=h+S,f=d+u,O=(f%n+n)%n;if(!S&&!u||A<0||A>=o||!e[A][O])continue;const p=t.get(A*n+O);if(p){p[0]===r&&p[1]!==f&&(c=!0);continue}t.set(A*n+O,[r,f]),l.push([A,f])}}s.push({cells:i,wraps:c})}return s},H6=(e,n,o,t)=>{const s=e.length,a=Array.from({length:s},()=>new Map);o.forEach((c,l)=>c.cells.forEach(([h,d])=>a[h].set(l,[...a[h].get(l)??[],d])));const L=(c,l)=>Math.floor((c-l-1)/n),r=a.map((c,l)=>{const h=new Map;for(let d=0;d<n;d++){if(e[l][d])continue;const S=new Map;let u=!0;for(const[A,f]of c){const O=L(f[0],d);if(f.some(p=>L(p,d)!==O)){u=!1;break}S.set(A,O)}u&&h.set(d,S)}return h});let i=new Map([...r[0].keys()].map(c=>[c,[0,[c]]]));for(let c=1;c<s;c++){const l=new Map;for(const[h,d]of r[c])for(const[S,[u,A]]of i){const f=r[c-1].get(S);if([...d].some(([p,B])=>f.has(p)&&f.get(p)!==B))continue;const O=Math.min(Math.abs(h-S),n-Math.abs(h-S));(!l.has(h)||u+O*O<l.get(h)[0])&&l.set(h,[u+O*O,[...A,h]])}if(i=l,!i.size)return[]}return[...i.values()].sort((c,l)=>c[0]-l[0]).slice(0,t).map(([,c])=>c)},W6=(e,n)=>{const o=(t,s)=>n.every(a=>a[t]!==s);return{fg:e.fg.map((t,s)=>t.filter((a,L)=>o(s,L))),maps:e.maps.map((t,s)=>t.filter((a,L)=>o(s,L))),tiles:e.tiles.map((t,s)=>t.filter((a,L)=>o(s,L)))}},N6=(e,n)=>{const o=S2(e.fg,e.fg[0].length);return o.length===n&&!o.some(t=>t.wraps)},A2=e=>{const n=e[0].length;return Array.from({length:n},(o,t)=>t).filter(o=>e.every(t=>t.every((s,a)=>s===t[((o-a)%n+n)%n])))},y5=(e,n)=>{for(let o=1;o<e.length;o++)for(const t of[n-o,n+o])if(e[(t%e.length+e.length)%e.length])return(t%e.length+e.length)%e.length;return n},U6=(e,n,o=6,t)=>{const s=xn(e,n,o);if(!(t!=null&&t.some(i=>i.length)))return s;const a=n.map((i,c)=>i.map((l,h)=>l||t[c].includes(h))),L=e.map((i,c)=>i.map((l,h)=>t[c].includes(h)?y5(n[c],h):h)),r=xn(e.map((i,c)=>i.map((l,h)=>i[L[c][h]])),a,o).map(i=>({...i,maps:i.maps.map((c,l)=>c.map(h=>L[l][h]))}));return r.length>s.length?r:s},xn=(e,n,o)=>{const t=e[0].length;let s={fg:n.map(c=>c.map(l=>!l)),maps:e.map(()=>Array.from({length:t},(c,l)=>l)),tiles:e};const a=S2(s.fg,t);if(!a.length||a.some(c=>c.wraps))return[];const L=a.length,r=A2(e).length>0,i=[];for(;t-s.fg[0].length<o;){const c=s,l=c.fg[0].length,h=r?A2(c.tiles):[];let d;for(const S of H6(c.fg,l,S2(c.fg,l),l))if(d=(r?h.map(A=>S.map(f=>((A-f)%l+l)%l)).filter(A=>A.every((f,O)=>f!==S[O])).map(A=>[S,A]):[[S]]).map(A=>W6(c,A)).find(A=>N6(A,L)&&(!r||A2(A.tiles).length>0)),d)break;if(!d)break;s=d,i.push({w:s.fg[0].length,maps:s.maps})}return i},_6=(e,n)=>{const o=e[0].length,t=Mn(e,n);if(t)return t;const s=Math.floor(o/2),a=r=>r.map(i=>i.map((c,l)=>i[(l+s)%o])),L=Mn(a(e),a(n));return L&&{...L,maps:L.maps.map(r=>r.map(i=>(i+s)%o))}},Mn=(e,n)=>{const o=e[0].length,t=e.length,s=n.map(A=>A.map(f=>!f)),a=S2(s,o);if(!a.length)return;const L=new Map;a.forEach((A,f)=>A.cells.forEach(([O,p])=>L.set(O*o+(p%o+o)%o,f)));const r=s.map((A,f)=>A.map((O,p)=>O&&a[L.get(f*o+p)].wraps)),i=Array.from({length:t},()=>new Map);a.forEach((A,f)=>!A.wraps&&A.cells.forEach(([O,p])=>i[O].set(f,[...i[O].get(f)??[],p])));const c=(A,f)=>Math.floor((A-f-1)/o),l=i.map((A,f)=>{const O=new Map;for(let p=0;p<o;p++){if(s[f][p]&&!r[f][p])continue;const B=new Map;let b=!0;for(const[E,w]of A){const g=c(w[0],p);if(w.some(D=>c(D,p)!==g)){b=!1;break}B.set(E,g)}b&&O.set(p,{cost:r[f][p]?1:0,spans:B})}return O}),h=(A,f,O)=>{let p=0;for(let B=0;B<o;B++)if(r[A-1][B])for(let b=-1;b<=1;b++){const E=B+b;E<0||E>=o||!r[A][E]||B>f!=E>O&&p++}return p};let d=new Map([...l[0]].map(([A,f])=>[A,[f.cost,[A]]]));for(let A=1;A<t;A++){const f=new Map;for(const[O,p]of l[A])for(const[B,[b,E]]of d){const w=l[A-1].get(B);if([...p.spans].some(([k,m])=>w.spans.has(k)&&w.spans.get(k)!==m))continue;const g=Math.min(Math.abs(O-B),o-Math.abs(O-B)),D=b+p.cost+h(A,B,O)+.01*g*g;(!f.has(O)||D<f.get(O)[0])&&f.set(O,[D,[...E,O]])}if(d=f,!d.size)return}const S=A2(e),u=A=>{const f=e.map((O,p)=>Array.from({length:o},(B,b)=>Array(1+A.filter(E=>E[p]===b).length).fill(b)).flat());return{maps:f,fg:f.map((O,p)=>O.map(B=>s[p][B])),tiles:f.map((O,p)=>O.map(B=>e[p][B]))}};for(const[A,f]of[...d.values()].sort((O,p)=>O[0]-p[0])){const O=S.length?S.map(p=>[f,f.map(B=>((p-B)%o+o)%o)]):[[f]];for(const p of O){const B=u(p),b=S2(B.fg,B.fg[0].length);if(!(b.length!==a.length||b.filter(E=>E.wraps).length!==a.filter(E=>E.wraps).length)&&!(S.length&&!A2(B.tiles).length))return{w:B.fg[0].length,maps:B.maps,cost:Math.round(A*p.length)}}}},J6=(e,n,o=4)=>{const t=e[0].length,s=e.length,a=n.map(b=>b.map(E=>!E));if(!S2(a,t).some(b=>b.wraps))return[];const L=A2(e).filter(b=>b%2===0).flatMap(b=>t%2?[b/2]:[b/2,(b/2+t/2)%t]);if(!L.length)return[];const r=(b,E)=>{const w=k=>a[b][(k%t+t)%t],g=k=>{if(!w(k))return 0;let m=k,y=k;for(;y-m<t&&w(m-1);)m--;for(;y-m<t&&w(y+1);)y++;return y-m+1};if(w(E)&&g(E)<=2)return 0;let D=0;for(;D<t/2-2&&!(w(E+D+1)&&g(E+D+1)<=2);)D++;return D},i=b=>e.reduce((E,w,g)=>E+r(g,b),0),c=L.reduce((b,E)=>i(E)>i(b)?E:b),l=e.map((b,E)=>r(E,c)),h=l.indexOf(Math.max(...l)),d=l[0]<=l[h]-3&&l[l.length-1]<=l[h]-3;if(l[h]<4||!(l.includes(0)||d))return[];const S=l.slice();for(const b of[-1,1]){let E=!1;for(let w=h+b;w>=0&&w<s;w+=b){const g=S[w-b];E=E||g<=0||l[w]>g,S[w]=E?g-1:l[w]}}const u=c-Math.floor(t/2),A=b=>((b-c)%t+t+Math.floor(t/2))%t-Math.floor(t/2),f=[];e.forEach((b,E)=>{const w=S[E];let g=[];for(let D=-w;D<=w+1;D++){const k=((c+D)%t+t)%t;D<=w&&a[E][k]?g.push(k):g.length&&(f.push({r:E,xs:g,mid:Math.round(g.reduce((m,y)=>m+A(y),0)/g.length)}),g=[])}});const O=[...new Set(f.map(b=>Math.abs(b.mid)))].sort((b,E)=>b-E),p=new Map;for(const b of f)for(const E of b.xs)p.set(b.r*t+E,Math.sign(b.mid)*O.indexOf(Math.abs(b.mid)));const B=[];for(let b=1;b<=o;b++){if(S.some(w=>w+b<0))continue;const E=e.map((w,g)=>{const D=S[g],k=v=>(v%t+t)%t;let m=Array.from({length:c-D-u},(v,F)=>k(u+F)),y=Array.from({length:u+t-(c+D+1)},(v,F)=>k(c+D+1+F));if(D<0){const v=a[g][k(c)]?k(c):a[g].findIndex(F=>F);m=[...m.slice(0,-2),v,v],y=[v,v,...y.slice(2)]}let M;const T=Math.floor(b/4);if(D>=0&&T){const v=y5(n[g],k(c));M=Array(2*(D+b)+1).fill(v);for(let F=-D;F<=D;F++){const N=k(c+F),J=p.get(g*t+N);J!==void 0&&(M[D+b+F+T*J]=N)}}else if(D>=0){const v=Array.from({length:2*D+1},(F,N)=>k(c-D+N));M=[...Array(b).fill(v[0]),...v,...Array(b).fill(v[v.length-1])]}else M=Array(2*(D+b)+1).fill(y5(n[g],k(c)));return[...m,...M,...y]});if(E.some(w=>w.length!==t+2*b))break;B.push({w:t+2*b,maps:E})}return B},K6=(e,n,o=4)=>{const t=[];let s={tiles:e,bg:n,maps:e.map(a=>a.map((L,r)=>r)),cost:0};for(;t.length<o;){const a=_6(s.tiles,s.bg);if(!a)break;s={tiles:a.maps.map((L,r)=>L.map(i=>s.tiles[r][i])),bg:a.maps.map((L,r)=>L.map(i=>s.bg[r][i])),maps:a.maps.map((L,r)=>L.map(i=>s.maps[r][i])),cost:s.cost+(a.cost??0)},t.push({w:s.tiles[0].length,maps:s.maps,cost:s.cost})}return t},q6={"2023C":{25:[0,3,29,32],22:[0,32],4:[0,32],1:[0,3,29,32]}},vn=e=>"plain"in e,Z1=e=>d6(e.year,e.chart,e.row,e.band).slice(0,e.w).reverse(),Y6=e=>{const n=e[0].length;for(let o=1;o<n;o++)if(n%o===0&&e.every(t=>t.every((s,a)=>s===t[a%o])))return o;return n},Fn=(e,n)=>{const o=[];for(let t=0;t<2*n;t++)e.every(s=>s.every((a,L)=>a===s[((t-L)%n+n)%n]))&&o.push(t);return o},g5=e=>{const n=(t,s)=>{if(H2(t))return w5(t)?`solid${s}`:`kept${t.kept.run}`;if(vn(t)||new Set(Z1(t)).size===1)return`solid${s}`;const a=G2(t.year,t.chart,t.row);return a?a.aligned?`${t.year}${t.chart}:${a.group}`:`${t.year}${t.chart}:${a.from}-${a.to}`:`alone${s}`},o=[];for(let t=0;t<e.length;){const s=n(e[t],t);let a=t+1;const L=(l,h)=>{if(Math.abs(h.row-l.row)===1)return!0;const d=G2(l.year,l.chart,l.row);return!!d&&d.to>d.from&&(l.row===d.from&&h.row===d.to||l.row===d.to&&h.row===d.from)},r=H2(e[t])&&!s.startsWith("solid");for(;a<e.length&&n(e[a],a)===s&&(r||!vn(e[a])&&L(e[a-1],e[a]));)a++;const i=Array.from({length:a-t},(l,h)=>t+h),c=i.map(()=>0);if(r){const l=i.map(d=>e[d].kept.cells),h=e[t].kept;o.push({rows:i,solid:!1,w:l[0].length,tiles:l.map(d=>d.map(S=>S.slot)),bg:l.map(d=>d.map(()=>!1)),slots:[],pass:c,kept:{needs:l.map(d=>d.filter(S=>S.symbol!=="m1").length),made:l.map(d=>d.length),...h.carried?{reps:h.reps}:{}}}),t=a;continue}for(let l=1;l<i.length;l++)c[l]=c[l-1]+(Math.abs(e[i[l]].row-e[i[l-1]].row)===1?0:1);if(s.startsWith("solid"))o.push({rows:i,solid:!0,w:1,tiles:[],bg:[],slots:[],pass:c});else{const l=i.map(p=>e[p]),h=l.map(Z1),d=Y6(h),S=h.map(p=>p.slice(0,d));let u=Fn(S,d);!u.length&&l[0].year===2014&&(u=Fn(S.filter((p,B)=>l[B].row!==7),d));const A=p=>u.length?((u[0]-p)%d+d)%d:p,f=l.map(p=>Array.from({length:d},(B,b)=>l5(p.year,p.chart,p.row,p.w-1-b))),O=[...new Map(Array.from({length:d},(p,B)=>[Math.min(B,A(B)),[...new Set([B,A(B)])].sort((b,E)=>b-E)])).values()];o.push({rows:i,solid:!1,w:d,tiles:S,bg:f,slots:O,pass:c})}t=a}return o},z6=e=>e.map(([n,o])=>`${n}.${o}`).join(","),Gn=(e,n)=>{const o=new Map(n);return Array.from({length:e},(t,s)=>Array(1+(o.get(s)??0)).fill(s)).flat()},X6=5,V6=8,Z6=.25,$n=(e,n,o)=>{const t=e.length,s=g5(e),a=[],L=[];s.forEach((j,G)=>j.rows.forEach((P,H)=>(a[P]=G,L[P]=H)));const r=j=>{const G=o?j-1:j;return G>=0&&G<t&&!s[a[G]].solid},i=(j,G)=>{let P=j.rows.length;for(;P>0&&G.every(H=>j.bg[P-1][H]);)P--;return P},c=(j,G,P,H)=>{const I=j.length,n1=j[H];let q=1;for(let s1=1;s1<I&&j[(H-s1+I)%I]===n1;s1++)q++;for(let s1=1;s1<I&&q<I&&j[(H+s1)%I]===n1;s1++)q++;return(G[P[H]]?.3:1)/q},l=[],h=new Map,d=j=>{const G=z6(j);let P=h.get(G);return P===void 0&&(P=l.length,h.set(G,P),l.push({id:P,dup:j,extra:j.reduce((H,[,I])=>H+I,0)})),l[P]},S=d([]),u={id:l.length,dup:[],extra:0,seam:!0};l.push(u),h.set("seam",u.id);const A=.05,f=s.map(j=>{if(!o||j.solid)return[];const G=e[j.rows[0]],P=q6[`${G.year}${G.chart}`],H=U6(j.tiles,j.bg,6,P&&j.rows.map(q=>P[e[q].row]??[])),I=J6(j.tiles,j.bg),n1=(I.length?I:K6(j.tiles,j.bg)).filter(q=>q.w-j.w<=Math.max(4,j.w/4));return[...H,...n1]}),O=f.map((j,G)=>j.map((P,H)=>{const I={id:l.length,dup:[],extra:P.w-s[G].w,resized:H};return l.push(I),I})),p=.002,B=.08,b=.004,E=.05,w=.004,g=(j,G)=>{const P=f[j][G.resized];return P.w<s[j].w?p:B+b*(P.cost??0)+E*(P.w-s[j].w)},D=(j,G,P)=>G.resized!==void 0?f[j][G.resized].maps[P]:G.dup.length||G.seam?null:Array.from({length:s[j].w},(H,I)=>I),k=(j,G,P,H)=>{const I=s[j],n1=D(j,P,G-1),q=D(j,H,G-1),s1=D(j,H,G);if(!n1||!q||!s1||q.length<=n1.length)return null;const l1=new Set;let d1=0;for(let L1=0;L1<q.length;L1++)if(d1<n1.length&&q[L1]===n1[d1])d1++;else if(L1>0&&q[L1]===q[L1-1]&&!l1.has(q[L1])&&I.bg[G-1][q[L1]]&&I.bg[G][s1[L1]]&&I.bg[G][s1[L1-1]])l1.add(q[L1]);else return null;return d1===n1.length?q:null},m=new Map,y=(j,G,P)=>{const H=(P.id*512+j)*256+G;let I=m.get(H);if(I!==void 0)return I;const n1=s[j],q=Gn(n1.w,P.dup);I=0;for(let s1=G;s1<n1.rows.length;s1++){const l1=q.map(d1=>n1.tiles[s1][d1]);for(let d1=1;d1<q.length;d1++)q[d1-1]===q[d1]&&(I+=c(l1,n1.bg[s1],q,d1))}return m.set(H,I),I},M=s.map((j,G)=>{if(j.solid||j.kept)return[];const P=j.slots.map(H=>({slot:H,from:i(j,H)})).filter(H=>H.from<j.rows.length).map(H=>({...H,cost:y(G,0,d(H.slot.map(I=>[I,1])))/H.slot.length}));return P.sort((H,I)=>H.from-I.from||H.cost-I.cost),P.slice(0,V6)}),T=new Map,v=(j,G,P)=>{const H=(j.id*512+G)*16+P;let I=T.get(H);if(I!==void 0)return I;const{slot:n1}=M[G][P],q=s[G].w,s1=new Map(j.dup);if(I=null,!n1.some(d1=>j.dup.some(([L1])=>Math.min(((d1-L1)%q+q)%q,((L1-d1)%q+q)%q)<=2))){for(const L1 of n1)s1.set(L1,(s1.get(L1)??0)+1);const d1=[...s1.values()];d1.every(L1=>L1<=2)&&d1.reduce((L1,L0)=>L1+L0,0)<=X6*n1.length&&(I=d([...s1].sort((L1,L0)=>L1[0]-L0[0])))}return T.set(H,I),I},F=(j,G)=>{const P=(j-n.want(G))/n.want(G);return P*P*(P<0?1.6:1)},N=(j,G)=>{const P=j.pass[j.pass.length-1];return o?j.pass[G]===P&&j.pass[G-1]===P:j.pass[G]===0},J=(j,G,P,H,I,n1)=>{if(!(!o||I<2||!N(s[j],G)))for(const q of O[j])q.extra>0&&q.extra>P.extra&&k(j,G,P,q)&&n1.push({m:H*(s[j].w+q.extra),L:q,reps:H,kind:"double"})},$=new Map,R=(j,G,P,H,I)=>(((j*4096+G)*65536+P.id)*512+H)*4+I,V=(j,G,P,H,I)=>{const n1=R(j,G,P,H,I),q=$.get(n1);if(q)return q;let s1;if(j===t)s1={cost:(o?G<=n.to:G===n.to)?0:1/0};else{const l1=a[j],d1=s[l1],L1=L[j],L0=j===t-1,$1=n.want(j),g1=[],k0=o&&j===0;if(d1.solid)if(L0&&!o)n.to>=G&&g1.push({m:n.to,L:S,reps:0,kind:n.to>G?"change":"same"});else{const Z=Math.max(G,.92*$1),r1=Math.min(1.5*G,1.12*$1);let _=new Set([G]);for(let A1=Math.ceil(Z);A1<=r1;A1+=2)_.add(A1);const o1=j+1<t?s[a[j+1]]:void 0;if(o1&&!o1.solid){const A1=o1.kept?[o1.kept.needs[0]]:[o1.w,...M[a[j+1]].map(O1=>o1.w+O1.slot.length),...f[a[j+1]].map(O1=>O1.w)];if(_=new Set([..._].filter(O1=>O1===G||A1.some(C1=>O1%C1===0))),Z<=r1&&_.size===1&&_.add(Math.ceil(Z/A1[0])*A1[0]),o1.kept)for(let O1=Math.ceil(Z/A1[0])*A1[0];O1<=r1;O1+=A1[0])_.add(O1)}for(const A1 of _)A1>=G&&g1.push({m:A1,L:S,reps:0,kind:A1>G?"change":"same"})}else if(d1.kept){const{needs:Z,made:r1}=d1.kept;if(L1>0||d1.kept.reps!==void 0){const _=L1>0?H:d1.kept.reps;G===_*Z[L1]&&g1.push({m:_*r1[L1],L:S,reps:_,kind:r1[L1]>Z[L1]?"double":"same",forced:!0})}else{const _=Math.max(G,.9*$1),o1=Math.min(1.5*G,1.12*$1),A1=new Set([Math.ceil(G/Z[0])]);for(let O1=Math.ceil(_/r1[0]);O1<=Math.floor(o1/r1[0]);O1++)A1.add(O1);for(const O1 of A1)O1>=512||O1*Z[0]<G||O1*Z[0]>G&&r1[0]!==Z[0]||g1.push({m:O1*r1[0],L:S,reps:O1,kind:O1*Z[0]>G?"change":r1[0]>Z[0]?"double":"same",forced:O1*Z[0]===G})}}else if(L1===0){const Z=[S,...M[l1].filter(r1=>r1.from===0).map(r1=>d(r1.slot.map(_=>[_,1])))];for(const r1 of Z){const _=d1.w+r1.extra,o1=new Set,A1=Math.max(G,.9*$1),O1=Math.min(1.5*G,1.12*$1);for(let C1=Math.ceil(A1/_);C1<=Math.floor(O1/_);C1++)o1.add(C1);(!o1.size||o)&&o1.add(Math.ceil(G/_)),G%_===0&&o1.add(G/_);for(const C1 of o1)C1*_>=G&&g1.push({m:C1*_,L:r1,reps:C1,kind:C1*_>G?"change":"same"})}for(const r1 of O[l1]){const _=d1.w+r1.extra,o1=Math.max(G,.9*$1),A1=Math.min(1.5*G,1.12*$1),O1=new Set([Math.ceil(G/_)]);for(let C1=Math.ceil(o1/_);C1<=Math.floor(A1/_);C1++)O1.add(C1);for(const C1 of O1)C1*_>=G&&g1.push({m:C1*_,L:r1,reps:C1,kind:C1*_>G?"change":"same"})}if(o)for(const r1 of new Set([G,G+1,G+2,Math.round($1)]))r1>=G&&g1.push({m:r1,L:u,reps:0,kind:r1>G?"change":"same"})}else P.resized!==void 0?(g1.push({m:G,L:P,reps:H,kind:"same"}),J(l1,L1,P,H,I,g1)):P.seam?(g1.push({m:G,L:P,reps:0,kind:"same"}),I>=1&&g1.push({m:G+2,L:P,reps:0,kind:"change"})):(g1.push({m:G,L:P,reps:H,kind:"same"}),P===S&&J(l1,L1,P,H,I,g1),I>=2&&N(d1,L1)&&M[l1].forEach((Z,r1)=>{if(L1<Z.from)return;const _=v(P,l1,r1);_&&g1.push({m:H*(d1.w+_.extra),L:_,reps:H,kind:"double"})}));s1={cost:1/0};for(const Z of g1){if(!Z.forced&&(Z.m>1.5*G||Z.m>G&&Z.m>1.125*$1&&!L0)||o&&!k0&&Math.abs(Z.m-$1)>(n.tolerance??.1)*$1)continue;let r1=F(Z.m,j)+(Z.L.seam?A:0);if(Z.L.resized!==void 0&&L1===0?r1+=g(l1,Z.L):Z.L.resized!==void 0&&Z.L!==P&&(r1+=w+Math.max(0,g(l1,Z.L)-(P.resized!==void 0?g(l1,P):0))),k0&&Z.m>G&&(r1+=.01),Z.m>G&&(r1+=.0015),Z.m>G&&I<2&&(r1+=.004*(2-I)),Z.m>G&&Z.kind==="change"&&r(j)&&(r1+=d1.kept?Z6:.002),!d1.solid&&!d1.kept&&(Z.kind==="double"&&Z.L.resized===void 0?r1+=4e-4*(y(l1,L1,Z.L)-y(l1,L1,P)):L1===0&&Z.L.extra>0&&Z.L.resized===void 0&&(r1+=4e-4*y(l1,0,Z.L))),r1>=s1.cost)continue;const _=Z.m>G?0:Math.min(3,I+1),o1=V(j+1,Z.m,Z.L,Z.reps,_);r1+o1.cost<s1.cost&&(s1={cost:r1+o1.cost,move:Z,next:R(j+1,Z.m,Z.L,Z.reps,_)})}}return $.set(n1,s1),s1},i1=V(0,n.from,S,0,3);if(!Number.isFinite(i1.cost))throw new Error(`no way to shape ${t} rounds from ${n.from} to ${n.to}`);const Q=[];let X=S;for(let j=i1;j!=null&&j.move;j=$.get(j.next)){const{m:G,L:P,reps:H,kind:I}=j.move,n1=a[Q.length],q=s[n1];I==="double"&&P.resized!==void 0&&L[Q.length]>0&&(Q[Q.length-1].before=k(n1,L[Q.length],X,P)),X=P;const s1=P.resized!==void 0?f[n1][P.resized]:void 0,l1=q.kept&&e[Q.length].kept.cells;Q.push(q.solid?{count:G,kind:I}:l1?{count:G,kind:I,map:l1.map((d1,L1)=>L1),reps:H,kept:!0,...I==="double"?{fresh:l1.flatMap((d1,L1)=>d1.symbol==="m1"?[L1]:[])}:{}}:P.seam?{count:G,kind:I,seam:!0}:s1?{count:G,kind:I,map:s1.maps[L[Q.length]],reps:H,resized:s1.w-q.w}:{count:G,kind:I,map:Gn(q.w,P.dup),reps:H})}return Q},jn=(e,n)=>{const o=new Set;let t=0;return n.forEach((s,a)=>t<e.length&&e[t]===s?t++:o.add(a)),o},In=(e,n,o)=>{const t=jn(e,n);if(o){const s=o.length,a=r=>o[((r-1)%s+s)%s]!==o[(r%s+s)%s];let L=0;for(const r of[...t].sort((i,c)=>i-c))a(r-L)&&!t.has(r-1)&&!a(r-1-L)&&(t.delete(r),t.add(r-1)),L++}return t},Q6=(e,n)=>{if(!n||n.length===0)return 0;const o=n.length;let t=0;return e.forEach((s,a)=>{const L=((s-a)%o+o)%o;n[(L-1+o)%o]!==n[L]&&t++}),t},e7=(e,n,o)=>{if(!o||o.length===0)return e;const t=o.length,s=(c,l)=>{const h=((c-l)%t+t)%t;return o[(h-1+t)%t]!==o[h]},a=n/e.length,[L,r]=[Math.max(2,Math.floor(a)-1),Math.ceil(a)+1],i=[...e];for(let c=0;c<i.length;c++)if(s(i[c],c))for(const l of[-1,1]){const h=i[c]+l,d=c>0?i[c-1]:i[i.length-1]-n,S=c+1<i.length?i[c+1]:i[0]+n;if(!(h<0||h>=n||h-d<L||S-h<L||h-d>r||S-h>r||s(h,c))){i[c]=h;break}}return i},n7=(e,n,o)=>{if(!o||o.length===0)return e;const t=o.length,s=[...e],a=s.length-1,L=(c,l)=>{const h=((c-l)%t+t)%t;return o[(h-1+t)%t]!==o[h]},r=(c,l)=>l>=0&&l<n&&(c===0||l-s[c-1]>=2)&&(c===a||s[c+1]-l>=2)&&!L(l,c),i=c=>{if(L(s[c],c)){for(const l of[-1,1])if(r(c,s[c]+l)){s[c]+=l;return}}};for(let c=0;2*c<=a;c++){const l=a-c;if(l===c||s[c]+s[l]!==n-1)i(c),l!==c&&i(l);else if(L(s[c],c)||L(s[l],l)){for(const h of[-1,1])if(!(!r(c,s[c]+h)||!r(l,s[l]-h))){s[c]+=h,s[l]-=h;break}}}return s},o7=(e,n,o,t)=>{const s=[];let a=n,L;return e.map((r,i)=>{const c=r.count,l=c-a,h=o==null?void 0:o(i);let d=[];if(r.kept&&r.kind==="double"&&r.fresh&&r.map&&r.reps)d=Array.from({length:r.reps},(S,u)=>r.fresh.map(A=>u*r.map.length+A)).flat();else if(r.kind==="double"&&L&&r.map&&r.reps){const S=[...jn(L,r.map)];d=Array.from({length:r.reps},(u,A)=>S.map(f=>A*r.map.length+f)).flat()}else if(l>0&&t)d=n7(t.place(c),c,h);else if(l>0){const S=c/l,u=[];for(let O=0;O<Math.max(1,Math.ceil(S));O++){const p=r.map?O+S/2-Math.floor(S/2):O,B=[...new Set(Array.from({length:l},(E,w)=>Math.floor(p+w*S)%c))].sort((E,w)=>E-w);if(B.length!==l)continue;let b=1/0;r.map||s.slice(-4).reverse().forEach((E,w)=>{for(const g of E)for(const D of B){const k=Math.abs(D/c-g)%1;b=Math.min(b,Math.min(k,1-k)*c*(1+.6*w))}}),u.push({pos:B,apart:b,unlike:Q6(B,h),turned:r.map?Math.abs(O-Math.floor(S/2)):0})}const A=Math.max(...u.map(O=>O.apart)),f=u.filter(O=>O.apart>=A/2);f.sort((O,p)=>O.unlike-p.unlike||p.apart-O.apart||O.turned-p.turned),d=f.length?e7(f[0].pos,c,h):[]}if(s.push(d.map(S=>S/c)),t&&r.kind==="double"&&L&&r.map&&r.reps&&!r.kept){const S=[...In(L,r.map,h==null?void 0:h.slice(0,L.length))];t.knitAt(c,Array.from({length:r.reps},(u,A)=>S.map(f=>A*r.map.length+f)).flat())}else t==null||t.knitAt(c,d);return a=c,L=r.map,d})},t7=(e,n)=>$n(e,n,!1),s7=(e,n)=>{const o=e.length,t=$n([...e].reverse(),{from:n.to,to:n.from,want:s=>n.want(o-1-s),tolerance:n.tolerance},!0).reverse();return t.map((s,a)=>({...s,kind:a===0?s.count!==n.from?"change":"same":t[a-1].kind}))},_1=(e,n)=>Math.max(n,Math.round(e/n)*n),a7=e=>{const n=parseInt(e.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255)},Rn=e=>{const n=2e3+Number(e.slice(0,2));return a7(U0(n).colourway.shades[fe(e)].hex)},r7=e=>e.reduce((n,o)=>Rn(o)<Rn(n)?o:n),B0=e=>"plain"in e,Pn=e=>!B0(e)&&de(c0(e.year,e.chart)[e.row-1]),w0=e=>H2(e)?e.kept.cells[0].slot:B0(e)?rn(e.year,e.plain):Z1(e)[0],Tn=e=>{let n=2166136261;for(const o of e){for(const t of o)for(const s of`${t.slot}${t.symbol??""}${t.spacer?"~":""},`)n=Math.imul(n^s.charCodeAt(0),16777619);n=Math.imul(n^59,16777619)}return(n>>>0).toString(36)},L7="the start of the round",i7=e=>`the start of the ${e==="sleeve-left"?"left":"right"} sleeve's rounds`,E5=e=>({neck:ue([e.yoke[0].year]),low:ue([e.body[e.body.length-1].year,e.sleeve[e.sleeve.length-1].year])}),c7=e=>{var r;const n=w0(e[0]),o=g5(e).find(i=>!i.solid);if(!o)return n;const t=o.tiles[0],s=new Map;o.bg[0].forEach((i,c)=>i&&s.set(t[c],(s.get(t[c])??0)+1));const a=((r=[...s].sort((i,c)=>c[1]-i[1])[0])==null?void 0:r[0])??n,L=i=>i.split("/")[0];return(Pn(e[0])||B0(e[0]))&&L(n)===L(a)?n:a},q0=e=>{const n=t=>{if(B0(t))return null;const s=G2(t.year,t.chart,t.row);return s?`${t.year}${t.chart}${s.aligned?`g${s.group}`:`${s.from}-${s.to}`}`:`${t.year}${t.chart}`},o=e.map(t=>B0(t)?t:{...t});for(let t=0;t<o.length;){const s=n(o[t]);let a=t+1;if(s)for(;a<o.length&&n(o[a])===s;)a++;if(s)for(let L=t;L<a;L++){const r=a-t>1?(L-t)/(a-t-1):0;o[L].band={step:Math.round((1-Math.abs(2*r-1))*3),centre:a-t>=7&&L-t===Math.floor((a-t)/2)}}t=a}return o},Y0=e=>e.some(n=>n.band)?`b${e.map(n=>n.band?`${n.band.step}${n.band.centre?"c":""}`:"-").join("")}`:"",W2=(e,n,o)=>o>0&&n[o-1]===n[o]?{slot:e,spacer:!0}:{slot:e},z0=e=>{const n=new Map;for(const o of e)n.set(o,(n.get(o)??0)+1);return[...n].filter(([,o])=>o>1).map(([o,t])=>`${o}${"+".repeat(t-2)}`).join(".")},Hn=(e,n,o)=>{const t=Z1(e),s=t.length,a=c=>t[((c-Math.floor(n/2)+o)%s+s)%s],L=Array.from({length:n-1},(c,l)=>({slot:a(l)})),r=[...new Set(t)],i=[a(n-2),a(0)];return L.push({slot:i[0]===i[1]?r.find(c=>c!==i[0])??i[0]:r7(i)}),L},l7=(e,n)=>{const o=new Set(n),t=[];let s=0;for(let a=0;a<e;a++){if(!o.has(a)){s++;continue}s&&t.push({work:"k",times:s}),t.push({work:"k2tog"}),s=0}return s&&t.push({work:"k",times:s}),t},h7=(e,n)=>{const o=new Set(n),t=[];let s=0;for(let a=0;a<e;a++){if(!o.has(a)){s++;continue}s&&t.push({work:"k",times:s}),t.push({work:"m1"}),s=0}return s&&t.push({work:"k",times:s}),t};let De=class{constructor(n,o=""){c1(this,"specs",[]);c1(this,"charts",new Map);c1(this,"run",null);c1(this,"held",null);this.prefix=n,this.suffix=o}nameOf(n){return`${n} ${U0(n).name}${this.suffix}`}flush(){if(this.held){const{year:h,rows:d}=this.held,S=`${this.prefix}${String(h).slice(2)}k${d[0].length}h${Tn(d)}`;this.charts.has(S)||this.charts.set(S,{id:S,name:this.nameOf(h),rows:d}),this.specs.push({type:"chart",chart:S,rows:[1,d.length]}),this.held=null}if(!this.run)return;const{year:n,chart:o,w:t,rows:s,map:a,seam:L}=this.run;if(L!==void 0){const h=`${this.prefix}${String(n).slice(2)}${o}${s[0].row}-${s[s.length-1].row}s${t}o${L}${Y0(s)}`;this.charts.has(h)||this.charts.set(h,{id:h,name:this.nameOf(n),rows:s.map(d=>Hn(d,t,L))}),this.specs.push({type:"chart",chart:h,rows:[1,s.length],repeats:1}),this.run=null;return}const{maps:r,resized:i}=this.run,c=a?z0(a):"",l=`${this.prefix}${String(n).slice(2)}${o}${s[0].row}-${s[s.length-1].row}w${t}${c?`x${c}`:""}${i?i<0?`n${-i}`:`p${i}`:""}${Y0(s)}`;if(!this.charts.has(l)){const h=(d,S)=>r?r[S].map(u=>({slot:Z1(d)[u]})):a?a.map((u,A)=>W2(Z1(d)[u],a,A)):Z1(d).map(u=>({slot:u}));this.charts.set(l,{id:l,name:this.nameOf(n),rows:s.map(h)})}this.specs.push({type:"chart",chart:l,rows:[1,s.length]}),this.run=null}chart(n,o,t){var r,i;const s=o&&(o.length!==n.w||o.some((c,l)=>c!==l))?o:void 0,a=`${n.year}${n.chart}${s?s.length:n.w}${t?`r${t}`:s?z0(s):""}`,L=(r=this.run)==null?void 0:r.rows[this.run.rows.length-1];(this.held||this.run&&(this.run.key!==a||L.row!==n.row+1))&&this.flush(),this.run||(this.run={key:a,year:n.year,chart:n.chart,w:s?s.length:n.w,rows:[],map:t?void 0:s,maps:t?[]:void 0,resized:t}),this.run.rows.push(n),(i=this.run.maps)==null||i.push(o)}double(n,o,t,s){this.flush();const a=Z1(n),L=In(o,t,s),r=t.map((c,l)=>L.has(l)?{slot:a[c],spacer:!0,symbol:"m1"}:L.has(l-1)&&t[l-1]===c?{slot:a[c]}:W2(a[c],t,l)),i=`${this.prefix}${String(n.year).slice(2)}${n.chart}${n.row}w${o.length}d${z0(o)||"0"}-${z0(t)}${Y0([n])}`;this.charts.set(i,{id:i,name:this.nameOf(n.year),rows:[r]}),this.specs.push({type:"chart",chart:i,rows:[1,1]})}merge(n,o,t,s){this.flush();const a=Z1(n),L=new Map;for(const l of o)L.set(l,(L.get(l)??0)+1);const r=new Map;for(const l of t)r.set(l,(r.get(l)??0)+1);const i=t.map((l,h)=>r.get(l)<L.get(l)&&t[h+1]!==l?{...W2(a[l],t,h),symbol:"k2tog"}:W2(a[l],t,h)),c=s===void 0?`${this.prefix}${String(n.year).slice(2)}${n.chart}${n.row}w${o.length}m${z0(o)}-${z0(t)||"0"}${Y0([n])}`:`${this.prefix}${String(n.year).slice(2)}${n.chart}${n.row}w${o.length}-${t.length}${s<0?`n${-s}`:`p${s}`}${Y0([n])}`;this.charts.set(c,{id:c,name:this.nameOf(n.year),rows:[i]}),this.specs.push({type:"chart",chart:c,rows:[1,1]})}seamed(n,o,t,s){var c;const a=t===o-2||t===o?o:t,L=Hn(n,a,s);if(t===o){const l=`${n.year}${n.chart}s${t}o${s}`,h=(c=this.run)==null?void 0:c.rows[this.run.rows.length-1];(this.held||this.run&&(this.run.key!==l||h.row!==n.row+1))&&this.flush(),this.run||(this.run={key:l,year:n.year,chart:n.chart,w:t,rows:[],seam:s}),this.run.rows.push(n);return}this.flush();let r;if(t===o-2)r=[{...L[1],symbol:"ssk"},...L.slice(2,a-3),{...L[a-2],symbol:"k2tog"},L[a-1]];else{const l=o-t,h=new Set(Array.from({length:l},(d,S)=>Math.floor((S+.5)*(t-1)/l)));r=L.map((d,S)=>h.has(S)?{...d,symbol:"k2tog"}:d)}const i=`${this.prefix}${String(n.year).slice(2)}${n.chart}${n.row}s${o}-${t}o${s}${Y0([n])}`;this.charts.set(i,{id:i,name:this.nameOf(n.year),rows:[r]}),this.specs.push({type:"chart",chart:i,rows:[1,1],repeats:1})}keep(n){const{cells:o,run:t}=n.kept,s=`${n.year}k${t}w${o.length}`,a=o.some(L=>L.symbol);(this.run||a||this.held&&this.held.key!==s)&&this.flush(),this.held||(this.held={key:s,year:n.year,rows:[]}),this.held.rows.push(o),a&&this.flush()}keepChanging(n,o,t,s){this.flush();const{cells:a}=n.kept,L=t-o,r=new Set(s??Array.from({length:L},(l,h)=>Math.floor((h+.5)*t/L))),i=Array.from({length:t},(l,h)=>r.has(h)?{...a[h%a.length],symbol:"m1"}:a[h%a.length]),c=`${this.prefix}${String(n.year).slice(2)}k${a.length}t${o}-${t}h${Tn([i])}`;this.charts.set(c,{id:c,name:this.nameOf(n.year),rows:[i]}),this.specs.push({type:"chart",chart:c,rows:[1,1],repeats:1})}plain(n){this.flush();const o=this.specs[this.specs.length-1];(o==null?void 0:o.type)==="rounds"&&o.slot===n&&!o.sequence?this.specs[this.specs.length-1]={...o,count:o.count+1}:this.specs.push({type:"rounds",count:1,slot:n})}shape(n,o,t,s){this.flush(),this.specs.push({type:"shaping",slot:n,ops:s?t>o?h7(t,s):l7(t,s):t>o?Xe(o,t):C3(o,t),to:t})}transition(n,o,t,s,a){this.flush();const L=s?s.map(u=>Z1(n)[u]):Z1(n),r=u=>s?W2(L[u%L.length],s,u%L.length):{slot:L[u%L.length]},i=Math.abs(t-o),c=new Set(a??Array.from({length:i},(u,A)=>Math.floor((A+.5)*t/i))),l=t>o?"m1":"k2tog",h=Array.from({length:t},(u,A)=>c.has(A)?{...r(A),symbol:l}:r(A)),d=s?z0(s):"",S=`${this.prefix}${String(n.year).slice(2)}${n.chart}${n.row}t${o}-${t}${s?`w${s.length}${d?`x${d}`:""}`:""}${Y0([n])}`;this.charts.set(S,{id:S,name:this.nameOf(n.year),rows:[h]}),this.specs.push({type:"chart",chart:S,rows:[1,1],repeats:1})}done(){return this.flush(),this.specs}};const Wn=(e,n,o,t)=>{let s=_1(n,e);{for(;s>2*o;)s-=e;for(;2*(o-s)>o;)s+=e}return s},S7=(e,n,o,t,s,a)=>{let L=o;return n.forEach((r,i)=>{var d;const c=B0(r)?((d=n.slice(i).find(S=>!B0(S)))==null?void 0:d.w)??1:r.w,l=B0(r)||Pn(r);let h=L;i===n.length-1?h=a(L):l?h=Wn(c,t(i),L):L%c!==0&&(h=Wn(c,L,L)),h!==L&&l?e.shape(w0(r),L,h):h!==L?e.transition(r,L,h):B0(r)?e.plain(rn(r.year,r.plain)):e.chart(r),L=h}),L},k5=(e,n,o,t,s,a)=>{const L=t7(n,{from:o,to:t,want:s}),r=h=>{const[d,S]=[n[h],L[h]];if(!S.map)return Array(S.count).fill(w0(d));const u=H2(d)?d.kept.cells.map(A=>A.slot):S.map.map(A=>Z1(d)[A]);return Array.from({length:S.count},(A,f)=>u[f%u.length])},i=o7(L,o,h=>h>0?r(h-1):void 0,a);let c=o,l;return L.forEach((h,d)=>{const S=n[d];H2(S)&&h.map?h.kind==="change"?e.keepChanging(S,c,h.count,i[d]):e.keep(S):h.map?h.kind==="double"?e.double(S,l,h.map,d>0?r(d-1).slice(0,l.length):void 0):h.count!==c?e.transition(S,c,h.count,h.map,i[d]):e.chart(S,h.map):h.count!==c?e.shape(w0(S),c,h.count,i[d]):e.plain(w0(S)),c=h.count,l=h.map}),c},A7=.1,d7=(e,n,o)=>{const t=new Map;for(const s of g5(e)){if(s.solid||!n[s.rows[0]].seam)continue;const a=e[s.rows[0]].w,L=Math.floor(a/2),r=c=>s.rows.reduce((l,h)=>{const d=e[h],S=h?n[h-1].count:o,u=n[h].count,A=u===S||u===S-2?S:u,f=Z1(d),O=B=>f[((B-Math.floor(A/2)+c)%a+a)%a];let p=0;for(let B=1;B<=Math.min(a,Math.floor((A-1)/2));B++)O(A-1-B)!==O(B-1)&&p++;return l+p},0);let i=L;for(const c of[L-1,L+1])r((c+a)%a)<r(i)&&(i=(c+a)%a);for(const c of s.rows)t.set(c,i)}return t},Nn=(e,{body:n,underarm:o,held:t,cuff:s},a,L,r)=>{const i=M=>M.slice(1),c=t+o,l=(n-2*o)/2,h=new De(L),d=_1(n,4);S7(h,i(e.body),n,()=>n,!1,()=>d);const S=[{type:"divide",slot:w0(e.body[0]),segments:[{work:l/2},{hold:"sleeve-right",count:t,castOn:o},{work:l},{hold:"sleeve-left",count:t,castOn:o},{work:l/2}],check:"body"},...h.done(),{type:"needles",to:"rib"},{type:"rounds",count:r.hem,slot:a,sequence:["k","k","p","p"],fabric:"rib",check:"hem"},{type:"bindOff",slot:a,fabric:"rib",sequence:["k","k","p","p"]}],u=i(e.sleeve),A=u.length,f=Math.min(6,Math.floor(A/6));let O=A-1;for(;O>0&&u[O-1].year===u[A-1].year;)O--;const p=M=>{const T=Math.max(1,M-f);return s7(u,{from:c,to:s,want:F=>c-(c-s)*Math.min(1,Math.max(0,(F-f+.5)/T)),tolerance:A7})},B=[A,Math.round((O+A)/2),O];let b=p(B[0]);for(const M of B.slice(1))b.some(T=>T.seam)&&(b=p(M));const E=d7(u,b,c),w=new De(`${L}s-`,", sleeve");let g=c,D;b.forEach((M,T)=>{const v=u[T];if(M.count>g)throw new Error(`a sleeve widens at its round ${T+1}`);const F=(N,J)=>[...new Set(Array.from({length:J},($,R)=>Math.floor((R+.5)*N/J)))];M.seam?w.seamed(v,g,M.count,E.get(T)):M.map?M.kind==="double"&&D&&M.count!==g?w.merge(v,M.before??D,M.map,M.before?M.resized??0:void 0):M.count!==g?w.transition(v,g,M.count,M.map,F(M.count,g-M.count)):w.chart(v,M.map,M.resized):M.count!==g?w.shape(w0(v),g,M.count,F(M.count,g-M.count)):w.plain(w0(v)),g=M.count,D=M.map}),g!==s&&w.shape(a,g,s);const k=w.done(),m=M=>{const[T,...v]=k;if(T.type!=="rounds"&&T.type!=="shaping"&&T.type!=="chart")throw new Error("a sleeve's second round is a round of stitches");return[{...T,markers:[{after:0,place:i7(M)}]},...v]},y=(M,T)=>({label:T,piece:M,rounds:[{type:"piece",held:M,before:o/2,after:o/2,slot:w0(e.sleeve[0]),check:`${M}:top`},...m(M),{type:"needles",to:"rib"},{type:"rounds",count:r.cuff,slot:a,sequence:["k","k","p","p"],fabric:"rib",check:`${M}:cuff`},{type:"bindOff",slot:a,fabric:"rib",sequence:["k","k","p","p"]}]});return{body:S,sleeves:[y("sleeve-left","Left sleeve"),y("sleeve-right","Right sleeve")],charts:[...h.charts.values(),...w.charts.values()],checks:{body:n,hem:d,"sleeve-left:top":c,"sleeve-left:cuff":s,"sleeve-right:top":c,"sleeve-right:cuff":s}}},Un=e=>({first:Math.round(e*.16),extend:Math.round(e*.05),pairs:3}),f7=(e,n,o,t,s,a)=>{const L=new De(t),r=Math.round(n*1.25),i=e.length,c=S=>r+(o-r)*Math.min(1,(S+4)/i),l=Un(n),h=a&&new L5({body:a,neck:n,roundsPerCm:s.rounds,shortRows:l});if(h)for(let S=0;S<=T2(s).neck;S++)h.knitAt(n,[]);const d=k5(L,e,n,_1(o,4),c,h);return{yoke:L,yokeEnd:d,shortRows:l,shaper:h}},u7=(e,n)=>{const o=_1(e.neckCm*n.stitches,4),t=_1(e.chestCm*n.stitches,4),s=Math.min(24,Math.max(8,_1(t*.04,2))),a=_1(e.upperArmCm*n.stitches,2);return{neck:o,body:t,underarm:s,upperArm:a,yokeTotal:t-2*s+2*(a-s)}},_n=(e,n,o,t=I0,s,a)=>{const L={...n,rows:{yoke:q0(n.rows.yoke),body:q0(n.rows.body),sleeve:q0(n.rows.sleeve)}},r=T2(t),{neck:i,body:c,underarm:l,yokeTotal:h}=u7(e,t),d=_1(e.cuffCm*t.stitches,4),{neck:S,low:u}={...E5(L.rows),...s?{low:s}:{}},A=c7(L.rows.yoke),{yoke:f,yokeEnd:O,shortRows:p}=f7(L.rows.yoke,i,h,o,t,a),B=[{type:"castOn",count:i,slot:S,fabric:"rib",check:"neck"},{type:"join"},{type:"rounds",count:r.neck,slot:S,sequence:["k","p"],fabric:"rib",markers:[{after:0,place:L7}]},{type:"needles",to:"main"},{type:"shortRows",...p,slot:A},...f.done()];B[B.length-1]={...B[B.length-1],check:"yoke"};const b=Nn(L.rows,{body:c,underarm:l,held:(O-(c-2*l))/2,cuff:d},u,o,r);return{sections:[{label:"Yoke",piece:"yoke",rounds:B},{label:"Body",piece:"body",rounds:b.body},...b.sleeves],charts:[...f.charts.values(),...b.charts],checks:{neck:i,yoke:O,...b.checks}}},m7=Array.from({length:13},(e,n)=>2014+n),Jn=new Map,O7=(e,n)=>{const o=`${n.kind} ${JSON.stringify(e)}`;let t=Jn.get(o);if(t===void 0){const{rows:s}=C5(e,n);t=s.yoke.length/(s.yoke.length+s.body.length),Jn.set(o,t)}return t},d2=(e,n)=>{const o=e.rounds[n-1],t=A5(e.stitches[o[o.length-1]].slot);return t.startsWith(l2)?void 0:j0(t)},x5=(e,n)=>{for(let o=Math.max(1,n);o<=e.rounds.length;o++){if(e.roundPieces[o-1]!=="yoke")return;if(e.roundKinds[o-1]!=="round")continue;const t=d2(e,o);if(t!==void 0&&(e.roundPieces[o]!=="yoke"||d2(e,o+1)!==t))return o}},Kn=(e,n)=>{for(let o=Math.max(1,n);o<=e.rounds.length;o++){if(e.roundPieces[o-1]!=="yoke")return;if(e.roundKinds[o-1]!=="round"||d2(e,o)===void 0)continue;const t=x5(e,o);if(t===void 0)return;if(t===o||mn(e,o,t))return o}},l0=e=>e.length===0?"no years":e.length===1?`${e[0]} ${U0(e[0]).name}`:`${e[0]} to ${e[e.length-1]}`,X0=e=>Math.round(e*2)/2,N1=e=>`${e} round${e===1?"":"s"}`,Be=e=>!!e&&!w5(e),qn=e=>Array.from({length:e.length+1},(n,o)=>o).filter(n=>n===e.length||!Be(e[n])||(n===0?!e[0].kept.carried:!Be(e[n-1])||e[n-1].kept.run!==e[n].kept.run)),p7=(e,n,o)=>{if(e.length-n<=o)return e;const t=s=>Math.abs(s-n);return e.slice(0,qn(e).reduce((s,a)=>t(a)<=t(s)?a:s))},b7=1/3,we=e=>e+e%2,Yn=(e,n)=>{const o=_1(e.chestCm*n.stitches,4),t=Math.min(24,Math.max(8,_1(o*.04,2))),s=_1(e.upperArmCm*n.stitches,2),a=_1(e.cuffCm*n.stitches,4);return{chest:o,underarm:t,upperArm:s,cuff:a,yokeTotal:o-2*t+2*(s-t)}},D7=e=>[{id:"every",label:"Every year still to come",detail:e.kind==="lined"?"Each hat not yet knitted, in strips of about the same height.":"Each hat not yet knitted, cut as its piece has room for."},{id:"fewer",label:"Fewer years, fuller",detail:"As many of the next hats as fit at about the height the pattern gives them. The last years are left out."}],B7=(e,n,o,t=!1)=>{const s=n.kind==="lined",a=s?1:2,L=s?kn:yn,r=h=>t?r5(h.chestCm):void 0,i=(h,d,S)=>{if(h.yoke.length===0)throw new Error("the yoke has no room for a year at this tension");const u=_n(d,{rows:h},e,S,o(),r(d));return{...u,neck:u.checks.neck,count:u.checks.neck,yokeEnd:u.checks.yoke}},c=({knitted:h,round:d},S,u,A,f)=>{const O=h.rounds[d-1].length,{chest:p,underarm:B,cuff:b,yokeTotal:E}=Yn(A,f),w=[],g=new De(e),{to:D}=S,k=q0(u.yoke),m=S.extra?[q0(u.body)[0]]:[],y=r(A),M=h.rounds[0].length,T=y&&Zt(h,d,{body:y,neck:M,roundsPerCm:f.rounds,shortRows:Un(M)});let v=O;if(S.asCharted){for(const Q of S.kept){const{cells:X,reps:j,places:G}=Q.kept;if(w5(Q)){const P=v+((G==null?void 0:G.length)??0);G?g.shape(X[0].slot,v,P,G):g.plain(X[0].slot),T==null||T.knitAt(P,G??[]),v=P}else if(G)g.keepChanging(Q,v,v+G.length,G),T==null||T.knitAt(v+G.length,G),v+=G.length;else{g.keep(Q);const P=X.flatMap((H,I)=>H.symbol==="m1"?[I]:[]);v=j*X.length,T==null||T.knitAt(v,Array.from({length:j},(H,I)=>P.map(n1=>I*X.length+n1)).flat())}}const i1=[...k,...m];if(i1.length>0){const[Q,X]=[v,i1.length],j=Math.max(we(Q),D);v=k5(g,i1,Q,j,G=>Q+(j-Q)*Math.min(1,(G+4)/X),T)}}else{const i1=[...S.kept,...k,...m],Q=i1.length;Q>0&&(v=k5(g,i1,O,D,X=>O+(D-O)*Math.min(1,(X+4)/Q),T))}const F=g.done();if(F.length>0&&(F[F.length-1]={...F[F.length-1],check:"yoke"},w.push({label:"Yoke",piece:"yoke",rounds:F})),v%2!==0)throw new Error(`${v} stitches can't be divided evenly for the body and sleeves`);const N=v-E,J=Math.abs(N)>.02*E,$=J?_1(p*v/E,4):p,R=(v-($-2*B))/2;if(R<2)throw new Error("the yoke has too few stitches for sleeves");const V=Nn({body:q0(u.body),sleeve:q0(u.sleeve)},{body:$,underarm:B,held:R,cuff:b},o(),e,T2(f));return w.push({label:"Body",piece:"body",rounds:V.body},...V.sleeves),{sections:w,charts:[...g.charts.values(),...V.charts],checks:{...F.length>0?{yoke:v}:{},...V.checks},neck:M,count:O,yokeEnd:v,...J?{over:N}:{}}},l=({finished:h,tension:d,from:S,option:u="every"})=>{if(S&&Kn(S.knitted,S.round)!==S.round)throw new Error(`the rest can't be planned from round ${S.round}: it is not a round of a year on the yoke that can be carried on from`);const A={stitches:d.stitchesPer10cm/10,rounds:d.roundsPer10cm/10},f=T2(A),O=S?S.knitted.roundKinds.slice(0,S.round):[],p=S?O.filter(_=>_==="round").length:f.neck,B=S?Math.max(...O.map((_,o1)=>d2(S.knitted,o1+1)??0)):0,b=be(h,A),E=b5(A),w=Math.round(h.yokeDepthCm*A.rounds)-1-p,g=S&&x5(S.knitted,S.round),D=S&&g&&g>S.round&&mn(S.knitted,S.round,g)||[],k=p7(D,w,E),m=D.slice(0,qn(D)[0]),y=S?O.filter((_,o1)=>_==="round"&&d2(S.knitted,o1+1)===B&&!w6(S.knitted,o1+1)).length:0,M=_=>D.length>0&&y+_.filter(Be).length<b7*(y+D.filter(Be).length),T=_=>{const o1=_?m:k,A1=m7.filter(D1=>_?D1>=B:D1>B);if(A1.length<a)throw new Error("there are too few years left to plan a body and sleeves from");const O1=D1=>{const q1={yoke:w-D1.kept.length-(D1.extra?1:0),body:b.body,sleeve:b.sleeve},o0=Math.max(0,q1.yoke)+q1.body+(s?0:q1.sleeve),O0=be(h,I0),V2=Math.min(A1.length,Math.max(a,Math.round(o0*13/(O0.yoke+O0.body+(s?0:O0.sleeve))))),T0=u==="fewer"?A1.slice(0,V2):A1,p0=L(T0,q1,E);if(!p0)throw new Error(`${l0(T0)} will not go in the ${N1(o0)} ${S?"left":"there are"}`);const Te={yoke:p0.yoke.rows,body:p0.body.rows,sleeve:p0.sleeve.rows,years:{yoke:p0.yoke.years,body:p0.body.years,sleeve:p0.sleeve.years}};return{way:D1,left:q1,years:T0,pieces:Te,coming:A1,again:_}};if(!S){const D1=O1({kept:[],to:0});return{...D1,made:i(D1.pieces,h,A)}}const{yokeTotal:C1}=Yn(h,A),t2=S.knitted.rounds[S.round-1].length,u0=_1(C1,4);let P0=t2;for(const D1 of o1){if(!D1.kept.carried)break;P0=D1.kept.reps*D1.kept.cells.length}const x0=[...new Set([Math.max(we(t2),u0),we(Math.max(P0,u0)),we(P0)])],m0=[...x0.map(D1=>({kept:o1,to:D1})),...x0.map(D1=>({kept:o1,to:D1,extra:!0})),{kept:o1,to:u0,asCharted:!0},{kept:o1,to:u0,asCharted:!0,extra:!0}];let C2;for(const D1 of m0)try{const q1=O1(D1),o0=c(S,D1,q1.pieces,h,A);if(!D1.asCharted&&o0.yokeEnd<u0-.02*C1)continue;return{...q1,made:o0}}catch(q1){C2??(C2=q1)}throw C2??new Error("the rest of the yoke can't be planned from here")},v=_=>Math.abs(_.left.yoke-_.pieces.yoke.length);let F=T(k.length<D.length&&M(k));if(!F.again&&M(m)&&F.pieces.yoke.length===0&&F.left.yoke>E)try{const _=T(!0);v(_)<v(F)&&(F=_)}catch{}const{way:N,left:J,years:$,pieces:R,made:V,coming:i1,again:Q}=F,{sections:X,charts:j,checks:G,count:P,yokeEnd:H}=V,I=N.kept.length,n1=I+R.yoke.length+(N.extra?1:0),q=p+n1+1,s1={chestCm:X0(G.body/A.stitches),neckCm:X0(V.neck/A.stitches),yokeDepthCm:X0(q/A.rounds),bodyLengthCm:X0((R.body.length+f.hem+1)/A.rounds),upperArmCm:X0(G["sleeve-left:top"]/A.stitches),sleeveLengthCm:X0((R.sleeve.length+f.cuff+1)/A.rounds),cuffCm:X0(G["sleeve-left:cuff"]/A.stitches)},l1=[];if(Q){const _=k.length<D.length?"The yoke has no room for the rest of":"The yoke would be too shallow at the end of";l1.push(`${_} ${l0([B])} as it was planned, and little of it is knitted: it stops ${I>0?"at the end of the part of its pattern in hand":"here"}, and is laid out afresh with the years to come, so nothing of it is lost.`)}if(n1>0){const _=D.length-I,o1=[...I>0?[Q?`the part of ${l0([B])} in hand`:`the rest of ${l0([B])}${_>0?`, which stops ${N1(_)} short of where it was planned to`:""}`]:[],...R.yoke.length>0?[l0(R.years.yoke)]:[],...N.extra?["a round before the dividing round to make stitches in"]:[]],A1=H>P?`grows from ${P} stitches to ${H}`:`stays at ${P} stitches`,O1=R.yoke.length>0?"":J.yoke>0?` It is then within ${N1(J.yoke)} of its depth at this tension, too few for another year, and the body is as much longer.`:J.yoke<0?` It is then ${N1(-J.yoke)} deeper than it is to be at this tension, which the body is shorter by.`:"";l1.push(`The yoke has ${N1(n1)}${S?" more":""}, ${o1.join(", then ")}, and ${A1}.${O1}`)}else D.length>0&&!Q?l1.push(`${l0([B])} stops here, ${N1(D.length)} short of where it was planned to: the yoke is as deep as it is to be at this tension${J.yoke<0?`, and ${N1(-J.yoke)} over, which the body is shorter by`:""}. It divides for the body and sleeves on the next round.`):l1.push(J.yoke>0?`The yoke is within ${N1(J.yoke)} of its depth at this tension, too few for another year: it divides for the body and sleeves on the next round, and the body is as much longer.`:`The yoke is as deep as it is to be at this tension${J.yoke<0?`, and ${N1(-J.yoke)} over, which the body is shorter by`:""}: it divides for the body and sleeves on the next round.`);if(V.over){const _=V.over;l1.push(`There are ${H} stitches round the yoke, ${Math.abs(_)} ${_>0?"more":"fewer"} than this tension wants for the size. They are shared between the body and the sleeves, not ${_>0?"decreased away":"made up"}: the chest comes to ${s1.chestCm}cm for ${h.chestCm}cm, the upper arm to ${s1.upperArmCm}cm for ${h.upperArmCm}cm.`)}if(s){const _=[...new Set([...R.yoke,...R.body].map(C1=>C1.year))].map(C1=>[...R.yoke,...R.body].filter(t2=>t2.year===C1).length),[o1,A1]=[Math.min(..._),Math.max(..._)],O1=R.years.sleeve[R.years.sleeve.length-1];l1.push(`${_.length===1?"The year":"Every year"} ${S?"still to come ":""}is a strip of ${o1===A1?N1(o1):`${o1} to ${N1(A1)}`} at this tension. The body has ${l0(R.years.body)} in ${N1(R.body.length)}, and each sleeve the same strips round for round, with ${O1} ${U0(O1).name} cut fuller to reach the cuff, in ${N1(R.sleeve.length)}.`)}else l1.push(`The body has ${l0(R.years.body)} in ${N1(R.body.length)}, each sleeve ${l0(R.years.sleeve)} in ${N1(R.sleeve.length)}.`);const d1=i1.filter(_=>!$.includes(_));d1.length>0&&l1.push(`Left out: ${l0(d1)}.`);const L1=O.findIndex((_,o1)=>S&&d2(S.knitted,o1+1)!==void 0),L0=(L1<0?0:O.slice(L1).filter(_=>_==="round").length)+I,$1=L0+R.yoke.length+(N.extra?1:0),g1=O7(h,n),k0=_=>[...new Set(_.map(o1=>o1.year))].map(o1=>[o1,(_.findIndex(A1=>A1.year===o1)+_.map(A1=>A1.year).lastIndexOf(o1)+1)/2]),Z=Object.fromEntries([...k0(R.yoke).map(([_,o1])=>[String(_),g1*((L0+o1)/$1)]),...k0(R.body).map(([_,o1])=>[String(_),g1+(1-g1)*(o1/R.body.length)]),...k0(R.sleeve).filter(([_])=>!R.years.body.includes(_)).map(([_,o1])=>[String(_),g1+(1-g1)*(o1/R.sleeve.length)])]),r1=_=>String(_[_.length-1].year);return{sections:X,charts:j,checks:G,finished:s1,notes:l1,placement:{places:Z,trims:{...S?{}:{[E5(R).neck]:[String(R.yoke[0].year)]},[o()]:[r1(R.body),r1(R.sleeve)]}}}};return{options:D7(n),cutAfter:x5,startAfter:Kn,plan:l,...t?{consistent:!0}:{}}},w7=e=>{const n=e.split("/")[1];return n?n==="c"?", a band's centre round":`, ${{g:"ground",h:"second ground",f:"figure",m:"second figure"}[n[0]]}, shade ${Number(n.slice(1))+1} of a band`:""},zn=[{id:"xs",label:"XS",toFitChestCm:76,finished:{chestCm:86,neckCm:44,yokeDepthCm:20.5,bodyLengthCm:38.5,upperArmCm:29,sleeveLengthCm:43,cuffCm:19}},{id:"s",label:"S",toFitChestCm:86,finished:{chestCm:96,neckCm:45,yokeDepthCm:21.5,bodyLengthCm:39.5,upperArmCm:31,sleeveLengthCm:44,cuffCm:19.5}},{id:"m",label:"M",toFitChestCm:96,finished:{chestCm:106,neckCm:46,yokeDepthCm:22.5,bodyLengthCm:40.5,upperArmCm:33,sleeveLengthCm:45,cuffCm:20}},{id:"l",label:"L",toFitChestCm:106,finished:{chestCm:116,neckCm:47,yokeDepthCm:23.5,bodyLengthCm:41.5,upperArmCm:35.5,sleeveLengthCm:46,cuffCm:21}},{id:"xl",label:"XL",toFitChestCm:116,finished:{chestCm:126,neckCm:48,yokeDepthCm:24.5,bodyLengthCm:42.5,upperArmCm:38,sleeveLengthCm:47,cuffCm:22}},{id:"2xl",label:"2XL",toFitChestCm:126,finished:{chestCm:136,neckCm:49,yokeDepthCm:25.5,bodyLengthCm:43.5,upperArmCm:41,sleeveLengthCm:47,cuffCm:23}},{id:"3xl",label:"3XL",toFitChestCm:136,finished:{chestCm:146,neckCm:50,yokeDepthCm:26.5,bodyLengthCm:44.5,upperArmCm:44,sleeveLengthCm:48,cuffCm:24}},{id:"4xl",label:"4XL",toFitChestCm:146,finished:{chestCm:156,neckCm:51,yokeDepthCm:27.5,bodyLengthCm:45.5,upperArmCm:47,sleeveLengthCm:48,cuffCm:25}}],Xn=[{id:"k1",label:"Kids 1",fits:"3–4 years",toFitChestCm:56,finished:{chestCm:66,neckCm:39,yokeDepthCm:16,bodyLengthCm:25,upperArmCm:24,sleeveLengthCm:27,cuffCm:15.5}},{id:"k2",label:"Kids 2",fits:"5–6 years",toFitChestCm:61,finished:{chestCm:71,neckCm:39,yokeDepthCm:17,bodyLengthCm:28,upperArmCm:25.5,sleeveLengthCm:31,cuffCm:16}},{id:"k3",label:"Kids 3",fits:"7–8 years",toFitChestCm:66,finished:{chestCm:76,neckCm:40,yokeDepthCm:18,bodyLengthCm:31.5,upperArmCm:26.5,sleeveLengthCm:35,cuffCm:17}},{id:"k4",label:"Kids 4",fits:"9–11 years",toFitChestCm:71,finished:{chestCm:81,neckCm:42,yokeDepthCm:19,bodyLengthCm:35,upperArmCm:28,sleeveLengthCm:39,cuffCm:18}}],Vn=[...Xn,...zn],Zn=(e,n)=>{const o=sn(e).map(t=>`${t} ${U0(t).name}`);return`${n}, by default in the darkest yarn of ${o.join(" or ")}`},Ce=({id:e,name:n,story:o,layout:t,shaped:s=!1})=>{const a=new Map,L=S=>{let u=a.get(S.id);return u||a.set(S.id,u=_n(S.finished,C5(S.finished,t),`${e}-`,I0,void 0,s?r5(S.finished.chestCm):void 0)),u},r=Vn.map(S=>({...S,stitchesPer10cm:I0.stitches*10,roundsPer10cm:I0.rounds*10,needlesMm:3,ribNeedlesMm:2.5,get sections(){return L(S).sections},get checks(){return L(S).checks}})),i=[...new Set(N3.map(S=>S.designer))];let c;const l=()=>c??(c=E5(C5(zn[0].finished,t).rows));let h;const d=()=>{const{neck:S,low:u}=l();return h??(h=p6.map(A=>({...A,shades:A.shades.filter(f=>f.slot.split("/")[0]!==l2||f.slot===S||f.slot===u)})))};return{id:e,name:n,designer:"Sweat Shop, after the Shetland Wool Week hats",story:o,credit:`Charts from the Shetland Wool Week hats, 2014 to 2026, by ${i.join("; ")}`,pieces:[{id:"yoke",label:"Yoke"},{id:"body",label:"Body"},{id:"sleeve-left",label:"Left sleeve"},{id:"sleeve-right",label:"Right sleeve"}],get slots(){const{neck:S,low:u}=l();return[...h2,S,u]},get slotRoles(){const{neck:S,low:u}=l();return{...Object.fromEntries(h2.map(A=>[A,`${j0(A)} ${U0(j0(A)).name}, yarn ${fe(A)}${w7(A)}`])),[S]:Zn(S,"The neck's ribbing"),[u]:Zn(u,"The waist and wrist ribbing")}},trim:{slot:l2,label:"Trim",note:"The ribbing: the neck's in the darkest yarn of the hat beside it, the waist's and wrists' in the darkest of the hats beside them, or all in any yarn of the palette. The back neck's short rows are in the first band's background, into which they run on."},slotsVaryBySize:!0,steps:b6,fitting:B7(`${e}-`,t,()=>l().low,s),rules:{colours:2,float:1/0},tensions:{rib:{stitch:.9}},stitchNotes:{m1:{abbreviation:"M1L",lean:"left",how:"Pick up the bar between the stitches from front to back with the left needle, and knit it through the back of the loop, in the colour the chart shows."},pickUp:{how:"Insert the needle under both legs of the next stitch cast on at the underarm, wrap the yarn and draw a loop through."}},get charts(){return[...new Map([...a.values()].flatMap(S=>S.charts).map(S=>[S.id,S])).values()]},get colourways(){return d()},sizes:r}};var Qn=Ce({id:"wool-week-strips-lined-oldest",name:"Thirteen Strips, oldest at the neck",story:"Every Shetland Wool Week hat from 2014 to 2026, each in a strip of about the same height, the oldest round the neck and the newest at the hem. The sleeves carry the same strips round for round, so they line up with the body when the arms hang down, and the Birsie Beanny is cut fuller on each sleeve to reach the cuff. Each hat is cut to fit its strip, its motifs framed by rounds of its own yarn, and the sleeves taper without a seam.",layout:{kind:"lined"}}),e4=Ce({id:"wool-week-strips-lined-oldest-shaped",name:"Thirteen Strips, shaped",story:"Every Shetland Wool Week hat from 2014 to 2026, each in a strip of about the same height, the oldest round the neck and the newest at the hem, and the same strips down each sleeve, round for round, as Thirteen Strips has them. The yoke is shaped to the body: where a round yoke increases evenly all the way round, this one makes fewer new stitches down the middle of the back and more over the shoulders, where a body has the room for them, and the same on the left as on the right.",layout:{kind:"lined"},shaped:!0}),n4=Ce({id:"wool-week-strips-once-oldest",name:"Each Year Once, oldest at the neck",story:"Every Shetland Wool Week hat from 2014 to 2026, each once, in date order: the first three round the yoke, the next five down the body, the last five down both sleeves. Each hat shows as much of itself as its piece has room for - the Crofthoose Hat's three strips of houses, both of Katie's Kep's star bands, Da Crofter's Kep with its borders - and the plain rounds between them carry on the background beside them, as many above each hat as below. The sleeves taper without a seam.",layout:{kind:"refit"}}),o4=Ce({id:"wool-week-strips-once-oldest-shaped",name:"Each Year Once, shaped",story:"Every Shetland Wool Week hat from 2014 to 2026, each once, in date order: the first three round the yoke, the next five down the body, the last five down both sleeves, as Each Year Once has them. The yoke is shaped to the body: where a round yoke increases evenly all the way round, this one makes fewer new stitches down the middle of the back and more over the shoulders, where a body has the room for them, and the same on the left as on the right.",layout:{kind:"refit"},shaped:!0});const M5=[".......cGGGGGGGGGGG....c.c.c........","........GGGGGGGGGGG....G.G.G........",".......cGGGGGGGGGGG....G.G.G........","........GGGGGGGGGGG....GGGGG........",".......cGGGGGGGGGGG...GGGGGG........","................GGG..GGGGGG.........","GGGGGGGGG......GGGG..GGGGG..........",".GGGGGGGGGG..GGGGGG..GGG............","..GGGGGGGGGGGGGGGGG..GGGG...........","...GGGGcGGGGGGGGGGGGGGGGGGG.........","....GGGGGcGGGGGGGGGGGGGGGGGGGGGGGGG.","....GGGGGcGGGGGGGGGGGGGGGGGGGGGGGGGG","..GGGGGGGcGGGGGGGGGGGGGGGGGGGGGGGGGG",".GGGGGGcGGGGGGGGGGGGGGGGGGGGGGGGGGGG","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","GGGGGGGGGG..GGGGGG...GGGG.......GGG.","..............GGGG...GGG......GGG...","...............GGG...GGGG....G......",".......cGGGGGGGGGG...GGGGGG..G.GGGGG","........GGGGGGGGGG....GGGGG..G.G...G",".......cGGGGGGGGGG....G.G.G..G.GG..G","........GGGGGGGGGG....G.G.G..GG....G",".......cGGGGGGGGGG....c.c.c...GGGGG."],s0=(e,n)=>Array.from({length:n},()=>({ground:e})),t4=[...s0(".",2),...M5.map((e,n)=>({ground:".",creature:n})),...s0(".",1),...s0("G",4),...s0(".",2),...s0("G",2),...s0(".",1)],s4=2,ye=["ooooooooooooooooooooo..ooooooooooooo","oooooooooooooooooooo.c..oooooooooooo","ooooooooooooooooooo...c..ooooooooooo","ooooooooooooooooooo.c..c.ooooooooooo","ooooooooooooooooooo..c.c.ooooooooooo","oooooooooooooooooooo.c.c.ooooooooooo","oooooooooooooooooooo.c.c.ooooooooooo","oooooooooo......oooo.c.c.ooooooooooo","oooooooo.oc.....oooo.c...ooooooooooo","ooooooo..o......oo.....ooooooooooooo","oooooo.c.oc.....o.....oooooooooooooo","ooooo.c.oo......o...oooooooooooooooo","oooo...oooc.....o..ooooooooooooooooo","ooo....ooo......o.oooooooooooooooooo","oo.......oooo.....................oo","o..oooooo.ooo......................o",".c.ocoooo...........................",".c.ococco...........................","o..ooooco...........................","oo.o.occo...........................","oo.ooooco..........oooooooooooooo...","oo.ococco.........oooooooooooooooo..","o..ocoooo..oo...o.ooooooooooooooooo.",".c.oooooo.ooo...o...oooooooooooooo..",".c.......oc.....o....oooooooooooo...","o......ooo......o.....oooooooooo...o","oo.....oooc.....ooo..c..ooooooo...oo","ooo...c.oo......oooo..c..ooooo...ooo","oooo...c.oc.....oooo...c.oooo...oooo","oooooo...ooooooooooo.c.c.ooo...ooooo","ooooooo..ooooooooooo.c.c.oo...oo..oo","oooooooooooooooooooo.c.c.oo..oo...oo","oooooooooooooooooooo.c.c.oo..o..oo.o","ooooooooooooooooooo.c....oo..o..ooo.","ooooooooooooooooooo.c..oooo..o....o.","ooooooooooooooooooo...ooooo..o....o.","ooooooooooooooooooooooooooo..o....o.","ooooooooooooooooooooooooooo..o....o.","ooooooooooooooooooooooooooo..oooooo.","ooooooooooooooooooooooooooo..oooooo.","oooooooooooooooooooooooooooo...ooo..","ooooooooooooooooooooooooooooo......o","ooooooooooooooooooooooooooooooo...oo","oooooooooooooooooooooooooooooooo.ooo"],a4=e=>e.map(n=>[...n].reverse().join("")),ge=a4([...M5].reverse()),r4=[...s0(".",2),...ge.map((e,n)=>({ground:".",creature:n})),...s0(".",1),...s0("G",4),...s0(".",3),...s0("G",4)],C7=(e,n)=>{const o=Array.from({length:n},()=>Array(e).fill("."));let[t,s]=[0,e-1];o[t][s]="G";const a=[n-1,e-1,n-1];for(;a[a.length-2]-2>0;)a.push(a[a.length-2]-2);const L=[[1,0],[0,-1],[-1,0],[0,1]];return a.forEach((r,i)=>{const[c,l]=L[i%4];for(let h=0;h<r;h++)o[t+=c][s+=l]="G"}),o.map(r=>r.join(""))},y7=e=>e[0].split("").map((n,o)=>e.map(t=>t[o]).reverse().join("")),h0=(e,n)=>Array.from({length:n},()=>({ground:e})),N2=(e,n)=>Array.from({length:n},(o,t)=>({ground:".",spirals:{tier:e,row:t}})),v5=[...h0(".",3),...h0("G",4)],U2=e=>y7(C7(e,e)),L4={raglan:{spirals:[U2(11),U2(11)],gap:2,rows:[...v5,...h0(".",2),...N2(0,11),...h0(".",2),...N2(1,11),...h0(".",2)]},yoke:{spirals:[U2(9),U2(13)],gap:2,rows:[...v5,...h0(".",2),...N2(0,9),...h0(".",2),...N2(1,13),...h0(".",2)]},single:{spirals:[U2(11)],gap:2,rows:[...v5,...h0(".",2),...N2(0,11),...h0(".",2)]}};var U1={left:{box:[34,8.2,430.2,370],body:[[195.8337,33.1721],[187.0585,19.0936],[176.2185,8.1112],[160.9133,7.8098],[146.2202,18.7558],[134.3697,25.1443],[132.8098,30.0694],[134.739,31.4723],[127.1245,37.2818],[128.1924,41.7438],[137.2904,42.0203],[137.9114,45.4575],[127.349,54.0165],[130.4975,55.0827],[134.3921,55.2868],[139.5961,105.0273],[150,133],[129.4,131.3],[125.9,122.2],[107.7,120.6],[105.1,129],[97.6,130.9],[95.5,62.4],[91,56.1],[93,49.4],[88.3,44],[83.3,46.8],[79.5,43.7],[74.9,46.6],[71,43],[66.3,46.5],[63.5,43.3],[59.8,44.4],[53.1,54.5],[57.9,66.5],[63,138.6],[65.1,152.6],[129.6,151.9],[142.8,170.8],[143.8,177.2],[126.3,176],[119.8,167.5],[98,168],[92.3,177.1],[93.8,214.6],[87,214.3],[84.4,205.6],[80.3,208.9],[76.8,206.7],[73.1,208.9],[69.6,207.2],[66.4,208.9],[62,207.4],[57.1,211.4],[50.5,209.7],[45.4,219.2],[65.6,249.1],[123.5,250.6],[138,229.4],[138.6,219.7],[131.3,213.9],[130.6,196],[144.7,197.8],[156.8,233.4],[191,284.2],[217.3,314.7],[237.3,328.5],[250.5,341.7],[244.5,347.9],[192,345],[174,317.5],[157.8,283.8],[137.4,256.6],[114.5,257.7],[61.4,255.7],[43.4,283.5],[35.1,314.1],[51.5,354.5],[111.2,359.5],[135.4,321.3],[128.8,313.4],[121,292.5],[112.6,280.7],[70.5,279],[64.8,289.6],[55,318.8],[60.9,329.5],[100.4,331.4],[107.4,324.6],[94.6,302.8],[83.9,304.6],[88.3,317],[69.2,316.4],[79.2,293.1],[100.7,294],[104.5,305.2],[115.5,324.2],[103.5,338.5],[58.4,336.7],[46.7,319.6],[55.2,291.1],[65.8,270.7],[124.9,274],[136.5,291],[148,316.3],[163.6,337.3],[170.5,354.2],[178.9,364.5],[242,368.4],[275.8,366.4],[280.6,360.3],[288,345.1],[315.1,306.3],[312,249.6],[322.8,233.1],[332.9,200.5],[332.8,195.5],[337.7,191.8],[347,192],[347.3,210.4],[341.3,214.4],[340.8,226.7],[358.5,244.1],[406.6,243.1],[411.1,246.6],[426.3,225.4],[428.3,210.7],[421.7,200.9],[415.3,202.5],[411.3,199.6],[401,199],[397.2,200.7],[394,199.1],[390.1,200.7],[385.5,198.3],[383.6,206.5],[377.9,206.3],[376.8,171],[371.1,159.9],[349.2,161.6],[344.7,170],[329.7,171.9],[329.9,165.5],[342.5,145.7],[403.5,142],[402.1,58.3],[407.6,41.4],[406.6,37.9],[398,31.3],[392.9,34.3],[387.6,32],[383.9,34.9],[378.7,32.2],[375.3,35.4],[370.2,32.2],[364.9,37.2],[368.5,43.5],[362.4,52.2],[363.9,55.9],[366.9,121],[358.7,120.9],[352.9,111.3],[336.1,116.1],[331.1,126.1],[309.7,127.5],[315.5411,101.1303],[318.9646,62.5566],[322.8109,57.9515],[325.0127,56.0642],[319.1505,47.5457],[320.6738,43.3196],[325.9665,43.597],[325.1349,38.4464],[322.6431,36.3131],[322.0588,32.1769],[329.2755,33.957],[326.3307,27.0935],[320.291,23.873],[310.4343,15.1451],[303.5324,11.1785],[291.9221,11.0707],[281.5485,17.9372],[266.9144,33.4926]],face:[[168.3844,42.9489],[165.0789,44.8786],[164.7335,51.4695],[175.1461,78.2512],[181.1183,84.6725],[186.9076,96.4917],[266.2503,95.8433],[286.2104,64.6452],[289.2383,43.1742]],ears:[[[150.8322,30.1127],[173.9899,31.5266],[165.5771,16.2654],[160.4632,16.398]],[[297.831,16.7878],[288.2323,33.7086],[313.1396,32.3103],[304.2283,20.8281]]],eyes:[{ring:[[191.3333,50.26],[187.2668,57.1566],[190.6424,63.4419],[199.2306,63.892],[203.6072,56.8113],[199.454,51.9874]],width:3.9},{ring:[[251.9758,51.0348],[248.5495,53.3587],[247.6258,59.5188],[250.7277,63.3865],[259.81,63.9626],[263.8556,57.4654],[259.8702,51.3484]],width:4.9}],mouth:[[203.2552,80.7257],[200.1223,79.3599],[199.1398,80.9106],[205.2018,89.4395],[249.9871,88.9828],[253.2595,80.0418]],nose:[[216.9872,49.9021],[220.805,59.2147],[215.7713,65.4598],[232.5953,65.4403],[229.903,59.4912],[232.4868,50.3139]],teeth:{line:[[206.5092,83.5999],[210.2464,84.8973],[214.0988,83.9977],[219.2341,85.3683],[224.3847,84.5368],[229.0206,85.8812],[232.2738,84.9502],[236.3106,86.2633],[240.4626,85.3794],[244.799,86.7081],[247.8524,85.7666]],yarn:"ground"},whiskers:[[[136.5248,26.0584],[118.3837,35.9225],[108.5626,45.6218]],[[128.8488,38.7741],[126.2423,40.7404],[112.5282,57.8461]],[[132.0369,52.4597],[127.8487,55.9453],[116.473,70.4698]],[[316.0021,23.5481],[326.8095,29.4217],[348.1474,48.3644]],[[318.7694,35.7096],[329.4408,44.1797],[343.2466,61.6261]],[[315.7709,47.0682],[337.3206,73.4321]]],hands:[[[[62.8,46.9],[57.8,54.8],[65.1,64.9]],[[72.1,46.7],[67.3,53.6],[74.1,63.4]],[[80.1,47.1],[75.7,53.7],[83,64]],[[88.2,47.9],[84.2,54],[90.9,64]]],[[[369.4,36.4],[374.8,42.2],[367.5,53.9]],[[378.1,35.7],[382.1,42.1],[375.5,54.5]],[[387,36.1],[391.9,41.4],[385.1,53.7]],[[396.8,35.4],[402.1,41.6],[395.7,52.7]]]],feet:[[[[53.9,213],[49.6,218.2],[69.6,244.9],[109,245.1]],[[63.4,209.3],[57.8,218],[73.7,239.4],[110.6,239.6]],[[69.9,210],[65.7,218.3],[76.9,233.8],[110.9,233.7]],[[77.5,210.2],[72.1,218.6],[80.1,227.8],[109.2,228.2]],[[83.5,210.4],[78.6,220.8],[78.6,220.8],[109.5,221.4]]],[[[419.7,203.7],[423.8,211.6],[407.1,238.5],[371.5,239.7]],[[409.7,201.2],[416,211.3],[400.5,233.2],[370.1,232.9]],[[400.3,202],[407.7,209.5],[396.4,226.6],[369.1,227.9]],[[393.7,201.8],[400.2,210.2],[393.4,220.8],[369.7,221.6]],[[387.1,202.8],[393,212.8],[393,212.8],[371.6,214.4]]]]},right:{box:[455,8.2,851.2,370],body:[[620.4,41.8],[611.2,24],[608.8,9.5],[600.4,9.5],[596.5,14.2],[594,21.8],[578.6,49],[583.8,51.9],[585.8,65.9],[587.3,78.1],[589.5,79.2],[582.6,95.6],[594.1,137.3],[578.8,135.7],[569.4,121.6],[540.1,117.5],[534.2,131.7],[517.9,131.7],[514.4,85.2],[511.3,60.8],[518,47.5],[516.2,42.3],[509.6,33.2],[503.5,41.8],[497.4,33.2],[490.4,41.8],[484.8,32.4],[478.7,41.2],[472.2,31.7],[467.5,40.2],[470.4,44.3],[468.6,54.8],[472.7,63],[479.2,122],[485.5,155.3],[551.5,157.9],[554.3,165],[560.5,188],[545.3,186.9],[537.9,177.3],[512.7,177.3],[507.6,186],[511.9,229.4],[495.4,229],[493.9,218.6],[488.1,220.2],[484.5,214.8],[480.9,216.9],[477.8,212.7],[473.1,216],[469.7,213.8],[463.8,219.2],[461.3,216.6],[456.6,226.7],[473.3,256.1],[474.2,263.5],[505.3,265.4],[550.4,266.4],[563.3,248.3],[563.3,239.5],[559.4,229.3],[558.7,211.7],[572.5,212.4],[582.1,232.8],[601.4,265.8],[645.3,309.4],[659.2,339],[622.2,340.6],[610,310.6],[587.4,275.6],[526.1,274.3],[493.4,271.5],[486.7,286.7],[480.1,314.3],[489.4,358.7],[508.5,363.3],[544.9,364.4],[551.8,342.9],[567,321.5],[556.5,300.3],[505.9,298.7],[498.2,318.2],[504,334.3],[523.5,335.6],[533,320.3],[521.6,320.1],[518.6,324.9],[512.7,324.3],[511.1,318.4],[514,314.6],[538.7,313.8],[541.1,321.8],[528.9,341.8],[499.1,340.9],[490.6,317.1],[502.5,291.7],[568.1,294.7],[574.5,302.9],[595.2,340.1],[598.2,361.8],[688.1,358.6],[695.6,335.9],[705.5,317.6],[706.4,270.8],[725.9,230.5],[732.4,213.8],[747,214.4],[747.2,235.3],[743.3,245.5],[758.2,267],[829.2,266.8],[850,229.4],[844.1,220.3],[840.3,220.3],[839.3,224.6],[832.1,217.8],[828.6,222],[822.7,216.3],[820.2,221.7],[814.4,218.5],[812.7,225.3],[809.5,222],[805.3,222.6],[806.9,232],[795.5,232],[798.3,194.6],[790.2,181.1],[765.6,181.2],[758.4,191],[744.5,192.3],[747.9,171],[752,160.8],[820.9,158.3],[818.7,71.9],[826.1,49.8],[817.4,37.6],[811.7,45.2],[806.2,38],[800.7,45.1],[794.5,37.8],[789.6,45.2],[783.6,37.2],[777,44.9],[779.8,51.4],[774.8,58.8],[779.7,63.9],[781.1,136.8],[767.4,136.1],[758.7,123.4],[730.9,123.8],[721.7,138.4],[708,138.4],[712.6,98.1],[703.3,79.4],[705.2,78.9],[705,67.4],[713.5,71.3],[706.5,54.5],[713.8,53.4],[697.8,25.1],[694.2,13.5],[690.8,9.2],[684.3,9.2],[677.6,29.5],[670.6,41.1]],face:[[594.5,52.9],[611,104.6],[684.3,104.4],[696.3,53.4]],ears:[[[590,41.1],[613.8,41.4],[603.4,22.7],[599.4,23]],[[677.4,41.8],[700.3,41.8],[690.7,23.5],[686.4,24.2]]],eyes:[{ring:[[614.1,63.7],[613.2,68.6],[615,71.8],[621.7,71.6],[623.7,67.7],[621.3,63.2]],width:4.3},{ring:[[671.2,65],[669.5,69],[672.3,72.3],[677.8,72.5],[680.7,68.2],[678.2,63.7]],width:3.8}],mouth:[[627.4,83],[625.5,89.8],[628.9,95.9],[666.5,96.9],[669.4,87.9],[665.8,83.1]],nose:[[638.5,62.7],[641.3,68.3],[638.9,73.1],[656.3,73.8],[653.5,68.8],[656.2,62.8]],teeth:{line:[[630.6,89.8],[633.8,91],[636.9,89.8],[640.1,91],[643.3,89.8],[646.5,91],[649.7,89.8],[652.8,91],[656,89.8],[659.2,91],[662.4,89.8]],yarn:"red"},whiskers:[[[582.8,47.4],[572.6,65.4]],[[587.6,55.8],[575.8,76.7]],[[589.4,69.1],[578,89.6]],[[708.4,49.3],[710.8,51.8],[717.2,67.9]],[[707.8,65.6],[715.9,79.7]],[[702.4,70.2],[715.2,91.4]]],hands:[[[[471.5,37.9],[476,45.5],[472.5,54.3]],[[483.5,38.3],[487.8,46],[483.4,54.4]],[[495.9,38.6],[500.2,46.6],[496.2,54.7]],[[508.2,39.1],[512.9,46.4],[508.3,54.5]]],[[[781.5,43.5],[786.2,50.3],[781.4,59.1]],[[793.5,43.7],[798.1,51.1],[792.9,59.1]],[[804.5,43.8],[809.2,51.3],[803.7,58.8]],[[815.6,43.6],[821,51],[815.6,59.1]]]],feet:[[[[461,220.2],[459.7,227.5],[476.5,258.3],[502.5,260.3]],[[468,217.6],[466.1,227.6],[479.5,252.2],[501.8,253.7]],[[476.5,216.8],[472.9,228.7],[483,246.8],[502.5,247.4]],[[484,218.8],[479.9,229.5],[487.1,240.9],[502.7,241]],[[490.5,223.6],[487.9,234.1],[487.9,234.1],[502.7,235.1]]],[[[843,225.2],[845.6,229.7],[827.6,261.6],[803.1,261.6]],[[832.5,222],[836.7,231.1],[824,255.4],[802.8,255.9]],[[823.7,221.1],[828.2,232.3],[818.9,249.3],[802.5,249.7]],[[816.2,222.9],[820.4,232.2],[814.2,243.5],[802.6,243.9]],[[808.3,226.4],[813.4,233.3],[809.1,237.5],[802.4,237.9]]]]}};const b1=0,y1=1,a0=2,p1=8,g7=(e,n,o)=>{const[t,s,a]=U1[e].box,L=n/(a-t);return{x0:t,y0:s,sx:L,sy:L*o.rounds/o.stitches}},S0=(e,n,o)=>{const{x0:t,y0:s,sx:a,sy:L}=g7(e,n,o);return r=>[(r[0]-t)*a,(r[1]-s)*L]},G1=e=>{const n=Math.floor(e),o=e-n;return o!==.5?o>.5?n+1:n:n%2===0?n:n+1},f2=e=>Math.max(1,2*Math.floor((e-1)/2+.5)+1),E7=(e,n)=>{const o=n%2;return Math.max(o?1:2,2*Math.floor((e-o)/2+.5)+o)},e0=e=>e.reduce((n,o)=>n+o,0)/e.length,k7=e=>e.reduce((n,[o,t],s)=>n+o*e[(s+1)%e.length][1]-e[(s+1)%e.length][0]*t,0)/2,Ee=(e,n)=>{const o=k7(e)>0?-1:1,t=e.map(([s,a],L)=>{const[r,i]=e[(L+1)%e.length],c=Math.hypot(r-s,i-a),[l,h]=[(r-s)/c,(i-a)/c],[d,S]=[-h*o,l*o];return{p:[s+d*n,a+S*n],u:[l,h]}});return t.map((s,a)=>{const L=t[(a+t.length-1)%t.length],r=L.u[0]*-s.u[1]- -s.u[0]*L.u[1],i=((s.p[0]-L.p[0])*-s.u[1]- -s.u[0]*(s.p[1]-L.p[1]))/r;return[L.p[0]+L.u[0]*i,L.p[1]+L.u[1]*i]})},F5=(e,n)=>{const o=[];for(const t of e)for(let s=0;s<t.length;s++){const[a,L]=t[s],[r,i]=t[(s+1)%t.length];L>n!=i>n&&o.push(a+(n-L)*(r-a)/(i-L))}return o.sort((t,s)=>t-s)},i4=([e,n],[o,t])=>{const[s,a,L,r]=[e-.5,n-.5,o-.5,t-.5],i=Math.max(1,Math.ceil(Math.max(Math.abs(L-s),Math.abs(r-a)))),c=[];for(let l=0;l<=i;l++)c.push([Math.round(s+(L-s)*l/i),Math.round(a+(r-a)*l/i)]);return c};jo=Symbol.iterator;const w2=class w2{constructor(n=[]){c1(this,"keys",new Map);c1(this,"has",(n,o)=>this.keys.has(w2.key(n,o)));c1(this,"add",([n,o])=>void this.keys.set(w2.key(n,o),[n,o]));c1(this,"delete",(n,o)=>void this.keys.delete(w2.key(n,o)));c1(this,jo,()=>this.keys.values());c1(this,"sorted",()=>[...this.keys.values()].sort((n,o)=>n[0]-o[0]||n[1]-o[1]));for(const o of n)this.add(o)}get size(){return this.keys.size}};c1(w2,"key",(n,o)=>(o+4096)*16384+(n+4096));let v1=w2;const c4=(e,n,o,t=!1)=>{const s=e.map(i=>i[1]),a=new v1,[L,r]=[Math.max(0,Math.floor(Math.min(...s))),Math.min(n,Math.ceil(Math.max(...s))+1)];for(let i=L;i<r;i++){if(o&&!(o[0]<=i&&i<=o[1]))continue;const c=new Map;for(let l=0;l<p1;l++){const h=F5([e],i+(l+.5)/p1);let d=-1/0;for(let S=0;S+1<h.length;S+=2){const u=Math.floor(h[S+1]*p1-.5),A=t?Math.max(Math.ceil(h[S]*p1-.5),d+1):Math.ceil(h[S]*p1-.5);if(!(u<A)){d=u;for(let f=Math.floor(A/p1);f<=Math.floor(u/p1);f++)c.set(f,(c.get(f)??0)+Math.min(u,f*p1+p1-1)-Math.max(A,f*p1)+1)}}}for(const[l,h]of c)h>p1*p1/2&&a.add([l,i])}return a},x7=(e,n)=>{const o=new Map,t=new Map;for(const[s,a]of n)t.set(a,[...t.get(a)??[],s]);for(const[s,a]of t){const L=new Map(a.map(r=>[r,0]));for(let r=0;r<p1;r++){const i=F5([e],s+(r+.5)/p1);for(const c of a)for(let l=0;l<p1;l++){const h=c+(l+.5)/p1;i.filter(d=>d<h).length%2&&L.set(c,L.get(c)+1)}}for(const r of a)o.set(v1.key(r,s),L.get(r)/(p1*p1))}return o};class C0 extends Error{}const u2=e=>e.map(n=>[...n]),J1=(e,n,o,t)=>{if(o<0||o>=e.length||n<0||n>=e[0].length)throw new RangeError(`stitch ${n}, row ${o} is off the feline`);e[o][n]=t},ke=(e,n,o=!0)=>o?Math.ceil(e/n):Math.floor(e/n),M7=e=>{const n=[...e].map(([o])=>o);return Math.max(...n)-Math.min(...n)},l4=(e,n,o)=>{const t=new v1;for(let s=-n;s<=o;s++)for(let a=0;a<e;a++)t.add([ke(Math.abs(s),2)+a,s]);return t},h4=e=>Math.max(1,Math.min(G1(1/3*e),e-2)),v7=(e,n,o)=>{const t=S0(e,n,o),s=U1[e].hands.map((L,r)=>{const i=r===0?1:-1,c=L.map(h=>h.map(t)).sort((h,d)=>h[1][0]*i-d[1][0]*i),l=c[0][1][0]<(c[0][0][0]+c[0][2][0])/2?-1:1;return{claws:c,inward:i,point:l}}),a=s.flatMap(L=>L.claws);return{hands:s,pitch:e0(s.map(L=>Math.abs(L.claws[L.claws.length-1][1][0]-L.claws[0][1][0])/(L.claws.length-1))),upper:e0(a.map(L=>L[1][1]-L[0][1])),lower:e0(a.map(L=>L[2][1]-L[1][1]))}},F7=(e,n)=>{const o=n.flat().map(L=>L[1]),t=n.flat().map(L=>L[0]),s=Math.floor((Math.min(...t)+Math.max(...t))/2),a=[];for(let L=Math.floor(Math.min(...o))+1;L<Math.floor(Math.max(...o))+1;L++){const r=e[L];if(r[s]!==y1)continue;let[i,c]=[s,s];for(;i>0&&r[i-1]===y1;)i--;for(;c<r.length-1&&r[c+1]===y1;)c++;a.push(c-i+1)}if(!a.length)throw new C0("a hand with no red to put its claws on");return a.sort((L,r)=>L-r),a[Math.floor(a.length/2)]},G7=(e,n,o,t)=>{const s=v7(e,n,o),a=Math.min(...s.hands.map(u=>F7(t,u.claws))),[L,r]=[Math.max(2,G1(s.upper)),Math.max(3,G1(s.lower))];let i=Math.max(3,G1(s.pitch)),c=h4(i),l=4;const h=()=>(l-1)*i+M7(l4(c,L,r))+1;for(;h()>a+2;)if(c>1)c--;else if(i>3)i--,c=Math.min(c,h4(i));else if(l>1)l--;else break;const d=[...l4(c,L,r)],S=[];for(const{claws:u,inward:A,point:f}of s.hands){const O=d.map(([D,k])=>[f===-1?D:-D,k]),p=u.flat().map(D=>D[0]),B=(Math.max(...p)+Math.min(...p))/2,b=Math.floor(e0(u.map(D=>D[1][1]))),E=[Math.min(...O.map(([D])=>D)),Math.max(...O.map(([D])=>D))],w=(l-1)*i+E[1]-E[0]+1,g=G1(B-w/2);for(let D=0;D<l;D++){const k=g-E[0]+(A===1?D:l-1-D)*i;S.push(new v1(O.map(([m,y])=>[k+m,b+y])))}}return{claws:S,n:l}},$7=(e,n,o,t,s,a,L)=>{const r=[];for(let i=0;i<=o;i++)r.push([e+ke(i,L,a),n-i]);for(let i=0;i<=t;i++)r.push([e+ke(i,2,a),n+i]);for(let i=e+ke(t,2,a);i<=s;i++)r.push([i,n+t]);return r},j7=(e,n,o)=>{const t=S0(e,n,o),s=U1[e].feet.map(i=>{const c=i.map(l=>l.map(t));return{claws:c,inward:c[0][3][0]>c[0][1][0]?1:-1}}),a=s.flatMap(i=>i.claws),L=Math.max(1,G1(e0(a.map(i=>i[1][1]-i[0][1])))),r=G1(e0(s.map(i=>i.claws[0][2][1]-i.claws[0][1][1])));return s.map(({claws:i,inward:c})=>{const l=f=>c===1?f:-f,h=Math.floor(l(i[0][1][0])+(c===-1?.5:0)),d=Math.floor(e0(i.map(f=>f[1][1]))),S=Math.floor(e0(i.map(f=>l(f[3][0])))),u=[0,3,5,8,10,13],A=[];for(let f=0;f<i.length;f++){const O=r-2*f;if(O<0)break;const p=$7(h+u[f],d,Math.max(0,L),O,S,f%2===0,2);A.push(new v1(p.map(([B,b])=>[c===1?B:-B,b])))}return A})},S4=(e,n)=>{const[o,t]=[e.length,e[0].length],s=u2(e),a=new v1(n.flatMap(r=>[...r]));for(const[r,i]of a)for(let c=-1;c<=1;c++)for(let l=-1;l<=1;l++){const[h,d]=[i+c,r+l];h>=0&&h<o&&d>=0&&d<t&&s[h][d]===b1&&(s[h][d]=y1)}for(const[r,i]of a)i>=0&&i<o&&r>=0&&r<t&&(s[i][r]=a0);const L=new v1;for(const[r,i]of a)for(let c=-2;c<=2;c++)for(let l=-2;l<=2;l++)L.add([r+c,i+l]);for(const[r,i]of L.sorted())i>0&&i<o-1&&r>0&&r<t-1&&s[i][r]===b1&&[[1,0],[-1,0],[0,1],[0,-1]].every(([c,l])=>s[i+l][r+c]!==b1)&&(s[i][r]=y1);return s},I7=(e,n,o=6,t=4)=>{const s=n.flatMap(f=>[...f]),a=Math.min(...s.map(([,f])=>f)),L=s.filter(([,f])=>f===a).map(([f])=>f),[r,i]=[Math.min(...L)-1-t,Math.max(...L)+1+t],[c,l]=[a-1-o,a-2],[h,d]=[e.length,e[0].length],S=(f,O)=>c<=O&&O<=l&&r<=f&&f<=i,u=new v1,A=[];for(let f=Math.max(0,c);f<=l;f++)for(let O=Math.max(0,r);O<=Math.min(d-1,i);O++){if(e[f][O]!==y1||u.has(O,f))continue;const p=[],B=[[O,f]];let b=!1;for(u.add([O,f]);B.length;){const[E,w]=B.pop();p.push([E,w]);for(const[g,D]of[[1,0],[-1,0],[0,1],[0,-1]]){const[k,m]=[E+g,w+D];if(!(m>l||!(k>=0&&k<d&&m>=0&&m<h)||e[m][k]!==y1)){if(!S(k,m)){b=!0;continue}u.has(k,m)||(u.add([k,m]),B.push([k,m]))}}}b||A.push(...p)}return A},R7=(e,n)=>{const o=n.flatMap(i=>[...i]),t=Math.min(...o.map(([,i])=>i)),s=o.filter(([,i])=>i===t).map(([i])=>i),a=new v1(s.flatMap(i=>[-1,0,1].map(c=>[i+c,t-1]))),L=t-1,r=[];for(let i=Math.min(...s)-1;i<=Math.max(...s)+1;i++)L>0&&i>=0&&i<e[0].length&&!a.has(i,L)&&e[L][i]===y1&&e[L-1][i]===b1&&r.push([i,L]);return r},A4=(e,n)=>{const o=u2(e);for(const t of n){for(const[s,a]of I7(o,t))o[a][s]=b1;for(const[s,a]of R7(o,t))o[a][s]=b1}return o},P7=(e,n)=>Array.from({length:n},(o,t)=>n===1?(e-1)/2:Math.round(t*(e-1)/2/(n-1))),G5={across:2,down:1},T7=(e,n)=>{var r;const[o,t]=[n.map(i=>i[0]),n.map(i=>i[1])],s=[],a=new Set,L=[];for(let i=Math.max(0,Math.floor(Math.min(...t)));i<=Math.ceil(Math.max(...t));i++)for(let c=Math.floor(Math.min(...o));c<=Math.ceil(Math.max(...o));c++)L.push([c,i]);for(;L.length;){const[i,c]=L.pop();if(!(((r=e[c])==null?void 0:r[i])!==a0||a.has(`${i},${c}`))){a.add(`${i},${c}`),s.push([i,c]);for(let l=-1;l<=1;l++)for(let h=-1;h<=1;h++)L.push([i+h,c+l])}}return s},H7=(e,n,o,t)=>{const s=U1[e].ears.map(f=>f.map(S0(e,n,o))),a=s.map(f=>T7(t,f));if(a.some(f=>!f.length))return t;const L=u2(t);for(const[f,O]of a.flat())J1(L,f,O,y1);const r=s.map(f=>f.map(O=>O[1]).sort((O,p)=>O-p)),[i,c]=[e0(r.flatMap(f=>f.slice(0,2))),e0(r.flatMap(f=>f.slice(-2)))],l=f2(e0(s.map(f=>Math.max(...f.map(O=>O[0]))-Math.min(...f.map(O=>O[0]))))),h=Math.max(2,G1(c-i)),d=G1(c)-1,S=a.map(f=>e0(f.map(([O])=>O))),u=(f,O,p)=>f.flatMap((B,b)=>Array.from({length:2*B+1},(E,w)=>[O-B+w,p-f.length+1+b])),A=(f,O)=>f.every(([p,B])=>[-1,0,1].every(b=>[-1,0,1].every(E=>{var w;return!O&&b!==0&&E!==0||(((w=L[B+b])==null?void 0:w[p+E])??b1)===y1})));for(const f of[!0,!1])for(const[O,p]of[[l,h],[l,h-1],[l-2,h],[l-2,h-1],[l-2,h-2],[l-4,h-2]]){if(O<3||p<2)continue;const B=P7(O,p);for(const b of[0,G5.down,-1]){const E=S.map(w=>Array.from({length:2*G5.across+1},(g,D)=>Math.round(w)+D-G5.across).sort((g,D)=>Math.abs(g-w)-Math.abs(D-w)).map(g=>u(B,g,d+b)).find(g=>A(g,f)));if(E.every(w=>w)){for(const[w,g]of E.flatMap(D=>D))J1(L,w,g,a0);return L}}}return t},d4=1e-6,xe=(e,n,o=e/2)=>Array.from({length:n},(t,s)=>{const a=Math.abs(s+.5-n/2),L=e/2-(e/2-o/2)*a/(n/2);return Array.from({length:e},(r,i)=>Math.abs(i+.5-e/2)<=L+d4?1:0)}),W7=(e,n,o,t)=>{const s=xe(e,n);if(o<=0||t<=0)return s;const a=xe(e,n),L=(l,h)=>{var d;return((d=a[l])==null?void 0:d[h])===1},r=xe(o,t),[i,c]=[Math.floor((e-o)/2),Math.floor((n-t)/2)];return r.forEach((l,h)=>l.forEach((d,S)=>{const[u,A]=[h+c,S+i];d&&L(u-1,A)&&L(u+1,A)&&L(u,A-1)&&L(u,A+1)&&(s[u][A]=0)})),s},N7=(e,n,o)=>Array.from({length:n},(t,s)=>{const a=Math.abs(s+.5-n/2),L=o/2+(e/2-o/2)*a/(n/2);return Array.from({length:e},(r,i)=>Math.abs(i+.5-e/2)<=L+d4?1:0)}),Me=e=>[Math.min(...e.map(n=>n[0])),Math.min(...e.map(n=>n[1])),Math.max(...e.map(n=>n[0])),Math.max(...e.map(n=>n[1]))],f4=(e,n,o)=>{const t=U1[e],s=S0(e,n,o),a=t.eyes.map(l=>{const h=Me(Ee(l.ring,l.width/2).map(s)),d=Me(Ee(l.ring,-l.width/2).map(s));return{out:h,inn:d,cx:(h[0]+h[2])/2,cy:(h[1]+h[3])/2}}),L=Me(t.nose.map(s)),r=s(t.nose[4])[0]-s(t.nose[1])[0],i=Me(t.mouth.map(s)),c=t.teeth.line.map(s);return{eyes:a,nose:L,waist:r,mouth:i,teeth:c,st:s}},U7=(e,n,o)=>{const{eyes:t,nose:s,mouth:a}=f4(e,n,o),[L,r]=t;return Math.floor(((L.cx+r.cx)/2+(s[0]+s[2])/2+(a[0]+a[2])/2)/3)},_7=(e,n,o,t)=>{const s=S0(e,n,o),a=U1[e].face.map(s),L=a.map(A=>A[0]),r=a.map(A=>A[1]),[i,c]=[Math.max(0,Math.floor(Math.min(...r))-1),Math.ceil(Math.max(...r))+1],l=Math.max(t-Math.floor(Math.min(...L)),Math.ceil(Math.max(...L))-t)+2,h=new Map;for(let A=i;A<=c;A++){const f=Array.from({length:p1},(O,p)=>{const B=A+(p+.5)/p1,b=[];return a.forEach(([E,w],g)=>{const[D,k]=a[(g+1)%a.length];w>B!=k>B&&b.push(E+(B-w)*(D-E)/(k-w))}),b});for(let O=t-l;O<=t+l;O++){let p=0;for(const B of f)for(let b=0;b<p1;b++){const E=O+(b+.5)/p1;B.filter(w=>E<w).length%2&&p++}h.set(v1.key(O,A),p/(p1*p1))}}const d=(A,f)=>h.get(v1.key(A,f))??0,S=new v1;for(let A=i;A<=c;A++)for(let f=0;f<=l;f++)(d(t-f,A)+d(t+f,A))/2>=.5&&(S.add([t-f,A]),S.add([t+f,A]));const u=new v1;for(let A=i;A<=c;A++)for(let f=t-l;f<=t+l;f++)(d(f,A)>0||d(2*t-f,A)>0)&&u.add([f,A]);return{cells:S,box:[t-l,i,t+l,c],touched:u}},J7=(e,n,o,t,s,a,L)=>{const r=f4(e,n,o),i=U1[e],c=u2(t),[l,h]=r.eyes,[d,S]=[r.nose,r.mouth],[u,A,f,O]=a.box;for(let H=A;H<=O;H++)for(let I=u;I<=f;I++)a.touched.has(I,H)&&(c[H][I]===b1||c[H][I]===y1)&&J1(c,I,H,a.cells.has(I,H)?b1:y1);for(const[H,I,n1,q]of[...r.eyes.map(s1=>s1.out),d,S])for(let s1=Math.floor(I)-1;s1<Math.floor(q)+2;s1++)for(let l1=Math.floor(H)-1;l1<Math.floor(n1)+2;l1++)a.cells.has(l1,s1)&&J1(c,l1,s1,b1);const p=[l,h].reduce((H,I)=>H+(I.out[2]-I.out[0]),0)/2,B=[l,h].reduce((H,I)=>H+((I.inn[2]-I.inn[0])/(I.out[2]-I.out[0])+(I.inn[3]-I.inn[1])/(I.out[3]-I.out[1])),0)/4,b=G1(p),E=e==="left"?Math.max(2-b%2,b-(b>=9?6:4)):Math.min(b-2,E7(B*b,b));if(b<1||E<1||E>=b)throw new C0(`no room for the eyes' rings at width ${n}`);const w=G1([l,h].reduce((H,I)=>H+(I.out[3]-I.out[1])-(I.out[2]-I.out[0]),0)/2),g=Math.max(3,b+w),D=E>0?Math.max(2-g%2,E+(g-b)):0,k=W7(b,g,E,D),m=xe(b,g),y=h.cx-l.cx,M=G1(s+.5-y/2-b/2),T=G1((l.cy+h.cy)/2-g/2);for(const H of[M,2*s-(M+b-1)])for(let I=0;I<g;I++)for(let n1=0;n1<b;n1++)k[I][n1]?J1(c,H+n1,T+I,a0):m[I][n1]&&L&&J1(c,H+n1,T+I,y1);const v=f2(d[2]-d[0]),F=G1(d[3]-d[1]),N=Math.min(v-2,f2(r.waist)),J=G1((d[1]+d[3])/2-F/2);N7(v,F,N).forEach((H,I)=>H.forEach((n1,q)=>n1&&J1(c,s-Math.floor(v/2)+q,J+I,y1)));const $=f2(S[2]-S[0]),R=S[3]-S[1]<5?4:6;let V;if(e==="left"){const H=(i.mouth[4][0]-i.mouth[3][0])/(i.mouth[5][0]-i.mouth[1][0]);V=Array.from({length:R},(I,n1)=>{const q=f2($-($-$*H)*n1/Math.max(1,R-1));return Array.from({length:$},(s1,l1)=>Math.abs(l1-Math.floor($/2))<=Math.floor(q/2)?1:0)})}else V=Array.from({length:R},(H,I)=>Array.from({length:$},(n1,q)=>(I===0||I===R-1)&&(q===0||q===$-1)?0:1));const i1=G1((S[1]+S[3])/2-R/2);V.forEach((H,I)=>H.forEach((n1,q)=>n1&&J1(c,s-Math.floor($/2)+q,i1+I,a0)));const Q=r.teeth[r.teeth.length-1][0]-r.teeth[0][0];let X=f2(Q+1);for(;X>3&&X>$-4;)X-=2;const j=i1+Math.floor((R-2)/2),G=i.teeth.yarn==="red"?y1:b1,P=Array.from({length:X},(H,I)=>[I,I%2]);for(const[H,I]of P)J1(c,s-Math.floor(X/2)+H,j+I,G);return c},m2=(e,n)=>Math.ceil((e+n)/2),u4={right:[156]},K7=(e,n,o,t)=>c4(U1[e].body.map(S0(e,n,o)),t,void 0,!0),q7=(e,n,o)=>{const t=S0(e,n,o);return U1[e].whiskers.flatMap(s=>{const a=s.map(t);return a.slice(1).flatMap((L,r)=>i4(a[r],L))})},m4=(e,n,o,t)=>{const s=S0(e,n,o),a=t+.5,L=new Map([[-1,[]],[1,[]]]);for(const r of U1[e].whiskers){const i=r.map(s),[c,l]=[i[0],i[i.length-1]];L.get(l[0]<a?-1:1).push({tip:[Math.abs(l[0]-a),l[1]],root:[Math.abs(c[0]-a),c[1]]})}for(const r of L.values())r.sort((i,c)=>i.tip[1]-c.tip[1]);return L},O2=(e,n,o,t)=>o.map(s=>{const a=[];for(let L=s.t;L>=0;L--){const r=n+e*m2(s.q,L);if(t.has(r,L))break;a.push([r,L])}return a}),ve=(e,n,o)=>{const t=new v1(e.flat()),s=(L,r)=>n.has(L,r)||t.has(L,r);for(const L of e){if(L.length<4)return!1;const r=Math.min(...L.map(([,i])=>i));if(o!==void 0&&r<o)return!1;for(const[i,c]of L)if(!(c<=r+1)){for(let l=-1;l<=1;l++)for(let h=-1;h<=1;h++)if(n.has(i+l,c+h))return!1}}const a=new v1;for(const[L,r]of t)for(let i=-1;i<=1;i++)for(let c=-1;c<=1;c++)a.add([L+i,r+c]);for(const[L,r]of a)if(!s(L,r)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([i,c])=>s(L+i,r+c)))return!1;return!0},Y7=e=>{const n=[];for(let o=2;o<9;o++)for(let t=e;t<12;t++)(o-t)%2===0&&n.push([o,t]);return n};function*O4(e,n,o,t,s,a=5){const L=m4(e,n,o,t),r=Math.min(L.get(-1).length,L.get(1).length),i=[-1,1].map(A=>L.get(A).slice(0,r).map(f=>({q:2*f.tip[0]-f.tip[1]+.5,y:f.tip[1]}))),c=i.reduce((A,f)=>A+(f[r-1].y-f[0].y)/(r-1),0)/2,l=i.reduce((A,f)=>A+(f[0].q-f[r-1].q)/(r-1),0)/2,h=(r-1)/2,d=i.flat().reduce((A,f)=>A+f.y,0)/(2*r),S=i.flat().reduce((A,f)=>A+f.q,0)/(2*r),u=([A,f])=>Math.abs(A-c)+Math.abs(f-l);for(const[A,f]of Y7(a).sort((O,p)=>u(O)-u(p)||O[1]-p[1])){const O=[];for(let B=Math.floor(d-A*h)-3;B<Math.floor(d-A*h)+4;B++)for(let b=G1(S+f*h)-4;b<G1(S+f*h)+5;b++)(b+B)%2===0&&O.push([Math.abs(B+.5-(d-A*h))+Math.abs(b-(S+f*h))/2,B,b]);O.sort((B,b)=>B[0]-b[0]||B[1]-b[1]||B[2]-b[2]),yield O.map(([B,b,E])=>({err:u([A,f])+B,ws:Array.from({length:r},(w,g)=>({q:E-f*g,t:b+A*g}))})).find(B=>s(B.ws))}}const z7=(e,n,o,t,s,a)=>{let L,r=0;for(const i of O4(e,n,o,t,c=>[-1,1].every(l=>ve(O2(l,t,c,s),s,a)))){if(r++>=3&&L)break;i&&(!L||i.err<L.err)&&(L=i)}if(!L)throw new C0(`no clean whiskers at width ${n}`);return L.ws},X7=(e,n,o,t,s,a)=>[...O4(e,n,o,t,L=>ve(O2(-1,t,L,s),s,a)&&ve(O2(1,t,L,s).slice(1),s,a))].filter(L=>L!==void 0).sort((L,r)=>L.err-r.err).map(L=>L.ws),V7=(e,n,o,t,s)=>{const a=u4[e]??[];if(!a.length)return;const L=S0(e,n,o),r=U1[e].body.filter((u,A)=>!a.includes(A)).map(L),i=a.map(u=>L(U1[e].body[u])[1]),c=[Math.floor(Math.min(...i))-8,Math.ceil(Math.max(...i))+8],l=c4(r,t.length,c),h=new v1([...s].filter(([,u])=>c[0]<=u&&u<=c[1])),d=[...h].filter(([u,A])=>!l.has(u,A)),S=[...l].filter(([u,A])=>!h.has(u,A));for(const[u,A]of d)t[A][u]===y1&&(t[A][u]=b1);for(const[u,A]of S)t[A][u]===b1&&(t[A][u]=y1);for(const[u,A]of d)s.delete(u,A);for(const u of S)s.add(u)},Z7=(e,n,o,t,s,a,L,r)=>{const i=S0(e,n,o),c=u4[e]??[],l=U1[e].body.filter((u,A)=>!c.includes(A)).map(i),h=(u,A)=>{let f=0;for(;!s.has(a+A*(f+1),u)&&f<40;)f++;if(!(f>=40)){for(;s.has(a+A*(f+1),u);)f++;return f}},d=new Map;for(let u=L[0];u<=L[1];u++){const[A,f]=[h(u,-1),h(u,1)];if(A===void 0||f===void 0)continue;const[O,p]=[Math.min(A,f)-2,Math.max(A,f)+2],B=[];for(const w of[-1,1])for(let g=O;g<=p;g++)B.push([a+w*g,u]);const b=x7(l,B);let E=O-1;for(let w=O;w<=p&&(b.get(v1.key(a-w,u))+b.get(v1.key(a+w,u)))/2>=.5;w++)E=w;d.set(u,[E,O,p])}const S=[...d.keys()].sort((u,A)=>u-A);for(let u=1;u<S.length-1;u++){const[A,f,O]=[d.get(S[u-1])[0],d.get(S[u])[0],d.get(S[u+1])[0]];A===O&&O!==f&&d.set(S[u],[A,d.get(S[u])[1],d.get(S[u])[2]])}for(const[u,[A,f,O]]of d)for(const p of[-1,1])for(let B=f;B<=O;B++){const b=a+p*B;r.has(b,u)||(B<=A?(s.add([b,u]),t[u][b]===b1&&(t[u][b]=y1)):(s.delete(b,u),t[u][b]===y1&&(t[u][b]=b1)))}},V0=(e,n,o)=>{const t=e[0].length;let s=1;for(;n+s<t&&e[o][n+s]===b1;)s++;for(;n+s+1<t&&e[o][n+s+1]!==b1;)s++;return s},Q7=(e,n,o)=>{let t=o-1;for(;t>0&&e[t][n+1]!==b1;)t--;return t},es=(e,n,o)=>{const t=c=>c>=0&&e[c][n+1]===b1&&n+V0(e,n,c)<e[0].length;let s=[2,3,4,5].map(c=>o-c).filter(t);if(s.length<2&&(s=[0,1,2,3].map(c=>o-c).filter(t)),!s.length)throw new C0("no right ear above the whiskers to join the top one to");const a=s.map(c=>V0(e,n,c)),L=c=>s.reduce((l,h,d)=>l+Math.abs(a[d]-m2(c,h)),0),r=s.map((c,l)=>2*a[l]-c);let i=Math.min(...r)-2;for(let c=i+1;c<=Math.max(...r)+2;c++)L(c)<=L(i)&&(i=c);return i},ns=(e,n,o,t,s)=>{const a=e[0].length;for(let L=s;L>=0;L--){let r=1;for(;o+r<a&&e[L][o+r]===b1;)r++;if(o+r>=a)break;const i=V0(e,o,L),c=[...e[L]];for(let l=r;l<=i;l++)J1(e,o+l,L,b1),n.delete(o+l,L);for(let l=r;l<=i;l++)J1(e,o+l+t,L,c[o+l]),n.add([o+l+t,L])}},os=(e,n,o,t,s,a=6)=>{for(let L=s;L>s-a&&L>=0;L--){const r=Math.min(V0(e,o,L),e[0].length-1-o);for(let i=m2(t,L)+1;i<=r;i++)n.delete(o+i,L),e[L][o+i]===y1&&(e[L][o+i]=b1)}},ts=(e,n,o,t,s)=>{for(let a=s;a>=0;a--){const[L,r]=[V0(e,o,a),m2(t,a)],i=a>s-2;if(!(L>=r||i&&L<r-2)){if(!i&&L<r-1)return;for(let c=L+1;c<=r;c++)J1(e,o+c,a,y1),n.add([o+c,a])}}},ss=(e,n,o,t,s)=>{const a=r=>{for(let i=V0(e,o,r)+1;i<=m2(t,r);i++)J1(e,o+i,r,y1),n.add([o+i,r])};for(let r=s-1;r>=0&&e[r][o+1]!==b1;r--)a(r);let L=s-1;for(;L+1<e.length&&e[L+1][o+1]!==b1;)L++;for(let r=s;r<L;r++)a(r)},as=(e,n,o,t,s,a)=>{for(let L=s;L<=a;L++){const r=m2(t,L),i=V0(e,o,L);if(i<r)return;let c=1;for(;e[L][o+c]===b1;)c++;if(r<c)return;for(let l=r+1;l<=i;l++)n.delete(o+l,L),e[L][o+l]===y1&&(e[L][o+l]=b1)}},rs=(e,n,o,t,s,a)=>{const L=u2(t),[r,i]=[L.length,L[0].length],c=K7(e,n,o,r);for(const[D,k]of q7(e,n,o))k>=0&&k<r&&D>=0&&D<i&&!c.has(D,k)&&L[k][D]===y1&&(L[k][D]=b1);V7(e,n,o,L,c);const l=m4(e,n,o,s),h=Math.floor(Math.min(...[...l.values()].flat().map(D=>D.root[1]))),d=Math.max(...[...a].map(([,D])=>D));if(h<6)throw new C0(`no room for the ears above the whiskers at width ${n}`);const S=Q7(L,s,h),u=es(L,s,S);Z7(e,n,o,L,c,s,[h,d],a);const A=(D,k)=>{const[m,y]=[u2(L),new v1(c)],M=D.map(v=>({...v}));k>D[0].q&&(M[0]={q:k,t:(k+D[0].t)%2===0?D[0].t:D[0].t+1});const T=Math.floor((k-u)/2);return T>0&&ns(m,y,s,T,S),os(m,y,s,k,S),ts(m,y,s,k,S),ss(m,y,s,k,h),as(m,y,s,k,h-2,d),ve(O2(1,s,M,y),y,h-6)?{gj:m,bj:y,ws:D,right:M,line:k}:void 0},f=D=>{for(const k of u>D[0].q?u-D[0].q<=2?[u,D[0].q]:[u]:[D[0].q]){const m=A(D,k);if(m)return m}};let O;try{O=f(z7(e,n,o,s,c,h-1))}catch(D){if(!(D instanceof C0))throw D}if(!O){for(const D of X7(e,n,o,s,c,h-1))if(O=f(D))break}if(!O)throw new C0(`no clean whiskers at width ${n}`);const{gj:p,bj:B,ws:b,right:E,line:w}=O,g={left:O2(-1,s,b,B),right:O2(1,s,E,B)};for(const D of[...g.left,...g.right])for(const[k,m]of D)J1(p,k,m,y1);return{grid:p,top:h,line:w,...g}},p4={left:{tracedHands:!1,pupils:!1,whiskers:!1},right:{tracedHands:!0,pupils:!0,whiskers:!0}},Ls=(e,n,o,t)=>{const s=p4[e],a=U7(e,n,o),L=_7(e,n,o,a);let r=J7(e,n,o,t,a,L,s.pupils),i;if(s.whiskers)try{({grid:r,...i}=rs(e,n,o,r,a,L.cells))}catch(d){if(!(d instanceof C0))throw d}r=H7(e,n,o,r);const c=j7(e,n,o);if(s.tracedHands)return{grid:A4(S4(r,c.flat()),c),mid:a,whiskers:i};const{claws:l,n:h}=G7(e,n,o,t);return{grid:A4(S4(r,[...l,...c.flat()]),[l.slice(0,h),l.slice(h),...c]),mid:a,whiskers:i}},$5=e=>{const n=[],o=new Set;for(let t=0;t+1<e.length;t++){const[s,a]=e[t],[L,r]=e[t+1];if(Math.abs(r-a)>=.6*Math.abs(L-s)&&Math.abs(r-a)>.3){const[i,c]=[Math.min(a,r),Math.max(a,r)];for(let l=Math.floor(i);l<=Math.floor(c);l++){if(o.has(l))continue;o.add(l);const h=Math.min(Math.max(l+.5,i),c);n.push([Math.floor(s+(h-a)/(r-a)*(L-s)),l])}}else{const i=Math.floor((a+r)/2);for(let c=Math.floor(Math.min(s,L));c<=Math.floor(Math.max(s,L));c++)n.push([c,i])}}return n},is=(e,n)=>{const o=e.length,t=e.reduce((i,c)=>i+c,0)/o,s=n.reduce((i,c)=>i+c,0)/o;let a=0,L=0;e.forEach((i,c)=>{a+=(i-t)*(n[c]-s),L+=(i-t)**2});const r=L?a/L:1;return[r,s-r*t]},b4=(e,n,o,t)=>{const s=e.map(l=>l[o][n]),a=(s[s.length-1]-s[0])/(s.length-1),L=Math.sign(a)*(t??Math.max(1,Math.round(Math.abs(a)))),r=Math.floor(s[0])+.5,[i,c]=is(s,s.map((l,h)=>r+L*h));return e.map(l=>l.map(h=>n===0?[i*h[0]+c,h[1]]:[h[0],i*h[1]+c]))},D4=(e,n,o)=>{const[t,s,a,L]=U1[e].box,r=n/(a-t)*o.rounds/o.stitches;return Math.round((L-s)*r)},B4=(e,n,o,t={hands:!0,feet:!0})=>{const s=U1[e],[a,L,r]=s.box,i=n/(r-a),c=i*o.rounds/o.stitches,l=D4(e,n,o),h=n*p1,d=l*p1,S=new Uint8Array(h*d),u=D=>D,A=[[[u(s.body),u(s.face)],y1],[s.ears.map(u),a0],...s.eyes.map(D=>[[Ee(u(D.ring),D.width/2),Ee(u(D.ring),-D.width/2)],a0]),[[u(s.mouth)],a0],[[u(s.nose)],y1]];for(let D=0;D<d;D++){const k=L+(D+.5)/(p1*c);for(const[m,y]of A){const M=F5(m,k);for(let T=0;T+1<M.length;T+=2){const v=Math.max(0,Math.ceil((M[T]-a)*i*p1-.5)),F=Math.min(h-1,Math.floor((M[T+1]-a)*i*p1-.5));for(let N=v;N<=F;N++)S[D*h+N]=y}}}const f=[];for(let D=0;D<l;D++){const k=[];for(let m=0;m<n;m++){const y=[0,0,0];for(let T=0;T<p1;T++)for(let v=0;v<p1;v++)y[S[(D*p1+T)*h+m*p1+v]]++;const M=y.indexOf(Math.max(...y));k.push(y[a0]>=.34*p1*p1?a0:M)}f.push(k)}const O=D=>[(D[0]-a)*i,(D[1]-L)*c],p=(D,k)=>D>=0&&k>=0&&D<n&&k<l,B=f.map(D=>D.map(()=>!1)),b=D=>D.forEach(([k,m])=>p(k,m)&&(B[m][k]=!0));t.hands&&s.hands.forEach((D,k)=>{const m=k===0?1:-1,y=b4(D.map($=>$.map(O)),0,1).sort(($,R)=>($[1][0]-R[1][0])*m),M=$5(y[0]),T=y.map($=>$[1][0]),v=Math.max(3,Math.round(Math.abs((T[T.length-1]-T[0])/(T.length-1)))),F=$=>Math.max(...$.map(([R])=>R*m))-Math.min(...$.map(([R])=>R*m)),N=F(y.flatMap($5));let J=y.length;for(;J>1&&(J-1)*v+F(M)>N+1;)J--;for(let $=0;$<J;$++)b(M.map(([R,V])=>[R+m*v*$,V]))}),t.feet&&s.feet.forEach(D=>{const k=b4(D.map(R=>R.map(O)),1,2,2),[m,y,M,T]=k[0],v=Math.sign(T[0]-y[0])||1,F=$5([m,y,M]),N=Math.floor(M[1]),J=Math.floor(m[1]),$=Math.floor(T[0]);for(let R=0;R<k.length;R++){const V=N-2*R;if(V<=J)break;const i1=F.filter(([,j])=>j<V).map(([j,G])=>[j+v*2*R,G]);b(i1);const Q=i1.filter(([,j])=>j===V-1).map(([j])=>j),X=Q.length?v>0?Math.max(...Q):Math.min(...Q):Math.floor(M[0])+v*2*R;for(let j=X;v>0?j<=$:j>=$;j+=v)b([[j,V]])}});for(let D=0;D<l;D++)for(let k=0;k<n;k++)if(B[D][k])for(let m=-1;m<=1;m++)for(let y=-1;y<=1;y++)p(k+y,D+m)&&f[D+m][k+y]===b1&&(f[D+m][k+y]=y1);for(let D=0;D<l;D++)for(let k=0;k<n;k++)B[D][k]&&(f[D][k]=a0);const E=(D,k)=>{for(let m=0;m+1<D.length;m++)i4(D[m],D[m+1]).forEach(([y,M])=>p(y,M)&&(f[M][y]=k))};s.whiskers.forEach(D=>E(D.map(O),y1));const w=s.teeth.line.map(O),g=w.reduce((D,k)=>D+k[1],0)/w.length;return E(w.map(([D],k)=>[D,g+(k%2?.5:-.5)]),s.teeth.yarn==="red"?y1:b1),{grid:f,width:n,height:l}},_2=new Map,cs=64,j5=(e,n,o,t=!1)=>{const s=D4(e,n,o);if(t)return{grid:[],width:n,height:s};const a=`${e} ${n} ${o.stitches} ${o.rounds}`;let L=_2.get(a);if(!L){let r;try{r=Ls(e,n,o,B4(e,n,o,{hands:p4[e].tracedHands,feet:!1}).grid).grid}catch(i){if(!(i instanceof C0))throw i;r=B4(e,n,o).grid}_2.size>=cs&&_2.delete(_2.keys().next().value),_2.set(a,L={grid:r,width:n,height:s})}return{...L,grid:L.grid.map(r=>[...r])}},Z0={stitches:3.2,rounds:3.8},I5={neck:9,hem:14,cuff:14},R5=e=>({neck:Math.round(I5.neck/Z0.rounds*e.rounds),hem:Math.round(I5.hem/Z0.rounds*e.rounds),cuff:Math.round(I5.cuff/Z0.rounds*e.rounds)}),P5={front:"left",back:"right"},Q0="A",A0="B",T5=["A","B","C"],e2={o:"A",".":"B",c:"C",G:"D"},w4=t4.length,C4=3,ls=2,hs=2,Ss=6,y4=2,As=.72,ds=8,fs=1.1,us=.5,J2=(e,n)=>Math.max(n,Math.round(e/n)*n),ms="the start of the round",K2=["the right back raglan line","the right front raglan line","the left front raglan line","the left back raglan line"],Os=e=>`the start of the ${e==="sleeve-left"?"left":"right"} sleeve's rounds`,H5=(e,n=Q0)=>({slots:Array(e).fill(n)}),ps=e=>{var n;return!((n=e.made)!=null&&n.some(Boolean))&&!e.taken&&e.slots.every(o=>o===e.slots[0])},g4=(e,n=Z0)=>{const o=R5(n),t=J2(e.chestCm*n.stitches,4),s=Math.min(24,Math.max(8,J2(t*.04,2))),a=J2(e.upperArmCm*n.stitches,2);return{neck:J2(e.neckCm*n.stitches,2),body:t,underarm:s,half:(t-2*s)/2,held:a-s,upperArm:a,cuff:J2(e.cuffCm*n.stitches,2),yokeRounds:Math.round(e.yokeDepthCm*n.rounds)-o.neck,bodyRounds:Math.round(e.bodyLengthCm*n.rounds)-o.hem,sleeveRounds:Math.round(e.sleeveLengthCm*n.rounds)-o.cuff}},p2=(e,n,o=0,t=n)=>{const s=t-o,a=new Set;for(let L=0;L<e;L++)a.add(o+Math.min(s-1,Math.floor((L+.5)*s/e)));if(a.size!==e)throw new Error(`cannot spread ${e} increases over ${s} rounds`);return a},W5=1,E4=e=>{const n=2*Math.round(e.neck/12),o=2*Math.round((e.neck-2*n)/4);return{sleeve0:n,front0:o,neck:2*o+2*n,bodyIncreases:(e.half-o)/2,sleeveIncreases:(e.held-n)/2}},bs=e=>Math.max(e.yokeRounds,Math.ceil(E4(e).bodyIncreases/.75)+1),Ds=(e,n)=>{const{sleeve0:o,front0:t,neck:s}=E4(e),a=e.yokeRounds,L=n.rows.findIndex(m=>m.spirals),r=n.rows.length-[...n.rows].reverse().findIndex(m=>m.spirals)-L,[i,c]=[n.spirals[0][0].length,n.gap];if(n.spirals.some(m=>m.length!==i||m[0].length!==i))throw new Error("a raglan's spirals must all be as many rows deep as stitches wide");const l=(m,y)=>{let M;for(let T=1;T*i+(T+1)*c+2*W5<=m+2*L;T++){const v=T*i+(T+1)*c+2*W5;v>=m&&(v-m)%2===0&&v+2*(r-1)<=y&&(M=v)}if(M===void 0)throw new Error(`no whole spirals fit a raglan panel of ${m}`);return M},[h,d]=[l(t,e.half),l(o,e.held)],S=L+r,[u,A]=[h+2*(r-1),d+2*(r-1)],[f,O]=[(e.half-u)/2,(e.held-A)/2];if(f<0||O<0||Math.max(f,O)>a-1-S)throw new Error(`a raglan whose neck band leaves ${f} and ${O} increases`);const p=Array.from({length:r-1},(m,y)=>L+1+y),B=new Set([...p2((h-t)/2,L),...p,...p2(f,a-1,S)]),b=new Set([...p2((d-o)/2,L),...p,...p2(O,a-1,S)]),E=[],w=[];let[g,D]=[t,o];for(let m=0;m<a;m++){const[y,M]=[B.has(m),b.has(m)];y&&(g+=2),M&&(D+=2),w.push({back:g,front:g,sleeve:D,body:y,sleeves:M}),E.push(2*g+2*D)}if(g!==e.half||D!==e.held)throw new Error("a raglan that does not reach its divide");const k=[t/2,t/2+o,t/2+o+t,t/2+2*o+t];return{neck:s,counts:E,panels:w,trim:{from:0,band:n},frame:{top:L,depth:r,front:h,sleeve:d},lines:k}},Bs=(e,n)=>{const o=2*e.half+2*e.held,t=e.yokeRounds,s=n.rows.length,a=Math.max(s+2,Math.round(t*us)),L=S=>e.neck*(o/e.neck)**(Math.min(S+1,a)/a),r=[];n.rows.forEach((S,u)=>{if(!S.spirals)return;const A=r[r.length-1];A&&A.to===u&&S.spirals.row>0?A.to=u+1:r.push({from:u,to:u+1,count:0,repeat:n.spirals[S.spirals.tier][0].length+n.gap})});const i=S=>Math.max(...r.map(u=>Math.abs(Math.log(S*u.repeat/L((u.from+u.to-1)/2)))));let c=2;for(let S=2;S*r[r.length-1].repeat<=o;S+=2)S*r[0].repeat>=e.neck&&(c*r[0].repeat<e.neck||i(S)<i(c))&&(c=S);for(const S of r)S.count=c*S.repeat;r.push({from:a,to:t,count:o,repeat:0});const l=[];let[h,d]=[e.neck,0];for(const S of r){const u=S.from-d,A=S.count===h?0:Math.min(u,Math.max(1,Math.ceil(Math.log(S.count/h)/Math.log(fs))));if(S.count<h||A===0&&S.count!==h)throw new Error(`a round yoke from ${h} to ${S.count} in ${u} rounds`);const f=[...p2(A,S.from,d)].sort((p,B)=>p-B),O=h;for(let p=d;p<S.from;p++){const B=f.indexOf(p);B>=0&&(h=B===A-1?S.count:2*Math.round(O*(S.count/O)**((B+1)/A)/2)),l.push(h)}for(let p=S.from;p<S.to;p++)l.push(S.count);[h,d]=[S.count,S.to]}if(l.length!==t||h!==o)throw new Error(`a round yoke that leaves ${h}, not ${o}`);return{neck:e.neck,counts:l,trim:{from:0,band:n}}},k4=e=>e.map(n=>{const o=n.length;let t=0;return n.forEach((s,a)=>s!==b1&&(t=Math.max(t,Math.abs(a+.5-o/2)+.5))),t}),ws=(e,n,o)=>j5(e,n,o,!0).height,Cs=(e,n,o,t)=>{const s=n.trim.from+n.trim.band.rows.length,a=i=>{const c=e.bodyRounds-(i?w4:Ss),l=n.counts.length-s+c,h=A=>{const f=ws(P5.front,A,t);if(f+2*ds>l)return;const O=Math.floor((l-f)/2),p=s+O,B=Math.max(0,n.counts.length-p),b=j5(P5.front,A,t).grid,E=j5(P5.back,A,t).grid,[w,g]=[k4(b),k4(E)];for(let D=0;D<B;D++){const k=p+D;if(o==="raglan"){if(2*(Math.max(w[D],g[D])+y4)>n.panels[k].front)return}else if(n.counts[k]!==(n.counts[k-1]??n.neck))return}return{width:A,height:f,top:p,inYoke:B,above:O,below:l-f-O,band:i,front:b,back:E}};let[d,S]=[15,(e.half-2*y4)/2],u=h(2*d);if(u){for(;d<S;){const A=Math.ceil((d+S)/2),f=h(2*A);f?[d,u]=[A,f]:S=A-1}return u}},L=a(!1);if(!L)throw new Error("the front has no room for a feline between the neck's band and the rib");const r=a(!0);return r&&r.width>=As*L.width?r:L},ys=(e,n,o)=>{const t=s=>{const a=n==="raglan"?Ds(e,s):Bs(e,s);return{yoke:a,placed:Cs(e,a,n,o)}};try{return t(L4[n])}catch{return t(L4.single)}},gs=(e,n)=>{const o=n-e;if(o%2)throw new Error(`an odd ${o} increases cannot be shared between the round's halves`);const[t,s]=[1,e/2];if(o/2>s-t)throw new Error(`${o/2} increases in ${s-t} places`);const a=new Set;for(let r=0;r<o/2;r++){const i=t+Math.floor((r+.5)*(s-t)/(o/2));a.add(i),a.add(e-i)}const L=[];for(let r=0;r<e;r++)a.has(r)&&L.push(!0),L.push(!1);if(L.length!==n)throw new Error(`increasing ${e} to ${n} made ${L.length}`);return L},Es=(e,n,o)=>{const t=e.rows[n],s=Array(o).fill(e2[t.ground]);if(!t.spirals)return s;const a=e.spirals[t.spirals.tier],L=a[0].length,r=L+e.gap;if(o%r)throw new Error(`${o} stitches are not a whole number of spirals`);for(let i=0;i<o/r;i++){const c=o/2-Math.floor(L/2)+i*r;[...a[t.spirals.row]].forEach((l,h)=>s[(c+h)%o]=e2[l])}return s},ks=(e,n,o,t)=>{const s=2*t.back+2*t.sleeve,a=o-n.top;if(a<0||a>=n.depth)return Array(s).fill(e.rows[o].ground);const L=e.spirals[0],[r,i]=[L[0].length,e.gap],c=e.rows.filter(p=>{var B;return((B=p.spirals)==null?void 0:B.row)===0}).length,l=p=>{const B=Math.floor(p/(r+i));return B<c&&p-B*(r+i)<r?p-B*(r+i):-1},h=p=>Math.floor(p/(r+i)),d=(p,B)=>{const[b,E]=[l(p),l(B)];return b<0||E<0?".":h(B)>=h(p)?L[E][b]:L[b][r-1-E]},S=d(a,a),u=p=>{const B=p-2*W5,b=Array(B).fill("."),E=l(a);if(E>=0)for(let D=i;D+r<=B;D+=r+i)[...L[E]].forEach((k,m)=>b[D+m]=k);const w=Array.from({length:a},(D,k)=>d(a,a-1-k)),g=Array.from({length:a},(D,k)=>d(k,a));return[S,...w,...b,...g,S]},A=u(n.front),f=u(n.front),O=u(n.sleeve);if(A.length!==t.back||O.length!==t.sleeve)throw new Error(`a raglan's frame of ${A.length} and ${O.length}, its panels ${t.back} and ${t.sleeve}`);return[...A.slice(t.back/2),...O,...f,...O,...A.slice(0,t.back/2)]},xs=(e,n,o)=>{const t=[];let s=e.neck;return e.counts.forEach((a,L)=>{let r;if(o==="raglan"){const i=e.panels[L],c=[[i.back/2,!1,i.body],[i.sleeve,i.sleeves,i.sleeves],[i.front,i.body,i.body],[i.sleeve,i.sleeves,i.sleeves],[i.back/2,i.body,!1]],[l,h]=[[],[]];for(const[A,f,O]of c)for(let p=0;p<A;p++)l.push(f&&p===1||O&&p===A-1),h.push(O&&p===A-1);r={slots:Array(a).fill(Q0),made:l,twice:{kbf:h}};const{band:d,from:S}=e.trim,u=L-S;u>=0&&u<d.rows.length&&(r.slots=ks(d,e.frame,u,i).map(A=>e2[A]))}else{r=a===s?H5(a):{slots:Array(a).fill(Q0),made:gs(s,a)};const i=L-e.trim.from;i>=0&&i<e.trim.band.rows.length&&(r.slots=Es(e.trim.band,i,a))}L>=n.top&&x4(r.slots,n,L-n.top),t.push(r),s=a}),t},Ms=1,x4=(e,n,o)=>{const t=e.length,s=n.width,a=r=>r>=0&&r<n.height;a(o)&&(n.front[o].forEach((r,i)=>r!==b1&&(e[t/2-s/2+i]=T5[r])),n.back[o].forEach((r,i)=>i<s/2&&r!==b1&&(e[t-s/2+i]=T5[r])));const L=o-Ms;a(L)&&n.back[L].forEach((r,i)=>i>=s/2&&r!==b1&&(e[i-s/2]=T5[r]))},M4=new Map,v4=(e,n)=>{const o=`${e}${n??""}`;let t=M4.get(o);return t||M4.set(o,t=Object.freeze(n?{slot:e,symbol:n}:{slot:e})),t},F4=(e,n)=>{var o;return(o=e.twice)!=null&&o.kbf[n]?"kbf":"kfb"};class N5{constructor(n,o){c1(this,"specs",[]);c1(this,"charts",[]);c1(this,"run",[]);this.id=n,this.name=o}flush(){if(!this.run.length)return;const n=`${this.id}-${this.charts.length+1}`,o=this.run.map(t=>t.slots.map((s,a)=>{var L,r,i;return v4(s,((L=t.taken)==null?void 0:L[a])??((r=t.made)!=null&&r[a]?"m1":t.twice&&((i=t.made)!=null&&i[a+1])?F4(t,a+1):void 0))}));this.charts.push({id:n,name:this.name,rows:o}),this.specs.push({type:"chart",chart:n,rows:[1,o.length],repeats:1}),this.run=[]}row(n,o){const t=n.slots.length;if(ps(n)&&t===o){this.flush();const s=this.specs[this.specs.length-1];(s==null?void 0:s.type)==="rounds"&&s.slot===n.slots[0]&&!s.sequence?this.specs[this.specs.length-1]={...s,count:s.count+1}:this.specs.push({type:"rounds",count:1,slot:n.slots[0]})}else if(!n.taken&&n.slots.every(s=>s===n.slots[0])){this.flush();const s=[];let a=0;const L=n.made;for(let r=0;r<L.length;r++){const i=n.twice&&L[r+1];if(!L[r]&&!i){a++;continue}a&&s.push({work:"k",times:a}),a=0,i?(s.push({work:F4(n,r+1)}),r++):s.push({work:"m1"})}a&&s.push({work:"k",times:a}),this.specs.push({type:"shaping",slot:n.slots[0],ops:s,to:t})}else this.run.push(n)}push(n){this.flush(),this.specs.push(n)}done(){return this.flush(),this.specs}}const vs=e=>{const n=ge[0].length;let o={count:0,repeats:0,gap:0};for(const t of[2,3,4])for(let s=s4;s<=14;s++){const a=t*(n+s);a%2||(!o.count||Math.abs(a-e*1.25)<Math.abs(o.count-e*1.25))&&(o={count:a,repeats:t,gap:s})}return o},G4=(e,n,o,t=Z0)=>{const s=R5(t),a=g4(e,t),L=n==="raglan"?bs(a)-a.yokeRounds:0,r={...a,yokeRounds:a.yokeRounds+L,bodyRounds:a.bodyRounds-L},{yoke:i,placed:c}=ys(r,n,t),l=new N5(`${o}yoke`,"Yoke");let h=i.neck;for(const P of xs(i,c,n))l.row(P,h),h=P.slots.length;const d=[{type:"castOn",count:i.neck,slot:A0,fabric:"rib",check:"neck"},{type:"join"},{type:"rounds",count:s.neck,slot:A0,sequence:["k","p"],fabric:"rib",markers:[{after:0,place:ms},...(i.lines??[]).map((P,H)=>({after:P,place:K2[H]}))]},{type:"needles",to:"main"},{type:"shortRows",first:Math.round(i.neck*.16),extend:Math.round(i.neck*.05),pairs:3,slot:A0},...l.done()];d[d.length-1]={...d[d.length-1],check:"yoke"};const S=2*r.half+2*r.underarm,u=[],A=c.band?r.bodyRounds-w4:r.bodyRounds,f=i.counts.length;for(let P=0;P<r.bodyRounds;P++){let H=H5(S);x4(H.slots,c,f+P-c.top),P>=A&&(H={slots:Fs(P-A,S,S/2)}),u.push(H)}const O=u[0].slots,p=(P,H)=>({work:H,slots:O.slice(P,P+H)}),B=new N5(`${o}body`,"Body");u.slice(1).forEach(P=>B.row(P,S));const b=[{type:"divide",slot:Q0,segments:[p(0,r.half/2),...i.lines?[{remove:K2[0]}]:[],{hold:"sleeve-right",count:r.held,castOn:r.underarm,...i.lines?{thenRemove:K2[1]}:{}},p(r.half/2+r.underarm,r.half),...i.lines?[{remove:K2[2]}]:[],{hold:"sleeve-left",count:r.held,castOn:r.underarm,...i.lines?{thenRemove:K2[3]}:{}},p(r.half/2+r.underarm+r.half+r.underarm,r.half/2)],check:"body"},...B.done(),{type:"needles",to:"rib"},{type:"rounds",count:s.hem,slot:A0,sequence:["k","p"],fabric:"rib",check:"hem"},{type:"bindOff",slot:A0,fabric:"rib",sequence:["k","p"]}],E=vs(r.cuff),w=r.sleeveRounds-1-r4.length-1,g=(r.upperArm-E.count)/2;if(!Number.isInteger(g)||g<0)throw new Error(`a sleeve of ${r.upperArm} cannot taper to a band of ${E.count}`);const[D,k]=[ye.length,ye[0].length],m=Math.floor((E.count/2-k)/2);if(m<1)throw new Error(`a sleeve's band of ${E.count} has no room for its two felines`);const y=w-C4-D,M=2*(k+m+hs),T=Math.min(g,Math.max(0,(M-E.count)/2));if(T>C4-1)throw new Error(`a sleeve whose band of ${E.count} wants ${T} decreases between its felines and it`);const v=Math.min(6,Math.floor(w/6),y);if(v<ls)throw new Error(`a sleeve of ${r.sleeveRounds} rounds has no room for its felines`);const F=new Set([...p2(g-T,w,v,y+D),...Array.from({length:T},(P,H)=>y+D+H)]);let[N,J]=[r.upperArm,r.upperArm];const $=(P,H,I)=>{const n1=new N5(`${o}${P}`,H);let q=r.upperArm;for(let s1=0;s1<w;s1++){const l1=s1-y,d1=l1>=0&&l1<D,L1=F.has(s1);L1&&(q-=2),l1===0&&(N=q),l1===D-1&&(J=q),d1?n1.row({slots:Gs(l1,q,m,I),...L1?{taken:{1:"k2tog",[q-2]:"ssk"}}:{}},q+(L1?2:0)):L1?n1.push({type:"shaping",slot:Q0,ops:Ve,to:q}):n1.row(H5(q),q)}if(q!==E.count)throw new Error(`a sleeve that tapers to ${q}, not its band's ${E.count}`);return n1.done(),n1},R={"sleeve-right":$("sleeve-right","Right sleeve",!1),"sleeve-left":$("sleeve-left","Left sleeve",!0)},V={"sleeve-right":{id:`${o}cuff-right`,name:"Right cuff band",rows:$4(E.gap,!1)},"sleeve-left":{id:`${o}cuff-left`,name:"Left cuff band",rows:$4(E.gap,!0)}},i1=E.count>r.cuff?{type:"shaping",slot:A0,ops:C3(E.count,r.cuff),to:r.cuff}:E.count<r.cuff?{type:"shaping",slot:A0,ops:Xe(E.count,r.cuff),to:r.cuff}:{type:"rounds",count:1,slot:A0},Q=(P,H)=>{const[I,...n1]=R[P].specs;if(I.type!=="rounds"&&I.type!=="shaping")throw new Error("a sleeve's second round is a round of stitches");return{label:H,piece:P,rounds:[{type:"piece",held:P,before:r.underarm/2,after:r.underarm/2,slot:Q0,check:`${P}:top`},{...I,markers:[{after:0,place:Os(P)}]},...n1,{type:"chart",chart:V[P].id,rows:[1,V[P].rows.length]},i1,{type:"needles",to:"rib"},{type:"rounds",count:s.cuff,slot:A0,sequence:["k","p"],fabric:"rib",check:`${P}:cuff`},{type:"bindOff",slot:A0,fabric:"rib",sequence:["k","p"]}]}},{front:X,back:j,...G}=c;return{sections:[{label:"Yoke",piece:"yoke",rounds:d},{label:"Body",piece:"body",rounds:b},Q("sleeve-left","Left sleeve"),Q("sleeve-right","Right sleeve")],charts:[...l.charts,...B.charts,...R["sleeve-left"].charts,V["sleeve-left"],...R["sleeve-right"].charts,V["sleeve-right"]],checks:{neck:i.neck,yoke:2*r.half+2*r.held,body:S,hem:S,"sleeve-left:top":r.upperArm,"sleeve-left:cuff":r.cuff,"sleeve-right:top":r.upperArm,"sleeve-right:cuff":r.cuff},placed:G,counts:r,cuffBand:{count:E.count,repeats:E.repeats},sleeveFelines:{from:y,count:N,to:J,apart:m},trim:i.trim}},Fs=(e,n,o)=>{const t=t4[e],s=Array(n).fill(e2[t.ground]);if(t.creature===void 0)return s;const a=M5[t.creature],L=a.length,r=Math.floor(n/(L+s4));for(let i=0;i<r;i++){const c=Math.round(o-L/2+i*n/r)-1;for(let l=0;l<L;l++)s[((c+l)%n+n)%n]=e2[a[l]]}return s},Gs=(e,n,o,t)=>{const s=Array(n).fill(Q0),a=ye[e].length;return[...ye[e]].forEach((L,r)=>{L!=="o"&&(s[n/2+o+r]=s[n/2-o-a+r]=e2[L])}),t?s.reverse():s},$4=(e,n)=>{const o=n?a4(ge):ge,t=o[0].length+e,s=n?Math.ceil(e/2):Math.floor(e/2);return r4.map(a=>Array.from({length:t},(L,r)=>v4(e2[a.creature===void 0?a.ground:o[a.creature][r-s]??a.ground])))},n0=(e,n,o,t)=>({slot:e,name:n,code:o,hex:t,source:"library",wool:`jamieson-s-of-shetland-spindrift-${o}`}),U5=(e,n,o)=>({id:e,wool:"jamieson-s-of-shetland-spindrift",name:n,brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",ballMetres:105,ballGrams:25,shades:o}),$s=[U5("tunic","Tunic",[n0("A","Yellow Ochre","230","#c28c36"),n0("B","Poppy","524","#c42c31"),n0("C","Natural White","104","#eae5c6"),n0("D","Scotch Broom","1160","#e2ab3f")]),U5("undyed","Undyed ground",[n0("A","Oatmeal","337","#bfa076"),n0("B","Crimson","525","#af1b2b"),n0("C","White","304","#f1f1e7"),n0("D","Flax","375","#d9b665")]),U5("night","Night",[n0("A","Prussian","726","#373e59"),n0("B","Poppy","524","#c42c31"),n0("C","Natural White","104","#eae5c6"),n0("D","Scotch Broom","1160","#e2ab3f")])],y0=e=>Math.round(e*2)/2,_5=e=>`${e} round${e===1?"":"s"}`,js=(e,n)=>({plan:({finished:o,tension:t,from:s})=>{if(s)throw new Error("a feline jumper can only be planned whole, from the cast-on");const a={stitches:t.stitchesPer10cm/10,rounds:t.roundsPer10cm/10};let L;try{L=G4(o,n,`${e}-`,a)}catch(A){throw new Error(`the bands and the felines are pictures of a set number of stitches, and they can't be laid out on this size at this tension (${A instanceof Error?A.message:String(A)})`)}const{sections:r,charts:i,checks:c,counts:l,placed:h}=L,d=R5(a),S={chestCm:y0(c.body/a.stitches),neckCm:y0(c.neck/a.stitches),yokeDepthCm:y0((l.yokeRounds+d.neck)/a.rounds),bodyLengthCm:y0((l.bodyRounds+d.hem)/a.rounds),upperArmCm:y0(l.upperArm/a.stitches),sleeveLengthCm:y0((l.sleeveRounds+d.cuff)/a.rounds),cuffCm:y0(l.cuff/a.stitches)},u=l.yokeRounds-g4(o,a).yokeRounds;return{sections:r,charts:i,checks:c,finished:S,notes:[`Each feline is drawn afresh for this tension: ${h.width} stitches wide and ${_5(h.height)} tall, about ${y0(h.width/a.stitches)}cm by ${y0(h.height/a.rounds)}cm${h.inYoke>0?`, the top ${_5(h.inYoke)} of it in the yoke`:""}.`,h.band?"The band of small gold creatures goes round the waist.":"The band of small gold creatures round the waist is left out: with it, the felines would have too little room.","The bands at the neck and the cuffs and the small felines on the sleeves are as many stitches and rounds as the pattern's, so they come out larger or smaller as your stitches do.",...u>0?[`The yoke is ${_5(u)} deeper than the size's, so that its four lines can reach the chest, and the body as much shorter.`]:[]]}}}),j4=({id:e,name:n,story:o,construction:t})=>{const s=new Map,a=r=>{let i=s.get(r.id);return i||s.set(r.id,i=G4(r.finished,t,`${e}-${r.id}-`)),i},L=Vn.map(r=>({...r,stitchesPer10cm:Z0.stitches*10,roundsPer10cm:Z0.rounds*10,needlesMm:3,ribNeedlesMm:2.5,get sections(){return a(r).sections},get checks(){return a(r).checks},knitted:()=>a(r)}));return{id:e,name:n,designer:"Sweat Shop, after a Nasca tunic",story:o,credit:"After a tunic with felines, Nasca, 1st to 3rd century, in the Metropolitan Museum of Art, traced from a photograph",pieces:[{id:"yoke",label:"Yoke"},{id:"body",label:"Body"},{id:"sleeve-left",label:"Left sleeve"},{id:"sleeve-right",label:"Right sleeve"}],fitting:js(e,t),slots:["A","B","C","D"],slotRoles:{A:"the ground: the body, yoke and sleeves",B:"the felines' red, the bands' ground and the ribbing",C:"claws, ears, eyes and teeth, and the bands' toes",D:"the bands' creatures and stripes"},rules:{colours:3,float:1/0},tensions:{rib:{stitch:.9}},stitchNotes:{m1:{abbreviation:"M1L",lean:"left",how:"Pick up the bar between the stitches from front to back with the left needle, and knit it through the back of the loop, in the colour the chart shows."},pickUp:{how:"Insert the needle under both legs of the next stitch cast on at the underarm, wrap the yarn and draw a loop through."}},get charts(){return[...s.values()].flatMap(r=>r.charts)},colourways:$s,sizes:L}};var I4=j4({id:"feline-raglan",name:"Nasca Felines, raglan",story:"The two great red felines of a Nasca tunic at the Metropolitan Museum of Art, arms raised and tails curled into hexagonal spirals - the left one on the front, the right one on the back - traced vertex by vertex from a photograph and drawn as large as each size has room for, midway between a deep band of squared spirals round the neck - the hem creatures' tails, alone - and the tunic's hem band of small gold creatures round the waist; the same creatures run round each cuff, and above them two of the tunic's small red felines follow each other round each sleeve, lying across it as they do on its own. Knitted from the neck down as a raglan: the yoke grows at four lines, and each feline rises into it as far as the front is wide enough.",construction:"raglan"}),R4=j4({id:"feline-yoke",name:"Nasca Felines, round yoke",story:"The two great red felines of a Nasca tunic at the Metropolitan Museum of Art, arms raised and tails curled into hexagonal spirals - the left one on the front, the right one on the back - traced vertex by vertex from a photograph and drawn as large as each size has room for, midway between a deep band of squared spirals round the neck - the hem creatures' tails, alone - and the tunic's hem band of small gold creatures round the waist; the same creatures run round each cuff, and above them two of the tunic's small red felines follow each other round each sleeve, lying across it as they do on its own. Knitted from the neck down with a round yoke, as the Wool Week samplers are: the yoke grows in plain rounds to half way down and then goes straight, and each feline rises into that straight half.",construction:"yoke"});const E1=1080,K1=540,P4=e=>e.map(n=>Math.round(n*2**30)/2**30),T4=1e-7,J5=(e,n,o,t)=>{const s=P4(n),a=K1/Math.PI,L=E1/(2*Math.PI);for(let r=0,i=t.length;r<i;r++){const c=e[r*3],l=e[r*3+1],h=e[r*3+2],d=s[6]*c+s[7]*l+s[8]*h,S=Math.asin(d>1?1:d<-1?-1:d),u=Math.atan2(s[3]*c+s[4]*l+s[5]*h,s[0]*c+s[1]*l+s[2]*h);let A=Math.floor((Math.PI/2-S)*a+T4);A>=K1&&(A=K1-1);let f=Math.floor((u+Math.PI)*L+T4);f>=E1&&(f-=E1),t[r]=o[A*E1+f]}return t};var Is=`O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O426L5I5L3S3I2S3LS2L7O623
O321L3O3L4O75L5S2L5SLSL5SI7S7I2S13ISL7O615
O300L6S2L5S5L3S3I6S2L17O52L5S2I2S4LS5I3SI7S7L2S3I2S2I5SI3S10L7O607
O284L2O7LS3I2S3I2SI5SL2S3I4S2I6S6LSI4S10L6O31L4O8SIS4L2S2I5S7I16S21L6S7L3O606
O275L2O4L2S7L9SLS3I20S9L2SL3S13L3O9L4I2SL2S4ILO2L3O4LS8L4O2L2OLS2I19S18L5OL10O618
O266L4SLS19IS3I5SI2S18L10S8L9O9L2SL6S13OLS6L3SI2S9L4SI26S10L2S9IS4L2S4L2O2LS6LO5LO8L9O214L3O363
O266LO2L3SL4S10I12S2I2S5LS6L7S12L10O12LS6IS3L4S4LS3LSISI3S5I4S3I39S4I3SI7S22L2O3LS2L4O2LSI14LO204L2I2LO366
O257L3S3LO7L3S2L6OL3S8LSIS3L3OL5SLS2L2S3I4S15L4O10LIL3S3I96S12LSL3O3LI3S5I15SL3O201LOL3IL2I2L2O17S2LO74L4O10L2SL2O251
O254L2S10LO6L7OL2S5L7SL4O4L4S5I11SI6S2L3O8LSI4S2I105S3L11SI5S3LS6LS3I2SLSLO181L4O2LO3LS2I2LO9I2SI5LOLS2O2LI7LOLI6LO41L3O39S2I9SL2O247
O252LS2LS3I3S6L4O9LO4LO5L8S2I4SI12S3IS4L5O7L2S7IS10I103S2L3S9L2S3L6SI2L2O116LO67L2IL2SLSI2LSI2L3O5L2O2LO5L4IL3O2I6L2O90LI14LO248
O240L3O7L7S3I7S6L2SLO3LS3L6OL3S3I17S9L5O11L2SIL5S14I105S7LS4LO3L2I3L2O105L3I6SLOS3I11O60L2I2SLO2LO8IL2O7I3LI2LO2L2O96L2SI2SI2S6I4O247
O240L2SLO7LS3L2S3I2S2I7S7LO2L4S7L2OL2S13IS5L10O19I123S9LSLO3L2ILO87L4O5LO4I5O2LS2I2SI20O71LO25LO95L7OLS2IS6I7LO240
O253L5SL4SL4S2I4S7L3O2LS9L2S2I2S5LS2L8O26SI128SI7SO90LI2S2I2SLOLS2LO2I4SLI2O5LSI3SI10LO202L2S2I5S4I6O8LO232
O223L3S5LO27L3S10I2SL2SL6O3L4SL3S6IS3L8O24L5I135S4L2O90L2OS2I4S4L3SI9L3O7L3O212IS10I4O4LS4LOL2O228
O228L2S6L3O6L3O10L2S4I5S6OL2O2L14S2I7S3I5S3L2O14L3S6I133SIS3L3O92LO2LSI6SL2S5I11LO229L3SL3O3LI4S2I3S3LO224
O201L6S3L2O13L5S10LO4LS5L3O8L2S5L3SLO4LS6LS9I6SI6SIS4LO7L2S4IS4I137SLS2I2LO96LO3LS2I2SO3L5S2I4SO3LSI3O234LS14LO224
O205LO2L3O26LS4LO4L2S5LO12LO10L2O2L2OL2SLS2L2S2I5S2ISIS3IS3LO9SI145SLS3ISLO6LO98L7S8LO5LS4LSLO228LS3L3O235
O196L3OLS7L2O23L3O3L3O7LOL9O16L5O3S2LS3L2S3I10SO20L5S3LISL5SI127S2I2LOL3O7LO94L10S2ISO9S2IS2I4LO466
O189L3O9L2SL5O14SLO27L8O6LS3LO5L2S4L8S3L4S4I2SILO29LO5S3I131S3LO103L2I3S3I2SL2O8L3OLSISLO235L2S6L2O223
O181LS9LO32L2O49L4S3IS2IS8L2SIL2S2O25L6SI3S6I27S3I93S4I4S5L4SLO98L2S3I3SO236LO15LS9L3O223
O178LS6LS5LO5L2O13L2O36LS8LO9LO2S3IS4I6S11I9O22LOL2S2LS4I125L2S3LSI2L4O4L4O102LSI2O147LI5S2O97S17LO219
O175LS8O2LS2LO3L4O13LS3LO11LSL2O4L2O2L2SL2S2L2O5L2S6LS6L2SL10OL2S2L2OL5OL2OSI4SL2O27L2SI2S5L2S2L2S2LS2IS6I105S5I3L2O8LO250LI7S2L2O92L5S17L3S12L3O202
O172S5LS3OLO3LO4L2S5L2SL2O7LS4LO11L2S3LOLS2LOLS7O14LS4L2SL2O27LO35LSL3OLO2LO13L2SI101S4L2SI5S2IS2L2O3LO239SI15L3O80L7O5L5S39L2O75L2O123
O179LO3LS2LO3LSL2S10LO6L2S3L4S3O7L6S3L2S6O9LO6LS6L2O16L4I2L2O6LO58L2ISI107SL2S5LO235LI13S3L3O82LS59LS2O66LO4LS6L2O2S3L2OL3O108
O183L2O3LSL2S5L2S7L7S10O4LO5LO5LS6LO2LO2L2S3LO5S9L2SL3SLO2LS3I14LO64I106SL5SL2SLO231LS2I7S2L3O57LO21L3S70LO65LSO3LS14LOLS5LO4LO2LO97
O188L4SL4O2L7S15LO4S2LO10S6LO5S8O4LS19I5S3I3S5L2O65I106L5O3LO2LS2LO221LOI9S2L2O79L3S66LS7LO71LS15L4S2LO5L2S5LS2L3O88
O198L2S8L3O41L3S4LO4LSL2S4L3S7ISIS4L2S2I6LO69I97S5I2SLSLOLSLO227S2I6S3L2O78L3S73L2O77L2S2LOL2O5LO16L8O88
O169L8O21L8O64LO4L5O2LO3LO6L2O75LSI87S4L4SIS4L2S6LO224LSI6SL2O81L3S69L3O3L4O200
O166LS13L4S3L2O68L5O108L2I88SL3S4L3SLO2L3O227S3I4SL2O85LS67L2O6L3O68LO12LSLO117
O168S23LO46L6S2L3O5LS13LO9L7O13LO73LI79SIS4LS2LSL5S2LSL2S2L3O223LS4I3S2LO84L3O2S63LO3L4SLO3L2O33LO48L6O112
O167LS24LO27LS5O10LS10LO5S13LO7LS7L2O3L2S7OLS3I6L2O63L2SI76SI2SLSL9O4L8O224LSLS3ISL2O38L4O27LS78LO7L3S9OL2S11L2O14LS5L3OL4O38LS7O110
O166S21L7S3LO17LS2LSL3S2LO13LS5L2O2LO3S12LO6LS8O3LS12LOLS3ISI2S3LO63SI79S3L15O228S6L3O41LSL2O9LO17LS75LOL6S15LS15L2O12LS15LO42LO110
O165LS17L6S8LOLS3L3O3LSLO3LS7LO8S3LO2LS9L2O3LS4L6O8S8O3S3LS11LOL3O3L5O62LO2I79SL9O2LS5LO224LS5IS2LO39LSL8O8LO10LSLO3S74L2S21LS26L2S19O36L2O115
O164LS17O3LS19LOLS5LO2LS7O9LS16LO3S5O12S9LO3L2S10L2O7S4IS2ISO59L2S4I71S3I4SIS2L5O2L3S2LO224S8O41S11LO6S2O5L3O7LS144LO30L5S10L5O102
O163S16LO4LS29LO2S8O12L2S11O4LSL2O12LS10O2L4S10O2LS2L5S2I3S2L3O57LS3L2ISI67SL4S2LS2L2SL2S4LO226L2S9O40S12O7SLO6LS5L3O5S137L3SO30L2S13L2S2OL3S5L3O91
O165L3S10LO4S32O2LS8O14LS8LO3LS2LO13S11LOLS29LISLO56LS3L2OL5S3I64S2L9SL3S4L2O221LS11LO38LS11O4LS4O2LS3L2S9LO3L4S53L5S77O11L2O20LS15L2OLS8L3O90
LS3L2O163S5L4O8L7S33LO15S3O8S6LO10LS12LO2S28L3S2OLS3L2O47L5O3L5SI64S2LSL2S2L4OL2S2LS3L3O220L6S6LO35LS12O4S6O3L3S16LOLS53LS82LO8LS2L2O3L3S2L4OLS2L3S29L3O87L
S6LO61LS2L2O97L2O14L3S37LO23LS10O12L2OL2S6L2S37LSLO55LOL4I61S2L2SL10O3LS7LO40LO182LO2LS7O31LS16LO3S6L6O2S12O3S34L6S99LO5LS16L2S41LO80LS3
O61L6S5L2S2L7O102LS10L3S28LO22LS10LO10LS49LS2LSLOL3O45L4O5L2I2SI55SL2S2LSL2O2L7O3LS4LISO138LSL2OL2O2S2LOL2O73L2S8LO28L2S16O4LS12LS10LOSOLS45L2S83LS9L2OLS61L7S13L2O58L2O2
O58L3S22L2O2L6O63LO45L3S25L3O18S12LO9L2S4LS22L2S12I2S2L2S3L2S6LO43L4S2L2OL2SI57S4L10O9L3OL2O132L6S2LOLSL2S2L3S5L2O83LO25S16O5S23LSLO2S126L2S100LO60
O53L3S40L7O45LOLO4LS2LO30L4S8L2S32L2O13LS12L2O16L6S3LS5L2S5LO2LS9I6S7L5OS2LO38SL4O2L6I63SL4OLS2I6L3OLO125LO7L2SLOS4L2S8L8O84S3LO21LS15LO3LS26L2S102L6S17LS103LO32LO27
O51LS61L2O29L3SL5OLS4LO5SLO4L5O12LS43L2S3O8L2O5LS9LO21L4O4L2O2LO2L3O5L2S10I5S4L2S5L3O37LSL3S2L2O2L3I71S7L4O124L4OLOL4S3LS4LS2L2S6L4O6L3O80LSL5O15LS16LO3S40LS7L3S16LS40LS5L25SL2S2L13S25L2S36LS37LO23L2S2LO3LS6L11O11
O50LS70L2O12L3O2L7OL2S11LO2LS2O3S8LO11LS29LS9L3O12S4LO3LO3L2S4L2SL2O15LS8LO6LO4LO3L2OLS21L6O39L6O3LSI46S4I3SI2S7I9SL5O125L7SL2S8LSL6S2L11SL2S2L3O47L2O33S10L3O9LS13LO3LS44L4SL2S35L2SL2S28L8S2L2S5LSL18S22L5S36L3S8L3S25LSLOL2S11L5S2LO6LS21L3O4
O49LS51LS3L2S2LS3L2S2LS6L2O7S5L7SL2S36LO13LS19LO2L3S10O8L2S7LO5LS9LO3LSLO10L2S8LO8L2O3LO3LS19LSL6O47SLSI44SLSL5SI5S2I2SL3SL2S2L3O123LO3L5SL4SLSL3SL2S4L16SL2SL2S3L3SL6O36S5O32LS12L2O7LS12LO4L4O2L4S25LS13L6S5LS28L8SL4S8LSL2S3LSL2SL5SL2S8L14SLS25L5S3L2S30L2SL11S28L2S20L2O6S25LO
SL2O38L5S54L2SL7SL2S3L2S2L2S7L8S2L4S47L2S2L2O3LS12L2O5L4O2LOL5OL2O3L2O2L4S6LO3L2OS9O3S4LO9S10LO6LO7L3O3S16L4O50LS2I44LI3SL5SL17O123L5O3LS13LS8L26S10LO33L4O10L3O12L4O4LS17LO6S11LO5L4SLO3S35LSLSL6S3LS2LSL2S20L17SL3S2LSL3S5LSL4SL4SL3S2L16S3LSL2SLSLS13LSL5S2L3S28L3S4L15S3LSL6S12L3S10LS11L5S27
S4L2O35S14LS2L3S37L7SL6S3L2SLS14L6S9LSL10SLS35LO2L6O8LS5L2SLO22LSL3O7LS9LOS6LO6S9L4O18LO3LS17L3O41LS3L3SI6S3I34SLSI2S2I2S2L12O130L9S2L2SL2S5L38S11LO16L7O17LO2S2L2O3L2S3L2S5LOLS7LS15LO2LS13LO2LS7LO2S2LS28L5SL4SL3SL5S3L3SL2S3LS9L23S10L7S3LS2L22S12LS8L5S3L4S33LS5L7S4L6S2L6S4L5SL4S2L6S46
S7L2O33L2S8L4SL2S16L3SL3S5L16S2L2S2L2SL10S11L7S5LS2L14SL3S28LO19L7S4LO18LS4L3O4LS18O4L2OS11O16LS4LO5LS18L2O39LSL4S3I46L2S6O3L2O132LO6LOLS6L51SLS7L2O14LS5LO11L2S7L6S54LO4S7LOLS2LS21L6SL3S9L2S3L2S2LS6L4S2L28S5LS2L3S3LS5L5S2L20S7L3S3LS2LS3L4S3L4S12LS2L4SLS15L5SL2SL2SL11S2L9S4L12SL4S2L2S34LS5
S11L2O32L2S4LS21L30SL10S5L4SL3SL21SL2SL2SL12S26L2O9L3S2LO5LS14L2O4L5O2LSO2S3LOLS21O4L2S13LO13LS5LOL4OLS18L2SL4O32LS3L4S3I43SL2SL4O144L4S2LS3L2S2L50S11L2O10L8O7L2S6L7S57O5LS6LOL3S21L6SLS9L2SLS5L3SLS7L3SL15S2L6S5LS4LS15L28S6L2S2L3SLSL2S2L15S6LSL4S16LSL2S2LS2LSL2S2L15S2LS11L5SL2SLS40LS5L
S14LO33S7L3SL5S3L7SL55S4L37S42L4S34O3S22LO3S16O12LS5LO8S15I5S3L2O31S11I29S6I11S2L2O144L3S8L60S8O9L3O9L3S3L2SL5SL2SL12S43LO4LS9L6S19L7S7L4S2LSLS4L2SLSL2S6L15SL12S2L2SL5S3LS5LS3LS2L25S15L2SL6S5L8S3L2S4L2S2L3S8L5S4L11SL2S3L5S7L2S2LS4L3S14L3SLSLS27LS4
S15O3L2O29L9SL61SL9S2L39S2L4S5L3S30LO2S34L2S24LS6LS9LO27S18I3SLS4O28LSL3S7I27S3I8S3L3SL4O144L3S6L67SL2SLO8L5O6LS4L2S2L19S13LS14LS15LO6S11LS5L6S5L3SL10SL6SLS4L2SL2S4L4S3LS3L8SL11SL21S2L8SL29SL5SLSL4SL7SL5S2L4S4LS6L5S13L7S2L2SL9S4L6SL4SL18S40LSLS
S15LO2S7O27L2OL8SL2S3L20S2L40SL52S31L3S33LS34L2S5LO27S26LSL3S2LO25LS3L2S4I24S4I4S2L3SL9O144S9L48O2L19S2L3O9L33SL12S2L4S3L2S5L11SL8O5LS12L2S5L14SL15S2L3S5L3S2LS2LS4L3S2L5S3L11SL2S11L3S2LS4L36S5LS10L11S4L2S4LS2L2S6LSL4S10L8S2L11S2L3S5L4S3L2SL9S9LS18LS20
S2L3S11LOLS8LO17L3O7L5S2LS8L15SLSL42S2L2SL2S3L42S2L5S90L4S3LOL2O28LS16L3OS6LS5L3O24S5IS6I29SL9SL5O36LO18LO87L2SL2S4L52O6L16O4L2O5L56S2L14S2L3O2LO4LS15L2S9L24SL5S3LS4LS2LSLSL3S5L2SL14SLS12LS2L4S4L39S2L2S11L8SLS3L3SLS5L3S8L7S11L12S2L2SL3S4L6S3L3S6L2S29LS7L2S12
L2OLS25LO10L3S5LO6L2S8L21SL52SL51S2LS2LS84LO4L2O29S18LSLO3L5S5L2O26L3S2LSIS4I23S5I6LOL2SL2O37L3S2LO7L2OL2OL2S5O84L3S6LSL53O10L6O6L6OL55S3L17S2L4SL4S2LS12L2SL2SL2S2L25SL10S3L2S3L2S3L2S2LSL2S2L3SLSL5SL9SLS11LSL43SL2S9L7S5L2S2L4S11L2S2L11S6L18S6L4SL2S49LS14
LO3S18LS2L2SLO8L2S25L20S3L31SL79S71L2OLS7LOL4OL2O29LS16LO8LS4L4O27LSL6SI24S2I4SL5OL4O38LS6LO3SL2S2L2S9LO81LSLS5L2SL19O2L35O17L64S3L34S7L47SL4S2L2S2L17SL2SL17SL2SL3S2L3SL42S2L4S11L2S2L2S4L3SL5S5L8S9L4S6L12SLSLS2L14S35LS2LS21
SLO3L3O3LS10LOLO11L2S2LS19LS2L13S2L48S2L9S2LS5L54S2LS69LO2L2S2LO3S2LOLO21LO8L2S18LO6L2S3LO32L2S5I22S2LI4SLO47L3O3LSLOLS18LSLO78L5S3L21O10L28O15L64S2L40S2L40SL7SL7S2L4SL19S3L16S3L54SLS7LS9L4SL2SLS4L3S3LS3L3S9L2S7L21S2L2S4L8S20LS5LS2LS25
LO11LS10O17LS8L2S2LS2LSL3SL59S4LSL4SL3SL6S2L3S3LS2L40S85LO2LS6L2O17LS4L2S25O8L3O33S4LS2I25SLO2LO53LS24LO77L4S6L18O12L28O7LO8L59S2LS2L84SL22SL89S2LSLS12LS6L2SL2S7L2S3LS2L5SLSLS2LSL2SLS3L4SL9SL16SLSL6S12LSL2S8L2S2L3S24
O13L4S3L2O18LS8L2SL4OLSLS2L60S4L8SL12SL7S2L37S84O3S10LO13LS34L3O40LS2L4SI25SLO50L5S6IS2IS4I3SI2S3L2O76L4S3L2SL20O10L31O5L5O6L57SL115SL87SLS4LS2LS15LS9LS3L13S2LSLS4L2S6L21SLS6L2S9LS15L3S2L2S7LS6L5S4L2O
O18L4O21L3O3LOLO4LS5L135SLS77LO4S13LO11S6L4OL2OS23LO40SL2S2LS2I22L2SL2O55LS4LS6I7SL2O76L6S3L23O9L32O6L281S2L3S4LS4L2SLS13L13S10L4S3L19S4LS13L3SL3S14L3S18LO7
O57L145S57LS10LS3L2O5S8L2S3LO26LS22LO40LSLS3I23L4O56S4LS8LS3LO78LSL5S5L21O8L37O6L298SLS8L9S2LSL3S5LS6LSL17SL2S10LS8L6SL5SL2S6L3S11LS6LSO5
O57L33S2L4S5L2SL98S2L3S52L7S3LO9S9LO3LS5LO23L3S8L2S9LSO39LS4I21S2L3S2O54L4OL2S7L4O79L4OL2S2L24O7L345S8LS2L3S8L3S4LS6L7SL5S2L3SLSL2S5L2SLS20L2S20LS11O4
O24LSL5O22L4S3L26S5L8S2L2S3L98S59LSL3O15S3LO9L2O7L2OL2O15S9O3LS6L3O39S6I16SL6S2O64L5O79L9S3L21O9L346SL2S6L9S11L2SL4SLS7LS2L3SL3SLS7LS5LS9L2S6L3S16LS15O4
O30L3O14L2O2LS5L27S5L72SL52S53LO15L2O20L2O18L2S8LO4L3S2O42LSL2SI14S2L8O149L2S2L2SLS6L17O9L353S4LSL2S2L2SL4SL6SL3SL7SL4SL3S3L3S10LS2L11S2L9S33LO2
O46L2SLS4L28S4L129S48L3O23L3S2O33L5S6LO4L2O44LSI14S4IL4O147L5S3LS8L16O10L350SL3S2LS7L2S6L9SL17S4L2S8L6SL11S3L3S20LS2LS5L2S6LO
O44L2SL2S3L25SL4SL10S4L9S2LSL50SL55S45L2O25LS3LO13L5O7LO13L2S6LO48LS3I2SI14L3O146L4SLS7LS4L16O11L356S2LS13L3SL4S2LSL14S7LS3L11S5LO4L6S28L2O4L4O2
O43LSLSL2SL4S2L35SLSL12S4LS2L42SL63S41LO28LO9LS2O3LS9L2S3L2O14L4SLO49L3I16L2SO105L2O36L5S2L5S3L2S2L17O12L356SL2SL2S9L2S2L8SL2SL2S6L2SL3S2L2S2L11S6LO3LSL2S2L3S10LS12L3O13
O42LS2LSL30S2L3S2L14S2L9S3LSL107S9LSL2S25LO39LSLO4LS15LO21LO47S4I7LSISI2L4O142L5S4L6SL21O13L354SL2S2L2SL5S5LSL11SL4SL3S2L2S4L9O2L2OS5L3O3L2SL5S7L2SL2SL5S2L4O16
O42LS6LS2L24SL2SL2S2L10S7L12S6L6SL108SLS22LO48S17LO19L2O47L2S2I4L6SL5O142L4S2L2S2L3SL2SL19O14L345SL12SL10S2L2SL16S2L2SLS5L2SLO10LSL4O6SL2S2LS3L2SL4S2L10O20
O43L4SL11S2L2SL9SL5SLS2L4O3L4SL6S3L13S4L112S8LS3LS11LO48LS18L2O67L2S4LOL3SI2L4O143L8S2L26O14L353S2L20SL2S2L7SL2S11L3O11L4O7LSLS4L7SL6S3L3O22
O45L14S2L17S4L3O3L5SLO6L2S2L2S16L114S9LS9LO49LS22L3O64LOLO2LS4L2OLSLO143L6S2L29O12L385S2L2SLS3LS2L7O13LO7L2S5L5S4L6S2L2O25
O45L12S5L2S3L2S3L7S2L2O3L6S3LO7L3S7I2S3LS3IS2L115SLS13LO51S23LO4LO67L4SLILO124L2O19L5S2LSL29O12L13O7L363SL6S2L8O20L3S7L7O5L2SLO28
O38L2S2LO3L6OL4S4L8SL9S2LO3L3S3L2SLO13LSL4SLS4L2S3L118S12LO51LS22LO14SLO57L3S3O125L2O19L4S6L30O12L6O16L374O21LSLS3L5O3LO10LO29
O40L2O6L2O4LS5L21O4L3S2LO25LI2LOLS3LSL6SL110SLS7LSLO52S22LO13LS2LO209L40O30L323SL52O20LS5LO50
O54LS2L4SL17O6L2SO34LS3L3S2L3S2L113SL2SL3O51S24O12LS4LO206L36O2L2O20L5O4L363O8L4SL5O16L3SL5O50
O54LS3L2SL13S2L2O47LIS2LS3L2S2L119O50LS24LO11LS4L2O208L13O2L22O16L356O27L6OL4O15L4SL4O3L2O46
O54L4O2L4OL12S2LO46L2SL5OLSIL118O49S2LS21L6O7LS4L4O206L11O6L18O19L354O30LO23L3S3L3O3L2O47
O62LO5L7S2LO50L3O2LO2SL2S2L4SL115O44L2S8LS19LO3LS8L4O173L6O26L9O8L16O17L2O2L346SL6O53L4S2L4O53
O67L6SL3O4LO49L2O3LOLS4L118O46L2S5LSLS15L8S10L3O166L2O3LSL3O31L4O10L16O16LO6L275SL7SL22SL6S2L2SL25SL5O53L6S2L3O54
O67L7O5L3O49L4OLO2LS3L119O47LS6L2S11L11S13LO165LO3LS2L2O47L15O23L278SL2SL4SL2SL12S4L5SL30SL5O51L8S2L7O51
O66L6O4L7O49L3OL2O2LS2L2SL117O47S2L7S9L12S11L3O166L2OLSL9O36L2O4L14O4L2O9L3O5L280S2L6SL57O52L8S2L2SL5O51
O64L7O5L4O54L2O4L2S2LS2L116O2L4O41LSLSL3S7L4S3L11S11L3O165LOL4S2L5O34L3O6L12O6LO8L6O3L284S2L58O53L4SL4SL5SL2O52
O63LSL3O66L2O3LO2L132O36L3S3L10SL2S2L12S8L5O166L4SL6O32L6O7L11O15L291S2L13SL44O53L10S2L4S2L3O51
O60L3SL2O69LOLO5L6SL126O26LO7L34S8L2O167L2OL8O32L8O6L10O15L291S2L58O54L5SLSLS2L11O50
O59S3L2O78LOL4S3L126O23L3O7L34S2LS4L5O167L8O33L7O7L6O19L264SL22SL40SL8S2LSL3SL5O54L7S2L4S2L2SL2OL2O50
O54L8O78L2O3L3SLSL129O29L39S3L7O163LOLOL9O30L6O4L4OL4O20L330SLSL2SL6SL5O56L4S4L8SL2O54
O52LSLOL2O83L2O2L139O24L41S2LSL6O164LO2L9O30L4OL2OL4O2L4O21L266SL78O58L4SL10SL2O55
O51L3O88L2O3L145O14L45S2L8OLO152L7O3L11O30L3OL2O3L2O27L271SL5SL65O6LO53L19O12LO41
O46L4O99L2SL141O10L51SL9OLO148L9O2L11O30L4O5LO18LO5L274SL4SL66O6L2O53L4S2L13O54
O45L2O102L144O8L66O147L9O6L9O28L4O10LO9L6O3L351O57L5SL8O59
O150L143O9L62O2L2O142L12O4LO4L8O28L6O3L5O5L283SL3SL76O2LO3L4O7L2O38L7S2L4O60
O39L2O100L3O5L4OLS2L136O10L57O3L5O142L11O10L9O26L16O2L156SL2S2LS2L8SL2S2L189OL2O3L5O7LO39L3SL7O61
O35LO2L2O102L2O5L3OL140O10L56O2L11O138L12O9L9O21L171SL3SLS9LS8L3SL2S2L199O4L2O39L12O60
O34LO108LO9L46SL93O2L2O6L70O139L10O4L15O15L175SL3S18L4SL3S3L200O2L4O38L9O63
O144LO8LOL2SL21SL19S4L90O3LO7L68O139L11O5L18O9L169SL6S2L3S16L9SL75SL126O3L4O38L8O42LO21
O156L44S8L87O9L68O139L10O7L17O9L142S2L20SLS3L2SL8S18L2S2L3S2L5S3L7S3LS3L51S2L128OL5O39L6O65
O16LO139L5SL25SL13S10L84O9L69O136L10O7L19O8L137SL4S2L22S11LS13LS3L2S6L2S8LS4L2S3LS3L59SLSLSL120OL4O40L6O65
O9L2O145L5SL39S4LS5LSL85O6L67O138L7O8L19O9L134SL2SL29S4LS23LS17L2S5L2S2L60SL3SL122O2L5O39L5O66
O157L4SL39S3LS9L3SL2SL5SL71O3LO2L65O2L2O156L13O9L131S4L2SLS2L2SL8S5L9S5LS3L3S3LS8L2S29L2S2LS2L4S2L58SL118O4L4O39L4O67
O157L9SL33S3L2S4L3SL2S4L6SL71OL2OL63O6L2O155L17O4L134S7LSLS6LS5LS6LSL3S6LSLS16LS30L3S4L2S2L31SL9SL11SL2SL2SL119O5L3O40LO69
O155LO5L7SL31S2L2S4LS8L2S3L140O7L3O154L16O3L116SL13SL5S5L5S3L2S20LS6L2S5L2SLS13L2S15LS11L4S2LS2L26S2L21SL3S2L121O5L5O109
O156L4OLO3L36SL3S2LS15L4SLSL113OL17O7L3O154L5O15L118SL4SL9S7L3S6LSLS18LS4L4S7L2S13L3S32L41SL6SL8SL2SL119O5L5O36LO72
O158L6O2L34S2L3S2LS17L4SLS3L106O27L3O154LO19L119SL4SL3SL7S8LS2L2S22LS3LS2L2S8LS14LS10L2S8LS17L31S10L6SL3S2L50SL71O5L5O35LO73
O160L5O3L35S23L5SL2SL103O28L3OL2O169L113SL4S4L11SL2SLS3LS5L5S4LS17LS3LS3LS23LS9LS14LS16L17S3L4S2LS11L61SL72O5L6O108
O162L3O5L31S8L2S2LS14L6SL103O11L4O13L6O163LO4L113S3L2S10L3SLS2LS12LS3L2S2L2S21LS70LS4L5SL2S2L7SL9S4LS5L3S3L49S4L70O5L7O107
O163L5O3L30S7L2S19L2S5L98O6L5O7L2O11L14O156L114SL4S17LS2L2S2LS9LS28L3S23L4S22LS2LS15L4S4L6SL9SL5SL8S2LS8L9SL37S5L71O5L3O111
O165L4O3L32S3LS6LS3LS3LS4LS8L97O4L10O17L14O152LO4L113S22L2SL8S35L2S6LS17L2S3L4S17L2SL2S13L4S2L2SL12SL2S3L6S3L2S7L11SL4SL7SL28SLSL74O5L3O111
O168LO3L32SL3S6LSL2S6L3S8LSL95O2L13O17L16O146L120S26L6SL2S8L2S25LS24L3S3L2S14L2SL3S2L6S9L2S3L2SL12SL2SL9S10LSL2SL2SL2SL4SLSL3S2L30S3LS2LS3L2SL65O6L2O112
O166L2O5L31S4LS2L2S6L7S2LSL2S5L93O2L9O2LO19L16O147L115S15LS16L6S10L2S10LS13LS24L8S13L3SL3S4L4SL4S4L3SL3SL4SL4SL6SL5SLS2LS9L3S2L14SL22SL9S12LSL64O7L2O112
O166L6OL7S4L20S2LS3L11S6LS4L2SL2S4L2SL86OL11O20L16O2LO146L114S32L7S9LS2L2S14LS31L7S13L3S2L2SL2SL10S21L15SL2S4L4SL19SL3S3L11SL9SLS8LSLS6L2SL60O8L2O112
O167L3OLOL10S4L19S7L4S9LS5LSL3S8L83O2L15O29L3OL4O150L108S2LS30L4S3L2S7L3S20L2SL2S20L2SL4S12LSL11SL2S2L2S9LS7LS6L2S4L15S11L13S10L3S3L12S9LS11L2SL60O9L2O112
O168L3OL10S6L17S2L2S3LS11L2S14LS3L83O2L15O29L2O3L3O153L99S2LS16L6S15LS7L2S3LSL3S2L2S21LS21L5S2LS9LSL21S4L8S2LS2L2S2L3S4LSL8S2L3SLS9LSL5SL3SL2SLS6LS5L12S5L2S8LS8L60O10L3O111
O168L13S4L2SL22SL3S9LS21L100O2LO9L2O20L2O153L38SL64S2LS9L3O3L2S26L2S4L3O4LO2LS8LS6LS23L2S12LS3L21S8L7SL8S5L2SL10SL2S3L15SL6S5LS5L2SLSLS8LSL3SL2S4L3S7L60O11L4O110
O168L14SLS4L26S3LS3LS15LS8L100O3LO7LO177L98O2L2S9LO6LS29L6O10LS13L2S24L2S3LS5L4SL10S3LS4L4S6L2S8L9S7L10S2L8S4L2SL11SL2SL2SL3SLS10L4SLS2LS16LS2L57O11L2O3LO109
O168L11SL3S3L24S4L3S26LSL102O4LO4LO2LO176L96O4L5S3LO9L2S15LS10L5O12LS10L2S39L2S3L8S9LS10L2S6L7S9L17S4L29S6LSL6SL2S8LS4LS7L58O12LO23LO89
O168L13S5L28S24LS4LSLS2L101O7LOL2O177L94O9LS3LO8L2S27L3O14S52LS2L2S3L4S22LS3LS2L5S12L6SL6S7L5SL3S3L10SL2S2L2S3L4S2LS5L2S5LS6LS4L5SL55O36LO90
O168L9S8L21SL5S3L2S3LSL2S14LS6LSL71OL25O3L9O181L41O3L48O9LS6LO2LO4S29LO15L3S53L2S3L5S6L2S12L11S15LS2LS8L9S5LS8L3S2L2S5L7S2LS3LSL3SLS9L3S9L53O129
O168L9S5L20SL10SL4SLS2LS5LS9LS5LS2L92O6L2OL7O181L41O4L2OL45O11LS2L10S4L2S22LO11LS59LS2L2S3L2S7L3S9L12S2LS9L14S2L2S2L15S10L2SLSL2S7LS20L2S10L11S3L38O15L2O16LO96
O168L9SL35SL5S8LS7L4S5LS3L90O6L7O185L41O8L44O12L3O8L12S2L2S12LO12LS67LS3L3S10L6SL3SL2S16L21S3L6S2L4SL2S36L4S11L12S3LS2L34O16L3O14LO97
O168L8S2L12SL22S3L4S6L4S2LS4LS10L88O6L5O189L41O8L42O14LO13L16S9LO10S2LS63LS9L3S6L11S16L2S2L3S2L23S3LS3L8S15L4S10L4S12L15S2L36O17L4O111
O168L8S2L12SL24S2L4S5L5S10L2S5L85O9L4O190L29O4L9O8L40O31L17S7LO10LS55L2S2L2S18LS2L14SLSLS20LS2L4SL13S3L6S4L2S8LS6L2S12LS7LS6L54O18L6O4LO104
O168L9S4L6SLS2L11S5L8S3L2S5L6S10LS2L3SL3SL78O12L3O191L26O9L8O8L30S5L4O33L17S2LS3LO10S20IS29L3S28L2SLS7L13S7L2S7L2SL2SL4SL15S10LS3L2S6LS22LS7L9SL43O19L10O105
O167L12SL4S3LS5L8SL2SL12SL2S3L8S11LS3LSL81O186L11OL3O5L17OL8O10L10O8L37O34L7SL12S2LO11S50L4S16LS12LS12L4SL6S2L21SLS7LSL3S5LS2L10SL5S30L2SL7SL42O19L12O104
O167L10SL2S5L3S2LS2L7SLS3L10S3L2S2LS20LS2L6SL75O184L38O7L2O12L10O11L32O38L7SL13O11LS45LS6LS18LS6L3S3L7S5L2SL32S3L2S5LS3L10SL4SL4S32L2S2LS2LS3L3SL28O2L6O18L15O104
O166L13SL3SL3S2L2S4L2S3LS2L2SL8S30L84O185L36O18LO4L10O11L31O40L19O13LS42L2S9L2S4L2S8L10S3L3S8L2S5L8S4L3S5LS2L8S2L21S2L9S32L40O5LO21L10O109
O167L15SL2S4L3S10L8SL3S3L2S3L6S20L79O187L36O16L2O5L10O12L28O42L19O14S41L2S15L3S2L12S12L6S2L13S17L3S9L3S2LS2L5S5L3SLS34L40O27L2O2LO2L4O110
O167L14SL2S2LS10LSLSL11SL2S2LSL6SL4S18L80O186L36O16L2O7L9O13L27O41L15S2L3O12LS2LS8I2S30L2S9L16S8L2SI2L22SL4S23LS20L4SLS33L40O29L2O6L2O110
O167L13S2L5SLS3LSL7S2LSLS2L2S2L2S9LS25L79O185L36O17L2O9L11O10L26O13L9O19L21O11LSO3S8IS39L14S2L2S2LS2LSL19S2L3S13LS22L3S10L3S2L4S25LS6L40O31L2O118
O168L18SL2S3L7S5L3S11LSL3SLS22L78O189L28SL4O31L10O10L27O10L13O16L6S2L15O11LO3LS47L20S2LS2L11SLS12L4SLS6LS2LS12LS3LS29L7S19L41O31LO119
O168L15S6L5SL3SIS4L2S4LS2L3S2L9S21L72O194L24S3L3O23LO13L10O7L34O2L18O10L6S4L16O16S46L14S2LS2LS3L5S4LS19L4S2L4S14L6S28L6S2L2S5L2SL2S4LSL43O34LO116
O167L9SL5S2LS2LS2L3SL4SIS4L3S2L7SL10SL2S19L73O192L25SL2O22L5O13L11O5L14O6L4O6L40SL3SL16O9L3O2LS46L4S5L2SLSLS2LS2L11S27L2S7L3S2L9S7LS2LS17L2S7L8SL3S2L21O3L23O31L4O116
O167L14SL8S4L4SISLSL12SL9S3LS21L68O196L28O23L4O16L10O3L13O8L2O6L42SLSL2S2L6S2L4SL2O7LS41LS8L3S9L2S2L2S2L11S36LS4L2S9LS3L3S19LS8L7S3L3SL2SL18O5L20O33L5O115
O168L5SL14SL2SL2SLSLSIS3L8S2LSL10S25L68O195L28O24L4O16L5O4L2O3L9O2LO8L22S2L6SL24SLS2L4S6LO9LS38LSL2SLS19L15S79L2S20L23O5L19O35L5O115
O168L5SL10S6L2SL6S3L8S4L11S23L70O195L17S2L8O8L2O15L4O18L3O10L8O10L17S4L3SLS2LS2L17SL5SL4SL5S5O12LS50LS3L5SL14S50IS20LS2L3S4LS10L3SL4S3L2S2L16O7L6O2L10O37L6O114
O169L4S2L8S2L6SLSL5SL2S2L21S22L70O195L18S3L6O9L2O15L4O19LSLO10L8O9LOL11S8LS7L3SL17S3L12S5O12S3L2S38LSL13S3L8S50I2S5LS3LS2L2S30L3SL6SL3S2L17O6L4O8L6O38L6O114
O169L4S3L7S2L4S2L2SL4S2LS2LSL2SL5SL6SL6S2L2S17L62O2L2OLO196L18S6L3O26L3O20L4O10L7O9LOL10SLS14L2S3L16S2L6S2L4SL4SLO13S39LS3L10S2LS2L7S3LS38I3S9L8SL9SLS19LS9L4S3L21O8LO10L7O37L5O115
O169L5S2L6SL3SL2SL8SLS3LSL2SLS2LSL19S17L61OL3O198L10S3L4S7L4O48L2O12L9O10L9S2L2S17L15S2L2SLSL7SL6O14LS2IS5LS31L10S2L2S2L2SL7S45L4S4LS4L2S4L9SLS15L2S10L3S2L18O23L8O35L6O115
O171L3S3L16SL3SL3SL6S2LSL4SL14S20L59O2L3O198L19SL6O48L3O13L9O6L14SLS11L10SL12S3LSL10SL2O15LS9LS29L15SL3SL8S33I2S5LSL3S8LS9L3S2L5S3L2S8LSL2S12L2SL19O22L10O34L5O116
O171L3S4L14SL7S2L2SL2SL2S2L2SL11S2LSL2S2LS13LS2L59O3LO199L18SL6O41LO4L5O12LO2L3O2L3O8L13SLS2LS5L2SL25SL6SL2SL3SLO14LS9L2S27L4SL4SL2SL18S28I2S6L3S13L4SLSLS3LS4L4S2L2S10L2S3LS7L2S2LSL18O21L11O32L5O117
O173LS5L10SL9S3L7SL7SL4SL3SLS19L64O202L13S5L5SLO39L9O17L7OLO9L14SL2S4L16S6L6SL6S3LSL5O14LS7L6S24L3S3LS2LSLSL4SL5SL7S28IS2L2S23L8SL2S5L6S9LS4LS9L25O19LOL9O30L6O117
O173LSLS3L16SL12S2L19S3L2S13L64O202L12S3L8O43L6O20L5O12L16S6L11S4L2S4L12SL11O12LS11L4S22L2S3L2SL2SL8SLS2L2SL6S25IS6LS7LS15LSL7SL4S2L5S6LSLS10LSL4SL4S2L17O3L5OLO13L7O29L7O117
O173L4S3L28S2LS3L14SL4S5L3S2L2S2L63O203L5OL16O32L3O11L5O19L4O13L18S2L9SLS3LS2LSL6SL8S6LS2L6O11S5L7S2LS27L2SLS2L9SL2S3L6S26LS4L4S7L2S9LS2L4S3L3S2LS3L7SL2S3LS4L11SL3SL21OL9O12L8O22LO3L9O117
O174LS7L16S3LSL2S3LS6L3SL12S12LS3L65O209L11OLO15L6O2L16O10L2O22L2O15L8OL10OL9S14LS2L6S5L2S2L7O7L4SL4S5L2S2L3S32L10SL3SL2S5L4S17LS3LS11IS2L2S8LSL4S4L5S4L11S6L4SL40O14L9O22LOL10O118
O174L4S4L9SLSL2S4L2SL2S3L2S2LS6L7SL7S8L2S3L65O209L4O18L29O55L4O5L6O6L2S18L2S4L4S3L4S2L20SL5S2L3SL2S21LS7L5SL16SL7SLS4IS4IS9IS12LS24LS3L2SL7S7L4SL38O16L9O21L13O118
O175L4S5L13S2L2SL4S3L2SL2S5L7SL6S4L2S2L70O211L2O17L30O52LO13L2OLO7LS20LS3L4S4L3S3L13SL3S2L3S2L2SL2SL2S26LS2L18S3L2SL5S2LSLS4L2S6IS5L3S12L2S19L2S3L11S2LS2LS2L4SL7SL2SL26O18L8O20L14O118
O176LS7L7S2L3S2L3S2L3S4LSL2S4L5OL5SL3SL2S4L72O211LO14L11S4L12SL4S2O75L3S25L4SL2S5LS4L11S3L3S9LS18LS7LS2L20S4LS3L2SLS2L4S26L2SL2S2LSL3SL2SL2SLS6L2S5L8SLS4L16SL24O20L8O20L14O118
O177LS6L3S3LS4LS5LS2L3S2LSL2S2LS2L3SL7SLS7L3SL70O210L3O11L6S4LS10L2S2L2S2L4S4O38L2OLO27LO4L3S26L6S4L2SL3S3L12S4L13S9L2S4L7SL23S6LS2L2IS5L3S7LS6LS4LS2LS10LSLS7L3S2L3S4LSL6S3LSL16SL24O20L9O10L21OLO119
O178L2S4L2S3LS3L4S4L6S2LS4L8SL4S9L74O211L11OL7S12LS4L11S5O40L6O18L5O5L3S20LS5L6S3LS2L6S4LS3L2S7LS2L8S9L3S2L4S2L2SL17SL11S9L5S47LS4LS6L2SL2SL45O21L8O10L18OLO2L2O119
O178SL2S2L2S8L4SL4SL5S7L7SL4S4LS2L76O211L13S2L2S13L5S2L2SL2S9LO64L4O7L2S26LS2L6S4L4S27L2S13LSL29SL6SLS31LS32LS8L50O21L4O13L14OL4OLO123
O178L7S6L2S2L15S6L4SLS2L3S2L2S5L71O213L10S3LS15L4S18LO75LS31LSL6S2L3S28L2S4L9S3L10SL26SLS10LSL2S4LS7LS9L3S10LS14LS7L20SL29O20LO14L6O6L4O130
O182L9S5LS5L10SL4SL2S2L5S9L2SL67O214L9S3LS13L4SLS18O77SLS30LS2LSLS3LS2L3S21LS13L3S5L10S2L2S2L2SL22S2L5SL2SLS3LS3L2SLS6IS10L3S27L53O32L3O5L3OL4O131
O185LS3L5S8L18SL6S10L67O214L6SL4S2LS13L3S12I5S5LOLO73L5S27L14SLS2L4S9LS5L3S9L7S2L6S2L2S2L7SLSL10SL5SL7S9L3S3LS10LS2L2S15LS15LS4L52O30L2O5L6O2L2O132
O186L3SL2SL2S11L13SL6S9L68O213L8SL2SLS13L4S15I2S3IS6LO72L3S30L2SL3SL2SL2S2L3S13LS2LS7LS7L5SL11SL10S2L19SL4SLSL4SL2S15L2S3I2S10L2S3L2S2LS17L51O17LO10L5O2L3O2LO137
O188SL2S4L2SL2S7L12SLSL4S9L6SL60O212L10SL3S12L3S14I2S6IS8LO70L4S24LS5L4S2L12SL6S8L2S5L3S6L4SL11S4L7S5L10SL2SL6SLS2L7S4L2S3LS5LS6L2S15L2S5LS6LS5L52O27L7OL2O141
O188LSL2S17L5SL5S2L4S8L2S2L63O212L10SL2S4LS7L3S36L2SL2O21L2SL2O37L4SL2S29L14S2L4S6LS9LSL3S2L3S3L13S4L5SL2S4L18SL4SL3S27LS12L3S2L2S9L4S4L53O26LO2L4O144
O188LS18L4S4L3S2LS2L4S6L4S2L60O213LS3L7S2L6S5L3S44L2O16LS7O35L3S3L2S34L9S3L2S4LSL2S4LS5L4S8L4SLS3L3S4L6S4L21SL6SLS4L2S5LS11LS7LSLS6L2S4L3S6L5S3L3OL51O28L3O145
O189LS2LS15LS11LS2LSL2S2LS8L60O214S4L6S2L8S3L2S49O14LS10LO32LSLS4LS36L6S7LS2LS7LS6L4S9LS4L3S6L5S2LS10L8SL6S3LSL2S3L2S3LS4LSL5S16LS6L2SLSL2S2LS3L5SL57O26L3O146
O190LSL2S5LS12LS3LS6LSL2S10L60O214LS3L3S4L4S8LS51O14S15O29S2LS43L5SLS3L2S2LS3LS10L4S13L2S3L2SLSL2SL2S14L14SL2S2LS3L2S5IS27L2S3LSL2S3LSL2SL65O26L3O146
O190L6OL2S8L3SL4SLS9LS10L59O214LS9L5S62O13S19L2O11L3O8S2LS44L6SLS3L3S4L2SLS5L2SL3S23L5S15L13SL2SLS2L3SL3S2L2S3LS2LIS2IS12LSL2SL2S2L3S3L8S2L7OL51O27L3O146
O191S2L3O4LS5L3SL2SL2S2LS5LSLS11LSL57O214L6SL10S63L2O8LS22L2O4L13S48L5SL3S4LS5L2S9LSLS20L5SL2S16L10S3L5S6LS3L2S2LSL2SL2S10IS2IS3L6SL2S3L2SLSLSL8O2L53O175
O191LSL3O5S6L7S3LS5L3S2LS7L59O215L9S2L4S69LO5S27LS3L6S53L2SL7S10L3S4LS4LS17L2SL2S3L5S15L12S3L3S20LS3LS11LS3L4SL4SL2S2LSL7O2L54O175
O192SL3O5S7L8SLS5L3SL2S4L42OL2OLOL15O215L3S3L7S72O3S20I4S9L3S58L9S2L3S2L4S5LS2L2S19L3S2L6S16L8OLSL4S2L5SLS12LS5IS9L6SL2SL3S2L3SL8O2L53O177
O192LSL2O5LS6L9S4L2S2L44O14L13O215LS3L9S79I2S28LS50L3OSLS5L5SL2S2L2S2L2SL2S4LS3LS18L5S4L2S17L11OL6S2LSL2S9L2S2LS4L5S2L11SL2SL2SL2S3L7OL56O175
O193SLSLO5S3LS2L9S4L2SL9S3L35O13L2O3L7O214LS2L6SLS82IS8IS24LS2IS6LS36LO6S4L3SL4S4L3S2L2S4LS3LS18L5S2L3S19L15OL2S3LSL3S5L3SLSL4SL3S4L10S2L2SL4SL6SL60O174
O194L4O5S4L16SL2S2L4S4L19O11L5O19L6O213LS2L4S83IS5I2S6IS4IS18OS6LS7L2S30O7LS3L3S6L2S2L7S5LS3LS8LS7L2S3LSL2S2LS17L20S2L19SL5SLSL5OL4SL9SL3SLOL59O174
O196L4O2L2S6L8S2L2SL2S3L5SL21O12LO4LO18L6O212SL5S91IS30LOS4L2SLS4LS32LO7S5L5SL3S3L7S4LS2L2S3L6S7L2S6LS2LS17L20SL2S2L5S2L2SL2SL2SLSL27SL64O175
O197LSLO2LOS6L12SLS3L3S2L22O38L6O200LO8LS3L3S72LS33I4S14OLS3L4S38O8S4L8SL10S7LS2L4S5L2S3L2S28L22SL4SL6S8IS6L4OL2O2L77O175
O197LSL2O4S2LSL14S2LSL3S2L5SL13O41L6O192LO6L2O7S2L4S125LSOSL2OL3S38LO7LSL5S2LSL9SL2S7L2S8L2S4L3S7LS20L19O2LOL4S4L8S4L2SL4O5LO2L4SL12OL59O175
O197LSL3O4LS2L14S2L7SL4SL11O43L6O191L2O2LO9LS129IS5LOSLOLSLS39O8S7LS2L5SL3S2L4SLS4LS13L3S5LS22L25OL3S2L2S4L2S3L2SLS2LO3LOL79O177
O195L3S3LO6L2SL11S5LSLS3L3SL11O44L6O195LO7S91LS40IS4LSLOLO3SL3S36LO8L2S6LS2L8S2L7S2L2S11LSL3S3LS23L31OL7OL2OL3SLO2L11O3L6OL61O178
O196LS4L2O5LS2L11SLS2L2SL2SL5SL10O44L7O201S7LS82L5S44LSO6L6S34LO10S5LSL9S7L4SL2S9LSL4SLS24L30O3L2O2L2OL2OLO2L2O2L12OL70O178
O197LS5LO5LS3L8S5L4S2L3S2LSL9O45L6O201S8LS81L5S44LSLO5LS2L3S35LO9L2S2L4SL3S14LS4LS6L2SL3S2LS23L38O2LOLO3L2O2L2OL80O179
O199L2SL3O5LS2L8SL2S2L2S4L3SL12O46L6O199S92L3S40LS5L2O6LS3L2S36O10L3S2L3O3S2L3S7L4S8L7SLS23L42OL33OL56O180
O201L5O6L2SL9S2LS4LS2L3SL2S3L5O46L6O198S59L2S33L2S34IS4ISLS4L2O7S2L4S5L2S28LO13LO6S2L18SL10S23L2S2L130O181
O203LSLO6LSL10S9L9S2L4O47L5O196LS70LS65IS2LS3L3O6LS2L7SL2S28LO17LO2LSL5SL6S2L2SLS4LS4LS23L3S2L4SL125O181
O203LSLO6S2L12S2LS6LS2L4S2L5O47L3O197S58LS8L5S65IS7L3O6S2L9S29LO2S2O12L2O3S20L2S31L61OL72O181
O204S2LO6LS2L8S2L3S9L2S4L4O48L3O196LS57L2S47IS34LS4L2O7S6L6S28OLSLO11LSLO7LSLS4I2S6L2S3L4S22LS3L3S2L54OL9OL62O182
O203LS3LO7L9SL6S2L8S4L3O247LS68L2S77L2O6LSL2S2L5S29LSISO10LS2LO14LSL3OLO3LO6S21L3S2L4SL53OL72O7LO175
O203LS3LO8SL9S4LS4L7SL4O58LO189SIS67LS2L2S2LS72LO6LSL8S32ILO9S4LO31L2S18L4SL131O7L2O175
O205S2LO9LSL9S3LSL14O58L2O187LIS145LS3LO6S2L7S25I2S6O9LS4L2O32SL2S15L3SL130O8L3O175
O206LSL2O8L9S3LSL2S2L2SL8O59LO186LS140IS9L3O6LS2L4S35LOL5S6L3O31LS15LSL134O7L3O176
O208S2LO8L8S2L2SLS3L7SL3O245LS68LS83L2O8S2L4S48L5O29L2S15L132O9L3O176
O209L3O8L11SL2S3L10O245S67L2S77LS5L3O9SL4SLS23IS23L2S4O29LS14L2S2L126O10L4O176
O209L3O9L10SLS3L11O46L2O196LS65L3S78LS5LS2O9LSLSLS3LS21IS8IS15L6O29S14LS2L127O10L3O177
O222L10S4L7SL3O42L11O191S66L3S87LO9S3L2SL2S21I2S7IS15L7O29L3OLS7LS3L48OL68OL6O14L2O177
O223L5SL2SL2S2LSL2SL6O40L4O3L8O188LS107LS50O8S3L2S24IS30L3O29L2S4L2SL2S2L50O3L66OLO18L2O177
O61LO161L7SL2S2L5SL6O40LO7L10O184LS107L2S47L2S2O7S3L2S23IS33O28S9L56O4L64O200
O223L6SL3S3L11O44LO8L7O182S108L2S47L2SL2O6S61LO29S6LSLOL2SL47O8L60O204
O65LO158L9SL13O27L3OLO12LO12L5O180S103LS3L2S47LS3L2O6LS6LS2LS50O31LS6LOLSL41O15L47O7L3O207
O224L8S2L4SL9O22L10O25L7O7LO169S106L2SLS50LSLO5LS3LS4L2S49O33LS4LO2L43O15L46O7L2O209
O70L2O152L7S5L12O21L10O27L7O176LS99L2SL2SL3S52L2O6S2L4S2LS49O35L3O4L43O16L43O9L2O209
O224L12SLS4L7O19L10O31L7O175S98L9S52L2O7S2L5S43IS5LO42L8SL34O17L42O10LO209
O72LO150L9S4LS2LSLS2L6O19L9O30L9O174S100L3SL3S52L2O8LS2L3S41I3S3LO44L42O19L40O221
O72SLO150L15SL2S3L5O18L9O43L3O2L3O163S101L2SL3S51L3O10S2L3S39I3S4O45L40O23L37O10L5O207
O72L2O151L15SL2SL7O17L9O45L8O160LS104L2S52L3O10LSL3S38I4S4O45L37O26L36O10L5O208
O72LO153L21SL4O15L10O45L10O159S75LS83LSO11S2L3S4LS30I5S5LO44L37O26L36O9L6O208
O228L5SL13SL4O14L11O46L11O157LS74L2S82LSLO10LS3LS34I6S3LO47L35O28L35O9L5O209
O229L17SL8O6L4OL9O30L3O9L18O3L4O149LS25I4S47LS82LSLO10S3LS4LS30IS2IS3O49L34O30L35O9L3O32L2O176
O232L13S2L28O31L5O14L2O11L5O149S28I2S129LS3LO9L3S3L2S36LO49L32O32L36O42L6O173
O235L10S3L27O50LO166S74LS10I2S71L2S4O9LSL6S33LO52L31O34L35O42L5O174
O236L10SL28O216LS74LS6I6S70L2S3LS2O9LSL5S32LO53L30O35L36O41L5O174
O239L36O189LO26LS69LS12I6S73L3SO10S2L4S29L3O55L6SL20O37L37O40L6O173
O241L34O216S84IS75LSLSL3O10S2L5S25LO59L27O36L7O2L30O39L6O173
O244L30O216LS50LS42IS4IS65L3O10LSL5S20LSLO62L26O37L6O3L31O38L6O173
O246L8O4L15O82LO134LS53LS39I5S66L3O10LSLS26O63L5SL18O39L5O5L31O35LOL5O174
O259L15O2L2O3L5O204LS154L2S7LSL2O10LS3L2S22LO64L6S2L12O52L32O34L5O176
O260L28O202S147L2S6L2S9L3O9S3L4S18L3O66L19O52L33O34L4O176
O261L29O199S130L2S17LS3LS14L2SO8LSL6S13L4O69L6S2L10O53L34O33L4O176
O262L28O198S152LS15L7O6S2L7S4LS3L4O73L4S3L10O54L33O33L5O175
O263L27O198LS41LS109L3S3LS4LS7LS3LO5S2L2SLSL3S2L6O76L5SL12O53L33O36L2O175
O265L25O199LS151L2S14LSL2S2L2O4LSLSL3SL6SL2O77L4S2LS2L8O54L33O35L3O2L2O171
O269L20O201S16LS16LS89LS26L4S8LS2L2S2L7O3LS2L11O81L6S2LSL7O54L33O35LO2L5OLO167
O273L16O201L4S2L2S9LS11LS120L4S7L2S2L2S2L8O3S2L9O83L5S4L8O54L6OL26O41L2O169
O278L11O200L7S2L5SL6S7L4S92L2S23L4S7L4SL3S2L9O2S2L5O87L7SL9O55L4O3L25O34L2O6LO169
O278L11O201L20S3LS2L5S92L2S34L2S2L3S2L5SL5OL5O90L16O55L4O3L25O34L2O176
O279L10O36LO164L13SL6SLSL7S9L2S17LS63LS36LS2L2S4L12O30LSLO62L15O56L4O6L21O36LO6LO2L2O165
O280L9O35S2LO2LO161L28S8L5S16L2S61LS26LS6LS2L2SLS6L2SL9O96L14O56L4O8L19O43LO3L2O164
O280L9O33LS2LO3L2O161L27S11L2S18L2S82LS10L5S5LS2L2S2LSL5O22LSLO72L13O57L3O10L18O48LO164
O282L6O33L3O5L4O161L25S7LS3LS6L2S4LS6L2S92L7S3L6SL2S2L5O18L2S3LO73L12O57L3O10L18O39L3O6LO164
O283L5O29L8O2L8O159L26S10L2S6LS3L2S6L4S90L5S4L3S3L3SL4SL3O10L3S8LO75L12O56L2O11L16O41L3O4L2O165
O283L6O25L21O161L27SL3S3LS7LS2L2S6L6S27LS54LS6L4S2L3SL2SL4S2L3SL2S2LO4L4S5L2S2L2S2LO74L12O56L2O13L13O34LO7L2OLO4LO165
O283L6O24L6OL22O5L5O3L2O139L30S4L2S3L3S2L2S3LS2L7S2LS2LS2L3SL2S4L2SL2S3L2S20L3S30LS7L8SL5SL2SL4S6L3S7LS10LO74L12O55L3O15L7O38LO9L2OLO2LO165
O282L8O23L11O2L18OL7O3L2O140L30S3L2S2LSL2S2L2S2L2SLS2L5SL2SL7SL2S4LS6L3S19L3S31LS5L8SL7SL2S21LS9LO76L9O58LO18L5O37LO10L2O170
O284LOL5O22L11O3L28O144L29S2L8SL5SL13S3L4S2LS2L2SLSLSLSL4S6L3S7L5S2LS2LS24L2S4LS3L4SL6SLS2L2S14L2S15LO76L8O59LO18L5O47L3O2LO167
O287L5O9L2O10L11O3LSL11SL16O142L39SL2S3L15SLSL4SL5SL9S6L4S6L6SL4S21L6S4LSLSL11S4L2S6LS6L2S16LO76L8O3L2O53L3O17L3O37LO12L2O6L2O162
O289L4O6L7O5L14OLSL10SLS3L14O143L38SL31SL3S2L3SL3S2LS3L8S2L9S3LS18L19SL3S2LSL3S4L6S2LS19O77L7O4L2O53L5O15L2O36L2O14LO6L2O162
O289L6O2L4O3L3O4L15SLOL10S5L2SL10O144L60SL8SL2S2L2SL7SL11S2LS4LS5L2SL3S14L4SL17SL7S2L5SL4S19O79L5O5L3O52L5O15LO36L2O20L4O162
O291L9O5L3O2L17OL11S6L11OL3O141L75SL6S2L32S2LS8LSL4S3L17S2L2S2L4SL4SL6S14LO80L3O6L4O51L5O69L2O2L6O161
O295L4O6L4OL13SL38O139L73SL3SL3S3LS2L28SL3S2L4SL7S3L16S2L2S2L2SL4SLS3L5SLS12O82LO6L5O52L5O67L11O161
O295L4O6L58O139L70S2L3SL3SL4S2L35S2L2S2L7SL16SL2S2L4SL3S7L4S12LO89L6O52L4O65L8OL4O161
O297L2O7L23S2L33O139L74SL2SL5S2L36SL8SLSL17SLS3L3SL5S22O90L6O53L2O66LO6L6O161
O307L58O140L81SL47SL20S2LS3L5S2LS5LS13LO90L7O53L2O65LO5L4O2LO161
O307L25S2L32O140L132SL16SL10S6LS15O92L5O54L5O68L4O164
O308L14SL11S2L31O140L64SL71SL10S2L5SL3S22LO92L5O55L5O44L3O20L4O164
O308L15OL44O141L35O10L88S4L8SL5S2L3S22O93L3O58L6O42L4O21L3O163
O308L11S2L57O132L33O12L89S2L2SL14SLSLS19LO154L7O40L6O22LO163
O308L10SL3OL3SL54O130L28O17L87SL3S3LSL10S2LS21O140L2O13L8O38L9O184
O308L5SL3SL5SL58O130L12O7L5O20L91S3LSLSL2SLSL2S2LS21O141L6O9L9O37L10O183
O308L5SL3SL4S2L59O131L7O36L78SL9SL2S2LSLS3L2SL7S18LO142L7O8L8O34L11O185
O308L2SL3OL2SL67O131L2O39L4O5L69SL3S2L3SL3S3L2S2L2S3L2S2LS3LS15O143L7O8L8O32L13O185
O308L4SL3S2OL67O181L68SL8SL4SL2S2LS3L7S3LS14O146L6O7L8O32L11O187
O309SL3OL2SL70O182L67SL3S3L6SL2S2L6SL2S19O148L6O7L7O31L12O187
O308LSL7OL69O178LO3L67S2L3S2LS2L6S2L6S12L2S7LO149L2OL4O6L6O30L12O188
O308L3SL75O183L71S2LSLS2L7S2L2S4LS7L3S6LO151L7O5L6O29L13O188
O307L7SL72O183L71SLSL2S3L3SLS2LS9LS3LS8LO153L7O4L6O26L17O187
O305L5SL4OL72O182L72S2LS2L3S4L2S9L2S11O155L8O5L5O23L20O31LO154
O304L7OL76O181L70SL2S3LS2L3S2L3S20LO158L6O6L5O22L20O31LO154
O304L5SL79O180L65SL5S2L2SLSL2S2LS6LS15LO161L9O4L3O16LO5L20O29LO156
O303L3SLSL81O179L63S2L6S2L3SLSLS2LS21LO163L8O5L2O16L4OL22O19L2O6L2OLO154
O303L2S2L83O179L63SL7S2L7SL3S18LO160LO4L10O20L29O6L2O9L2O7LOL2O154
O300L4SL84O180L72S2L2SL2S2L3S15LSLO162LO3L10O20L26O7L14O9L2O155
O300L89O179L73S5L2S6LS12L3O168L11O18L26O7LO8L4O10LO156
O300L5SL81O2L2O178L73S2L4S4L3S12L2O170L12O17L24O7LO180
O265L2O32SL3S3L80O3L5O174L59SL10S2L2S4L2SL3OLS13LO172L10O18L24O7LO23LO7L2O147
O266LO31LSL4SL81O2L7O173L68S10L8S10L3O173L10O18L24O7LO22LO13L3O141
O266LO31LSL3S2LOL79O2L6O2L4O167L62SL6S9L7S3L2S5L5O174L10O17L24O7LO6L2OLO24L8O5LO132
O297LSL3S2L80O4L6OL7O165L61SL7S8L2SL4S3L2S4L6O170LO4L12O17L20O8L3O3L3O25L10O138
O297L5SL79O3L7O2L10O164L68S12LS3L4S3L6O171LO5L11O17L19O9L8O16L2O11L7O138
O297L8OL82O2LO2L13O162L65SL2S11L2S2L3SLS2L6O178L11O3L2O12L19O9L6O9LO16LO5L6O10L4O124
O297LSL4SLOL100O163L58SL8S11LS2L3SL2S2L5O180L11O3L2O12L18O8L8O32L2O2LO9L7O22LO99
O298L4SL103O3L2O159L60SL5S10L2S2L2S2LS2L5O181L11OLO2LO12L18O8L5OL3O33LOL2O6L13O28LO89
O300LSL104OL8O2L3O150L65S12L2SLSL3SL5O183L13O2LO3L2O6L18O7L4O3L3O18L3OLO7L8O4L17O115
O300SL121O149L65S10L3SL4S3L3O185L13O18L2O3L7O8L5O2L4O11L3O3L8O6L7O2L20O113
O298LS2L2OL116SL3O148L56SL8S7L4SL4S2L5O186L11O27L5O9L3O2L4O12L3O9LO7L32O109
O297LS3L118S2LS2LO148L64S5LS9L7O188L10O27L2O13L2O3L3O31L2O3L29O108
O296LSL118SL2S4L3O148L54SL8S9L2S4L7O189L9O42L2O4L4O36L30O23LO81
O296SL2SL116SLS3LSL2SLO148L53S2L7S4LS4L2SL9O191L8O42L2O3L2O42L8OL19O19L2OLO81
O296L3SL116SLS2L2S3LS2LO147L52SL6S6LS3L2S3L8O193L6O42L2O6L2O42L26O18L2O83
O296LS3L116S8LS2LSL5O142L52S3L4S5L2S2L4S2L7O2LO192L5O41L3O6L2O44L24O16L3O84
O297LSLSL115SLS3LS4LS7O142L62SL9SL8O196L4O41L2O8LO45L25O6L2O2L5O86
O297LSLSL115S4LS4LS5L2SLO142L64SL4SL10O286LO11L26O5L7O11LO75
O297LS3L115S5LS3LSLS3L4O142L49SL9S3L7SL9O2LO199L4O81LO11L28O6L2O14LO74
O298L2SL2SL110SLS2LSLS3L4S3L4O142L61S3L5SL6SL3O200L8O7LO69L2O12L25O25LO73
O300L2S2L114S13L4O143L54S2L6S2L10SL5O200L8O6L4O80L25O29LO69
O301SL6OL108S8LS4L6O142L48SL2SL2S2L3S8L6SL7O200L19OL2O76L24O99
O301L115S3L4SLS3L8O143L49S2L2S2LSL2S3LS2L2S2L10O205L15O56LO20L27O98
O302L2S2L110S2L7SL9O144L49SL4SL10S3L11O212L13O35LO14LO20L18O3L8O97
O303L113S2L4SL5S2L5O145L41SL14S2L6S2L12O215L6OL3OL2O7LO19L2O38L4O3L11O7L6O28LO5LO61
O303L112S3L7SLSL7O145L40S2L12SL2S4LS3L4SL3SL4O224LO2LO2L2OL2OL3O2L7OL2O7L5O40L9O9L6O37LO57
O304L110S2LSL9SLSL5O144LSL39SL8SL3S2L3S7L3SL3SL5O230LOL3O10LO11L5O42L8O10L5O37LO57
O304LSL107S2L5SLS2L10O145LSL37S2L9SL3SL4S2L3S2L3SL3SL6O254L3O47L6O12L7O92
O305SL113S5L9O146LSL37SL3SL2SL11SL13S2LS2L3O238L4O10L4O66L7O31L2O59
O305L3SL107SLS6L8O148SL2S3L31SL3SL4SL9S2L4SL8S2L6O240L3O9L3O69L6O91
O305L4SL105SL2SLS4L8O148LSLS2L32SL4SL13SL2SL11SL3S2L3O241LO9L2O74L4O89
O306L5SL105S2LS2L9O150S4L50S2L2SL3SLS2L8SL5O248LO80LO34LO54
O307L3S2L102SL2SL2S2L7O152LS2L31SL18S2L7S2L17O247LO57LO112
O307SL2S2L99SL2S4LS3L6O153LS2L50SL4S3L19O305L2O112
O308LS3L102S2L3S2L7O153LSL4SL2SL40SL6S4L11S5L3O8LO261L3O4LO27L2O112
O308L3SL2SL99S2L11O154LSLSLSL2S2L39SL2SL3S4L14S2L5O270LO5L3O25L3O111
O309L3S2L113O154S2L5S2L43SL3S4L3SLSL7S2L6O25LO249L8OL2OLO15L4O111
O309L4SL99SL12O154S2L5S3L42SL3S4L4SL8SLSL6O25LO244L18O15L5O110
O310L3S2L85SL12SL11O154S4L4SL43S2L3S2L2SL2S2L6S2L3SL5O25L2O242L19O15L5O110
O311L3S2LSL5SL89SL4SL4O155S6L46SL4SL4S2L9S2L2S2L5O24L4O241L18O16L5O110
O22LO288L3SL10S2L85S2L9O154LS6L50SLS6LSL6SL11O23L5O240L18O17L5O110
O311S2L2SL3S3L3S3LSL93O154S2LS3L51SLS2LS2L21O22L6O239L10SL8OLO14L7O109
O311LSL2S3LSL2SL3S4L66SL14SL2SL2SL5O154S6L50S4L2S4LS2L16O22L6O228L5O5L5SLS5L8OL2O14L3SL2O109
O312LSL2S9LSL2S3L64SL17SL2SL5O154S6L49S2L8SLSL11SL5O21L7O226L8O5L5S5L2S2L4O18L2S2L5O106
O313LS2L4S5LSLS4L67S2L10SL4SL6O153LS9L43SL13SL2SL2SLS2LS2L6O20L8O226L5SL5O2L4S5LS3L4O19LS4L5O105
O314LSL7SLS8L66SL11SL11O153S4L2SL5SL38S2L16S3L14O19L10O224L5S2L8SLS6LS5L4O17L2S3L6O64LO39
O315L9SLS2LS3L63SL14S2L11O153S4LSL4S3L56SLSL14O17L9O2LO222L7SL4S19L5O15L3SLS2L5O64LO39
O317L9S7LSL75SL12O152S7L2SLS3L56SL15O16L12O224L3SL2SL4S19LS3L4O13L3S4L5O104
O319L7SLS7L74S2L12O152S8LS6LSLS2LS2L30SL4S3L24O14L15O225L2S4LS5LS5LS14L6O11L3S6L3O104
O321L2S3L2S7L74SL13O152LS16LS2L2SL2S2L17SL7S2LS7L22O14L16O222L5S2LS6LS5LS6LS3L2S3LS2L4O4LO5L3S6L3O101L2O
O323L5S2LS5L4SL68SL13O152S18L2SLS2LS4L2SL11SL6S4L3SL4SL20O15L8SL6O220L2OLS2L3S19L3S2L4S7L4O7L4SL2S4L3O99LO3
O325LSL3SLS3L2SL2SL81O153S2L2S21LS4LS2L8SL7S2LSL3SL4S2L17O17L9SL6O219SL2OL2S3L3S7LS11LS2LS3LS7L5O5L7S3L5O102
O91LO234L6S8L2SL63SL15O153S25L3SL19SL2S2L2S2L2S3LSL14O19L7S2L7O218LSL4S5L2S2LS3LS4L2S5L3S6LS7L5O3L5S6L5O94L3O5
O327L5S8L82O153S32L2SL12SL2S4LS3LS2LS2L13O20L7SL8O218L3S43LS2L11S6L6O94L4O4
O328LSL6S4L68SL12O154LS3LS31L4SL5S2L2S3L5S2LS2L13O21L16O219S52LS4LS7L6O102
O329S2L4S5L81O155S2LS3LS23LS6L2S2L2S2LSLS2L2SL2S3L16O22L14O219LS66L6O102
O329S3L2S9L78O156S4L2S32L4SL4S4L2SLS2L15O24L14O218S67L7O101
O329L2SL3S6L80O156LSLS27L3S6L9SLS6L3SL10O26L7SL6O217LS68L6O101
O329LSLSL2S6L80O157S30LS7L11S2L5S4L8O27L6S2L5O217LS18LS49L10O98
O329LS3L3S4L4SL75O159SL2S11L2S21LS2LSLSL3SL10SL7O28L13O214L2S12L2S55L3SL8O97
O329LS3L2S5L4SL74O160L2SLS43L4S2L5SL6O29L13O26LO183LS24LS50L13O95
O329LS3L2S6L78O161L3S8L2S31L7SL12O28L7SL5O208L2S23LS54L13O47LO46
O329LSLS2L3S4L2SL74O162L3S8LS27LS2L5S2L16O27L3S2L8O21LO182LSL2S25L2S55L11O47L3O44
O330LS3L2S5L76O164SL2S36L4S2L9SL9O26L2S3L9O21LO180LS13LS2L3S3L7S4L2S2L3S48L11O47L3O43
O329LS4L2SLS3L76O164LS37L5SLS2L4S3L11O24L15O201LS14L2SL14S3L2SL3SLS49L10O48L2O42
O329L2S2L3SLS2L4SL72O165S42L22O24L6SL7O200LS2LS12LSL12SLSL2SL9S49L10O50LO41
O329L2S2L3SLSL4S2L50SL20O167S37L2S2L22O24LSLSL2SL7O197L3S13L8S2L3SL7SLS2L4SL2S36LS13LSL7O51L2O39
O329L2S8L4SLOL68O169S9LS27LSL5S2L18O23LSL3SL7O198L3S7L2S4L9S2L3S2L12S2L3S5L2S28L2S14L10O89
O329L3S2L4SL3S2L66OL3O169S8L2S29L4S2L19O23L4SL8O198LS8L2SL2SL2S2L7SL3S2L4S2L9S5LS5LS41L11O88
O328S2LS2L2S2LSL3SL2OL60O177S2ISLS2L3S26L4S2LS2L19O24L12O198LSLS6L10S3L14SL5S2L3S22L2S10L3S2LS11LSL11O88
O328L2S2L3S2LSL3SL2OL58O179S37LS4LS3L17O25L7SL4O198S7L11S3L6SL11S2L6S14L4S3L4S8L2S2L5S9L14O87
O328LSLSL3S2L4S2LOL56O182S6L2S38L4SL12O25LS4L6O198LS6L13SL18S2L2SLS11L6SL3S2L7S9L3SLS10L15O86
O328L2S6L3SL59O184LS5L3S25L2SLS5L7S3L10O25SLS2L7O198LS5LSL31SL2S4LSL4S3L4SL2S6L8S8L3SLS10L16O85
O328L2S5L2SL2SL57O186S5L2SL2S22LS5L2SL4SL4S2L9O26L3S3L4O199LSLS2L2S2L30SL4SLS3L4S2L3SL5S4L7S9L2S12L18O84
O328L3S3L2S2LS2L56O187S5LS2LS25L2SL7S2LSL12O28L9O200SL6SL26SL3SL3S9L2S3LS2L5SLSL7S11LS7LS3L19O83
O328L3S2L3SL2SL56O188LS7LS25LS3L2SLS5L10O32L2SL4O201LS5L4SL23SL3SLS12LS3L6SL11S18L2S4L19O82
O328L3S2L5S2L54O190LS2LS3L2S25LS2LS5LS2L9O36L2O205L2S2L31S2LS7LS2LS5LS4L12S21LSLS3L19O81
O328L3S2L5S2L54O190LS4L5S24LS11L8O242LOL35SL3S10LS9L11S12L2S5LS4L2S3L3SL14O81
O328L2S5L3SL55O191S4L5S25L3S9L7O242LOL8S3L22SL5SL2S4LSL2S5L13S18LS3LS3L3S3L17O81
O328L2S4L3S2L3SL51O191S5L7S24L4S5L9O241L2SLSL5S3L57S12L2S4LS8L4SL2S2L13O81
O327LS3L2SL3SL5OL50O191LS4L4S5LS19LSL2S7L9O242LS4L4S3L13S2L42S12L3S2L3S4LS4L5S3L12O81
O327L5S2L6S2OL51O191LS4L3S4L3S13LS4LS12L7O244LS3L21S3L39S8L2S5L2SL2SL2S2LS4L7S2L11O81
O327S2LSLSL4SL56O192S5L2S3L3S13L2S15L9O244LS3L3SLS2L16SL40S7LS9LS2L2SL2S7L3S2L13O80
O326LS2L4SL7SL52O193S3L3S2L4S12L3S15LSL7O244LS3L4SL59S23LS8LSLS2L2SL10O80
O326L2SL5OL4S3L52O194S2L3SLS2L3S11L4S13L2SL7O244LS3L18SL3S4L34S17L2S3L2S19L11O80
O326L2S3L7SLSL52O196S2L3S4LS9LS2L2S14L10O246LS4L16S3LSLS2L34S17L3SLS2LS17L6SL6O79
O325L22SL44O198S2L3S2LS12L2S14L2S3L5O248S4L2SL7SLSL7SL3S2L30S4LS12LSL3S4L2S20L9O79
O325L10SL6SL3S2L43O199LS18L2S14L4SL5O249LS3LSL6S8LSL2SL2SLS2L30S19L2S4L2S4LS15L8O80
O326LS2L12S2L4S2L41O201S10LS6LS15L3SL6O251S5L3S8L2SLSL2S4LS2L31S2LS8LS8LS3L3S3LS14L9O80
O326L10SL3S2L2S2LSL42O201LS2L3SL6S4LS11LS2L10O252S6LS2LS2L2SLS2LS7L4S4L5S3L21S22L2S4LS14L9O80
O325LS2L2SOL7SL3S5L42O201LS4L6S3LS2LS5LS4LSL12O252S2LS6L3SL7S2LSLSLSLS7L3S7L17S10LS5L2S2LSL2S18L9O81
O325SLSL3OL3SL3S2L2S4L6S4L20SL8O2LO203S2L9S11L9SL8O253LS9L5S2L12S2LS15L17S8L2S5L2S4LS6L4S6L12O81
O325S2L8S2L2SL4S3L2S2LS6L3SL7SLSL14OL2O203LS2L3SL4S2LS2L2S3LS8L9O254L2S9L5SL11S6LS9L2S2L17S6L2S10L2S6L5S7L11O81
O325S4IL5SL3SL4S2L2S10L3SL8S2L9SL3O2LO205LSL2S3L10S5L2S3LSL8O256L2S10L15S5LS3L2S11LSL9S2L3S5L2S7LS2L2S6L5S7L11O81
O325L10SL3SL3S2L2S10L3SL7S3L3S2L8O210LS4L12S3L15O258L3S8L15S3L3S2L3S3L8S4L7S3L3S4L7SL6S5L6S6L12O81
O325LSL10S4L2S2L2S10L11S3L3SL3SL5O210LS2L14S2L3S2L10O259LSLS8L14S2L2S5L5O9L4S3L2S5LSLS4L3S2L2SL5S6L6S5L12O82
O325L3SL6S6LS3L2S10L6SL4S4L2SL2S2L5O211S2L4SL16S2L7O260L3S8L14S5L7O15L3S10LS3L2S3LSL5S2LS4L6S7L9O83
O325LSL7S2LS2LS3LSL2S10L4SLSL2SL2S3L3S3LS3LO212L5SL25O261L4S6L16SL3O25LS2L2S9LS2L7S7L8S7L9O83
O325LSL7S5LS2L2SL2S11L4S2L3S9L5SLO211L6S2L9SL12O263L3S8L17O27LSL4SL5S4L7S7LSL7S6L8O85
O325S2LSLSL3S3LSL4SL2S13L3S2L2S9L5SLO212L6SL9SL2SL9O264L3S8L14O31L5S2L3OS3L3SLS13L4S6LSL8O85
O325SL5OLSL2SLSLS2L3S15L6S8L5SLO214L14S2L11O264L5S6LSL4S4L5O32L8OLS3L2S2L2S22L9O86
O324LS2LS2L3SL3SL2S2LS19L3S9L3S2LO215L22O268L5S7L14O34L5O3L3SLSL3S7L2S14L9O86
O324S2L4SL2SL3SL2SL3S19L3S12LO217L10O7LO271L14O47L3O3L7S2LS5L3S15L8O87
O324L4SL10S2L3S20LO2L3S5L3O220L3O286L10O49L2O4L2OL4S8L3S15L7O88
O323LSL11SL6S22L2O3L7O511L7O52LO4L2OLSLS4L4S17L9O88
O323L4SL8S3LS28O583LO3L4S4LS19L9O68L2O18
O322L5SL4S3L3S4L2S24LO586L11S16L9O69L3O17
O322L6SL4SL4S5LS24O582L3O5L7S16L9O71L2O17
O321L5S4L6S7L2S23LO590L2S15L14O72L2O16
O321L7SL8SLS3L3S24LO589L5S7LS3L15O73LO16
O320L8SL10S31O589L4S4LSL21O73LO2LO13
O320L19S5L2S23LO589L3S4L24O74L4O12
O319L7SL11S3L2SLS23LO591L29O75L4O6LO5
O319L19S6L2S21LO593L23O81L5O3L2O5
O319L15S3L2S6LS20LO596L10O2L7O82L11O5
O319L20S2LS5LS16L2O602L4O4L5O83L11O5
O320L7S2L6SL4S2L2S9LS4L4O616LO84L11O6
O320L7SL6S3L2S5L2S7O708L10O9
O320L14SL5S4L6S3LO708L9O9
O319L12S15LSLS4LO617LO92L7O9
O319L11S10L2SL2S7LO631LO81L4O10
O319L11SL10S12O713L4O10
O318L19S7L4S4LO621L2O7LO73L2O6L4O11
O318L11SL6S5L2SLO3L3O623L5OL5O71L3OL3OL4O12
O319L7SL5SL10SLO630L10O71L6O4LO13
O322L10S4L7SLO630L10O69L9O17
O318LO3L11S2L11O2LO627L8O70L8O18
O317L2O3L21S2LOLSO627L8O70L7O19
O317L2O3L12SL11OL2O627L8O68L8O20
O317L2O2L8SL8SL5SLO632L3O70LSL6O21
O321L15S4L3SLO704LSL5S2LO21
O321L23O703L8SL3O21
O320L6SL6S2L8SO700L11O25
O317LO2LOL4SL13SL3O699L11O26
O317LO2L10SL5SLS2L3O699L12O26
O317LO2L17S2L2O700L12O27
O319L17S2LO701L12O28
O316L2OL7SL6S3L2O702L12O28
O315L3OL14SL3O704LOL4SL2O30
O313L6SL15S2LO707L4O31
O317LSIL5S2L2SLS2L4SLO704LO36
O317LS2L8S2LS2L2SL7O700LO36
O317L2SL6S2L4SLSL6SLO737
O317LOL7SL4SL10O738
O314L14S4L3S2L5O738
O313LO3LSISL3S2L2SL11O740
O313LOLOLI2L3SL4S3LS2LS2LO408L2O332
O314L4SIL2SL6SLS5LO409LSLOL2O328
O314L2O2S2L7S5L3SLO409L5O329
O317LS2L4S7L4SLO743
O314LO2LS2L3SL6S3L2O745
O316L3SL3S9LO747
O315L4IL6S6LO747
O318LSL3S9LO747
O318LSL5S7LO26L3OSL2O714
O315LO3L2OL3S8LO24L8O714
O319L7S5L4O23LO2L2O717
O318L14O748
O319LSL4OL2OL2S3LO745
O319LOL3OL2O2SL2S2LO745
O319L8O4LSLSLO744
O320LS2OL2O4L5SLO743
O324L5O2L8O88L2SO650
O325L4S2L10O89LSO648
O327L17O87LO648
O330L5OLO743
O334LO745
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O1080
O365LO714
O363L2O715
O1080
O1080
O367L2OLIL2O706
O363LIS2LSO2L2O707
O359L2I3L2O714
O352L2O3I3S3LOLI2O712
O348I2LO4LI2LO9LO711
O348LO2LI2S3ILO721
O348SI3SL2O2L3O467LI4O248
O342LO4LI3S3L2O470I7LO7I3O5I3O228
O341L2O3I3SIS2I4LO341L2IL3O121LI20LI4O24L2I2LO199
O343I5LS3I6LO334LI14O117LI29L2O15I10LO48LIL3I6LI4LO132
O342LI3SLI11O332I20O82LOLI7L2O8L4O2LO3LI38LO7LI15O2LO16L2O5L2O2I5LO7I25L4O122
O334LILO3LI3SLS2I11LO326LO4LI19O81I74L2I23LO8L3I20O5I38LO3LO6I2LO100
O333LI2OLILI2S3I14O327LI3LI13S3I9O70L4I89S3I91SLI3LO101
O333I2LOIL2I2S2I14LO320I4LOLI37L4O2L4O51I187S2I4LO56LO45
O339I3SI15O316LI68L4I2O32L2I187S2I8O100
O339I3SI15O310I81O27LI206LO96
O339I2S3I14O305LI86LO24LI217LOLI7O77
O324L3I2LO8LI19O280I6O16I87SI12LO13I232O74
O324I6O8LI17LO272L3I16LO10I103O9LI240L3O65
O321LIO2I6LO2LI21O183LO41LI4O42I22O2LO6I87SI15O4L2I251LO60
O313I3O6I5S2I3O3I22O178LI5OLO21L2O4LO8I16LO2LI5O20I30L2OLI83S3I277O59
O313L3O4I28SI8LO174LI19L2I8LI43L2I3O3I408L2IO55
O317LI15SI24LO154LILOLI511O2L5O44
O311I7L2I9SI3SI19SI4O152LI232SI298LO37
O311L3O6I38LO146LI237SI285SI14L2O34
O314L3I17SI14SI3S2I4O144I239S2I276SI28L3O28
O235L8I2L7O62I38SI6O142LI239L2I298S5I3SL2O28
O230L3I21O63LO2LI38LO133LI245S2LI299S3L6O30
O231I26L5O3L2O2L2O31LI5OL2O10LI32S2I5O126LI252LI296S3I7S2ILO29
O230I46LO26I9L2IL2O6I37O121I253SI4SI297S2LS4L2S2ILO30
O225LO4LI52O15I5LOI2LI44S3I5O119I259LI293SI2S5ISI5LO32
O158IS2I2LO68LO2I50L3O8I62LO119I258SI296SO2S3I2L2I3LO2LO30
O158I10L2I13LO6L2O4LO35I61L2I61SLO109L2O8I18SI528SI2S4L2SLOLO2LO40
O156I44L7O28I111S3I9O105I9L2I552L4ISI3O45
O136L3I70LO23LI114S5I3LO106LI561S2LSI3SL3O44
O131I80LO5L2I5LO10LI110S3I7O108I562SLI4O48
O120L2I7LI83L3I130S2I11LO103LI558SL8O49
O100L2I11LI2L2I225SI20LO92LI568LO53
O95I239S6I30LO88LI568O52
O93LI235S3I43LO80L3I566SI2O52
O89LI289O72LI576O52
O88I294L3O61L2I574S5LO52
O65LI3LI10LIL2I76S3I226LO50L2ILI578S3I5O9LIO39
O65I234S2I89LO46I584LSISI2S2ISO8I2S2IS3I9L7O17
L2O62I10SI322LI4L2O30LI586SI11LO2LI2LI38L2
I9LO47L2I15SI333L2I14L9I582S4I4S6I51
I34L8O4LO4LI228S6I728S3I6S2IS2LS3I3SI44
I281S3LS2I149S4I582S2I4SI51
I1020S2I58
I1009S3LS8I59
I1007S3I5S2ISI61
I1006S5LSL3SI63
I1004S6LS4I65
I456S3I621
I1014S2I64
I1014S2I64
I1014SI65
I1015S14I51
I1005S3I13S2I57
I1004SI19S2I2SI51
I1023SLSI13S3I38
I387S2I646S5LI39
I1024S5I16S3IS2I29
I1038S4LSL2S3I31
I1035SL8S5I12SI3S5I10
I4SIS3I1020S3LS2I17S3LS5I2S5I12
I4S4I8S5I3SLS3I318SI700S2I8S2I7S3I10
I36S4IS2I1037
I35S9IS5I6SI67SI27S3L2S6IS3I913
I40S8LS6IS2I13L2S4I22S6I29S7I19S3I917
I62SLS8I28SI40S3I936
I1080
I1080
I1080
I1080
I1080
I1080
I1080
I1080
I1080
I1080
`;const r0={Sea:0,Land:1,Ice:2,Desert:3},Rs=e=>{const n=new Uint8Array(E1*K1),o=e.trim().split(`
`);if(o.length!==K1)throw new Error(`the Earth has ${o.length} rows, not ${K1}`);return o.forEach((t,s)=>{let a=0;for(const[,L,r]of t.matchAll(/([OLIS])(\d*)/g)){const i=r?Number(r):1;n.fill("OLIS".indexOf(L),s*E1+a,s*E1+a+i),a+=i}if(a!==E1)throw new Error(`row ${s} of the Earth is ${a} cells, not ${E1}`)}),n},H4=e=>90-(e+.5)*180/K1,Ps=e=>-180+(e+.5)*360/E1,Ts=54,Hs=e=>{const n=e.slice();for(let o=0;o<K1;o++){const t=H4(o);for(let s=0;s<E1;s++){const a=o*E1+s,L=e[a];t<-60?(L===r0.Land||L===r0.Desert)&&(n[a]=r0.Ice):Math.abs(t)>=Ts?L===r0.Desert&&(n[a]=r0.Ice):L===r0.Ice&&(n[a]=Ws(e,s,o))}}return n},Ws=(e,n,o)=>{for(let t=1;t<30;t++){const s=[0,0,0,0];for(let L=-t;L<=t;L++)if(!(o+L<0||o+L>=K1))for(let r=-t;r<=t;r++){if(Math.max(Math.abs(r),Math.abs(L))!==t)continue;const i=e[(o+L)*E1+((n+r)%E1+E1)%E1];i!==r0.Ice&&s[i]++}const a=Math.max(...s);if(a>0)return s.indexOf(a)}return r0.Land},W4=e=>n=>{const o=e.findIndex(([r])=>r>=n);if(o<=0)return e[0][1];const[[t,s],[a,L]]=[e[o-1],e[o]];return s+(n-t)/(a-t)*(L-s)},Ns=W4([[-180,74],[-150,73],[-120,72],[-90,72],[-70,77],[-40,72],[-15,78],[0,80],[20,81],[45,81],[70,80],[100,79],[130,77],[160,75],[180,74]]),Us=W4([[-180,-71],[-120,-70],[-60,-65],[-40,-66],[-20,-69],[0,-69],[60,-66],[120,-65],[180,-71]]),_s=(e,n)=>e>-50&&e<-34&&n>165&&n<180;let Js;const N4=new Map,Ks=({seaIce:e,newZealand:n})=>{const o=`${e} ${n}`,t=N4.get(o);if(t)return t;const s=(Js??(Js=Hs(Rs(Is)))).slice();for(let a=0;a<K1;a++){const L=H4(a);for(let r=0;r<E1;r++){const i=Ps(r),c=a*E1+r;!n&&_s(L,i)?s[c]=r0.Sea:e&&s[c]===r0.Sea&&(L>Ns(i)||L<Us(i))&&(s[c]=r0.Ice)}}return N4.set(o,s),s},q2=2,qs=1.6,Ys=({stitchesPer10cm:e})=>10/e/q2,Fe=Math.PI/180,U4=e=>(2*Math.atan(Math.exp(e))-Math.PI/2)/Fe,zs=e=>Math.log(Math.tan(Math.PI/4+e*Fe/2)),_4=e=>e-360*Math.round(e/360),K5=65,Xs=e=>e==="body"?6:5,J4=(e,n)=>{const o=Math.max(0,Math.min(1,n))*(e.length-1),t=Math.min(e.length-2,Math.floor(o)),s=o-t;return e[t]*(1-s)+e[t+1]*s},Vs=(e,n,o)=>{const t=e[0].length,s=(_4(o)+180)/360*t-.5,a=Math.floor(s),L=s-a,r=Math.max(0,Math.min(1,n))*(e.length-1),i=Math.min(e.length-2,Math.floor(r)),c=l=>{const h=(l%t+t)%t;return e[i][h]*(1-(r-i))+e[i+1][h]*(r-i)};return c(a)*(1-L)+c(a+1)*L},Zs=(e,n,o,t,s=!1)=>{const{stitches:a,rounds:L,roundPieces:r,roundKinds:i,roundHeight:c}=e,l=L.map(v=>v.filter(F=>b0(a[F]))),h=r.lastIndexOf("yoke"),d=new Float64Array(L.length),S=new Map;L.forEach((v,F)=>{if(!l[F].length)return;const N=S.get(r[F]);N?N.push(F):S.set(r[F],[F])}),S.forEach(v=>v.forEach((F,N)=>d[F]=v.length>1?N/(v.length-1):0));const u=v=>{if(!t)return 1;const F=r[v];return J4(F==="yoke"?t.yokeRound:F==="body"?t.bodyRound:t.sleeveRound,d[v])},A=(v,F)=>{if(!t)return 1;const N=r[v];return N==="yoke"?Vs(t.yokeRise,d[v],F):J4(N==="body"?t.bodyRise:t.sleeveRise,d[v])},f=v=>l[v].reduce((F,N)=>F+(a[N].width??q2),0)*o,O=v=>{if(r[v]==="yoke")return 2*Math.PI;const F=l[v].map(n),N=F.map(($,R)=>Math.abs(_4(F[(R+1)%F.length]-$))),J=[...N].sort(($,R)=>$-R)[Math.floor(N.length/2)];return N.filter($=>$<J*5).reduce(($,R)=>$+R,0)*Fe},p=new Float64Array(L.length);let B=0;L.forEach((v,F)=>{l[F].length&&((i[F]??"round")==="round"&&(B=F),p[F]=f(B)*u(B)/O(B))});const b=(v,F)=>(a[v].rise??c)*o*A(F,n(v)),E=v=>s?p[v]:1/p[v],w=new Float64Array(a.length).fill(NaN),g=new Float64Array(a.length).fill(NaN);for(let v=0;v<=h;v++){for(const F of l[v]){const N=T1(a[F]).filter(J=>Number.isFinite(w[J]));N.length&&(w[F]=N.reduce((J,$)=>J+w[$],0)/N.length+b(F,v)*E(v))}e9(l[v],w)}const D=l[h].map(v=>({lon:n(v),m:w[v]})).sort((v,F)=>v.lon-F.lon),k=v=>{let F=D.findIndex(R=>R.lon>=v);F<0&&(F=0);const N=(F-1+D.length)%D.length,J=(D[F].lon-D[N].lon+360)%360||1,$=Math.min(1,(v-D[N].lon+360)%360/J);return D[N].m*(1-$)+D[F].m*$},m=v=>S.get(v).reduce((F,N)=>F+l[N].reduce((J,$)=>J+b($,N),0)/l[N].length*p[N],0),M=s?(()=>{const v=p[0]**2/2+D.reduce(($,R)=>$+R.m,0)/D.length,F=[...S.keys()].filter($=>$!=="yoke").map($=>({span:O(S.get($)[0]),spread:m($)})),N=F.reduce(($,R)=>$+R.span*R.spread,0)/F.reduce(($,R)=>$+R.span,0),J=(v+N)/2;return{unit:J,divide:1-v/J}})():void 0,T=v=>Math.asin(Math.max(-1,Math.min(1,v)))/Fe;for(let v=0;v<=h;v++){for(const F of l[v]){const N=k(n(F))-w[F];g[F]=M?T(M.divide+N/M.unit):U4(N)}Qs(l[v],g,(i[v]??"round")==="round")}return S.forEach((v,F)=>{if(F==="yoke")return;const N=[],J=[];let $=0,R=0;for(const Q of v){const X=l[Q].reduce((j,G)=>j+b(G,Q),0)/l[Q].length;N.push($+X*E(Q)/2),J.push(R+X/2),$+=X*E(Q),R+=X}if(M){v.forEach((Q,X)=>{for(const j of l[Q])g[j]=T(M.divide-(1+M.divide)*N[X]/$)});return}let V=v.length-1;for(;V>0&&R-J[V]<Xs(F);)V--;const i1=zs(K5)/N[V];v.forEach((Q,X)=>{const j=X<=V?U4(N[X]*i1):K5+(90-K5)*(J[X]-J[V])/(R-J[V]);for(const G of l[Q])g[G]=-Math.min(90,j)})}),g},q5=3,Qs=(e,n,o)=>{const t=e.length;if(t<2*q5+1)return;const s=e.map(a=>n[a]);e.forEach((a,L)=>{let r=0,i=0;for(let c=-q5;c<=q5;c++){const l=o?(L+c+t)%t:L+c;l<0||l>=t||(r+=s[l],i++)}n[a]=r/i})},e9=(e,n)=>{const o=e.length,t=e.map(a=>Number.isFinite(n[a])),s=t.indexOf(!0);if(s<0){for(const a of e)n[a]=0;return}for(let a=1;a<o;a++){if(t[(s+a)%o])continue;let L=1;for(;!t[(s+a+L)%o];)L++;const r=n[e[(s+a-1)%o]],i=n[e[(s+a+L)%o]];for(let c=1;c<=L;c++){const l=c/(L+1);n[e[(s+a+c-1)%o]]=r*(1-l)+i*l}a+=L-1}},n9=15,o9=(e,{round:n,pieceOf:o,edge:t},s)=>{const a=e.slice(),L=-80*Math.PI/180,r=L+Math.PI/2,i=new Map;for(let l=0;l<e.length;l++){const h=o(n[l]);if(h==="yoke"||t[l]>=0)continue;i.has(h)||i.set(h,new Map);const d=i.get(h),S=d.get(n[l]);S?(S[0]+=e[l],S[1]++):d.set(n[l],[e[l],1])}const c=new Map;for(const[l,h]of i){const d=[...h.values()].map(([A,f])=>A/f).sort((A,f)=>f-A);if(d.length<2)continue;const S=d[d.length-1],u=d[Math.max(0,d.length-1-Math.round(n9/s))];u>S&&S>L&&c.set(l,{start:u,end:S,by:S-L})}for(let l=0;l<e.length;l++){const h=c.get(o(n[l]));if(!h||e[l]>=h.start)continue;const d=(h.start-e[l])/(h.start-h.end),S=1+2*h.by/(h.start-h.end);a[l]=d<=1?e[l]-h.by*d*d:L-r*(1-Math.exp(-S*(h.end-e[l])/r))}return a},n2=e=>e-Math.floor(e),t9=e=>{if(e.length===1)return e[0];let n=0,o=0;for(const t of e)n+=Math.cos(2*Math.PI*t),o+=Math.sin(2*Math.PI*t);return n2(Math.atan2(o,n)/(2*Math.PI))},K4=2**20,g0=e=>Math.round(e*K4)/K4+0,s9=(e,n,o,t=!1)=>{const{stitches:s,rounds:a,roundPieces:L,roundKinds:r,roundHeight:i}=e,c=s.length,l=new Float64Array(c).fill(NaN),h=new Int32Array(c).fill(-1);let d;if(a.forEach((k,m)=>{const y=k.filter(M=>b0(s[M]));if(y.length!==0){if(y.forEach(M=>h[M]=m),L[m]==="yoke"&&(r[m]??"round")==="round"){const M=y.map(T=>E2(s[T]));d=d===void 0?_3(y.length):L9(J3(d,M)),y.forEach((T,v)=>l[T]=n2((d[v]+d[v+1])/2));return}y.forEach(M=>{const T=T1(s[M]).filter(v=>Number.isFinite(l[v]));T.length&&(l[M]=t9(T.map(v=>l[v])))}),i9(y,l)}}),!d)throw new Error("a jumper needs a yoke for a globe to be laid on it");const S=[];for(let k=0;k<c;k++)h[k]>=0&&S.push(k);const u=S.length,A=new Int32Array(c).fill(-1);S.forEach((k,m)=>A[k]=m);const{edge:f,edges:O}=r9(e,A,u),p=k=>(l[k]-.5)*360,B=Zs(e,p,n,o,t),b=Int32Array.from(S,k=>h[k]),E=Math.PI/180,w=o9(Float64Array.from(S,k=>Math.max(-90,Math.min(90,B[k]))*E),{round:b,pieceOf:k=>L[k],edge:f},i*n),g=new Float32Array(u*3),D=new Int32Array(u).fill(-1);return S.forEach((k,m)=>{const y=p(k)*E;g[m*3]=g0(Math.cos(w[m])*Math.cos(y)),g[m*3+1]=g0(Math.cos(w[m])*Math.sin(y)),g[m*3+2]=g0(Math.sin(w[m]));const M=T1(s[k]).find(T=>A[T]>=0);M!==void 0&&(D[m]=A[M])}),{ids:Int32Array.from(S),dir:g,turn:Float64Array.from(S,k=>l[k]),round:b,rounds:a.length,below:D,edge:f,edges:O,pieces:L,short:a.map((k,m)=>(r[m]??"round")!=="round"),plain:a9(e,A,f)}},a9=({stitches:e,rounds:n,roundKinds:o},t,s)=>{const a=new Uint8Array(s.length),L=n.map(i=>i.filter(c=>t[c]>=0));L.forEach((i,c)=>{if((o[c]??"round")==="round")for(const l of i)e[l].type==="k1"&&s[t[l]]<0&&(a[t[l]]=1)});const r=i=>{t[i]>=0&&(a[t[i]]=0)};for(const i of L){const c=i.length;i.forEach((l,h)=>{if(E2(e[l]))for(const S of[-2,-1,1,2]){const u=i[(h+S+c)%c];r(u),Math.abs(S)===1&&T1(e[u]).forEach(r)}const d=T1(e[l]);d.length>1&&d.forEach(r)})}return a},r9=({stitches:e,rounds:n,roundPieces:o},t,s)=>{const a=new Int32Array(s).fill(-1),L=[],r=l=>b0(l)&&["p1","bindOffPurl"].includes(k2(l)),i=n.map(l=>l.some(h=>r(e[h])));let c=!1;return n.forEach((l,h)=>{const d=l.filter(u=>b0(e[u]));if(!d.length)return;const S=d.every(u=>e[u].type==="castOn");if(!i[h]&&!S){c=!1;return}(!c||L[L.length-1]!==o[h])&&L.push(o[h]),c=!0;for(const u of d)a[t[u]]=L.length-1}),{edge:a,edges:L}},q4=.25,L9=e=>{const n=e.length-1;return e.map((o,t)=>o*(1-q4)+(e[0]+t/n)*q4)},i9=(e,n)=>{const o=e.length,t=e.map(r=>Number.isFinite(n[r])),s=t.indexOf(!0);if(s<0){e.forEach((r,i)=>n[r]=(i+.5)/o);return}const a=[];for(let r=0;r<o;r++){const i=(r+1)%o;if(!t[r]||!t[i])continue;const c=n2(n[e[i]]-n[e[r]]);c<.5&&a.push(c)}a.sort((r,i)=>r-i);const L=a.length?a[Math.floor(a.length/2)]:1/o;for(let r=1;r<o;r++){const i=(s+r)%o;if(t[i])continue;let c=1;for(;!t[(i+c)%o];)c++;const l=n[e[(i-1+o)%o]],h=n[e[(i+c)%o]],d=n2(h-l);for(let S=0;S<c;S++){const u=e[(i+S)%o];d<=(c+1)*L*2.5?n[u]=n2(l+d*(S+1)/(c+1)):n[u]=S<c/2?n2(l+L*(S+1)):n2(h-L*(c-S))}r+=c-1}},Y2=4096,Y4=e=>{const n=Math.sin(66.56*Math.PI/180),o=Math.PI*(3-Math.sqrt(5)),t=new Float32Array(Y2*3);for(let s=0;s<Y2;s++){const a=n+(1-n)*(s+.5)/Y2,L=Math.sqrt(1-a*a);t.set([g0(L*Math.cos(s*o)),g0(L*Math.sin(s*o)),g0(e*a)],s*3)}return t};let Y5;const c9=e=>{const n=[0,0,0,0];for(const o of e)n[o]++;return n},z5=e=>e.indexOf(Math.max(...e)),l9=(e,n,o,t)=>{const{edge:s,edges:a}=e;if(a.length===0)return;const L=a.map(()=>[0,0,0,0]);for(let c=0;c<n.length;c++)s[c]>=0&&L[s[c]][n[c]]++;Y5??(Y5={north:Y4(1),south:Y4(-1)});const r=c=>c9(J5(c,o,t,new Uint8Array(Y2))),i=a.map((c,l)=>{if(c==="yoke")return z5(r(Y5.north));if(c!=="body")return z5(L[l]);const h=L[l].reduce((d,S)=>d+S,0);return z5(r(Y5.south).map((d,S)=>d/Y2+L[l][S]/h))});for(let c=0;c<n.length;c++)s[c]>=0&&(n[c]=i[s[c]])},h9=(e,n,o,t,s=new Uint8Array(e.ids.length))=>(J5(e.dir,n,o,s),l9(e,s,n,o),s),X5=Math.PI/180,z4=(e,n)=>{const o=new Array(9).fill(0);for(let t=0;t<3;t++)for(let s=0;s<3;s++)for(let a=0;a<3;a++)o[t*3+s]+=e[t*3+a]*n[a*3+s];return o},V5=([e,n,o],t)=>{const s=Math.cos(t),a=Math.sin(t),L=1-s;return[L*e*e+s,L*e*n-a*o,L*e*o+a*n,L*e*n+a*o,L*n*n+s,L*n*o-a*e,L*e*o-a*n,L*n*o+a*e,L*o*o+s]},X4=({lat:e,lon:n,tilt:o})=>z4(V5([0,0,1],n*X5),z4(V5([0,1,0],-e*X5),V5([1,0,0],o*X5))),V4=["A","B","C","D"],S9=(e,n,o)=>h9(e,X4(n),Ks(n),n.two,o);var A9={round:JSON.parse('{"k1":{"yokeRise":[[0.996,0.994,0.963,0.936,0.932,0.924,0.898,0.87,0.87,0.898,0.924,0.932,0.936,0.963,0.994,0.996],[1.011,0.99,0.958,0.94,0.947,0.95,0.918,0.88,0.88,0.918,0.95,0.947,0.94,0.958,0.99,1.011],[1.014,0.98,0.943,0.928,0.953,0.979,0.954,0.911,0.911,0.954,0.979,0.953,0.928,0.943,0.98,1.014],[1.011,0.982,0.945,0.92,0.952,1.005,1.003,0.976,0.976,1.003,1.005,0.952,0.92,0.945,0.982,1.011],[1.03,1.021,0.999,0.972,0.992,1.038,1.047,1.038,1.038,1.047,1.038,0.992,0.972,0.999,1.021,1.03],[1.054,1.057,1.055,1.042,1.047,1.065,1.064,1.059,1.059,1.064,1.065,1.047,1.042,1.055,1.057,1.054],[1.061,1.065,1.071,1.066,1.067,1.073,1.067,1.06,1.06,1.067,1.073,1.067,1.066,1.071,1.065,1.061],[1.06,1.063,1.069,1.064,1.066,1.072,1.065,1.06,1.06,1.065,1.072,1.066,1.064,1.069,1.063,1.06],[1.058,1.061,1.066,1.061,1.063,1.069,1.063,1.059,1.059,1.063,1.069,1.063,1.061,1.066,1.061,1.058],[1.057,1.059,1.062,1.057,1.06,1.067,1.062,1.058,1.058,1.062,1.067,1.06,1.057,1.062,1.059,1.057],[1.055,1.057,1.059,1.053,1.057,1.064,1.06,1.057,1.057,1.06,1.064,1.057,1.053,1.059,1.057,1.055],[1.055,1.057,1.058,1.053,1.055,1.062,1.058,1.055,1.055,1.058,1.062,1.055,1.053,1.058,1.057,1.055],[1.054,1.055,1.06,1.057,1.057,1.062,1.058,1.055,1.055,1.058,1.062,1.057,1.057,1.06,1.055,1.054],[1.052,1.053,1.059,1.058,1.058,1.061,1.057,1.054,1.054,1.057,1.061,1.058,1.058,1.059,1.053,1.052],[1.051,1.046,1.049,1.054,1.053,1.05,1.049,1.053,1.053,1.049,1.05,1.053,1.054,1.049,1.046,1.051],[1.049,1.035,1.032,1.047,1.044,1.031,1.038,1.051,1.051,1.038,1.031,1.044,1.047,1.032,1.035,1.049]],"yokeRound":[0.85,0.903,0.977,1.047,1.072,1.022,0.949,0.892,0.836,0.779,0.732,0.696,0.68,0.682,0.688,0.692],"bodyRise":[1.056,1.053,1.053,1.054,1.054,1.054,1.053,1.053,1.052,1.052,1.052,1.051,1.051,1.05,1.049,1.048],"bodyRound":[0.939,0.947,0.955,0.96,0.963,0.966,0.968,0.97,0.971,0.97,0.968,0.963,0.955,0.944,0.935,0.929],"sleeveRise":[1.061,1.05,1.049,1.051,1.051,1.051,1.05,1.048,1.047,1.039,1.02,0.997,0.966,0.929,0.904,0.897],"sleeveRound":[0.912,0.922,0.947,0.977,0.998,1.012,1.016,1.015,1.012,1.01,1.003,0.964,0.881,0.811,0.814,0.856]},"k2":{"yokeRise":[[0.99,0.993,0.959,0.922,0.917,0.92,0.904,0.879,0.879,0.904,0.92,0.917,0.922,0.959,0.993,0.99],[0.996,0.987,0.958,0.93,0.932,0.943,0.925,0.892,0.892,0.925,0.943,0.932,0.93,0.958,0.987,0.996],[1.003,0.977,0.945,0.921,0.936,0.972,0.96,0.926,0.926,0.96,0.972,0.936,0.921,0.945,0.977,1.003],[1.009,0.982,0.946,0.916,0.94,0.999,1.007,0.986,0.986,1.007,0.999,0.94,0.916,0.946,0.982,1.009],[1.03,1.021,1.001,0.972,0.99,1.038,1.048,1.04,1.04,1.048,1.038,0.99,0.972,1.001,1.021,1.03],[1.057,1.06,1.06,1.046,1.05,1.067,1.065,1.06,1.06,1.065,1.067,1.05,1.046,1.06,1.06,1.057],[1.064,1.069,1.075,1.07,1.07,1.075,1.067,1.061,1.061,1.067,1.075,1.07,1.07,1.075,1.069,1.064],[1.062,1.067,1.074,1.069,1.07,1.074,1.066,1.061,1.061,1.066,1.074,1.07,1.069,1.074,1.067,1.062],[1.061,1.065,1.071,1.066,1.068,1.072,1.064,1.06,1.06,1.064,1.072,1.068,1.066,1.071,1.065,1.061],[1.059,1.063,1.068,1.062,1.064,1.069,1.062,1.058,1.058,1.062,1.069,1.064,1.062,1.068,1.063,1.059],[1.058,1.061,1.065,1.059,1.062,1.067,1.06,1.056,1.056,1.06,1.067,1.062,1.059,1.065,1.061,1.058],[1.057,1.06,1.063,1.057,1.059,1.065,1.058,1.055,1.055,1.058,1.065,1.059,1.057,1.063,1.06,1.057],[1.056,1.059,1.063,1.058,1.06,1.064,1.057,1.055,1.055,1.057,1.064,1.06,1.058,1.063,1.059,1.056],[1.055,1.058,1.063,1.06,1.061,1.063,1.056,1.054,1.054,1.056,1.063,1.061,1.06,1.063,1.058,1.055],[1.055,1.055,1.058,1.057,1.058,1.057,1.053,1.053,1.053,1.053,1.057,1.058,1.057,1.058,1.055,1.055],[1.054,1.049,1.046,1.051,1.052,1.045,1.047,1.053,1.053,1.047,1.045,1.052,1.051,1.046,1.049,1.054]],"yokeRound":[0.849,0.903,0.978,1.051,1.074,1.02,0.949,0.894,0.839,0.791,0.745,0.701,0.679,0.68,0.686,0.69],"bodyRise":[1.061,1.055,1.054,1.055,1.054,1.054,1.054,1.053,1.053,1.052,1.052,1.052,1.051,1.05,1.049,1.048],"bodyRound":[0.937,0.944,0.951,0.956,0.96,0.963,0.966,0.968,0.97,0.972,0.972,0.969,0.961,0.95,0.94,0.934],"sleeveRise":[1.06,1.051,1.05,1.052,1.052,1.051,1.05,1.048,1.046,1.041,1.034,1.012,0.976,0.94,0.911,0.893],"sleeveRound":[0.928,0.932,0.952,0.977,0.997,1.012,1.021,1.022,1.016,1.009,1.007,0.993,0.933,0.852,0.826,0.855]},"k3":{"yokeRise":[[1.009,1.007,0.98,0.945,0.937,0.935,0.907,0.872,0.872,0.907,0.935,0.937,0.945,0.98,1.007,1.009],[1.018,1.001,0.974,0.952,0.955,0.958,0.922,0.875,0.875,0.922,0.958,0.955,0.952,0.974,1.001,1.018],[1.009,0.982,0.956,0.941,0.954,0.98,0.952,0.902,0.902,0.952,0.98,0.954,0.941,0.956,0.982,1.009],[1.01,0.992,0.972,0.944,0.956,1.005,1.002,0.97,0.97,1.002,1.005,0.956,0.944,0.972,0.992,1.01],[1.042,1.042,1.033,1.006,1.014,1.047,1.05,1.037,1.037,1.05,1.047,1.014,1.006,1.033,1.042,1.042],[1.066,1.072,1.074,1.062,1.066,1.077,1.069,1.063,1.063,1.069,1.077,1.066,1.062,1.074,1.072,1.066],[1.067,1.074,1.081,1.073,1.074,1.082,1.071,1.065,1.065,1.071,1.082,1.074,1.073,1.081,1.074,1.067],[1.065,1.071,1.079,1.071,1.073,1.079,1.07,1.063,1.063,1.07,1.079,1.073,1.071,1.079,1.071,1.065],[1.063,1.069,1.076,1.069,1.07,1.077,1.068,1.061,1.061,1.068,1.077,1.07,1.069,1.076,1.069,1.063],[1.061,1.066,1.072,1.065,1.067,1.073,1.066,1.06,1.06,1.066,1.073,1.067,1.065,1.072,1.066,1.061],[1.059,1.064,1.069,1.061,1.064,1.071,1.064,1.058,1.058,1.064,1.071,1.064,1.061,1.069,1.064,1.059],[1.058,1.063,1.067,1.06,1.062,1.069,1.063,1.057,1.057,1.063,1.069,1.062,1.06,1.067,1.063,1.058],[1.057,1.062,1.067,1.062,1.063,1.068,1.062,1.057,1.057,1.062,1.068,1.063,1.062,1.067,1.062,1.057],[1.056,1.062,1.068,1.063,1.063,1.068,1.061,1.055,1.055,1.061,1.068,1.063,1.063,1.068,1.062,1.056],[1.056,1.059,1.064,1.061,1.061,1.064,1.059,1.055,1.055,1.059,1.064,1.061,1.061,1.064,1.059,1.056],[1.055,1.055,1.055,1.057,1.057,1.055,1.055,1.055,1.055,1.055,1.055,1.057,1.057,1.055,1.055,1.055]],"yokeRound":[0.868,0.927,0.993,1.039,1.049,1.006,0.941,0.89,0.844,0.797,0.75,0.709,0.691,0.693,0.699,0.703],"bodyRise":[1.059,1.056,1.055,1.055,1.055,1.054,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.05,1.049,1.047],"bodyRound":[0.944,0.951,0.957,0.962,0.965,0.968,0.971,0.973,0.975,0.977,0.978,0.975,0.967,0.954,0.944,0.94],"sleeveRise":[1.064,1.054,1.051,1.053,1.052,1.051,1.05,1.048,1.046,1.043,1.038,1.018,0.979,0.941,0.916,0.903],"sleeveRound":[0.942,0.944,0.962,0.984,1,1.014,1.024,1.024,1.017,1.009,1.008,1.004,0.954,0.87,0.837,0.865]},"k4":{"yokeRise":[[1.016,1.026,1.024,1.004,0.976,0.962,0.979,1.006,1.006,0.979,0.962,0.976,1.004,1.024,1.026,1.016],[1.025,1.013,1.005,0.999,0.985,0.978,0.992,1.016,1.016,0.992,0.978,0.985,0.999,1.005,1.013,1.025],[1.022,0.992,0.974,0.971,0.978,0.997,1.016,1.031,1.031,1.016,0.997,0.978,0.971,0.974,0.992,1.022],[1.026,1.005,0.988,0.97,0.98,1.018,1.04,1.048,1.048,1.04,1.018,0.98,0.97,0.988,1.005,1.026],[1.053,1.05,1.045,1.027,1.029,1.051,1.059,1.061,1.061,1.059,1.051,1.029,1.027,1.045,1.05,1.053],[1.068,1.072,1.076,1.068,1.067,1.07,1.066,1.066,1.066,1.066,1.07,1.067,1.068,1.076,1.072,1.068],[1.066,1.07,1.076,1.072,1.07,1.07,1.065,1.065,1.065,1.065,1.07,1.07,1.072,1.076,1.07,1.066],[1.064,1.067,1.073,1.07,1.068,1.067,1.062,1.063,1.063,1.062,1.067,1.068,1.07,1.073,1.067,1.064],[1.062,1.065,1.07,1.067,1.065,1.064,1.06,1.061,1.061,1.06,1.064,1.065,1.067,1.07,1.065,1.062],[1.06,1.063,1.067,1.064,1.063,1.062,1.059,1.059,1.059,1.059,1.062,1.063,1.064,1.067,1.063,1.06],[1.059,1.061,1.065,1.062,1.061,1.059,1.056,1.058,1.058,1.056,1.059,1.061,1.062,1.065,1.061,1.059],[1.058,1.06,1.064,1.061,1.059,1.057,1.054,1.056,1.056,1.054,1.057,1.059,1.061,1.064,1.06,1.058],[1.057,1.06,1.063,1.061,1.059,1.056,1.052,1.055,1.055,1.052,1.056,1.059,1.061,1.063,1.06,1.057],[1.057,1.059,1.063,1.061,1.059,1.055,1.052,1.054,1.054,1.052,1.055,1.059,1.061,1.063,1.059,1.057],[1.057,1.057,1.06,1.06,1.055,1.051,1.051,1.055,1.055,1.051,1.051,1.055,1.06,1.06,1.057,1.057],[1.056,1.054,1.053,1.056,1.051,1.043,1.047,1.055,1.055,1.047,1.043,1.051,1.056,1.053,1.054,1.056]],"yokeRound":[0.891,0.943,1.001,1.036,1.027,0.963,0.89,0.833,0.786,0.745,0.704,0.679,0.678,0.688,0.698,0.704],"bodyRise":[1.06,1.058,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.928,0.933,0.938,0.94,0.941,0.941,0.941,0.94,0.939,0.937,0.933,0.926,0.915,0.902,0.89,0.883],"sleeveRise":[1.05,1.053,1.055,1.054,1.054,1.053,1.052,1.051,1.05,1.049,1.047,1.042,1.022,0.984,0.951,0.935],"sleeveRound":[0.87,0.894,0.931,0.963,0.985,1.001,1.016,1.026,1.022,1.011,1.005,0.999,0.962,0.887,0.838,0.839]},"xs":{"yokeRise":[[0.947,0.897,0.868,0.877,0.914,0.92,0.889,0.86,0.858,0.877,0.9,0.911,0.907,0.91,0.95,0.98],[0.968,0.907,0.873,0.892,0.946,0.955,0.903,0.861,0.864,0.904,0.939,0.937,0.917,0.912,0.953,0.995],[0.992,0.928,0.888,0.898,0.956,0.983,0.933,0.887,0.894,0.946,0.98,0.953,0.919,0.918,0.96,1.009],[1.016,0.972,0.937,0.926,0.962,1.008,0.989,0.959,0.965,1.001,1.017,0.976,0.948,0.959,0.989,1.024],[1.048,1.031,1.016,1.006,1.025,1.051,1.043,1.031,1.035,1.05,1.058,1.034,1.02,1.031,1.039,1.05],[1.064,1.061,1.063,1.063,1.072,1.077,1.064,1.059,1.061,1.068,1.079,1.072,1.065,1.068,1.064,1.064],[1.063,1.063,1.069,1.07,1.074,1.077,1.065,1.06,1.061,1.068,1.079,1.074,1.068,1.069,1.064,1.063],[1.061,1.062,1.068,1.068,1.072,1.075,1.064,1.059,1.06,1.067,1.077,1.072,1.066,1.067,1.063,1.061],[1.059,1.06,1.066,1.066,1.07,1.073,1.063,1.057,1.059,1.065,1.074,1.069,1.063,1.065,1.06,1.059],[1.058,1.058,1.064,1.064,1.068,1.071,1.061,1.056,1.057,1.063,1.071,1.065,1.058,1.061,1.059,1.058],[1.057,1.057,1.062,1.062,1.065,1.068,1.059,1.054,1.056,1.061,1.068,1.061,1.052,1.057,1.058,1.057],[1.056,1.057,1.061,1.062,1.064,1.066,1.058,1.054,1.055,1.06,1.067,1.061,1.054,1.057,1.058,1.057],[1.056,1.056,1.061,1.062,1.065,1.067,1.058,1.053,1.054,1.06,1.067,1.064,1.059,1.059,1.057,1.056],[1.055,1.055,1.06,1.061,1.065,1.068,1.059,1.053,1.054,1.06,1.068,1.065,1.061,1.06,1.057,1.056],[1.055,1.052,1.054,1.059,1.065,1.068,1.06,1.053,1.053,1.059,1.067,1.065,1.059,1.057,1.056,1.056],[1.055,1.048,1.047,1.055,1.064,1.066,1.059,1.053,1.053,1.058,1.066,1.065,1.057,1.053,1.053,1.056]],"yokeRound":[0.879,0.936,0.997,1.032,1.023,0.966,0.904,0.855,0.814,0.777,0.739,0.715,0.715,0.726,0.736,0.742],"bodyRise":[1.06,1.058,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.947,0.958,0.97,0.979,0.983,0.984,0.982,0.978,0.972,0.964,0.953,0.939,0.923,0.911,0.905,0.905],"sleeveRise":[1.047,1.052,1.055,1.054,1.053,1.052,1.05,1.048,1.045,1.044,1.043,1.042,1.034,1.019,1.018,1.029],"sleeveRound":[1.014,1.014,1.023,1.03,1.028,1.024,1.024,1.025,1.026,1.025,1.021,1.013,0.985,0.914,0.836,0.797]},"s":{"yokeRise":[[0.966,0.913,0.88,0.889,0.905,0.884,0.857,0.85,0.85,0.852,0.854,0.859,0.871,0.897,0.955,0.994],[0.984,0.923,0.887,0.908,0.944,0.927,0.878,0.853,0.856,0.875,0.887,0.887,0.891,0.907,0.956,1.004],[1.008,0.953,0.913,0.933,0.99,0.994,0.941,0.908,0.912,0.944,0.964,0.947,0.928,0.928,0.968,1.017],[1.035,1.005,0.976,0.981,1.03,1.051,1.025,1.007,1.01,1.03,1.045,1.02,0.986,0.982,1.005,1.035],[1.058,1.052,1.046,1.045,1.066,1.078,1.065,1.057,1.057,1.067,1.08,1.067,1.048,1.047,1.05,1.056],[1.067,1.069,1.076,1.076,1.082,1.085,1.07,1.061,1.061,1.071,1.085,1.08,1.074,1.074,1.068,1.066],[1.065,1.068,1.074,1.075,1.08,1.083,1.07,1.061,1.061,1.071,1.084,1.079,1.073,1.073,1.067,1.065],[1.062,1.065,1.071,1.071,1.076,1.079,1.068,1.059,1.06,1.069,1.08,1.076,1.07,1.07,1.065,1.062],[1.061,1.062,1.066,1.067,1.072,1.076,1.066,1.058,1.058,1.067,1.077,1.073,1.068,1.067,1.063,1.061],[1.059,1.06,1.063,1.064,1.069,1.074,1.064,1.056,1.056,1.064,1.076,1.072,1.065,1.065,1.061,1.06],[1.058,1.059,1.062,1.062,1.066,1.071,1.063,1.055,1.054,1.062,1.074,1.07,1.062,1.063,1.06,1.059],[1.057,1.058,1.062,1.061,1.064,1.07,1.062,1.054,1.053,1.06,1.072,1.068,1.061,1.061,1.059,1.058],[1.056,1.057,1.062,1.062,1.065,1.07,1.061,1.054,1.054,1.061,1.071,1.067,1.06,1.06,1.058,1.057],[1.056,1.057,1.062,1.063,1.066,1.07,1.061,1.054,1.054,1.062,1.072,1.067,1.059,1.059,1.058,1.057],[1.056,1.055,1.058,1.061,1.065,1.069,1.06,1.053,1.053,1.061,1.071,1.066,1.057,1.054,1.055,1.057],[1.056,1.052,1.051,1.057,1.064,1.067,1.059,1.053,1.053,1.059,1.068,1.065,1.053,1.045,1.05,1.057]],"yokeRound":[0.906,0.958,1.031,1.079,1.049,0.968,0.9,0.851,0.81,0.77,0.732,0.709,0.709,0.721,0.734,0.743],"bodyRise":[1.06,1.058,1.057,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.948,0.957,0.966,0.973,0.976,0.977,0.975,0.971,0.966,0.96,0.952,0.941,0.929,0.918,0.912,0.911],"sleeveRise":[1.051,1.054,1.055,1.054,1.054,1.052,1.049,1.044,1.04,1.041,1.042,1.043,1.037,1.016,1.003,1.006],"sleeveRound":[1.022,1.02,1.025,1.03,1.03,1.03,1.031,1.034,1.036,1.037,1.037,1.034,1.013,0.952,0.877,0.837]},"m":{"yokeRise":[[0.977,0.968,0.964,0.962,0.941,0.892,0.859,0.851,0.853,0.86,0.879,0.913,0.945,0.957,0.976,0.989],[0.997,0.987,0.978,0.981,0.985,0.953,0.909,0.891,0.896,0.919,0.946,0.966,0.979,0.97,0.971,0.993],[1.026,1.014,0.995,1,1.033,1.033,0.997,0.981,0.988,1.013,1.036,1.033,1.011,0.985,0.985,1.013],[1.053,1.053,1.041,1.034,1.065,1.08,1.06,1.049,1.053,1.07,1.087,1.07,1.045,1.037,1.036,1.046],[1.069,1.083,1.09,1.076,1.085,1.095,1.078,1.066,1.067,1.083,1.099,1.087,1.082,1.09,1.076,1.066],[1.073,1.09,1.106,1.094,1.094,1.099,1.081,1.069,1.07,1.085,1.103,1.095,1.096,1.103,1.083,1.07],[1.071,1.088,1.105,1.094,1.092,1.098,1.081,1.069,1.07,1.084,1.101,1.095,1.094,1.099,1.081,1.069],[1.068,1.084,1.1,1.09,1.088,1.093,1.077,1.066,1.067,1.08,1.096,1.091,1.089,1.093,1.077,1.066],[1.064,1.079,1.095,1.086,1.084,1.088,1.074,1.063,1.064,1.076,1.091,1.086,1.084,1.087,1.074,1.063],[1.062,1.075,1.089,1.082,1.081,1.085,1.072,1.062,1.062,1.073,1.088,1.083,1.08,1.083,1.071,1.062],[1.06,1.071,1.084,1.078,1.078,1.083,1.07,1.06,1.061,1.072,1.086,1.081,1.077,1.08,1.069,1.06],[1.059,1.068,1.081,1.076,1.076,1.081,1.069,1.059,1.059,1.07,1.084,1.078,1.074,1.077,1.067,1.058],[1.058,1.068,1.08,1.075,1.074,1.08,1.068,1.058,1.058,1.068,1.082,1.077,1.072,1.075,1.066,1.057],[1.057,1.068,1.081,1.075,1.074,1.08,1.068,1.058,1.058,1.068,1.082,1.076,1.072,1.075,1.065,1.057],[1.057,1.066,1.078,1.073,1.072,1.077,1.066,1.057,1.057,1.066,1.079,1.074,1.07,1.072,1.064,1.057],[1.056,1.062,1.072,1.07,1.068,1.07,1.063,1.057,1.057,1.063,1.072,1.07,1.066,1.066,1.061,1.057]],"yokeRound":[0.971,1.022,1.096,1.127,1.068,0.978,0.905,0.849,0.804,0.761,0.723,0.698,0.693,0.704,0.716,0.722],"bodyRise":[1.063,1.057,1.055,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.915,0.922,0.929,0.932,0.933,0.934,0.933,0.93,0.927,0.923,0.919,0.913,0.905,0.9,0.901,0.904],"sleeveRise":[1.06,1.051,1.051,1.053,1.051,1.046,1.029,1.005,1,1.021,1.041,1.049,1.051,1.049,1.047,1.047],"sleeveRound":[1.088,1.055,1.037,1.035,1.035,1.033,1.032,1.037,1.047,1.053,1.054,1.05,1.03,0.975,0.907,0.867]},"l":{"yokeRise":[[0.936,0.91,0.898,0.908,0.924,0.906,0.868,0.85,0.855,0.886,0.948,0.971,0.939,0.918,0.937,0.955],[0.988,0.969,0.967,0.996,1.027,0.997,0.916,0.862,0.88,0.952,1.03,1.053,1.011,0.968,0.972,0.994],[1.03,1.037,1.057,1.086,1.114,1.084,0.977,0.894,0.928,1.03,1.111,1.13,1.094,1.043,1.019,1.025],[1.05,1.085,1.134,1.153,1.156,1.125,1.031,0.955,0.987,1.079,1.15,1.173,1.161,1.119,1.064,1.044],[1.067,1.114,1.182,1.199,1.181,1.143,1.072,1.027,1.042,1.101,1.166,1.198,1.203,1.165,1.096,1.064],[1.076,1.121,1.19,1.206,1.184,1.145,1.091,1.064,1.069,1.108,1.167,1.199,1.206,1.17,1.104,1.073],[1.074,1.114,1.175,1.189,1.169,1.136,1.09,1.068,1.071,1.103,1.155,1.182,1.188,1.156,1.097,1.071],[1.071,1.106,1.16,1.173,1.156,1.126,1.085,1.066,1.069,1.097,1.143,1.167,1.171,1.143,1.091,1.068],[1.068,1.1,1.151,1.163,1.148,1.12,1.081,1.064,1.066,1.092,1.136,1.159,1.162,1.135,1.086,1.065],[1.065,1.098,1.149,1.161,1.146,1.118,1.079,1.062,1.063,1.089,1.134,1.158,1.16,1.133,1.084,1.062],[1.063,1.099,1.157,1.169,1.15,1.121,1.079,1.06,1.061,1.087,1.135,1.162,1.167,1.138,1.084,1.06],[1.061,1.106,1.176,1.185,1.159,1.128,1.081,1.059,1.06,1.086,1.136,1.166,1.175,1.146,1.086,1.059],[1.061,1.114,1.197,1.203,1.168,1.134,1.084,1.058,1.059,1.086,1.137,1.168,1.18,1.152,1.088,1.058],[1.06,1.119,1.21,1.214,1.174,1.139,1.086,1.058,1.059,1.087,1.138,1.168,1.181,1.156,1.09,1.058],[1.06,1.124,1.219,1.218,1.174,1.141,1.087,1.058,1.058,1.087,1.138,1.167,1.184,1.164,1.095,1.058],[1.06,1.129,1.23,1.222,1.173,1.14,1.086,1.058,1.058,1.085,1.134,1.164,1.187,1.173,1.099,1.058]],"yokeRound":[1.115,1.164,1.244,1.269,1.167,1.032,0.934,0.855,0.794,0.745,0.706,0.686,0.692,0.705,0.714,0.719],"bodyRise":[1.087,1.061,1.053,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.955,0.965,0.973,0.975,0.972,0.967,0.962,0.956,0.949,0.941,0.931,0.918,0.903,0.886,0.872,0.864],"sleeveRise":[1.249,1.193,1.116,1.084,1.085,1.083,1.082,1.082,1.077,1.067,1.056,1.052,1.043,1.007,0.949,0.906],"sleeveRound":[1.172,1.177,1.18,1.163,1.126,1.094,1.1,1.138,1.161,1.141,1.093,1.052,1.018,0.961,0.915,0.915]},"xl":{"yokeRise":[[0.949,0.921,0.915,0.922,0.925,0.905,0.872,0.85,0.848,0.874,0.924,0.949,0.929,0.918,0.954,0.977],[1,0.982,0.985,1.008,1.025,0.993,0.919,0.864,0.876,0.945,1.02,1.042,1.007,0.979,0.994,1.013],[1.04,1.054,1.082,1.105,1.114,1.078,0.985,0.908,0.931,1.028,1.113,1.135,1.1,1.056,1.035,1.037],[1.058,1.099,1.158,1.174,1.159,1.118,1.038,0.976,0.997,1.077,1.154,1.186,1.171,1.126,1.073,1.052],[1.071,1.119,1.19,1.204,1.175,1.131,1.071,1.039,1.048,1.095,1.162,1.201,1.203,1.161,1.097,1.068],[1.078,1.122,1.187,1.199,1.171,1.131,1.086,1.067,1.069,1.1,1.157,1.194,1.199,1.16,1.099,1.074],[1.076,1.114,1.171,1.183,1.159,1.124,1.085,1.07,1.071,1.096,1.145,1.177,1.18,1.145,1.093,1.073],[1.072,1.105,1.155,1.166,1.146,1.115,1.08,1.067,1.068,1.09,1.133,1.16,1.162,1.131,1.086,1.069],[1.068,1.097,1.142,1.153,1.136,1.107,1.075,1.064,1.065,1.084,1.123,1.146,1.147,1.121,1.081,1.065],[1.065,1.092,1.135,1.147,1.131,1.104,1.073,1.062,1.063,1.081,1.117,1.138,1.139,1.116,1.078,1.063],[1.063,1.092,1.14,1.151,1.134,1.106,1.073,1.06,1.061,1.08,1.117,1.14,1.143,1.12,1.079,1.061],[1.062,1.104,1.168,1.172,1.143,1.112,1.074,1.059,1.06,1.08,1.122,1.154,1.168,1.141,1.085,1.059],[1.062,1.125,1.218,1.211,1.16,1.121,1.077,1.058,1.059,1.081,1.13,1.179,1.211,1.178,1.096,1.059],[1.061,1.144,1.262,1.251,1.179,1.13,1.08,1.058,1.058,1.083,1.139,1.202,1.248,1.21,1.107,1.058],[1.061,1.152,1.283,1.269,1.19,1.137,1.082,1.058,1.058,1.084,1.144,1.209,1.261,1.228,1.115,1.058],[1.061,1.154,1.288,1.273,1.192,1.138,1.082,1.058,1.058,1.084,1.143,1.207,1.264,1.238,1.12,1.058]],"yokeRound":[1.136,1.184,1.248,1.252,1.148,1.007,0.902,0.833,0.781,0.738,0.703,0.687,0.696,0.713,0.724,0.73],"bodyRise":[1.089,1.062,1.053,1.057,1.056,1.056,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.962,0.97,0.977,0.98,0.98,0.976,0.97,0.963,0.955,0.946,0.934,0.92,0.903,0.884,0.868,0.858],"sleeveRise":[1.29,1.231,1.195,1.156,1.118,1.105,1.103,1.103,1.094,1.075,1.058,1.051,1.04,1,0.942,0.908],"sleeveRound":[1.207,1.199,1.215,1.219,1.178,1.139,1.152,1.196,1.213,1.17,1.097,1.045,1.009,0.953,0.914,0.922]},"2xl":{"yokeRise":[[0.958,0.933,0.925,0.925,0.93,0.917,0.883,0.858,0.858,0.885,0.93,0.948,0.928,0.919,0.953,0.98],[1.009,0.993,0.993,1.001,1.01,0.992,0.932,0.882,0.892,0.952,1.02,1.037,1,0.975,0.994,1.016],[1.048,1.062,1.082,1.078,1.068,1.055,0.993,0.936,0.953,1.024,1.097,1.113,1.075,1.042,1.035,1.042],[1.067,1.108,1.156,1.15,1.126,1.104,1.047,1.002,1.017,1.075,1.138,1.163,1.151,1.116,1.075,1.059],[1.08,1.128,1.189,1.19,1.164,1.131,1.081,1.053,1.061,1.101,1.155,1.188,1.193,1.158,1.099,1.074],[1.082,1.124,1.182,1.184,1.159,1.129,1.089,1.072,1.075,1.102,1.148,1.178,1.186,1.152,1.098,1.077],[1.076,1.112,1.164,1.167,1.145,1.118,1.084,1.07,1.073,1.094,1.133,1.159,1.165,1.137,1.09,1.073],[1.072,1.103,1.148,1.153,1.134,1.109,1.079,1.067,1.069,1.088,1.122,1.144,1.149,1.125,1.085,1.069],[1.069,1.096,1.136,1.142,1.127,1.104,1.076,1.065,1.066,1.083,1.114,1.134,1.137,1.117,1.081,1.066],[1.066,1.092,1.13,1.136,1.122,1.102,1.074,1.063,1.064,1.08,1.111,1.128,1.131,1.115,1.08,1.064],[1.064,1.095,1.139,1.14,1.122,1.103,1.074,1.061,1.062,1.079,1.111,1.128,1.135,1.12,1.081,1.061],[1.062,1.109,1.171,1.16,1.128,1.108,1.075,1.06,1.06,1.079,1.116,1.139,1.155,1.142,1.088,1.06],[1.062,1.128,1.212,1.19,1.14,1.116,1.078,1.059,1.059,1.082,1.124,1.158,1.192,1.178,1.1,1.059],[1.062,1.137,1.237,1.213,1.152,1.123,1.08,1.059,1.059,1.084,1.133,1.175,1.221,1.206,1.11,1.059],[1.062,1.138,1.242,1.22,1.158,1.125,1.081,1.058,1.059,1.085,1.137,1.181,1.23,1.217,1.115,1.058],[1.062,1.138,1.241,1.219,1.157,1.123,1.079,1.058,1.059,1.085,1.136,1.179,1.23,1.221,1.118,1.058]],"yokeRound":[1.13,1.174,1.222,1.213,1.109,0.983,0.892,0.823,0.77,0.731,0.701,0.687,0.694,0.711,0.722,0.728],"bodyRise":[1.081,1.057,1.052,1.056,1.056,1.056,1.055,1.055,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.957,0.966,0.973,0.975,0.972,0.967,0.962,0.956,0.949,0.942,0.932,0.921,0.906,0.89,0.875,0.866],"sleeveRise":[1.222,1.17,1.15,1.129,1.1,1.089,1.088,1.089,1.085,1.072,1.059,1.052,1.05,1.028,0.977,0.932],"sleeveRound":[1.158,1.146,1.155,1.16,1.129,1.093,1.096,1.138,1.171,1.154,1.099,1.049,1.006,0.942,0.887,0.874]},"3xl":{"yokeRise":[[0.962,0.927,0.907,0.919,0.95,0.937,0.89,0.862,0.869,0.902,0.936,0.935,0.908,0.909,0.951,0.982],[1.011,0.988,0.98,0.995,1.017,1.004,0.947,0.9,0.91,0.966,1.013,1.01,0.985,0.975,0.994,1.018],[1.052,1.06,1.073,1.071,1.069,1.063,1.016,0.969,0.979,1.034,1.073,1.067,1.061,1.054,1.043,1.047],[1.074,1.106,1.142,1.138,1.123,1.108,1.067,1.036,1.042,1.079,1.116,1.125,1.133,1.123,1.084,1.066],[1.083,1.119,1.165,1.168,1.151,1.127,1.089,1.07,1.072,1.097,1.136,1.157,1.167,1.149,1.1,1.076],[1.08,1.112,1.154,1.158,1.141,1.119,1.089,1.075,1.076,1.094,1.128,1.147,1.157,1.138,1.094,1.075],[1.075,1.102,1.139,1.142,1.126,1.108,1.083,1.071,1.072,1.087,1.115,1.133,1.141,1.124,1.086,1.07],[1.071,1.094,1.126,1.129,1.115,1.1,1.078,1.068,1.069,1.081,1.105,1.121,1.129,1.114,1.081,1.067],[1.068,1.088,1.116,1.119,1.107,1.094,1.074,1.065,1.066,1.077,1.098,1.112,1.12,1.107,1.077,1.065],[1.065,1.085,1.112,1.114,1.103,1.091,1.072,1.063,1.064,1.074,1.093,1.106,1.114,1.103,1.075,1.063],[1.063,1.087,1.12,1.116,1.103,1.093,1.072,1.061,1.062,1.074,1.094,1.105,1.113,1.105,1.076,1.061],[1.063,1.101,1.148,1.131,1.106,1.099,1.074,1.06,1.061,1.076,1.101,1.111,1.124,1.122,1.082,1.06],[1.062,1.123,1.192,1.156,1.111,1.104,1.076,1.059,1.06,1.08,1.111,1.123,1.153,1.161,1.099,1.059],[1.062,1.138,1.224,1.175,1.115,1.107,1.077,1.059,1.06,1.083,1.119,1.136,1.185,1.202,1.116,1.059],[1.062,1.141,1.232,1.179,1.115,1.106,1.077,1.058,1.059,1.084,1.123,1.143,1.198,1.219,1.124,1.058],[1.061,1.139,1.229,1.177,1.112,1.101,1.074,1.058,1.059,1.082,1.121,1.143,1.198,1.219,1.124,1.058]],"yokeRound":[1.099,1.145,1.19,1.168,1.054,0.933,0.851,0.792,0.748,0.713,0.683,0.667,0.674,0.691,0.705,0.712],"bodyRise":[1.081,1.058,1.052,1.056,1.056,1.056,1.055,1.055,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.953,0.961,0.967,0.969,0.967,0.963,0.958,0.953,0.947,0.94,0.932,0.922,0.91,0.895,0.883,0.875],"sleeveRise":[1.188,1.142,1.115,1.092,1.066,1.063,1.066,1.066,1.066,1.062,1.055,1.052,1.051,1.045,1.022,0.994],"sleeveRound":[1.141,1.117,1.107,1.106,1.085,1.06,1.053,1.071,1.104,1.111,1.08,1.043,1,0.928,0.857,0.832]},"4xl":{"yokeRise":[[0.969,0.948,0.929,0.933,0.955,0.939,0.892,0.864,0.865,0.893,0.936,0.944,0.911,0.903,0.94,0.975],[1.018,1.004,0.997,1.005,1.02,1.004,0.946,0.901,0.913,0.965,1.013,1.022,0.995,0.977,0.992,1.017],[1.057,1.072,1.084,1.072,1.066,1.061,1.014,0.971,0.987,1.041,1.082,1.084,1.073,1.062,1.05,1.05],[1.078,1.117,1.15,1.132,1.112,1.103,1.067,1.039,1.051,1.089,1.126,1.132,1.135,1.127,1.089,1.068],[1.086,1.127,1.168,1.157,1.136,1.12,1.089,1.073,1.079,1.104,1.139,1.151,1.16,1.149,1.101,1.075],[1.082,1.116,1.153,1.145,1.126,1.111,1.088,1.077,1.079,1.097,1.127,1.138,1.146,1.136,1.093,1.073],[1.076,1.104,1.135,1.13,1.114,1.1,1.081,1.073,1.074,1.089,1.113,1.124,1.13,1.12,1.085,1.068],[1.072,1.096,1.122,1.118,1.104,1.092,1.076,1.069,1.07,1.082,1.103,1.113,1.119,1.11,1.08,1.065],[1.068,1.089,1.114,1.11,1.097,1.087,1.072,1.066,1.067,1.078,1.097,1.106,1.112,1.104,1.076,1.063],[1.065,1.086,1.112,1.106,1.093,1.086,1.071,1.064,1.064,1.076,1.094,1.101,1.108,1.102,1.075,1.062],[1.063,1.088,1.118,1.107,1.093,1.089,1.072,1.062,1.062,1.076,1.097,1.1,1.108,1.107,1.078,1.061],[1.062,1.102,1.146,1.12,1.097,1.097,1.075,1.06,1.061,1.08,1.106,1.106,1.121,1.129,1.088,1.06],[1.062,1.123,1.191,1.144,1.103,1.108,1.08,1.06,1.06,1.084,1.115,1.115,1.147,1.169,1.105,1.06],[1.061,1.137,1.221,1.162,1.109,1.115,1.083,1.059,1.06,1.086,1.12,1.123,1.17,1.202,1.12,1.059],[1.061,1.14,1.228,1.167,1.112,1.119,1.085,1.059,1.06,1.085,1.12,1.125,1.177,1.211,1.124,1.059],[1.061,1.14,1.228,1.167,1.113,1.121,1.086,1.059,1.06,1.082,1.114,1.122,1.176,1.209,1.123,1.058]],"yokeRound":[1.106,1.148,1.191,1.164,1.036,0.901,0.817,0.759,0.717,0.684,0.66,0.655,0.671,0.69,0.703,0.709],"bodyRise":[1.077,1.058,1.053,1.057,1.057,1.056,1.055,1.055,1.054,1.054,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.949,0.957,0.963,0.965,0.963,0.959,0.954,0.95,0.945,0.939,0.932,0.924,0.913,0.901,0.89,0.884],"sleeveRise":[1.172,1.141,1.112,1.073,1.048,1.051,1.056,1.057,1.059,1.059,1.055,1.052,1.052,1.05,1.041,1.027],"sleeveRound":[1.115,1.089,1.077,1.07,1.056,1.047,1.044,1.052,1.076,1.091,1.074,1.041,0.997,0.922,0.847,0.813]}}'),fitted:JSON.parse('{"k1":{"yokeRise":[[0.917,0.905,0.89,0.901,0.924,0.917,0.887,0.863,0.863,0.887,0.917,0.924,0.901,0.89,0.905,0.917],[0.895,0.89,0.893,0.917,0.941,0.932,0.893,0.863,0.863,0.893,0.932,0.941,0.917,0.893,0.89,0.895],[0.88,0.882,0.896,0.918,0.945,0.95,0.913,0.88,0.88,0.913,0.95,0.945,0.918,0.896,0.882,0.88],[0.892,0.904,0.917,0.917,0.944,0.976,0.96,0.932,0.932,0.96,0.976,0.944,0.917,0.917,0.904,0.892],[0.955,0.97,0.983,0.971,0.986,1.019,1.012,0.998,0.998,1.012,1.019,0.986,0.971,0.983,0.97,0.955],[1.026,1.035,1.046,1.039,1.045,1.055,1.047,1.042,1.042,1.047,1.055,1.045,1.039,1.046,1.035,1.026],[1.053,1.055,1.063,1.063,1.067,1.071,1.06,1.057,1.057,1.06,1.071,1.067,1.063,1.063,1.055,1.053],[1.054,1.057,1.062,1.062,1.068,1.07,1.06,1.057,1.057,1.06,1.07,1.068,1.062,1.062,1.057,1.054],[1.055,1.059,1.063,1.061,1.064,1.067,1.06,1.057,1.057,1.06,1.067,1.064,1.061,1.063,1.059,1.055],[1.055,1.059,1.062,1.057,1.06,1.065,1.059,1.056,1.056,1.059,1.065,1.06,1.057,1.062,1.059,1.055],[1.054,1.057,1.06,1.055,1.058,1.062,1.056,1.054,1.054,1.056,1.062,1.058,1.055,1.06,1.057,1.054],[1.054,1.056,1.059,1.055,1.058,1.059,1.053,1.052,1.052,1.053,1.059,1.058,1.055,1.059,1.056,1.054],[1.054,1.055,1.059,1.057,1.058,1.059,1.051,1.051,1.051,1.051,1.059,1.058,1.057,1.059,1.055,1.054],[1.053,1.053,1.055,1.055,1.057,1.057,1.05,1.051,1.051,1.05,1.057,1.057,1.055,1.055,1.053,1.053],[1.051,1.042,1.041,1.049,1.05,1.041,1.039,1.049,1.049,1.039,1.041,1.05,1.049,1.041,1.042,1.051],[1.05,1.029,1.018,1.039,1.039,1.015,1.025,1.047,1.047,1.025,1.015,1.039,1.039,1.018,1.029,1.05]],"yokeRound":[0.835,0.884,0.953,1.02,1.045,0.995,0.923,0.871,0.822,0.771,0.728,0.695,0.681,0.683,0.69,0.694],"bodyRise":[1.056,1.052,1.053,1.054,1.054,1.054,1.053,1.053,1.052,1.052,1.052,1.051,1.051,1.05,1.048,1.047],"bodyRound":[0.938,0.946,0.953,0.958,0.961,0.964,0.966,0.968,0.968,0.967,0.964,0.959,0.952,0.943,0.934,0.929],"sleeveRise":[1.065,1.052,1.05,1.052,1.052,1.052,1.051,1.05,1.048,1.045,1.038,1.021,0.988,0.954,0.931,0.919],"sleeveRound":[0.919,0.928,0.949,0.973,0.993,1.007,1.014,1.014,1.011,1.007,1.001,0.965,0.881,0.807,0.801,0.837]},"k2":{"yokeRise":[[0.93,0.941,0.946,0.952,0.964,0.952,0.91,0.869,0.869,0.91,0.952,0.964,0.952,0.946,0.941,0.93],[0.903,0.92,0.942,0.96,0.976,0.969,0.92,0.871,0.871,0.92,0.969,0.976,0.96,0.942,0.92,0.903],[0.883,0.901,0.928,0.946,0.971,0.986,0.944,0.893,0.893,0.944,0.986,0.971,0.946,0.928,0.901,0.883],[0.904,0.919,0.936,0.932,0.96,1.005,0.99,0.96,0.96,0.99,1.005,0.96,0.932,0.936,0.919,0.904],[0.976,0.992,1.003,0.984,0.999,1.038,1.038,1.029,1.029,1.038,1.038,0.999,0.984,1.003,0.992,0.976],[1.039,1.051,1.065,1.052,1.055,1.071,1.063,1.056,1.056,1.063,1.071,1.055,1.052,1.065,1.051,1.039],[1.058,1.065,1.077,1.073,1.076,1.082,1.067,1.06,1.06,1.067,1.082,1.076,1.073,1.077,1.065,1.058],[1.059,1.066,1.076,1.072,1.075,1.08,1.066,1.06,1.06,1.066,1.08,1.075,1.072,1.076,1.066,1.059],[1.059,1.066,1.075,1.07,1.072,1.078,1.065,1.059,1.059,1.065,1.078,1.072,1.07,1.075,1.066,1.059],[1.058,1.065,1.073,1.066,1.068,1.075,1.065,1.058,1.058,1.065,1.075,1.068,1.066,1.073,1.065,1.058],[1.057,1.064,1.071,1.063,1.065,1.072,1.063,1.057,1.057,1.063,1.072,1.065,1.063,1.071,1.064,1.057],[1.056,1.063,1.069,1.061,1.063,1.07,1.062,1.056,1.056,1.062,1.07,1.063,1.061,1.069,1.063,1.056],[1.055,1.061,1.067,1.061,1.062,1.068,1.061,1.055,1.055,1.061,1.068,1.062,1.061,1.067,1.061,1.055],[1.055,1.061,1.067,1.062,1.063,1.068,1.059,1.054,1.054,1.059,1.068,1.063,1.062,1.067,1.061,1.055],[1.055,1.058,1.063,1.06,1.06,1.063,1.056,1.054,1.054,1.056,1.063,1.06,1.06,1.063,1.058,1.055],[1.055,1.053,1.053,1.054,1.055,1.053,1.051,1.054,1.054,1.051,1.053,1.055,1.054,1.053,1.053,1.055]],"yokeRound":[0.849,0.901,0.975,1.048,1.07,1.013,0.941,0.887,0.836,0.789,0.745,0.704,0.68,0.678,0.685,0.69],"bodyRise":[1.059,1.054,1.054,1.055,1.054,1.054,1.054,1.053,1.053,1.052,1.052,1.052,1.051,1.051,1.05,1.049],"bodyRound":[0.936,0.943,0.949,0.953,0.957,0.96,0.962,0.965,0.967,0.968,0.968,0.966,0.96,0.95,0.94,0.934],"sleeveRise":[1.061,1.052,1.05,1.052,1.052,1.051,1.05,1.049,1.047,1.043,1.037,1.018,0.983,0.946,0.918,0.902],"sleeveRound":[0.926,0.931,0.951,0.976,0.995,1.01,1.019,1.019,1.014,1.007,1.007,0.994,0.935,0.854,0.825,0.852]},"k3":{"yokeRise":[[0.898,0.917,0.944,0.964,0.966,0.941,0.897,0.864,0.864,0.897,0.941,0.966,0.964,0.944,0.917,0.898],[0.877,0.9,0.939,0.969,0.978,0.957,0.905,0.863,0.863,0.905,0.957,0.978,0.969,0.939,0.9,0.877],[0.864,0.886,0.927,0.95,0.964,0.971,0.929,0.885,0.885,0.929,0.971,0.964,0.95,0.927,0.886,0.864],[0.91,0.929,0.957,0.95,0.958,0.994,0.981,0.954,0.954,0.981,0.994,0.958,0.95,0.957,0.929,0.91],[1.003,1.017,1.032,1.015,1.017,1.043,1.037,1.027,1.027,1.037,1.043,1.017,1.015,1.032,1.017,1.003],[1.055,1.063,1.074,1.068,1.07,1.077,1.064,1.059,1.059,1.064,1.077,1.07,1.068,1.074,1.063,1.055],[1.059,1.066,1.077,1.075,1.078,1.082,1.067,1.062,1.062,1.067,1.082,1.078,1.075,1.077,1.066,1.059],[1.06,1.067,1.076,1.075,1.077,1.079,1.066,1.061,1.061,1.066,1.079,1.077,1.075,1.076,1.067,1.06],[1.059,1.067,1.077,1.072,1.074,1.077,1.066,1.06,1.06,1.066,1.077,1.074,1.072,1.077,1.067,1.059],[1.058,1.066,1.076,1.069,1.069,1.074,1.065,1.059,1.059,1.065,1.074,1.069,1.069,1.076,1.066,1.058],[1.057,1.065,1.074,1.066,1.066,1.072,1.063,1.057,1.057,1.063,1.072,1.066,1.066,1.074,1.065,1.057],[1.057,1.064,1.072,1.064,1.065,1.07,1.061,1.056,1.056,1.061,1.07,1.065,1.064,1.072,1.064,1.057],[1.056,1.063,1.07,1.063,1.064,1.069,1.061,1.055,1.055,1.061,1.069,1.064,1.063,1.07,1.063,1.056],[1.056,1.063,1.07,1.064,1.064,1.069,1.061,1.055,1.055,1.061,1.069,1.064,1.064,1.07,1.063,1.056],[1.055,1.061,1.066,1.062,1.061,1.064,1.058,1.055,1.055,1.058,1.064,1.061,1.062,1.066,1.061,1.055],[1.055,1.056,1.057,1.057,1.057,1.055,1.054,1.055,1.055,1.054,1.055,1.057,1.057,1.057,1.056,1.055]],"yokeRound":[0.869,0.925,0.989,1.032,1.041,0.996,0.932,0.882,0.835,0.791,0.748,0.709,0.692,0.694,0.7,0.704],"bodyRise":[1.058,1.056,1.055,1.055,1.055,1.054,1.054,1.053,1.053,1.053,1.052,1.052,1.051,1.05,1.048,1.046],"bodyRound":[0.947,0.953,0.958,0.962,0.965,0.968,0.97,0.972,0.974,0.975,0.976,0.973,0.966,0.955,0.945,0.94],"sleeveRise":[1.065,1.055,1.052,1.053,1.052,1.052,1.05,1.049,1.047,1.045,1.041,1.024,0.987,0.944,0.914,0.899],"sleeveRound":[0.934,0.938,0.957,0.979,0.996,1.01,1.021,1.022,1.014,1.006,1.007,1.003,0.953,0.869,0.837,0.868]},"k4":{"yokeRise":[[0.941,0.97,1.001,1.002,0.965,0.915,0.877,0.859,0.859,0.877,0.915,0.965,1.002,1.001,0.97,0.941],[0.932,0.952,0.982,0.995,0.974,0.931,0.888,0.869,0.869,0.888,0.931,0.974,0.995,0.982,0.952,0.932],[0.941,0.942,0.958,0.964,0.962,0.951,0.921,0.906,0.906,0.921,0.951,0.962,0.964,0.958,0.942,0.941],[0.988,0.984,0.985,0.964,0.96,0.982,0.98,0.974,0.974,0.98,0.982,0.96,0.964,0.985,0.984,0.988],[1.041,1.045,1.047,1.027,1.021,1.035,1.038,1.039,1.039,1.038,1.035,1.021,1.027,1.047,1.045,1.041],[1.061,1.068,1.076,1.072,1.069,1.068,1.062,1.064,1.064,1.062,1.068,1.069,1.072,1.076,1.068,1.061],[1.062,1.067,1.076,1.075,1.072,1.068,1.062,1.064,1.064,1.062,1.068,1.072,1.075,1.076,1.067,1.062],[1.061,1.066,1.074,1.073,1.069,1.066,1.06,1.062,1.062,1.06,1.066,1.069,1.073,1.074,1.066,1.061],[1.06,1.065,1.072,1.07,1.066,1.064,1.06,1.06,1.06,1.06,1.064,1.066,1.07,1.072,1.065,1.06],[1.059,1.063,1.07,1.067,1.064,1.063,1.059,1.059,1.059,1.059,1.063,1.064,1.067,1.07,1.063,1.059],[1.058,1.062,1.067,1.064,1.061,1.061,1.058,1.058,1.058,1.058,1.061,1.061,1.064,1.067,1.062,1.058],[1.057,1.061,1.066,1.062,1.06,1.059,1.055,1.056,1.056,1.055,1.059,1.06,1.062,1.066,1.061,1.057],[1.057,1.06,1.065,1.062,1.059,1.057,1.053,1.055,1.055,1.053,1.057,1.059,1.062,1.065,1.06,1.057],[1.056,1.06,1.065,1.062,1.058,1.055,1.052,1.054,1.054,1.052,1.055,1.058,1.062,1.065,1.06,1.056],[1.056,1.059,1.062,1.06,1.055,1.051,1.051,1.055,1.055,1.051,1.051,1.055,1.06,1.062,1.059,1.056],[1.056,1.055,1.055,1.057,1.05,1.041,1.047,1.055,1.055,1.047,1.041,1.05,1.057,1.055,1.055,1.056]],"yokeRound":[0.885,0.939,0.996,1.031,1.021,0.957,0.886,0.83,0.784,0.743,0.704,0.681,0.68,0.69,0.699,0.705],"bodyRise":[1.059,1.057,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.928,0.933,0.937,0.938,0.939,0.94,0.94,0.939,0.938,0.935,0.931,0.924,0.913,0.9,0.889,0.883],"sleeveRise":[1.051,1.053,1.055,1.054,1.054,1.053,1.053,1.052,1.05,1.049,1.048,1.044,1.027,0.989,0.953,0.935],"sleeveRound":[0.864,0.89,0.928,0.961,0.983,0.999,1.014,1.024,1.02,1.009,1.004,0.999,0.961,0.886,0.837,0.839]},"xs":{"yokeRise":[[0.882,0.866,0.865,0.89,0.93,0.935,0.897,0.861,0.855,0.875,0.905,0.916,0.895,0.869,0.874,0.889],[0.898,0.877,0.875,0.905,0.954,0.961,0.907,0.861,0.855,0.889,0.936,0.942,0.908,0.88,0.885,0.904],[0.952,0.915,0.898,0.909,0.952,0.978,0.93,0.882,0.878,0.916,0.964,0.949,0.914,0.906,0.928,0.959],[1.012,0.976,0.953,0.936,0.956,0.997,0.978,0.95,0.948,0.971,0.995,0.963,0.945,0.966,0.993,1.02],[1.048,1.035,1.029,1.016,1.025,1.045,1.031,1.023,1.023,1.03,1.046,1.029,1.022,1.038,1.045,1.052],[1.06,1.06,1.067,1.067,1.076,1.077,1.058,1.054,1.054,1.058,1.077,1.076,1.069,1.068,1.06,1.06],[1.061,1.061,1.068,1.071,1.078,1.079,1.063,1.058,1.057,1.063,1.079,1.078,1.07,1.066,1.06,1.061],[1.061,1.06,1.065,1.069,1.076,1.078,1.064,1.058,1.058,1.064,1.078,1.075,1.068,1.065,1.059,1.061],[1.06,1.059,1.063,1.065,1.073,1.077,1.064,1.057,1.057,1.064,1.077,1.073,1.065,1.063,1.058,1.059],[1.059,1.06,1.064,1.063,1.07,1.075,1.063,1.056,1.056,1.063,1.075,1.07,1.064,1.062,1.058,1.058],[1.058,1.059,1.064,1.062,1.067,1.073,1.063,1.055,1.055,1.063,1.073,1.067,1.062,1.063,1.058,1.058],[1.057,1.059,1.063,1.061,1.066,1.071,1.062,1.055,1.055,1.062,1.071,1.066,1.061,1.062,1.058,1.057],[1.057,1.058,1.063,1.062,1.066,1.07,1.061,1.054,1.054,1.061,1.07,1.066,1.062,1.062,1.058,1.056],[1.056,1.058,1.063,1.062,1.066,1.07,1.06,1.054,1.054,1.06,1.07,1.066,1.062,1.062,1.058,1.056],[1.056,1.057,1.061,1.061,1.066,1.069,1.06,1.054,1.054,1.06,1.069,1.065,1.061,1.06,1.057,1.056],[1.056,1.056,1.058,1.06,1.065,1.068,1.059,1.054,1.054,1.059,1.067,1.064,1.058,1.055,1.055,1.056]],"yokeRound":[0.874,0.928,0.987,1.022,1.013,0.957,0.895,0.846,0.807,0.773,0.738,0.717,0.718,0.728,0.737,0.743],"bodyRise":[1.06,1.058,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05,1.049],"bodyRound":[0.949,0.959,0.972,0.981,0.987,0.988,0.986,0.982,0.975,0.966,0.954,0.939,0.921,0.908,0.903,0.904],"sleeveRise":[1.046,1.052,1.054,1.054,1.054,1.052,1.051,1.049,1.047,1.045,1.044,1.044,1.035,1.02,1.017,1.025],"sleeveRound":[0.999,1.001,1.014,1.025,1.025,1.022,1.021,1.021,1.021,1.02,1.016,1.01,0.983,0.913,0.836,0.797]},"s":{"yokeRise":[[0.915,0.885,0.869,0.881,0.899,0.889,0.864,0.851,0.85,0.852,0.856,0.857,0.856,0.869,0.908,0.934],[0.933,0.896,0.881,0.898,0.929,0.927,0.884,0.854,0.851,0.867,0.889,0.885,0.873,0.88,0.913,0.945],[0.975,0.932,0.909,0.924,0.966,0.981,0.938,0.904,0.901,0.926,0.958,0.941,0.909,0.911,0.943,0.982],[1.023,0.991,0.972,0.976,1.012,1.036,1.015,0.999,0.998,1.012,1.034,1.011,0.976,0.976,1,1.028],[1.054,1.045,1.043,1.042,1.06,1.072,1.056,1.05,1.051,1.058,1.074,1.063,1.046,1.047,1.05,1.056],[1.064,1.065,1.07,1.072,1.081,1.085,1.066,1.057,1.057,1.067,1.084,1.081,1.073,1.072,1.065,1.064],[1.064,1.063,1.068,1.072,1.081,1.084,1.069,1.06,1.06,1.069,1.084,1.08,1.072,1.068,1.063,1.064],[1.062,1.062,1.067,1.071,1.078,1.081,1.067,1.059,1.059,1.067,1.08,1.077,1.07,1.066,1.061,1.062],[1.061,1.062,1.067,1.068,1.075,1.078,1.066,1.058,1.058,1.066,1.078,1.074,1.068,1.065,1.061,1.061],[1.06,1.062,1.066,1.065,1.072,1.076,1.065,1.057,1.057,1.065,1.077,1.072,1.065,1.065,1.061,1.06],[1.059,1.061,1.065,1.064,1.069,1.075,1.064,1.056,1.056,1.064,1.075,1.07,1.064,1.065,1.061,1.059],[1.058,1.06,1.064,1.062,1.068,1.073,1.062,1.055,1.055,1.063,1.074,1.068,1.063,1.064,1.06,1.058],[1.057,1.06,1.064,1.062,1.067,1.072,1.061,1.054,1.054,1.062,1.072,1.067,1.062,1.064,1.059,1.057],[1.057,1.059,1.064,1.063,1.067,1.071,1.061,1.054,1.054,1.062,1.072,1.067,1.063,1.063,1.059,1.057],[1.057,1.057,1.06,1.061,1.066,1.07,1.06,1.054,1.054,1.061,1.07,1.066,1.061,1.06,1.057,1.057],[1.057,1.054,1.055,1.058,1.064,1.067,1.059,1.054,1.054,1.059,1.067,1.064,1.058,1.053,1.054,1.057]],"yokeRound":[0.898,0.948,1.02,1.068,1.036,0.956,0.889,0.842,0.803,0.767,0.732,0.71,0.71,0.723,0.735,0.743],"bodyRise":[1.06,1.058,1.057,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.951,0.959,0.969,0.977,0.981,0.982,0.98,0.976,0.97,0.963,0.954,0.943,0.93,0.918,0.912,0.911],"sleeveRise":[1.052,1.054,1.055,1.055,1.054,1.053,1.05,1.046,1.043,1.042,1.042,1.043,1.037,1.015,0.997,0.995],"sleeveRound":[1.016,1.014,1.022,1.029,1.03,1.029,1.03,1.033,1.036,1.036,1.036,1.033,1.013,0.951,0.876,0.836]},"m":{"yokeRise":[[0.906,0.912,0.93,0.946,0.94,0.903,0.866,0.851,0.851,0.859,0.881,0.908,0.927,0.929,0.925,0.916],[0.91,0.915,0.944,0.971,0.982,0.958,0.905,0.868,0.865,0.896,0.941,0.961,0.961,0.947,0.926,0.918],[0.964,0.955,0.971,0.998,1.03,1.029,0.977,0.934,0.93,0.97,1.022,1.026,1,0.976,0.963,0.97],[1.033,1.03,1.036,1.038,1.064,1.078,1.046,1.021,1.02,1.045,1.077,1.065,1.041,1.038,1.033,1.035],[1.064,1.074,1.089,1.081,1.088,1.099,1.075,1.06,1.061,1.077,1.099,1.087,1.081,1.09,1.075,1.064],[1.068,1.078,1.098,1.098,1.101,1.105,1.082,1.067,1.068,1.083,1.104,1.1,1.098,1.098,1.078,1.068],[1.067,1.076,1.095,1.098,1.1,1.103,1.083,1.07,1.07,1.083,1.102,1.099,1.097,1.095,1.076,1.066],[1.065,1.076,1.096,1.094,1.095,1.097,1.079,1.067,1.067,1.079,1.097,1.094,1.094,1.095,1.076,1.065],[1.063,1.076,1.095,1.09,1.089,1.093,1.075,1.064,1.064,1.075,1.092,1.089,1.089,1.094,1.076,1.063],[1.061,1.075,1.092,1.085,1.085,1.091,1.074,1.062,1.062,1.074,1.091,1.084,1.084,1.091,1.075,1.061],[1.06,1.074,1.089,1.08,1.081,1.089,1.073,1.061,1.061,1.073,1.089,1.08,1.079,1.088,1.073,1.06],[1.059,1.072,1.086,1.076,1.077,1.086,1.071,1.059,1.059,1.072,1.086,1.077,1.075,1.085,1.071,1.059],[1.058,1.071,1.084,1.075,1.076,1.085,1.07,1.058,1.058,1.07,1.085,1.076,1.074,1.083,1.07,1.058],[1.058,1.07,1.084,1.075,1.076,1.084,1.07,1.058,1.058,1.07,1.085,1.076,1.074,1.083,1.07,1.058],[1.058,1.068,1.081,1.073,1.074,1.081,1.068,1.057,1.057,1.068,1.081,1.074,1.073,1.079,1.068,1.058],[1.057,1.065,1.074,1.07,1.07,1.074,1.064,1.057,1.057,1.065,1.075,1.071,1.069,1.073,1.064,1.058]],"yokeRound":[0.968,1.017,1.089,1.119,1.058,0.968,0.896,0.841,0.797,0.756,0.721,0.697,0.694,0.704,0.715,0.721],"bodyRise":[1.064,1.057,1.055,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.916,0.924,0.932,0.936,0.937,0.937,0.936,0.934,0.93,0.926,0.921,0.914,0.906,0.9,0.899,0.902],"sleeveRise":[1.061,1.051,1.051,1.053,1.051,1.047,1.03,1.005,0.999,1.019,1.041,1.049,1.051,1.05,1.048,1.047],"sleeveRound":[1.091,1.057,1.037,1.036,1.035,1.034,1.033,1.037,1.047,1.053,1.054,1.051,1.031,0.976,0.908,0.867]},"l":{"yokeRise":[[0.92,0.914,0.917,0.925,0.932,0.906,0.867,0.849,0.848,0.86,0.886,0.909,0.906,0.902,0.924,0.936],[0.953,0.94,0.958,0.999,1.029,1,0.92,0.854,0.852,0.911,0.984,1.012,0.987,0.956,0.957,0.967],[1.002,0.997,1.033,1.087,1.119,1.09,0.98,0.864,0.861,0.97,1.079,1.112,1.085,1.036,1.006,1.007],[1.034,1.051,1.112,1.157,1.167,1.14,1.035,0.913,0.909,1.024,1.13,1.164,1.158,1.113,1.051,1.034],[1.056,1.081,1.155,1.202,1.196,1.165,1.084,1,0.996,1.076,1.158,1.194,1.199,1.153,1.081,1.056],[1.067,1.088,1.159,1.212,1.202,1.167,1.108,1.06,1.059,1.103,1.162,1.2,1.207,1.154,1.087,1.068],[1.067,1.085,1.15,1.201,1.189,1.154,1.105,1.073,1.072,1.102,1.15,1.186,1.195,1.145,1.083,1.066],[1.064,1.083,1.144,1.187,1.175,1.141,1.096,1.069,1.068,1.093,1.136,1.17,1.181,1.138,1.081,1.064],[1.063,1.083,1.141,1.176,1.164,1.132,1.089,1.066,1.066,1.086,1.125,1.157,1.17,1.136,1.081,1.063],[1.061,1.087,1.146,1.175,1.16,1.129,1.086,1.063,1.063,1.082,1.122,1.152,1.167,1.14,1.084,1.061],[1.06,1.093,1.16,1.182,1.164,1.132,1.085,1.061,1.061,1.082,1.125,1.156,1.174,1.152,1.09,1.06],[1.059,1.099,1.175,1.194,1.169,1.136,1.085,1.059,1.059,1.083,1.131,1.164,1.188,1.168,1.096,1.059],[1.059,1.103,1.184,1.201,1.172,1.138,1.086,1.059,1.059,1.085,1.136,1.172,1.2,1.18,1.101,1.059],[1.058,1.105,1.189,1.203,1.173,1.14,1.087,1.058,1.058,1.087,1.14,1.175,1.204,1.186,1.103,1.058],[1.058,1.108,1.194,1.204,1.172,1.139,1.087,1.058,1.058,1.088,1.143,1.176,1.206,1.192,1.107,1.058],[1.058,1.111,1.198,1.205,1.169,1.136,1.085,1.058,1.058,1.089,1.144,1.175,1.208,1.199,1.111,1.058]],"yokeRound":[1.113,1.157,1.233,1.255,1.152,1.017,0.919,0.842,0.784,0.739,0.703,0.685,0.692,0.706,0.714,0.719],"bodyRise":[1.087,1.061,1.054,1.057,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.956,0.967,0.976,0.979,0.976,0.971,0.965,0.958,0.951,0.943,0.932,0.919,0.903,0.886,0.871,0.862],"sleeveRise":[1.248,1.193,1.119,1.086,1.085,1.083,1.082,1.083,1.078,1.067,1.057,1.052,1.046,1.014,0.957,0.915],"sleeveRound":[1.173,1.176,1.181,1.165,1.128,1.095,1.1,1.139,1.163,1.145,1.096,1.054,1.019,0.962,0.914,0.91]},"xl":{"yokeRise":[[0.928,0.919,0.939,0.954,0.935,0.893,0.857,0.843,0.84,0.852,0.888,0.923,0.927,0.91,0.921,0.942],[0.977,0.96,0.979,1.011,1.017,0.976,0.903,0.848,0.843,0.892,0.966,1.006,0.993,0.966,0.971,0.99],[1.025,1.025,1.067,1.113,1.12,1.07,0.961,0.862,0.855,0.948,1.066,1.116,1.098,1.056,1.028,1.029],[1.051,1.074,1.146,1.197,1.187,1.128,1.013,0.9,0.893,1.004,1.129,1.184,1.182,1.134,1.072,1.051],[1.066,1.092,1.168,1.221,1.208,1.159,1.067,0.975,0.971,1.063,1.159,1.204,1.209,1.16,1.091,1.067],[1.071,1.091,1.158,1.209,1.2,1.169,1.111,1.051,1.05,1.109,1.167,1.195,1.2,1.152,1.09,1.071],[1.068,1.087,1.147,1.189,1.18,1.157,1.119,1.081,1.081,1.119,1.155,1.176,1.182,1.141,1.085,1.068],[1.066,1.084,1.138,1.172,1.162,1.14,1.106,1.078,1.078,1.106,1.138,1.158,1.165,1.132,1.082,1.066],[1.063,1.082,1.131,1.159,1.149,1.127,1.093,1.07,1.07,1.092,1.125,1.146,1.153,1.125,1.08,1.063],[1.062,1.082,1.131,1.154,1.141,1.117,1.083,1.064,1.064,1.082,1.114,1.137,1.147,1.124,1.08,1.061],[1.06,1.087,1.143,1.162,1.142,1.113,1.078,1.061,1.061,1.077,1.109,1.134,1.15,1.132,1.084,1.06],[1.06,1.1,1.174,1.19,1.154,1.114,1.076,1.06,1.06,1.075,1.11,1.143,1.172,1.158,1.094,1.059],[1.059,1.115,1.216,1.231,1.173,1.119,1.076,1.059,1.059,1.076,1.116,1.162,1.213,1.201,1.11,1.059],[1.059,1.126,1.245,1.259,1.188,1.126,1.078,1.059,1.059,1.078,1.125,1.182,1.25,1.238,1.123,1.059],[1.058,1.132,1.258,1.268,1.191,1.128,1.078,1.059,1.058,1.079,1.129,1.189,1.266,1.258,1.131,1.058],[1.058,1.137,1.267,1.27,1.188,1.125,1.076,1.058,1.058,1.079,1.127,1.188,1.27,1.268,1.137,1.058]],"yokeRound":[1.141,1.182,1.24,1.243,1.141,1.003,0.901,0.833,0.78,0.736,0.702,0.687,0.696,0.712,0.724,0.73],"bodyRise":[1.088,1.063,1.054,1.057,1.056,1.056,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.961,0.97,0.979,0.982,0.981,0.977,0.972,0.965,0.957,0.947,0.936,0.921,0.904,0.885,0.868,0.859],"sleeveRise":[1.286,1.227,1.191,1.153,1.116,1.103,1.102,1.101,1.092,1.073,1.058,1.051,1.041,1,0.941,0.908],"sleeveRound":[1.197,1.194,1.214,1.216,1.173,1.136,1.151,1.195,1.209,1.165,1.092,1.043,1.009,0.954,0.914,0.922]},"2xl":{"yokeRise":[[0.968,0.949,0.932,0.918,0.907,0.888,0.867,0.851,0.849,0.859,0.879,0.897,0.904,0.914,0.954,0.981],[1.008,0.987,0.984,0.992,0.993,0.967,0.908,0.857,0.852,0.896,0.96,0.99,0.977,0.969,0.993,1.017],[1.04,1.041,1.07,1.086,1.073,1.04,0.958,0.872,0.866,0.947,1.046,1.084,1.069,1.047,1.037,1.042],[1.061,1.083,1.144,1.172,1.149,1.105,1.014,0.916,0.91,1.007,1.111,1.156,1.157,1.125,1.077,1.06],[1.074,1.097,1.164,1.206,1.191,1.152,1.076,0.996,0.993,1.073,1.153,1.19,1.196,1.153,1.093,1.074],[1.074,1.091,1.148,1.189,1.181,1.158,1.113,1.061,1.061,1.112,1.158,1.178,1.18,1.139,1.088,1.074],[1.07,1.084,1.133,1.166,1.158,1.142,1.116,1.082,1.082,1.116,1.142,1.154,1.157,1.124,1.081,1.069],[1.066,1.08,1.123,1.151,1.143,1.128,1.104,1.079,1.079,1.104,1.127,1.14,1.144,1.116,1.078,1.066],[1.064,1.078,1.117,1.141,1.134,1.117,1.091,1.072,1.072,1.091,1.117,1.131,1.134,1.111,1.076,1.064],[1.062,1.078,1.116,1.136,1.128,1.109,1.082,1.066,1.066,1.082,1.109,1.125,1.128,1.109,1.075,1.062],[1.061,1.082,1.124,1.138,1.126,1.107,1.078,1.062,1.062,1.078,1.107,1.122,1.128,1.114,1.078,1.061],[1.06,1.094,1.153,1.156,1.13,1.109,1.077,1.06,1.06,1.078,1.109,1.126,1.143,1.137,1.088,1.06],[1.059,1.112,1.195,1.187,1.14,1.113,1.077,1.059,1.059,1.079,1.115,1.138,1.178,1.182,1.107,1.059],[1.059,1.125,1.224,1.211,1.15,1.117,1.078,1.059,1.059,1.08,1.121,1.153,1.212,1.224,1.125,1.059],[1.059,1.128,1.232,1.216,1.152,1.116,1.077,1.059,1.059,1.08,1.123,1.158,1.225,1.241,1.132,1.059],[1.059,1.128,1.231,1.215,1.148,1.109,1.074,1.059,1.059,1.078,1.119,1.157,1.226,1.243,1.133,1.059]],"yokeRound":[1.114,1.154,1.2,1.19,1.09,0.97,0.882,0.814,0.761,0.723,0.695,0.681,0.69,0.708,0.72,0.726],"bodyRise":[1.085,1.06,1.053,1.056,1.056,1.056,1.055,1.055,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.953,0.963,0.971,0.974,0.972,0.968,0.962,0.956,0.95,0.942,0.932,0.921,0.906,0.89,0.875,0.866],"sleeveRise":[1.23,1.181,1.153,1.13,1.102,1.09,1.09,1.09,1.085,1.072,1.059,1.052,1.05,1.03,0.981,0.937],"sleeveRound":[1.164,1.15,1.157,1.161,1.131,1.093,1.095,1.137,1.171,1.155,1.099,1.049,1.007,0.944,0.887,0.872]},"3xl":{"yokeRise":[[0.98,0.968,0.943,0.94,0.974,0.971,0.919,0.876,0.863,0.866,0.869,0.872,0.874,0.866,0.896,0.96],[1.018,1.002,0.996,1.01,1.034,1.02,0.949,0.876,0.858,0.892,0.94,0.961,0.958,0.947,0.964,1.007],[1.052,1.053,1.079,1.092,1.089,1.071,0.991,0.893,0.873,0.945,1.023,1.051,1.057,1.052,1.04,1.048],[1.072,1.091,1.143,1.162,1.143,1.117,1.041,0.944,0.929,1.013,1.096,1.126,1.141,1.127,1.085,1.071],[1.079,1.098,1.155,1.183,1.166,1.143,1.092,1.023,1.016,1.079,1.134,1.158,1.17,1.143,1.094,1.079],[1.075,1.089,1.138,1.166,1.15,1.138,1.117,1.077,1.074,1.111,1.133,1.145,1.156,1.128,1.085,1.074],[1.07,1.083,1.125,1.149,1.133,1.122,1.113,1.088,1.087,1.11,1.119,1.128,1.14,1.116,1.08,1.07],[1.067,1.081,1.118,1.136,1.122,1.111,1.1,1.082,1.081,1.098,1.108,1.118,1.128,1.11,1.077,1.067],[1.065,1.079,1.113,1.127,1.116,1.104,1.088,1.073,1.073,1.086,1.101,1.111,1.119,1.105,1.075,1.064],[1.063,1.079,1.113,1.122,1.11,1.099,1.079,1.066,1.066,1.078,1.095,1.105,1.113,1.103,1.074,1.063],[1.062,1.083,1.121,1.122,1.108,1.098,1.076,1.062,1.062,1.074,1.093,1.101,1.11,1.104,1.076,1.061],[1.061,1.096,1.147,1.134,1.108,1.101,1.076,1.06,1.06,1.074,1.095,1.101,1.114,1.118,1.082,1.06],[1.06,1.113,1.183,1.154,1.112,1.105,1.077,1.059,1.059,1.077,1.103,1.107,1.136,1.155,1.1,1.06],[1.06,1.123,1.205,1.167,1.116,1.11,1.08,1.059,1.059,1.081,1.113,1.118,1.168,1.204,1.122,1.059],[1.059,1.125,1.208,1.169,1.117,1.112,1.08,1.059,1.059,1.083,1.12,1.127,1.187,1.23,1.134,1.059],[1.059,1.124,1.206,1.167,1.116,1.11,1.08,1.059,1.059,1.085,1.124,1.131,1.191,1.235,1.136,1.059]],"yokeRound":[1.1,1.138,1.176,1.151,1.038,0.919,0.839,0.781,0.738,0.704,0.676,0.662,0.669,0.688,0.702,0.709],"bodyRise":[1.083,1.059,1.052,1.056,1.056,1.056,1.055,1.055,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.95,0.959,0.967,0.97,0.968,0.965,0.96,0.954,0.948,0.941,0.933,0.923,0.91,0.895,0.882,0.874],"sleeveRise":[1.19,1.144,1.117,1.093,1.066,1.063,1.066,1.066,1.066,1.063,1.056,1.052,1.051,1.046,1.025,0.999],"sleeveRound":[1.141,1.118,1.109,1.107,1.086,1.061,1.053,1.072,1.104,1.112,1.081,1.043,1.001,0.928,0.857,0.832]},"4xl":{"yokeRise":[[0.987,0.986,0.962,0.947,0.975,0.973,0.921,0.879,0.867,0.87,0.873,0.879,0.894,0.885,0.89,0.949],[1.027,1.022,1.015,1.017,1.034,1.022,0.952,0.882,0.868,0.909,0.956,0.973,0.97,0.957,0.965,1.005],[1.059,1.07,1.09,1.09,1.085,1.073,0.999,0.906,0.895,0.97,1.043,1.062,1.063,1.061,1.05,1.052],[1.077,1.102,1.147,1.149,1.129,1.115,1.053,0.967,0.959,1.038,1.105,1.122,1.137,1.135,1.096,1.075],[1.082,1.106,1.157,1.167,1.144,1.133,1.099,1.046,1.043,1.093,1.129,1.141,1.16,1.149,1.101,1.08],[1.077,1.096,1.14,1.15,1.129,1.124,1.113,1.088,1.087,1.11,1.121,1.127,1.145,1.133,1.092,1.075],[1.072,1.089,1.127,1.134,1.115,1.11,1.103,1.087,1.085,1.1,1.108,1.113,1.129,1.121,1.086,1.071],[1.068,1.085,1.117,1.122,1.107,1.101,1.09,1.077,1.076,1.087,1.099,1.105,1.117,1.112,1.081,1.067],[1.066,1.081,1.11,1.113,1.101,1.095,1.08,1.07,1.069,1.079,1.092,1.099,1.109,1.105,1.078,1.065],[1.064,1.081,1.109,1.109,1.096,1.09,1.074,1.065,1.064,1.073,1.088,1.094,1.104,1.103,1.077,1.063],[1.063,1.085,1.118,1.11,1.094,1.09,1.073,1.061,1.061,1.071,1.087,1.091,1.103,1.108,1.08,1.062],[1.061,1.1,1.149,1.125,1.098,1.098,1.076,1.06,1.06,1.075,1.096,1.095,1.115,1.133,1.092,1.061],[1.06,1.119,1.189,1.148,1.105,1.108,1.08,1.06,1.06,1.082,1.111,1.105,1.14,1.177,1.113,1.06],[1.06,1.129,1.212,1.161,1.111,1.115,1.083,1.059,1.059,1.087,1.124,1.117,1.164,1.212,1.129,1.06],[1.059,1.131,1.215,1.164,1.113,1.118,1.084,1.059,1.059,1.09,1.132,1.125,1.173,1.222,1.133,1.059],[1.059,1.131,1.215,1.163,1.113,1.118,1.084,1.059,1.059,1.092,1.136,1.128,1.173,1.22,1.132,1.059]],"yokeRound":[1.105,1.142,1.179,1.149,1.022,0.89,0.809,0.752,0.709,0.677,0.653,0.649,0.666,0.686,0.7,0.706],"bodyRise":[1.079,1.058,1.053,1.057,1.057,1.056,1.055,1.055,1.054,1.054,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.945,0.954,0.963,0.965,0.963,0.96,0.955,0.95,0.945,0.939,0.932,0.923,0.913,0.9,0.889,0.882],"sleeveRise":[1.173,1.137,1.108,1.077,1.054,1.056,1.058,1.057,1.059,1.06,1.056,1.052,1.052,1.05,1.044,1.034],"sleeveRound":[1.117,1.09,1.077,1.073,1.059,1.048,1.045,1.053,1.078,1.095,1.079,1.045,0.999,0.924,0.847,0.811]}}'),raglan:JSON.parse('{"k1":{"yokeRise":[[0.905,0.909,0.932,0.974,0.99,0.949,0.892,0.86,0.86,0.892,0.949,0.99,0.974,0.932,0.909,0.905],[0.875,0.888,0.929,0.984,1,0.952,0.889,0.857,0.857,0.889,0.952,1,0.984,0.929,0.888,0.875],[0.855,0.871,0.914,0.97,1.001,0.958,0.887,0.853,0.853,0.887,0.958,1.001,0.97,0.914,0.871,0.855],[0.855,0.879,0.913,0.95,0.994,0.972,0.893,0.853,0.853,0.893,0.972,0.994,0.95,0.913,0.879,0.855],[0.892,0.927,0.964,0.976,1.008,0.994,0.915,0.867,0.867,0.915,0.994,1.008,0.976,0.964,0.927,0.892],[0.968,1,1.03,1.026,1.035,1.027,0.966,0.923,0.923,0.966,1.027,1.035,1.026,1.03,1,0.968],[1.031,1.048,1.063,1.055,1.057,1.056,1.025,1.003,1.003,1.025,1.056,1.057,1.055,1.063,1.048,1.031],[1.051,1.062,1.072,1.064,1.065,1.068,1.055,1.046,1.046,1.055,1.068,1.065,1.064,1.072,1.062,1.051],[1.054,1.064,1.073,1.066,1.066,1.07,1.06,1.053,1.053,1.06,1.07,1.066,1.066,1.073,1.064,1.054],[1.054,1.063,1.071,1.065,1.065,1.068,1.06,1.054,1.054,1.06,1.068,1.065,1.065,1.071,1.063,1.054],[1.055,1.063,1.069,1.064,1.064,1.067,1.06,1.054,1.054,1.06,1.067,1.064,1.064,1.069,1.063,1.055],[1.055,1.062,1.067,1.062,1.062,1.066,1.059,1.054,1.054,1.059,1.066,1.062,1.062,1.067,1.062,1.055],[1.055,1.061,1.065,1.06,1.06,1.063,1.055,1.053,1.053,1.055,1.063,1.06,1.06,1.065,1.061,1.055],[1.054,1.059,1.062,1.055,1.051,1.053,1.049,1.051,1.051,1.049,1.053,1.051,1.055,1.062,1.059,1.054],[1.053,1.05,1.045,1.042,1.034,1.026,1.035,1.049,1.049,1.035,1.026,1.034,1.042,1.045,1.05,1.053],[1.052,1.035,1.017,1.027,1.015,0.992,1.017,1.049,1.049,1.017,0.992,1.015,1.027,1.017,1.035,1.052]],"yokeRound":[0.873,0.921,0.976,1.007,1.017,1.012,0.999,0.981,0.957,0.928,0.894,0.855,0.812,0.769,0.732,0.709],"bodyRise":[1.049,1.049,1.052,1.054,1.054,1.054,1.053,1.053,1.052,1.052,1.052,1.051,1.051,1.05,1.05,1.049],"bodyRound":[0.941,0.946,0.951,0.955,0.958,0.96,0.962,0.964,0.966,0.965,0.963,0.959,0.953,0.945,0.936,0.931],"sleeveRise":[1.027,1.029,1.043,1.052,1.052,1.052,1.051,1.049,1.046,1.043,1.037,1.017,0.975,0.932,0.911,0.909],"sleeveRound":[0.91,0.923,0.947,0.973,0.994,1.007,1.012,1.011,1.008,1.005,1.002,0.971,0.892,0.82,0.815,0.85]},"k2":{"yokeRise":[[0.891,0.889,0.916,0.968,0.989,0.947,0.888,0.857,0.857,0.888,0.947,0.989,0.968,0.916,0.889,0.891],[0.865,0.874,0.916,0.976,1,0.956,0.89,0.855,0.855,0.89,0.956,1,0.976,0.916,0.874,0.865],[0.851,0.865,0.908,0.966,1,0.962,0.888,0.852,0.852,0.888,0.962,1,0.966,0.908,0.865,0.851],[0.85,0.873,0.911,0.95,0.994,0.972,0.893,0.851,0.851,0.893,0.972,0.994,0.95,0.911,0.873,0.85],[0.873,0.911,0.96,0.982,1.011,0.993,0.912,0.866,0.866,0.912,0.993,1.011,0.982,0.96,0.911,0.873],[0.946,0.982,1.027,1.035,1.042,1.026,0.961,0.922,0.922,0.961,1.026,1.042,1.035,1.027,0.982,0.946],[1.023,1.043,1.066,1.061,1.061,1.056,1.023,1,1,1.023,1.056,1.061,1.061,1.066,1.043,1.023],[1.052,1.065,1.077,1.068,1.067,1.071,1.056,1.045,1.045,1.056,1.071,1.067,1.068,1.077,1.065,1.052],[1.054,1.067,1.078,1.071,1.069,1.074,1.063,1.054,1.054,1.063,1.074,1.069,1.071,1.078,1.067,1.054],[1.055,1.067,1.077,1.07,1.069,1.074,1.063,1.054,1.054,1.063,1.074,1.069,1.07,1.077,1.067,1.055],[1.055,1.066,1.075,1.068,1.068,1.073,1.063,1.055,1.055,1.063,1.073,1.068,1.068,1.075,1.066,1.055],[1.055,1.066,1.073,1.066,1.066,1.071,1.063,1.055,1.055,1.063,1.071,1.066,1.066,1.073,1.066,1.055],[1.055,1.065,1.071,1.063,1.064,1.069,1.062,1.055,1.055,1.062,1.069,1.064,1.063,1.071,1.065,1.055],[1.055,1.063,1.066,1.059,1.059,1.065,1.06,1.054,1.054,1.06,1.065,1.059,1.059,1.066,1.063,1.055],[1.055,1.056,1.053,1.047,1.047,1.05,1.053,1.054,1.054,1.053,1.05,1.047,1.047,1.053,1.056,1.055],[1.055,1.046,1.032,1.033,1.034,1.031,1.043,1.054,1.054,1.043,1.031,1.034,1.033,1.032,1.046,1.055]],"yokeRound":[0.847,0.901,0.965,1.003,1.017,1.012,0.999,0.985,0.968,0.943,0.91,0.87,0.825,0.78,0.739,0.712],"bodyRise":[1.055,1.052,1.053,1.055,1.054,1.054,1.054,1.053,1.053,1.052,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.944,0.949,0.953,0.955,0.957,0.959,0.96,0.961,0.962,0.963,0.962,0.96,0.957,0.952,0.945,0.94],"sleeveRise":[1.028,1.036,1.048,1.053,1.053,1.052,1.051,1.05,1.047,1.043,1.038,1.017,0.98,0.942,0.916,0.902],"sleeveRound":[0.929,0.934,0.949,0.97,0.991,1.009,1.019,1.02,1.015,1.009,1.01,0.999,0.939,0.855,0.828,0.858]},"k3":{"yokeRise":[[0.871,0.871,0.904,0.969,1.002,0.96,0.89,0.855,0.855,0.89,0.96,1.002,0.969,0.904,0.871,0.871],[0.857,0.866,0.908,0.974,1.006,0.96,0.887,0.853,0.853,0.887,0.96,1.006,0.974,0.908,0.866,0.857],[0.849,0.864,0.908,0.952,0.969,0.942,0.882,0.85,0.85,0.882,0.942,0.969,0.952,0.908,0.864,0.849],[0.849,0.875,0.92,0.93,0.93,0.926,0.88,0.849,0.849,0.88,0.926,0.93,0.93,0.92,0.875,0.849],[0.88,0.916,0.968,0.972,0.971,0.954,0.891,0.853,0.853,0.891,0.954,0.971,0.972,0.968,0.916,0.88],[0.958,0.99,1.03,1.034,1.035,1.007,0.933,0.888,0.888,0.933,1.007,1.035,1.034,1.03,0.99,0.958],[1.029,1.047,1.067,1.061,1.06,1.047,1,0.966,0.966,1,1.047,1.06,1.061,1.067,1.047,1.029],[1.053,1.066,1.078,1.069,1.068,1.069,1.05,1.033,1.033,1.05,1.069,1.068,1.069,1.078,1.066,1.053],[1.054,1.068,1.08,1.072,1.071,1.076,1.064,1.054,1.054,1.064,1.076,1.071,1.072,1.08,1.068,1.054],[1.055,1.069,1.079,1.072,1.072,1.078,1.066,1.055,1.055,1.066,1.078,1.072,1.072,1.079,1.069,1.055],[1.056,1.069,1.078,1.07,1.071,1.077,1.066,1.055,1.055,1.066,1.077,1.071,1.07,1.078,1.069,1.056],[1.056,1.068,1.075,1.068,1.069,1.075,1.066,1.056,1.056,1.066,1.075,1.069,1.068,1.075,1.068,1.056],[1.056,1.067,1.073,1.065,1.066,1.073,1.065,1.056,1.056,1.065,1.073,1.066,1.065,1.073,1.067,1.056],[1.056,1.065,1.069,1.061,1.062,1.069,1.063,1.056,1.056,1.063,1.069,1.062,1.061,1.069,1.065,1.056],[1.056,1.06,1.058,1.053,1.055,1.06,1.059,1.056,1.056,1.059,1.06,1.055,1.053,1.058,1.06,1.056],[1.056,1.051,1.043,1.044,1.047,1.047,1.053,1.056,1.056,1.053,1.047,1.047,1.044,1.043,1.051,1.056]],"yokeRound":[0.853,0.906,0.965,1.001,1.015,1.006,0.993,0.983,0.971,0.948,0.915,0.874,0.83,0.787,0.748,0.723],"bodyRise":[1.053,1.053,1.055,1.055,1.055,1.054,1.054,1.053,1.053,1.053,1.052,1.052,1.051,1.05,1.045,1.04],"bodyRound":[0.958,0.963,0.966,0.968,0.969,0.97,0.971,0.971,0.971,0.972,0.971,0.969,0.964,0.955,0.946,0.941],"sleeveRise":[1.041,1.046,1.052,1.054,1.053,1.052,1.051,1.049,1.047,1.044,1.038,1.018,0.98,0.94,0.906,0.888],"sleeveRound":[0.946,0.947,0.96,0.978,0.996,1.013,1.024,1.024,1.017,1.009,1.009,1.006,0.956,0.873,0.844,0.878]},"k4":{"yokeRise":[[0.894,0.928,0.978,1.016,1.021,0.977,0.907,0.861,0.861,0.907,0.977,1.021,1.016,0.978,0.928,0.894],[0.871,0.905,0.961,1.007,1.016,0.974,0.901,0.857,0.857,0.901,0.974,1.016,1.007,0.961,0.905,0.871],[0.854,0.881,0.931,0.963,0.974,0.954,0.893,0.853,0.853,0.893,0.954,0.974,0.963,0.931,0.881,0.854],[0.865,0.894,0.938,0.939,0.94,0.944,0.896,0.854,0.854,0.896,0.944,0.94,0.939,0.938,0.894,0.865],[0.93,0.962,0.999,0.99,0.988,0.984,0.928,0.883,0.883,0.928,0.984,0.988,0.99,0.999,0.962,0.93],[1.015,1.035,1.056,1.048,1.047,1.038,0.993,0.959,0.959,0.993,1.038,1.047,1.048,1.056,1.035,1.015],[1.053,1.064,1.074,1.065,1.063,1.063,1.045,1.029,1.029,1.045,1.063,1.063,1.065,1.074,1.064,1.053],[1.055,1.066,1.076,1.069,1.066,1.069,1.06,1.052,1.052,1.06,1.069,1.066,1.069,1.076,1.066,1.055],[1.056,1.066,1.076,1.071,1.068,1.07,1.062,1.054,1.054,1.062,1.07,1.068,1.071,1.076,1.066,1.056],[1.056,1.065,1.074,1.07,1.068,1.069,1.062,1.055,1.055,1.062,1.069,1.068,1.07,1.074,1.065,1.056],[1.056,1.064,1.071,1.068,1.067,1.068,1.062,1.056,1.056,1.062,1.068,1.067,1.068,1.071,1.064,1.056],[1.057,1.064,1.07,1.066,1.064,1.066,1.062,1.056,1.056,1.062,1.066,1.064,1.066,1.07,1.064,1.057],[1.057,1.064,1.068,1.064,1.062,1.064,1.062,1.056,1.056,1.062,1.064,1.062,1.064,1.068,1.064,1.057],[1.057,1.063,1.066,1.061,1.057,1.058,1.059,1.056,1.056,1.059,1.058,1.057,1.061,1.066,1.063,1.057],[1.057,1.06,1.059,1.055,1.046,1.043,1.051,1.055,1.055,1.051,1.043,1.046,1.055,1.059,1.06,1.057],[1.057,1.054,1.048,1.049,1.037,1.026,1.043,1.055,1.055,1.043,1.026,1.037,1.049,1.048,1.054,1.057]],"yokeRound":[0.868,0.922,0.979,1.008,1.014,1,0.983,0.968,0.947,0.923,0.893,0.855,0.816,0.777,0.742,0.719],"bodyRise":[1.054,1.056,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.932,0.939,0.945,0.946,0.947,0.946,0.945,0.943,0.94,0.937,0.932,0.924,0.913,0.901,0.89,0.884],"sleeveRise":[1.047,1.053,1.055,1.055,1.054,1.054,1.053,1.052,1.051,1.049,1.048,1.041,1.017,0.977,0.944,0.929],"sleeveRound":[0.866,0.897,0.933,0.961,0.981,0.998,1.015,1.024,1.019,1.009,1.004,0.999,0.963,0.889,0.844,0.851]},"xs":{"yokeRise":[[0.872,0.861,0.881,0.942,1,0.981,0.908,0.86,0.851,0.871,0.936,1.003,0.991,0.92,0.881,0.882],[0.858,0.859,0.888,0.952,1.003,0.974,0.898,0.856,0.851,0.878,0.95,1.01,0.987,0.914,0.869,0.863],[0.851,0.859,0.892,0.938,0.972,0.951,0.887,0.852,0.851,0.884,0.95,0.98,0.956,0.905,0.863,0.852],[0.864,0.875,0.908,0.926,0.94,0.937,0.886,0.85,0.851,0.891,0.946,0.948,0.937,0.923,0.887,0.869],[0.921,0.925,0.954,0.964,0.973,0.957,0.89,0.85,0.851,0.894,0.966,0.982,0.977,0.976,0.95,0.933],[0.999,0.994,1.005,1.013,1.018,0.979,0.899,0.863,0.865,0.904,0.984,1.025,1.026,1.024,1.014,1.009],[1.043,1.037,1.036,1.04,1.04,1.003,0.945,0.922,0.925,0.952,1.008,1.043,1.048,1.047,1.045,1.046],[1.052,1.052,1.052,1.054,1.054,1.039,1.014,1.005,1.007,1.02,1.043,1.055,1.057,1.056,1.054,1.052],[1.054,1.056,1.059,1.061,1.063,1.062,1.053,1.048,1.048,1.055,1.063,1.063,1.062,1.061,1.057,1.054],[1.055,1.058,1.063,1.064,1.068,1.069,1.06,1.054,1.054,1.061,1.069,1.068,1.065,1.064,1.058,1.055],[1.056,1.058,1.063,1.066,1.07,1.072,1.062,1.054,1.054,1.062,1.072,1.07,1.066,1.064,1.059,1.055],[1.056,1.058,1.062,1.065,1.07,1.072,1.063,1.055,1.055,1.063,1.073,1.07,1.065,1.062,1.058,1.056],[1.056,1.059,1.062,1.063,1.069,1.072,1.063,1.055,1.055,1.063,1.072,1.069,1.063,1.062,1.059,1.056],[1.056,1.06,1.063,1.063,1.067,1.07,1.062,1.055,1.055,1.063,1.071,1.067,1.062,1.062,1.06,1.056],[1.056,1.056,1.055,1.057,1.064,1.066,1.06,1.055,1.055,1.06,1.064,1.062,1.06,1.059,1.058,1.056],[1.056,1.049,1.039,1.048,1.06,1.06,1.057,1.055,1.055,1.055,1.054,1.056,1.056,1.052,1.055,1.056]],"yokeRound":[0.85,0.901,0.952,0.977,0.982,0.975,0.967,0.963,0.957,0.945,0.927,0.9,0.867,0.83,0.793,0.768],"bodyRise":[1.052,1.055,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05,1.048],"bodyRound":[0.967,0.975,0.986,0.996,1.003,1.005,1.003,0.998,0.989,0.977,0.96,0.939,0.916,0.897,0.89,0.891],"sleeveRise":[1.038,1.05,1.056,1.056,1.055,1.054,1.053,1.052,1.048,1.046,1.045,1.043,1.033,1.016,1.01,1.016],"sleeveRound":[0.963,0.972,0.992,1.009,1.016,1.017,1.019,1.021,1.022,1.022,1.018,1.012,0.985,0.915,0.837,0.797]},"s":{"yokeRise":[[0.87,0.864,0.904,0.966,0.98,0.927,0.873,0.854,0.851,0.85,0.856,0.872,0.877,0.864,0.869,0.882],[0.858,0.862,0.906,0.972,0.996,0.945,0.879,0.853,0.851,0.857,0.877,0.894,0.888,0.867,0.86,0.863],[0.853,0.865,0.908,0.964,0.993,0.951,0.879,0.85,0.85,0.872,0.92,0.935,0.911,0.885,0.864,0.856],[0.892,0.904,0.94,0.967,0.986,0.955,0.881,0.848,0.849,0.888,0.96,0.974,0.95,0.939,0.918,0.901],[0.979,0.983,1,1.002,1.008,0.979,0.904,0.866,0.866,0.909,0.986,1.008,1.002,1.012,1.003,0.99],[1.04,1.043,1.047,1.041,1.042,1.018,0.964,0.933,0.931,0.962,1.018,1.042,1.045,1.054,1.052,1.044],[1.053,1.059,1.063,1.06,1.061,1.055,1.031,1.015,1.014,1.029,1.054,1.062,1.062,1.066,1.06,1.053],[1.055,1.061,1.067,1.065,1.068,1.07,1.059,1.051,1.05,1.058,1.069,1.068,1.066,1.068,1.062,1.055],[1.056,1.062,1.068,1.068,1.071,1.072,1.062,1.054,1.053,1.061,1.072,1.071,1.068,1.069,1.062,1.056],[1.056,1.062,1.068,1.069,1.073,1.074,1.063,1.055,1.054,1.063,1.074,1.073,1.07,1.069,1.062,1.056],[1.056,1.062,1.068,1.069,1.073,1.074,1.064,1.055,1.055,1.064,1.075,1.073,1.07,1.069,1.063,1.057],[1.057,1.062,1.067,1.068,1.072,1.074,1.065,1.056,1.055,1.065,1.075,1.073,1.069,1.069,1.063,1.057],[1.057,1.062,1.067,1.066,1.07,1.073,1.064,1.056,1.056,1.065,1.075,1.072,1.068,1.068,1.063,1.057],[1.057,1.062,1.065,1.064,1.067,1.07,1.063,1.056,1.056,1.065,1.073,1.069,1.065,1.067,1.062,1.057],[1.057,1.057,1.053,1.054,1.06,1.063,1.06,1.056,1.056,1.061,1.066,1.063,1.059,1.058,1.059,1.057],[1.057,1.047,1.033,1.041,1.052,1.054,1.056,1.056,1.056,1.056,1.055,1.054,1.049,1.044,1.052,1.057]],"yokeRound":[0.893,0.934,0.98,1.002,1.001,0.987,0.974,0.965,0.955,0.94,0.921,0.896,0.864,0.828,0.793,0.767],"bodyRise":[1.052,1.055,1.056,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.052,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.961,0.968,0.977,0.985,0.99,0.992,0.99,0.986,0.979,0.97,0.958,0.944,0.928,0.914,0.906,0.904],"sleeveRise":[1.031,1.046,1.055,1.055,1.055,1.053,1.049,1.04,1.035,1.036,1.039,1.042,1.035,1.012,0.996,0.998],"sleeveRound":[1.014,1.014,1.021,1.029,1.031,1.031,1.034,1.038,1.04,1.04,1.041,1.039,1.018,0.957,0.881,0.839]},"m":{"yokeRise":[[0.879,0.856,0.871,0.916,0.928,0.886,0.855,0.85,0.849,0.851,0.864,0.881,0.876,0.861,0.877,0.898],[0.864,0.859,0.888,0.937,0.956,0.917,0.866,0.849,0.849,0.863,0.896,0.916,0.903,0.877,0.868,0.873],[0.865,0.876,0.915,0.957,0.985,0.952,0.879,0.847,0.847,0.879,0.946,0.97,0.944,0.91,0.878,0.868],[0.919,0.931,0.97,0.995,1.016,0.982,0.893,0.848,0.849,0.898,0.989,1.022,0.999,0.973,0.938,0.924],[1.002,1.01,1.037,1.045,1.05,1.02,0.934,0.879,0.879,0.938,1.027,1.057,1.052,1.044,1.019,1.008],[1.047,1.058,1.077,1.074,1.072,1.058,1.002,0.956,0.954,1.002,1.061,1.075,1.076,1.079,1.061,1.049],[1.054,1.068,1.086,1.082,1.081,1.078,1.052,1.028,1.027,1.051,1.078,1.081,1.082,1.084,1.067,1.054],[1.056,1.069,1.085,1.085,1.084,1.082,1.065,1.054,1.054,1.065,1.082,1.083,1.084,1.084,1.068,1.055],[1.056,1.069,1.085,1.086,1.085,1.081,1.066,1.055,1.055,1.066,1.081,1.085,1.085,1.083,1.068,1.056],[1.057,1.069,1.084,1.086,1.085,1.081,1.066,1.056,1.056,1.066,1.08,1.085,1.086,1.083,1.068,1.056],[1.057,1.07,1.085,1.086,1.084,1.08,1.067,1.057,1.057,1.067,1.079,1.084,1.085,1.084,1.069,1.057],[1.057,1.071,1.085,1.084,1.083,1.081,1.068,1.057,1.057,1.067,1.08,1.083,1.084,1.085,1.07,1.057],[1.057,1.072,1.085,1.082,1.08,1.081,1.068,1.057,1.057,1.068,1.081,1.081,1.083,1.085,1.071,1.057],[1.057,1.071,1.084,1.079,1.077,1.079,1.068,1.057,1.057,1.068,1.08,1.078,1.079,1.083,1.071,1.057],[1.057,1.07,1.08,1.074,1.071,1.072,1.065,1.057,1.057,1.065,1.073,1.072,1.074,1.077,1.068,1.057],[1.057,1.067,1.075,1.07,1.063,1.061,1.06,1.057,1.057,1.06,1.062,1.065,1.067,1.067,1.063,1.057]],"yokeRound":[0.965,1.003,1.039,1.045,1.026,1.001,0.98,0.965,0.949,0.93,0.908,0.883,0.852,0.814,0.775,0.749],"bodyRise":[1.058,1.055,1.055,1.056,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.051,1.051,1.05,1.05],"bodyRound":[0.939,0.947,0.955,0.959,0.96,0.96,0.957,0.954,0.948,0.941,0.932,0.921,0.908,0.898,0.893,0.894],"sleeveRise":[1.042,1.047,1.053,1.055,1.051,1.038,1.013,0.991,0.99,1.013,1.038,1.049,1.05,1.047,1.041,1.038],"sleeveRound":[1.085,1.053,1.038,1.041,1.043,1.041,1.04,1.043,1.049,1.053,1.054,1.05,1.031,0.976,0.908,0.866]},"l":{"yokeRise":[[0.864,0.878,0.899,0.917,0.945,0.931,0.872,0.844,0.844,0.868,0.921,0.937,0.912,0.892,0.876,0.865],[0.849,0.861,0.905,0.969,1.005,0.96,0.875,0.837,0.839,0.874,0.953,1,0.967,0.901,0.858,0.849],[0.841,0.868,0.95,1.037,1.067,1,0.878,0.813,0.817,0.881,0.996,1.065,1.04,0.952,0.868,0.841],[0.863,0.915,1.025,1.098,1.104,1.034,0.894,0.798,0.801,0.898,1.035,1.105,1.104,1.035,0.925,0.868],[0.937,0.995,1.1,1.149,1.137,1.072,0.939,0.833,0.834,0.941,1.074,1.137,1.153,1.109,1.006,0.943],[1.021,1.065,1.145,1.178,1.16,1.107,0.995,0.895,0.895,0.996,1.106,1.159,1.179,1.147,1.069,1.024],[1.056,1.089,1.155,1.186,1.166,1.122,1.041,0.964,0.965,1.041,1.121,1.164,1.184,1.154,1.089,1.056],[1.058,1.086,1.148,1.184,1.165,1.122,1.068,1.028,1.028,1.068,1.12,1.163,1.182,1.147,1.086,1.058],[1.059,1.081,1.139,1.181,1.163,1.116,1.075,1.055,1.055,1.075,1.114,1.161,1.179,1.138,1.081,1.058],[1.059,1.079,1.135,1.181,1.162,1.112,1.075,1.058,1.058,1.074,1.11,1.16,1.179,1.135,1.079,1.059],[1.059,1.08,1.139,1.185,1.165,1.111,1.073,1.058,1.058,1.073,1.109,1.163,1.184,1.14,1.081,1.059],[1.059,1.084,1.149,1.194,1.172,1.114,1.073,1.058,1.059,1.072,1.112,1.169,1.192,1.148,1.085,1.059],[1.059,1.088,1.157,1.201,1.177,1.116,1.073,1.059,1.059,1.072,1.114,1.174,1.198,1.154,1.088,1.059],[1.059,1.088,1.157,1.202,1.175,1.114,1.071,1.058,1.059,1.07,1.112,1.173,1.198,1.153,1.087,1.059],[1.059,1.09,1.16,1.2,1.17,1.11,1.07,1.058,1.058,1.068,1.107,1.167,1.195,1.155,1.088,1.059],[1.058,1.097,1.172,1.202,1.167,1.11,1.07,1.058,1.058,1.067,1.103,1.162,1.198,1.168,1.095,1.058]],"yokeRound":[1.086,1.108,1.142,1.148,1.117,1.072,1.033,1.003,0.976,0.95,0.923,0.891,0.853,0.812,0.772,0.746],"bodyRise":[1.072,1.057,1.054,1.057,1.056,1.055,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.972,0.981,0.99,0.993,0.99,0.985,0.979,0.972,0.964,0.954,0.943,0.929,0.912,0.893,0.877,0.866],"sleeveRise":[1.249,1.199,1.123,1.086,1.086,1.085,1.084,1.084,1.08,1.069,1.058,1.052,1.046,1.017,0.962,0.919],"sleeveRound":[1.184,1.188,1.191,1.173,1.135,1.1,1.101,1.14,1.167,1.151,1.103,1.058,1.022,0.965,0.915,0.907]},"xl":{"yokeRise":[[0.867,0.887,0.921,0.936,0.95,0.929,0.87,0.842,0.842,0.866,0.919,0.939,0.923,0.899,0.87,0.864],[0.847,0.864,0.915,0.972,1,0.96,0.874,0.831,0.832,0.872,0.952,0.998,0.974,0.911,0.858,0.845],[0.84,0.875,0.964,1.044,1.067,1.008,0.886,0.809,0.811,0.887,1.007,1.072,1.052,0.971,0.877,0.84],[0.883,0.941,1.052,1.115,1.118,1.054,0.916,0.814,0.814,0.917,1.055,1.119,1.119,1.061,0.95,0.886],[0.972,1.03,1.124,1.161,1.148,1.092,0.967,0.862,0.862,0.967,1.092,1.146,1.162,1.13,1.038,0.977],[1.04,1.082,1.154,1.181,1.162,1.117,1.021,0.931,0.931,1.021,1.115,1.16,1.18,1.155,1.084,1.041],[1.058,1.089,1.151,1.182,1.162,1.121,1.058,1.002,1.002,1.058,1.119,1.159,1.179,1.149,1.089,1.058],[1.059,1.084,1.141,1.178,1.158,1.115,1.073,1.047,1.047,1.073,1.113,1.155,1.174,1.139,1.084,1.059],[1.06,1.078,1.13,1.172,1.153,1.106,1.073,1.058,1.058,1.073,1.104,1.15,1.171,1.132,1.079,1.059],[1.06,1.074,1.123,1.169,1.151,1.101,1.07,1.058,1.058,1.07,1.098,1.147,1.171,1.131,1.078,1.059],[1.06,1.073,1.123,1.169,1.152,1.101,1.07,1.059,1.059,1.068,1.097,1.148,1.176,1.138,1.081,1.059],[1.059,1.077,1.132,1.178,1.158,1.104,1.07,1.059,1.059,1.068,1.1,1.154,1.186,1.152,1.087,1.059],[1.059,1.088,1.158,1.201,1.172,1.11,1.07,1.059,1.059,1.068,1.105,1.166,1.205,1.171,1.095,1.059],[1.059,1.101,1.193,1.236,1.189,1.114,1.069,1.059,1.059,1.067,1.108,1.18,1.229,1.194,1.103,1.059],[1.059,1.111,1.22,1.264,1.202,1.114,1.067,1.059,1.059,1.066,1.109,1.189,1.25,1.216,1.112,1.059],[1.059,1.117,1.235,1.275,1.205,1.114,1.067,1.058,1.058,1.067,1.111,1.192,1.261,1.232,1.119,1.059]],"yokeRound":[1.11,1.128,1.156,1.155,1.115,1.064,1.021,0.989,0.961,0.936,0.912,0.886,0.854,0.819,0.781,0.755],"bodyRise":[1.08,1.06,1.054,1.057,1.056,1.056,1.055,1.054,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.972,0.98,0.989,0.993,0.992,0.988,0.982,0.975,0.967,0.957,0.945,0.929,0.911,0.892,0.874,0.863],"sleeveRise":[1.284,1.233,1.203,1.166,1.125,1.108,1.106,1.107,1.099,1.079,1.061,1.053,1.045,1.012,0.957,0.923],"sleeveRound":[1.224,1.212,1.227,1.233,1.192,1.148,1.154,1.198,1.222,1.186,1.112,1.053,1.013,0.956,0.912,0.912]},"2xl":{"yokeRise":[[0.867,0.885,0.907,0.916,0.931,0.917,0.868,0.844,0.843,0.865,0.909,0.919,0.901,0.886,0.87,0.865],[0.849,0.864,0.911,0.955,0.971,0.946,0.881,0.841,0.84,0.877,0.947,0.981,0.956,0.902,0.857,0.847],[0.849,0.881,0.963,1.015,1.017,0.989,0.907,0.839,0.839,0.905,1.004,1.049,1.026,0.956,0.877,0.848],[0.909,0.959,1.053,1.096,1.089,1.05,0.944,0.851,0.852,0.945,1.059,1.103,1.098,1.049,0.959,0.91],[1.003,1.046,1.12,1.15,1.14,1.097,0.992,0.895,0.896,0.994,1.097,1.138,1.149,1.121,1.049,1.005],[1.052,1.084,1.141,1.164,1.148,1.114,1.04,0.966,0.967,1.041,1.114,1.147,1.163,1.142,1.085,1.053],[1.059,1.084,1.136,1.162,1.145,1.112,1.068,1.03,1.03,1.068,1.112,1.143,1.161,1.136,1.084,1.059],[1.06,1.079,1.125,1.157,1.139,1.103,1.073,1.056,1.056,1.073,1.102,1.138,1.155,1.124,1.079,1.059],[1.06,1.073,1.115,1.151,1.134,1.095,1.07,1.058,1.058,1.07,1.093,1.133,1.151,1.117,1.074,1.059],[1.06,1.07,1.11,1.148,1.131,1.09,1.068,1.059,1.059,1.067,1.088,1.13,1.15,1.116,1.073,1.059],[1.06,1.071,1.11,1.148,1.131,1.089,1.067,1.059,1.059,1.066,1.086,1.129,1.153,1.12,1.075,1.059],[1.06,1.075,1.12,1.155,1.135,1.092,1.067,1.059,1.059,1.066,1.088,1.132,1.161,1.132,1.081,1.059],[1.059,1.087,1.147,1.175,1.145,1.096,1.067,1.059,1.059,1.066,1.092,1.14,1.176,1.152,1.09,1.059],[1.059,1.101,1.181,1.203,1.155,1.097,1.066,1.059,1.059,1.064,1.094,1.148,1.193,1.173,1.099,1.059],[1.059,1.11,1.202,1.221,1.161,1.096,1.063,1.059,1.059,1.063,1.092,1.151,1.203,1.186,1.104,1.059],[1.059,1.113,1.21,1.226,1.16,1.093,1.062,1.059,1.059,1.062,1.091,1.15,1.206,1.192,1.107,1.059]],"yokeRound":[1.092,1.108,1.127,1.125,1.088,1.039,0.998,0.965,0.94,0.916,0.894,0.871,0.843,0.81,0.776,0.752],"bodyRise":[1.08,1.06,1.054,1.057,1.056,1.056,1.055,1.055,1.054,1.053,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.968,0.975,0.983,0.986,0.984,0.981,0.976,0.97,0.963,0.954,0.944,0.931,0.916,0.898,0.883,0.873],"sleeveRise":[1.229,1.19,1.169,1.142,1.108,1.094,1.093,1.094,1.09,1.077,1.061,1.053,1.05,1.035,0.997,0.961],"sleeveRound":[1.187,1.167,1.168,1.174,1.146,1.104,1.098,1.138,1.179,1.171,1.116,1.058,1.011,0.947,0.888,0.866]},"3xl":{"yokeRise":[[0.865,0.873,0.889,0.907,0.927,0.915,0.87,0.846,0.846,0.866,0.903,0.904,0.891,0.892,0.878,0.866],[0.85,0.863,0.908,0.955,0.975,0.951,0.888,0.847,0.846,0.883,0.94,0.958,0.941,0.908,0.868,0.852],[0.87,0.902,0.975,1.015,1.023,1.004,0.923,0.855,0.855,0.921,0.999,1.015,1.01,0.978,0.908,0.872],[0.951,0.998,1.072,1.089,1.084,1.066,0.971,0.879,0.879,0.972,1.066,1.083,1.09,1.076,1.001,0.951],[1.031,1.069,1.126,1.134,1.123,1.104,1.024,0.938,0.938,1.024,1.105,1.124,1.137,1.13,1.071,1.03],[1.058,1.085,1.129,1.139,1.126,1.108,1.061,1.011,1.011,1.061,1.108,1.127,1.142,1.133,1.087,1.058],[1.059,1.08,1.118,1.135,1.122,1.1,1.073,1.05,1.051,1.073,1.1,1.123,1.137,1.12,1.081,1.059],[1.06,1.074,1.107,1.131,1.118,1.092,1.071,1.058,1.058,1.071,1.091,1.118,1.132,1.109,1.075,1.06],[1.06,1.071,1.101,1.127,1.113,1.085,1.068,1.059,1.059,1.068,1.084,1.113,1.128,1.102,1.071,1.06],[1.06,1.069,1.098,1.124,1.11,1.08,1.066,1.059,1.059,1.065,1.078,1.109,1.125,1.099,1.069,1.06],[1.06,1.069,1.098,1.124,1.109,1.078,1.065,1.06,1.06,1.064,1.075,1.107,1.125,1.101,1.07,1.06],[1.06,1.072,1.104,1.127,1.11,1.079,1.064,1.06,1.06,1.063,1.075,1.106,1.128,1.108,1.074,1.06],[1.06,1.083,1.128,1.142,1.113,1.078,1.062,1.06,1.06,1.062,1.076,1.108,1.137,1.125,1.082,1.06],[1.059,1.1,1.165,1.163,1.115,1.076,1.06,1.059,1.06,1.06,1.074,1.107,1.149,1.149,1.094,1.06],[1.059,1.113,1.192,1.178,1.116,1.075,1.058,1.059,1.059,1.057,1.067,1.104,1.157,1.168,1.103,1.059],[1.059,1.12,1.205,1.184,1.116,1.076,1.059,1.059,1.059,1.054,1.063,1.1,1.161,1.178,1.108,1.059]],"yokeRound":[1.073,1.091,1.109,1.102,1.057,1.004,0.965,0.933,0.908,0.885,0.864,0.843,0.819,0.79,0.757,0.734],"bodyRise":[1.075,1.059,1.055,1.057,1.056,1.056,1.055,1.055,1.054,1.053,1.053,1.052,1.052,1.051,1.05,1.05],"bodyRound":[0.964,0.971,0.978,0.979,0.978,0.975,0.97,0.965,0.959,0.952,0.943,0.932,0.919,0.905,0.891,0.883],"sleeveRise":[1.197,1.152,1.121,1.09,1.062,1.061,1.066,1.065,1.066,1.064,1.056,1.052,1.051,1.047,1.028,1.004],"sleeveRound":[1.153,1.13,1.12,1.116,1.093,1.064,1.054,1.072,1.107,1.118,1.088,1.047,1.003,0.93,0.858,0.83]},"4xl":{"yokeRise":[[0.865,0.9,0.93,0.919,0.938,0.944,0.893,0.859,0.861,0.867,0.874,0.888,0.914,0.92,0.887,0.865],[0.854,0.886,0.933,0.957,0.984,0.979,0.907,0.854,0.851,0.88,0.927,0.951,0.946,0.917,0.873,0.852],[0.9,0.935,0.991,1.011,1.023,1.016,0.932,0.856,0.853,0.914,0.994,1.017,1.008,0.982,0.93,0.9],[0.997,1.034,1.086,1.083,1.074,1.061,0.972,0.884,0.884,0.968,1.059,1.078,1.081,1.08,1.034,0.999],[1.052,1.085,1.131,1.126,1.109,1.094,1.025,0.952,0.955,1.028,1.096,1.111,1.12,1.124,1.084,1.052],[1.058,1.086,1.127,1.128,1.11,1.098,1.062,1.025,1.027,1.064,1.099,1.112,1.123,1.119,1.084,1.058],[1.06,1.081,1.114,1.122,1.105,1.09,1.072,1.055,1.055,1.07,1.09,1.107,1.118,1.107,1.078,1.059],[1.06,1.075,1.103,1.116,1.101,1.083,1.07,1.058,1.058,1.068,1.083,1.103,1.112,1.097,1.073,1.06],[1.06,1.07,1.094,1.111,1.097,1.077,1.067,1.059,1.059,1.066,1.078,1.1,1.109,1.09,1.069,1.06],[1.06,1.068,1.09,1.109,1.095,1.074,1.065,1.059,1.059,1.065,1.077,1.099,1.107,1.089,1.068,1.06],[1.061,1.068,1.091,1.109,1.095,1.073,1.065,1.06,1.06,1.065,1.077,1.098,1.107,1.091,1.069,1.06],[1.06,1.074,1.104,1.116,1.098,1.076,1.065,1.06,1.06,1.066,1.08,1.099,1.111,1.1,1.074,1.06],[1.06,1.089,1.134,1.132,1.101,1.078,1.065,1.06,1.06,1.067,1.082,1.1,1.121,1.12,1.083,1.06],[1.06,1.103,1.162,1.148,1.104,1.079,1.063,1.06,1.06,1.066,1.082,1.101,1.132,1.14,1.093,1.06],[1.06,1.108,1.173,1.154,1.105,1.078,1.062,1.06,1.06,1.066,1.083,1.103,1.137,1.148,1.097,1.06],[1.06,1.111,1.179,1.157,1.105,1.079,1.062,1.06,1.06,1.067,1.087,1.105,1.138,1.151,1.098,1.06]],"yokeRound":[1.065,1.078,1.092,1.083,1.037,0.982,0.94,0.91,0.888,0.869,0.853,0.835,0.812,0.782,0.75,0.727],"bodyRise":[1.073,1.059,1.056,1.057,1.057,1.056,1.055,1.055,1.054,1.054,1.053,1.052,1.052,1.051,1.051,1.05],"bodyRound":[0.957,0.966,0.975,0.977,0.975,0.972,0.968,0.964,0.958,0.952,0.944,0.935,0.924,0.912,0.9,0.892],"sleeveRise":[1.171,1.132,1.104,1.074,1.053,1.056,1.057,1.053,1.058,1.06,1.056,1.052,1.052,1.051,1.045,1.036],"sleeveRound":[1.118,1.093,1.082,1.077,1.062,1.05,1.046,1.054,1.08,1.098,1.082,1.047,1,0.924,0.848,0.812]}}')};const d9=(e,n)=>{var o;return(o=A9[e])==null?void 0:o[n]},Z4=(e,n,o,t,s=!1)=>s9(e,Ys(t),d9(n,o),s),f9=e=>e!=="chest",u9=({map:e,once:n})=>e!==void 0&&f9(e)&&!n,m9={lat:0,lon:15,tilt:0,seaIce:!0,newZealand:!0,two:!1},j1="A",O9="the start of the round",Ge="rib",$e=e=>Math.max(2,Math.round(e/2)*2),Z5=(e,n)=>{const o=Math.round(e);return(o-n)%2===0?o:o+(e>o?1:-1)},p9=(e,n)=>{const o=n.stitchesPer10cm/10,t=n.roundsPer10cm/10,s=Math.round(e.chestCm*o/4)*4,a=Math.min(20,Math.max(6,$e(s*.04))),L=(s-2*a)/2,r=$e(e.upperArmCm*o),i=r-a,c=Math.max(6,Math.round(2.5*t)),l=Math.round(e.yokeDepthCm*t)-c-1;if(l<3)throw new Error("the yoke has no rounds left under its neck at this tension: more rounds to 10cm will do it");const h=Math.max(8,Math.round(5*t));return{neck:$e(e.neckCm*o),body:s,underarm:a,half:L,sleeve:i,top:r,cuff:Z5(e.cuffCm*o,r),yoke:2*L+2*i,neckRib:c,yokeRounds:l,bodyRounds:Math.round(e.bodyLengthCm*t)-1,hemRib:h,sleeveRounds:Math.round(e.sleeveLengthCm*t),cuffRib:h}},b9=(e,n)=>{const o=[];let t=0;for(let s=0;s<e;s++)n.has(s)?(t&&o.push({work:"k",times:t}),t=0,o.push({work:"m1"})):t++;return t&&o.push({work:"k",times:t}),o},D9=(e,n,o)=>{const t=new Set;for(let s=0;s<n;s++)t.add(Math.min(e-1,Math.floor((s+o)*e/n)));return t},Q4=e=>({first:Math.round(e*.16),extend:Math.round(e*.05),pairs:3}),B9=e=>{const o=Math.max(3,Math.round(e.yokeRounds*.68)),t=Math.max(1,Math.floor(o/3)),s=[];let a=e.neck;for(let L=0;L<e.yokeRounds;L++){const r=Math.floor(L/3)+1;L%3===2&&r<=t&&(a=e.neck+Math.round((e.yoke-e.neck)*r/t)),s.push(a)}return s[s.length-1]=e.yoke,s},eo=(e,n,o)=>{const t={type:"castOn",count:e.neck,slot:j1,check:"neck"},s={type:"shortRows",...Q4(e.neck),slot:j1},a={markers:[{after:0,place:O9},...o]};return n==="plain"?[{type:"needles",to:"main"},t,{type:"join"},{type:"rounds",count:e.neckRib,slot:j1,...a},s]:[{...t,fabric:Ge},{type:"join"},{type:"rounds",count:e.neckRib,slot:j1,sequence:["k","p"],fabric:Ge,...a},{type:"needles",to:"main"},s]},w9=(e,n,o)=>{let t;try{t=o?new Set(o.place(e)):D9(e,e-n,.25)}catch{}if((t==null?void 0:t.size)!==e-n)throw new Error("the yoke needs more increases than its rounds have stitches for at this tension: a finer one will do it");return t},C9=(e,n,o,t)=>{const s=t?new L5({body:r5(n.chestCm),neck:e.neck,roundsPerCm:o.roundsPer10cm/10,shortRows:Q4(e.neck)}):void 0;for(let c=0;c<=e.neckRib;c++)s==null||s.knitAt(e.neck,[]);const a=[];let L=e.neck,r=0;const i=()=>{r&&a.push({type:"rounds",count:r,slot:j1}),r=0};for(const c of B9(e)){if(c===L){s==null||s.knitAt(c,[]),r++;continue}const l=w9(c,L,s);s==null||s.knitAt(c,[...l]),i(),a.push({type:"shaping",slot:j1,ops:b9(c,l),to:c}),L=c}return i(),a},y9=e=>{const n=$e(Z5(e.neck/3,e.half)),o=Z5(Math.max(4,e.neck/6),e.sleeve);return{back:(n-e.half)%2===0?n:n+1,sleeve:o}},Q5=["right back","right front","left front","left back"].map(e=>`the ${e} raglan line`),g9=(e,n)=>{const o=e.yokeRounds,t=(e.half-n.back)/2,s=(e.sleeve-n.sleeve)/2;if(t>2*o||s>2*o)throw new Error("the raglan needs more increases than its yoke has rounds for at this tension: a round yoke may do it, or more rounds to 10cm");const a=(d,S)=>Math.round(d*(S+1)/o),L=d=>Array.from({length:d},()=>[{work:"k",times:1},{work:"m1"}]).flat(),r=d=>Array.from({length:d},()=>[{work:"m1"},{work:"k",times:1}]).flat(),i=[];let c=0,{back:l,sleeve:h}=n;for(let d=0;d<o;d++){const S=a(t,d)-a(t,d-1),u=a(s,d)-a(s,d-1);if(S===0&&u===0){c++;continue}c&&i.push({type:"rounds",count:c,slot:j1}),c=0;const A=(O,p)=>[...L(p),{work:"k",times:O-2*p},...r(p)],f=[{work:"k",times:l/2-S},...r(S),...A(h,u),...A(l,S),...A(h,u),...L(S),{work:"k",times:l/2-S}];l+=2*S,h+=2*u,i.push({type:"shaping",slot:j1,ops:f,to:2*l+2*h})}if(c&&i.push({type:"rounds",count:c,slot:j1}),l!==e.half||h!==e.sleeve)throw new Error(`the raglan came to ${l} and ${h}, not ${e.half} and ${e.sleeve}`);return i},E9=(e,n)=>{const o=(t,s)=>[...n?[{remove:Q5[s]}]:[],{hold:t,count:e.sleeve,castOn:e.underarm,...n?{thenRemove:Q5[s+1]}:{}}];return{type:"divide",slot:j1,check:"body",segments:[{work:e.half/2},...o("sleeve-right",0),{work:e.half},...o("sleeve-left",2),{work:e.half/2}]}},no=e=>[{type:"needles",to:"rib"},{type:"rounds",count:e,slot:j1,sequence:["k","p"],fabric:Ge},{type:"bindOff",slot:j1,sequence:["k","p"],fabric:Ge}],oo=(e,n)=>{const o=[{type:"piece",held:n,before:e.underarm/2,after:e.underarm/2,slot:j1}],t=(e.top-e.cuff)/2,s=e.sleeveRounds-e.cuffRib-2,a=Math.round(2.5*(e.sleeveRounds/45)),L=Math.max(t,s-a-Math.round(s*.12));let r=e.top,i=0,c=0;for(let l=0;l<s;l++){if(l<a||c>=t||Math.floor((l-a+1)*t/L)<=c){i++;continue}i&&o.push({type:"rounds",count:i,slot:j1}),i=0,c++,r-=2,o.push({type:"shaping",slot:j1,ops:[{work:"k",times:1},{work:"k2tog"},{work:"k",times:r-4},{work:"ssk"},{work:"k",times:1}],to:r})}if(i&&o.push({type:"rounds",count:i,slot:j1}),r!==e.cuff)throw new Error("a sleeve has too few rounds to come down to its cuff at this tension: more rounds to 10cm will do it");return[...o,...no(e.cuffRib)]},to=(e,n,o,t)=>{const s=p9(e,n);t==="plain"&&(s.yokeRounds+=s.neckRib-1,s.neckRib=1);let a;if(o==="raglan"){const{back:L,sleeve:r}=y9(s);s.neck=2*L+2*r;const i=[L/2,L/2+r,L/2+r+L,L/2+2*r+L];a=[...eo(s,t,i.map((c,l)=>({after:c,place:Q5[l]}))),...g9(s,{back:L,sleeve:r})]}else a=[...eo(s,t,[]),...C9(s,e,n,o==="fitted")];return{counts:s,checks:{neck:s.neck,body:s.body},sections:[{label:t==="plain"?"Yoke":"Neck and yoke",piece:"yoke",rounds:a},{label:"Body",piece:"body",rounds:[E9(s,o==="raglan"),{type:"rounds",count:s.bodyRounds-s.hemRib-1,slot:j1},...no(s.hemRib)]},{label:"Right sleeve",piece:"sleeve-right",rounds:oo(s,"sleeve-right")},{label:"Left sleeve",piece:"sleeve-left",rounds:oo(s,"sleeve-left")}]}},R0=(e,n,o,[t,s,a,L,r,i,c])=>({id:e,label:n,toFitChestCm:o,finished:{chestCm:t,neckCm:s,yokeDepthCm:a,bodyLengthCm:L,upperArmCm:r,sleeveLengthCm:i,cuffCm:c}}),k9=[...Xn,R0("xs","XS",76,[86,44,19,35,29,43,19]),R0("s","S",86,[96,45,20,36,31,44,19.5]),R0("m","M",96,[106,46,21,37,33,45,20]),R0("l","L",106,[116,47,22,38,35.5,46,21]),R0("xl","XL",116,[126,48,23,39,38,47,22]),R0("2xl","2XL",126,[136,49,24,40,41,47,23]),R0("3xl","3XL",136,[146,50,25,41,44,48,24]),R0("4xl","4XL",146,[156,51,26,42,47,48,25])],so={stitchesPer10cm:28,roundsPer10cm:32},B1=(e,n,o,t)=>({slot:e,name:n,code:o,hex:t,source:"library",wool:`jamieson-s-of-shetland-spindrift-${o}`}),d0=(e,n,o)=>({id:e,wool:"jamieson-s-of-shetland-spindrift",name:n,brand:"Jamieson's of Shetland",yarn:"Spindrift",url:"https://www.jamiesonsofshetland.co.uk",ballMetres:105,ballGrams:25,shades:o}),o2=e=>Math.round(e*2)/2,x9=(e,n,o)=>({plan:({finished:t,tension:s,from:a})=>{if(a)throw new Error("a globe's jumper can only be planned whole, from the cast-on");const{sections:L,checks:r,counts:i}=to(t,s,e,n),[c,l]=[s.stitchesPer10cm/10,s.roundsPer10cm/10],h={chestCm:o2(i.body/c),neckCm:o2(i.neck/c),yokeDepthCm:o2((i.neckRib+i.yokeRounds+1)/l),bodyLengthCm:o2((i.bodyRounds+1)/l),upperArmCm:o2(i.top/c),sleeveLengthCm:o2(i.sleeveRounds/l),cuffCm:o2(i.cuff/c)};return{sections:L,charts:[],checks:r,finished:h,notes:[o]}}}),ao=({of:e,afresh:n,lay:o,...t},{id:s,name:a,story:L,construction:r,neck:i})=>{const c=new Map,l=h=>{let d=c.get(h.id);return d||c.set(h.id,d=to(h.finished,so,r,i)),d};return{...t,id:s,name:a,story:L,pieces:[{id:"yoke",label:"Yoke"},{id:"body",label:"Body"},{id:"sleeve-right",label:"Right sleeve"},{id:"sleeve-left",label:"Left sleeve"}],fitting:x9(r,i,n),tensions:{rib:{stitch:.9}},stitchNotes:{m1:{abbreviation:"M1L",lean:"left",how:"Pick up the bar between the stitches from front to back with the left needle, and knit it through the back of the loop, in the colour the chart shows."},pickUp:{how:"Insert the needle under both legs of the next stitch cast on at the underarm, wrap the yarn and draw a loop through."}},globe:{of:e,yoke:r,maps:i==="plain"?`${r}-plain`:r},lay:(h,d)=>o(r,h,d),charts:[],sizes:k9.map(h=>({...h,...so,needlesMm:3.25,ribNeedlesMm:2.75,get sections(){return l(h).sections},get checks(){return l(h).checks}}))}},M9=[d0("from-above","From above",[B1("A","Clyde Blue","168","#526b9b"),B1("B","Moss","147","#515e36"),B1("C","White","304","#f1f1e7"),B1("D","Camel","141","#bba080")]),d0("old-atlas","Old atlas",[B1("A","Cloud","764","#b6d2d5"),B1("B","Laurel","329","#8da080"),B1("C","White","304","#f1f1e7"),B1("D","Burnt Ochre","423","#b68f49")]),d0("deep-water","Deep water",[B1("A","Nighthawk","1020","#2e5560"),B1("B","Willow","769","#a6b699"),B1("C","Natural White","104","#eae5c6"),B1("D","Gold","289","#cfb151")]),d0("undyed","Undyed",[B1("A","Shaela","102","#625d54"),B1("B","Mooskit","106","#bdb099"),B1("C","Natural White","104","#eae5c6"),B1("D","Mogit","107","#a08b73")]),d0("by-moonlight","By moonlight",[B1("A","Dark Navy","730","#1e1e24"),B1("B","Mirage","722","#627691"),B1("C","Cloud","764","#b6d2d5"),B1("D","Twilight","175","#7e8596")])],v9={of:"earth",designer:"Sweat Shop, after whichlooklike.earth",credit:"The Earth, its seas, lands, ice and deserts to a third of a degree",slots:V4,slotRoles:{A:"the sea: the main colour",B:"land",C:"ice, and the ribbing where it meets the poles",D:"desert"},rules:{colours:4,float:1/0},colourways:M9,afresh:"The Earth is laid afresh on the jumper as it comes out at this tension, a stitch at a time: finer stitches draw a finer coastline.",lay:(e,{knitting:n},o)=>{const t=Z4(n,e,o.id,o),s=S9(t,m9),a=new Array(n.stitches.length).fill(0);return t.ids.forEach((L,r)=>a[L]=V4[s[r]]),{slots:a}}},b2=e=>ao(v9,e);var ro=b2({id:"earth-raglan",name:"Whole Earth, raglan",story:"The whole Earth, wrapped once round a jumper: the North Pole at the neck, the equator level with the underarms, Antarctica round the hem and each cuff. Africa and Europe are at the front and the Pacific is at the back. Every stitch is in the yarn of the place it lies over - sea, land, ice or desert - on a map that keeps the shape of each country as the jumper hangs, and is cut down the sides, under the arms. Knitted from the neck down as a raglan: the yoke grows at four lines, from the neck to the underarms.",construction:"raglan",neck:"rib"}),Lo=b2({id:"earth-raglan-plain",name:"Whole Earth, raglan, plain neck",story:"The whole Earth, wrapped once round a jumper: the North Pole at the neck, the equator level with the underarms, Antarctica round the hem and each cuff. Africa and Europe are at the front and the Pacific is at the back. Every stitch is in the yarn of the place it lies over - sea, land, ice or desert - on a map that keeps the shape of each country as the jumper hangs, and is cut down the sides, under the arms. Knitted from the neck down as a raglan: the yoke grows at four lines, from the neck to the underarms - and its neck is left plain, to roll over a little at its edge.",construction:"raglan",neck:"plain"}),io=b2({id:"earth-fitted",name:"Whole Earth, fitted yoke",story:"The whole Earth, wrapped once round a jumper: the North Pole at the neck, the equator level with the underarms, Antarctica round the hem and each cuff. Africa and Europe are at the front and the Pacific is at the back. Every stitch is in the yarn of the place it lies over - sea, land, ice or desert - on a map that keeps the shape of each country as the jumper hangs, and is cut down the sides, under the arms. Knitted from the neck down with a yoke whose increases go where a body has room for them, over the shoulders and the top of the chest.",construction:"fitted",neck:"rib"}),co=b2({id:"earth-fitted-plain",name:"Whole Earth, fitted yoke, plain neck",story:"The whole Earth, wrapped once round a jumper: the North Pole at the neck, the equator level with the underarms, Antarctica round the hem and each cuff. Africa and Europe are at the front and the Pacific is at the back. Every stitch is in the yarn of the place it lies over - sea, land, ice or desert - on a map that keeps the shape of each country as the jumper hangs, and is cut down the sides, under the arms. Knitted from the neck down with a yoke whose increases go where a body has room for them, over the shoulders and the top of the chest - and its neck is left plain, to roll over a little at its edge.",construction:"fitted",neck:"plain"}),lo=b2({id:"earth-round",name:"Whole Earth, round yoke",story:"The whole Earth, wrapped once round a jumper: the North Pole at the neck, the equator level with the underarms, Antarctica round the hem and each cuff. Africa and Europe are at the front and the Pacific is at the back. Every stitch is in the yarn of the place it lies over - sea, land, ice or desert - on a map that keeps the shape of each country as the jumper hangs, and is cut down the sides, under the arms. Knitted from the neck down with a round yoke, which grows evenly all the way round.",construction:"round",neck:"rib"}),ho=b2({id:"earth-round-plain",name:"Whole Earth, round yoke, plain neck",story:"The whole Earth, wrapped once round a jumper: the North Pole at the neck, the equator level with the underarms, Antarctica round the hem and each cuff. Africa and Europe are at the front and the Pacific is at the back. Every stitch is in the yarn of the place it lies over - sea, land, ice or desert - on a map that keeps the shape of each country as the jumper hangs, and is cut down the sides, under the arms. Knitted from the neck down with a round yoke, which grows evenly all the way round - and its neck is left plain, to roll over a little at its edge.",construction:"round",neck:"plain"}),F9=`.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.446a7.627
.443a18.619
.442a30.a3.604
.441a41.113a3.482
.441a42.65a8.27a38.459
.441a43.58a17.21a50.3a2.445
.441a43.55a26.14a68.433
.441a44.52a33.8a88.414
.440a44.51a8b5a25.5a93.409
.434a49.49a3b15a23.6a96.405
.425a56.47a5b19a21.6a100.401
.423a27b6a22.42a12b21a7b5a8.8a102.397
.422a27b7a20.26a29b23a3b8a8.6a107.394
.421a28b7a19.22a31b25a3b9a9.3a112.391
.420a28b6a20.21a30b23a8b9a125.390
.420a15b9a5b4a20.19a34b17a13b7a129.388
.419a19b7a4b9a11.21a41b12a14b4a132.387
.419a21b4a5b10a9.20a22b7a18b8a153.384
.418a49.21a19b10a19b6a70ba85.382
.417a48.22a17b11a66b3a26b3a87.380
.416a5b4a39.21a18b8a69b3a118.379
.415a7b2a40.18a12b5a5b6a191.379
.414a37b2a11.17a11b8a202.378
.413a25b7a24.8a15b9a200.379
.412a25b7a45b13a199.379
.412a28ba32b29a198.380
.377a7.6a5.16a55b33a172.5a.a21.381
.375a24.12a2b3a17b3a14b9a6b8cb23a171.18a10.384
.373a29.8a20b7a11b13a3b6c14b12a146b2a23.413
.371a31.9a18b8a10b21c18b10a144b8a20.412
.370a33.9a17b8a10b19c21b8a6b2a136b10a18.413
.369a34.10a19b4a12b5a2b9c22b9a4b6a134b9a19.413
.368a36.9a33b16c22b12a2b9a159.414
.369a35.10a19b4a8b9c5bc10b39a156.415
.369a35.11a16b7a6b8c22b35a154.417
.369a17b4a15.11a14b11a3b6c26b23a3b6a3b5a147.417
.368a16b7a14.11a14b11a2b5c8d6c15b22ab7a3b8a54.5a85.418
.367a16b8a14.11a17b14c9d6c15b41a53.8a82.419
.367a9b4a4b7a14.12a15b14c10d3c17b34a6b2a52.18a71.421
.366a9b6a24.12a12b16c29b34a62.20a67.423
.366a9b6a24.13a9b16c31b30a65.24a64.423
.365a9b9a22.13a8b4c8b5c30b28a66.29a62.422
.365a8b15a16.13a9b4c9b3c30b22a72.31a61.422
.364a7b18a14.14a9b4c9b3c15d2c13b21a71.34a61.421
.362a8b22a11.14a10b3c9b3c14d3c14b18a72.39a58.420
.361a7b25a10.13a3ba7b3c8b4c15dc15b16a14b2a57.42a58.418
.359a9b23a13.12ab5a4b3c7b6c30b17a71.46a58.416
.357a10b3a3b14a18.10a2b6a2b3c7b7c25b20a71.51a57.65a6.343
.356a10b4a4b14a19.8ab6a3b3c8b6c24b18a70.59a54.63a9.341
.355a12b3a6b13a19.6a3b5a3b3c10b3c24b18a69.63a53.60a12.340
.354a14b2a11ba29.3a3b5a3b3c3d2c24b3c3b14a2b3a68.67a52.20a5.33a13.340
.352a16b2a43.a6b7c3d3c23b20a4ba67.72a50.18a10.27a14.341
.351a70b5c3d4c19b24a71.79a.3a43.14a13.24a14.342
.350a30b3a23b6a9b4c4d3c4b2c14b22a71.90a39.13a16.20a15.342
.349a30b6a21b18c11b4c13b22a70.104a28.10a17.17a17.343
.348a30b8ab2a5b5a7b18c9b8c11b10a3b8a70.111a23.9a18.15a18.343
.347a31b12a3b9a4b11a2b5c9b10c9b10a4b3a73.113a25.6a19.14a16.345
.345a32b19c3b9c4b5a4b3c8b12c7b11a4b4a70.117a25.a23.12a16.346
.345a32b16c8b6c5b5a4b3c8b2a7b4c4b12a4b4a69.119a49.12a16.346
.343a35b14c10b4c8b4a3b2c8b3a8b16a8ba69.122a50.10a16.346
.341a31b5a2b13c10b3c2d4c4b3a3b2c8b3ab23a38.18a20.126a49.9a17.345
.340a27b25c10bc4d5c4b2a3b2c8b26a28.33a13.132a48.7a19.343
.340a27b12a4b8c15d5c5b2a3b2c6b26a12.5a7.44a4.138a47.6a21.341
.339a28b12a2b7c19d2c7b3ab3c5b4c4b12a17.203a45.6a22.32a3.304
.338a29b4a3b14c3b7c18b8c3b6c3b9a18.208a44.4a28.22a12.299
.338a20bab3a4b3a7b22c9b2c6b29a17.212a80.12a18.296
.337a19b8a14b14a5b3c7b4c5b26a18.218a107.295
.337a18b9a35b2c5b7c2b7a2b15a20.221a106.294
.336a19b10a35b3c2b3a2b21a3b3a22.224a105.292
.336a18b10a37b6ab22a28.227a69b5a30.291
.336a17b7a48b21a29.229a67b10a28.288
.335a18b8a47b10a2b8a29.235a64b8a29.287
.335a17b12a45b7a5b6a30.238a63b7a30.285
.335a16b14a46b3a8b4a30.255a48b7a30.284
.333a18b16a88.257a47b8a31.282
.333a17b19a85.260a46b12a27.281
.332a18b15cb4a83.261a47b6ab5a27.280
.331a18b14c5b2a83.262a47b5a3b2a28.280
.331a18b12c7b3a81.264a46b6ab4a28.279
.329a21b7c10b4a80.267a10.16a18b12a29.277
.328a22b6c11b4a79.295a17b6a3baba30.276
.326a17b2a3b6c13b7a75.298a59.274
.325a17b11c14b9a72.301a59.272
.323a19b9c16b10a71.305a56.271
.323a19b7c19b4cb4a26b5a39.308a55.270
.322a20b7c20b8a27b5a4b3a30.311a54.269
.321a20b7c20b8a28b4a4b5a29.314a52.268
.322a18b8c21bcb3a22b4a4b3a4b6a27.318a51.267
.322a18b7c24b3a21b5a3b3a5b6a25.320a52.266
.323a17b9c5d2c15b2a21b13a4b4a26.321a58.260
.323a16b11c4d3c13b3a19b19a27.324a59.259
.323a15b12c19b3a20b19a25.327a59.258
.323a15b10c21b2a20b19a23.331a59.257
.322a16b4c2b3c12b3c7b2a5.a12b13a30.333a60.255
.320a17b5c13b7c7b2a4.a13b11a31.335a63.251
.319a17b6c11b4a2b4c2b5a5.a14b8a31.338a19ba45.248
.318a17b7c10b18a4.2a14b8a30.340a65.247
.318a18b6c10b17a5.a16b7a29.341a66.246
.317a20b4c10b8c3b7a4.2a16b9a25.344a13b3a52.243
.316a22b3c10b5c7b7a3.2a15b10a24.345a12b4a6b2a46.241
.315a23b3c10b4c8b7a3.a16b9a24.347a5b3a2b4a8ba49.238
.315a22b4c11b2c9b5a4.a18b7a24.349a4b2a3b4a59.237
.314a23b3c12b2c5b6a6.a21b4a24.351a10b2a60.236
.313a22b4c13b12a6.a50.352a73.234
.313a21b4c16b9a6.2a49.353a73.234
.313a21b4c17b8a5.2a50.354a26ba46.233
.314a19b4c18b7a6.a50.356a73.232
.314a18b4c6d3c9b8a5.a51.356a74.231
.315a17b4c5d5c7b4c2b3a4.a51.357a75.230
.315a15b5c6d6c4b4c4b2a4.2a50.358a75.230
.315a14b6c6d7c3b3c6ba4.a49.360a76.229
.315a13b4ab2c6d8c2b4c4b2a3.a48.363a75.229
.315a13b7c5d9c2b9a3.a49.363a76.228
.316a11b8c4d10c3b7a3.2a48.365a75.228
.315a9b11c3d11c4b2a6.2a48.366a76.227
.315a10b10c4d9c5b2a6.2a47.368a75.227
.314a13b8c4d3c10b2a6.2a47.369a76.226
.314a13b9c13b5a6.2a46.371a75.226
.313a15b10c5b10a6.3a46.372a75.225
.312a17b10c3b4a12.5a44.374a75.224
.312a20b7c3b3a12.5a44.376a75.223
.311a22b6c3b3a10.7a43.378a75.222
.310a17b2a5b10a9.9a42.380a76.220
.309a18b15a10.6a45.381a77.219
.308a19b10a13.4a48.383a78.217
.307a21b9a12.4a48.384a79.216
.306a23b8a12.2a49.386a79.215
.305a25b7a11.2a50.387a79.214
.304a33b4a6.2a50.388a27b2a50.214
.304a32b5a6.2a49.390a25b3a50.214
.303a34b4a5.2a50.391a25ba51.214
.303a43.a50.393a76.214
.303a42.a4b2a45.393a75.215
.302a42.a14b2a35.395a74.215
.302a42.a11b2a38.395a73.216
.301a42.a10b5a36.396a73.216
.301a41.a6b11a34.396a74.216
.300a40.2a7b12a33.395a74.217
.300a38.3a7b6cb6a32.395a75.217
.299a37.4a8b5c3b5a32.394a75.218
.299a29.11a8b6c3b7a29.395a75.218
.298a30.10a9b2c2bc4b7a28.395a75.219
.298a30.10a9bc8b7a28.394a76.219
.297a31.8a10b2c8b4a30.393a77.220
.297a18b4a9.7a7b6c8b3a30.394a77.220
.297a17b5a9.7a6b6c9b2a31.393a77.221
.297a18b4a9.6a7b3c12b2a30.393a78.221
.298a17b4a9.5a9b2c12b3a27.395a78.221
.298a18b2a10.6a8b2c11b4a25.397a77.222
.298a17b3a11.5a6b3c11b5a24.397a78.222
.298a16b6a9.5a5b4c10b6a24.397a78.222
.298a16b6a9.6a4b3c11b6a23.398a78.222
.298a17b5a9.6a4b3c11b6a23.398a78.222
.299a17b4a5b3a2.4a6b2c3d3c5b6a22.400a77.222
.299a5b2a10b5a5b2a2.4a6b2c3d2c5b7a22.401a76.222
.299a5b3a9b5a5b3a.4a7b2c8b7a23.401a76.222
.299a6b2a9b5a5b3a.3a8b2c9b6a23.403a74.222
.299a6b2a6b8a6ba2.3a6b4c9b6a22.405a73.222
.299a14b9a7.3a7b2c11b5a23.406a72.222
.299a13b10a6.4a5b3c11b3a25.409a70.222
.293a18b4a2b5a4.6a4b3c11b3a26.410a68.223
.292a11b3a3b4a5b4a3.6a4b2c13b3a25.412a68.222
.290a12b10a6b4a3.6a3b2c3dc9b4a24.414a66.223
.287a15b10a7b3a3.5a4bc2d4c8b5a22.416a65.223
.285a16b7c2b2a8b2a3.4a5bcd5c7b7a20.418a64.223
.284a16b7c4b4a10.3a5b2cd6c4b9a18.421a63.223
.283a14b10c4b5a9.2a7bcd6c2b9a19.423a62.223
.283a14b8c5b5a10.a8bc2d4c3b3a24.425a61.223
.282a14b9c2b5ab2a9.2a8bc2d3c2b2a27.426a59.224
.282a9ba3b9c2b5a13.a9bc6b2a27.428a60.222
.281a8b5ab16a13.a9b2c3b8a22.431a58.222
.281a8b9cb12a12.a11b13a21.431a59.221
.279a11b8c2b10a13.a12b16a15.434a59.220
.278a13b7cb5a17.2a7b3a2b3c3b12a13.436a59.219
.277a14b10a19.3a6b2cb5c5b4a2b5a11.439a59.218
.277a13b11a18.3a7bc12b3a4b4a10.442a57.218
.275a13b12a17.4a7bc2dc9b3a17.446a56.217
.274a14b12a16.4a8bc2d2c8b3a17.447a55.217
.273a15b11a16.4a10bc10b4a16.449a55.216
.273a15b3a2b7a14.5a10b3c8b4a15.451a55.215
.271a17b2a4b6a8.a2.7a12b4c6b3a13.455a55.214
.269a27b4a7.11a5b2a5b5c3b5a11.458a55.213
.268a28b4a6.11a5b4a6b11a11.459a55.212
.266a14b3a12b5a6.11a5b4a5b12ab3a6.461a55.211
.265a14b5a11b5a6.9a7b4a5b12ab3a5.463a54.211
.263a15b6a11b5a6.9a8b4a3b11a3b3a4.465a54.210
.263a14b5a16b3a4.9a9b4a3b4c2b4a10.467a53.210
.262a15b5a17ba5.9a9b5a2b2c5b3a10.468a53.209
.262a15b4a24.8a4b12ab2c4b3a9.471a52.209
.261a16b4a24.8a3bc3b11c5b3a9.472a51.209
.261a16b3a24.9a2b2c6b8c4b4a8.474a50.209
.260a44.8a3bc8b7c3b5a7.475a51.208
.260a43.10a2b2c7b6c3b5a7.477a49.209
.260a14b2a26.11a3b3c5b7c2b4a8.477a49.209
.260a14b2a25.12a3b4c4b12a8.479a48.209
.260a14b2a17.11a3.5a5b3c5b3ab5a9.481a48.208
.261a30.12a15b2c5b3ab3a11.481a47.209
.262a26.14a16b2c5b6a11.482a48.208
.263a24.14a17b2c4b7a11.482a48.208
.263a23.14a14b5c3b9a10.483a48.208
.264a22.13a9b7c7b9a10.482a49.208
.264a22.12a8b3c3b2c7b5c2b6a6.482a51.207
.265a20.11a10b2c12b6c2b7a5.481a52.207
.267a18.10a10b2c12b7c2b6a6.480a54.206
.270a14.11a10b4c9b16a6.479a55.206
.273a8.13a12b6c6b16a5.480a55.206
.292a6b3a9b5c2b10a2b5a5.480a56.205
.290a7b4a10b15a12.480a57.205
.289a7b5a10b13a14.480a57.205
.287a10b3a10b11a15.482a58.204
.285a13ba10b7a17.485a58.204
.284a14b2a8b8a16.486a58.204
.278a19b4a6b8a17.486a58.204
.276a20b8a3b3cb4a17.486a59.203
.276a19b10ab3c2b4a17.487a58.203
.275a19b7c2b5c4b6a14.488a57.203
.275a4ba14b5c2dc2b2c7b5a14.489a57.202
.275a4ba16b2c2d3c14ba14.490a57.201
.274a23bcd2e2d2c2d5c5ba14.492a55.201
.273a18b2a4bcde4d9c4ba14.494a54.200
.272a19b2a4bcde5d8c4b2a13.496a53.199
.269a28bcde6d7c3b2a14.497a52.199
.267a30bcde6d7c4b2a14.497a52.198
.266a31bcde7d7c3b3a13.499a51.197
.266a31bcd6e3d6c4b2a13.499a51.197
.265a32bc2d5e3d5c5b2a13.501a49.197
.263a33b3c3d10c5b3a13.502a49.196
.259a37b3c5d7c4b4a14.504a47.196
.257a4ba34b4c6d4c5b4a14.506a46.195
.256a33.5a3b3c13b5a15.506a46.195
.255a33.7a2b3c13b5a15.507a45.195
.254a35.6a2b3c12b4a17.508a45.194
.254a12b3a20.6a2b3c11b3a19.509a44.194
.249a17b3a21.3a4b3c8b6a19.510a43.194
.248a18b4a14b2a12b4c5b6a20.510a43.194
.244a8b2a13b2a13b5a11b11a25.510a43.193
.240a11b9a21b6a3b5a9b4a26.511a42.193
.238a13b10a20b4a2b5cb2a11b2a26.512a41.193
.237a13b16a15b4a2b3c4b2a9b4a24.513a42.192
.236a12b7c4b8a21b2c5ba2ba6b4a24.514a41.192
.235a12b4c9b8a19b3c2dc2b2a8b4a24.513a42.192
.234a13b3c10b8a19b2c3d2cb2a8b5a3ba19.514a27b3a12.191
.232a15b3c8b10a13b2a3b3c2d3c2ba8b5a2b3a18.514a24b6a2b2a9.190
.231a10b8c9b3c4b4a12ba4b2c2d4c2b3a7b3a3b3a18.515a26b3a2b3a9.189
.230a10b9c17b4a7b5a4b2cd5c3b5a31.516a25b2a2b4a10.188
.229a11b7c21b3a2b10a3b2c2d3c6b3a3ba26.517a29b4a12.186
.227a12b6c8d2c14b2a2b4c4b3a2b2c13b7a24.517a29b3a14.185
.225a13b5c9d3c15b2ab3c6b3ab2c5b4c4b7a24.517a47.184
.223a13b6c10d3c6d3c6b2a2b3c5b6c5b5c3b8a23.517a48.183
.221a13b5c12d4c6d2c7b2a3b2c5b3ab2c6b3c4b9a22.517a50.181
.219a13b6c11d6c14b3a3b3c3b7c3d2c2b2c5b9a21.517a50.181
.214a18b6c11d5c11b2c2b2a5b12c3d2c9b10a21.516a52.179
.210a22b4c10d9c9b3c2b2a6b11c15b9a2b2a17.516a53.178
.207a24b4c11d10cd3c5b2c2b2a5b5c17b2c2b10a3ba17.516a54.177
.206a23b5c12d10c9b5a5b3c25b9a21.516a56.175
.205a22b6c2b2c10d9c8b5a5b2c23b2c8b3a21.516a59.172
.205a22b5c3b9c4d7c9b3a7b2c2d3c3b2c13b2c8b3a22.515a61.170
.205a21b6c3b11c3d3c12b3a6b2c2d3c2b4c12b3c7b4a22.515a62.169
.195a6.3a20b8c3b12c17b3a6b3c5b5c13b5c2b6a21.516a64.167
.194a29b10c3b12c3b2c11b3a7b4cb7c13b13a22.515a20b4a41.166
.193a30b12c4b6a2b2cb3c7bc4b3a8b5ab3c15b12a21.515a21b5a42.164
.192a31b12c5bc2b5c3bc7b3c4b2a8b5a2b2c3b2c10b12a21.516a20b5a42.164
.191a32b13c2b10c11b3c4b2a6b8ab2c14b12a3b2a16.516a21b6ab5a4b2a30.163
.190a35b23c12b3c2b3a5b5c2b5c14b11a4b2a16.516a22b5ab6a2b3a31.162
.189a42b3a2b5a2b5c5dc6b2cb4a6b4c4b3c2d3c11b10a21.517a22b5a2b10a32.161
.188a56b4c4dc7bc3b2a7b4c8d9c6b9a22.517a22b4a4b10a3ba29.159
.187a58b2c16b3a8b2c3d2c3d11c5b9a22.517a24ba6b10a2ba30.158
.186a60bc16b2a3b4a2b2c2d9e2d7c4b8a23.517a32b9a2b4a27.158
.185a51b5a5b2c15b2a2b9c2d8e2d8c4b4a3b2a21.517a33b9a2b6a26.157
.185a40b4ab12a5b3c6d3c4b2a2b10cd7ed10c5b3a3b3a20.517a33b9a2b8a25.156
.184a40b18a4b6c3d4c2b4a2b10cd2e5d10c5b3a4b4a20.516a15b3a15b20a26.154
.183a39b5cb4cb9a4b5c4d3c3b2a5b9cd2e5d9c6b3a3b4a21.516a7b3a5b4a15b21ab4a19.154
.183a38b5c4b6ab5a4b5c4dc4b2a5b7a2bc2de5d5cdc8b3a4b2a22.516a7b3a24b4c2b20a20.153
.182a35b2a2b4c4b5a4b6a5b2c8b3a4b8a2bc2de5d4c11b5a26.517a6b3a9b2a14b3c2b20a21.152
.182a34b4ab3c4b6a3b7a.3a2b3c3b21c2de6d5c8b6a26.517a18b4a12b5c4b16a22.151
.181a35b8c4b7ab4c3b2a.4ab23c4d2e6d6c4b9a26.518a17b5a11b5c9b11a23.150
.181a35b8c3b12c4b2.6a2b3a3b13c6d2e5d7c3b10a26.519a16b5a11b5c9b11a24.149
.181a34b8c6b9c4b2a.6a2b3a4b11c2d6e6d6c3b10a27.521a15b4a7b9c9b11a24.149
.180a33b7c11b6c4b3a.5a4b3a3b7a2bc2d2e11d5c3b11a27.525a12b4a6b9c9b12a24.148
.180a32b7c12b8cb3a.4a7b2a5b8cd2e15d2c3b11a26.528a9b6a5b9c8b13a5ba18.148
.180a32b7c12b10a3.3a9ba8b4cd2e16d2c5b10a24.531a6b7a7b6c8b16ab4a18.147
.180a32b7c11b2a33bc3d2e17d2c6b10a22.534a3b8a7b7c2b25a20.146
.181a31b6c12ba8b4a20b3cd3e17d3c6b10a21.536a2b2a2b3a9b33a20.146
.181a31b6c12b16a7b2a5b5cd2e19d3c6b2c2b5a21.537a14b38a20.145
.181a31b5c14bc4b5cb6a4b3a4b3c3d2e20d3c10b5a20.539a12b6a3b10c2b16a22.145
.182a30b4c8d6c8b4cb5a5ba5bc3d3e20d4c11b5a18.540a12b6a3b5a2b3c3b14a24.144
.182a29b5c8d7cd4c2b4c3b3a10b2cd4e21d4c10b7a17.540a12b7ab6ab5cb15a24.144
.182a29b5c7d14cb3c4b4a8b2c2d2e22d4c11b7a16.541a12b13ab22a5b2a17.144
.183a27b6c6d14c9b5a7b2c2de22d5c7bc2b8a16.542a12b11a2b25ab4a16.144
.183a27b6c6d6c3d4c11b4a7b2c2de22d4c9b10a15.543a12b11a4b29a16.143
.183a27b7c7d2c12b2c7b3a2.2a3b2c2de21d4c11b6ab2a15.543a12b3a2b7a4b32a12.143
.183a28b6c20b7c2b4a2.2a3b2cd3e20d3c12b6a19.543a11b3ab8a5b27ab3a12.143
.183a29b6c17b14a3.2a4bc2d11e11d3c13b5a19.543a9b14a5b8c2b16a17.143
.183a29b2a2b2c3d3c10b4a6b2a6.2a4b2cd11e10d4c9b8a20.543a9b14a6b5c5b14a18.143
.184a27b3a2b2c2d5c3d3c3b3a15.2a5b2cd10e9d5c9b6a23.542a8b15a6b5c4b15a19.142
.184a25b5a3bc3d11c3b2a15.3a5bc2d9e5d9c9b7a22.542a4b9a3b7a7b27a15.142
.184a25b4a4b2c5d8c3b2a23bc2d7e6d8c10b9a21.543a3b6a6b4a11b12cb13a15.142
.185a24b2a5b3c5d8c3b3a22bc2d10e3d7c7b13a21.543a3b4a26b4a2b2c3b12a15.142
.186a29b3c5d9c3b2a5.a16bc2d21c6b13a22.545a3ba28b2a3b2c7b10a14.141
.187a28b3c5d9c2b2a5.2a14b3cd23c6b10a23.547a36b3c7b9a14.141
.187a28b3c11d3c2b2a5.3a11b3c3d22c6b10a24.549a26b3a2b2ab3c8b8a14.141
.188a28b3c11dc2b2a5.4a10b3c4d10e2d9c7b8a26.551a24b3a2b6c8b4ab2a15.141
.188a29b3c13b2a4.5a8b3c4d5e4de5d8c6b8a27.553a22b3a2b6c8b3a20.140
.189a29b3c2b4c4b3a4.6a8b2c2d7e11d8c6b8a27.554a22ba4b5c4b7a4b3a13.140
.191a27b15a4.8a6b3c2d3e15d7c6b9a27.554a28b16a3b4a12.140
.193a27b10a7.7a6b3c2d3e15d7c7b8a28.556a28b22a12.139
.198a14.4a7b5a8.6a8b3c2d3e15d5c7b7a30.558a28b22a11.139
.200a10.6a16.10a9b2c3d3e13d5c7b7a31.560a26b22a13.137
.200a8.8a17.8a11b3c2d3e4d2e5d6c6b9a29.562a24b16ab5a17.134
.201a7.6a39b3c2d19c5b10a29.563a21b17a2b5a19.132
.201a8.4a41b2c3d16c6b10a29.564a21b16a5ba23.130
.201a54bc3d15c6b7a33.564a21b15a32.128
.201a16b3a34b2c3d15c6b6a33.563a23b13a35.127
.201a16b4a33b3c4d13c6b6a32.564a24b5a2b3a39.125
.202a4b3a8b4a3b3a19b3a5b3c4d13c5b6a32.564a26b3a47.123
.178a2.22a4b4a5b6a17b3a4b5a4b3c3d13c5b6a31.566a77.122
.201a6b2a29b11a4b4c3d11c7b5a31.567a78.121
.201a8ba29b9a3b4c5d10c6b6a30.570a78.120
.201a8b7a12.2a9b8a3b4c7d4c8b9a29.572a77.120
.201a8b8a11.5a7b7a3b3c20b8a29.573a78.119
.201a7b11a9.6a6b7a2b3c4bc16b6a30.576a16b2a59.118
.200a6b7c2b6a6.8a6b6a2b2c21b6a30.578a77.117
.200a6b7c3b5a6.9a5b10c19b8a28.580a78.116
.200a7b6c6b2a5.10a5b9c18b10a28.581a78.115
.199a12b3c4b2a6.11a5b7c12b12a31.584a78.114
.198a14b8a5.11a7b6c10b13a32.584a80.112
.196a18b6a6.10a4b32a30.586a82.110
.193a33.9a5b30a32.586a84.108
.167a8.17a35.7a6b30a31.588a84.107
.164a6ba12.8a37.5a6b26a35.588a7b3a4b2a71.105
.163a5b6a12.4a38.4a7b3c5b12a40.589a7b10a44b3a24.104
.161a7b7a13.a22b3a13.5a7b3c5b10a41.589a10b8a44b2a26.103
.160a7b7a14.a20b9a9.4a8b2c6b10a40.590a14b5a72.102
.159a7b7a15.a19b11a7.5a8b2c7b8a39.592a14b5a74.100
.143a8.7a7b6a17.a17b13a4.6a9b3c7b4a41.594a96.97
.140a14.3a9b4a17.2a16b13a6.2a12b2c8b4a40.595a43b2a53.95
.138a28b3a18.2a13b8a25b6c7b4a38.597a41b5a55.92
.137a29b3a17.2a13b12a21b8c7b3a35.600a40b9a55.a.87
.135a51.a14b13a20b18a33.601a40b11a59.84
.134a51.2a13b9c3b2a21b16a33.602a40b6c3b3a60.82
.133a52.2a7b5ab6c7b2a21b15a31.605a39b6c3b4a63.78
.130a54.2a7b6a2b6c6b2a21b14a32.605a34b10c4b5a66.74
.126a50.3a4.3a8b5a5b4c5b2a20b15a31.606a32b21a73.a.65
.120a56.9a10b3a8b2c4b2a21b6a5ba32.609a31b22a82.57
.117a59.9a11b5a5b7a21b7a37.611a30b20a95.46
.116a60.8a11b7a4b6a21b9a34.614a30b4a5b5a103.43
.114a62.7a12b8a4b2a24b10a32.615a151.39
.112a64.6a12b2a3b5a14b4a11b14a27.616a155.4a12.3a.15
.110a49ba16.6a12ba7b3a13b5a10b15a26.617a179.10
.109a45b10a11.7a8b4a24b6a8b16a24.620a20.a164.3
.107a47b11a10.7a7b5a23b7a8b16a23.625a14.4a165.
.106a45b7c3b4a10.6a6b6a23b11a7b13a22.636a.9a165
a.105a43b9c4b3a10.6a5b8a19b15a7b9a23.649a164
a2.103a44b9c4b3a10.6a4b2c5b10a5b21a8b6a22.653a163
a3.101a46b10cb5a8.7a3b3c12bc2b11c4b6a14b3a23.655a162
a7.97a47b14a9.6a4b2c4d9c9b4c7b3a40.657a161
a10.94a48b11a9.8a4b2c3d13c16b6a35.661a160
a12.59a8.25a37b4a8b9a8.9a5b2c3d3e5d6c15b7a31.666a30b5a123
a14.54a14.22a36b6a8b5a10.9a5b3c2d3e6d6c11b11a24.673a29b9a120
a15.51a18.20a36b4a11b3a11.5a8b3c2d3e6d9c7b13a20.678a27b14a116
a18.47a22.16a41b7a16.5a9b2c3d3e6d9c8b12a13.687a25b16a115
a20.9a10.23a28.a.9a42b9a13.5a10b3c2d3e5d10c10b10a12.690a23b17a9b4a26b4a2b3a67
a41.16a90b4a13.5a10b3c2d4e3d10c11b8a12.693a24b17a7b6a23b12a66
a43.12a106.7a11b3c2d16c12b8a11.695a24b16a7b6a22b15a64
a44.7a110.6a13b2c2d13c5b6cb12a10.696a27b6c3b4a9ba26b15a62
a158.8a13b3c5d7c6b22a10.695a28b5c3b4a38b13a62
a156.8a11b6c16b26a8.697a28b10a45b9a60
a153.10a10b5c18b27a8.697a30b6a50b10a56
a88b2a2b6a42.21a9b6c18b27a11.697a30b4a52b13a52
a85b13a39.22a9b4c22b15a3b7a13.698a84b17a3b8a38
a84b12a36.26a8b4c23b15a5b5a14.700a82b6c7b6ab19a27
a82b13a36.25a10b3c12b7c4b16a25.700a74b12c9b32a20
a79b15a36.25a9b4c13b20ab5a26.702a68b16c9b10c8b15a8b3a8
a78b15a35.24a10b4c18b15a34.703a66b4c12b3c5b11c10b15a18
a35b2a39b12a40.17a16b5c26b7a34.705a62b6c13b17c17b10a17
a32b7a36b12a40.14a16b9c26b6a35.705a48b2a10b8c15b4c5b5c2d4c13b9a17
a30b10a22b5a8b12a23b9a7.12a14b14c23b8a36.706a44b7a6b9c32d6c11b10a16
ba27b12a21b8a7b19a14b11a12.3a14b12ab4c2bc11b15a37.709a41b10ab11c15d2c14d8c12b13a7b5
ba23b16a21b8a10b18a11b13a25b6c4b5ab11c5b17a37.710a39b22c14d9c7d8c25b14
ba20b18a20b10a12b16a10b16a21b6c6b5ab34a35.712a36b9c8b7c7d9e5d4c2d9c30b11
b2a10b5ab22a18b9a17b13a9b18a20b7c4b40a35.714a34b10c20d10e6d16c15dc22b2
b4a6b32a18b7a18b12a9b19a9b9a2b19a6b23a38.714a33b10c20d9e6d19c10d7c19b2
b6a3b22a2b9a21b7a17b10a9b19a9b11ab12a22b11a40.715a36bab6c20d7ed24c10d9c17b2
b29a12.5a18b7a16b9a10b19a9b20a27b10a38.717a39b5c22d30c13d8c14b3
cb8ab16a3.19a16b8a17b5a12b22a10b6a2b7a29b7a39.720a36b8c22d27c3b6c19d4c7
c2b22a4.22a14b8a34b23a34b6a58.721a36b10c23d20c4b13c14d8c4
c3b19a5.24a14b5a16b4a15b24a33b8a56.724a36b10c23d15c4b4a9b12c7d8c2
c5b16a4.26a33b7a10b26a35b10a53.727a36b10c14b2c20b5a18b6c9d7c
c4b17a3.27a5b13a16b5a10b25a32b3a3b10a52.727a40b9c7b28a21b4c14dc4
c2b8c3b8a3.27a3b5c7b5a28b23a30b10a2b9a51.730a41b33a28b5c19
c2b9c2b7a3.26a3b5c12b3a27b22a29b12a61.733a38b31a32b5c2b4c12
c2b17a4.23a4b8c5d3c4b3a3b10a12b10ab12a28b12a62.734a39b29a13b2a19b12c9
cb18a4.19a6b11c11b16a11b8a6b10a29b9a62.738a41ba19b3a44b8c5
b10c5b5a3.14a8b5c20b18ab17a5b7a103.740a108b11
b9c8b4a2.9a3b12c21b37a2b11a102.742a113b5
b9c9b3a2.7a3b11c22b53a31b2a67.745a116
b8c9b4a4.4a3b5c27b55a30b6a63.748a114
b8c7b5a9b8c24b7a5b27a4b13a32b7a60.753a110b
b18a8b38a10b18a14b2a41b8a57.757a107b2
b13a9b26a5b8a21ba70ba58.760a108
a19b24a167.762a108
a10b4a5b23a168.763a107
a10b2a9b20a167.768a104
a206.772a102
a203.776a101
a201.779a100
a199.784a97
a194.790a96
a189.798a93
a144.23a.820a92
a136.2a.850a91
a130.860a90
a111.880a89
a98.894a88
a88.908a84
a82.915a83
a79.920a81
a77.926a77
a76.929a75
a74.936a70
a72.940a68
a69.949a62
a8.7a54.970a3.2a16.5a15
.18a46.1016
.23a38.1019
.28a24.1028
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
.1080
`,G9=`101.29 -16.72 -1.44 0.01
95.99 -52.7 -0.62 0.16
213.92 19.18 -0.05 1.24
219.9 -60.83 -0.01 0.71
279.23 38.78 0.03 0
79.17 46 0.08 0.8
78.63 -8.2 0.18 -0.03
114.83 5.22 0.4 0.43
24.43 -57.24 0.45 -0.16
88.79 7.41 0.45 1.5
210.96 -60.37 0.61 -0.23
297.7 8.87 0.76 0.22
186.65 -63.1 0.77 -0.24
68.98 16.51 0.87 1.54
201.3 -11.16 0.98 -0.23
247.35 -26.43 1.06 1.86
116.33 28.03 1.16 0.99
344.41 -29.62 1.17 0.14
191.93 -59.69 1.25 -0.24
310.36 45.28 1.25 0.09
219.9 -60.84 1.35 0.9
152.09 11.97 1.36 -0.09
104.66 -28.97 1.5 -0.21
113.65 31.89 1.58 0.03
187.79 -57.11 1.59 1.6
263.4 -37.1 1.62 -0.23
81.28 6.35 1.64 -0.22
81.57 28.61 1.65 -0.13
138.3 -69.72 1.67 0.07
84.05 -1.2 1.69 -0.18
332.06 -46.96 1.73 -0.07
85.19 -1.94 1.74 -0.2
122.38 -47.34 1.75 -0.14
193.51 55.96 1.76 -0.02
51.08 49.86 1.79 0.48
276.04 -34.38 1.79 -0.03
165.93 61.75 1.81 1.06
107.1 -26.39 1.83 0.67
206.89 49.31 1.85 -0.1
125.63 -59.51 1.86 1.2
264.33 -43 1.86 0.41
89.88 44.95 1.9 0.08
252.17 -69.03 1.91 1.45
99.43 16.4 1.93 0
131.18 -54.71 1.93 0.04
306.41 -56.74 1.94 -0.12
37.95 89.26 1.97 0.64
95.67 -17.96 1.98 -0.24
141.9 -8.66 1.99 1.44
31.79 23.46 2.01 1.15
154.99 19.84 2.01 1.13
10.9 -17.99 2.04 1.02
283.82 -26.3 2.05 -0.13
211.67 -36.37 2.06 1.01
2.1 29.09 2.07 -0.04
17.43 35.62 2.07 1.58
86.94 -9.67 2.07 -0.17
222.68 74.16 2.07 1.47
340.67 -46.88 2.07 1.61
263.73 12.56 2.08 0.15
47.04 40.96 2.09 0
30.97 42.33 2.1 1.37
177.26 14.57 2.14 0.09
14.18 60.72 2.15 -0.05
190.38 -48.96 2.2 -0.02
120.9 -40 2.21 -0.27
139.27 -59.28 2.21 0.19
233.67 26.71 2.22 0.03
137 -43.43 2.23 1.67
200.98 54.93 2.23 0.06
305.56 40.26 2.23 0.67
10.13 56.54 2.24 1.17
269.15 51.49 2.24 1.52
83 -0.3 2.25 -0.17
2.29 59.15 2.28 0.38
204.97 -53.47 2.29 -0.17
240.08 -22.62 2.29 -0.12
252.54 -34.29 2.29 1.14
220.48 -47.39 2.3 -0.15
218.88 -42.16 2.33 -0.16
165.46 56.38 2.34 0.03
221.25 27.07 2.35 0.97
326.05 9.88 2.38 1.52
265.62 -39.03 2.39 -0.17
6.57 -42.31 2.4 1.08
178.46 53.69 2.41 0.04
257.59 -15.72 2.43 0.06
345.94 28.08 2.44 1.66
111.02 -29.3 2.45 -0.08
319.64 62.59 2.45 0.26
140.53 -55.01 2.47 -0.14
311.55 33.97 2.48 1.02
346.19 15.21 2.49 0
45.57 4.09 2.54 1.63
249.29 -10.57 2.54 0.04
208.88 -47.29 2.55 -0.18
168.53 20.52 2.56 0.13
241.36 -19.81 2.56 -0.07
83.18 -17.82 2.58 0.21
182.09 -50.72 2.58 -0.13
183.95 -17.54 2.58 -0.11
285.65 -29.88 2.6 0.06
229.25 -9.38 2.61 -0.07
236.07 6.43 2.63 1.17
28.66 20.81 2.64 0.17
84.91 -34.07 2.65 -0.12
89.93 37.21 2.65 -0.08
188.6 -23.4 2.65 0.89
21.45 60.24 2.66 0.16
208.67 18.4 2.68 0.58
224.63 -43.13 2.68 -0.18
74.25 33.17 2.69 1.49
161.69 -49.42 2.69 0.9
189.3 -69.14 2.69 -0.18
262.69 -37.3 2.7 -0.18
109.29 -37.1 2.71 1.62
275.25 -29.83 2.72 1.38
296.56 10.61 2.72 1.51
243.59 -3.69 2.73 1.58
246 61.51 2.73 0.91
160.74 -64.39 2.74 -0.22
190.42 -1.45 2.74 0.37
83.86 -5.91 2.75 -0.21
200.15 -36.71 2.75 0.07
222.72 -16.04 2.75 0.15
265.87 4.57 2.76 1.17
76.96 -5.09 2.78 0.16
247.56 21.49 2.78 0.95
258.66 14.39 2.78 1.16
183.79 -58.75 2.79 -0.19
262.61 52.3 2.79 0.95
233.79 -41.17 2.8 -0.22
82.06 -20.76 2.81 0.81
250.32 31.6 2.81 0.65
6.44 -77.25 2.82 0.62
248.97 -28.22 2.82 -0.21
276.99 -25.42 2.82 1.02
3.31 15.18 2.83 -0.19
121.89 -24.3 2.83 0.46
238.79 -63.43 2.83 0.32
58.53 31.88 2.84 0.27
261.32 -55.53 2.84 1.48
262.96 -49.88 2.84 -0.14
56.87 24.11 2.85 -0.09
195.54 10.96 2.85 0.93
326.76 -16.13 2.85 0.18
29.69 -61.57 2.86 0.29
296.24 45.13 2.86 0
95.74 22.51 2.87 1.62
229.73 -68.68 2.87 0.01
334.63 -60.26 2.87 1.39
44.57 -40.3 2.88 0.13
287.44 -21.02 2.88 0.38
111.79 8.29 2.89 -0.1
194.01 38.32 2.89 -0.12
239.71 -26.11 2.89 -0.18
59.46 40.01 2.9 -0.2
245.3 -25.59 2.9 0.3
322.89 -5.57 2.9 0.83
46.2 53.51 2.91 0.72
146.78 -65.07 2.92 0.27
340.75 30.22 2.93 0.85
102.48 -50.61 2.94 1.21
187.47 -16.52 2.94 -0.01
331.45 -0.32 2.95 0.97
59.51 -13.51 2.97 1.59
84.41 21.14 2.97 -0.15
146.46 23.77 2.97 0.81
271.45 -30.42 2.98 0.98
199.73 -23.17 2.99 0.92
266.9 -40.13 2.99 0.51
286.35 13.86 2.99 0.01
32.39 34.99 3 0.14
167.42 44.5 3 1.14
230.18 71.83 3 0.06
252.97 -38.05 3 -0.2
328.48 -37.36 3 -0.08
55.73 47.79 3.01 -0.13
95.08 -30.06 3.02 -0.16
105.76 -23.83 3.02 -0.08
182.53 -22.62 3.02 1.33
75.49 43.82 3.03 0.54
191.57 -68.11 3.04 -0.18
218.02 38.31 3.04 0.19
292.68 27.96 3.05 1.09
305.25 -14.78 3.05 0.79
100.98 25.13 3.06 1.38
155.58 41.5 3.06 1.6
288.14 67.66 3.07 0.99
274.41 -36.76 3.1 1.58
133.85 5.95 3.11 0.98
162.41 -16.19 3.11 1.23
173.95 -63.02 3.11 -0.04
309.39 -47.29 3.11 1
87.74 -35.77 3.12 1.15
134.8 48.04 3.12 0.22
254.66 -55.99 3.12 1.55
258.76 24.84 3.12 0.08
224.79 -42.1 3.13 -0.21
140.26 34.39 3.14 1.55
142.81 -57.03 3.16 1.54
258.76 36.81 3.16 1.44
99.44 -43.2 3.17 -0.1
143.21 51.68 3.17 0.47
257.2 65.71 3.17 -0.12
281.41 -26.99 3.17 -0.11
76.63 41.23 3.18 -0.15
220.63 -64.98 3.18 0.26
72.46 6.96 3.19 0.48
76.37 -22.37 3.19 1.46
254.42 9.38 3.19 1.16
267.46 -37.04 3.19 1.19
318.23 30.23 3.21 0.99
354.84 77.63 3.21 1.03
230.34 -40.65 3.22 -0.23
244.58 -4.69 3.23 0.97
275.33 -2.9 3.23 0.94
322.17 70.56 3.23 -0.2
102.05 -61.94 3.24 0.23
302.83 -0.82 3.24 -0.07
112.31 -43.3 3.25 1.51
211.59 -26.68 3.25 1.09
226.02 -25.28 3.25 1.67
284.74 32.69 3.25 -0.05
56.81 -74.24 3.26 1.59
9.83 30.86 3.27 1.27
260.5 -25 3.27 -0.19
343.66 -15.82 3.27 0.07
78.23 -16.21 3.29 -0.11
153.43 -70.04 3.29 -0.07
231.23 58.97 3.29 1.17
68.5 -55.05 3.3 -0.08
158.01 -61.69 3.3 -0.09
93.72 22.51 3.31 1.6
261.35 -56.38 3.31 -0.15
16.52 -46.72 3.32 0.89
46.29 38.84 3.32 1.53
183.86 57.03 3.32 0.08
258.04 -43.24 3.32 0.44
269.76 -9.77 3.32 0.99
286.74 -27.67 3.32 1.17
63.61 -62.47 3.33 0.92
168.56 15.43 3.33 0
117.32 -24.86 3.34 1.22
28.6 63.67 3.35 -0.15
81.12 -2.4 3.35 -0.24
101.32 12.9 3.35 0.44
127.57 60.72 3.35 0.86
291.37 3.11 3.36 0.32
230.67 -44.69 3.37 -0.19
131.69 6.42 3.38 0.69
203.67 -0.6 3.38 0.11
83.78 9.93 3.39 -0.16
154.27 -61.33 3.39 1.54
193.9 3.4 3.39 1.57
332.71 58.2 3.39 1.56
67.17 15.87 3.4 0.18
22.09 -43.32 3.41 1.54
60.17 12.49 3.41 -0.1
207.38 -41.69 3.41 -0.23
228.07 -52.1 3.41 0.92
311.32 61.84 3.41 0.91
340.37 10.83 3.41 -0.09
28.27 29.58 3.42 0.49
240.03 -38.4 3.42 -0.21
266.61 27.72 3.42 0.75
311.24 -66.2 3.42 0.16
137.74 -58.97 3.43 -0.19
154.17 23.42 3.43 0.31
286.56 -4.88 3.43 -0.1
154.27 42.91 3.45 0.03
12.28 57.82 3.46 0.59
17.15 -10.18 3.46 1.16
119.19 -52.98 3.46 -0.18
228.88 33.31 3.46 0.96
40.83 3.24 3.47 0.09
207.4 -42.47 3.47 -0.17
151.83 16.76 3.48 -0.03
250.72 38.92 3.48 0.92
26.02 -15.94 3.49 0.73
105.43 -27.93 3.49 1.73
169.62 33.09 3.49 1.4
225.49 40.39 3.49 0.96
276.74 -45.97 3.49 -0.18
342.14 -51.32 3.49 0.08
102.46 -32.51 3.5 -0.12
110.03 21.98 3.5 0.37
342.42 66.2 3.5 1.05
299.69 19.49 3.51 1.57
342.5 24.6 3.51 0.93
55.81 -9.76 3.52 0.92
145.29 9.89 3.52 0.52
149.22 -54.57 3.52 -0.07
282.52 33.36 3.52 0
284.43 -21.11 3.52 1.15
332.55 6.2 3.52 0.09
67.15 19.18 3.53 1.01
124.13 9.19 3.53 1.48
173.25 -31.86 3.54 0.95
237.41 -3.43 3.54 -0.04
264.4 -15.4 3.54 0.26
64.47 -33.8 3.55 -0.11
86.74 -14.82 3.55 0.1
214.85 -46.06 3.55 -0.18
275.26 72.73 3.55 0.49
302.18 -66.18 3.55 0.75
4.86 -8.82 3.56 1.21
34.13 -51.51 3.56 -0.12
169.84 -14.78 3.56 1.11
253.08 -38.02 3.56 -0.21
116.11 24.4 3.57 0.93
135.91 47.16 3.57 0.01
217.96 30.37 3.57 1.3
230.45 -36.26 3.57 1.53
109.52 16.54 3.58 0.11
304.51 -12.54 3.58 0.88
24.5 48.63 3.59 1.27
79.4 -6.84 3.59 -0.12
86.12 -22.45 3.59 0.48
177.67 1.76 3.59 0.52
185.34 -60.4 3.59 1.39
21.01 -8.18 3.6 1.06
103.2 33.96 3.6 0.1
130.07 -52.92 3.6 -0.17
142.68 -40.47 3.6 0.37
234.26 -28.14 3.6 1.36
262.77 -60.68 3.6 -0.1
42.5 27.26 3.61 -0.1
51.2 9.03 3.61 0.89
152.65 -12.35 3.61 1.01
195.57 -71.55 3.61 1.19
266.43 -64.72 3.61 1.16
22.87 15.35 3.62 0.97
57.29 24.05 3.62 -0.07
116.31 -37.97 3.62 1.71
253.65 -42.36 3.62 1.39
345.48 42.33 3.62 -0.1
176.4 -66.73 3.63 0.16
309.39 14.6 3.64 0.42
64.95 15.63 3.65 0.98
142.88 63.06 3.65 0.36
236.55 15.42 3.65 0.07
271.66 -50.09 3.65 -0.1
337.21 -0.02 3.65 0.41
231.96 29.11 3.66 0.32
234.66 -29.78 3.66 -0.18
211.1 64.38 3.67 -0.05
313.7 -58.45 3.67 1.25
72.8 5.61 3.68 -0.16
130.9 -33.19 3.68 -0.18
296.85 18.53 3.68 1.31
347.36 -21.17 3.68 1.2
9.24 53.9 3.69 -0.2
28.99 -51.61 3.69 0.84
75.62 41.08 3.69 1.15
146.31 -62.51 3.69 1.01
176.51 47.78 3.69 1.18
325.02 -16.66 3.69 0.32
49.88 -21.76 3.7 1.61
269.44 29.25 3.7 0.94
349.29 3.28 3.7 0.92
73.56 2.44 3.71 -0.18
89.1 -14.17 3.71 0.34
118.05 -40.58 3.71 1.01
237.7 4.48 3.71 0.15
271.84 9.56 3.71 0.16
298.83 6.41 3.71 0.85
53.23 -9.46 3.72 0.88
56.22 24.11 3.72 -0.1
89.88 54.28 3.72 1.01
316.23 43.93 3.72 1.61
51.79 9.73 3.73 -0.08
221.56 1.89 3.73 -0.01
268.38 56.87 3.73 1.18
325.37 -77.39 3.73 1.01
343.15 -7.58 3.73 1.63
27.87 -10.34 3.74 1.14
245.48 19.15 3.74 0.3
318.7 38.05 3.74 0.39
136.04 -47.1 3.75 1.17
266.97 2.71 3.75 0.04
83.41 -62.49 3.76 0.64
87.83 -20.88 3.76 0.98
97.2 -7.03 3.76 -0.11
286.17 -21.74 3.76 1.01
292.43 51.73 3.76 0.15
337.82 50.28 3.76 0.03
42.67 55.9 3.77 1.69
56.3 42.58 3.77 0.42
65.73 17.54 3.77 0.98
84.69 -2.6 3.77 -0.19
126.43 -66.14 3.77 1.13
130.16 -46.65 3.77 0.67
252.45 -59.04 3.77 1.56
309.91 15.91 3.77 -0.06
321.67 -22.41 3.77 1
331.75 25.35 3.77 0.43
107.19 -70.5 3.78 1.01
111.43 27.8 3.78 1.02
147.75 59.04 3.78 0.29
163.37 -58.85 3.78 0.94
220.29 13.73 3.78 0.04
311.92 -9.5 3.78 0
47.37 44.86 3.79 0.98
163.33 34.21 3.79 1.04
169.55 31.53 3.79 0.61
48.02 -28.99 3.8 0.54
114.71 -26.8 3.8 -0.16
233.7 10.54 3.8 0.27
289.28 53.37 3.8 0.95
303.41 46.74 3.8 1.27
68.89 -30.56 3.81 0.96
156.97 -58.74 3.81 0.32
235.69 26.3 3.81 0.02
354.39 46.46 3.81 0.98
30.51 2.76 3.82 0.02
139.71 36.8 3.82 0.07
172.85 69.33 3.82 1.61
247.73 1.98 3.82 0.02
264.87 46.01 3.82 -0.18
156.52 -16.84 3.83 1.46
209.57 -42.1 3.83 -0.22
221.97 -79.04 3.83 1.43
56.05 -64.81 3.84 1.13
56.08 32.29 3.84 0.02
67.14 15.96 3.84 0.95
133.76 -60.64 3.84 -0.1
158.2 9.31 3.84 -0.15
159.33 -48.23 3.84 0.3
188.12 -72.13 3.84 -0.16
271.89 28.76 3.84 -0.02
273.44 -21.06 3.84 0.2
297.04 70.27 3.84 0.89
63.5 -42.29 3.85 1.08
86.82 -51.07 3.85 0.17
95.53 -33.44 3.85 0.86
153.68 -42.12 3.85 0.05
188.37 69.79 3.85 -0.12
189.43 -48.54 3.85 0.05
239.11 15.66 3.85 0.48
275.92 21.77 3.85 1.17
278.8 -8.24 3.85 1.32
14.19 38.5 3.86 0.13
69.55 -14.3 3.86 1.08
82.8 -35.47 3.86 1.13
243.86 -63.69 3.86 1.1
248.36 -78.9 3.86 0.92
269.06 37.25 3.86 1.35
335.41 -1.39 3.86 -0.06
56.46 24.37 3.87 -0.06
131.51 -46.04 3.87 0.01
209.67 -44.8 3.87 -0.21
220.77 -5.66 3.87 0.39
239.22 -29.21 3.87 -0.2
298.12 1.01 3.87 0.63
2.35 -45.75 3.88 1.01
28.38 19.29 3.88 -0.05
148.19 26.01 3.88 1.22
227.98 -48.74 3.88 -0.03
347.59 -45.25 3.88 1
44.11 -8.9 3.89 1.09
103.53 -24.18 3.89 1.74
138.59 2.31 3.89 -0.06
184.98 -0.67 3.89 0.03
299.08 35.08 3.89 1.02
144.96 -1.14 3.9 1.31
170.25 -54.49 3.9 -0.16
202.76 -39.41 3.9 1.19
60.79 5.99 3.91 0.03
126.42 -3.91 3.91 -0.01
187.01 -50.23 3.91 -0.19
226.28 -47.05 3.91 -0.14
233.88 -14.79 3.91 1.01
244.94 46.31 3.91 -0.15
255.07 30.93 3.92 -0.02
290.42 -17.85 3.92 0.23
318.96 5.25 3.92 0.55
6.55 -43.68 3.93 0.17
22.81 -49.07 3.93 0.97
43.56 52.76 3.93 0.76
69.08 -3.35 3.93 -0.21
115.46 -72.61 3.93 1.03
167.15 -58.98 3.93 1.23
241.7 -20.67 3.93 -0.05
270.16 2.93 3.93 0.03
17.1 -55.25 3.94 -0.12
115.31 -9.55 3.94 1.02
115.95 -28.95 3.94 0.16
131.17 18.15 3.94 1.08
314.29 41.17 3.94 0.03
30.86 72.42 3.95 0
99.17 -19.26 3.95 1.04
62.17 47.71 3.96 -0.03
89.79 -42.82 3.96 1.15
135.16 41.78 3.96 0.46
137.82 -62.32 3.96 -0.18
290.66 -44.46 3.96 -0.09
290.97 -40.62 3.96 -0.1
303.87 47.71 3.96 1.45
350.74 -20.1 3.96 1.08
66.01 -34.02 3.97 1.47
87.87 39.15 3.97 1.13
109.21 -67.96 3.97 0.76
130.03 -35.31 3.97 0.94
182.91 -52.37 3.97 -0.16
237.74 -33.63 3.97 -0.04
300.15 -72.91 3.97 -0.03
337.32 -43.5 3.97 1.02
341.63 23.57 3.97 1.07
59.74 35.79 3.98 0.02
323.5 45.59 3.98 0.89
30 -21.08 3.99 1.55
93.71 -6.27 3.99 1.32
156.1 -74.03 3.99 0.37
201.31 54.99 3.99 0.17
349.36 -58.24 3.99 0.41
135.61 -66.4 4 0.14
170.98 10.53 4 0.42
243 -19.46 4 0.08
25.92 50.69 4.01 -0.1
71.38 -3.25 4.01 -0.15
106.03 20.57 4.01 0.9
108.7 -26.77 4.01 -0.15
220.49 -37.79 4.01 -0.16
240.47 58.57 4.01 0.53
244.96 -50.16 4.01 1.08
280.76 -71.43 4.01 1.13
307.35 30.37 4.01 0.4
132.63 -27.71 4.02 1.27
182.1 -24.73 4.02 0.33
284.91 15.07 4.02 1.08
285.42 -5.74 4.02 1.08
34.33 33.85 4.03 0.02
75.85 60.44 4.03 0.92
131.67 28.76 4.03 1.01
193.65 -57.18 4.03 -0.18
271.36 2.5 4.03 0.86
308.3 11.3 4.03 -0.12
359.83 6.86 4.03 0.42
62.97 -6.84 4.04 0.33
176.46 6.53 4.04 1.5
216.3 51.85 4.04 0.5
338.84 -0.12 4.04 -0.08
47.27 49.61 4.05 0.59
124.63 -76.92 4.05 0.41
131.1 -42.65 4.05 0.87
170.28 6.03 4.05 -0.06
207.37 15.8 4.05 1.52
215.14 -37.89 4.05 -0.03
219.47 -49.43 4.05 -0.15
342.4 -13.59 4.05 1.57
74.09 13.51 4.06 1.16
113.98 26.9 4.06 1.54
171.22 -17.68 4.06 0.22
184.39 -67.96 4.06 1.6
184.61 -64 4.06 -0.17
220.91 -35.17 4.06 1.36
254.9 -53.16 4.06 1.45
214 -6 4.07 0.51
227.21 -45.28 4.07 -0.16
229.38 -58.8 4.07 0.09
337.29 58.42 4.07 0.78
11.83 24.27 4.08 1.1
35.44 -68.66 4.08 0.03
39.87 0.33 4.08 -0.21
45.6 -23.62 4.08 0.16
103.55 -12.04 4.08 1.42
143.61 -59.23 4.08 -0.01
164.94 -18.3 4.08 1.08
283.83 43.95 4.08 1.4
316.49 -17.23 4.08 -0.01
320.52 19.8 4.08 1.11
84.23 9.29 4.09 0.95
237.18 18.14 4.09 1.62
24.2 41.41 4.1 0.54
41.05 49.23 4.1 0.51
117.31 -46.37 4.1 -0.16
277.21 -49.07 4.1 0.99
287.51 -39.34 4.1 1.16
40.17 -39.86 4.11 1.01
105.94 -15.63 4.11 -0.11
129.41 -42.99 4.11 0.11
147.87 -14.85 4.11 0.92
158.87 -78.61 4.11 1.58
176.63 -61.18 4.11 0.9
234.18 -66.32 4.11 1.16
287.37 -37.9 4.11 0.04
345.22 -52.75 4.11 0.96
39.9 -68.27 4.12 -0.06
63.72 48.41 4.12 0.94
90.6 9.65 4.12 0.17
181.3 8.73 4.12 0.97
298.82 -41.87 4.12 1.06
312.96 -26.92 4.12 1.63
337.44 -43.75 4.12 1.57
80.99 -7.81 4.13 0.94
97.24 20.21 4.13 -0.12
238.46 -16.73 4.13 1
311.52 -25.27 4.13 0.43
341.51 -81.38 4.13 0.21
354.99 5.63 4.13 0.51
52.72 12.94 4.14 1.11
56.58 23.95 4.14 -0.05
129.41 5.7 4.14 0
181.72 -64.61 4.14 0.35
233.23 31.36 4.14 -0.13
239.4 26.88 4.14 1.23
326.16 25.64 4.14 0.42
333.99 37.75 4.14 1.45
107.97 -0.49 4.15 -0.01
260.92 37.15 4.15 -0.01
355.1 44.33 4.15 -0.07
91.03 23.26 4.16 0.83
112.28 31.78 4.16 0.32
241.09 -11.37 4.16 0.46
261.59 -24.18 4.16 0.28
8.25 62.93 4.17 0.13
57.36 -36.2 4.17 0.93
334.21 -7.78 4.17 0.98
213.22 -10.27 4.18 1.32
214.1 46.09 4.18 0.09
249.09 -35.26 4.18 1.53
333.76 57.04 4.18 0.28
340.16 -27.04 4.18 -0.1
207.36 -34.45 4.19 1.52
281.42 20.55 4.19 0.48
82.7 5.95 4.2 -0.14
119.21 -22.88 4.2 0.72
156.97 36.71 4.2 0.91
248.53 42.44 4.2 -0.01
341.67 12.17 4.2 0.5
343.99 -32.54 4.2 0.95
52.27 59.94 4.21 0.42
66.34 22.29 4.21 0.14
251.49 82.04 4.21 0.9
307.4 62.99 4.21 0.2
321.61 -65.37 4.21 0.49
42.65 38.32 4.22 0.34
56.71 -23.25 4.22 0.43
118.33 -48.1 4.22 -0.13
241.65 -36.8 4.22 -0.18
246.76 -18.46 4.22 0.22
275.19 71.34 4.22 -0.09
281.79 -4.75 4.22 1.09
283.05 -62.19 4.22 -0.15
283.63 36.9 4.22 1.57
311.42 30.72 4.22 1.05
319.35 39.39 4.22 0.1
348.58 -6.05 4.22 1.54
5.02 -64.87 4.23 0.58
115.83 28.88 4.23 1.12
197.97 27.88 4.23 0.57
206.42 -33.04 4.23 0.39
210.41 1.54 4.23 0.12
242.19 44.93 4.23 -0.04
250.77 -77.52 4.23 1.06
286.6 -37.06 4.23 0.52
325.88 58.78 4.23 2.24
326.7 49.31 4.23 -0.12
17.19 86.26 4.24 1.21
36.75 -47.7 4.24 -0.14
41.03 -13.86 4.24 -0.12
184.59 -79.31 4.24 -0.12
188.44 41.36 4.24 0.59
247.85 -34.7 4.24 -0.17
265.35 -12.88 4.24 0.09
348.97 -9.09 4.24 1.11
18.94 -68.88 4.25 0.48
61.65 50.35 4.25 -0.01
68.91 10.16 4.25 0.18
69.17 41.26 4.25 1.17
77.29 -8.75 4.25 -0.19
125.71 43.19 4.25 1.55
193.36 -40.18 4.25 0.22
216.88 75.7 4.25 1.43
326.36 61.12 4.25 0.47
17.38 47.24 4.26 0.01
26.35 9.16 4.26 0.94
49.98 -43.07 4.26 0.71
53.45 -21.63 4.26 -0.11
64.01 -51.49 4.26 0.31
73.51 66.34 4.26 -0.01
134.62 11.86 4.26 0.14
264.14 -38.64 4.26 1.07
270.38 21.6 4.26 0.41
330.95 64.63 4.26 0.38
15.74 7.89 4.27 0.95
41.24 10.11 4.27 0.31
63.88 8.89 4.27 -0.05
69.54 12.51 4.27 0.12
70.56 22.96 4.27 -0.11
196.73 -49.91 4.27 -0.18
229.63 -47.88 4.27 -0.09
290.8 -44.8 4.27 0.35
311.66 16.12 4.27 1.04
351.99 6.38 4.27 1.06
66.58 22.81 4.28 0.26
144.27 81.33 4.28 1.49
156.79 -31.07 4.28 1.43
261.84 -29.87 4.28 0.4
303.35 56.57 4.28 0.11
320.56 -16.83 4.28 0.89
332.5 33.18 4.28 0.47
346.72 -43.52 4.28 0.42
54.22 0.4 4.29 0.57
79.89 -13.18 4.29 -0.23
159.83 -55.6 4.29 1.02
178.23 -33.91 4.29 -0.1
236.01 77.79 4.29 0.04
247.78 -16.61 4.29 0.92
331.61 -13.87 4.29 -0.07
337.88 -32.35 4.29 0.01
354.53 43.27 4.29 -0.08
14.65 -29.36 4.3 -0.15
37.04 8.46 4.3 -0.05
56.3 24.47 4.3 -0.11
57.15 -37.62 4.3 -0.04
66.37 17.93 4.3 0.05
89.98 45.94 4.3 1.7
130.81 3.4 4.3 -0.19
163.9 24.75 4.3 0.02
174.24 -0.82 4.3 0.98
177.42 -63.79 4.3 -0.15
188.02 -16.2 4.3 0.39
215.08 -56.39 4.3 0.08
304.41 -12.51 4.3 0.93
130.15 -59.76 4.31 -0.12
216.73 -83.67 4.31 1.3
231.12 37.38 4.31 0.31
241.85 -20.87 4.31 0.83
309.58 -1.11 4.31 0.95
54.12 48.19 4.32 -0.06
70.11 -19.67 4.32 1.6
83.05 18.59 4.32 2.06
93.84 29.5 4.32 1.02
131.59 -13.55 4.32 0.9
142.93 22.97 4.32 1.54
180.76 -63.31 4.32 0.28
197.5 17.53 4.32 0.46
207.96 -32.99 4.32 -0.15
222.91 -43.58 4.32 -0.15
260.21 -12.85 4.32 0.04
112.04 8.93 4.33 1.43
193.28 -48.94 4.33 1.34
216.55 -45.38 4.33 0.43
258.84 -26.6 4.33 0.85
272.15 -63.67 4.33 0.23
274.97 36.06 4.33 1.16
9.22 33.72 4.34 -0.12
9.64 29.31 4.34 0.87
17.78 55.15 4.34 0.17
86.19 -65.74 4.34 0.22
97.96 -23.42 4.34 -0.24
125.16 -77.48 4.34 1.16
139.05 -57.54 4.34 1.6
144.21 -49.35 4.34 0.17
210.43 -45.6 4.34 0.6
234.51 -42.57 4.34 1.41
261.63 4.14 4.34 1.48
281.19 37.61 4.34 0.19
281.76 18.18 4.34 0.15
326.13 17.35 4.34 1.16
337.38 47.71 4.34 1.68
47.91 19.73 4.35 1.03
72.65 8.9 4.35 0.01
98.74 -52.98 4.35 -0.02
104.32 58.42 4.35 0.85
121.98 -68.62 4.35 -0.11
132.11 5.84 4.35 -0.04
186.73 28.27 4.35 1.13
229.46 -30.15 4.35 1.1
263.05 86.59 4.35 0.02
275.81 -61.49 4.35 1.46
289.09 38.13 4.35 1.26
326.24 -33.03 4.35 -0.05
7.89 -62.96 4.36 -0.06
10.84 -57.46 4.36 0.02
33.25 8.85 4.36 0.88
52.64 48 4.36 1.37
61.17 22.08 4.36 1.06
73.22 -5.45 4.36 0.26
78.31 -12.94 4.36 -0.09
89.38 -35.28 4.36 -0.17
104.03 -17.05 4.36 -0.06
122.15 -2.98 4.36 0.97
211.51 -41.18 4.36 -0.2
294.18 -1.29 4.36 -0.08
0.49 -6.01 4.37 1.63
94.14 -35.14 4.37 0.98
109.68 -24.95 4.37 -0.13
165.04 -42.23 4.37 0.12
272.19 20.81 4.37 -0.16
299.93 -35.28 4.37 -0.15
197.49 -5.54 4.38 -0.01
302.22 77.71 4.38 -0.05
351.51 -20.64 4.38 1.46
353.24 -37.82 4.38 -0.1
28.41 -46.3 4.39 1.6
57.38 65.53 4.39 1.87
83.71 9.49 4.39 -0.16
88.6 20.28 4.39 0.59
95.94 4.59 4.39 0.21
120.57 2.33 4.39 1.25
151.98 10 4.39 1.45
225.73 2.09 4.39 1.03
253.5 10.17 4.39 -0.09
260.25 -21.11 4.39 0.39
295.02 18.01 4.39 0.78
295.26 17.48 4.39 1.04
319.97 -53.45 4.39 0.19
14.3 23.42 4.4 0.94
117.02 -25.94 4.4 -0.07
122.26 -19.25 4.4 -0.16
284.24 -67.23 4.4 0.53
329.48 -54.99 4.4 0.3
102.46 -53.62 4.41 0.9
107.78 30.25 4.41 1.26
215.76 -39.51 4.41 -0.18
262.68 26.11 4.41 1.43
269.63 30.19 4.41 0.38
319.48 34.9 4.41 -0.1
346.97 75.39 4.41 0.8
349.48 -9.18 4.41 -0.14
349.71 -32.53 4.41 1.11
91.89 14.77 4.42 -0.16
99.47 -18.24 4.42 1.14
108.38 -44.64 4.42 1.33
108.56 -26.35 4.42 -0.17
123.51 -40.35 4.42 1.17
165.58 20.18 4.42 0.05
222.57 -27.96 4.42 1.37
236.61 7.35 4.42 0.6
270.44 1.31 4.42 0.05
335.89 52.23 4.42 1.01
351.34 23.4 4.42 0.62
56.54 -12.1 4.43 1.6
63.82 -7.65 4.43 0.82
74.32 53.75 4.43 -0.02
288.44 39.15 4.43 -0.15
300.66 -27.71 4.43 1.64
305.97 32.19 4.43 1.33
310.86 15.07 4.43 0.3
311.93 -5.03 4.43 1.64
3.66 -18.93 4.44 1.64
12.17 7.59 4.44 1.5
64.12 -59.3 4.44 1.08
70.14 -41.86 4.44 0.34
94.91 59.01 4.44 0.03
113.51 -22.3 4.44 0.52
122.84 -39.62 4.44 1.59
124.64 -36.66 4.44 0.22
218.15 -50.46 4.44 -0.18
292.18 24.66 4.44 1.5
25.36 5.49 4.45 1.35
42.27 -32.41 4.45 0.98
78.07 -11.87 4.45 -0.1
92.98 14.21 4.45 -0.18
129.69 3.34 4.45 1.22
135.02 -41.25 4.45 0.65
158.9 -57.56 4.45 1.6
161.45 -80.54 4.45 -0.19
169.17 -3.65 4.45 0.21
248.03 -21.47 4.45 0.13
288.89 73.36 4.45 1.26
293.52 7.38 4.45 1.18
37.27 67.4 4.46 0.15
58.57 -2.95 4.46 0.67
78.32 2.86 4.46 1.17
137.22 51.6 4.46 0.29
167.91 -22.83 4.46 0.03
182.02 -50.66 4.46 -0.16
246.8 -47.55 4.46 -0.07
343.13 -32.88 4.46 -0.04
41.28 -18.57 4.47 0.48
50.08 29.05 4.47 1.55
74.64 1.71 4.47 1.37
97.04 -32.58 4.47 -0.17
98.23 7.33 4.47 0.02
119.56 -49.24 4.47 -0.18
136.29 -72.6 4.47 0.61
141.16 26.18 4.47 1.22
143.71 52.05 4.47 0.03
177.79 -45.17 4.47 1.28
218.67 29.75 4.47 0.36
224.3 -4.35 4.47 0.32
318.62 10.01 4.47 0.53
331.53 -39.54 4.47 1.35
11.18 48.28 4.48 -0.07
60.22 -62.16 4.48 1.5
66.59 15.62 4.48 0.26
101.97 2.41 4.48 1.1
151.98 -0.37 4.48 -0.03
230.84 -59.32 4.48 0.17
246.03 -20.04 4.48 1
345.97 3.82 4.48 -0.12
346.67 -23.74 4.48 0.89
30.49 70.91 4.49 0.16
68.38 -29.77 4.49 0.97
101 13.23 4.49 1.17
108.14 -46.76 4.49 0.32
118.16 -38.86 4.49 -0.19
151.86 35.24 4.49 0.19
220.18 16.42 4.49 0
294.11 50.22 4.49 0.4
316.78 -25.01 4.49 1.6
326.04 28.74 4.49 0.51
355.51 1.78 4.49 0.2
355.68 -14.54 4.49 -0.03
359.98 -65.58 4.49 -0.07
84.8 4.12 4.5 -0.1
87.46 -56.17 4.5 1.07
131.68 -56.77 4.5 -0.17
155.23 -56.04 4.5 -0.1
177 20.22 4.5 0.55
206.82 17.46 4.5 0.51
303.94 27.81 4.5 1.26
317.4 -11.37 4.5 0.93
322.18 -21.81 4.5 0.89
332.1 -32.99 4.5 0.05
333.47 39.71 4.5 1.39
340.13 44.28 4.5 1.32
4.58 36.79 4.51 0.05
17.92 30.09 4.51 1.09
87.29 39.18 4.51 0.95
142.31 -35.95 4.51 1.41
144.84 -61.33 4.51 -0.07
235.39 19.67 4.51 0.06
300.7 67.87 4.51 1.31
311.01 -51.92 4.51 0.28
324.27 -19.47 4.51 -0.18
336.83 -64.97 4.51 -0.03
358.6 57.5 4.51 1.19
41.98 29.25 4.52 1.11
200.66 -60.99 4.52 -0.14
201 -64.54 4.52 0.82
214.78 -13.37 4.52 0.13
226.11 26.95 4.52 1.24
272.81 -45.95 4.52 1.01
290.43 -15.96 4.52 0.08
311.34 57.58 4.52 0.54
322.49 23.64 4.52 1.62
337.62 43.12 4.52 -0.09
7.89 -62.97 4.53 0.15
12.45 41.08 4.53 -0.14
90.01 -3.07 4.53 1.2
114.34 -34.97 4.53 -0.08
213.37 51.79 4.53 0.23
261.66 -5.09 4.53 0.39
266.89 -27.83 4.53 0.6
311.85 36.49 4.53 -0.08
348.14 49.41 4.53 0.3
79.54 33.37 4.54 1.25
98.76 -22.96 4.54 -0.04
143 -1.18 4.54 0.11
143.56 36.4 4.54 0.91
143.62 69.83 4.54 0.78
222.85 19.1 4.54 0.72
228.06 -19.79 4.54 -0.07
230.79 -36.86 4.54 -0.15
299.24 -27.17 4.54 1.46
346.75 9.41 4.54 1.56
352.29 12.76 4.54 0.94
0.94 -17.34 4.55 -0.05
52.48 58.88 4.55 0.49
76.1 -35.48 4.55 1.18
105.02 76.98 4.55 1.36
112.45 12.01 4.55 1.28
148.03 54.06 4.55 0.04
233.97 -44.96 4.55 -0.17
245.16 -24.17 4.55 0.76
272.02 -28.46 4.55 0.94
325.48 71.31 4.55 1.11
335.26 46.54 4.55 -0.1
336.13 49.48 4.55 0.09
42.88 35.06 4.56 1.55
59.69 -61.4 4.56 1.59
88.33 27.61 4.56 -0.01
136.63 38.45 4.56 1.04
168.8 23.1 4.56 1.66
216.53 -45.22 4.56 -0.15
263.92 -46.51 4.56 -0.02
313.03 27.1 4.56 0.83
316.65 47.65 4.56 1.57
54.27 -40.27 4.57 1.02
246.35 14.03 4.57 0
246.4 -23.45 4.57 0.23
265.48 72.15 4.57 0.43
283.69 22.65 4.57 0.78
287.09 -40.5 4.57 1.07
298.37 24.08 4.57 -0.05
83.85 -4.84 4.58 -0.18
147.92 -46.55 4.58 1.17
160.88 -60.57 4.58 1.7
198.07 -59.92 4.58 -0.07
207.86 64.72 4.58 1.57
243.08 -27.93 4.58 -0.17
264.46 -8.12 4.58 0.13
350.16 23.74 4.58 0.18
10.33 -46.09 4.59 0.95
55.71 -37.31 4.59 1.19
57.59 71.33 4.59 0.06
81.71 3.1 4.59 -0.2
130.05 64.33 4.59 1.18
142.29 -2.77 4.59 0.41
154.9 -55.03 4.59 1.6
168.15 -60.32 4.59 0.54
237.4 26.07 4.59 0.79
238.4 -25.33 4.59 -0.07
281.09 39.61 4.59 0.18
294.18 -24.88 4.59 -0.07
357.23 -28.13 4.59 0
64.56 50.3 4.6 0.04
151.28 -13.06 4.6 -0.09
164.18 -37.14 4.6 1.01
221.31 16.96 4.6 0.97
231.33 -38.73 4.6 0
238.17 42.45 4.6 0.56
290.17 65.71 4.6 0.03
1.33 -5.71 4.61 1.03
4.27 38.68 4.61 0.06
28.39 3.19 4.61 0.93
47.82 39.61 4.61 1.11
111.68 49.21 4.61 0
119.97 -18.4 4.61 0.09
233.54 -10.06 4.61 1
308.48 35.25 4.61 1.59
14.17 59.18 4.62 0.96
59.98 -24.02 4.62 -0.12
75.77 21.59 4.62 0.15
82.98 -7.3 4.62 -0.26
137.01 -25.86 4.62 1.59
166.25 7.34 4.62 0.33
166.64 -62.42 4.62 0.99
173.69 -54.26 4.62 -0.08
191.59 -56.49 4.62 -0.15
193.66 -59.15 4.62 -0.15
246.95 -8.37 4.62 0.18
270.12 -3.69 4.62 0.39
278.38 -42.31 4.62 0.99
284.05 4.2 4.62 0.16
44.8 21.34 4.63 0.05
115.88 -28.41 4.63 1.63
118.27 -49.61 4.63 -0.23
130.92 -7.23 4.63 0.84
138.94 -37.41 4.63 0.47
189.97 -39.99 4.63 -0.08
205.18 54.68 4.63 1.63
224.4 65.93 4.63 1.59
237.74 -25.75 4.63 -0.07
240.88 -57.78 4.63 0.25
277.84 -62.28 4.63 -0.12
282.8 59.39 4.63 1.19
359.44 25.14 4.63 1.58
58.43 -24.61 4.64 -0.14
73.72 10.15 4.64 0.09
90.98 20.14 4.64 0.24
206.66 -51.43 4.64 0.95
234.84 36.64 4.64 -0.1
235.3 -44.66 4.64 0.41
252.46 -10.78 4.64 0.48
259.42 37.29 4.64 0.04
271.83 8.73 4.64 0.95
291.63 0.34 4.64 0.58
308.83 14.67 4.64 0.12
339.34 51.55 4.64 0.25
346.05 50.05 4.64 1.06
40.86 27.71 4.65 -0.12
68.46 14.84 4.65 0.26
76.14 15.4 4.65 -0.06
88.53 -63.09 4.65 1.02
109.58 -36.73 4.65 -0.1
112.68 -30.96 4.65 0.9
113.85 -28.37 4.65 -0.11
156.85 -57.64 4.65 0.47
180.22 6.61 4.65 0.12
240.8 -49.23 4.65 0.9
17.86 21.03 4.66 1.02
27.4 -10.69 4.66 0.33
100.24 9.9 4.66 -0.23
103.91 -20.14 4.66 0.37
109.15 -27.88 4.66 1.59
130.82 21.47 4.66 0.01
136.41 -70.54 4.66 -0.15
163.49 43.19 4.66 -0.04
189.81 -8 4.66 1.24
190.65 -48.81 4.66 1.07
234.94 -34.41 4.66 0.96
271.26 -29.58 4.66 0.77
274.51 -27.04 4.66 1.63
275.91 -8.93 4.66 0.93
300.28 27.75 4.66 0.18
18.44 24.58 4.67 1.05
52.34 49.51 4.67 -0.1
63.72 40.48 4.67 1.01
69.82 15.92 4.67 0.15
91.54 -14.94 4.67 0.05
123.05 17.65 4.67 0.53
137.73 63.51 4.67 0.38
270.01 16.75 4.67 1.25
277.3 -14.57 4.67 0.08
281.08 39.67 4.67 0.17
293.09 69.66 4.67 0.79
315.32 -32.26 4.67 0.89
23.48 59.23 4.68 0.99
28.73 -67.65 4.68 0.93
31.12 -29.3 4.68 -0.16
44.69 39.66 4.68 0.07
134.08 -52.72 4.68 -0.12
144.61 4.65 4.68 1.31
150.05 8.04 4.68 1.59
159.68 31.98 4.68 0.82
202.99 -6.26 4.68 1.61
203.61 49.02 4.68 0.13
245.09 -78.7 4.68 1.68
294.84 30.15 4.68 0.97
324.44 -7.85 4.68 0.17
340.9 -18.83 4.68 1.36
66.65 14.71 4.69 0.98
79.79 40.1 4.69 0.63
114.58 -25.36 4.69 -0.1
117.08 -47.08 4.69 1.04
120.31 -1.39 4.69 1.48
159.69 -59.18 4.69 1.56
191.41 -60.98 4.69 1.05
325.52 51.19 4.69 -0.12
330.84 -56.79 4.69 1.06
353.77 -42.62 4.69 0.08
80.11 -21.24 4.7 -0.05
174.17 -9.8 4.7 -0.07
175.05 -34.74 4.7 -0.07
253.5 -42.36 4.7 0.44
280.57 -9.05 4.7 0.36
298.96 -26.3 4.7 0.75
317.59 10.13 4.7 0.26
343.6 84.35 4.7 1.42
353.32 -20.91 4.7 0.02
44.93 8.91 4.71 -0.11
52.34 -62.94 4.71 0.41
73.13 14.25 4.71 1.77
76.38 -57.47 4.71 0.53
82.43 -1.09 4.71 1.59
83.18 32.19 4.71 0.28
140.37 -25.97 4.71 1.63
140.8 -28.83 4.71 0.89
176.19 -18.35 4.71 0.96
196.57 -48.46 4.71 -0.15
209.41 -63.69 4.71 1.07
298.56 8.46 4.71 1.02
319.48 -32.17 4.71 0.07
347.48 -22.46 4.71 0.67
21.48 68.13 4.72 1.05
80.44 -0.38 4.72 -0.17
87.76 37.31 4.72 1.62
92.57 -54.97 4.72 -0.23
122.82 -12.93 4.72 0.94
141.83 -22.34 4.72 1.15
156.48 33.8 4.72 0.26
157.58 -71.99 4.72 0.04
158.31 40.43 4.72 0.22
181.08 -63.17 4.72 -0.08
185.18 17.79 4.72 1.01
199.39 40.57 4.72 0.31
240.7 46.04 4.72 -0.09
259.15 -0.45 4.72 1.12
325.66 -18.87 4.72 0.87
36.41 50.28 4.73 1.53
103.66 13.18 4.73 0.32
122.86 -42.99 4.73 0.16
165.46 -2.48 4.73 1.59
241.62 -45.17 4.73 0.23
242.24 36.49 4.73 1.01
313.16 -8.98 4.73 0.33
7.94 54.52 4.74 -0.1
19.87 27.26 4.74 0.03
38.02 -15.24 4.74 0.45
39.95 -42.89 4.74 0.06
50 65.65 4.74 -0.11
52.65 -5.08 4.74 -0.09
122.25 -61.3 4.74 0.44
130.3 -47.32 4.74 0.14
135.64 67.63 4.74 1.54
199.6 -18.31 4.74 0.71
212.48 -53.44 4.74 0.94
237.82 20.98 4.74 1.53
269.95 -23.82 4.74 -0.03
285.78 -42.1 4.74 -0.03
292.94 34.45 4.74 -0.15
314.96 47.52 4.74 -0.08
330.83 -2.16 4.74 -0.1
354.46 -45.49 4.74 0.08
108.66 -48.27 4.75 -0.09
177.06 -66.81 4.75 1.52
208.3 -31.93 4.75 -0.11
214.04 51.37 4.75 0.24
235.49 -19.68 4.75 1.57
235.67 -34.71 4.75 -0.15
308.9 -60.58 4.75 0.29
349.66 68.11 4.75 0.84
7.85 -48.8 4.76 0.02
42.62 -75.07 4.76 1.34
42.76 -21 4.76 0.91
88.11 1.86 4.76 1.38
94.71 69.32 4.76 0.03
119.42 -30.33 4.76 0.15
145.32 -23.59 4.76 -0.12
160.56 -64.47 4.76 -0.14
169.78 38.19 4.76 0.11
186.01 51.56 4.76 0.88
194.73 17.41 4.76 1.57
201.86 -15.97 4.76 1.1
207.95 34.44 4.76 1.61
215.65 -58.46 4.76 0.8
260.5 -67.77 4.76 1.19
265.1 -49.42 4.76 0.41
289.05 21.39 4.76 -0.06
324.48 62.08 4.76 0.25
346.78 25.47 4.76 1.28
11.05 -10.61 4.77 1
46.38 56.71 4.77 1.02
84.72 -7.21 4.77 0.14
101.83 8.04 4.77 1.4
139.94 -11.97 4.77 0.93
172.58 -3 4.77 1.53
193.59 -9.54 4.77 1.59
264.24 68.76 4.77 0.43
270.77 -8.18 4.77 0.41
278.14 57.05 4.77 0.61
300.89 -37.94 4.77 1.42
304.45 38.03 4.77 0.38
305.17 -12.76 4.77 -0.05
307.22 -17.81 4.77 0.39
341.87 83.15 4.77 1.26
0.4 -77.07 4.78 1.25
13.25 -1.14 4.78 1.55
32.12 37.86 4.78 0.12
56.51 63.34 4.78 0.75
67.64 16.19 4.78 0.17
74.98 -12.54 4.78 0.27
83.76 -6 4.78 -0.25
122.11 51.51 4.78 0.05
123.37 -35.9 4.78 -0.11
146.05 -27.77 4.78 0.52
154.93 19.47 4.78 0.45
185.63 25.85 4.78 0.52
199.4 5.47 4.78 1.64
215.18 -45.19 4.78 0.31
215.77 -27.75 4.78 1.3
262.85 -23.96 4.78 0.02
267.55 -40.09 4.78 0.26
281.36 -64.87 4.78 0.2
335.33 28.33 4.78 -0.01
336.96 4.7 4.78 1.04
3.65 20.21 4.79 1.57
29.48 23.6 4.79 0.29
73.16 36.7 4.79 1.41
125.63 -48.49 4.79 -0.15
140.24 -62.4 4.79 0.93
198.81 -67.89 4.79 -0.08
237.81 35.66 4.79 1
247.55 -25.12 4.79 -0.12
267.29 -31.7 4.79 -0.03
270.07 4.37 4.79 -0.1
303.82 25.59 4.79 -0.18
332.45 72.34 4.79 0.92
333.9 -41.35 4.79 0.79
10.52 50.51 4.8 -0.1
13.27 61.12 4.8 0.54
48.96 -8.82 4.8 0.23
65.39 46.5 4.8 -0.02
66.02 17.44 4.8 0.15
75.36 -7.17 4.8 -0.16
99.83 42.49 4.8 1.24
137.6 67.13 4.8 0.49
139.05 54.02 4.8 0.2
140.12 -9.56 4.8 0.91
161.03 -63.96 4.8 -0.13
188.71 22.63 4.8 0.01
196.79 27.62 4.8 1.48
212.21 77.55 4.8 1.37
214.5 35.51 4.8 1.06
220.86 26.53 4.8 1.67
225.53 25.01 4.8 1.51
244.57 -28.61 4.8 0.01
259.33 33.1 4.8 -0.17
303.33 46.82 4.8 0.1
313.31 44.39 4.8 -0.13
320.19 -40.81 4.8 0.03
336.32 1.38 4.8 -0.17
340.44 29.31 4.8 -0.01
77.42 15.6 4.81 0.31
78.44 -67.19 4.81 1.27
79.37 -34.9 4.81 0.99
89.5 25.95 4.81 -0.09
120.08 -63.57 4.81 -0.17
143.77 39.62 4.81 0.99
171.15 -10.86 4.81 1.56
217.05 -2.23 4.81 0.69
276.34 -20.54 4.81 1.31
309.63 21.2 4.81 -0.03
312.23 46.11 4.81 0.57
29.29 -47.39 4.82 0.86
78.36 38.48 4.82 0.19
99.82 -14.15 4.82 1.46
103.39 -20.22 4.82 -0.21
113.45 -14.52 4.82 1.36
155.58 -41.65 4.82 1.09
157.66 55.98 4.82 0.54
186.63 -51.45 4.82 -0.14
204.37 36.29 4.82 0.24
212.6 25.09 4.82 0.54
240.57 22.8 4.82 0.07
245.52 1.03 4.82 0.34
252.31 45.98 4.82 0.09
255.26 -4.22 4.82 1.48
276.5 65.56 4.82 1.18
283.6 71.3 4.82 1.15
316.1 -19.86 4.82 0.17
335.38 12.21 4.82 -0.13
337.66 -10.68 4.82 -0.05
349.44 49.02 4.82 1.67
355.44 -17.82 4.82 0.82
13.75 58.97 4.83 1.22
21.91 45.41 4.83 0.42
39.89 -11.87 4.83 0.45
41.39 -67.62 4.83 0.06
107.21 -39.66 4.83 -0.18
109.15 -23.32 4.83 1.6
125.35 -33.05 4.83 1.42
130.61 -53.11 4.83 -0.17
195.89 -49.53 4.83 0.03
225.95 47.65 4.83 0.65
228.21 -44.5 4.83 -0.18
247.16 41.88 4.83 1.29
256.21 -34.12 4.83 0.26
281.52 26.66 4.83 1.2
284.27 -5.85 4.83 1.06
284.68 -37.11 4.83 0.4
22.55 6.14 4.84 1.37
33.31 44.23 4.84 1.48
34.26 34.22 4.84 0.61
49.84 3.37 4.84 0.68
63.48 9.26 4.84 0.8
85.32 16.53 4.84 -0.13
114.86 -38.31 4.84 -0.19
128.83 -58.01 4.84 0.98
165.14 3.62 4.84 1.14
176.32 8.26 4.84 0.17
214.94 16.31 4.84 1.23
248.15 11.49 4.84 1.5
250.23 64.59 4.84 1.21
251.32 56.78 4.84 0.38
299.74 -26.2 4.84 0.88
340.87 -41.41 4.84 1.03
341.41 -53.5 4.84 1.18
346.65 59.42 4.84 -0.06
47.98 74.39 4.85 0.04
49.68 34.22 4.85 1.49
112.46 -23.02 4.85 0.24
152.23 -51.81 4.85 -0.12
198.01 -37.8 4.85 0.69
229.41 -63.61 4.85 1.26
269.2 -44.34 4.85 1.18
275.22 3.38 4.85 0.91
284.62 -52.94 4.85 -0.05
6.98 -33.01 4.86 1.63
49.59 -22.51 4.86 0.9
101.56 59.44 4.86 0.08
129.93 -29.56 4.86 0.9
158.77 75.71 4.86 0.96
199.3 -66.78 4.86 1.48
215.84 8.45 4.86 0.01
220.41 8.16 4.86 0.99
245.52 30.89 4.86 0.97
248.52 -44.05 4.86 0.04
249.69 48.93 4.86 1.56
263.07 55.17 4.86 0.28
265.86 -21.68 4.86 0.47
281.08 -35.64 4.86 -0.17
283.54 -22.74 4.86 1.41
288.89 -25.26 4.86 0.57
309.4 -61.53 4.86 0.45
331.42 5.06 4.86 1.44
20.59 45.53 4.87 1.08
38.97 5.59 4.87 0.88
48.73 21.04 4.87 -0.01
63.6 -10.26 4.87 1.16
108.31 -45.18 4.87 0
130.43 -15.94 4.87 1.06
133.88 -27.68 4.87 0.14
148.55 -25.93 4.87 1.2
159.31 -27.41 4.87 1.63
161.71 -64.38 4.87 -0.15
296.59 -19.76 4.87 1.06
323.69 38.53 4.87 1.08
36.49 -12.29 4.88 -0.03
81.91 21.94 4.88 -0.14
87.25 24.57 4.88 1.02
88.28 -33.8 4.88 -0.15
109.67 -24.56 4.88 -0.16
179.91 -78.22 4.88 -0.05
190.47 10.24 4.88 0.08
195.07 30.79 4.88 1.17
254.01 65.13 4.88 0.48
269.45 -41.72 4.88 1.62
280.88 -8.28 4.88 1.11
289.41 -18.95 4.88 1.01
293.8 -48.1 4.88 1.1
356.76 58.65 4.88 1.12
359.67 -3.56 4.88 0.93
359.75 55.75 4.88 -0.07
2.82 -15.47 4.89 0.49
72.48 37.49 4.89 1.45
81.19 1.85 4.89 -0.2
87.39 12.65 4.89 -0.07
114.79 34.58 4.89 0.41
116.53 18.51 4.89 1.43
157.84 -53.72 4.89 0.5
159.39 -13.38 4.89 2.8
176.63 -40.5 4.89 0.66
177.96 -65.21 4.89 -0.12
193.32 21.24 4.89 0.9
214.56 -81.01 4.89 0.24
256.34 12.74 4.89 0.13
263.04 55.18 4.89 0.25
296.07 37.35 4.89 0.95
312.49 -33.78 4.89 1
339.82 39.05 4.89 -0.21
352.51 58.55 4.89 -0.12
12.21 50.97 4.9 -0.09
21.41 -14.6 4.9 1.23
85.62 1.47 4.9 1.14
104.4 45.09 4.9 0.03
192.67 -34 4.9 -0.03
198.56 -59.1 4.9 0.49
240.85 -38.6 4.9 -0.15
241.36 -19.8 4.9 -0.02
247.12 -70.08 4.9 0.56
297.77 22.61 4.9 -0.15
312.37 -46.23 4.9 1.49
40.56 40.19 4.91 0.58
67.97 -0.04 4.91 1.32
75.36 -20.05 4.91 -0.05
76.86 18.65 4.91 0.66
95 -2.94 4.91 1.61
107.56 -4.24 4.91 1.02
107.91 39.32 4.91 1.45
159.65 -16.88 4.91 0.92
190.49 -59.69 4.91 -0.04
203.7 37.18 4.91 0.4
225.24 -8.52 4.91 0
228.66 -31.52 4.91 0.37
250.39 -17.74 4.91 1.09
256.33 54.47 4.91 0.47
298.91 52.44 4.91 0.12
307.41 -2.89 4.91 1.16
309.18 -2.55 4.91 1.61
338.25 -61.98 4.91 1.61
343.81 8.82 4.91 0
29.17 -22.53 4.92 1.43
90.46 -10.6 4.92 -0.13
91.25 -16.48 4.92 0.2
96.22 49.29 4.92 1.91
105.97 -49.58 4.92 0.14
112.77 82.41 4.92 1.63
138.9 -38.57 4.92 1.08
166.33 -27.29 4.92 0.37
186.6 27.27 4.92 0.28
203.53 3.66 4.92 0.03
207.43 21.26 4.92 1.43
221.25 -35.19 4.92 0.01
231.05 -10.32 4.92 0.45
271.71 -43.43 4.92 0.26
275.07 21.96 4.92 1.59
277.94 -45.91 4.92 -0.1
283.31 50.71 4.92 0.9
311.22 25.27 4.92 1.18
62.71 -41.99 4.93 0.33
64.32 20.58 4.93 0.26
65.1 34.57 4.93 0.95
74.81 37.89 4.93 0.04
113.92 -52.53 4.93 1.37
115.75 58.71 4.93 0.1
119.93 -3.68 4.93 1.21
134.24 -59.23 4.93 -0.18
145.56 -23.92 4.93 0.53
173.07 -29.26 4.93 0.54
175.22 -62.09 4.93 1.11
184.09 23.95 4.93 0.96
192.92 27.54 4.93 0.68
195.18 56.37 4.93 0.37
212.71 -16.3 4.93 1.68
222.75 -2.3 4.93 0.99
226.83 24.87 4.93 0.43
243 -10.06 4.93 0.09
294.22 -7.03 4.93 -0.05
301.85 -52.88 4.93 1.59
302.36 36.84 4.93 -0.14
303.63 36.81 4.93 0.15
311.79 34.37 4.93 1.29
349.21 -7.73 4.93 1.61
356 29.36 4.93 0.94
33.09 30.3 4.94 0.77
44.77 35.18 4.94 1.24
104.07 -48.72 4.94 1.67
110.56 -19.02 4.94 -0.04
120.88 27.79 4.94 1.13
132.45 -45.31 4.94 0.04
148.72 -19.01 4.94 1.56
156.03 65.57 4.94 -0.05
157.76 -73.22 4.94 1.68
197.26 -23.12 4.94 1.05
198.43 40.15 4.94 1.06
247 68.77 4.94 -0.05
285 32.15 4.94 1.47
303.57 15.2 4.94 0.07
307.51 48.95 4.94 -0.09
332.54 -32.55 4.94 0.49
10.87 47.02 4.95 0.17
20.02 58.23 4.95 0.68
59.36 63.07 4.95 -0.07
85.21 -1.13 4.95 -0.2
93.01 16.13 4.95 -0.15
171.98 2.86 4.95 1
188.68 70.02 4.95 1.31
239.55 -14.28 4.95 -0.08
243.37 -54.63 4.95 1.02
244.38 75.76 4.95 0.39
298.97 38.49 4.95 -0.09
300.44 -59.38 4.95 1.36
343.01 43.31 4.95 1.56
351.73 1.26 4.95 0.04
356.6 3.49 4.95 2.51
25.15 40.58 4.96 -0.07
25.45 42.61 4.96 0.62
38.46 -28.23 4.96 -0.05
50.36 43.33 4.96 0.05
67.11 16.36 4.96 1.14
79.82 22.1 4.96 0.94
88.71 55.71 4.96 0.05
207.47 -18.13 4.96 1.06
239.45 54.75 4.96 0.27
240.84 -25.87 4.96 1.23
271.51 22.22 4.96 1.66
272.93 -23.7 4.96 1.05
272.98 31.41 4.96 1.64
351.21 62.28 4.96 1.68
18.8 -45.53 4.97 0.57
29 68.69 4.97 -0.08
55.59 33.97 4.97 -0.05
60.33 -61.08 4.97 1.39
65.09 27.35 4.97 1.15
88.87 -37.12 4.97 1.1
118.37 26.77 4.97 0.1
155.74 -66.9 4.97 -0.13
185.09 3.31 4.97 1.17
202.11 13.78 4.97 0.71
217.04 -29.49 4.97 -0.07
235.07 -23.82 4.97 1.3
244.25 -50.07 4.97 0.79
255.78 14.09 4.97 1.6
353.49 31.33 4.97 1.38
354.95 -14.22 4.97 0.26
356.51 46.42 4.97 1.09
25.68 -3.69 4.98 1.38
32.36 25.94 4.98 0.34
44.7 -64.07 4.98 0.13
76.67 51.6 4.98 0.34
83.82 -5.39 4.98 0.6
83.85 -5.42 4.98 -0.1
115.1 -15.26 4.98 1.54
130.01 -12.48 4.98 1.42
165.19 6.1 4.98 0.17
177.49 -70.23 4.98 1.36
186.75 26.83 4.98 0.09
232.95 40.9 4.98 0.09
240.36 29.85 4.98 -0.05
275.98 58.8 4.98 0.08
284.06 4.2 4.98 0.2
290.14 -5.42 4.98 0.94
298.98 58.85 4.98 1.58
1.13 -10.51 4.99 1.62
30.58 54.49 4.99 -0.07
52.01 49.06 4.99 -0.09
55.56 -31.94 4.99 -0.16
59.28 61.11 4.99 1.44
69.72 -12.12 4.99 0.07
80.71 3.54 4.99 -0.1
102.69 41.78 4.99 1.26
102.72 -34.37 4.99 1.38
105.73 -4.24 4.99 -0.2
111.41 9.28 4.99 0.99
123.33 -15.79 4.99 1.07
136.49 5.09 4.99 1.19
137.77 -44.87 4.99 0.22
142.99 11.3 4.99 1.05
170.71 43.48 4.99 1
184.13 33.06 4.99 1.14
205.44 -54.56 4.99 -0.06
213.07 2.41 4.99 -0.12
230.53 -47.93 4.99 0.52
230.8 30.29 4.99 0.58
239.88 -41.74 4.99 0.99
273.47 64.4 4.99 0.44
291.03 29.62 4.99 -0.12
301.08 -32.06 4.99 1.21
332.11 -34.04 4.99 1.5
344.11 49.73 4.99 1.78
349.74 -9.61 4.99 -0.02
61.11 59.16 5 0.49
81.11 17.38 5 0.54
91.88 -37.25 5 -0.1
93.94 -13.72 5 -0.08
104.03 -14.04 5 1.18
109.63 49.46 5 0.09
144.3 6.84 5 1.05
170.8 -36.16 5 1.46
175.88 -62.49 5 0.78
232.85 77.35 5 1.54
242.02 17.05 5 0.93
269.77 -30.25 5 1.65
271.87 43.46 5 0.91
283.78 -22.67 5 1.35
285.36 46.93 5 0.19
288.48 57.71 5 1.16
293.65 19.77 5 -0.09
296.61 33.73 5 0.48
359.4 -64.3 5 0.06
2.58 46.07 5.01 0.41
7.01 17.89 5.01 1.58
24.84 44.39 5.01 0.88
75.54 -26.27 5.01 1.06
78.85 32.69 5.01 0.22
92.81 -65.59 5.01 1.6
94.48 61.52 5.01 1.84
112.45 27.92 5.01 1.12
118.07 -34.71 5.01 0.47
128.68 -49.94 5.01 1.3
143.54 -51.26 5.01 -0.18
160.77 69.08 5.01 1.41
174.87 -65.4 5.01 0.8
184.75 -55.14 5.01 1.6
186.46 39.02 5.01 0.95
187.53 69.2 5.01 1.62
260.08 18.06 5.01 1.65
297.24 19.14 5.01 0.1
299.49 -15.49 5.01 0.06
67.21 13.05 5.02 0.21
81.16 37.39 5.02 1.45
143.3 -21.12 5.02 1.02
158.24 -47 5.02 1.04
163.93 33.51 5.02 1.1
209.14 27.49 5.02 1.44
223.21 -37.8 5.02 -0.15
229.27 71.82 5.02 1.37
267.27 50.78 5.02 0.04
267.36 76.96 5.02 0.52
275.39 49.12 5.02 1.62
281.21 2.06 5.02 -0.06
284.34 -20.66 5.02 0.14
291.32 -24.51 5.02 0.23
326.93 -30.9 5.02 0.04
31.64 22.65 5.03 0.12
72.55 -16.22 5.03 0.99
90.81 -26.28 5.03 1.33
109.21 -36.59 5.03 -0.16
116.49 -14.56 5.03 0.34
127.36 -44.72 5.03 -0.17
164.87 40.43 5.03 0.62
188.78 18.38 5.03 1.15
205.4 -8.7 5.03 1.62
213.74 -57.09 5.03 -0.07
252.94 24.66 5.03 1.25
255.47 -32.14 5.03 -0.1
259.65 10.86 5.03 1.54
280.66 55.54 5.03 -0.07
290.71 -54.42 5.03 0.02
292.67 -2.79 5.03 1.77
297.66 52.99 5.03 1.29
313.64 28.06 5.03 1.48
0.58 -29.72 5.04 -0.15
17 43.94 5.04 0.11
26.53 -53.52 5.04 0.03
49.05 50.94 5.04 1.11
70.51 -37.14 5.04 0.39
89.77 -9.56 5.04 0.19
91.76 -62.15 5.04 1.26
94.11 12.27 5.04 0.43
100.77 44.52 5.04 1.48
110.87 25.05 5.04 0.9
114.87 17.67 5.04 1.62
115.74 -45.17 5.04 0.77
121.67 -45.27 5.04 1.49
181.19 -76.52 5.04 1.49
198.01 -16.2 5.04 0.46
201.28 -74.89 5.04 1.11
202.36 -51.17 5.04 0.06
229.24 -60.96 5.04 -0.08
229.83 1.77 5.04 0.54
232.73 40.83 5.04 1.59
238.33 -20.17 5.04 -0.01
319.61 43.95 5.04 -0.06
324.24 40.41 5.04 0.2
329.81 73.18 5.04 0.44
339.44 -4.23 5.04 1.14
49.78 50.09 5.05 -0.07
57.3 24.14 5.05 -0.08
76.24 -49.58 5.05 1.48
80 33.96 5.05 0.29
99.66 -48.22 5.05 1
115.13 87.02 5.05 1.6
129.78 -22.66 5.05 0.72
271.76 30.56 5.05 0.53
332.88 59.41 5.05 0.19
347.38 8.68 5.05 1.48
350.09 5.38 5.05 1.2
356.98 67.81 5.05 0.01
55.54 63.22 5.06 1.65
78.85 -26.94 5.06 -0.07
80.44 -24.77 5.06 0.66
92.18 -68.84 5.06 -0.07
92.97 -6.55 5.06 -0.2
96.99 -4.76 5.06 -0.17
113.58 -23.47 5.06 0.47
124.58 -65.61 5.06 1.13
151.55 -47.37 5.06 0.88
165.21 39.21 5.06 0.26
215.6 -80.11 5.06 -0.11
257.68 -44.56 5.06 0.87
295.21 45.52 5.06 0.43
295.63 -16.12 5.06 0.32
300.34 50.1 5.06 1.12
309.63 24.12 5.06 -0.13
312.52 44.06 5.06 0.2
312.88 -51.61 5.06 1.13
318.34 -70.13 5.06 1.58
358.12 19.12 5.06 1.59
8.18 -63.03 5.07 0.04
12.24 16.94 5.07 0.5
48.19 -1.2 5.07 0.57
67.71 -44.95 5.07 -0.19
69.98 53.08 5.07 1.08
81.12 -0.89 5.07 0.96
104.6 -34.11 5.07 -0.15
108.34 16.16 5.07 1.65
112.34 28.12 5.07 0.12
116.85 -38.51 5.07 -0.11
142.99 9.72 5.07 1.36
143.47 -80.94 5.07 -0.14
145.08 -14.33 5.07 -0.15
148.13 -8.11 5.07 0.04
158.7 6.95 5.07 0.92
172.94 -59.44 5.07 1.03
213.19 -27.26 5.07 1.13
249.06 52.92 5.07 -0.03
257.39 40.78 5.07 1.27
262.99 68.14 5.07 1.08
278.01 -45.76 5.07 -0.13
286.74 11.07 5.07 -0.06
309.78 10.09 5.07 0.7
327.46 30.17 5.07 0.01
331.29 62.28 5.07 0.24
9.03 54.17 5.08 -0.1
57.07 11.14 5.08 -0.13
69.79 15.8 5.08 0.14
72.84 18.84 5.08 0.21
80.64 79.23 5.08 0.51
81.91 34.48 5.08 1.4
92.56 -74.75 5.08 0.71
101.91 -9 5.08 1.79
119.33 -44.11 5.08 -0.17
126.9 -53.09 5.08 0.26
147.15 46.02 5.08 0.62
157.57 -0.64 5.08 -0.14
158.5 -23.75 5.08 1.6
159.09 -59.56 5.08 1.17
160.85 23.19 5.08 0.04
170.84 -18.78 5.08 0.44
193.65 -57.17 5.08 -0.09
224.18 -62.78 5.08 -0.02
283.68 -15.6 5.08 0.14
301.72 23.61 5.08 -0.16
306.83 -18.21 5.08 -0.05
328.32 -13.55 5.08 0.38
338.94 73.64 5.08 0.4
12.15 -74.92 5.09 1.34
29.34 17.82 5.09 0.92
52.5 55.45 5.09 0.02
75.09 81.19 5.09 1.3
98.41 -1.22 5.09 -0.13
110.49 20.44 5.09 1.53
111.59 -51.02 5.09 1.04
119.77 -23.31 5.09 1.11
123.49 -36.32 5.09 -0.18
132.64 -46.53 5.09 -0.2
141.57 -53.38 5.09 -0.1
146.63 57.13 5.09 1.59
147.49 -45.73 5.09 -0.1
170.84 -64.95 5.09 -0.06
184 14.9 5.09 0.07
237.81 -3.09 5.09 0.14
242.76 -29.42 5.09 1.13
267.2 25.62 5.09 1.14
275.58 -38.66 5.09 1.5
301.29 19.99 5.09 1.06
325.05 43.27 5.09 1.6
328.27 25.93 5.09 -0.15
331.51 45.01 5.09 1.57
335.01 -80.44 5.09 1.28
345.65 42.76 5.09 0.09
350.77 12.31 5.09 1.31
355.84 10.33 5.09 1.69
44.32 31.93 5.1 -0.01
50.69 20.74 5.1 1.23
62.51 80.7 5.1 0.59
65.97 9.46 5.1 0.07
87.47 -66.9 5.1 -0.13
177.19 -26.75 5.1 1.59
199.22 -31.51 5.1 0.96
216.05 5.82 5.1 0.12
240.31 17.82 5.1 0.99
251.67 -67.11 5.1 -0.08
261.05 -44.16 5.1 -0.05
272.22 20.05 5.1 0.18
289.64 1.09 5.1 1.14
324.89 2.24 5.1 1.03
326.25 -9.08 5.1 1.11
345.02 56.95 5.1 1.01
358.03 -82.02 5.1 0.93
22.4 -21.63 5.11 0.03
58.41 -34.73 5.11 -0.13
77.18 -4.46 5.11 0.46
103.43 68.89 5.11 -0.11
109.66 -36.74 5.11 -0.17
149.42 41.06 5.11 0.48
167.14 -61.95 5.11 0.2
201.53 -39.76 5.11 1.18
238.87 -68.6 5.11 1.11
276.06 39.51 5.11 0.05
280.95 -38.32 5.11 0.07
287.29 76.56 5.11 0.31
310.01 -60.55 5.11 0.54
312.12 -43.99 5.11 0.36
329.16 63.63 5.11 1.55
334.11 -41.63 5.11 0.93
339.66 56.8 5.11 1.54
341.02 41.82 5.11 0.96
28.59 -42.5 5.12 -0.06
45.9 -59.74 5.12 0.35
76.69 -4.66 5.12 -0.06
107.7 -48.93 5.12 1.25
110.51 36.76 5.12 1.08
115.92 -40.93 5.12 1.1
117.92 1.77 5.12 -0.12
139.1 -44.27 5.12 1.64
143.44 -49.01 5.12 -0.11
160.49 65.72 5.12 1.21
163.39 54.59 5.12 1.35
172.95 -59.52 5.12 0.43
188.94 -41.02 5.12 0.22
191.66 16.58 5.12 1.35
266.04 -51.83 5.12 0.69
275.25 28.87 5.12 0.21
277.86 -18.4 5.12 0.02
278.76 -10.98 5.12 0.93
292.69 27.97 5.12 -0.1
293.78 -10.56 5.12 1.12
297.76 10.42 5.12 0.56
308.48 -44.52 5.12 1
335.4 -21.6 5.12 1.06
345.87 -34.75 5.12 0.3
0.46 -3.03 5.13 -0.13
3.62 -7.78 5.13 1.6
19.45 3.61 5.13 0.07
37.01 -33.81 5.13 0.09
51.17 64.59 5.13 2.04
83.82 -5.39 5.13 0.02
125.02 27.22 5.13 0.49
126.48 7.56 5.13 0.93
173.23 -31.09 5.13 1.58
211.98 43.85 5.13 1.49
226.33 -41.07 5.13 1.01
233.66 -28.05 5.13 1.31
243.81 -47.37 5.13 -0.11
260.23 24.5 5.13 0
287.92 56.86 5.13 1.01
316.18 -77.02 5.13 0.49
359.73 -52.75 5.13 1.12
9.19 44.49 5.14 1.59
18.6 -7.92 5.14 0.45
52.6 11.34 5.14 -0.04
57.39 33.09 5.14 0.06
81.58 -58.91 5.14 0.99
90.86 19.69 5.14 -0.1
102.48 -46.61 5.14 0.46
102.74 67.57 5.14 -0.15
105.21 -51.4 5.14 1.65
105.91 10.95 5.14 1.39
106.08 -56.75 5.14 -0.03
114.32 -4.11 5.14 0.44
116.88 33.42 5.14 1.64
119.47 -45.58 5.14 1.26
121.27 13.12 5.14 0.02
123.4 -46.99 5.14 -0.14
161.74 -56.76 5.14 -0.08
172.15 -42.67 5.14 -0.03
174.25 -61.28 5.14 1.1
183.05 77.62 5.14 0.36
185.23 -13.57 5.14 1.05
199.56 49.68 5.14 -0.05
214.89 -2.27 5.14 1.02
233.81 39.01 5.14 1.65
239.22 -33.97 5.14 0.13
259.5 -24.29 5.14 1.05
284.65 -60.2 5.14 1.35
288.43 2.29 5.14 -0.07
291.37 19.8 5.14 1
298.32 57.52 5.14 -0.13
304.66 34.98 5.14 0.66
310.49 -66.76 5.14 -0.06
17.78 31.42 5.15 0.26
30.43 -44.71 5.15 1.47
38.03 36.15 5.15 1.47
94.42 -16.82 5.15 1.29
116.66 37.52 5.15 1.59
130.92 -49.82 5.15 -0.2
132.99 43.73 5.15 0.97
137.1 66.87 5.15 1.51
145.74 72.25 5.15 1.03
153.38 -66.37 5.15 0.22
166.82 -42.64 5.15 0.03
174.53 -61.83 5.15 -0.04
180.91 -42.43 5.15 0.42
185.53 -67.52 5.15 0.2
196.97 -10.74 5.15 1.14
206.73 -36.25 5.15 -0.01
221.5 -25.44 5.15 0.32
222.67 -16 5.15 0.4
228.66 67.35 5.15 0.55
229.02 -41.49 5.15 0.56
232.16 1.84 5.15 0.24
251.46 8.58 5.15 1.53
299.98 37.04 5.15 -0.13
309.85 0.49 5.15 1.06
310.01 -18.14 5.15 1.65
311.66 16.12 5.15 0.49
347.93 8.72 5.15 0.14
5.28 37.97 5.16 0.44
35.59 55.85 5.16 0.37
44.16 -3.71 5.16 0.08
49.66 50.22 5.16 -0.07
87.72 -52.11 5.16 0.96
97.85 -12.39 5.16 1.26
117.94 -13.9 5.16 0.6
123.82 -62.92 5.16 0.09
137.34 22.05 5.16 0.97
158.79 57.08 5.16 0.35
208.68 -1.5 5.16 1.09
226.2 -64.03 5.16 0.94
231.45 15.43 5.16 1.65
233.61 -9.18 5.16 -0.09
278.09 -39.7 5.16 0.08
320.72 6.81 5.16 0.06
325.39 -14.05 5.16 0.67
343.1 9.84 5.16 0.49
7.59 -23.79 5.17 0.13
12.53 -10.64 5.17 0.51
17.07 54.92 5.17 0.7
39.51 72.82 5.17 0.9
41.24 12.45 5.17 0.23
65.92 -3.75 5.17 0.07
117.42 -17.23 5.17 1.28
134.72 -47.23 5.17 0.27
134.85 -59.08 5.17 0.42
179 -17.15 5.17 -0.02
181.96 -75.37 5.17 1.28
186.08 26.1 5.17 0.08
190.32 -13.01 5.17 0.43
194.27 -51.2 5.17 -0.07
268.33 40.01 5.17 1.17
286.58 -52.34 5.17 0.53
291.24 11.94 5.17 0.76
291.54 36.32 5.17 -0.12
294.16 44.69 5.17 0.93
316.31 -54.73 5.17 1.2
318.91 -20.65 5.17 1.16
357.84 -18.91 5.17 -0.12
5.38 -28.98 5.18 1.01
7.06 44.39 5.18 0.04
25.73 70.62 5.18 -0.02
61.65 27.6 5.18 -0.12
73.7 11.43 5.18 0.12
77.92 16.05 5.18 1.52
82.97 -76.34 5.18 1.13
84.93 25.9 5.18 -0.15
86.5 -32.31 5.18 -0.27
104.96 -67.92 5.18 1.4
111.17 -16.2 5.18 -0.04
125.34 -36.48 5.18 -0.19
126.38 -51.73 5.18 -0.16
129.99 -53.05 5.18 -0.15
138.59 61.42 5.18 0.6
160.89 46.2 5.18 0.32
169.32 2.01 5.18 1.51
171.43 -63.97 5.18 0.49
213.02 69.43 5.18 1.59
223.89 -60.11 5.18 1.16
283.17 -52.11 5.18 0.96
294.8 5.4 5.18 0
297.64 38.72 5.18 1.67
303.88 23.51 5.18 1.02
307.88 74.95 5.18 0.1
325.77 72.32 5.18 1.06
356.82 -50.23 5.18 -0.16
35.64 -23.82 5.19 0.61
36.1 50.01 5.19 0.98
76.89 -63.4 5.19 1.65
91.06 -6.71 5.19 -0.07
96.81 0.3 5.19 1.19
119.91 -60.59 5.19 1.76
129.77 -70.39 5.19 0.01
132.46 -32.78 5.19 0.88
157.37 -2.74 5.19 -0.05
174.01 69.32 5.19 0.97
199.19 9.42 5.19 0.58
226.66 -16.26 5.19 1.59
236.67 62.6 5.19 0.06
247.71 -61.63 5.19 1.24
261.5 -50.63 5.19 1.05
303.56 28.69 5.19 0.19
313.9 13.72 5.19 1.12
319.84 64.87 5.19 -0.04
339.66 63.58 5.19 0.08
349.78 -13.45 5.19 0.9
350.66 -15.04 5.19 0.2
7.53 29.75 5.2 0.27
8.81 -3.59 5.2 0.57
64.18 53.61 5.2 0.05
68.55 -8.23 5.2 1.71
88.74 59.89 5.2 0.01
93.71 19.16 5.2 0.43
97.37 -56.85 5.2 1.09
100.6 17.65 5.2 0.06
105.6 24.22 5.2 0.95
106.01 -42.34 5.2 0.2
108.98 59.64 5.2 1.08
111.93 21.45 5.2 0.46
122.4 -44.12 5.2 -0.17
130.08 -40.26 5.2 -0.03
130.49 -45.41 5.2 0.17
175.43 -32.5 5.2 1.48
185.14 -22.22 5.2 -0.09
196.44 35.8 5.2 -0.06
209.63 -24.97 5.2 -0.09
245.59 33.8 5.2 1.63
276.8 0.2 5.2 0.49
281.94 -40.41 5.2 0.78
284.26 32.9 5.2 0.59
286.86 32.5 5.2 0.37
316.6 -32.34 5.2 1.1
316.72 38.75 5.2 1.07
349.78 -13.46 5.2 0.79
16.95 -41.49 5.21 0.16
18.43 7.58 5.21 0.32
40.17 -54.55 5.21 0.41
61.75 29 5.21 0.36
89.71 0.55 5.21 0.01
96.04 -11.53 5.21 1.23
96.7 58.42 5.21 1.54
100.48 -9.17 5.21 1.52
171.37 -36.06 5.21 0.98
198.99 -19.94 5.21 1.01
203.24 -10.16 5.21 0.96
237.57 2.2 5.21 1.02
260.82 -47.47 5.21 -0.1
338.67 -20.71 5.21 0.45
11.19 -22.01 5.22 0.35
31.38 76.12 5.22 0.95
44.68 -2.78 5.22 0.01
63.65 10.01 5.22 -0.09
69.4 -2.47 5.22 0.28
76.54 58.97 5.22 -0.08
80.45 41.8 5.22 -0.13
97.95 11.54 5.22 0.18
101.91 48.79 5.22 1.13
105.48 -5.72 5.22 1.69
112.01 6.94 5.22 0.22
116.88 -46.61 5.22 -0.15
119.87 -39.3 5.22 0.4
134.31 15.32 5.22 0.15
168.19 -64.17 5.22 -0.08
171.65 -61.12 5.22 -0.08
180.53 43.05 5.22 0.28
191.4 7.67 5.22 0.32
214.96 -61.27 5.22 0.28
221.76 -52.38 5.22 0.98
251.94 5.25 5.22 0
282.42 -20.32 5.22 1.4
282.47 32.55 5.22 0.1
290.71 26.26 5.22 -0.12
300.37 64.82 5.22 1.6
322.36 46.54 5.22 0.96
352.82 39.24 5.22 1.03
20.28 28.74 5.23 1.4
33.2 21.21 5.23 0.46
46.64 -6.09 5.23 1.57
101.12 -31.07 5.23 -0.13
111.04 40.67 5.23 1.25
122.43 -47.94 5.23 -0.2
133.92 27.93 5.23 1
134.89 32.42 5.23 0.91
135.44 -52.19 5.23 -0.12
136.94 10.67 5.23 -0.09
149.72 -35.89 5.23 0.3
161.62 -64.26 5.23 -0.08
163.37 -20.14 5.23 0.48
193.87 65.44 5.23 0.3
221.94 -26.09 5.23 0.94
235.66 -37.42 5.23 0.99
243.67 33.86 5.23 0.6
252.89 -41.23 5.23 0.05
253.65 -6.15 5.23 1.1
263.75 61.87 5.23 0.6
287.25 6.07 5.23 0.35
300.51 24.94 5.23 0.37
2.93 -35.13 5.24 0.46
12.67 -50.99 5.24 0.36
25.62 20.27 5.24 0.84
45.22 52.35 5.24 -0.05
49.55 -62.51 5.24 0.6
54.07 -17.47 5.24 -0.12
56.13 -1.16 5.24 -0.09
56.92 -23.87 5.24 0.07
57.58 25.58 5.24 0.23
65.47 -63.39 5.24 0.95
68.55 -8.97 5.24 1.47
80.87 57.54 5.24 -0.01
83.91 -4.86 5.24 0.27
101.68 43.58 5.24 0.57
109.64 -39.21 5.24 0.03
113.02 1.91 5.24 0.23
129.47 -26.25 5.24 -0.03
138.6 -43.23 5.24 -0.14
139.17 -6.35 5.24 1.17
174.62 8.13 5.24 1.5
197.85 -43.37 5.24 1.05
226.57 54.56 5.24 0.96
243.46 -11.84 5.24 1.39
246.93 -7.6 5.24 1.72
247.64 20.48 5.24 1.27
276.08 -44.11 5.24 -0.16
299.28 -58.9 5.24 0.01
309.82 -14.95 5.24 -0.13
314.77 4.29 5.24 0.46
325.5 -23.26 5.24 0.99
332.95 56.84 5.24 0.53
341.89 -19.61 5.24 0.94
356.05 -18.28 5.24 -0.08
25.54 -32.33 5.25 1.04
33.98 33.36 5.25 0
42.26 -62.81 5.25 0.1
80.88 -13.93 5.25 -0.22
98.09 -37.7 5.25 0.98
99.45 -32.34 5.25 1.18
116.57 10.77 5.25 0.02
121.07 -32.67 5.25 1.88
154.41 -8.07 5.25 0.34
157.77 82.56 5.25 0.4
234.46 40.35 5.25 0.89
264.52 -54.5 5.25 0.2
270.6 20.83 5.25 -0.1
275.7 17.83 5.25 1.25
281.44 74.09 5.25 0.95
286.83 36.1 5.25 -0.11
318.26 -39.42 5.25 0.46
340.37 40.23 5.25 -0.14
345.89 67.21 5.25 1.25
42.32 17.46 5.26 -0.07
46.07 -7.6 5.26 0.19
65.15 15.1 5.26 0.23
65.17 65.14 5.26 0.82
87 6.45 5.26 0.23
98.8 28.02 5.26 -0.01
138.57 -55.57 5.26 0.98
139.52 -51.05 5.26 -0.06
149.56 12.44 5.26 -0.04
152.18 -65.82 5.26 0.97
163.13 -57.24 5.26 0.13
173.98 -47.64 5.26 0.26
175.2 21.35 5.26 0.98
178.68 -25.71 5.26 0.88
208.02 -52.81 5.26 -0.08
212.07 49.46 5.26 1.64
232.35 -46.73 5.26 1.73
234.12 10.01 5.26 0.93
245.45 69.11 5.26 1.11
284.94 26.23 5.26 1.23
330.97 63.12 5.26 1.56
22.53 47.01 5.27 1
31.28 77.28 5.27 0.34
33.23 -30.72 5.27 -0.01
37.88 2.27 5.27 1.27
37.92 -79.11 5.27 0.98
50.31 21.15 5.27 -0.07
66.35 22.2 5.27 0.25
94.93 -7.82 5.27 -0.18
101.84 -37.93 5.27 -0.08
113.4 15.83 5.27 0.06
128.81 -58.22 5.27 -0.13
148.93 49.82 5.27 0.09
153.35 -51.23 5.27 0.26
157.22 -64.17 5.27 1.86
176.73 55.63 5.27 1.28
190.71 -63.06 5.27 0.2
201.68 -12.71 5.27 1.48
223.58 -24.64 5.27 1.34
245.11 -78.67 5.27 1.41
255.4 33.57 5.27 0.03
255.79 -53.24 5.27 0.5
284.77 13.62 5.27 0.57
304.23 40.37 5.27 1.65
327.73 -82.72 5.27 0.76
331.25 62.79 5.27 1.41
333.29 86.11 5.27 -0.03
355.62 -15.45 5.27 1.34
24.63 73.04 5.28 0.97
59.15 50.7 5.28 0.42
60.38 -1.55 5.28 -0.13
71.09 -59.73 5.28 0.21
76.95 20.42 5.28 0.12
84.44 -28.69 5.28 0.49
86.93 13.9 5.28 -0.16
91.92 -19.17 5.28 1.66
97.45 -50.24 5.28 0.37
101.71 -14.43 5.28 -0.02
102.89 21.76 5.28 -0.02
125.52 -73.4 5.28 0.01
131.81 -1.9 5.28 0.06
138.96 56.74 5.28 1.57
139.35 -74.89 5.28 0.02
144.59 40.24 5.28 0.22
176.43 -45.69 5.28 -0.12
180.21 -19.66 5.28 -0.19
184.95 48.98 5.28 1.62
228.62 29.16 5.28 0.06
246.99 -64.06 5.28 0.38
249.5 56.02 5.28 1.05
261.72 -45.84 5.28 -0.06
278.49 -33.02 5.28 -0.12
289.45 11.6 5.28 0.2
295.64 11.83 5.28 0.57
299.06 11.42 5.28 0.01
304.85 -19.12 5.28 1.39
336.15 -72.26 5.28 0.66
356.5 -18.68 5.28 0.3
2.51 -82.22 5.29 1.05
3.04 -17.94 5.29 1.48
26.41 -25.05 5.29 0.4
29.91 64.62 5.29 0
34.74 28.64 5.29 0.04
35.49 0.4 5.29 1.65
37.04 29.67 5.29 0.31
63.39 7.72 5.29 0.37
66.53 31.44 5.29 0.99
72 56.76 5.29 0.25
80 -12.32 5.29 -0.1
85.56 -34.67 5.29 -0.03
88.71 -52.64 5.29 0.29
103.95 -22.94 5.29 -0.16
109.71 -26.59 5.29 0.96
147.97 24.4 5.29 0.23
187.23 25.91 5.29 -0.06
213.71 10.1 5.29 1.01
273.8 -20.73 5.29 0.01
283.7 -87.61 5.29 1.3
321.72 48.84 5.29 0.11
323.02 -41.18 5.29 1.11
326.52 22.95 5.29 1.38
331.2 -0.91 5.29 0.23
10.28 39.46 5.3 0.89
39.35 -52.54 5.3 0.29
40.17 27.06 5.3 0.08
53.11 46.06 5.3 0.4
70.69 -50.48 5.3 0.98
70.73 43.37 5.3 0.03
75.68 -71.31 5.3 1
101.5 -14.8 5.3 0.07
108.07 -40.5 5.3 0.07
116.03 25.78 5.3 1.53
119.59 2.22 5.3 0.93
121.94 21.58 5.3 0.64
132.34 -3.44 5.3 -0.08
138.45 43.22 5.3 -0.13
145.18 -57.98 5.3 0.2
152.52 -12.82 5.3 0.37
172.27 39.34 5.3 0.02
260.84 -28.14 5.3 1.55
274.79 24.45 5.3 1.51
295.18 -16.29 5.3 1.11
299.96 -34.7 5.3 0.17
304.2 24.67 5.3 0.95
305.79 5.34 5.3 0.98
314.57 22.33 5.3 1.42
314.77 4.29 5.3 0.46
317.14 -21.19 5.3 0
321.84 37.12 5.3 -0.14
325.56 5.68 5.3 1.65
346.91 46.39 5.3 1.41
355.16 -32.07 5.3 0.96
358.15 10.95 5.3 0.19
33.4 51.07 5.31 0.93
34.82 47.38 5.31 0.01
86.61 -46.6 5.31 1.04
116.02 50.43 5.31 0
133.46 -47.52 5.31 0.28
139.24 -39.4 5.31 1.17
168.97 13.31 5.31 1.19
175.26 34.2 5.31 0.72
176.98 8.25 5.31 0.04
183.51 -45.72 5.31 1.4
198.55 -19.93 5.31 0.86
247.92 -41.82 5.31 0.3
262.6 -1.06 5.31 0.71
287.47 -68.42 5.31 0.9
318.94 -15.17 5.31 1.64
336.24 -57.8 5.31 0.67
17.66 68.78 5.32 -0.01
45.68 -7.69 5.32 0.94
50.8 49.21 5.32 -0.08
60.94 5.44 5.32 -0.08
69.31 1 5.32 -0.11
83.57 3.77 5.32 0.05
117.26 -24.91 5.32 0.75
126.27 -24.05 5.32 1.48
162.31 10.55 5.32 0.04
175.62 66.74 5.32 1.27
185.9 -35.41 5.32 -0.07
201.31 -64.49 5.32 0.41
222.33 -14.15 5.32 0.07
223.94 -33.86 5.32 0.05
228.8 4.94 5.32 1.09
245.62 -49.57 5.32 -0.05
258.12 10.59 5.32 1.59
297.96 -39.87 5.32 -0.04
300.47 -66.94 5.32 1.22
302.8 -36.1 5.32 0.87
315.74 -38.63 5.32 0.42
342.6 -80.12 5.32 -0.13
16.42 21.47 5.33 0
64.82 -44.27 5.33 1.07
73.34 2.51 5.33 1.63
73.7 7.78 5.33 1.21
76.97 8.5 5.33 0.34
121.83 -20.55 5.33 0.1
124.95 -71.51 5.33 -0.06
127.27 -47.93 5.33 -0.14
127.9 18.09 5.33 1.57
128.18 20.44 5.33 1.25
161.57 -64.51 5.33 -0.1
199.32 13.68 5.33 1.3
275.72 -36.67 5.33 -0.12
284.56 17.36 5.33 0.73
297 -56.36 5.33 0.2
300.01 17.52 5.33 1.58
333.58 -21.07 5.33 0.81
353.37 22.5 5.33 1.48
30.31 -30 5.34 0.88
43.43 38.34 5.34 0.42
56.42 6.05 5.34 -0.1
64.9 21.77 5.34 -0.11
79.8 2.6 5.34 0.41
83.17 -1.59 5.34 -0.19
83.25 -64.23 5.34 1.04
93.85 16.14 5.34 -0.1
95.44 53.45 5.34 0.45
99.7 39.9 5.34 -0.07
101.71 57.17 5.34 0.96
103.27 59.45 5.34 0.68
113.79 30.96 5.34 1.01
123.2 68.47 5.34 1.04
132.65 -66.79 5.34 0.42
141.04 -80.79 5.34 0.45
155.87 -38.01 5.34 0.25
181.16 -68.33 5.34 -0.01
182.06 -48.69 5.34 -0.01
193.99 -56.84 5.34 0.01
216.2 -24.81 5.34 0.96
235.45 12.85 5.34 0.03
253.24 31.7 5.34 0.32
293.67 42.41 5.34 0.06
313.42 -39.81 5.34 1.32
327.54 17.29 5.34 0.39
333.2 34.6 5.34 1.13
334.2 -12.83 5.34 1.13
344.27 48.68 5.34 -0.1
12.68 64.25 5.35 0.53
14.01 -11.27 5.35 1.5
21.56 19.17 5.35 0.4
71.51 11.71 5.35 0.2
91.65 38.48 5.35 0.25
92.5 58.94 5.35 1.1
111.18 -31.81 5.35 1.07
112.48 49.67 5.35 0.47
130.25 45.83 5.35 0.99
143.08 -40.65 5.35 0.9
205.77 3.54 5.35 1.09
230.26 0.72 5.35 1.19
238.66 43.14 5.35 1.65
242.03 -26.33 5.35 1.64
247.43 -46.24 5.35 0.49
253.84 18.43 5.35 1.41
264.16 48.59 5.35 1.14
284.07 -42.71 5.35 1
288.17 -7.94 5.35 0.09
335.05 -7.82 5.35 -0.05
350.48 31.81 5.35 -0.1
354.78 50.47 5.35 -0.06
9.98 21.44 5.36 1.16
11.64 15.48 5.36 1.56
16.83 -61.78 5.36 0.88
36.22 -60.31 5.36 0.4
38.04 -1.03 5.36 1
61.04 2.83 5.36 0.51
69.99 53.47 5.36 0.33
83.38 -1.16 5.36 -0.17
87.84 -7.52 5.36 -0.2
93.21 65.72 5.36 1.34
94.71 -9.39 5.36 1.24
108.58 3.11 5.36 1.19
108.84 -30.69 5.36 -0.15
116.4 -34.17 5.36 0.59
119.24 -43.5 5.36 -0.17
122.89 -7.77 5.36 0.89
138.81 14.94 5.36 1.32
145.93 14.02 5.36 1.61
160.67 -59.22 5.36 0.21
161.47 30.68 5.36 -0.05
179.99 3.66 5.36 0
200.75 -17.74 5.36 0.99
221.32 -62.88 5.36 0.31
231.19 -39.71 5.36 -0.09
234.73 -19.3 5.36 0.88
260.04 25.54 5.36 0.06
274.28 -56.02 5.36 -0.05
284.17 -37.34 5.36 -0.15
311.89 80.55 5.36 1.14
334.57 -53.63 5.36 0.61
355.39 -18.03 5.36 1.58
26.5 -5.73 5.37 1.52
75.7 -49.15 5.37 0.42
83.86 24.04 5.37 -0.09
91.66 -4.19 5.37 -0.12
93.92 60 5.37 1.34
96.37 -69.69 5.37 0.97
110.87 -27.83 5.37 1.54
111.24 11.67 5.37 0.1
120.05 73.92 5.37 1.42
150.25 31.92 5.37 0.68
168.14 -49.1 5.37 0.17
187.49 58.41 5.37 0.2
194.98 66.6 5.37 1.28
224.47 -76.66 5.37 1.44
244.31 59.76 5.37 1.55
246.01 -39.19 5.37 0.63
270.71 -24.28 5.37 0.49
277.77 -32.99 5.37 0.18
281.59 -22.39 5.37 1.59
281.59 75.43 5.37 0.05
332.48 -34.02 5.37 0.24
333.01 60.76 5.37 1.18
335.11 5.79 5.37 -0.04
346.17 -53.96 5.37 1.45
5.15 8.19 5.38 1.34
6.2 61.83 5.38 0.01
8.15 20.29 5.38 1.07
10.62 -65.47 5.38 0.52
38.95 34.69 5.38 1.65
60.65 -0.27 5.38 0.52
65.16 -20.64 5.38 -0.03
65.65 25.63 5.38 -0.04
69.78 7.87 5.38 0.26
79.75 33.75 5.38 -0.17
110.16 -52.09 5.38 -0.07
118.92 19.88 5.38 -0.04
139.32 -68.69 5.38 0.41
141.94 -6.07 5.38 0.64
185.71 -57.68 5.38 -0.1
186.87 -58.99 5.38 1.54
192.31 83.41 5.38 0.03
205.5 -58.79 5.38 -0.03
217.59 -49.52 5.38 0.06
224.07 -52.81 5.38 0.14
230.45 32.93 5.38 -0.05
238.47 -24.53 5.38 -0.01
260.16 32.47 5.38 0.62
277.42 -1.99 5.38 0.96
278.49 52.35 5.38 1.09
279.12 9.12 5.38 0.39
281.87 -5.71 5.38 1.28
289.09 -45.47 5.38 1.35
297.69 -10.76 5.38 0.4
301.59 35.97 5.38 0.85
307.06 81.42 5.38 1.01
315.3 46.16 5.38 -0.21
321.04 -20.85 5.38 1.18
332.79 50.82 5.38 0.15
15.71 -46.4 5.39 0.9
42.48 -27.94 5.39 0.01
58.99 47.87 5.39 -0.07
62.71 26.48 5.39 0.35
71.11 11.15 5.39 0.25
74.96 -10.26 5.39 0.8
94.28 9.94 5.39 0.11
101.72 -51.27 5.39 1.33
102.24 -15.14 5.39 -0.1
121.2 79.48 5.39 -0.04
142.88 35.1 5.39 1.54
171.01 1.41 5.39 0.94
173.41 -40.59 5.39 0.12
219.33 -46.13 5.39 0.93
219.71 44.4 5.39 0.03
236.52 -1.8 5.39 -0.04
240.26 33.3 5.39 0.61
242.46 -3.47 5.39 1.45
253.73 20.96 5.39 0.97
260.52 -70.12 5.39 -0.04
275.04 -15.83 5.39 1.47
285.06 50.53 5.39 -0.18
293.71 29.46 5.39 0.58
297.36 -72.5 5.39 0.23
308.49 13.03 5.39 0.09
321.92 27.61 5.39 0.05
347.51 9.82 5.39 -0.07
15.76 -4.84 5.4 1.11
40.64 -50.8 5.4 0.56
57.31 70.87 5.4 0.1
65.45 60.74 5.4 1.5
67.66 13.72 5.4 0.26
81.79 17.96 5.4 -0.09
84.66 30.49 5.4 0.45
99.14 38.45 5.4 2.77
110.75 -31.92 5.4 -0.16
133.56 30.58 5.4 1.05
142.11 9.06 5.4 0.6
142.17 45.6 5.4 0.99
143.91 35.81 5.4 0.77
168.44 -0.07 5.4 -0.02
202.11 59.95 5.4 -0.01
216.61 19.23 5.4 0.23
232.88 -73.39 5.4 -0.15
245.62 33.7 5.4 1.52
246.17 -29.7 5.4 0.63
281.24 -39.69 5.4 0.85
285.73 -3.7 5.4 -0.01
286.23 53.4 5.4 -0.01
286.24 -4.03 5.4 1.12
301.39 62 5.4 1.19
319.49 -17.99 5.4 -0.12
2.89 -27.8 5.41 1.35
11.32 55.22 5.41 0.02
24 -15.4 5.41 1.23
102.86 -70.96 5.41 -0.11
106.67 -11.29 5.41 0.03
110.88 -32.2 5.41 -0.17
112.27 -38.81 5.41 -0.15
115.32 -38.53 5.41 -0.13
189.43 -27.14 5.41 0.33
206.86 -17.86 5.41 1.62
214.82 13 5.41 0.39
236.02 -15.67 5.41 0.24
238.48 -23.98 5.41 -0.03
247.14 0.67 5.41 1.46
257.01 35.94 5.41 0.31
262.21 0.33 5.41 0.24
274.79 7.26 5.41 1.08
275.54 23.29 5.41 1.63
279.16 33.47 5.41 -0.1
294.86 42.82 5.41 -0.06
297.69 -59.19 5.41 0.08
310.55 50.34 5.41 -0.11
312.33 -68.78 5.41 1.12
318.32 -27.62 5.41 1.43
2.34 -27.99 5.42 0.41
7.11 -39.91 5.42 1.56
11.94 74.85 5.42 -0.07
19.15 -2.5 5.42 0.89
21.17 -41.49 5.42 1.03
28.32 40.73 5.42 1.31
30.8 0.13 5.42 0.15
35.55 -0.88 5.42 0.34
66.76 80.82 5.42 1.18
98.46 -36.23 5.42 1.42
101.19 28.97 5.42 1.45
113.46 -36.34 5.42 -0.08
127.88 -19.58 5.42 -0.06
137 29.65 5.42 0.89
154.17 13.73 5.42 1.65
176.83 -57.7 5.42 1.66
188.41 33.25 5.42 1.01
191.28 45.44 5.42 2.99
217.17 -6.9 5.42 1.49
246.13 -37.57 5.42 -0.1
279.9 -43.19 5.42 1.65
309.45 11.38 5.42 0.05
321.94 66.81 5.42 -0.1
347.17 2.13 5.42 0.91
29.94 -20.82 5.43 1.64
30.11 -8.52 5.43 1.39
35.51 -10.78 5.43 0.36
41.02 44.3 5.43 0.9
77.33 9.83 5.43 0.25
82.54 63.07 5.43 1.7
97.96 -8.16 5.43 1.37
131.63 -45.91 5.43 0.24
134.17 -85.66 5.43 0.31
146.59 -76.78 5.43 0.9
158.05 14.14 5.43 1.7
166.23 -35.8 5.43 0.02
167.18 -28.08 5.43 0.07
191.89 66.79 5.43 1.57
229.7 -60.5 5.43 -0.09
234.71 -52.37 5.43 0.01
238.95 37.95 5.43 0.35
239.65 -24.83 5.43 -0.09
243.03 -8.55 5.43 0.12
257.45 -10.52 5.43 0.47
268.8 72.01 5.43 0.34
279.16 6.67 5.43 0.39
283.07 21.43 5.43 -0.07
330.21 -28.45 5.43 -0.1
332.66 -11.56 5.43 -0.12
342.44 55.9 5.43 1.17
342.76 -39.16 5.43 1.44
344.86 0.96 5.43 0.98
357.21 62.21 5.43 0.67
14.46 28.99 5.44 1.08
44.35 -23.86 5.44 0.24
50.08 77.73 5.44 0.21
57.09 23.42 5.44 -0.07
62.59 -6.92 5.44 0.94
78.09 73.95 5.44 -0.11
79.84 -50.61 5.44 0.52
84.96 -32.63 5.44 0.91
93.94 12.55 5.44 0.01
101.56 79.56 5.44 0.53
103.6 -1.13 5.44 0.17
107.85 -0.3 5.44 0.31
118.26 -36.36 5.44 1.16
133.98 11.63 5.44 1.46
134.24 32.91 5.44 0.18
144.3 -53.67 5.44 0.14
161.72 -17.3 5.44 0.11
179.56 -56.32 5.44 -0.06
197.03 -65.31 5.44 -0.03
234.05 -44.4 5.44 1.5
241.58 67.81 5.44 -0.02
244.82 -42.67 5.44 0.1
269.2 -4.08 5.44 1.16
276.73 -48.12 5.44 0.85
303.31 -1.01 5.44 1.43
307.83 49.22 5.44 1.57
346.29 -7.69 5.44 0.31
349.87 48.63 5.44 1.01
9.34 35.4 5.45 0.89
9.79 49.35 5.45 1.64
13.75 -69.53 5.45 1.09
39.7 21.96 5.45 0.17
46.36 25.26 5.45 -0.03
56.2 24.29 5.45 -0.03
60.99 8.2 5.45 0.37
62.32 -16.39 5.45 -0.15
63.7 -62.19 5.45 1.11
70.01 12.2 5.45 -0.12
83.21 -38.51 5.45 1.22
104.14 -79.42 5.45 0.04
104.39 -24.63 5.45 0.39
112.95 17.09 5.45 1.13
126.47 -42.15 5.45 -0.14
129.33 -62.85 5.45 1.01
129.85 -53.44 5.45 -0.13
135.68 24.45 5.45 -0.04
142.52 -51.52 5.45 -0.08
163.43 -2.13 5.45 0.97
182.77 -23.6 5.45 0.06
187.09 -39.04 5.45 -0.07
193.75 -85.12 5.45 0.99
225.75 -32.64 5.45 -0.13
227.82 -55.35 5.45 1.12
238.64 20.31 5.45 1.59
244.18 -53.81 5.45 1.7
273.97 -44.21 5.45 0.96
291.37 -23.96 5.45 1.44
294.45 -4.65 5.45 0.43
317.2 -88.96 5.45 0.28
329.09 -37.25 5.45 0.08
333.58 -27.77 5.45 -0.12
337.47 78.82 5.45 0.09
344.37 20.77 5.45 0.67
13.74 23.63 5.46 1.01
61.09 24.11 5.46 0.81
64.81 50.05 5.46 0.23
69.83 -14.36 5.46 1.05
80.06 41.09 5.46 0.12
82.54 -47.08 5.46 0.61
82.81 3.29 5.46 -0.18
86.48 49.83 5.46 0.03
87.57 -79.36 5.46 -0.08
91.63 -23.11 5.46 0.06
107.58 -27.49 5.46 1
108.35 51.43 5.46 1.64
109.06 -15.59 5.46 0.08
130.33 -78.96 5.46 -0.1
141.78 -71.6 5.46 1.08
142.9 -73.08 5.46 1.56
161.32 -80.47 5.46 0.96
173.09 61.08 5.46 0.52
174.39 -47.75 5.46 1.23
191 -28.32 5.46 1.35
193.83 -42.92 5.46 1.67
204.88 52.92 5.46 0.11
206.91 -50.32 5.46 1.35
211.68 -9.31 5.46 0.35
231.57 34.34 5.46 1.41
231.83 -36.77 5.46 -0.15
243.31 5.02 5.46 1.47
249.09 -42.86 5.46 0.34
253.51 -41.81 5.46 0.18
282.21 -43.68 5.46 0.13
283.72 41.6 5.46 1.03
289.43 23.03 5.46 0.02
290.15 -0.89 5.46 -0.04
292.47 -26.99 5.46 1.12
294.39 -14.3 5.46 0.5
299.31 40.37 5.46 -0.09
324.44 19.32 5.46 0.32
13.17 -24.01 5.47 1.27
44.96 47.22 5.47 0.87
53.04 48.02 5.47 -0.1
67.5 83.34 5.47 0.85
67.66 15.69 5.47 0.26
73.02 63.51 5.47 1.56
73.8 -74.94 5.47 1.52
82.32 25.15 5.47 -0.04
86.86 17.73 5.47 0.3
107.09 15.93 5.47 1.02
118.68 47.56 5.47 1.46
128.65 65.15 5.47 0.21
132.41 -40.32 5.47 0.07
137.4 -8.79 5.47 1
159.36 -58.73 5.47 0.5
165.06 45.53 5.47 1.47
184.71 75.16 5.47 0.05
187.36 24.11 5.47 0.45
187.75 24.57 5.47 0.06
200.16 -52.75 5.47 -0.13
210.59 -27.43 5.47 1.33
222.62 37.27 5.47 1.03
240.08 -16.53 5.47 0.52
259.77 -46.64 5.47 0.76
268.86 26.05 5.47 0.34
272.61 -62 5.47 0.59
273.3 -41.34 5.47 -0.15
275.9 -75.04 5.47 0.04
278.18 -14.87 5.47 2
278.21 30.55 5.47 -0.08
310.08 -33.43 5.47 1.12
313.47 33.44 5.47 1.52
322.19 -69.51 5.47 1.55
336.5 70.77 5.47 1.22
337.16 -39.13 5.47 0.96
36.2 10.61 5.48 -0.1
42.67 -35.68 5.48 1.26
58.17 -5.36 5.48 -0.09
79.42 -13.52 5.48 0.93
95.35 -11.77 5.48 0
116.99 -12.19 5.48 0.48
118.55 -35.88 5.48 -0.17
130.57 -48.1 5.48 -0.17
136.35 48.53 5.48 0.47
174.67 -13.2 5.48 0.52
188.44 -9.45 5.48 -0.04
222.86 59.29 5.48 1.37
224.19 -11.41 5.48 1.49
235.71 52.36 5.48 -0.04
242.71 75.88 5.48 -0.09
244.98 39.71 5.48 0.41
251.7 -39.38 5.48 0.97
252.58 7.25 5.48 0.11
254.3 -33.26 5.48 1.61
311.58 -39.2 5.48 -0.08
313.33 45.18 5.48 1.09
321.05 -12.88 5.48 0.3
321.32 -3.56 5.48 1.45
11.55 -22.52 5.49 0.98
23.23 -36.87 5.49 1.02
26.52 -50.82 5.49 1.61
46.53 79.42 5.49 1.57
49.45 44.02 5.49 -0.06
59.12 35.08 5.49 -0.06
71.9 -16.93 5.49 0.63
87.4 -14.48 5.49 0.87
92.24 -22.43 5.49 -0.01
116.51 -6.77 5.49 1.38
130.58 -53.1 5.49 -0.13
139.17 -8.74 5.49 -0.08
142.48 -26.59 5.49 1.34
154.06 29.31 5.49 0.02
161.61 14.19 5.49 0.91
187.92 -59.42 5.49 0.62
189.78 21.06 5.49 0.98
243.91 -8.37 5.49 0.65
272.01 36.4 5.49 1.16
273.57 -21.71 5.49 1.53
278.47 -24.03 5.49 1.79
286.1 -31.05 5.49 0.03
295.89 -15.47 5.49 0.46
314.23 -9.7 5.49 1.47
334.46 -77.51 5.49 0.31
354.49 18.4 5.49 0.01
356.99 -2.76 5.49 0.94
5.16 -69.62 5.5 -0.05
15.61 -31.55 5.5 0.08
15.7 31.8 5.5 -0.04
21.67 19.24 5.5 1.11
30.74 33.28 5.5 0.03
50.35 -23.64 5.5 0.89
51.08 24.72 5.5 1.19
64.86 21.14 5.5 -0.07
74.1 -5.17 5.5 -0.12
77.03 24.27 5.5 0.03
78.68 5.16 5.5 1.37
83.06 17.06 5.5 0
91.97 -42.15 5.5 0.01
105.81 -59.18 5.5 -0.13
110.09 -52.31 5.5 0.48
149.97 56.81 5.5 1.49
158.8 -39.56 5.5 3.02
161.6 18.89 5.5 1.13
173.74 -49.14 5.5 1.04
204.3 71.24 5.5 1.22
206.48 -12.43 5.5 0.9
233.15 -19.67 5.5 0.2
233.24 -1.19 5.5 1.09
242.47 -33.55 5.5 -0.07
248.58 -70.99 5.5 1.24
248.94 -65.5 5.5 0.95
272.67 3.32 5.5 1.2
295.93 25.77 5.5 0.94
305.51 24.45 5.5 -0.09
321.76 -42.55 5.5 0.39
329.82 -38.4 5.5 1
352.02 -87.48 5.5 1.28
`;const $9=e=>e<1.5?"4mm":e<3?"6-0":"8-0",j9=e=>e<0?"blue-white":e<.6?"white":e<1.2?"gold":"copper",z2=Math.PI/180,I9=G9.trim().split(`
`).map(e=>{const[n,o,t,s]=e.split(" ").map(Number);return{dir:[g0(Math.cos(o*z2)*Math.cos(n*z2)),g0(Math.cos(o*z2)*Math.sin(n*z2)),g0(Math.sin(o*z2))],magnitude:t,bead:`${$9(t)}-${j9(s)}`}}),R9=e=>{const n=new Uint8Array(E1*K1),o=e.trim().split(`
`);if(o.length!==K1)throw new Error(`the Milky Way has ${o.length} rows, not ${K1}`);return o.forEach((t,s)=>{let a=0;for(const[,L,r]of t.matchAll(/([.a-e])(\d*)/g)){const i=r?Number(r):1;n.fill(".abcde".indexOf(L),s*E1+a,s*E1+a+i),a+=i}if(a!==E1)throw new Error(`row ${s} of the Milky Way is ${a} cells, not ${E1}`)}),n};let je;const P9=e=>{if(!je){const n=R9(F9),o=new Uint8Array(n.length);for(let t=0;t<K1;t++)for(let s=0;s<E1;s++)o[t*E1+s]=n[t*E1+(E1-1-s)];je={outside:n,inside:o}}return e?je.outside:je.inside},So=["A","B","C"],Ao=0,T9=1,fo=3,uo=3,f0=180/uo,mo=e=>Math.min(f0-1,Math.floor(Math.acos(e>1?1:e<-1?-1:e)/Math.PI*f0)),Oo=(e,n)=>(Math.atan2(n,e)+Math.PI)/(2*Math.PI),H9=e=>Math.max(1,Math.round(360/uo*Math.sin((e+.5)/f0*Math.PI))),po=(e,n)=>{const o=new Int32Array(f0+1);for(let r=0;r<f0;r++)o[r+1]=o[r]+H9(r);const t=n.map(r=>{const i=mo(e[r*3+2]),c=o[i+1]-o[i];return o[i]+Math.min(c-1,Math.floor(Oo(e[r*3],e[r*3+1])*c))}),s=new Int32Array(o[f0]+1);for(const r of t)s[r+1]++;for(let r=0;r<o[f0];r++)s[r+1]+=s[r];const a=s.slice(),L=new Int32Array(n.length);return n.forEach((r,i)=>L[a[t[i]]++]=r),{band:o,box:s,places:L}},W9=Math.cos(fo*Math.PI/180),N9=(e,{band:n,box:o,places:t},s,a,L,r=W9)=>{let i=-1,c=r;const l=mo(L),h=Oo(s,a);for(let d=Math.max(0,l-1);d<=Math.min(f0-1,l+1);d++){const S=n[d+1]-n[d],u=Math.sin(Math.min(d,f0-1-d)/f0*Math.PI),A=Math.sin(fo*Math.PI/180)/Math.max(u,1e-9),f=A>=1?S:Math.ceil(Math.asin(A)/(2*Math.PI)*S),O=Math.floor(h*S),p=f*2+1>=S;for(let B=p?0:O-f,b=p?S-1:O+f;B<=b;B++){const E=n[d]+(B%S+S)%S;for(let w=o[E];w<o[E+1];w++){const g=t[w],D=e[g*3]*s+e[g*3+1]*a+e[g*3+2]*L;D>c&&(c=D,i=g)}}}return i},U9=({round:e,pieces:n,dir:o},t)=>{const s=new Map,a=[];for(let L=0;L<t.length;L++){if(!t[L])continue;const r=n[e[L]],i=r==="yoke"?"body":r;s.has(i)||s.set(i,[]),s.get(i).push(L),a.push(L)}return{each:[...s.values()].map(L=>po(o,L)),all:po(o,a)}},bo=new WeakMap,_9=(e,n)=>{let o=bo.get(e);return o||bo.set(e,o=U9(e,e.plain)),u9(n)||n.map==="chest"?o.each:[o.all]},J9=(e,n,o=new Uint8Array(e.ids.length))=>{const{dir:t,round:s,edge:a,short:L}=e,r=P4(X4(n)),i=J5(t,r,P9(n.outside),o);let c=0;for(let g=0;g<i.length;g++)s[g]!==s[c]&&(c=g),i[g]=a[g]>=0||L[s[g]]?Ao:i[g]>=n.edge?T9:Ao;const l=_9(e,n),h=[],d=[],S=new Uint8Array(i.length),[u,A,f,O,p,B,b,E,w]=r;for(const{dir:[g,D,k],magnitude:m,bead:y}of I9){if(m>=n.faintest)break;const M=-D;for(const T of l){const v=N9(t,T,u*g+O*M+b*k,A*g+p*M+E*k,f*g+B*M+w*k);v<0||S[v]||(S[v]=1,h.push(v),d.push(y))}}return{yarns:i,at:h,beads:d}},K9={lat:0,lon:-83.8,tilt:0,faintest:5,edge:1,outside:!1},Ie=()=>B1("C","White","304","#f1f1e7"),q9=[d0("deep-space","Deep space",[B1("A","Dark Navy","730","#1e1e24"),B1("B","Aubretia","1300","#55458b"),Ie()]),d0("blue-hour","Blue hour",[B1("A","Gentian","710","#302f4f"),B1("B","Mirage","722","#627691"),Ie()]),d0("aurora","Aurora",[B1("A","Admiral Navy","727","#2a2a3b"),B1("B","Mermaid","688","#327c7f"),Ie()]),d0("nebula","Nebula",[B1("A","Mulberry","598","#312833"),B1("B","Raspberry","1260","#7b3751"),Ie()]),d0("undyed","Undyed",[B1("A","Shetland Black","101","#2d2824"),B1("B","Mogit","107","#a08b73"),B1("C","Natural White","104","#eae5c6")])],Y9={of:"sky",designer:"Sweat Shop, after whichlooklike.space",credit:"The stars and the Milky Way from Olaf Frohn's d3-celestial",slots:So,slotRoles:{A:"the night: the main colour, and the ribbing",B:"the Milky Way",C:"the stars, where they are knitted and not beads"},spareSlots:["C"],rules:{colours:3,float:1/0},colourways:q9,afresh:"The sky is laid afresh on the jumper as it comes out at this tension, each star on the stitch nearest to it.",lay:(e,{knitting:n},o)=>{const t=Z4(n,e,o.id,o),s=J9(t,K9),a=new Array(n.stitches.length).fill(0);return t.ids.forEach((L,r)=>a[L]=So[s.yarns[r]]),{slots:a,beads:new Map(s.at.map((L,r)=>[t.ids[L],s.beads[r]]))}}},D2=e=>ao(Y9,e);var Do=D2({id:"sky-raglan",name:"Night Sky, raglan",story:"The night sky, wrapped once round a jumper as it is seen from the Earth: Orion at the front, his belt level with the underarms, the sky's equator all the way round there, and the Pole Star over the neck. The stars to the fifth magnitude are beads - bigger for a brighter star, and in the star's own colour, from blue-white Rigel to copper Betelgeuse - each slid onto the stitch it falls on, but for the few that fall where there is no jumper. The Milky Way is knitted, in a second yarn, and the constellations embroidered on at the end, star to star in white. Knitted from the neck down as a raglan: the yoke grows at four lines, from the neck to the underarms.",construction:"raglan",neck:"rib"}),Bo=D2({id:"sky-raglan-plain",name:"Night Sky, raglan, plain neck",story:"The night sky, wrapped once round a jumper as it is seen from the Earth: Orion at the front, his belt level with the underarms, the sky's equator all the way round there, and the Pole Star over the neck. The stars to the fifth magnitude are beads - bigger for a brighter star, and in the star's own colour, from blue-white Rigel to copper Betelgeuse - each slid onto the stitch it falls on, but for the few that fall where there is no jumper. The Milky Way is knitted, in a second yarn, and the constellations embroidered on at the end, star to star in white. Knitted from the neck down as a raglan: the yoke grows at four lines, from the neck to the underarms - and its neck is left plain, to roll over a little at its edge.",construction:"raglan",neck:"plain"}),wo=D2({id:"sky-fitted",name:"Night Sky, fitted yoke",story:"The night sky, wrapped once round a jumper as it is seen from the Earth: Orion at the front, his belt level with the underarms, the sky's equator all the way round there, and the Pole Star over the neck. The stars to the fifth magnitude are beads - bigger for a brighter star, and in the star's own colour, from blue-white Rigel to copper Betelgeuse - each slid onto the stitch it falls on, but for the few that fall where there is no jumper. The Milky Way is knitted, in a second yarn, and the constellations embroidered on at the end, star to star in white. Knitted from the neck down with a yoke whose increases go where a body has room for them, over the shoulders and the top of the chest.",construction:"fitted",neck:"rib"}),Co=D2({id:"sky-fitted-plain",name:"Night Sky, fitted yoke, plain neck",story:"The night sky, wrapped once round a jumper as it is seen from the Earth: Orion at the front, his belt level with the underarms, the sky's equator all the way round there, and the Pole Star over the neck. The stars to the fifth magnitude are beads - bigger for a brighter star, and in the star's own colour, from blue-white Rigel to copper Betelgeuse - each slid onto the stitch it falls on, but for the few that fall where there is no jumper. The Milky Way is knitted, in a second yarn, and the constellations embroidered on at the end, star to star in white. Knitted from the neck down with a yoke whose increases go where a body has room for them, over the shoulders and the top of the chest - and its neck is left plain, to roll over a little at its edge.",construction:"fitted",neck:"plain"}),yo=D2({id:"sky-round",name:"Night Sky, round yoke",story:"The night sky, wrapped once round a jumper as it is seen from the Earth: Orion at the front, his belt level with the underarms, the sky's equator all the way round there, and the Pole Star over the neck. The stars to the fifth magnitude are beads - bigger for a brighter star, and in the star's own colour, from blue-white Rigel to copper Betelgeuse - each slid onto the stitch it falls on, but for the few that fall where there is no jumper. The Milky Way is knitted, in a second yarn, and the constellations embroidered on at the end, star to star in white. Knitted from the neck down with a round yoke, which grows evenly all the way round.",construction:"round",neck:"rib"}),go=D2({id:"sky-round-plain",name:"Night Sky, round yoke, plain neck",story:"The night sky, wrapped once round a jumper as it is seen from the Earth: Orion at the front, his belt level with the underarms, the sky's equator all the way round there, and the Pole Star over the neck. The stars to the fifth magnitude are beads - bigger for a brighter star, and in the star's own colour, from blue-white Rigel to copper Betelgeuse - each slid onto the stitch it falls on, but for the few that fall where there is no jumper. The Milky Way is knitted, in a second yarn, and the constellations embroidered on at the end, star to star in white. Knitted from the neck down with a round yoke, which grows evenly all the way round - and its neck is left plain, to roll over a little at its edge.",construction:"round",neck:"plain"});const Eo=[{id:"yoke",label:"Yoke",choices:[{id:"raglan",label:"Raglan",about:"Grows at four lines"},{id:"fitted",label:"Fitted",about:"Grows where a body has room"},{id:"round",label:"Round",about:"Grows evenly all the way round"}]},{id:"neck",label:"Neck",choices:[{id:"ribbed",label:"Ribbed",about:"A band of k1, p1 rib"},{id:"plain",label:"Plain",about:"No ribbing: the edge rolls a little"}]}];n4.id,o4.id,Qn.id,e4.id,I4.id,R4.id,ro.id,Lo.id,io.id,co.id,lo.id,ho.id,Do.id,Bo.id,wo.id,Co.id,yo.id,go.id;const z9=e=>e.symbol==="s2kp"||e.symbol==="sk2p"?3:e.symbol==="k2tog"||e.symbol==="ssk"?2:e.symbol==="m1"?0:1,X9=[Ot,Ft,n4,o4,Qn,e4,I4,R4,ro,Lo,io,co,lo,ho,Do,Bo,wo,Co,yo,go],V9=e=>X9.find(n=>n.id===e),ko=e=>{if("repeat"in e){const n=e.repeat.map(ko).join(", ");return"times"in e?`[${n}] x ${e.times}`:`[${n}] to last ${e.untilRemaining} sts`}return"times"in e?`${e.work}${e.times}`:e.work},e3=e=>{const n=e.map(ko),o=[];for(let t=0;t<n.length;){let s={unit:1,times:1};for(let L=1;L<=4;L++){let r=1;for(;n.slice(t,t+L).every((i,c)=>i===n[t+r*L+c])&&t+(r+1)*L<=n.length;)r++;r>1&&L*r>s.unit*s.times&&(s={unit:L,times:r})}const a=n.slice(t,t+s.unit).join(", ");o.push(s.times>1?`[${a}] x ${s.times}`:a),t+=s.unit*s.times}return o.join(", ")},n3=(e=[])=>e.length===0?"":` Markers: ${e.map(n=>`after ${n.after}, ${n.place?`place ${n.begins?"the new beginning of the round, ":""}for ${n.place}`:`remove the one for ${n.remove}`}`).join("; ")}.`,Z9=e=>"work"in e?`k${e.work}`:"place"in e?`place marker for ${e.place}${e.begins?" (the new beginning of the round)":""}`:"remove"in e?`remove marker for ${e.remove}`:[`${e.wrap?"wrap the next stitch, then ":""}put ${e.count} on hold for ${e.hold}`,...e.thenRemove?[`remove marker for ${e.thenRemove}`]:[],e.marker?`cast on ${e.marker.after}, place marker for ${e.marker.place}${e.marker.begins?" (the new beginning of the round)":""}, cast on ${e.castOn-e.marker.after}`:`cast on ${e.castOn}`,...e.close==="slipPassOver"?["cast on 1 more, slip 1 and pass the cast-on over"]:[]].join(", "),xo=e=>"fabric"in e&&e.fabric?` [${e.fabric}]`:"",Q9=(e,n)=>e.check&&n[e.check]!==void 0?` (${n[e.check]} sts)`:"",ea=(e,n,o)=>{var a,L;const t="slot"in e&&!o?` in ${e.slot}`:"",s=`${Q9(e,n)}${xo(e)}`;switch(e.type){case"castOn":return`Cast on ${e.count}${t}.${s}`;case"join":return"Join to work in the round.";case"needles":return`Change to the ${e.to==="rib"?"ribbing":e.to==="colour"?"colourwork":"main"} needles.`;case"rounds":return`${e.count} round${e.count===1?"":"s"} of ${(e.sequence??["k"]).map(r=>r==="k1tbl"?"k1 tbl":`${r}1`).join(", ")}${t}.${n3(e.markers)}${s}`;case"shaping":return`Shaping round${t}: ${e3(e.ops)}, to ${e.to} sts.${e.borrow?` Begun ${e.borrow} sts early.`:""}${n3(e.markers)}${xo(e)}`;case"chart":return`Chart ${e.chart}, rows ${e.rows[0]}-${e.rows[1]}${e.repeats?`, ${e.repeats} repeats a round`:""}${e.passes&&e.passes>1?`, ${e.passes} times`:""}.${n3(e.markers)}${s}`;case"divide":return`Divide${t&&`,${t}`}: ${e.segments.map(Z9).join(", ")}.${s}`;case"walk":return`Knit on to the new beginning of the round${t&&`,${t}`}.${s}`;case"piece":return`Begin ${e.held}: pick up and knit ${e.before}, knit the held stitches, pick up and knit ${e.after}${t&&`,${t}`}.${s}`;case"bindOff":return`Bind off ${e.sequence?`in pattern, (${e.sequence.map(r=>`${r}1`).join(", ")})`:"knitwise"}${t&&`,${t}`}.${s}`;case"shortRows":return`${{german:"German"}[e.method??"german"]} short rows${t}: ${e.pairs} pairs, the first ${e.first} sts past the beginning of the round, each ${e.extend} further${e.extendLast?`, the last ${e.extendLast} further again`:""}.${(a=e.shaping)!=null&&a.wrong?` Last row back: ${e3(e.shaping.wrong)}.`:""}${(L=e.shaping)!=null&&L.right?` Row to the end of the round: ${e3(e.shaping.right)}.`:""}${s}`}},na=(e,n,o={})=>{var L;const t=e.sizes.find(r=>r.id===n);if(!t)throw new Error(`${e.id}: no size ${n}`);const s=[`${e.name}, size ${t.label}`,`${t.stitchesPer10cm} sts and ${t.roundsPer10cm} rounds to 10cm on ${t.needlesMm}mm needles${t.ribNeedlesMm?`, ribbing on ${t.ribNeedlesMm}mm`:""}${t.colourNeedlesMm?`, colourwork on ${t.colourNeedlesMm}mm`:""}.`,...e.lay?["The yarn of every stitch is on the chart: its picture is laid over the whole jumper, and is not in these rounds."]:[],...((L=e.globe)==null?void 0:L.of)==="sky"?["So are its beads, each of them a star."]:[]],a=t.sections.map(r=>[`${r.label} (${r.piece})`,...r.rounds.map(i=>`  ${ea(i,o,!!e.lay)}`)].join(`
`));return`${[s.join(`
`),...a].join(`

`)}
`},Mo=e=>e.stitchesPer10cm&&e.roundsPer10cm?q2*(e.stitchesPer10cm/e.roundsPer10cm):qs,oa=(e,n)=>{const o=Mo(n),t=o/e.roundHeight;if(t===1)return e;const s=e.stitches.map(a=>a.rise===void 0?a:{...a,rise:a.rise*t});return{...e,stitches:s,roundHeight:o,knitting:{...e.knitting,stitches:s,roundHeight:o}}};class Re{constructor(){c1(this,"stitches",[]);c1(this,"rounds",[]);c1(this,"labels",[]);c1(this,"roundPieces",[]);c1(this,"roundKinds",[]);c1(this,"holds",[]);c1(this,"objective",{rounds:[],kinds:[],pieces:[]});c1(this,"live",[]);c1(this,"holders",new Map);c1(this,"holding",new Map);c1(this,"roundsBegun",0);c1(this,"edges",new Map);c1(this,"piece","");c1(this,"yarn");c1(this,"start",0);c1(this,"beginsAt");c1(this,"walkTo");c1(this,"beginningMarker",Ue);c1(this,"newBeginning");c1(this,"markers",new Set([Ue]));c1(this,"course",[]);c1(this,"coursePiece","");c1(this,"crossed",!1);c1(this,"seamAt");c1(this,"working",!1);c1(this,"made",[]);c1(this,"next",[]);c1(this,"cursor",0);c1(this,"label","");c1(this,"width",2);c1(this,"rise",1.6)}get count(){return this.live.length}get remaining(){return this.end-this.cursor}get end(){return this.walkTo===void 0?this.start+this.live.length:this.start+(this.walkTo-this.start+this.live.length)%this.live.length}held(n){return this.holders.get(n)}get lastId(){return this.stitches.length-1}push(n){const o={id:this.stitches.length,...n};return this.stitches.push(o),o}startPiece(n){return n!==this.piece&&this.closeCourse("part"),this.piece=n,this}closeCourse(n){this.course.length!==0&&(this.objective.rounds.push(this.course),this.objective.kinds.push(n),this.objective.pieces.push(this.coursePiece),this.course=[])}onCourse(n){this.crossed&&(this.closeCourse("round"),this.crossed=!1),this.course.length===0&&(this.coursePiece=this.piece),this.course.push(n)}castOn(n,o,t,s,a){if(this.stitches.length>0)throw new Error("the neck is cast on once, first");this.width=t,this.rise=s,this.push({links:[],type:"castOn",slot:o,piece:this.piece,width:t,rise:s});const L=[];for(let r=0;r<n;r++){const i=this.push({links:r===0?[]:[this.lastId],type:"castOn",slot:o,piece:this.piece,width:t,rise:s});L.push(i.id)}return this.record(L,a,"round"),this.objective.rounds.push([...L]),this.objective.kinds.push("round"),this.objective.pieces.push(this.piece),this.live=L,this.yarn=L[L.length-1],this}join(){var o;const n=this.stitches[((o=this.rounds[0])==null?void 0:o[0])??-1];if(!n)throw new Error("nothing to join: cast on first");return n.links=[this.rounds[0][this.rounds[0].length-1]],this.step("join"),this}changeNeedles(n){return this.step("needles").needles=n,this}step(n){var o;return this.push({links:[],type:n,slot:((o=this.stitches[this.lastId])==null?void 0:o.slot)??"A",piece:this.piece,width:this.width,rise:this.rise})}startRound(n,o,t,s=0){if(this.working)throw new Error(`a round is already in progress: ${this.label}`);if(this.walkTo!==void 0)throw new Error(`${n}: knit on to the new beginning of the round first`);return this.working=!0,this.roundsBegun++,this.made=[],this.next=[],this.crossed=!1,this.seamAt=void 0,this.beginsAt=void 0,this.start===0&&this.closeCourse("round"),this.cursor=this.start-s,this.label=n,this.width=o,this.rise=t,this}take(n){const o=[],t=this.live.length;for(let s=0;s<n;s++){if(t===0||this.cursor>=this.end)throw new Error(`${this.label}: ran out of stitches on the needle`);const a=(this.cursor%t+t)%t;a===0&&this.start!==0&&(this.crossed=!0,this.seamAt=this.next.length),o.push(this.live[a]),this.cursor++}return o}knit(n,o,t){if(!this.working)throw new Error("start a round before knitting into it");const s=this.yarn===void 0?void 0:this.stitches[this.yarn],a=[];let L;for(const r of P1[n].recipe)if(typeof r=="object")a.push(...this.take(r.take));else if(r==="make"||r==="slip"){const i=[...a];te({type:n},s)&&i.push(s.links[0]),this.yarn!==void 0&&i.push(this.yarn),L=this.push({links:i,type:n,slot:o,piece:this.piece,width:this.width,rise:this.rise,...t===void 0?{}:{from:t}}),this.made.push(L.id),this.onCourse(L.id),this.yarn=L.id}else if(r==="passOver"){if((s==null?void 0:s.type)!=="castOn"||this.next[this.next.length-1]!==s.id)throw new Error(`${this.label}: there is no stitch just cast on to pass over`);this.next.pop()}else r==="keep"&&this.next.push(L.id);if(!L)throw new Error(`${this.label}: ${n} is a step, and makes no stitch`);return L}placeMarker(n,o=!1){if(this.markers.has(n))throw new Error(`there is already a marker for ${n}`);if(o){if(!this.working)throw new Error(`${n}: a new beginning of the round is placed part way through a round`);if(this.beginsAt!==void 0)throw new Error(`${n}: this round has a new beginning already`);this.beginsAt=this.next.length,this.newBeginning=n}this.markers.add(n);const t=this.step("marker");return t.marker=n,o&&(t.begins=!0),this}removeMarker(n){if(!this.markers.delete(n))throw new Error(`there is no marker for ${n} to take off`);const o=this.step("marker");return o.marker=n,o.removed=!0,this}walk(n,o,t,s){if(this.walkTo===void 0)throw new Error(`${n}: no new beginning of the round to knit on to`);const a=this.walkTo;for(this.removeMarker(this.beginningMarker),this.beginningMarker=this.newBeginning,this.newBeginning=void 0,this.working=!0,this.made=[],this.next=[],this.crossed=!1,this.seamAt=void 0,this.beginsAt=void 0,this.label=n,this.width=t,this.rise=s,this.start===0&&this.closeCourse("round"),this.cursor=this.start;this.remaining>0;)this.knit("k1",o);this.working=!1;const L=this.live.length,r=[...this.live];return this.next.forEach((i,c)=>r[(this.start+c)%L]=i),this.live=r,this.walkTo=void 0,this.start=a,this.made.length>0&&this.record(this.made,this.label,"round"),this}hold(n,o,t=!1){const s=this.cursor,a=this.holds.find(h=>h.holder===n&&h.resumedAt===void 0),L=this.holding.get(n);let r=!1;if(a){const h=(L==null?void 0:L.round)===this.roundsBegun;if(!(h&&s===L.to))if(h&&L.from===this.start&&s+o===this.end)r=!0;else throw new Error(`${this.label}: the stitches held under ${n} and these are not one block on the needle`)}else if(this.holders.has(n))throw new Error(`there is already a holder called ${n}`);if(o<1)throw new Error(`${this.label}: nothing to hold under ${n}`);const i=this.take(o);let c=0;i.forEach((h,d)=>{const S=this.step("hold");S.links=[h],S.holder=n,t&&d===0&&(S.wrap=!0),c=S.id});const l={at:c,stitches:[...i]};return a?(a.stitches=r?[...i,...a.stitches]:[...a.stitches,...i],a.parts.push(l),this.holders.set(n,a.stitches),this.holding.set(n,r?{...L,from:s}:{...L,to:this.cursor})):(this.holders.set(n,i),this.holding.set(n,{round:this.roundsBegun,from:s,to:this.cursor}),this.holds.push({holder:n,stitches:[...i],parts:[l],heldAt:c})),this}castOnHere(n,o,t,s=!1,a){const L=[];for(let c=0;c<n;c++)(a==null?void 0:a.after)===c&&this.placeMarker(a.name,a.begins),L.push(this.knit("castOn",o).id);a&&a.after>=n&&this.placeMarker(a.name,a.begins),s&&this.knit("castOn",o);const r=[...this.edges.get(t)??[],...L];this.edges.set(t,r);const i=this.holds.find(c=>c.holder===t&&c.resumedAt===void 0);return i&&(i.edge=r),this}resume(n,o){const t=this.holders.get(n);if(!t)throw new Error(`nothing is held under ${n}`);if(this.live.length>0)throw new Error(`${n}: the needles still have stitches on them`);this.holders.delete(n),this.holding.delete(n),this.live=t,this.start=0,this.yarn=void 0;const s=this.step("resume");s.holder=n,s.count=t.length,o!==void 0&&(s.needles=o);const a=this.holds.find(L=>L.holder===n&&L.resumedAt===void 0);return a&&(a.resumedAt=s.id),this}edge(n){const o=this.edges.get(n);if(!o)throw new Error(`no edge was cast on for ${n}`);return o}endRound(){if(!this.working)return this;if(this.cursor!==this.end)throw new Error(`${this.label}: works ${this.cursor-this.start} of the ${this.live.length} stitches on the needle`);this.working=!1;const n=this.start;let o=this.next,t=0,s=this.beginsAt;if(n!==0){if(this.seamAt===void 0)throw new Error(`${this.label}: never came round past the seam`);const a=this.seamAt,L=o.length;o=[...o.slice(a),...o.slice(0,a)],t=(L-a)%Math.max(L,1),s!==void 0&&(s=(s-a+L)%L)}else this.closeCourse("round");return this.live=o,this.start=t,this.walkTo=s,this.beginsAt=void 0,this.made.length>0&&this.record(this.made,this.label,"round"),this}record(n,o,t){this.rounds.push(n),this.labels.push(o),this.roundPieces.push(this.piece),this.roundKinds.push(t)}row(n,o,t,s,a,L,r=[]){if(this.working)throw new Error(`${n}: a round is still in progress`);if(this.start!==0||this.walkTo!==void 0)throw new Error(`${n}: short rows are worked from a beginning of the round at the seam`);this.closeCourse("round");const i=[],c=new Map,l=(h,d)=>{const S=this.push({links:this.yarn===void 0?d:[...d,this.yarn],type:s==="wrong"?L3(h):h,slot:L,piece:this.piece,width:o,rise:t,...s==="wrong"?{wrongSide:!0}:{}});return this.yarn=S.id,i.push(S.id),S};return a.forEach((h,d)=>{const S=this.live[h];if(S===void 0)throw new Error(`${n}: there is no stitch at ${h}`);if(c.has(h))throw new Error(`${n}: works the stitch at ${h} twice`);if(r[d]==="kfb"){const u=l(s==="wrong"?"kbf":"kfb",[S]),A=l("m1",[S]);c.set(h,s==="wrong"?[A.id,u.id]:[u.id,A.id])}else c.set(h,[l("k1",[S]).id])}),this.live=this.live.flatMap((h,d)=>c.get(d)??[h]),this.width=o,this.rise=t,this.record(i,n,s),this.objective.rounds.push([...i]),this.objective.kinds.push(s),this.objective.pieces.push(this.piece),this}turn(){return this.step("turn"),this}static resume(n,o){const t=n.rounds[o-1];if(!t||n.roundKinds[o-1]!=="round")throw new Error(`round ${o} is no whole round to carry on from`);const s=t[t.length-1],a=n.stitches.slice(0,s+1);if(n.holds.some(r=>r.heldAt<=s))throw new Error(`round ${o}: stitches are on hold`);if(a.some(r=>r.begins))throw new Error(`round ${o}: the beginning of the round has been moved`);for(let r=0;r<o;r++){const i=n.knitting.rounds[r];if((i==null?void 0:i.length)!==n.rounds[r].length||i[0]!==n.rounds[r][0])throw new Error(`round ${o}: the rounds before it are not counted from the seam`)}const L=new Re;for(const r of a)L.stitches.push({...r,links:[...r.links]});for(let r=0;r<o;r++)L.rounds.push([...n.rounds[r]]),L.labels.push(n.roundLabels[r]),L.roundPieces.push(n.roundPieces[r]),L.roundKinds.push(n.roundKinds[r]),L.objective.rounds.push([...n.knitting.rounds[r]]),L.objective.kinds.push(n.knitting.roundKinds[r]),L.objective.pieces.push(n.knitting.roundPieces[r]);for(const r of a)r.type!=="marker"||r.marker===void 0||(r.removed?L.markers.delete(r.marker):L.markers.add(r.marker));return L.live=t.filter(r=>!P1[a[r].type].finishes),L.yarn=s,L.piece=n.roundPieces[o-1],L.roundsBegun=o,L.width=a[s].width??L.width,L.rise=a[s].rise??L.rise,L}finish(){if(this.endRound(),this.walkTo!==void 0)throw new Error("the stitches up to a new beginning of the round were never knitted on");if(this.closeCourse("part"),this.holders.size>0)throw new Error(`stitches are still on hold: ${[...this.holders.keys()].join(", ")}`);return{stitches:this.stitches,rounds:this.rounds,roundLabels:this.labels,roundPieces:this.roundPieces,roundKinds:this.roundKinds,holds:this.holds,objective:this.objective}}}const ta=e=>((e==null?void 0:e.colours)??2)>3,vo=e=>{switch(e.symbol){case"purl":return"p1";case"k1tbl":return"k1tbl";case"k2tog":return"k2tog";case"ssk":return"ssk";case"s2kp":return"s2kp";case"sk2p":return"sk2p";case"m1":return"m1";case"kfb":return"kfb";case"kbf":return"kbf";default:return"k1"}},sa=e=>e.reduce((n,o)=>n+z9(o),0),Pe=e=>{if("repeat"in e){const n=e.repeat.reduce((o,t)=>o+Pe(t),0);return"times"in e?n*e.times:n}return e.work==="m1"?0:e.work==="kfb"||e.work==="kbf"||e.work==="pfb"?1:e.work==="k2tog"||e.work==="ssk"?2:e.work==="s2kp"||e.work==="sk2p"?3:e.times},aa=(e,n)=>{const o=[];let t=0;const s=a=>{if("repeat"in a){const L=Pe(a),r="times"in a?a.times:L>0?Math.floor((n-t-a.untilRemaining)/L):0;for(let i=0;i<r;i++)a.repeat.forEach(s);return}if(a.work==="m1"){o.push("m1");return}if(a.work==="kfb"||a.work==="kbf"){o.push(a.work,"m1"),t+=1;return}if(a.work==="pfb")throw new Error("a PFB is worked from the wrong side, in a short row");if(a.work==="k2tog"||a.work==="ssk"||a.work==="s2kp"||a.work==="sk2p"){o.push(a.work),t+=Pe(a);return}for(let L=0;L<a.times;L++)o.push(a.work==="p"?"p1":"k1");t+=a.times};if(e.forEach(s),t!==n)throw new Error(`a shaping round works ${t} stitches, but the needle has ${n}`);return o},Fo=(e,n,o)=>{const[t,s]=o==="wrong"?["p","pfb"]:["k","kfb"],a=[],L=r=>{if("repeat"in r){const i=Pe(r),c="times"in r?r.times:i>0?Math.floor((n-a.length-r.untilRemaining)/i):0;for(let l=0;l<c;l++)r.repeat.forEach(L);return}if(r.work===s){a.push("kfb");return}if(r.work!==t||!("times"in r))throw new Error(`a short row from the ${o} side cannot ${r.work}`);for(let i=0;i<r.times;i++)a.push("k1")};if(e.forEach(L),a.length!==n)throw new Error(`a short row's shaping works ${a.length} stitches, but it has ${n}`);return a},ra=e=>e==="s2kp"?1:0,B2=(e,n,o)=>{var s;if(!o)return{width:q2,rise:n};const t=(s=e.tensions)==null?void 0:s[o];if(t===void 0)throw new Error(`${e.id}: no tension for the fabric "${o}"`);return{width:q2*(t.stitch??1),rise:n*(t.round??1)}},La=(e,n)=>{const o=e.charts.find(t=>t.id===n);if(!o)throw new Error(`${e.id}: no chart ${n}`);return o},Go=(e,n)=>{const o=n?e.sizes.find(t=>t.id===n):e.sizes[Math.floor((e.sizes.length-1)/2)];if(!o)throw new Error(`${e.id}: no size ${n}`);return o},$o=(e,n,o,t)=>{var k;const s=Go(e,n),a=Mo(s),L=o?Re.resume(o.knitted,o.round):new Re,r={...o==null?void 0:o.knitted.checks},i=m=>m==="rib"?s.ribNeedlesMm??s.needlesMm:m==="colour"?s.colourNeedlesMm??s.needlesMm:s.needlesMm;let c=i("rib"),l=(o&&L.stitches[L.stitches.length-1].needles)??c;const h=o?o.knitted.needleChanges.filter(m=>m<o.round):[],d=({place:m,remove:y,begins:M})=>{y!==void 0&&L.removeMarker(y),m!==void 0&&L.placeMarker(m,M)},S=(m,y,M,T,v=[])=>{var $;const{width:F,rise:N}=B2(e,a,M);L.startRound(m,F,N,T??ra(($=y[0])==null?void 0:$.type));const J=R=>v.filter(V=>V.after===R).forEach(d);y.forEach(({type:R,slot:V,spacer:i1},Q)=>{J(Q);const X=L.knit(R,V);i1&&c3(X)}),J(y.length),L.endRound()},u=(m,y)=>{var M,T,v;switch(m.type){case"castOn":{const{width:F,rise:N}=B2(e,a,m.fabric);L.castOn(m.count,m.slot,F,N,`${y} · cast on`);break}case"join":{L.join();break}case"needles":{const F=i(m.to);F!==void 0&&F!==l&&(L.rounds.length>0?(h.push(L.rounds.length),L.changeNeedles(F)):o||(c=F),l=F);break}case"rounds":{const F=m.sequence??["k"],N={k:"k1",p:"p1",k1tbl:"k1tbl"},J=F.every($=>$==="k")?"plain round":`${F.map($=>N[$]).join(", ")} round`;for(let $=0;$<m.count;$++){const R=Array.from({length:L.count},(V,i1)=>({type:N[F[i1%F.length]],slot:m.slot}));S(`${y} · ${J}`,R,m.fabric,void 0,$===0?m.markers:[])}break}case"shaping":{const F=aa(m.ops,L.count);if(S(`${y} · shaping round`,F.map(N=>({type:N,slot:m.slot})),m.fabric,m.borrow,m.markers),L.count!==m.to)throw new Error(`${y}: a shaping round left ${L.count} stitches, but the pattern says ${m.to}`);break}case"chart":{const F=La(e,m.chart),[N,J]=m.rows;for(let $=0;$<(m.passes??1);$++)for(let R=N;R<=J;R++){const V=F.rows[R-1];if(!V)throw new Error(`chart ${F.id} has no row ${R}`);const i1=sa(V),Q=m.repeats??L.count/i1;if(!Number.isInteger(Q)||i1*Q!==L.count)throw new Error(`chart ${F.id} row ${R} is a repeat of ${i1}, which does not go into the ${L.count} stitches on the needle`);const X=[];for(let j=0;j<Q;j++)V.forEach(G=>X.push(G.spacer?{type:vo(G),slot:G.slot,spacer:!0}:{type:vo(G),slot:G.slot}));S(`${F.name??`Chart ${F.id}`}, row ${R}`,X,m.fabric??F.fabric,void 0,$===0&&R===N?m.markers:[])}break}case"walk":{const{width:F,rise:N}=B2(e,a,m.fabric);L.walk(`${y} · to the new beginning of the round`,m.slot,F,N);break}case"divide":{const{width:F,rise:N}=B2(e,a,m.fabric);L.startRound(`${y} · dividing round`,F,N);let J=!1;for(const $ of m.segments)if("work"in $){if($.slots&&$.slots.length!==$.work)throw new Error(`${y}: a stretch of ${$.work} stitches is given ${$.slots.length} yarns`);for(let R=0;R<$.work;R++)L.knit(J&&R===0?"sl1po":"k1",((M=$.slots)==null?void 0:M[R])??m.slot);J=!1}else if("place"in $||"remove"in $)d($);else{if(J)throw new Error(`${y}: a cast-on is closed up to nothing`);L.hold($.hold,$.count,$.wrap),$.thenRemove!==void 0&&L.removeMarker($.thenRemove),L.castOnHere($.castOn,m.slot,$.hold,$.close==="slipPassOver",$.marker&&{after:$.marker.after,name:$.marker.place,begins:$.marker.begins}),J=$.close==="slipPassOver"}if(J)throw new Error(`${y}: a cast-on is closed up to nothing`);L.endRound();break}case"piece":{const F=L.edge(m.held);if(m.before+m.after<F.length)throw new Error(`${y}: picks up ${m.before} + ${m.after} stitches from an edge of ${F.length}`);const N=[...F].reverse(),J=Math.round(F.length*m.after/(m.before+m.after)),$=(X,j,G)=>{if(X.length===0)throw new Error(`${y}: half of the edge has no stitches to pick up from`);const P=Array(j-X.length).fill(G==="first"?X[0]:X[X.length-1]);return G==="first"?[...P,...X]:[...X,...P]},R=$(N.slice(0,J),m.after,"first"),V=$(N.slice(J),m.before,"last");l=i("main"),L.resume(m.held,l);const{width:i1,rise:Q}=B2(e,a,m.fabric);for(L.startRound(`${y} · pick-up round`,i1,Q),V.forEach(X=>L.knit("pickUp",m.slot,X));L.remaining>0;)L.knit("k1",m.slot);R.forEach(X=>L.knit("pickUp",m.slot,X)),L.endRound();break}case"shortRows":{if((m.method??"german")!=="german")throw new Error(`${e.id}: no way to knit ${m.method} short rows yet`);const{width:F,rise:N}=B2(e,a,m.fabric),J=[];for(let X=0;X<m.pairs;X++){const j=X===m.pairs-1&&m.extendLast!==void 0?m.extendLast:m.extend;J.push(X===0?m.first:J[X-1]+j)}const $=J[J.length-1];if(2*$>=L.count)throw new Error(`${y}: short rows ${$} stitches either side need more than ${L.count} stitches`);const R=(X,j,G)=>{const P=L.count,H=[];for(let I=X;I!==j+G;I+=G)H.push((I%P+P)%P);return H};let V=-1,i1=0;for(let X=0;X<m.pairs;X++){const j=J[X]-1,G=-J[X];L.row(`${y} · short row ${X*2+1}, right side`,F,N,"right",R(X===0?0:i1+1,j,1),m.slot),L.turn(),V=j;const P=X===m.pairs-1?(T=m.shaping)==null?void 0:T.wrong:void 0;L.row(`${y} · short row ${X*2+2}, wrong side`,F,N,"wrong",R(V-1,G,-1),m.slot,P?Fo(P,V,"wrong"):[]),L.turn(),i1=G}const Q=R(i1+1,-1,1);L.row(`${y} · short rows, to the end of the round`,F,N,"right",Q,m.slot,(v=m.shaping)!=null&&v.right?Fo(m.shaping.right,Q.length,"right"):[]);break}case"bindOff":{const F=m.sequence??["k"];S(`${y} · bind off`,Array.from({length:L.count},(N,J)=>({type:F[J%F.length]==="p"?"bindOffPurl":"bindOff",slot:m.slot})),m.fabric);break}}m.check&&(r[m.check]=m.type==="bindOff"?L.rounds[L.rounds.length-1].length:L.count)};s.sections.forEach((m,y)=>{L.startPiece(m.piece),m.rounds.forEach((M,T)=>{u(M,m.label),t==null||t(y,T,L.rounds.length)})});const{stitches:A,rounds:f,roundLabels:O,roundPieces:p,roundKinds:B,holds:b,objective:E}=L.finish();let w=c;for(const m of A)m.type==="needles"||m.type==="resume"&&m.needles!==void 0?w=m.needles:w!==void 0&&(m.needles=w);const g={fromSeam:!0,stitches:A,rounds:E.rounds,roundKinds:E.kinds,roundPieces:E.pieces,roundHeight:a},D=(k=e.lay)==null?void 0:k.call(e,{knitting:g},s);D==null||D.slots.forEach((m,y)=>{m&&(A[y].slot=m)});for(const[m,y]of(D==null?void 0:D.beads)??[]){if(T1(A[m]).length===0)throw new Error(`${e.id} ${s.id} has a bead on stitch ${m}, which is worked into nothing`);A[m].bead=y}for(const m of Je(A,f,B,{every:ta(e.rules)}))A[m].catch=!0;return{stitches:A,rounds:f,roundLabels:O,roundPieces:p,roundKinds:B,holds:b,needleChanges:h,checks:r,roundHeight:a,knitting:g}},o3=e=>{const n=V9(e);return n!=null&&n.fitting?{pattern:n,fitting:n.fitting}:void 0},ia=e=>{var n;return((n=o3(e))==null?void 0:n.fitting.options)??[]},ca=(e,n,o)=>{var s,a;const t=(s=o3(e))==null?void 0:s.fitting;return t!=null&&t.startAfter?t.startAfter(n,o):(a=t==null?void 0:t.cutAfter)==null?void 0:a.call(t,n,o)},la=(e,n,o)=>{if(e.rounds.length<o||n.rounds.length<o)return!1;for(let t=0;t<o;t++){if(e.roundKinds[t]!==n.roundKinds[t]||e.roundPieces[t]!==n.roundPieces[t]||e.rounds[t].length!==n.rounds[t].length)return!1;for(let s=0;s<e.rounds[t].length;s++){const[a,L]=[e.stitches[e.rounds[t][s]],n.stitches[n.rounds[t][s]]];if(a.type!==L.type||a.slot!==L.slot||a.bead!==L.bead)return!1}}return!0},ha=(e,n)=>{var B;const o=o3(e.design);if(!o)throw new Error(`${e.design} can't be planned on from part knitted`);const{pattern:t,fitting:s}=o;if(e.knitted&&!s.cutAfter)throw new Error(`${e.design} can only be planned whole, from the cast-on`);const a=Go(t,e.sizeId),L=e.finished??a.finished,r=e.knitted&&e.round!==void 0?{knitted:{...oa(e.knitted,e.tension),checks:{}},round:e.round}:void 0,i=b=>({id:a.id,label:a.label,toFitChestCm:a.toFitChestCm,...a.fits?{fits:a.fits}:{},needlesMm:a.needlesMm,...a.ribNeedlesMm?{ribNeedlesMm:a.ribNeedlesMm}:{},...a.colourNeedlesMm?{colourNeedlesMm:a.colourNeedlesMm}:{},finished:b.finished,...e.tension,sections:b.sections,checks:b.checks}),c=b=>({...t,charts:b.charts,sizes:[i(b)]}),l=(b,E)=>{let w,g,D;try{w=s.plan({finished:L,tension:e.tension,from:b,option:e.option}),D=$o(c(w),a.id,b,(F,N,J)=>{J>=E.round&&(g??(g={section:F,spec:N,left:J-E.round}))})}catch{return}if(!g||!la(D,E.knitted,E.round))return;const{left:k}=g,m=w.sections[g.section].rounds[g.spec];let y;if(k>0)if(m.type==="chart"&&(m.passes??1)===1){const{markers:F,...N}=m;y={...N,rows:[m.rows[1]-k+1,m.rows[1]]}}else if(m.type==="rounds"){const{markers:F,...N}=m;y={...N,count:k}}else return;const M=w.sections.slice(g.section).map((F,N)=>N===0?{...F,rounds:[...y?[y]:[],...F.rounds.slice(g.spec+1)]}:F).filter(F=>F.rounds.length>0),v=[`What is knitted is the beginning of the pattern as it is planned from ${b?"an earlier round":"the cast-on"} at this tension: this is the rest of that pattern.`,...w.notes];return{planned:{...w,sections:M,notes:v},checks:D.checks}};let h;if(r&&s.consistent&&s.cutAfter){const b=new Set;for(let w=s.cutAfter(r.knitted,1);w!==void 0&&w<r.round;w=s.cutAfter(r.knitted,w+1))b.add(w);for(const w of e.earlier??[])Number.isInteger(w)&&w>=1&&w<r.round&&((B=s.startAfter)==null?void 0:B.call(s,r.knitted,w))===w&&b.add(w);const E=[void 0,...[...b].sort((w,g)=>w-g).map(w=>({knitted:r.knitted,round:w}))];for(const w of E)if(h=l(w,r))break}const d=(h==null?void 0:h.planned)??s.plan({finished:L,tension:e.tension,from:r,option:e.option}),S=c(d),u=S.sizes[0],A=d.sections.reduce((b,E)=>b+E.rounds.length,0);let f=0;const O=$o(S,u.id,r,()=>n==null?void 0:n(++f/A)),p=h?{...O,checks:h.checks}:O;return{knitted:p,...r?{round:r.round}:{},tension:e.tension,finished:d.finished,notes:d.notes,...d.placement?{placement:d.placement}:{},written:na(S,u.id,p.checks)}},E0=self;let X2;E0.onmessage=async({data:{design:e,sizeId:n,knitted:o,progress:t=0,tension:s,round:a,option:L,earlier:r,bottomUp:i}})=>{if(i&&o)return E0.postMessage({cannot:"A sweater knitted from the bottom up can only be recalculated before it is cast on."});let c;if(o){const S=a??o.rounds.findIndex(u=>u[u.length-1]>=t)+1;if(c=ca(e,o,Math.max(1,S)),a!==void 0&&c!==a&&(c=void 0),c===void 0)return E0.postMessage({cannot:"The rest of this pattern can't be worked out again from where you are: it is too late in the knitting, or this design can't be."})}const l=ia(e).map(S=>S.id);if(L!==void 0&&!l.includes(L))return E0.postMessage({cannot:"This pattern can't be worked out that way: the design no longer has it."});const h=L!==void 0?[L]:o&&l.length>0?l:[void 0];let d=0;for(const[S,u]of h.entries())try{let A=0;const f=o?void 0:JSON.stringify([e,n,s.stitchesPer10cm,s.roundsPer10cm,u]),O=f!==void 0&&(X2==null?void 0:X2.of)===f?X2:void 0,p=(O==null?void 0:O.fitted)??ha({design:e,sizeId:n,knitted:o,round:c,tension:s,option:u,...r?{earlier:r}:{}},E=>{const w=(S+E)/h.length;w-A>=.01&&E0.postMessage({progress:A=w})}),B=(O==null?void 0:O.planned)??await i3(p.knitted,e,n);f!==void 0&&(X2={of:f,fitted:p,planned:B});let b=B;if(i){const E=ot(p.knitted);E.twins.from=B.edition,b=await i3(E,e,n)}E0.postMessage({fitted:{file:b,...i?{twin:B}:{},...c===void 0?{}:{round:c},tension:s,finished:p.finished,notes:p.notes,written:i?"":p.written,...u?{option:u}:{},...p.placement?{placement:p.placement}:{}}}),d++}catch(A){const f=A instanceof Error?A.message:String(A),O=o?`The rest could not be worked out: ${f}.`:`${f.charAt(0).toUpperCase()}${f.slice(1)}.`;if(u===void 0||d===0&&S===h.length-1)return E0.postMessage({cannot:O});E0.postMessage({cannot:O,option:u})}E0.postMessage({done:!0})}})();
