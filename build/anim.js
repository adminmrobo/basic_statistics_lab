/* 개념 애니메이션 8편. 물건(items)의 자리를 장면(steps)마다 바꾸면 화면이 이어서 움직인다. */
(function(){
"use strict";
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var C={y:"#f0b632",yl:"#a35c00",b:"#7ea6f0",bl:"#1e55c8",g:"#4aa56c",gl:"#13733a",r:"#e0706b",rl:"#c9302c",m:"#dfe5ec",ml:"#8e9aa7",k:"#2b2f45"};
function rep(n,f){var a=[];for(var i=0;i<n;i++)a.push(f(i));return a}
function dot(id,c,r,t){return {id:id,t:"c",r:r||11,f:C[c],s:C[c+"l"],x:t}}
function box(id,w,h,c,o){return {id:id,t:"r",w:w,h:h,f:c?C[c]:"none",s:c?C[c+"l"]:C.k,o:o}}
function txt(id,s,z,c){return {id:id,t:"t",x:s,z:z||18,f:c?C[c]:C.k}}
/* 자리: [x, y, 투명도, 가로배율, 세로배율] */
var S={
many:function(){var it=[txt("la","앞면",18),txt("lb","뒷면",18),box("ba",60,1,"y"),box("bb",60,1,"m"),box("half",420,2,"r"),txt("ht","절반",15,"rl"),txt("na","",22),txt("nb","",22),txt("n","",22)].concat(rep(10,function(i){return dot("c"+i,i<7?"y":"m",12)}));
  var base=function(o){var p={la:[230,275],lb:[410,275],half:[320,150,o.h?1:0],ht:[560,155,o.h?1:0]};for(var i=0;i<10;i++)p["c"+i]=o.c?o.c(i):[i<7?230:410,250,0];p.ba=[230,250-(o.a||0)/2,o.a?1:0,1,o.a||1];p.bb=[410,250-(o.b||0)/2,o.b?1:0,1,o.b||1];p.na=[230,250-(o.a||0)-16,o.a?1:0];p.nb=[410,250-(o.b||0)-16,o.b?1:0];p.n=[70,40];return p};
  return {it:it,st:[
   {c:"동전을 10번 던진 기록이에요. 노랑이 앞면, 회색이 뒷면이에요.",p:base({c:function(i){return [140+i*40,50]}}),tx:{n:"10번"}},
   {c:"앞면 7번, 뒷면 3번. 겨우 10번이라 한쪽으로 많이 치우쳤어요.",p:base({c:function(i){return i<7?[230,240-i*25]:[410,240-(i-7)*25]}}),tx:{n:"10번"}},
   {c:"같은 10번을 비율로 그리면 70%와 30%. 절반에서 멀리 떨어져 있어요.",p:base({a:140,b:60,h:1}),tx:{n:"10번",na:"70%",nb:"30%"}},
   {c:"100번까지 늘렸어요. 54%와 46%. 절반에 가까워졌어요.",p:base({a:108,b:92,h:1}),tx:{n:"100번",na:"54%",nb:"46%"}},
   {c:"1,000번이면 50.8%와 49.2%. 처음 10번의 치우침은 이제 거의 티가 나지 않아요. (예시 기록)",p:base({a:101.6,b:98.4,h:1}),tx:{n:"1,000번",na:"50.8%",nb:"49.2%"}}]}},
cases:function(){var it=[txt("s","시작",18),txt("h1","첫째 동전",15),txt("h2","둘째 동전",15),txt("r","",22,"gl"),box("hl",300,96,"g",.25)],X={a:[260,90],b:[260,210],aa:[430,50],ab:[430,120],ba:[430,180],bb:[430,250]};
  var ln=[["l1",80,150,240,92],["l2",80,150,240,208],["l3",282,88,408,52],["l4",282,92,408,118],["l5",282,208,408,182],["l6",282,212,408,248]];ln.forEach(function(l){it.push({id:l[0],t:"l",c:l.slice(1)})});
  [["a",1],["b",0],["aa",1],["ab",0],["ba",1],["bb",0]].forEach(function(c){it.push(dot(c[0],c[1]?"y":"m",20,c[1]?"앞":"뒤"))});
  [["t1","앞·앞",50],["t2","앞·뒤",120],["t3","뒤·앞",180],["t4","뒤·뒤",250]].forEach(function(t){it.push(txt(t[0],t[1],18))});
  function P(k){var p={s:[55,156],h1:[260,24,k>0],h2:[430,18,k>1],r:[320,292,k>2],hl:[470,150,k>3?1:0]};["l1","l2"].forEach(function(l){p[l]=[0,0,k>0?1:0]});["l3","l4","l5","l6"].forEach(function(l){p[l]=[0,0,k>1?1:0]});
   ["a","b"].forEach(function(c){p[c]=k>0?X[c]:[70,150,0]});["aa","ab"].forEach(function(c){p[c]=k>1?X[c]:[260,90,0]});["ba","bb"].forEach(function(c){p[c]=k>1?X[c]:[260,210,0]});[50,120,180,250].forEach(function(y,i){p["t"+(i+1)]=[520,y+6,k>2?(k>3&&(i===0||i===3)?.25:1):0]});if(k>3){p.aa=[430,50,.25];p.bb=[430,250,.25]}return p}
  return {it:it,st:[{c:"동전 두 개를 차례로 던져요.",p:P(0)},{c:"첫째 동전에서 길이 두 갈래로 나뉘어요.",p:P(1)},{c:"갈래마다 둘째 동전이 또 두 갈래로 나뉘어요.",p:P(2)},{c:"끝에 닿은 길은 모두 네 개예요. 세 개가 아니에요.",p:P(3),tx:{r:"모든 경우 4가지"}},{c:"‘앞면 하나, 뒷면 하나’에는 길이 두 개나 들어 있어요. 그래서 2 ÷ 4예요.",p:P(4),tx:{r:"2 ÷ 4 = 1/2"}}]}},
overlap:function(){var it=[txt("la","커피 60명",18,"bl"),txt("lb","빵 40명",18,"yl"),txt("m","",24),txt("u","동그라미 하나 = 5명",14)];
  rep(12,function(i){it.push(dot("a"+i,i<7?"b":"g",13))});rep(8,function(i){it.push(dot("b"+i,i<5?"g":"y",13))});
  function P(k){var p={la:[90,72,k<4?1:0],lb:[90,172,k<4?1:0],m:[320,262],u:[545,24]};rep(12,function(i){p["a"+i]=k<4?[170+i*34,66]:[70+i*35,120]});rep(8,function(i){var h=[170+i*34,166];p["b"+i]=k<2?h:i<5?(k===2?[170+(7+i)*34,112]:k===3?[170+(7+i)*34,66]:[70+(7+i)*35,120]):k===2||k===3?h:[70+(12+i-5)*35,120]});if(k>=3)rep(5,function(i){p["b"+i][2]=0});return p}
  return {it:it,st:[{c:"커피를 산 60명이 한 줄, 빵을 산 40명이 한 줄로 섰어요. 초록은 둘 다 산 사람이에요.",p:P(0),tx:{m:""}},{c:"그냥 더하면 100명. 그런데 초록 사람이 두 줄에 다 서 있어요.",p:P(1),tx:{m:"60 + 40 = 100?"}},{c:"아래 줄의 초록 25명이 위 줄의 자기 자리로 올라가요. 같은 사람이니까요.",p:P(2),tx:{m:"같은 사람 25명"}},{c:"한 사람은 한 번만! 두 번 센 25명을 뺐어요.",p:P(3),tx:{m:"100 − 25"}},{c:"한 줄로 모으면 75명이에요.",p:P(4),tx:{m:"60 + 40 − 25 = 75명"}}]}},
narrow:function(){var it=[txt("la","회원",18),txt("lb","비회원",18),txt("m","",24),txt("u","동그라미 하나 = 5명 · 노랑 = 쿠폰 씀",14)];it.push(box("fr",400,60,null));
  rep(10,function(i){it.push(dot("a"+i,i<6?"y":"m",15))});rep(10,function(i){it.push(dot("b"+i,i<2?"y":"m",15))});
  function P(k){var p={la:[90,92,k===2?.25:1],lb:[90,172,k===1?.2:1],m:[330,250],u:[480,24],fr:k===0?[330,126,1,1,2.4]:k===1?[330,86]:[256,126,1,.57,2.4]};rep(10,function(i){p["a"+i]=[160+i*38,86,k===2&&i>5?.15:1];p["b"+i]=[160+i*38,166,k===1||(k===2&&i>1)?.15:1]});return p}
  return {it:it,st:[{c:"손님은 모두 100명, 쿠폰을 쓴 사람은 40명이에요.",p:P(0),tx:{m:"40 ÷ 100 = 40%"}},{c:"“회원이래요.” 비회원은 흐려지고 테두리가 회원 50명으로 줄어들어요.",p:P(1),tx:{m:"30 ÷ 50 = 60%"}},{c:"이번엔 “쿠폰을 썼대요.” 테두리가 쿠폰 쓴 40명 쪽으로 옮겨 가요.",p:P(2),tx:{m:"30 ÷ 40 = 75%"}},{c:"세는 사람은 똑같이 회원이면서 쿠폰을 쓴 30명이에요. 테두리, 곧 나누는 수만 달라졌어요.",p:P(2),tx:{m:"30 ÷ 50 과 30 ÷ 40"}}]}},
area:function(){var it=[box("all",300,200,"m",.5),box("v",120,200,"r",.55),box("h",120,66.667,"r"),txt("la","첫 공이 빨강 4/10",16,"rl"),txt("lh","그중 둘째도 빨강 3/9",16,"rl"),txt("m","",22)];
  function P(k){return {all:[230,130],v:[140,130,k>0?1:0,k>0?1:.02,1],h:[140,63.3,k>1?1:0,1,k>1?1:.02],la:[140,252,k>0?1:0],lh:[500,68,k>1?1:0],m:[500,150]}}
  return {it:it,st:[{c:"네모 하나가 ‘일어날 수 있는 모든 일’이에요. 넓이가 1이에요.",p:P(0),tx:{m:"전체 = 1"}},{c:"첫 공이 빨강인 몫을 칠해요. 왼쪽 4/10이에요.",p:P(1),tx:{m:"4/10"}},{c:"둘째 공은 칠한 곳 안에서만 봐요. 그중 위쪽 3/9을 더 진하게 칠해요.",p:P(2),tx:{m:"4/10 × 3/9"}},{c:"진한 곳이 ‘둘 다 빨강’이에요. 몫의 몫이라 곱했고, 처음보다 작아졌어요.",p:P(2),tx:{m:"= 12/90 ≈ 13%"}}]}},
flow:function(){var it=[box("fa",150,84,"b",.35),box("fb",150,84,"y",.4),txt("ta","가 공장 600개",16),txt("tb","나 공장 400개",16),box("bx",150,190,null),txt("tx","불량 모으는 상자",15),txt("m","",24)];rep(12,function(i){it.push(dot("a"+i,"b",7))});rep(20,function(i){it.push(dot("b"+i,"y",7))});
  function P(k){var p={fa:[110,75],fb:[110,195],ta:[110,24],tb:[110,256],bx:[530,135],tx:[530,24],m:[320,140]};rep(12,function(i){p["a"+i]=k<1?[110,75,0]:k<2?[62+i%6*19,65+Math.floor(i/6)*20]:[475+i%6*22,60+Math.floor(i/6)*24]});rep(20,function(i){p["b"+i]=k<1?[110,195,0]:k<3?[53+i%7*19,175+Math.floor(i/7)*20]:[475+i%6*22,112+Math.floor(i/6)*24]});return p}
  return {it:it,st:[{c:"가 공장은 600개, 나 공장은 400개를 만들어요.",p:P(0),tx:{m:""}},{c:"가 공장의 2%는 12개, 나 공장의 5%는 20개. 동그라미가 불량품이에요.",p:P(1),tx:{m:""}},{c:"가 공장의 불량 12개가 상자로 들어가요.",p:P(2),tx:{m:"12"}},{c:"나 공장의 불량 20개도 들어가요.",p:P(3),tx:{m:"12 + 20"}},{c:"부품 1,000개 중 불량은 모두 32개예요.",p:P(3),tx:{m:"32 ÷ 1,000"}}]}},
ring:function(){var it=[box("fa",66,48,"r",.4),box("fb",190,210,"m",.6),txt("ta","위조 100장",15,"rl"),txt("tb","진짜 9,900장",15),box("bx",190,176,null),txt("tx","울린 지폐만",16),txt("m","",22),txt("u","동그라미 하나 = 울린 지폐 15장",14)];rep(6,function(i){it.push(dot("a"+i,"r",9))});rep(33,function(i){it.push(dot("b"+i,"y",9))});
  function P(k){var p={fa:[70,70],fb:[250,150],ta:[70,34],tb:[250,34],bx:[510,140,k>1?1:.15],tx:[510,42,k>1?1:.15],m:[510,258],u:[150,286,k>0?1:0]};rep(6,function(i){p["a"+i]=k<1?[70,70,0]:k<2?[52+i%3*18,62+Math.floor(i/3)*18]:[437+i%7*24,80+Math.floor(i/7)*24]});rep(33,function(i){var j=i+6;p["b"+i]=k<1?[250,150,0]:k<2?[178+i%7*24,95+Math.floor(i/7)*26]:[437+j%7*24,80+Math.floor(j/7)*24]});return p}
  return {it:it,st:[{c:"위조는 100장뿐이고, 진짜는 9,900장이나 돼요.",p:P(0),tx:{m:""}},{c:"삐! 위조 90장이 울렸어요. 그런데 진짜도 495장이나 잘못 울렸어요.",p:P(1),tx:{m:""}},{c:"울린 지폐만 한곳에 모아요.",p:P(2),tx:{m:""}},{c:"빨강은 39개 중 6개. 울린 지폐 대부분이 진짜 돈이었어요.",p:P(2),tx:{m:"6 ÷ 39 ≈ 15.4%"}}]}},
level:function(){var it=[txt("m","",22),txt("u","동전 하나 = 500원 · 손님 10명",14),{id:"ln",t:"l",c:[60,0,580,0],s:C.rl,d:1}],H=[0,10,0,0,5,0,0,5,0,0],id=[];rep(10,function(i){it.push(txt("p"+i,(i+1)+"",15));rep(H[i],function(j){var n="c"+id.length;id.push([i,j]);it.push({id:n,t:"r",w:40,h:15,f:C.y,s:C.yl})})});
  function P(k){var p={m:[320,40],u:[320,292],ln:[0,232-30+7,k>1?1:0]};rep(10,function(i){p["p"+i]=[80+i*53,268]});id.forEach(function(q,n){p["c"+n]=k===0?[80+q[0]*53,-30,0]:k===1?[80+q[0]*53,240-q[1]*17]:[80+(n%10)*53,240-Math.floor(n/10)*17]});return p}
  return {it:it,st:[{c:"이번에는 손님 10명이 뽑기를 해요. 받는 돈은 제각각이에요.",p:P(0),tx:{m:""}},{c:"한 명은 5,000원, 두 명은 2,500원, 일곱 명은 꽝이에요.",p:P(1),tx:{m:"모두 10,000원"}},{c:"동전을 모두에게 고르게 나눠 봐요.",p:P(2),tx:{m:"10,000 ÷ 10"}},{c:"한 명당 1,000원. 실제로 1,000원을 받은 사람은 없지만, 이것이 평균이에요.",p:P(2),tx:{m:"한 명당 1,000원"}}]}}
};
var NS="http://www.w3.org/2000/svg";
function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)if(a[k]!=null)e.setAttribute(k,a[k]);return e}
[].forEach.call(document.querySelectorAll(".anim"),function(A){
  var sc=S[A.dataset.a](),svg=A.querySelector("svg"),cap=A.querySelector(".acap"),G={},T={},cur=0,tm=null,auto=false,pb=A.querySelector(".aplay"),dt=A.querySelector(".adots");
  sc.it.forEach(function(o,i){var g=el("g",{}),e;
    if(o.t==="c"){e=el("circle",{r:o.r,fill:o.f,stroke:o.s,"stroke-width":1.5})}
    else if(o.t==="r"){e=el("rect",{x:-o.w/2,y:-o.h/2,width:o.w,height:o.h,rx:o.h>10?4:0,fill:o.f,"fill-opacity":o.o,stroke:o.s,"stroke-width":o.f==="none"?3:1.5,"vector-effect":"non-scaling-stroke"})}
    else if(o.t==="l"){e=el("line",{x1:o.c[0],y1:o.c[1],x2:o.c[2],y2:o.c[3],stroke:o.s||"#8e9aa7","stroke-width":2.5,"stroke-dasharray":o.d?"7 5":null})}
    else{e=el("text",{"font-size":o.z,"font-weight":700,"text-anchor":"middle",fill:o.f});e.textContent=o.x;T[o.id]=e}
    g.appendChild(e);if(o.t==="c"&&o.x){var t=el("text",{"font-size":15,"font-weight":700,"text-anchor":"middle",y:5,fill:C.k});t.textContent=o.x;g.appendChild(t)}
    g.style.transitionDelay=/^[abc]\d+$/.test(o.id)?(+o.id.slice(1)%12)*35+"ms":"0ms";svg.appendChild(g);G[o.id]=g});
  sc.st.forEach(function(_,i){var b=document.createElement("button");b.type="button";b.setAttribute("aria-label",(i+1)+"번째 장면");b.onclick=function(){stop();show(i)};dt.appendChild(b)});
  function show(i){cur=i;var s=sc.st[i];for(var k in s.p){var v=s.p[k],g=G[k],o=v[2]===undefined?1:+v[2];g.style.transform="translate("+v[0]+"px,"+v[1]+"px) scale("+(v[3]||1)+","+(v[4]||1)+")";g.style.opacity=o}
    for(var t in s.tx||{})T[t].textContent=s.tx[t];cap.textContent=(i+1)+"/"+sc.st.length+"  "+s.c;[].forEach.call(dt.children,function(b,j){if(j===i)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});A.dataset.step=i;
    A.querySelector(".aprev").disabled=i===0;A.querySelector(".anext").disabled=i===sc.st.length-1}
  function stop(){clearTimeout(tm);tm=null;pb.textContent=cur===sc.st.length-1?"↺ 처음부터 보기":"▶ 재생"}
  function next(){tm=setTimeout(function(){if(cur<sc.st.length-1){show(cur+1);if(cur<sc.st.length-1)next();else stop()}},Math.max(3200,sc.st[cur].c.length*95))}
  function play(){if(cur===sc.st.length-1)show(0);pb.textContent="❚❚ 멈춤";next()}
  pb.onclick=function(){auto=true;tm?stop():play()};
  A.querySelector(".aprev").onclick=function(){auto=true;show(Math.max(0,cur-1));stop()};A.querySelector(".anext").onclick=function(){auto=true;show(Math.min(sc.st.length-1,cur+1));stop()};
  A._show=show;A._n=sc.st.length;show(0);stop();void svg.getBoundingClientRect();A.classList.add("rdy");
  if(!reduce&&window.IntersectionObserver)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!auto){auto=true;play()}else if(!e.isIntersecting&&tm)stop()})},{threshold:.7}).observe(A);
});
})();
