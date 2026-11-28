/* =========================================================
   효정 비서실 본부 — 초기 데이터 (2026-11-28 현재)
   ---------------------------------------------------------
   · Firebase(/office)가 비어 있을 때 대표님이 로그인하면
     이 내용을 그대로 한 번 올립니다.
   · 파트 배지 좌표(badge.x, badge.y)는 office-map.png 위의 % 위치입니다.
   ========================================================= */

window.OFFICE_SEED = {
  meta: {
    title: "효정 비서실 본부",
    owner: "hjjoanne5@gmail.com",
    version: 2,
    seededAt: "2026-11-28",
    updatedLabel: "2026-11-28 12:40 기준"
  },

  headLine: "대표님, 6개 파트가 가동 중이에요",

  parts: {
    command: {
      order: 1,
      emoji: "👑",
      title: "지휘실",
      subtitle: "오늘 브리핑 · 요약",
      badge: { x: 51, y: 36 },
      status: "가동 중",
      tone: "ok",
      lastReport: {
        at: "11-28 12:32",
        text: "토요일 아침 브리핑 보냈고, 3대 루틴 중 블로그 '물건 리뷰' 2건(35·36번)과 인스타 09:30 업로드까지 끝났어요. 지금은 스타일씨 오라덴스 마지막 인증과 리워딩스 확인을 마무리하는 중이에요."
      },
      items: [
        { label: "아침 3대 루틴", state: "진행", detail: "포인트 수집 · 블로그 '물건 리뷰' 2건 · 0원 체험단 전수 지원" },
        { label: "블로그 '물건 리뷰' 36건", state: "완료", detail: "11-28 35번 유닉스 판고데기 · 36번 키친아트 미니 전기밥솥 발행" },
        { label: "인스타 09:30 1회차", state: "완료", detail: "@what.the.helly25 하루 4회 중 첫 회차" },
        { label: "오늘 마무리 작업", state: "진행", detail: "스타일씨 오라덴스 왕칫솔 인증 · 리워딩스·아이디어스 확인" }
      ],
      decisions: [
        "블로그 35번 평점 표기(본문 4.5 / 링크 카드 4.6)를 고칠지",
        "크렌시아침대 12-01 배송 약속 — 보상 요구와 취소 중 어느 쪽으로 갈지",
        "종근당건강 홍삼 배송 건, 받으셨으면 구매확정(+3,000원 포토리뷰)할지"
      ]
    },

    lodging: {
      order: 2,
      emoji: "🏠",
      title: "숙소 운영",
      subtitle: "에비 창천동 102호 · 방음 · 아고다/부킹",
      badge: { x: 72, y: 45 },
      status: "확인 필요",
      tone: "wait",
      lastReport: {
        at: "11-26 10:21",
        text: "돌차음재 4T 500×500 50장(220,000원)과 Novaz 퀸 침대프레임이 에비로 들어왔어요. 외국인 게스트용 멀티쿠커·보일러 안내 이미지는 'Temperature' 표기로 고쳐서 다시 넣어 뒀어요."
      },
      items: [
        { label: "국민신문고 방음벽 민원", state: "대기", detail: "접수 1AA-2611-0697888 (11-17 18:57) · 진행 상황 재조회 대기" },
        { label: "돌차음재 4T 50장", state: "완료", detail: "디자인방음 220,000원 · 11-25 도착분" },
        { label: "Novaz 퀸 침대프레임", state: "대기", detail: "자택 47,840원 · 에비 59,800원 2건 — 중복 여부 확인 필요" },
        { label: "게스트 안내 이미지", state: "완료", detail: "마이디어 멀티쿠커 MTO2300WH · 린나이 보일러 영어판" },
        { label: "정부·서울시 인증 신청", state: "대기", detail: "12-04(금) 09:30 알림 예약" },
        { label: "현관문·창문틈 방음", state: "대기", detail: "자석방음재 하루꿈 22,090원 / 창문틈 피플피+코멧 18,490원 후보" }
      ],
      decisions: [
        "침대프레임 2건이 중복인지, 하나를 취소할지",
        "현관 자석방음재 + 창문틈 방음 조합 최종 선택",
        "샷시 5T·6T 견적 확인 후 공사 진행할지"
      ]
    },

    campaigns: {
      order: 3,
      emoji: "🎁",
      title: "체험단·포인트",
      subtitle: "스타일씨 · 리워딩스 · 아이디어스 · 블로그 36건",
      badge: { x: 23, y: 52 },
      status: "가동 중",
      tone: "ok",
      lastReport: {
        at: "11-28 12:30",
        text: "스타일씨 탠저린(쿠팡·블로그·인증)과 아이디어스 카드지갑은 끝났어요. 오라덴스 왕칫솔만 마켓컬리 후기와 스타일씨 마지막 인증을 남기고 마무리 중이에요."
      },
      items: [
        { label: "큐어유 셀라쉴드", state: "진행", detail: "스타일씨 검수중 28,900C · 12-19 승인 예정" },
        { label: "리워딩스 파이벌", state: "진행", detail: "rv_id 245929 · 17,200P 검수중" },
        { label: "어피즈 선스틱", state: "진행", detail: "rv_id 250353 · 분당 배송 · 12-02 마감" },
        { label: "메디톨드", state: "진행", detail: "롱폼 12-01 마감 · 헤어 앰플 12-05" },
        { label: "안국건강 마그네슘", state: "대기", detail: "20,500C · 11-27 마감분 — 결제 방식 확인" },
        { label: "0원 신청 확대", state: "진행", detail: "택배의여왕·링블·SSG.COM·11번가 · 배송비 포함 0원만" }
      ],
      decisions: [
        "안국건강 마그네슘 결제(참새마트 경유 쿠팡) 진행할지 — 결제 전 허락 필요",
        "링블 정보 부족 8건, 계속 보류로 둘지"
      ]
    },

    content: {
      order: 4,
      emoji: "📸",
      title: "인스타·콘텐츠",
      subtitle: "@what.the.helly25 하루 4회 · 쇼츠/릴스",
      badge: { x: 44, y: 55 },
      status: "가동 중",
      tone: "ok",
      lastReport: {
        at: "11-28 09:30",
        text: "오늘 09:30 1회차 업로드 완료했어요. 13:00·17:30·21:00에 이어서 올라가요. 얼굴은 빼고 목소리 내레이션 넣는 규칙 그대로 갑니다."
      },
      items: [
        { label: "하루 4회 업로드", state: "진행", detail: "09:30 · 13:00 · 17:30 · 21:00" },
        { label: "톤 규칙", state: "완료", detail: "20대 여성 말투 · 한/영 · AI 티 없는 웃긴 톤" },
        { label: "얼굴 제외 · 내레이션", state: "완료", detail: "11-24부터 적용 중" },
        { label: "릴스 업로드 경로", state: "완료", detail: "Meta Business Suite 릴스 작성기 경유" },
        { label: "협찬 쇼츠·릴스", state: "진행", detail: "드래곤바 쇼츠 e8lALGjbaNk · 태그바이 앱 제출 11-29" }
      ],
      decisions: []
    },

    sidejob: {
      order: 5,
      emoji: "💻",
      title: "AI 부업",
      subtitle: "OneForma · DataAnnotation · Alignerr · Outlier",
      badge: { x: 32, y: 73 },
      status: "가동 중",
      tone: "ok",
      lastReport: {
        at: "11-26 19:50",
        text: "OneForma Rubik 2건 통과, LightSpeed는 80%로 불합격했어요. DataAnnotation 만화 설문은 마쳤고, 매일 10:00·19:00에 Alignerr 남은 공고를 지원하고 있어요."
      },
      items: [
        { label: "OneForma", state: "진행", detail: "자격시험 Rubik 2건 통과 · LightSpeed(80%) 불합격" },
        { label: "DataAnnotation", state: "완료", detail: "만화 설문 과제 완료 (11-26)" },
        { label: "Alignerr 데일리 지원", state: "진행", detail: "하루 5건 한도 · 10:00 / 19:00" },
        { label: "Outlier", state: "진행", detail: "비하이브 시급 $28.83 · 에어티엠 USDC 정산" },
        { label: "정산 경로", state: "대기", detail: "PayPal 연결 · W-8BEN 제출 → 페이오니어 순" }
      ],
      decisions: [
        "OneForma LightSpeed 재응시할지 (80%로 불합격)",
        "비슷한 AI 부업 플랫폼을 더 지원할지"
      ]
    },

    schedule: {
      order: 6,
      emoji: "📅",
      title: "자동 가동 스케줄",
      subtitle: "정기 루틴 11개",
      badge: { x: 81, y: 76 },
      status: "11개 가동",
      tone: "ok",
      jumpTab: "work",
      lastReport: {
        at: "11-28 12:40",
        text: "지금 11개 루틴이 돌고 있어요. 30분·1시간 간격 감시까지 포함이에요. 아래 버튼을 누르면 작업실로 이동해요."
      },
      items: [
        { label: "매일 도는 루틴", state: "진행", detail: "아침 브리핑 · 인스타 4회 · OneForma 2회 · Alignerr 2회 · 크라우드웍스 · 엄마집 배송 2회" },
        { label: "간격 감시", state: "진행", detail: "네이버톡톡 30분 · 아고다 하이퐁 1시간" },
        { label: "예약 알림", state: "대기", detail: "창천동 정부인증 12-04 · 신한카드 2027-02-01" },
        { label: "일시 중지", state: "멈춤", detail: "옥션 10시 퀴즈·리워딩스 (오늘 1회성)" }
      ],
      decisions: []
    }
  },

  routines: [
    { id: "morning", emoji: "☀️", title: "아침 종합 브리핑", times: ["매일 07:59"], state: "가동 중", note: "밤사이 소식 + 오늘 일정 + 3대 루틴 브리핑" },
    { id: "insta", emoji: "📸", title: "인스타 하루 4회 업로드", times: ["09:30", "13:00", "17:30", "21:00"], state: "가동 중", note: "@what.the.helly25 · 얼굴 제외 · 목소리 내레이션" },
    { id: "talktalk", emoji: "💬", title: "네이버톡톡 답장 확인", times: ["30분마다"], state: "가동 중", note: "최근 확인 06:44 · 새 메시지 없음" },
    { id: "oneforma", emoji: "📧", title: "OneForma 쿠팡·쇼핑메일 제출", times: ["10:00", "20:00"], state: "가동 중", note: "쇼핑 메일 모아서 OneForma에 자동 제출" },
    { id: "alignerr", emoji: "🎯", title: "Alignerr 데일리 지원", times: ["10:00", "19:00"], state: "가동 중", note: "하루 5건까지 남은 공고 지원" },
    { id: "crowdworks", emoji: "🖼️", title: "크라우드웍스 새 차수 감시", times: ["10:00"], state: "가동 중", note: "새 차수·참여 가능 프로젝트 뜨면 알림" },
    { id: "mom", emoji: "📦", title: "엄마집 협찬 배송완료 가이드", times: ["10:30", "18:30"], state: "가동 중", note: "분당 댁 배송 완료 시 어머님께 촬영 가이드 알림" },
    { id: "agoda", emoji: "🏨", title: "아고다 하이퐁 숙소 확정 답장 감시", times: ["1시간마다"], state: "가동 중", note: "예약 17973642 · 숙소·아고다 답장 확인" },
    { id: "gov", emoji: "🏠", title: "창천동 숙소 정부인증 신청 알림", times: ["12-04 09:30"], state: "대기", note: "1회성 예약 알림" },
    { id: "shinhan", emoji: "💳", title: "신한카드 만기 대체발급 알림", times: ["2027-02-01 09:30"], state: "대기", note: "알뜰교통 신한카드 S20 체크 · 유효기간 2027-03" },
    { id: "auction", emoji: "🪙", title: "옥션 10시 퀴즈·리워딩스 확인", times: ["10:05"], state: "멈춤", note: "오늘 1회성 · 현재 일시중지" }
  ],

  memos: [
    {
      text: "비서실 본부 문 열었어요, 대표님 👑\n지도에서 파트를 누르면 그 파트 최근 보고가 바로 열려요.",
      ts: Date.parse("2026-11-28T12:40:00+09:00"),
      mine: false
    }
  ]
};
