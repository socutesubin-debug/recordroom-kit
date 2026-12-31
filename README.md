# recordroom-kit

레코드룸(recordroom.mag)의 카드뉴스 KIT. 원고와 사진을 넣으면 1080×1350 카드 이미지·영상으로 저장한다.

## 쓰는 법

1. Pages 주소에서 KIT를 연다.
2. 원고: 처음 화면의 [원고 붙여넣기]에 `P01. COVER`처럼 장 번호를 적은 원고나 KIT 코드를 넣는다. 원고가 없으면 [기획 세트로 시작]을 고른다.
3. 카드마다 사진·영상을 올리고 위치·크기·글꼴·꾸미기 요소를 조절한다.
4. "이 카드 저장" 또는 "전체 ZIP 저장".

## 원고 그대로 붙여넣기

- `P01. COVER`, `1장. 표지`, `| 01 | 표지 | 카피 |` 표를 읽는다. 넣기 전에 장마다 유형을 보여 주고 바꿀 수 있다.
- `A.`·`B.` 선택지는 ROUND 대결, `브랜드:`·`제품명:`·`가격:`은 제품 카드가 된다. `캡션`과 `해시태그` 제목 아래 글은 캡션으로 간다.
- `이미지:` 같은 메모와 칸이 없는 글은 카드에 넣지 않고 카드 아래 '검수'에 적는다.
- 코드는 `index.html`의 `msRead`(읽기), `msCard`(유형별 칸 채우기). 기획 세트는 `SETS`, 인스타그램 규칙 검수는 `pubRules`에 있다.

## 올린 모습 미리보기

위쪽 눈 모양 버튼이나 게시 준비의 [올린 모습 미리보기]로 연다. 게시물과 프로필 격자(3:4)를 컴퓨터는 나란히, 폰은 번갈아 보여 준다.

- 프로필 맨 앞은 지금 표지, 뒤는 [지난 표지 넣기]로 고른 사진(최대 11장, 그 기기의 `igPast`에 보관)이다. 없으면 최근 작업 표지를 쓴다.

## 작업 보관

최근 작업 20개를 그 기기에만 보관한다. 꽉 차면 처음 화면에서 가장 오래된 작업을 백업하라고 알린다.

## AI로 빈 곳 채우기

사진을 줄이거나 옮겨서 생긴 빈 곳을 AI가 이어 그린다.

- 처음 한 번 모델 파일(약 30MB)을 내려받는다.
- 모든 처리는 브라우저 안에서 일어나고, 사진은 기기 밖으로 나가지 않는다.
- 결과가 마음에 들지 않으면 "AI 채우기 되돌리기"를 누른다.
- 영상에는 쓸 수 없다.

## AI 누끼 따기

꾸미기 탭에서 이미지를 올리면 AI가 배경을 지우고 카드 위에 올린다.

- 처음 한 번 누끼 모델(약 47MB)을 내려받는다. 사진은 기기 밖으로 나가지 않는다.
- 이미 배경이 투명한 PNG는 그대로 올린다.
- 결과가 마음에 들지 않으면 "원래대로", 흰 배경 제품 사진은 "단색 배경 빼기"도 쓸 수 있다.

## 이미지 효과

꾸미기의 이미지(누끼·도형 사진)를 고르고 [외부 광선] 또는 [효과]를 누른다. 여러 효과를 함께 켤 수 있다.

- 포토샵 계열: 외부·내부 광선, 내부 그림자, 경사·엠보스, 새틴, 색 덮기, 그라디언트, 패턴, 불투명도·혼합
- 피그마 계열: 레이어 흐림, 유리(배경 흐림 포함), 노이즈, 텍스처
- 여러 이미지를 고르면(Shift+클릭) 바꾸는 값이 모두에 같이 들어간다. [효과 복사]·[효과 붙여넣기](Ctrl/⌘+Alt+C·V)는 다른 카드에서도 된다.
- 값은 요소의 `efx`에 저장한다. 목록과 기본값은 `index.html`의 `FX`에 있다. 사파리는 `ctx.filter`가 꺼져 있어 쓰지 않는다.

## 글 바로 쓰기

컴퓨터에서는 `T`를 누르고 카드를 클릭하면 그 자리에서 바로 입력한다. `Esc`나 `Ctrl/⌘+Enter`로 끝낸다. 폰에서는 [글 쓰기]를 누르고 카드를 누른다.

## 화면 배치

폭 900px 이상에서는 왼쪽에 분류와 도구, 가운데에 카드, 오른쪽에 조절 창이 놓인다. 그보다 좁으면 도구가 아래에 놓인다.

## 사용한 외부 자료

- AI 모델: [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (Picsart AI Research, MIT License). `models/migan.onnx`는 [andraniksargsyan/migan](https://huggingface.co/andraniksargsyan/migan)의 공개 파일이며 라이선스 전문은 `models/MIGAN-LICENSE.txt`.
- 누끼 모델: [IS-Net](https://github.com/xuebinqin/DIS) general-use (Apache-2.0 코드). 용량을 줄이려고 가중치를 8비트로 다시 저장한 `models/isnet-w8.onnx`를 쓴다. 자세한 내용은 `models/ISNET-LICENSE.txt`.
- 실행 엔진: [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22.0 (jsDelivr에서 불러옴, MIT License).
- 글꼴: [Pretendard](https://github.com/orioncactus/pretendard) (SIL Open Font License), Google Fonts.
- MP4 만들기: [Mediabunny](https://github.com/Vanilagy/mediabunny) 1.66.8 (MPL-2.0). 고치지 않고 쓰는 부분만 묶은 `lib/mediabunny.min.js`이며 라이선스 전문은 `lib/MEDIABUNNY-LICENSE.txt`.
- 묶음 저장: [JSZip](https://github.com/Stuk/jszip) 3.10.1.

## 영상 저장

릴스와 움직이는 카드는 Mediabunny로 한 장면씩 그려 H.264 MP4로 만든다(`mp4Out`, `cardMp4`). 브라우저가 못 만들거나 기기가 느리면 예전 화면 녹화 방식으로 넘어간다.

## 맞춤법

게시 준비의 [맞춤법 검사기 열기]는 카드 글과 캡션을 복사하고 바른한글 검사기를 연다. 이 검사기의 무료 사용은 개인·비상업용이라 키트에서 자동으로 글을 보내지 않는다.

## 시험

`npm install` 뒤 `npm test`. main에 올리거나 PR을 만들면 GitHub Actions가 리눅스 크롬, 맥 크롬, 사파리 엔진(WebKit)에서 같은 시험을 돌린다. 시험이 실패해도 Pages 배포는 막지 않는다.

## 고칠 때

`index.html`을 고쳐 올릴 때마다 맨 위 `rr-build` 값을 지금 시각(`date +%s`)으로 바꾼다. 이 값이 바뀌어야 열려 있는 앱에 업데이트 알림이 뜬다.
