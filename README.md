# 박동민 포트폴리오

설치나 빌드 과정이 없는 정적 사이트입니다. 폴더를 그대로 GitHub에 올리면 GitHub Pages로 열 수 있습니다.

## 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 홈 (원일홀딩스, AI 자동화, 이전 경력, 아카이브, 연락처) |
| `cases/portal.html` | CASE 01 지점 마케팅 포털 |
| `cases/column-pipeline.html` | CASE 02 지점 칼럼 무인 파이프라인 |
| `cases/dashboard.html` | CASE 03 자동화 현황판 |
| `cases/keyword-monitoring.html` | CASE 04 키워드 모니터링 서버 |
| `cases/meta-landing.html` | CASE 05 메타 광고 랜딩 9종 |
| `work.html` | 전체 작업, 발전 과정, 사용 도구 |
| `assets/css/style.css` | 공통 스타일 (색, 글꼴, 배치) |
| `assets/fonts/` | Cafe24 당당해, Cafe24 써라운드, Pretendard |
| `assets/img/` | 화면 캡처 (모자이크 처리본만 넣습니다) |

## GitHub Pages로 올리기

1. GitHub에서 새 저장소를 만듭니다. 공개(Public)로 설정합니다.
2. 저장소 화면의 "uploading an existing file"을 눌러, 이 폴더 **안의** 파일과 폴더를 모두 끌어다 놓고 Commit 합니다.
3. Settings → Pages → Source를 "Deploy from a branch", Branch를 `main` / `(root)`로 두고 Save 합니다.
4. 1~2분 뒤 `https://<계정이름>.github.io/<저장소이름>/` 에서 열립니다.

## 올리기 전에 확인할 것

- `assets/img/`의 화면 캡처에 매출, 초진, 광고비, 지점명, 사람 이름이 읽히는 곳이 없는지 직접 확대해 봅니다.
- 원본 캡처는 이 폴더에 넣지 않습니다. 저장소에 한 번 올라간 파일은 지워도 기록에 남습니다.

## 글꼴

- Cafe24 당당해, Cafe24 써라운드: 카페24 무료 글꼴
- Pretendard: SIL Open Font License (`assets/fonts/Pretendard-LICENSE.txt`)
