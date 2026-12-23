(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var PRE=document.body.dataset.pre||"";
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var R=rng(20261223);
function pc(x,d){return (x*100).toFixed(d==null?1:d).replace(/\.0+$/,"")+"%"}
function won(x){return Math.round(x).toLocaleString("ko-KR")+"원"}
function gcd(a,b){return b?gcd(b,a%b):a}
function fr(a,b){if(!b)return "계산할 수 없음";var g=gcd(a,b)||1;return a+"/"+b+(g>1&&a?" = "+a/g+"/"+b/g:"")}
function num(b,s,c){return '<div'+(c?' class="hit"':'')+'><b>'+b+'</b><span>'+s+'</span></div>'}
function rep(n,f){var s="";for(var i=0;i<n;i++)s+=f(i);return s}
function sl(k,name,min,max,step,v,u){return '<label><span>'+name+'</span><input type="range" data-k="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" aria-label="'+name+'"><b data-v="'+k+'" data-u="'+(u||"")+'">'+v+(u||"")+'</b></label>'}
function btn(k,v,t,on){return '<button type="button" class="bt" data-b="'+k+'" data-val="'+v+'"'+(on==null?'':' aria-pressed="'+!!on+'"')+'>'+t+'</button>'}
function soft(o,ow,od){var ni=$$(".tr i",o);if(ni.length&&ow.length===ni.length){var w=ni.map(function(i){return i.style.width});ni.forEach(function(i,k){i.style.width=ow[k]});void o.offsetWidth;ni.forEach(function(i,k){i.style.width=w[k]})}
  var nd=$$(".dots i",o);if(od.length===nd.length)nd.forEach(function(i,k){if(i.className!==od[k])i.classList.add("pop")})}
/* 많은 횟수는 나눠 돌려 선이 자라는 모습을 보여 준다 */
function grow(el,s,n,f){if(s.tid){clearInterval(s.tid);f(s.left);s.left=0;s.tid=0}if(reduce||n<10){f(n);return}var st=Math.min(n,40),d=Math.floor(n/st),k=1;f(d);s.left=n-d;s.tid=setInterval(function(){k++;var t=Math.floor(n*k/st);f(t-d);s.left=n-t;d=t;if(k>=st){clearInterval(s.tid);s.tid=0}el._go()},30)}
function halt(s){clearInterval(s.tid);s.tid=0;s.left=0}
/* 조작판 공통: 상태 s, 그리기 draw */
function make(el,html,s,draw,on){
  var b=$(".wb",el);b.innerHTML=html+'<div class="wo" aria-live="polite"></div>';
  var o=$(".wo",b);el._s=s;
  function go(){$$("[data-v]",b).forEach(function(x){x.textContent=s[x.dataset.v]+x.dataset.u});$$("[data-b]",b).forEach(function(x){if(x.hasAttribute("aria-pressed"))x.setAttribute("aria-pressed",String(s[x.dataset.b])===x.dataset.val)});var ow=$$(".tr i",o).map(function(i){return i.style.width}),od=$$(".dots i",o).map(function(i){return i.className.replace(" pop","")});o.innerHTML=draw(s);if(!reduce)soft(o,ow,od);el.dispatchEvent(new CustomEvent("st",{detail:s,bubbles:true}))}
  b.addEventListener("input",function(e){var k=e.target.dataset.k;if(!k)return;s[k]=+e.target.value;s.touched=1;if(on)on(k,s[k],s);$$("input[data-k]",b).forEach(function(i){if(+i.value!==s[i.dataset.k])i.value=s[i.dataset.k]});go()});
  b.addEventListener("click",function(e){var t=e.target.closest("[data-b]");if(!t||!b.contains(t))return;var k=t.dataset.b,v=t.dataset.val;s.touched=1;if(t.hasAttribute("aria-pressed"))s[k]=isNaN(+v)?v:+v;if(on)on(k,v,s);go()});
  el._go=go;go();
}
/* 비율이 변하는 그래프: pts=[[횟수,값]] */
function chart(pts,target,ymax,fmt,name){
  var W=640,H=230,L=64,B=34,T=14,Rr=16,max=Math.max(10,pts.length?pts[pts.length-1][0]:10),lx=function(n){return L+(W-L-Rr)*Math.log(Math.max(1,n))/Math.log(max)},ly=function(v){return T+(H-T-B)*(1-Math.min(v,ymax)/ymax)};
  var g="";[0,.5,1].forEach(function(f){var y=T+(H-T-B)*(1-f);g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y+'" y2="'+y+'" stroke="#e3e8ee"/><text x="'+(L-8)+'" y="'+(y+5)+'" font-size="14" text-anchor="end">'+fmt(ymax*f)+'</text>'});
  for(var n=1;n<=max;n*=10)g+='<text x="'+lx(n)+'" y="'+(H-10)+'" font-size="14" text-anchor="'+(n>=max?"end":"middle")+'">'+n.toLocaleString()+'번</text>';
  g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+ly(target)+'" y2="'+ly(target)+'" stroke="#c9302c" stroke-width="2" stroke-dasharray="7 5"/>';
  if(pts.length)g+='<polyline fill="none" stroke="#13733a" stroke-width="2.5" points="'+pts.map(function(p){return lx(p[0]).toFixed(1)+","+ly(p[1]).toFixed(1)}).join(" ")+'"/><circle cx="'+lx(pts[pts.length-1][0])+'" cy="'+ly(pts[pts.length-1][1])+'" r="5" fill="#13733a"/>';
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+name+'">'+g+'</svg><div class="lg"><span style="color:#c9302c">- - 계산한 값</span><span style="color:#13733a">— 해 본 결과</span></div>';
}
function dotsHtml(cls){return '<div class="dots" aria-hidden="true">'+cls.map(function(c){return '<i class="'+c+'"></i>'}).join("")+'</div>'}
function coin(h){return '<span class="cn'+(h?"":" t")+'">'+(h?"앞":"뒤")+'</span>'}
function die(n,k){var P={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];return '<button type="button" class="die" data-b="'+k+'" data-n="'+n+'" data-val="'+n+'" aria-label="주사위 눈 '+n+'">'+rep(9,function(i){return '<i'+(P.indexOf(i)>=0?' class="p"':'')+'></i>'})+'</button>'}
var W={
share:function(el,o){make(el,'<div class="wrow">'+sl("k","당첨 공의 수",0,10,1,o.k,"개")+'</div>',{k:o.k},function(s){
  return '<div class="balls" aria-hidden="true">'+rep(10,function(i){return '<i class="'+(i<s.k?"y":"")+'"></i>'})+'</div><p class="lg"><span>공 10개 중 노란 공이 당첨이에요. 아래는 100번 뽑았을 때의 예상이에요.</span></p>'+dotsHtml(Array.apply(null,Array(100)).map(function(_,i){return i<s.k*10?"on":""}))+
  '<div class="wnums">'+num(fr(s.k,10),"분수로")+num((s.k/10).toFixed(1),"소수로")+num(s.k*10+"%","퍼센트로")+num(s.k?"약 "+s.k*10+"번":"0번","100번 뽑으면",1)+'</div><div class="wout">'+(s.k===0?"확률 0 — 당첨 공이 없으니 나올 수 없어요. 확률은 이보다 작아질 수 없어요.":s.k===10?"확률 1 — 전부 당첨이라 반드시 나와요. 확률은 이보다 커질 수 없어요.":"확률은 늘 0과 1 사이에 있어요.")+'</div>'})},
onedie:function(el,o){make(el,'<div class="wrow">'+rep(6,function(i){return die(i+1,"f")})+'</div>',{f:0,set:o.set.slice()},function(s){
  $$(".die",el).forEach(function(d){d.setAttribute("aria-pressed","x");d.setAttribute("aria-pressed",s.set.indexOf(+d.dataset.n)>=0)});var k=s.set.length;
  return '<div class="wnums">'+num(k+"개","내가 고른 눈")+num("6개","모든 눈")+num(fr(k,6),"확률",1)+num(pc(k/6),"퍼센트로")+'</div><div class="wout">고른 눈: '+(k?s.set.slice().sort().join(", "):"없음")+' → 여섯 눈이 똑같이 잘 나오니 <b>고른 개수 ÷ 6</b>이에요.</div>'},
  function(k,v,s){var i=s.set.indexOf(+v);if(i>=0)s.set.splice(i,1);else s.set.push(+v)})},
freq:function(el,o){var s={i:o.i||0,n:0,h:0,pts:[]};make(el,'<div class="wrow">'+o.items.map(function(t,i){return btn("i",i,t[0],i===s.i)}).join("")+'</div><div class="wrow">'+[1,10,100,1000].map(function(n){return btn("run",n,"+"+n.toLocaleString()+"번")}).join("")+btn("reset",1,"처음부터")+'</div>',s,function(s){var t=o.items[s.i];
  return chart(s.pts,t[1],1,function(v){return Math.round(v*100)+"%"},"해 본 횟수에 따른 비율 그래프")+'<div class="wnums">'+num(s.n.toLocaleString()+"번","지금까지 해 본 횟수")+num(s.h.toLocaleString()+"번",t[2])+num(s.n?pc(s.h/s.n):"–","해 본 비율",1)+num(pc(t[1]),"계산한 확률")+'</div><div class="wout">'+(!s.n?"단추를 눌러 직접 해 보세요. 먼저 +1번을 몇 번 눌러 보면 비율이 크게 출렁여요.":s.n<100?"아직 횟수가 적어 비율이 크게 흔들려요. 더 눌러 볼까요?":"계산한 값과의 차이는 "+(Math.abs(s.h/s.n-t[1])*100).toFixed(1)+"%p예요. 횟수가 늘수록 대체로 줄어들어요.")+'</div>'},
  function(k,v,s){if(k==="i"||k==="reset"){halt(s);s.n=s.h=0;s.pts=[];return}grow(el,s,+v,function(m){for(var j=0;j<m&&s.n<200000;j++){s.n++;if(R()<o.items[s.i][1])s.h++;if(s.n<20||s.n%Math.ceil(s.n/40)===0)s.pts.push([s.n,s.h/s.n])}s.pts.push([s.n,s.h/s.n])})})},
coins:function(el,o){make(el,'<div class="wrow">'+[1,2,3,4].map(function(n){return btn("n",n,"동전 "+n+"개",n===o.n)}).join("")+'</div><div class="wrow">'+sl("h","앞면 개수",0,o.n,1,o.h,"개")+'</div>',{n:o.n,h:o.h},function(s){
  $("input[data-k=h]",el).max=s.n;var N=1<<s.n,c=0,x="";for(var i=0;i<N;i++){var a=[];for(var j=s.n-1;j>=0;j--)a.push(i>>j&1^1);var k=a.reduce(function(p,q){return p+q},0),y=k===s.h;c+=y;x+='<div class="'+(y?"on":"")+'">'+a.map(coin).join("")+'</div>'}
  return '<div class="cases">'+x+'</div><div class="wnums">'+num(N+"가지","모든 경우 (2를 "+s.n+"번 곱함)")+num(c+"가지","앞면이 "+s.h+"개인 경우")+num(fr(c,N),"확률",1)+num(pc(c/N,2),"퍼센트로")+'</div>'},function(k,v,s){if(s.h>s.n)s.h=s.n})},
two:function(el,o){make(el,'<div class="wrow">'+sl("sum","두 눈의 합",2,12,1,o.sum,"")+(o.cond?btn("c",0,"조건 없음",!o.c)+btn("c",o.cond,"첫 주사위가 "+o.cond+"일 때",o.c):"")+'</div>',{sum:o.sum,c:o.c||0},function(s){
  var h='<span></span>'+rep(6,function(i){return '<span class="hd">'+(i+1)+'</span>'}),k=0,t=0;for(var a=1;a<7;a++){h+='<span class="hd">'+a+'</span>';for(var b=1;b<7;b++){var i=!s.c||a===s.c,y=i&&a+b===s.sum;t+=i;k+=y;h+='<span class="c'+(y?" on":i?"":" off")+'">'+(a+b)+'</span>'}}
  return '<p class="lg" style="margin:0 0 6px"><span>왼쪽 숫자 = 첫 주사위, 위쪽 숫자 = 둘째 주사위, 안의 숫자 = 합</span></p><div class="g36">'+h+'</div><div class="wnums">'+num(t+"가지",s.c?"조건에 맞는 경우":"모든 경우 6 × 6")+num(k+"가지","합이 "+s.sum+"인 경우")+num(fr(k,t),"확률",1)+num(pc(k/t),"퍼센트로")+'</div>'})},
line3:function(el){var A=[["sia","시아"],["moa","모아"],["asst","하루"]],PP=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];make(el,'<div class="wrow">'+btn("w",0,"시아",1)+btn("w",1,"모아",0)+btn("w",2,"하루",0)+'</div><div class="wrow">'+btn("q",0,"맨 앞",0)+btn("q",1,"가운데",1)+btn("q",2,"맨 뒤",0)+btn("q","end","앞이나 뒤 끝",0)+'</div>',{w:0,q:1},function(s){var k=0;
  var h=PP.map(function(p){var i=p.indexOf(s.w),y=s.q==="end"?i!==1:i===s.q;k+=y;return '<div class="'+(y?"on":"")+'">'+p.map(function(x){return '<img src="'+PRE+'assets/chars/'+A[x][0]+'_e13.webp" alt="'+A[x][1]+'">'}).join("")+'</div>'}).join("");
  return '<div class="cases">'+h+'</div><div class="wnums">'+num("6가지","모든 줄서기 3 × 2 × 1")+num(k+"가지","조건에 맞는 줄")+num(fr(k,6),"확률",1)+num(pc(k/6),"퍼센트로")+'</div>'})},
dots:function(el,o){var s={A:o.A,B:o.B,AB:o.AB};function fix(){s.AB=Math.min(s.AB,s.A,s.B);s.AB=Math.max(s.AB,s.A+s.B-100,0)}
  make(el,'<div class="wrow">'+sl("A",o.a,0,100,5,s.A,"명")+sl("B",o.b,0,100,5,s.B,"명")+sl("AB","둘 다",0,100,5,s.AB,"명")+'</div>',s,function(s){var c=[],u=s.A+s.B-s.AB;for(var i=0;i<100;i++)c.push(i<s.A-s.AB?"a":i<s.A?"ab":i<u?"b":"");
  var out;if(o.mode==="indep"){var x=s.A*s.B/1e4,y=s.AB/100;out='<div class="wnums">'+num(pc(x),"두 확률을 곱하면")+num(pc(y),"실제로 둘 다")+num(s.B?pc(s.AB/s.B):"–",o.b+" 중 "+o.a+" 비율")+num(pc(s.A/100),"전체 중 "+o.a+" 비율")+'</div><div class="wout"><b class="big">'+(s.AB===0&&s.A&&s.B?"함께 일어나지 않음":Math.abs(x-y)<1e-9?"서로 영향 없음 (독립)":"서로 관련 있음")+'</b><br>'+(s.AB===0&&s.A&&s.B?"한쪽을 알면 다른 쪽은 확실히 아니에요. 그러니 '영향 없음'과는 정반대예요.":Math.abs(x-y)<1e-9?"곱한 값과 실제 값이 같아요. "+o.b+"를 골랐다는 사실을 알아도 "+o.a+"의 비율은 그대로예요.":"곱한 값과 실제 값이 달라요. 한쪽을 알면 다른 쪽의 확률이 바뀌어요.")+'</div>'}
  else out='<div class="wnums">'+num(s.A+s.B+"명","그냥 더하면")+num("−"+s.AB+"명","두 번 센 사람")+num(u+"명","하나라도 산 사람",1)+num(100-u+"명","아무것도 안 산 사람")+'</div><div class="wout">'+s.A+" + "+s.B+" − "+s.AB+" = <b class='big'>"+u+"</b>명 → 확률 "+(u/100).toFixed(2)+(s.A+s.B>100?" <span class='bad'>그냥 더하면 "+(s.A+s.B)+"%로 100%를 넘어요!</span>":"")+'</div>';
  return dotsHtml(c)+'<p class="lg"><span><i class="a"></i>'+o.a+'만</span><span><i class="ab"></i>둘 다</span><span><i class="b"></i>'+o.b+'만</span><span><i></i>둘 다 아님</span></p>'+out},fix)},
least:function(el,o){make(el,'<div class="wrow">'+sl("p","한 번의 당첨 확률",5,50,5,o.p,"%")+sl("n","뽑는 횟수",1,30,1,o.n,"번")+'</div>',{p:o.p,n:o.n},function(s){var q=Math.pow(1-s.p/100,s.n);
  return '<div class="bar"><span>적어도 한 번</span><div class="tr"><i class="ok" style="width:'+(1-q)*100+'%"></i></div><span>전부 꽝</span><div class="tr"><i class="r" style="width:'+q*100+'%"></i></div></div><div class="wnums">'+num(pc(1-s.p/100,0),"한 번 꽝일 확률")+num(pc(q),s.n+"번 모두 꽝")+num(pc(1-q),"적어도 한 번 당첨",1)+num(s.p*s.n+"%","그냥 곱하면 (틀린 값)")+'</div><div class="wout">1 − '+(1-s.p/100).toFixed(2)+'을 '+s.n+'번 곱한 값 = 1 − '+q.toFixed(4)+' = <b class="big">'+(1-q).toFixed(4)+'</b></div>'})},
way:function(el,o){make(el,'<div class="wrow">'+btn("c","all","조건 없음",1)+btn("c","r0",o.r[0]+"만 보기",0)+btn("c","r1",o.r[1]+"만 보기",0)+btn("c","c0",o.c[0]+"만 보기",0)+'</div>',{c:"all"},function(s){var v=o.v,rt=[v[0][0]+v[0][1],v[1][0]+v[1][1]],ct=[v[0][0]+v[1][0],v[0][1]+v[1][1]],N=rt[0]+rt[1],i=function(a,b){return s.c==="all"||s.c==="r"+a||s.c==="c"+b};
  var top,den,txt,k=[-1,-1];if(s.c==="all"){top=ct[0];den=N;txt="전체 중 "+o.c[0]}else if(s.c[0]==="r"){var r=+s.c[1];top=v[r][0];den=rt[r];k=[r,0];txt=o.r[r]+" 중 "+o.c[0]}else{top=v[0][0];den=ct[0];k=[0,0];txt=o.c[0]+" 중 "+o.r[0]}
  function td(a,b){var on=s.c==="all"?b===0:(a===k[0]&&b===k[1]);return '<td class="'+(on?"on":i(a,b)?"":"off")+'">'+v[a][b]+'</td>'}
  return '<div style="overflow-x:auto"><table class="tb2"><tr><th></th><th>'+o.c[0]+'</th><th>'+o.c[1]+'</th><th>합계</th></tr>'+[0,1].map(function(a){return '<tr><th>'+o.r[a]+'</th>'+td(a,0)+td(a,1)+'<td class="'+(s.c==="r"+a?"den":s.c==="all"?"":"off")+'">'+rt[a]+'</td></tr>'}).join("")+'<tr><th>합계</th><td class="'+(s.c==="c0"?"den":s.c==="all"?"on":"off")+'">'+ct[0]+'</td><td class="'+(s.c==="all"?"":"off")+'">'+ct[1]+'</td><td class="'+(s.c==="all"?"den":"off")+'">'+N+'</td></tr></table></div><div class="wout">'+txt+' = '+top+' ÷ '+den+' = <b class="big">'+pc(top/den)+'</b><br>주황 테두리가 <b>나누는 수(아래)</b>, 초록이 <b>세는 수(위)</b>예요. 조건이 바뀌면 나누는 수가 바뀌어요.</div>'})},
boxes:function(el){make(el,'<div class="wrow">'+btn("c",0,"아무것도 모름",1)+btn("c",1,"왼쪽 상자는 케이크",0)+btn("c",2,"적어도 하나는 케이크",0)+'</div>',{c:0},function(s){var C=[[1,1],[1,0],[0,1],[0,0]],t=0,k=0;var h=C.map(function(a){var i=s.c===0||(s.c===1?a[0]:a[0]||a[1]),y=i&&a[0]&&a[1];t+=!!i;k+=!!y;return '<div class="'+(y?"on":i?"":"off")+'">'+a.map(function(x){return '<span class="bx" title="'+(x?"케이크":"빈 상자")+'">'+(x?"🍰":"📦")+'</span>'}).join("")+'</div>'}).join("");
  return '<div class="cases">'+h+'</div><p class="lg"><span>🍰 케이크 상자 · 📦 빈 상자. 네 경우는 똑같이 잘 나와요.</span></p><div class="wnums">'+num(t+"가지","남은 경우")+num(k+"가지","둘 다 케이크")+num(fr(k,t),"둘 다 케이크일 확률",1)+num(pc(k/t),"퍼센트로")+'</div>'})},
bag:function(el,o){make(el,'<div class="wrow">'+sl("r","빨간 공",1,9,1,o.r,"개")+sl("b","파란 공",1,9,1,o.b,"개")+'</div><div class="wrow">'+btn("back",0,"꺼내고 안 넣기",!o.back)+btn("back",1,"꺼냈다가 다시 넣기",o.back)+btn("go",1,"두 개 뽑기 1,000번 해 보기")+'</div>',{r:o.r,b:o.b,back:o.back||0,sim:null},function(s){var N=s.r+s.b,r2=s.back?s.r:s.r-1,N2=s.back?N:N-1,p=s.r/N*r2/N2;
  return '<div class="balls" aria-hidden="true">'+rep(s.r,function(){return '<i style="background:#e58a86;border-color:#c9302c"></i>'})+rep(s.b,function(){return '<i style="background:#7ea6f0;border-color:#1e55c8"></i>'})+'</div><div class="wnums">'+num(s.r+"/"+N,"첫 공이 빨강")+num(r2+"/"+N2,"첫 공이 빨강일 때 둘째도 빨강")+num(pc(p),"둘 다 빨강 = 곱하기",1)+num(s.sim==null?"–":pc(s.sim/1000),"1,000번 해 본 비율")+'</div><div class="wout">'+s.r+"/"+N+" × "+r2+"/"+N2+" = "+fr(s.r*r2,N*N2)+'<br>'+(s.back?"다시 넣으면 둘째 확률이 그대로예요 → 서로 영향 없음":"안 넣으면 빨간 공도, 전체도 하나씩 줄어요 → 앞의 결과가 영향을 줌")+'</div>'},
  function(k,v,s){if(k!=="go"){s.sim=null;return}var c=0;for(var i=0;i<1000;i++){var N=s.r+s.b;if(R()*N<s.r&&R()*(s.back?N:N-1)<(s.back?s.r:s.r-1))c++}s.sim=c})},
streak:function(el){make(el,'<div class="wrow">'+[2,3,4,5].map(function(k){return btn("k",k,"앞면 "+k+"번 연속 뒤",k===3)}).join("")+btn("go",1,"동전 10,000번 던지기")+'</div>',{k:3,seq:null},function(s){if(!s.seq)return '<div class="wout">단추를 누르면 동전을 10,000번 던지고, 앞면이 '+s.k+'번 이어진 순간만 골라 <b>그다음</b>에 무엇이 나왔는지 세요.</div>';
  var run=0,h=0,t=0;s.seq.forEach(function(x){if(run>=s.k){x?h++:t++}run=x?run+1:0});
  return '<div class="sq" aria-hidden="true">'+s.seq.slice(0,40).map(function(x){return '<i class="'+(x?"h":"")+'"></i>'}).join("")+'</div><p class="lg"><span>처음 40번의 기록 (노랑 = 앞면, 회색 = 뒷면)</span></p><div class="wnums">'+num((h+t).toLocaleString()+"번","앞면 "+s.k+"번 연속이 나온 순간")+num(h+"번","그다음이 또 앞면")+num(t+"번","그다음이 뒷면")+num(pc(h/(h+t)),"그다음 앞면 비율",1)+'</div><div class="wout">연속으로 나온 뒤에도 대략 반반이에요. 동전은 앞의 결과를 기억하지 못해요.</div>'},
  function(k,v,s){if(k==="go"){s.seq=[];for(var i=0;i<10000;i++)s.seq.push(R()<.5?1:0)}})},
mix:function(el,o){var n=o.w.length,s={};o.w.forEach(function(w,i){s["w"+i]=w;s["r"+i]=o.r[i]});var T=o.total;
  var c='<div class="wrow">'+sl("w0",o.n[0]+" 비중",0,100,5,o.w[0],"%")+(n===3?sl("w1",o.n[1]+" 비중",0,100,5,o.w[1],"%"):"")+'</div><div class="wrow">'+o.r.map(function(r,i){return sl("r"+i,o.n[i]+" "+o.bad+"률",0,o.max,o.step||1,r,"%")}).join("")+'</div>'+(o.post?'<div class="wrow">'+btn("v",0,"전체 "+o.bad+"률",!o.v)+btn("v",1,"거꾸로: 어디서 왔을까?",o.v)+'</div>':'');s.v=o.v||0;
  make(el,c,s,function(s){if(n===3)s.w2=100-s.w0-s.w1;else s.w1=100-s.w0;var tot=0,h="",x=[];for(var i=0;i<n;i++){var q=T*s["w"+i]/100,b=q*s["r"+i]/100;x.push(b);tot+=b;h+='<span>'+o.n[i]+'</span><div class="tr"><i class="r" style="width:'+q/T*s["r"+i]+'%"></i><i class="g" style="width:'+(q/T*100-q/T*s["r"+i])+'%"></i></div><small>'+q.toLocaleString()+o.unit+' 중 '+o.bad+' '+(+b.toFixed(1)).toLocaleString()+o.unit+'</small>'}
  s.tot=tot;s.post=x.map(function(b){return tot?b/tot:0});
  var av=0;for(i=0;i<n;i++)av+=s["r"+i]/n;
  var res=s.v?'<div class="bar"><span>'+o.bad+'만 모으면</span><div class="tr">'+x.map(function(b,i){return '<i class="'+["a","b","ok"][i]+'" style="width:'+(tot?b/tot*100:0)+'%"></i>'}).join("")+'</div></div><div class="wnums">'+x.map(function(b,i){return num(tot?pc(b/tot):"–",o.bad+"이 "+o.n[i]+"에서 왔을 확률",1)}).join("")+'</div><div class="wout">'+x.map(function(b){return +b.toFixed(1)}).join(" : ")+' 의 비율이에요. 전체 '+T.toLocaleString()+o.unit+'가 아니라 <b>'+o.bad+' '+(+tot.toFixed(1))+o.unit+'</b>만 놓고 나눠요.</div>':
  '<div class="wnums">'+num((+tot.toFixed(1)).toLocaleString()+o.unit,o.bad+" 합계")+num(pc(tot/T,2),"전체 "+o.bad+"률",1)+num(pc(av/100,2),"그냥 평균 (틀리기 쉬운 값)")+'</div><div class="wout">'+x.map(function(b,i){return "("+s["w"+i]+"% × "+s["r"+i]+"%)"}).join(" + ")+' = <b class="big">'+pc(tot/T,2)+'</b></div>';
  return '<div class="bar">'+h+'</div><p class="lg"><span><i class="r"></i>'+o.bad+'</span><span><i></i>나머지</span></p>'+res},
  function(k,v,s){if(n===3){if(k==="w0")s.w1=Math.min(s.w1,100-s.w0);if(k==="w1")s.w0=Math.min(s.w0,100-s.w1)}})},
screen:function(el,o){make(el,'<div class="wrow">'+sl("base","위조지폐 비율",1,50,1,o.base,"%")+sl("hit","위조에 울릴 확률",50,99,1,o.hit,"%")+sl("fa","진짜에 잘못 울릴 확률",1,30,1,o.fa,"%")+'</div><div class="wrow">'+btn("k",1,"삐 소리 1번",1)+btn("k",2,"2번 연속 울림",0)+btn("k",3,"3번 연속 울림",0)+'</div>',{base:o.base,hit:o.hit,fa:o.fa,k:1},function(s){var a=100*s.base,b=1e4-a,x=a*Math.pow(s.hit/100,s.k),y=b*Math.pow(s.fa/100,s.k),p=x/(x+y),f=function(v){return (v<10?+v.toFixed(1):Math.round(v)).toLocaleString()};s.p=p;
  return '<div class="bar"><span>위조 '+a.toLocaleString()+'장</span><div class="tr"><i class="r" style="width:'+x/a*100+'%"></i></div><small>이 중 '+f(x)+'장이 울림</small><span>진짜 '+b.toLocaleString()+'장</span><div class="tr"><i class="b" style="width:'+y/b*100+'%"></i></div><small>이 중 '+f(y)+'장이 잘못 울림</small></div><div class="bar"><span>울린 지폐만</span><div class="tr"><i class="r" style="width:'+p*100+'%"></i><i class="b" style="width:'+(1-p)*100+'%"></i></div></div><p class="lg"><span><i class="r"></i>진짜로 위조</span><span><i class="b"></i>잘못 울린 진짜 지폐</span></p><div class="wnums">'+num(f(x+y)+"장","울린 지폐 (10,000장 중)")+num(pc(p),"울렸을 때 위조일 확률",1)+num(s.base+"%","울리기 전 위조일 확률")+'</div><div class="wout">'+f(x)+' ÷ ('+f(x)+' + '+f(y)+') = <b class="big">'+pc(p)+'</b>'+(s.k>1?"<br>여러 번 검사가 서로 영향을 주지 않는다고 보고 계산했어요.":"")+'</div>'})},
ledger:function(el,o){var s={v1:o.v1,p1:o.p1,v2:o.v2,p2:o.p2,n:0,sum:0,pts:[],last:""};make(el,'<div class="wrow">'+sl("p1","1등 확률",0,20,1,s.p1,"%")+sl("v1","1등 경품값",1000,20000,1000,s.v1,"원")+'</div><div class="wrow">'+sl("p2","2등 확률",0,50,5,s.p2,"%")+sl("v2","2등 경품값",0,3000,500,s.v2,"원")+'</div><div class="wrow">'+[1,10,100,1000].map(function(n){return btn("run",n,"손님 +"+n.toLocaleString()+"명")}).join("")+btn("reset",1,"처음부터")+'</div>',s,function(s){var ev=(s.p1*s.v1+s.p2*s.v2)/100;s.ev=ev;var ym=Math.max(500,Math.ceil(ev*3/500)*500);
  return chart(s.pts,ev,ym,function(v){return Math.round(v).toLocaleString()},"손님 한 명당 평균 경품값 그래프")+'<div class="wnums">'+num(s.n.toLocaleString()+"명","뽑은 손님")+num(s.last||"–","마지막 손님")+num(s.n?won(s.sum/s.n):"–","한 명당 평균 (해 본 값)")+num(won(ev),"기댓값 (계산한 값)",1)+'</div><div class="wout">'+s.p1+'% × '+won(s.v1)+' + '+s.p2+'% × '+won(s.v2)+' + 나머지 × 0원 = <b class="big">'+won(ev)+'</b></div>'},
  function(k,v,s){if(k!=="run"){halt(s);s.n=s.sum=0;s.pts=[];s.last="";return}grow(el,s,+v,function(m){for(var j=0;j<m&&s.n<200000;j++){var u=R()*100,g=u<s.p1?s.v1:u<s.p1+s.p2?s.v2:0;s.last=g?won(g)+" 당첨":"꽝";s.n++;s.sum+=g;if(s.n<20||s.n%Math.ceil(s.n/40)===0)s.pts.push([s.n,s.sum/s.n])}s.pts.push([s.n,s.sum/s.n])})})},
decide:function(el,o){make(el,'<div class="wrow">'+sl("p","비 올 확률",0,100,5,o.p,"%")+'</div>',{p:o.p},function(s){var e=o.sun*(1-s.p/100)+o.rain*s.p/100;s.e=e;
  var W=640,H=230,L=64,T=14,B=34,X=function(p){return L+(W-L-16)*p/100},Y=function(v){return T+(H-T-B)*(o.sun-v)/(o.sun-o.rain)};
  return '<svg viewBox="0 0 640 230" role="img" aria-label="비 올 확률에 따른 평균 이익">'+[o.sun,o.safe,0,o.rain].map(function(v){return '<line x1="64" x2="624" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#e3e8ee"/><text x="56" y="'+(Y(v)+5)+'" font-size="14" text-anchor="end">'+(v?v+'만':'0')+'</text>'}).join("")+[0,25,50,75,100].map(function(p){return '<text x="'+X(p)+'" y="222" font-size="14" text-anchor="'+(p===100?"end":"middle")+'">'+p+'%</text>'}).join("")+'<line x1="64" x2="624" y1="'+Y(o.safe)+'" y2="'+Y(o.safe)+'" stroke="#1e55c8" stroke-width="3"/><line x1="64" x2="624" y1="'+Y(o.sun)+'" y2="'+Y(o.rain)+'" stroke="#a35c00" stroke-width="3"/><circle cx="'+X(s.p)+'" cy="'+Y(e)+'" r="7" fill="#a35c00"/><circle cx="'+X(s.p)+'" cy="'+Y(o.safe)+'" r="7" fill="#1e55c8"/></svg><div class="lg"><span style="color:#a35c00">— 야외 판매 평균</span><span style="color:#1e55c8">— 실내 판매</span></div><div class="wnums">'+num((+e.toFixed(1))+"만 원","야외 판매의 평균 이익",e>o.safe)+num(o.safe+"만 원","실내 판매 (날씨와 무관)",e<o.safe)+'</div><div class="wout">'+(100-s.p)+'% × '+o.sun+'만 + '+s.p+'% × ('+o.rain+'만) = <b class="big">'+(+e.toFixed(1))+'만 원</b><br>'+(e>o.safe?"평균만 보면 야외가 커요. 다만 비가 오면 "+Math.abs(o.rain)+"만 원을 잃는다는 점은 따로 살펴야 해요.":"평균만 봐도 실내가 나아요.")+'</div>'})}
};
$$(".wg[data-w]").forEach(function(el){W[el.dataset.w](el,JSON.parse(el.dataset.o||"{}"))});
/* 퀴즈 → 돌림판 → 벌칙 */
var tally={x1:0,x2:0,x3:0};
var GM={x1:["🪙","던지기","몇 번 나올지 맞히기"],x2:["🖍️","그리기","그림으로 맞히기"],x3:["🎤","말하기","초파리에게 말로 설명하기"]};
var HOST={robo:{x1:"삐빅! 던지기다. 몇 번 나올지 먼저 맞혀 봐!",x2:"삐빅! 그리기다. 말은 됐고, 그림으로 보여 줘!",x3:"삐빅! 말하기다. 심사는 초파리 연구원!"},fly:{x1:"이번 진행은 나야. 주판봇, 몇 번 나올지 맞혀 봐!",x2:"이번 진행은 나야. 주판봇, 그림으로 보여 줘!",x3:"이번 진행도 심사도 나야. 쉽게 말해 봐, 주판봇!"}},host="robo",HN={robo:"주판봇",fly:"초파리 연구원"};
function face(img,k){img.src=PRE+"assets/chars/"+k+".webp"}
var DRAWN={x3:"moa"};              /* 게임 그림에 나온 수강생. 다른 사람이면 얼굴 그림으로 대신한다 */
function see(e,where){e.scrollIntoView({behavior:reduce?"auto":"smooth",block:where||"center"})}
function sayHtml(w,k,n,t){return '<div class="say" data-who="'+w+'"><img class="who" src="'+PRE+'assets/chars/'+w+'_'+k+'.webp" alt=""><div class="bub"><div class="name">'+n+'</div><p>'+t+'</p></div></div>'}
/* 벌칙 이벤트 화면: 벌칙 상자를 온 화면 무대로 바꾼다. 상자는 제자리에 있고 맨 위층에 띄우기만 한다 */
var evNow=null;
function spriteImg(k){return '<img src="'+PRE+'assets/chars/'+k+'.webp" alt="">'}
function raise(box,label){
  box.classList.add("ev");box.classList.remove("gaming","over");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label",label);
  if(box.showPopover){box.setAttribute("popover","manual");box.showPopover()}
  document.documentElement.style.overflow="hidden";box.scrollTop=0;evNow=box;
}
function makeStage(box){
  if(!$(".evbar",box)){
    box.insertAdjacentHTML("afterbegin",'<div class="evbar"><b></b><button type="button" class="bt evx">✕ 수업으로 돌아가기</button></div>');
    $(".pt",box).insertAdjacentHTML("afterend",'<div class="evcast">'+["x1","x2","x3"].map(function(x,i){return '<span data-x="'+x+'">'+spriteImg(x+"_e01")+x.toUpperCase()+'<small>'+["🌿 쓴맛","🥴 이상한 맛","🌶️ 매운맛"][i]+'</small></span>'}).join("")+'</div><p class="evst"></p><div class="evfly"></div>');
    box.insertAdjacentHTML("beforeend",'<div class="evcut" hidden></div>');
    $(".evx",box).onclick=function(){closeEvent()};
  }
}
function openEvent(box,who,name,head,f,next){
  if(evNow===box){if(next)next();return}
  if(evNow)closeEvent();
  makeStage(box);
  $(".evbar b",box).textContent="🎡 벌칙 이벤트 · "+name;if(box.closest(".free-pen"))$(".evx",box).textContent="✕ 그만하기";
  $(".evfly",box).innerHTML=sayHtml("fly","e16","초파리 연구원",["온다, 온다. 내가 제일 기다린 시간이야.","누가 걸려도 재미있겠는걸? 확률은 셋 다 1/3이라며.","나는 구경만 할게. 아, 말하기가 나오면 심사는 내 몫이지."][Math.floor(Math.random()*3)]);
  $$(".evcast span",box).forEach(function(x){x.classList.toggle("win",FX[f.k].indexOf(x.dataset.x)>=0)});
  $(".evst",box).innerHTML="이기면 <b>🏆 승리</b>, 지면 <b>"+ffName(f)+"</b>";
  raise(box,"벌칙 이벤트 — "+name);
  cut(box,'<p class="evh">'+head+'</p><p class="evs">벌칙 이벤트 시작</p><div class="evrow">'+spriteImg("x1_e01")+spriteImg("x2_e01")+spriteImg("x3_e01")+'</div><div class="evme">'+spriteImg(who+"_e24")+'</div><p class="evt">'+name+', 무대로!</p><p class="exm">지면 '+ffName(f)+'</p>',2300,function(){if(next)next();else $(".spin",box).focus({preventScroll:true})});
}
function closeEvent(quiet){
  var box=evNow;if(!box)return;evNow=null;
  if(box.hidePopover&&box.hasAttribute("popover")){box.hidePopover();box.removeAttribute("popover")}
  box.classList.remove("ev","gaming","over");["role","aria-modal","aria-label"].forEach(function(a){box.removeAttribute(a)});var c=$(".evcut",box);c.hidden=true;c.innerHTML="";$$(".confetti",box).forEach(function(x){x.remove()});
  document.documentElement.style.overflow="";if(quiet===true)return;$(".spin",box).focus({preventScroll:true});
  var h=box.closest(".show");if(h&&!h.classList.contains("free-pen"))see(h.classList.contains("lost")&&$(".exp",h)||box,"center");
}
/* 온 화면 컷: 잠깐 보여 주고 넘어간다. 누르면 바로 넘어간다 */
function cut(box,html,ms,cb){
  var c=$(".evcut",box),end=false,done=function(){if(end)return;end=true;clearTimeout(t);c.hidden=true;c.innerHTML="";c.onclick=null;if(evNow===box)cb()};
  if(reduce){cb();return}
  c.innerHTML='<div class="evin">'+html+'<small>화면을 누르면 바로 넘어가요</small></div>';c.hidden=false;c.onclick=done;var t=setTimeout(done,ms);
}
document.addEventListener("keydown",function(e){
  if(!evNow)return;if(e.key==="Escape"){closeEvent();return}if(e.key!=="Tab")return;
  var f=$$("button",evNow).filter(function(x){return !x.disabled&&x.offsetParent!==null||x.getClientRects().length&&!x.disabled}),i=f.indexOf(document.activeElement);if(!f.length)return;
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}
});
/*@forfeit*/
var PENS=$("#pen-data")?JSON.parse($("#pen-data").textContent):{};
function confetti(box){if(reduce||evNow!==box)return;box.insertAdjacentHTML("beforeend",'<div class="confetti" aria-hidden="true">'+rep(36,function(i){return '<i style="left:'+(i*2.8)+'%;animation-delay:'+(i*7%10/12)+'s;background:'+["#f0b632","#0b7a75","#e58fb0","#c22d2d"][i%4]+'"></i>'})+'</div>');setTimeout(function(){$$(".confetti",box).forEach(function(x){x.remove()})},3600)}
function winHtml(who,name,f,head){
  var o=WHO.filter(function(x){return x!==who});
  return '<p class="evh win">'+head+'</p>'+(evArt("ev_win_"+who,name+"의 승리 장면")||'<div class="evrow">'+spriteImg(o[0]+"_e10")+'<img class="big" src="'+PRE+'assets/chars/'+who+'_e19.webp" alt="">'+spriteImg(o[1]+"_e10")+'</div><div class="evrow sm">'+spriteImg("x1_e01")+spriteImg("x2_e01")+spriteImg("x3_e01")+'</div>')+'<p class="evt">🏆 '+name+' 승리</p><p class="exm">벌칙 면제 · <s>'+ffName(f)+'</s></p>';
}
/* opt: {ch: 장 번호, stage: {n, next(), done(win)}} */
function runPenalty(box,who,name,opt){
  opt=opt||{ch:1};var st=opt.stage,f=pick4(who,opt.ch,!!st);
  if(evNow!==box)return openEvent(box,who,name,st?"스테이지 "+st.n:who==="robo"?"반전!":"돌림판!",f,function(){runPenalty(box,who,name,opt)});
  var P=PENS.all?PENS.all[opt.ch-1]:PENS,body=$(".pbody",box),w=$(".w",box),b=$(".spin",box),turn=+(w.dataset.t||0);box.dataset.ch=opt.ch;
  box.classList.remove("gaming","over");b.disabled=true;b.textContent="돌아가는 중…";body.innerHTML="";box.scrollTop=0;
  var pick=["x1","x2","x3"][Math.floor(Math.random()*3)],mid={x1:60,x2:180,x3:300}[pick];turn=Math.ceil(turn/360)*360+1440+(360-mid);w.dataset.t=turn;w.style.transform="rotate("+turn+"deg)";
  setTimeout(function(){
    tally[pick]++;var n=tally.x1+tally.x2+tally.x3,d=P[pick],kind=GM[pick][2];host=who==="robo"?"fly":"robo";
    body.innerHTML=sayHtml(host,host==="robo"?"e10":"e10",HN[host],HOST[host][pick])+
      '<p class="gt"><img src="'+PRE+'assets/chars/'+who+'_e20.webp" alt=""><span><b>'+name+'의 '+(st?'스테이지 '+st.n:'벌칙')+' 게임</b><br>'+kind+(st?' · <a href="ch0'+opt.ch+'.html">'+opt.ch+'장</a> 문제':'')+'</span></p><p class="stake"><span>이기면 🏆 승리</span><span>지면 '+ffName(f)+'</span></p><div class="game" data-g="'+pick+'"></div><div class="pr" aria-live="polite"></div>'+
      '<p class="tally">돌림판 장부: 던지기 '+tally.x1+'번 · 그리기 '+tally.x2+'번 · 말하기 '+tally.x3+'번 (모두 '+n+'번). 각각 나올 확률은 1/3이지만, 몇 번 돌려서는 고르게 나오지 않을 수 있어요.</p>';
    var g=$(".game",body),pr=$(".pr",body),hd=box.closest(".show"),im=hd&&$(".sh img",hd),play={x1:gameToss,x2:gameDraw,x3:gameSay}[pick];
    function start(){box.classList.remove("over");g.classList.remove("clear");pr.innerHTML="";play(g,pr,d,pass,lose)}
    function ends(win){
      pr.insertAdjacentHTML("beforeend",'<div class="btns evend">'+(st?'<button type="button" class="bt primary evnext">'+(st.last?"🎓 결과 보기":"다음 스테이지 ▶")+'</button>':'<button type="button" class="bt primary evx2">수업으로 돌아가기</button>')+(win?(st?'':'<button type="button" class="bt evmore">🎡 한 번 더 돌리기</button>'):'<button type="button" class="bt re">↺ 다시 도전</button>')+(st?'<button type="button" class="bt evx2">그만하기</button>':'')+'</div>');
      $(".evx2",pr).onclick=function(){closeEvent()};var m=$(".evmore",pr),r=$(".re",pr),x=$(".evnext",pr);if(m)m.onclick=function(){b.click()};if(r)r.onclick=function(){start();box.scrollTop=0};if(x)x.onclick=st.next;if(st)st.done(win)}
    function pass(t){
      g.classList.add("clear");$$("button",g).forEach(function(x){x.disabled=true});if(im)face(im,who+"_e12");
      cut(box,winHtml(who,name,f,"승리!"),2300,function(){
        box.classList.add("over");pr.innerHTML='<div class="vict">'+(evArt("ev_win_"+who,name+"의 승리 장면")||'<img src="'+PRE+'assets/chars/'+who+'_e12.webp" alt="">')+'<div class="stamp">승리! 벌칙 면제</div></div>'+t+sayHtml(who,"e12",name,who==="robo"?"삐빅! 이겼다! 한 바퀴 안 뛴다!":"이겼어요! 도와주셔서 고마워요.")+sayHtml("fly","e13","초파리 연구원","쳇, "+f.n+" 구경하려고 앞자리 잡았는데.");
        ends(true);confetti(box);box.scrollTop=0})}
    function lose(t){
      $$("button",g).forEach(function(x){x.disabled=true});if(im)face(im,who+"_e21");
      cut(box,'<p class="evh">패배!</p>'+(evArt("ev_"+f.k+"_"+who,name+"의 벌칙 장면")||'<div class="evrow'+(FX[f.k].length>1?"":" two")+'">'+FX[f.k].map(function(x){return spriteImg(x+"_e01")}).join("")+'</div><div class="evme">'+spriteImg(who+"_e24")+'</div>')+'<p class="evs">'+(FX[f.k].length>1?"X1·X2·X3 모두 출동":FX[f.k][0].toUpperCase()+" 출동")+'</p><p class="evt">'+ffName(f)+'</p>',2100,function(){
        box.classList.add("over");forfeit(pr,f,name,function(){
          pr.insertAdjacentHTML("beforeend",'<div class="stamp no">벌칙 완료!</div><div class="whyl">'+t+'</div>'+sayHtml("doc","e01","박사",FF[f.k].doc)+'<p class="tally">이야기 속 벌칙이에요. 실제로 해 볼 때는 알레르기와 몸 상태를 먼저 살피고, 무리하지 마세요.</p>');ends(false);see($(".stamp",pr),"center")});box.scrollTop=0})}
    start();
    b.disabled=false;b.textContent="🎡 다른 게임 돌리기";
    if(evNow!==box)return;
    setTimeout(function(){if(evNow!==box)return;cut(box,'<p class="evh">'+GM[pick][1]+'!</p>'+(d.img&&DRAWN[pick]===who?'<figure><img src="'+PRE+'assets/img/pen_'+pick+'.webp" alt="'+d.img+'"></figure>':'<p class="gic">'+GM[pick][0]+'</p><div class="evrow two">'+spriteImg(host+(host==="robo"?"_e10":"_e10"))+spriteImg(who+"_e20")+'</div>')+'<p class="evt">'+kind+'</p>',1900,function(){box.classList.add("gaming");box.scrollTop=0;var x=$("button",g);if(x)x.focus({preventScroll:true})})},reduce?0:700);
  },reduce?50:1850);
}
/* 던지기: 20번 중 몇 번일지 먼저 맞히고, 직접 하나씩 던진다. 2번 이내로 맞히면 승리 */
function gameToss(g,pr,d,pass,lose){
  var U=d.g[1],guess=null,k=0,n=0,N=20,tid=0;
  g.innerHTML='<p><b>① '+d.g[0]+'</b><br>먼저 짐작해 주세요. 실제와 <b>2'+U+' 이내</b>로 가까우면 승리예요.</p><div class="gset"><button type="button" class="bt" data-m="-1" aria-label="하나 줄이기">−</button><output>10</output><span>'+U+'</span><button type="button" class="bt" data-m="1" aria-label="하나 늘리기">＋</button><button type="button" class="bt primary go">이걸로 정하기</button></div><div class="gplay" hidden><p><b>② 이제 직접 해 보세요!</b> 내 짐작: <b class="gg"></b>'+U+'</p><div class="sq big"></div><p class="gc"></p><button type="button" class="bt primary one">'+d.b.split(" ")[0]+' '+d.g[2]+'</button> <button type="button" class="bt all">남은 것 한꺼번에</button></div>';
  var out=$("output",g),v=10,one=$(".one",g),all=$(".all",g),sq=$(".sq",g);
  $$("[data-m]",g).forEach(function(x){x.onclick=function(){v=Math.max(0,Math.min(N,v+ +x.dataset.m));out.textContent=v}});
  function draw(){$(".gc",g).textContent="20"+U+" 중 "+n+U+"째 · 해당하는 것 "+k+U}
  $(".go",g).onclick=function(){guess=v;$$(".gset button",g).forEach(function(x){x.disabled=true});$(".gg",g).textContent=v;$(".gplay",g).hidden=false;sq.innerHTML="";n=k=0;draw();see($(".gplay",g),"center")};
  function toss(){if(n>=N)return;var y=Math.random()<d.p;n++;k+=y;sq.insertAdjacentHTML("beforeend",'<i class="pop'+(y?" h":"")+'"></i>');draw();if(n===N)end()}
  one.onclick=toss;all.onclick=function(){one.disabled=all.disabled=true;if(reduce){while(n<N)toss();return}tid=setInterval(function(){if(n>=N||!g.isConnected){clearInterval(tid);return}toss()},90)};
  function end(){var ok=Math.abs(k-guess)<=2,ex="<p>짐작 "+guess+U+", 실제 "+k+U+". 확률이 "+pc(d.p)+"이면 20"+U+"에 평균 "+(+(d.p*N).toFixed(1))+U+"꼴이에요. "+d.e+"</p>";one.disabled=all.disabled=true;
    (ok?pass:lose)(ex)}
}
/* 그리기: 알맞은 수만큼 칠하거나, 맞는 경우를 모두 고른다 */
function gameDraw(g,pr,d,pass,lose){
  var q=d.g[0],it=d.g[1],an=d.g[2],cnt=typeof it==="number",N=cnt?it:it.length,on=[];
  g.innerHTML='<p>'+q+'</p><div class="'+(cnt?"paint":"picks")+'">'+rep(N,function(i){return '<button type="button" aria-pressed="false" data-i="'+i+'"'+(cnt?' aria-label="동그라미 '+(i+1)+'"':'')+'>'+(cnt?"":it[i])+'</button>'})+'</div>'+(cnt?'<p class="gc">칠한 수: 0개</p>':'')+'<button type="button" class="bt primary chk">'+HN[host]+'에게 보여 주기</button>';
  $$("[data-i]",g).forEach(function(x){x.onclick=function(){var y=x.getAttribute("aria-pressed")!=="true";x.setAttribute("aria-pressed",y);on=$$("[aria-pressed=true]",g).map(function(z){return +z.dataset.i});if(cnt)$(".gc",g).textContent="칠한 수: "+on.length+"개";pr.innerHTML=""}});
  $(".chk",g).onclick=function(){var ok=cnt?on.length===an:on.join()===an.join();if(ok)return pass('<div class="gpic">'+d.h+'</div><p>'+d.e+'</p>');
    lose(sayHtml(host,host==="robo"?"e13":"e09",HN[host],"땡! "+(cnt?(on.length<an?"조금 더 칠해야 했어.":"너무 많이 칠했어."):on.length<an.length?"빠뜨린 것이 있어.":on.length>an.length?"너무 많이 골랐어.":"엉뚱한 것이 섞였어.")))};
}
/* 말하기: 말 조각을 순서대로 눌러 문장을 완성한다 */
function gameSay(g,pr,d,pass,lose){
  var A=d.g,put=[0],mix=A.map(function(_,i){return i}).slice(1);do{mix.sort(function(){return Math.random()-.5})}while(mix.join()===A.map(function(_,i){return i}).slice(1).join());
  g.innerHTML='<p>말 조각을 <b>차례대로 눌러</b> 문장을 완성하세요. 초파리가 알아들으면 승리예요. 다 고르기 전에는 처음부터 다시 말할 수 있어요.</p><p class="line" aria-live="polite"></p><div class="chips">'+mix.map(function(i){return '<button type="button" class="bt" data-i="'+i+'">'+A[i]+'</button>'}).join("")+'</div><button type="button" class="bt undo">↺ 처음부터 말하기</button>';
  function show(){$(".line",g).innerHTML="🎤 “"+put.map(function(i){return A[i]}).join(" ")+(put.length<A.length?' <span class="gap">…</span>':"")+"”";$$(".chips button",g).forEach(function(b){b.disabled=put.indexOf(+b.dataset.i)>=0})}
  show();
  $$(".chips button",g).forEach(function(b){b.onclick=function(){pr.innerHTML="";put.push(+b.dataset.i);show();if(put.length<A.length)return;
    if(put.every(function(x,i){return x===i}))return pass(sayHtml("fly","e10","초파리 연구원","…알아들었어. 통과!")+"<p>"+d.e+"</p>");
    lose(sayHtml("fly","e09","초파리 연구원","응? “"+A[put[put.findIndex(function(x,i){return x!==i})]]+"” 대목에서 헷갈렸어. 벌칙 뒤에 다시 도전해 봐."))}});
  $(".undo",g).onclick=function(){put=[0];pr.innerHTML="";show()};
}
$$(".show[data-who]").forEach(function(q){
  var img=$(".sh img",q),who=q.dataset.who,name=q.dataset.name,res=$(".res",q),pen=$(".pen",q);
  $$(".opts button",q).forEach(function(b){b.addEventListener("click",function(){
    if(q.dataset.done)return;q.dataset.done=1;var ok=b.dataset.ok==="1";
    $$(".opts button",q).forEach(function(x){x.disabled=true;if(x.dataset.ok==="1")x.classList.add("ok")});if(!ok)b.classList.add("no");
    face(img,who+(ok?"_e10":"_e24"));res.hidden=false;$(".r-ok",res).hidden=!ok;$(".r-no",res).hidden=ok;
    pen.hidden=false;q.classList.toggle("lost",!ok);if(!ok)setTimeout(function(){if(q.dataset.done&&!evNow)openEvent(pen,who,name,"오답!",pick4(who,+q.dataset.ch))},reduce?0:1300);else if(!reduce)setTimeout(function(){if(!q.dataset.done||evNow)return;makeStage(pen);raise(pen,"정답 — "+name+" 승리");cut(pen,winHtml(who,name,pick4(who,+q.dataset.ch),"정답!"),2300,function(){closeEvent(true);see(res,"nearest")});confetti(pen)},700);$(".pw",pen).innerHTML=ok?"<b>"+name+"은(는) 벌칙을 피했어요!</b> 그래도 벌칙 게임이 궁금하면 재미로 돌려 보세요.":"<b>"+name+", 돌림판 앞으로!</b> 돌림판을 돌려 게임에서 이기면 승리, 지면 벌칙이에요.";
    var t=$(".pw",pen);t.innerHTML=t.innerHTML.replace(/시아은\(는\)/g,"시아는").replace(/모아은\(는\)/g,"모아는").replace(/하루은\(는\)/g,"하루는").replace(/이\(가\)/g,"가");
  })});
  $(".again",q).addEventListener("click",function(){delete q.dataset.done;$$(".opts button",q).forEach(function(x){x.disabled=false;x.classList.remove("ok","no")});res.hidden=true;pen.hidden=true;$(".pbody",pen).innerHTML="";face(img,who+"_e09");$(".opts button",q).focus()});
  $(".spin",q).addEventListener("click",function(){runPenalty(pen,who,name,{ch:+q.dataset.ch})});
});
/* 첫 화면: 여덟 스테이지. 스테이지마다 나오는 사람, 문제, 벌칙이 다르다 */
$$(".free-pen").forEach(function(sec){
  var box=$(".pen",sec),b=$(".spin",box),map=$(".stmap",sec),NM={sia:"시아",moa:"모아",asst:"하루"},cur=0,R=[],busy=false;
  function who(i){return WHO[i%3]}
  function draw(){map.innerHTML=rep(8,function(i){var f=pick4(who(i),i+1,true),r=R[i];return '<li'+(i===cur?' class="on"':'')+'><button type="button" data-i="'+i+'" aria-label="스테이지 '+(i+1)+' 고르기">'+spriteImg(who(i)+"_"+(r===1?"e12":r===0?"e21":"e01"))+'<b>스테이지 '+(i+1)+'</b><small>'+NM[who(i)]+' · 벌칙 '+ffName(f)+'</small><em>'+(r===1?"🏆 승리":r===0?"벌칙 완료":"")+'</em></button></li>'});
    $$("button",map).forEach(function(x){x.onclick=function(){cur=+x.dataset.i;go()}});if(!evNow)b.textContent="🎡 스테이지 "+(cur+1)+" 시작"}
  function go(){var i=cur;$(".pw",box).innerHTML="<b>스테이지 "+(i+1)+" · "+NM[who(i)]+" 차례예요.</b> 이기면 승리, 지면 벌칙이에요.";
    runPenalty(box,who(i),NM[who(i)],{ch:i+1,stage:{n:i+1,last:i===7,done:function(w){R[i]=w?1:0;if(cur===i&&i<7)cur=i+1;draw()},next:function(){closeEvent(true);if(i<7){cur=i+1;go()}else fin()}}})}
  function fin(){var w=R.filter(function(x){return x===1}).length,p=R.filter(function(x){return x===0}).length;makeStage(box);raise(box,"여덟 스테이지 결과");$(".evbar b",box).textContent="🎓 여덟 스테이지 결과";box.classList.add("gaming","over");
    $(".pbody",box).innerHTML='<div class="vict"><figure class="pic"><img src="'+PRE+'assets/img/p_final.webp" alt="연구실 식구가 모두 모여 색종이를 날리며 축하한다"></figure><div class="stamp">승리 '+w+'번 · 벌칙 '+p+'번</div></div><div>'+sayHtml("robo","e12","주판봇","삐빅! 장부 정리 끝. 모두 수고했다!")+sayHtml("doc","e01","박사",w>=6?"확률을 읽는 눈이 생겼군요. 훌륭합니다.":"벌칙을 받은 스테이지의 장을 한 번 더 읽으면 금방 달라집니다.")+'</div><div class="btns evend"><button type="button" class="bt primary re0">처음부터 다시</button><button type="button" class="bt evx2">목차로 돌아가기</button></div>';
    $(".re0",box).onclick=function(){R=[];cur=0;closeEvent(true);draw();go()};$(".evx2",box).onclick=function(){R=[];cur=0;closeEvent();draw()};confetti(box)}
  b.addEventListener("click",function(){go()});draw();
});
$$(".robo-pen .spin").forEach(function(b){b.addEventListener("click",function(){runPenalty(b.closest(".pen"),"robo","주판봇",{ch:7})})});
/* 대결 */
$$(".duel").forEach(function(d){$$(".bet",d).forEach(function(b){b.addEventListener("click",function(){
  $$(".bet",d).forEach(function(x){x.setAttribute("aria-pressed",x===b)});var w=d.dataset.win,r=$(".dres",d);r.hidden=false;$(".dbet",r).textContent=b.dataset.w===w?"맞혔어요! ":"이번엔 빗나갔어요. ";
  face($(".i-robo",d),w==="robo"?"robo_e12":"robo_e20");face($(".i-fly",d),w==="fly"?"fly_e16":"fly_e13");
})})});
$$(".aisec .bt").forEach(function(b){b.addEventListener("click",function(){$(".find",b.closest(".aisec")).hidden=false;b.hidden=true})});
/* 연습장 */
$$(".ptab").forEach(function(t){var bs=$$("button",t);function open(id){if(!$("#"+id))return;bs.forEach(function(b){b.setAttribute("aria-pressed",b.dataset.t===id)});$$(".scene-p").forEach(function(s){s.hidden=s.id!==id})}
  bs.forEach(function(b){b.onclick=function(){open(b.dataset.t);try{history.replaceState(null,"","#"+b.dataset.t)}catch(e){}}});open(bs[0].dataset.t);var h=location.hash.slice(1);if(h&&bs.some(function(b){return b.dataset.t===h}))open(h)});
var M=window.MISSIONS||{};
$$(".scene-p").forEach(function(sc){sc.addEventListener("st",function(e){if(!e.detail.touched)return;var ms=M[sc.id]||[],n=0;$$(".mis li",sc).forEach(function(li,i){if(!li.classList.contains("done")&&ms[i](e.detail))li.classList.add("done");n+=li.classList.contains("done")});
  var all=$$(".mis li").length,dn=$$(".mis li.done").length,x=$("#mscore");if(x)x.textContent="통과한 미션 "+dn+" / "+all;
  $$("[data-need]",sc).forEach(function(z){z.hidden=n<+z.dataset.need});
  if(dn===all&&$("#final"))$("#final").hidden=false})});
/* 수식 상자 접기: 다른 장에서도 이어지게 기억(안 되면 이번 화면에서만) */
var nm=$("#nomath");if(nm){var setM=function(v){document.body.classList.toggle("nomath",v);nm.setAttribute("aria-pressed",v);nm.textContent=v?"수식 상자 다시 펼치기":"수식 상자 접고 읽기"};var sv=false;try{sv=localStorage.getItem("bsl-nomath")==="1"}catch(e){}setM(sv);nm.onclick=function(){var v=!document.body.classList.contains("nomath");setM(v);try{localStorage.setItem("bsl-nomath",v?"1":"0")}catch(e){}}}
/* 휴대폰 메뉴: 지금 장이 보이게 */
var on=$('nav.top .on');if(on)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.offsetLeft-60;
/* 읽은 정도 */
var pb=$("#progbar");if(pb){var f=function(){var h=document.documentElement;pb.style.width=Math.min(100,h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+"%"};addEventListener("scroll",f,{passive:true});f()}
})();
