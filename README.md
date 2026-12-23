# 주판봇의 확률 장부 — 처음 만나는 확률

돈 계산을 좋아하는 **주판봇**이 시아·모아·하루에게 확률을 가르치는 연구실 해설 시리즈입니다. 기초통계 1권(확률)이에요.
모든 확률을 “100번 하면 몇 번?”으로 바꿔 읽고, 퀴즈를 틀리면 온 화면 이벤트가 열리고, 돌림판 게임(몇 번 나올지 맞히기 · 그림으로 맞히기 · 말로 설명하기)이 시작됩니다. 이기면 승리 장면, 지면 벌칙 장면(아주 쓴 음료 · 정말 맛없는 음료 · 잠 깨는 매운 음료 · 연구실 한 바퀴)이 나오고, 벌칙은 사람과 스테이지마다 다릅니다. 첫 화면의 「벌칙 게임」에서 여덟 스테이지에 도전할 수 있습니다. 벌칙표는 `build/forfeit.js`에 있습니다.

- 사이트: https://adminmrobo.github.io/basic_statistics_lab/
- 대상: 확률을 처음 배우는 분
- 구성: 8장 · 퀴즈 24개 · 대결 8판 · 실전 연습장(미션 12개)

| 장 | 주제 | 주판봇의 질문 | 단계 |
|---|---|---|---|
| [1장](https://adminmrobo.github.io/basic_statistics_lab/ch01.html) | 확률의 뜻 | 100번 하면 몇 번 나와? | 확률은 ‘100번 중 몇 번’ · 똑같이 잘 나올 때만 나눈다 · 많이 해 봐야 보인다 |
| [2장](https://adminmrobo.github.io/basic_statistics_lab/ch02.html) | 모든 경우 세기 | 빠뜨린 경우는 없어? | 동전 두 개는 네 가지 · 표로 세면 안 빠뜨린다 · 줄 세우기 |
| [3장](https://adminmrobo.github.io/basic_statistics_lab/ch03.html) | 더하기와 빼기 | 겹친 돈을 두 번 세지 않았어? | 겹치면 한 번 뺀다 · 겹칠 수 없으면 그냥 더한다 · ‘적어도 한 번’은 거꾸로 |
| [4장](https://adminmrobo.github.io/basic_statistics_lab/ch04.html) | 조건부확률 | 이걸 알고 나면 뭐가 남아? | 조건을 알면 범위가 줄어든다 · 방향을 뒤집으면 다른 질문 · 듣는 방식이 답을 바꾼다 |
| [5장](https://adminmrobo.github.io/basic_statistics_lab/ch05.html) | 곱하기와 독립 | 앞의 결과가 다음에 영향을 줘? | 이어지는 일은 곱한다 · 동전은 기억하지 못한다 · ‘함께 못 일어남’과 ‘영향 없음’ |
| [6장](https://adminmrobo.github.io/basic_statistics_lab/ch06.html) | 전확률 | 두 공장 불량품을 합치면? | 갈래마다 곱하고, 다 더한다 · 평균이 아니라 섞인 비율 · 빠짐없이, 겹치지 않게 |
| [7장](https://adminmrobo.github.io/basic_statistics_lab/ch07.html) | 베이즈 정리 | 이 불량품은 어느 공장 거야? | 결과만 모아 놓고 거꾸로 묻기 · 드문 일을 찾는 감별기 · 증거가 쌓이면 확률을 고친다 |
| [8장](https://adminmrobo.github.io/basic_statistics_lab/ch08.html) | 기댓값 | 그래서 평균 얼마야? | 확률 × 돈을 모두 더하기 · 평균은 다음 한 번이 아니다 · 결정할 때는 평균과 위험을 함께 |
| [끝](https://adminmrobo.github.io/basic_statistics_lab/practice/) | 실전 연습장 | 주판봇을 이겨라 | 경품 가게 · 부품 공장 · 지폐 검사소 · 야외 장터 |

장마다 개념 애니메이션이 한 편씩(모두 8편) 있고, 수업에 쓰실 분을 위한 [강의자용 안내](https://adminmrobo.github.io/basic_statistics_lab/teacher.html)에 시간 배분, 토론 질문, 예상 오답, 정답이 있어요.

## 등장인물

| 인물 | 역할 |
|---|---|
| 주판봇 | 강사. 계산은 빠른데 확신이 조금 앞서요 |
| 초파리 연구원 | 구경꾼. 농담 속에 진짜 질문을 섞어요 |
| 시아 · 모아 · 하루 | 수강생. 돌아가며 퀴즈에 불려 나가요 |
| X1 · X2 · X3 | 벌칙 담당. X1은 쓴 음료, X2는 맛없는 음료, X3는 매운 음료, 달리기는 셋이 함께 (대사는 소리만) |
| 박사 · 작화선생 | 중계석. 멀리서 지켜보며 뜻과 그림을 정리해요 |

## 고치고 다시 만들기

```
python3 build/build.py                 # build/ch/*.py 의 문구로 모든 페이지를 다시 만든다
python3 build/check.py                 # 숫자 검산, 금지 표현, 화면, 미션 판정 검사 (playwright 필요)
python3 build/make_art.py <ahnboat_lab_explainer> <fruitfly-lab-expressions>   # 표정 그림 (표지는 만들지 않음)
```

표지와 본문 그림은 치비풍 픽셀아트예요. 만든 요청문은 [IMG_PROMPTS.md](IMG_PROMPTS.md), 식구 열 명의 기준 모습은 `assets/refs/`에 있어요. 그림을 다시 받으면 `python3 build/import_art.py <out 폴더>`로 넣습니다.

## 참고와 저작권

개념을 놓는 순서는 인도 12학년 수학 확률 단원 학습 카드를 참고했습니다. 설명, 문제, 숫자, 그림은 새로 만들었고, 숫자는 모두 연습용 예시값입니다.
글 · 안상선 ((주)M-Robo 대표). 캐릭터 이름·설정·그림 © 안상선.
