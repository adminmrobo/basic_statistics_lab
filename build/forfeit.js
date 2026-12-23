/* 벌칙표: 네 종류가 인물과 스테이지에 따라 돌아가며 나온다. 음료 이름은 24개 스테이지에서 겹치지 않는다 */
/* 담당: X1 쓴맛, X2 이상한 맛, X3 매운맛. 달리기는 셋이 함께 뛴다 */
var FX={bitter:["x1"],awful:["x2"],spicy:["x3"],run:["x1","x2","x3"]},XS={x1:"(…스윽. 약초를 달인 초록 컵을 내민다)",x2:"(…반짝. 안경을 빛내며 셰이커를 흔든다)",x3:"(…딸랑. 방울을 울리며 빨간 컵을 내민다)",run:"(…셋이 말없이 출발선에 나란히 선다)"},FK=["bitter","awful","spicy","run"],WHO=["sia","moa","asst"];
var FF={
 bitter:{t:"아주 쓴 건강 음료",ic:"🌿",c:"#5c8a3c",v:["여주즙","씀바귀즙","고들빼기즙","칡즙","민들레 뿌리차","케일즙"],u:"작은 컵 한 잔",b:"한 모금 응원하기",f:["e20","e06","e22","e21"],end:"e12",
  doc:"쓴맛은 천천히 넘기면 지나갑니다. 확률 문제도 그렇지요.",fly:"저 얼굴 봐. 쓴맛 확률 100%야."},
 awful:{t:"정말 맛없는 음료",ic:"🥴",c:"#8a6a7c",v:["셀러리·비트·미역 셰이크","양파·오이 셰이크","브로콜리·당근 잎 셰이크","시금치·마늘 두유","토마토·우엉 셰이크","가지·무 셰이크"],u:"작은 컵 한 잔",b:"한 모금 응원하기",f:["e24","e15","e06","e21"],end:"e20",
  doc:"재료는 하나하나 멀쩡한데, 섞으니 이렇게 되는군요.",fly:"맛있을 확률은 세어 볼 것도 없네."},
 spicy:{t:"잠 깨는 매운 음료",ic:"🌶️",c:"#d2452d",v:["생강·고추 차","고추냉이 레몬수","청양고추 토마토 주스","진한 계피·생강차","마늘·고추 채소 주스","겨자 사과 주스"],u:"작은 컵 한 잔",b:"한 모금 응원하기",f:["e17","e04","e22","e15"],end:"e19",
  doc:"졸음이 사라졌군요. 다음 문제는 맑은 정신으로 풀겠습니다.",fly:"눈이 번쩍! 불도 나오겠는데?"},
 run:{t:"연구실 한 바퀴",ic:"🏃",c:"#0b7a75",v:["연구실 한 바퀴 달리기","팔을 크게 흔들며 한 바퀴","무릎을 높이 들며 한 바퀴","구호를 외치며 한 바퀴","빠른 걸음으로 한 바퀴","만세 하며 한 바퀴"],u:"천천히, 끝까지",b:"힘내라 응원하기",f:["e02","e12","e15","e22"],end:"e19",
  doc:"건전한 신체에 건전한 정신이 깃든다고 하지요. 잘 뛰었습니다.",fly:"나는 날아서 갈게. 먼저 가서 기다린다!"}
};
var SAY={
 sia:{bitter:["혀끝이… 얼얼할 만큼 써요.","다 마셨어요. 표정 관리는 실패했지만요."],awful:["이 맛은… 설명할 말을 찾지 못하겠어요.","비웠어요. 잠시만 조용히 있을게요."],spicy:["콜록, 갑자기 정신이 또렷해져요!","잠이 싹 달아났어요. 다시 풀 수 있어요."],run:["앞치마 끈부터 단단히 묶을게요.","도착이에요. 숨은 차지만 머리는 맑아요."]},
 moa:{bitter:["으으, 케이크 생각을 하면서 마실래요!","해냈어요! 저 이제 케이크 먹어도 되죠?"],awful:["이거 정말 먹는 거 맞아요?","다 마셨어요… 딸기 우유가 그리워요."],spicy:["앗 뜨, 앗 매워! 잠이 다 깼어요!","눈이 반짝반짝해요. 다음 문제 주세요!"],run:["하나 둘, 하나 둘! 저 달리기는 좋아해요!","한 바퀴 끝! 배가 고파졌어요."]},
 asst:{bitter:["기록할게요. 쓴맛, 측정 범위를 넘었어요.","실험 끝! 결론은 ‘아주 쓰다’예요."],awful:["성분은 채소인데 맛은 왜 이럴까요…","다 마셨어요. 다시는 섞지 않을래요."],spicy:["입안에서 불꽃놀이 해요!","졸음 0%예요! 바로 다시 해 볼래요."],run:["운동화 신고 오길 잘했어요!","완주! 심장이 쿵쿵, 머리는 맑음이에요."]},
 robo:{run:["삐빅, 바퀴로 한 바퀴! 주판이 덜컹거린다!","완주… 계산은 빨라도 달리기는 느리구나."]}
};
function pick4(who,ch,stage){ /* 어떤 벌칙인가: 인물 순서 + 장 번호. 첫 화면은 스테이지 순서대로 네 종류가 돈다 */
  if(who==="robo")return {k:"run",n:"주판을 머리에 이고 한 바퀴",who:who};
  var w=WHO.indexOf(who),c=ch-1,k=FK[stage?c%4:(c+w)%4];return {k:k,n:FF[k].v[w*2+Math.floor(c/4)%2],who:who};
}
function ffName(f){return FF[f.k].ic+" "+f.n}
function evArt(key,alt){var a=PENS.art||[];return a.indexOf(key)>=0?'<figure><img src="'+PRE+'assets/img/'+key+'.webp" alt="'+alt+'"></figure>':""}
function cupSvg(c){return '<svg class="cup" viewBox="0 0 80 100" aria-hidden="true"><path d="M12 14h56l-7 78H19z" fill="#fff" stroke="#2b2f45" stroke-width="4" stroke-linejoin="round"/><clipPath id="cupc"><path d="M14.500 16h51l-6.500 74H21z"/></clipPath><g clip-path="url(#cupc)"><rect class="lq" x="8" y="26" width="64" height="70" fill="'+c+'"/></g><path d="M22 24l5 58" stroke="#fff" stroke-width="4" opacity=".6"/></svg>'}
/* 벌칙 장면: 응원 단추를 세 번 누르면 끝난다 */
function forfeit(pr,f,name,done){
  var F=FF[f.k],x=FX[f.k][0],L=SAY[f.who][f.k],n=0,run=f.k==="run",sp=function(e){return PRE+"assets/chars/"+f.who+"_"+e+".webp"};
  pr.innerHTML='<div class="ffs '+f.k+'" style="--fc:'+F.c+'"><p class="sct">'+F.ic+' '+F.t+'</p><p class="scn">'+f.n+' <small>'+F.u+'</small></p>'+
   (run?'<div class="lap"><div class="sts"><span>🧪<i>실험대</i></span><span>🖥️<i>서버실</i></span><span>🎙️<i>중계석</i></span><span>🏁<i>도착</i></span></div><div class="rn"><span class="pace" aria-hidden="true">'+FX.run.map(function(k){return spriteImg(k+"_e01")}).join("")+'</span><img class="me" src="'+sp(F.f[0])+'" alt="'+name+'"></div><div class="floor"></div></div>'
       :'<div class="bar"><img class="xx" src="'+PRE+'assets/chars/'+x+'_e01.webp" alt="'+x.toUpperCase()+'"><div class="cupw">'+cupSvg(F.c)+'</div><div class="mew"><img class="me" src="'+sp(F.f[0])+'" alt="'+name+'"><span class="fx" aria-hidden="true"></span></div></div>')+
   '<p class="scsay" aria-live="polite">'+(run?'X1·X2·X3 : '+XS.run:x.toUpperCase()+' : '+XS[x])+'</p><div class="btns" style="justify-content:center"><button type="button" class="bt primary cheer">📣 '+F.b+' <span>1/3</span></button></div></div>';
  var s=$(".ffs",pr),me=$(".me",s),b=$(".cheer",s),say=$(".scsay",s);
  [1,2,3].forEach(function(i){new Image().src=sp(F.f[i])});new Image().src=sp(F.end);
  b.onclick=function(){
    n++;me.src=sp(F.f[n]);s.dataset.n=n;me.classList.remove("jolt");void me.offsetWidth;me.classList.add("jolt");
    if(run)$(".rn",s).style.left=[0,25,50,75][n]+"%";
    else{$(".lq",s).style.transform="translateY("+[0,24,47,72][n]+"px)";$(".fx",s).innerHTML=rep(3,function(i){return '<i style="left:'+(12+i*32)+'%;animation-delay:'+i*.12+'s">'+{bitter:"💧",awful:"🌀",spicy:"🔥"}[f.k]+'</i>'})}
    say.textContent=n===1?name+" : "+L[0]:n===2?"초파리 연구원 : "+F.fly:"거의 다 왔어요!";
    if(n<3){$("span",b).textContent=(n+1)+"/3";return}
    b.disabled=true;setTimeout(function(){if(!s.isConnected)return;me.src=sp(F.end);s.classList.add("fin");say.textContent=name+" : "+L[1];b.parentNode.remove();done()},reduce?0:1100);
  };
  see(s,"center");b.focus({preventScroll:true});
}
