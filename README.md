# 👑 효정 비서실 본부 (pickle-office)

효정 님 **한 사람만** 들어올 수 있는 전용 비서실 대시보드입니다.
아이소메트릭 오피스 지도 위의 6개 파트를 누르면 그 파트의 최근 보고·진행 현황·대기 중인 결정 사항이 열립니다.

- 화면: 순수 HTML/CSS/JS (빌드 없음) → GitHub Pages
- 데이터: Firebase Realtime Database `pickle-office-aacd8` (`/office`)
- 로그인: Firebase Auth **Google 로그인**, `hjjoanne5@gmail.com` 이외 계정은 즉시 로그아웃 + 거부
- 잠금: DB 규칙이 로그인한 본인 계정만 읽기/쓰기 허용 (비로그인·타 계정 100% 차단)

```
pickle-office/
├─ index.html          잠금 화면 + 본부/작업실/지시 메모 3탭
├─ styles.css          우드·크림 톤 디자인 (아이소메트릭 지도 배지, 카드, 모션 토글)
├─ app.js              Google 로그인 · 소유자 검증 · /office 실시간 구독
├─ office-map.png      비서실 본부 아이소메트릭 일러스트
├─ firebase-config.js  Firebase 설정 + OWNER_EMAIL
├─ database.rules.json 콘솔에 게시한 규칙 사본
├─ deploy.sh           원커맨드 배포
└─ .nojekyll
```

---

## 1. 접속

> ### 👉 지금 열리는 주소: <https://pickle-office-aacd8.web.app>
> (Firebase Hosting · 2026-11-28 배포)

- 예비 주소: <https://pickle-office-aacd8.firebaseapp.com> (같은 화면)
- GitHub Pages 주소 <https://hjjoanne.github.io/pickle-office/> 는 저장소 Settings → Pages에서
  `Deploy from a branch` / `main` / `/(root)`를 켜면 같은 화면이 그대로 열립니다(현재 미설정).
- 로그인: **Google로 로그인** → `hjjoanne5@gmail.com` 선택
- 다른 계정으로 로그인하면 자료는 보이지 않고 `출입이 제한된 계정이에요` 화면이 뜬 뒤 자동 로그아웃됩니다.

## 2. Firebase

| 항목 | 값 |
| --- | --- |
| 프로젝트 | `pickle-office` (`pickle-office-aacd8`) · Spark 무료 |
| Realtime DB | `https://pickle-office-aacd8-default-rtdb.asia-southeast1.firebasedatabase.app` |
| Auth | Google 로그인 사용 설정 (지원 이메일 `hjjoanne5@gmail.com`, 공개용 이름 `효정 비서실`) |
| Hosting | `pickle-office-aacd8.web.app` · `pickle-office-aacd8.firebaseapp.com` |
| 승인된 도메인 | `localhost`, `pickle-office-aacd8.firebaseapp.com`, `pickle-office-aacd8.web.app`, **`hjjoanne.github.io`** |
| 콘솔 | <https://console.firebase.google.com/project/pickle-office-aacd8> |

### 보안 규칙 (`database.rules.json`)

```json
{
  "rules": {
    ".read": "auth != null && auth.token.email === 'hjjoanne5@gmail.com'",
    ".write": "auth != null && auth.token.email === 'hjjoanne5@gmail.com'"
  }
}
```

→ 로그인하지 않은 요청과 다른 계정은 `/`, `/rooms`, `/office` 어디도 읽고 쓸 수 없습니다(REST 401).
그래서 예전의 공개 REST API(다른 피클이 curl로 붙던 방식)는 더 이상 동작하지 않습니다. 비서실은 대표님 전용입니다.

> ⚠️ 이 저장소는 **공개**입니다. 그래서 실제 비서실 내용(파트 현황·주소·예약·민원 번호 등)은
> 저장소 파일에 두지 않고 **DB(`/office`)에만** 있습니다. 화면 코드에는 구조만 있고 데이터는 로그인 후에만 내려옵니다.

## 3. 데이터 구조 (`/office`)

```
office/
  meta        { title, owner, version, seededAt, updatedLabel }
  headLine    "대표님, 6개 파트가 가동 중이에요"
  parts/{key} { order, emoji, title, subtitle, badge{x,y}, status, tone,
                jumpTab, lastReport{at,text}, items[{label,state,detail}], decisions[] }
  routines[]  { id, emoji, title, times[], state, note }
  memos/{id}  { text, ts, mine }
```

`parts` 키: `command`(👑 지휘실) · `lodging`(🏠 숙소 운영) · `campaigns`(🎁 체험단·포인트) ·
`content`(📸 인스타·콘텐츠) · `sidejob`(💻 AI 부업) · `schedule`(📅 자동 가동 스케줄)

`badge.x`·`badge.y`는 `office-map.png` 위의 % 위치입니다. 파트를 옮기고 싶으면 이 값만 바꾸면 됩니다.

초기 자료(6개 파트 · 정기 루틴 11개, 2026-11-28 기준)는 2026-11-28에 DB `/office`로 한 번 넣어 두었습니다.
공개 저장소에는 사본을 두지 않습니다. 내용을 고칠 때는 Firebase 콘솔 → Realtime Database → `/office`에서 직접 수정하거나,
로그인한 화면의 **지시 메모**를 사용하세요.

## 4. 배포

**Firebase Hosting (지금 쓰는 주소)**
```bash
cd pickle-office
firebase deploy --only hosting --project pickle-office-aacd8
```
- `firebase.json`이 이 폴더를 그대로 올립니다(README·설정 파일은 제외).
- 처음 한 번은 `firebase login`이 필요합니다.

**GitHub Pages (선택)**
```bash
bash pickle-office/deploy.sh hjjoanne/pickle-office
```
- GitHub Pages: `main` / `/ (root)` — 저장소 Settings → Pages에서 직접 켜야 합니다.
- `office-map.png`를 바꾸면 그대로 커밋·푸시한 뒤 위 배포 명령을 한 번 더 실행하면 됩니다.

## 5. 화면 설명

- **잠금 화면** — 로그인 전에는 자료가 전혀 보이지 않고 `🔒 효정 님 전용 비서실` 안내만 표시됩니다.
- **본부** — 오피스 지도 위 6개 배지. 누르면 아래 패널에 `🗞 최근 보고 / 📋 진행 현황 / ❓ 대기 중인 결정 사항` 카드가 열립니다.
- **작업실 · 자동 가동** — 정기 루틴 카드(아침 브리핑, 인스타 4회, 네이버톡톡 30분, OneForma, Alignerr, 크라우드워크, 엄마집 배송, 아고다 감시, 예약 알림 등)와 상태 배지.
- **지시 메모** — 로그인한 본인 계정으로 DB에 저장되는 실시간 메모. 나중에 이어서 할 지시를 남기는 곳.
- **움직임 ON/OFF** — 배지·연결 표시의 애니메이션을 끕니다(휴대폰 배터리·멀미 대비).
