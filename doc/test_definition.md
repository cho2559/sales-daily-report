# 영업 일일 보고 시스템 테스트 명세서

---

## 1. 테스트 전략

### 1.1 테스트 범위

| 테스트 유형 | 범위 | 도구 |
|-------------|------|------|
| API 테스트 | 전체 엔드포인트 | Vitest + Supertest |
| 통합 테스트 | 주요 업무 흐름 (보고서 작성→제출→검토) | Vitest |
| E2E 테스트 | 핵심 사용자 시나리오 | Playwright |

### 1.2 테스트 환경

| 항목 | 내용 |
|------|------|
| 데이터베이스 | MongoDB (테스트 전용 인스턴스) |
| 인증 | 테스트용 JWT 토큰 (만료 시간 24시간) |
| 기준 데이터 | 각 테스트 suite 시작 전 seed 데이터 초기화 |

### 1.3 테스트 계정 (Seed Data)

| 계정명 | 이메일 | 역할 |
|--------|--------|------|
| 홍길동 | hong@test.com | SALESPERSON |
| 이영희 | lee@test.com | SALESPERSON |
| 김팀장 | kim@test.com | MANAGER |
| 관리자 | admin@test.com | ADMIN |

### 1.4 우선순위 기준

| 우선순위 | 설명 |
|----------|------|
| P1 | 핵심 기능 — 반드시 통과해야 릴리스 가능 |
| P2 | 주요 기능 — 통과 권장, 실패 시 검토 필요 |
| P3 | 보조 기능 — 시간 여유가 있을 때 수행 |

---

## 2. 인증 (Auth) 테스트

### TC-AUTH-001 정상 로그인
- **우선순위**: P1
- **API**: `POST /api/auth/login`
- **사전 조건**: 홍길동 계정이 DB에 존재
- **입력**:
  ```json
  { "email": "hong@test.com", "password": "test1234" }
  ```
- **기대 결과**:
  - HTTP 200
  - `data.token` 존재 (JWT 형식)
  - `data.user.role` = `"SALESPERSON"`

---

### TC-AUTH-002 잘못된 비밀번호 로그인 실패
- **우선순위**: P1
- **API**: `POST /api/auth/login`
- **입력**:
  ```json
  { "email": "hong@test.com", "password": "wrong_password" }
  ```
- **기대 결과**:
  - HTTP 401
  - `error.code` = `"UNAUTHORIZED"`

---

### TC-AUTH-003 존재하지 않는 이메일 로그인 실패
- **우선순위**: P1
- **API**: `POST /api/auth/login`
- **입력**:
  ```json
  { "email": "nobody@test.com", "password": "test1234" }
  ```
- **기대 결과**:
  - HTTP 401
  - `error.code` = `"UNAUTHORIZED"`

---

### TC-AUTH-004 토큰 없이 인증 필요 API 호출
- **우선순위**: P1
- **API**: `GET /api/reports` (Authorization 헤더 없음)
- **기대 결과**:
  - HTTP 401
  - `error.code` = `"UNAUTHORIZED"`

---

### TC-AUTH-005 정상 로그아웃
- **우선순위**: P2
- **API**: `POST /api/auth/logout`
- **사전 조건**: 로그인 상태
- **기대 결과**:
  - HTTP 200
  - 이후 해당 토큰으로 API 호출 시 401 반환

---

## 3. 영업 사원 (Users) 테스트

### TC-USR-001 사원 목록 조회 — ADMIN 권한
- **우선순위**: P1
- **API**: `GET /api/users`
- **사전 조건**: admin@test.com 토큰 사용
- **기대 결과**:
  - HTTP 200
  - `data.items` 배열 반환
  - `data.total` ≥ 4 (seed 계정 수)

---

### TC-USR-002 사원 목록 조회 — SALESPERSON 권한 거부
- **우선순위**: P1
- **API**: `GET /api/users`
- **사전 조건**: hong@test.com (SALESPERSON) 토큰 사용
- **기대 결과**:
  - HTTP 403
  - `error.code` = `"FORBIDDEN"`

---

### TC-USR-003 사원 등록
- **우선순위**: P1
- **API**: `POST /api/users`
- **사전 조건**: ADMIN 토큰
- **입력**:
  ```json
  {
    "name": "박신입",
    "email": "park@test.com",
    "password": "init1234",
    "role": "SALESPERSON",
    "department": "영업2팀"
  }
  ```
- **기대 결과**:
  - HTTP 201
  - `data.user_id` 생성됨
  - `data.email` = `"park@test.com"`

---

### TC-USR-004 사원 등록 — 이메일 중복
- **우선순위**: P1
- **API**: `POST /api/users`
- **사전 조건**: ADMIN 토큰, hong@test.com 이미 존재
- **입력**: `email: "hong@test.com"`
- **기대 결과**:
  - HTTP 409
  - `error.code` = `"CONFLICT"`

---

### TC-USR-005 사원 등록 — 필수 필드 누락
- **우선순위**: P2
- **API**: `POST /api/users`
- **입력**: `email` 필드 없음
- **기대 결과**:
  - HTTP 400
  - `error.code` = `"VALIDATION_ERROR"`

---

### TC-USR-006 사원 수정
- **우선순위**: P2
- **API**: `PUT /api/users/:userId`
- **사전 조건**: ADMIN 토큰
- **입력**: `{ "department": "영업3팀" }`
- **기대 결과**:
  - HTTP 200
  - `data.department` = `"영업3팀"`

---

### TC-USR-007 사원 삭제
- **우선순위**: P2
- **API**: `DELETE /api/users/:userId`
- **사전 조건**: ADMIN 토큰
- **기대 결과**:
  - HTTP 200
  - 삭제 후 해당 userId로 조회 시 404 반환

---

## 4. 고객 (Customers) 테스트

### TC-CUS-001 고객 목록 조회 — 전체 역할 가능
- **우선순위**: P1
- **API**: `GET /api/customers`
- **사전 조건**: SALESPERSON 토큰
- **기대 결과**:
  - HTTP 200
  - `data.items` 배열 반환

---

### TC-CUS-002 고객 목록 — 키워드 검색
- **우선순위**: P2
- **API**: `GET /api/customers?keyword=ABC`
- **기대 결과**:
  - HTTP 200
  - 반환된 모든 항목의 `company_name` 또는 `contact_person`에 "ABC" 포함

---

### TC-CUS-003 고객 목록 — 상태 필터
- **우선순위**: P2
- **API**: `GET /api/customers?status=ACTIVE`
- **기대 결과**:
  - HTTP 200
  - 반환된 모든 항목의 `status` = `"ACTIVE"`

---

### TC-CUS-004 고객 등록
- **우선순위**: P1
- **API**: `POST /api/customers`
- **사전 조건**: ADMIN 토큰
- **입력**:
  ```json
  {
    "company_name": "신규상사",
    "contact_person": "최담당",
    "industry": "유통",
    "status": "ACTIVE"
  }
  ```
- **기대 결과**:
  - HTTP 201
  - `data.customer_id` 생성됨

---

### TC-CUS-005 고객 등록 — SALESPERSON 권한 거부
- **우선순위**: P1
- **API**: `POST /api/customers`
- **사전 조건**: SALESPERSON 토큰
- **기대 결과**:
  - HTTP 403

---

### TC-CUS-006 고객 수정 — 상태 비활성화
- **우선순위**: P2
- **API**: `PUT /api/customers/:customerId`
- **입력**: `{ "status": "INACTIVE" }`
- **기대 결과**:
  - HTTP 200
  - `data.status` = `"INACTIVE"`

---

### TC-CUS-007 존재하지 않는 고객 조회
- **우선순위**: P2
- **API**: `GET /api/customers/nonexistent_id`
- **기대 결과**:
  - HTTP 404
  - `error.code` = `"NOT_FOUND"`

---

## 5. 일일 보고서 (Daily Reports) 테스트

### TC-RPT-001 보고서 생성 — 정상
- **우선순위**: P1
- **API**: `POST /api/reports`
- **사전 조건**: hong@test.com (SALESPERSON) 토큰, 오늘 날짜 보고서 없음
- **입력**:
  ```json
  {
    "report_date": "2026-05-20",
    "visit_records": [
      { "customer_id": "cus_001", "visit_content": "미팅 진행", "visit_order": 1 }
    ],
    "report_items": [
      { "item_type": "PROBLEM", "content": "계약 지연", "item_order": 1 },
      { "item_type": "PLAN", "content": "내일 후속 연락", "item_order": 1 }
    ]
  }
  ```
- **기대 결과**:
  - HTTP 201
  - `data.status` = `"DRAFT"`
  - `data.salesperson_id` = 로그인한 사원 ID

---

### TC-RPT-002 보고서 생성 — 같은 날짜 중복 방지
- **우선순위**: P1
- **API**: `POST /api/reports`
- **사전 조건**: 2026-05-20 보고서 이미 존재
- **입력**: `report_date: "2026-05-20"`
- **기대 결과**:
  - HTTP 409
  - `error.code` = `"CONFLICT"`

---

### TC-RPT-003 보고서 생성 — MANAGER 권한 거부
- **우선순위**: P1
- **API**: `POST /api/reports`
- **사전 조건**: kim@test.com (MANAGER) 토큰
- **기대 결과**:
  - HTTP 403

---

### TC-RPT-004 보고서 목록 조회 — SALESPERSON은 본인 것만
- **우선순위**: P1
- **API**: `GET /api/reports`
- **사전 조건**: hong@test.com 토큰. 홍길동·이영희 각각 보고서 존재
- **기대 결과**:
  - HTTP 200
  - 반환된 모든 항목의 `salesperson.user_id` = 홍길동 ID

---

### TC-RPT-005 보고서 목록 조회 — MANAGER는 전체 조회
- **우선순위**: P1
- **API**: `GET /api/reports`
- **사전 조건**: kim@test.com (MANAGER) 토큰
- **기대 결과**:
  - HTTP 200
  - 홍길동·이영희 보고서 모두 포함

---

### TC-RPT-006 보고서 목록 — 날짜 필터
- **우선순위**: P2
- **API**: `GET /api/reports?date_from=2026-05-19&date_to=2026-05-20`
- **기대 결과**:
  - 반환된 모든 항목의 `report_date`가 범위 내

---

### TC-RPT-007 보고서 단건 조회 — 방문 기록·항목·댓글 포함
- **우선순위**: P1
- **API**: `GET /api/reports/:reportId`
- **기대 결과**:
  - HTTP 200
  - `data.visit_records` 배열 존재
  - `data.report_items` 배열 존재
  - 각 `report_items[].comments` 배열 존재

---

### TC-RPT-008 보고서 수정 — DRAFT 상태
- **우선순위**: P1
- **API**: `PUT /api/reports/:reportId`
- **사전 조건**: DRAFT 상태 보고서, 본인 계정
- **입력**: 방문 기록 1건 추가
- **기대 결과**:
  - HTTP 200
  - 조회 시 방문 기록 수 증가 확인

---

### TC-RPT-009 보고서 수정 — SUBMITTED 상태에서 거부
- **우선순위**: P1
- **API**: `PUT /api/reports/:reportId`
- **사전 조건**: SUBMITTED 상태 보고서
- **기대 결과**:
  - HTTP 403 또는 409

---

### TC-RPT-010 보고서 제출
- **우선순위**: P1
- **API**: `PATCH /api/reports/:reportId/submit`
- **사전 조건**: DRAFT 상태 보고서, 본인 계정
- **기대 결과**:
  - HTTP 200
  - `data.status` = `"SUBMITTED"`

---

### TC-RPT-011 보고서 제출 — 이미 제출된 보고서 재제출 거부
- **우선순위**: P2
- **API**: `PATCH /api/reports/:reportId/submit`
- **사전 조건**: SUBMITTED 상태 보고서
- **기대 결과**:
  - HTTP 409 또는 400

---

### TC-RPT-012 보고서 검토완료 처리
- **우선순위**: P1
- **API**: `PATCH /api/reports/:reportId/review`
- **사전 조건**: SUBMITTED 상태 보고서, MANAGER 토큰
- **기대 결과**:
  - HTTP 200
  - `data.status` = `"REVIEWED"`

---

### TC-RPT-013 보고서 검토완료 — SALESPERSON 권한 거부
- **우선순위**: P1
- **API**: `PATCH /api/reports/:reportId/review`
- **사전 조건**: SALESPERSON 토큰
- **기대 결과**:
  - HTTP 403

---

### TC-RPT-014 타인 보고서 수정 거부
- **우선순위**: P1
- **API**: `PUT /api/reports/:reportId`
- **사전 조건**: 이영희의 보고서를 홍길동 토큰으로 수정 시도
- **기대 결과**:
  - HTTP 403

---

## 6. 방문 기록 (Visit Records) 테스트

### TC-VIS-001 방문 기록 추가
- **우선순위**: P1
- **API**: `POST /api/reports/:reportId/visits`
- **사전 조건**: DRAFT 상태 보고서, 본인 계정
- **입력**:
  ```json
  { "customer_id": "cus_001", "visit_content": "2차 미팅", "visit_order": 2 }
  ```
- **기대 결과**:
  - HTTP 201
  - `data.visit_id` 생성됨

---

### TC-VIS-002 방문 기록 추가 — 비활성 고객 선택 거부
- **우선순위**: P2
- **API**: `POST /api/reports/:reportId/visits`
- **입력**: `customer_id` = INACTIVE 상태 고객
- **기대 결과**:
  - HTTP 400 또는 422

---

### TC-VIS-003 방문 기록 수정
- **우선순위**: P1
- **API**: `PUT /api/reports/:reportId/visits/:visitId`
- **입력**: `{ "visit_content": "수정된 방문 내용" }`
- **기대 결과**:
  - HTTP 200
  - `data.visit_content` = `"수정된 방문 내용"`

---

### TC-VIS-004 방문 기록 삭제
- **우선순위**: P1
- **API**: `DELETE /api/reports/:reportId/visits/:visitId`
- **기대 결과**:
  - HTTP 200
  - 보고서 조회 시 해당 visit_id 제거 확인

---

### TC-VIS-005 방문 기록 추가 — SUBMITTED 보고서에서 거부
- **우선순위**: P1
- **API**: `POST /api/reports/:reportId/visits`
- **사전 조건**: SUBMITTED 상태 보고서
- **기대 결과**:
  - HTTP 403 또는 409

---

## 7. 과제·계획 항목 (Report Items) 테스트

### TC-ITM-001 Problem 항목 추가
- **우선순위**: P1
- **API**: `POST /api/reports/:reportId/items`
- **사전 조건**: DRAFT 보고서
- **입력**:
  ```json
  { "item_type": "PROBLEM", "content": "신규 과제", "item_order": 2 }
  ```
- **기대 결과**:
  - HTTP 201
  - `data.item_type` = `"PROBLEM"`

---

### TC-ITM-002 Plan 항목 추가
- **우선순위**: P1
- **API**: `POST /api/reports/:reportId/items`
- **입력**:
  ```json
  { "item_type": "PLAN", "content": "내일 계획", "item_order": 1 }
  ```
- **기대 결과**:
  - HTTP 201
  - `data.item_type` = `"PLAN"`

---

### TC-ITM-003 잘못된 item_type 거부
- **우선순위**: P2
- **API**: `POST /api/reports/:reportId/items`
- **입력**: `{ "item_type": "INVALID", "content": "..." }`
- **기대 결과**:
  - HTTP 400
  - `error.code` = `"VALIDATION_ERROR"`

---

### TC-ITM-004 항목 수정
- **우선순위**: P1
- **API**: `PUT /api/reports/:reportId/items/:itemId`
- **입력**: `{ "content": "수정된 내용" }`
- **기대 결과**:
  - HTTP 200
  - `data.content` = `"수정된 내용"`

---

### TC-ITM-005 항목 삭제
- **우선순위**: P1
- **API**: `DELETE /api/reports/:reportId/items/:itemId`
- **기대 결과**:
  - HTTP 200
  - 보고서 조회 시 해당 item_id 제거 확인

---

## 8. 댓글 (Comments) 테스트

### TC-CMT-001 댓글 등록 — MANAGER
- **우선순위**: P1
- **API**: `POST /api/items/:itemId/comments`
- **사전 조건**: kim@test.com (MANAGER) 토큰, SUBMITTED 보고서의 항목
- **입력**:
  ```json
  { "content": "확인했습니다. 계속 진행하세요." }
  ```
- **기대 결과**:
  - HTTP 201
  - `data.commenter.user_id` = 김팀장 ID
  - `data.comment_id` 생성됨

---

### TC-CMT-002 댓글 등록 — SALESPERSON 권한 거부
- **우선순위**: P1
- **API**: `POST /api/items/:itemId/comments`
- **사전 조건**: SALESPERSON 토큰
- **기대 결과**:
  - HTTP 403

---

### TC-CMT-003 댓글 수정 — 본인 댓글
- **우선순위**: P2
- **API**: `PUT /api/items/:itemId/comments/:commentId`
- **사전 조건**: 본인(MANAGER)이 작성한 댓글
- **입력**: `{ "content": "수정된 댓글" }`
- **기대 결과**:
  - HTTP 200
  - `data.content` = `"수정된 댓글"`

---

### TC-CMT-004 댓글 수정 — 타인 댓글 거부
- **우선순위**: P1
- **API**: `PUT /api/items/:itemId/comments/:commentId`
- **사전 조건**: 다른 MANAGER가 작성한 댓글
- **기대 결과**:
  - HTTP 403

---

### TC-CMT-005 댓글 삭제 — 본인 댓글
- **우선순위**: P2
- **API**: `DELETE /api/items/:itemId/comments/:commentId`
- **사전 조건**: 본인이 작성한 댓글
- **기대 결과**:
  - HTTP 200
  - 항목 조회 시 해당 comment_id 제거 확인

---

### TC-CMT-006 존재하지 않는 항목에 댓글 등록
- **우선순위**: P2
- **API**: `POST /api/items/nonexistent_id/comments`
- **기대 결과**:
  - HTTP 404

---

## 9. 통합 테스트 — 핵심 업무 흐름

### TC-INT-001 보고서 작성 → 제출 → 검토 전체 흐름
- **우선순위**: P1
- **시나리오**:

| 단계 | 행위자 | 동작 | 기대 결과 |
|------|--------|------|-----------|
| 1 | 홍길동 | `POST /api/reports` | 201, status=DRAFT |
| 2 | 홍길동 | `POST /api/reports/:id/visits` | 201, 방문 기록 추가 |
| 3 | 홍길동 | `POST /api/reports/:id/items` (PROBLEM) | 201 |
| 4 | 홍길동 | `POST /api/reports/:id/items` (PLAN) | 201 |
| 5 | 홍길동 | `PATCH /api/reports/:id/submit` | 200, status=SUBMITTED |
| 6 | 김팀장 | `GET /api/reports/:id` | 200, 보고서 전체 내용 조회 |
| 7 | 김팀장 | `POST /api/items/:itemId/comments` | 201, 댓글 등록 |
| 8 | 김팀장 | `PATCH /api/reports/:id/review` | 200, status=REVIEWED |
| 9 | 홍길동 | `GET /api/reports/:id` | 200, 댓글 포함 조회 확인 |

---

### TC-INT-002 보고서 임시저장 후 재편집
- **우선순위**: P1
- **시나리오**:

| 단계 | 동작 | 기대 결과 |
|------|------|-----------|
| 1 | 보고서 생성 (DRAFT) | 201 |
| 2 | 방문 기록 2건 추가 | 201 × 2 |
| 3 | 보고서 재조회 | visit_records 2건 확인 |
| 4 | `PUT /api/reports/:id` — 방문 기록 1건 삭제 포함 수정 | 200 |
| 5 | 보고서 재조회 | visit_records 1건으로 변경 확인 |

---

### TC-INT-003 다수 영업 사원 보고서 격리 확인
- **우선순위**: P1
- **시나리오**:

| 단계 | 동작 | 기대 결과 |
|------|------|-----------|
| 1 | 홍길동이 보고서 생성 | 201 |
| 2 | 이영희가 보고서 생성 | 201 |
| 3 | 홍길동 토큰으로 `GET /api/reports` | 홍길동 보고서만 반환 |
| 4 | 홍길동 토큰으로 이영희 보고서 수정 시도 | 403 |
| 5 | 김팀장 토큰으로 `GET /api/reports` | 양쪽 보고서 모두 반환 |

---

## 10. E2E 테스트 (Playwright)

### TC-E2E-001 영업 사원 — 로그인 후 보고서 작성 및 제출
- **우선순위**: P1
- **시나리오**:
  1. `/` 접속 → 로그인 화면(SCR-001) 표시 확인
  2. hong@test.com / test1234 입력 후 로그인
  3. 대시보드(SCR-100) 이동 확인
  4. "오늘 보고서 작성" 버튼 클릭 → SCR-102 이동
  5. 방문 기록 행 추가 → 고객 선택 + 내용 입력
  6. Problem 항목 입력, Plan 항목 입력
  7. "임시저장" 클릭 → DRAFT 저장 확인
  8. "제출" 클릭 → 상태 SUBMITTED 변경 확인
  9. 제출 후 상세 화면(SCR-103) 이동 및 읽기 전용 확인

---

### TC-E2E-002 상급자 — 보고서 조회 및 댓글 작성
- **우선순위**: P1
- **시나리오**:
  1. kim@test.com으로 로그인 → 대시보드(SCR-200) 확인
  2. "전체 보고서 목록" 메뉴 클릭 → SCR-201 이동
  3. 홍길동의 SUBMITTED 보고서 클릭 → SCR-202 이동
  4. Problem 항목에 댓글 입력 후 "등록" 클릭
  5. 댓글 목록에 방금 입력한 댓글 표시 확인
  6. "검토완료 처리" 버튼 클릭 → 상태 REVIEWED 변경 확인

---

### TC-E2E-003 관리자 — 고객 등록 및 목록 확인
- **우선순위**: P2
- **시나리오**:
  1. admin@test.com으로 로그인
  2. GNB "고객 관리" 클릭 → SCR-300 이동
  3. "+ 고객 등록" 클릭 → SCR-301 이동
  4. 필수 항목 입력 후 "저장"
  5. SCR-300 목록에 신규 고객 표시 확인

---

### TC-E2E-004 권한별 GNB 메뉴 노출 검증
- **우선순위**: P2
- **시나리오**:

| 역할 | 기대 메뉴 | 미표시 메뉴 |
|------|-----------|-------------|
| SALESPERSON | 대시보드, 내 보고서 | 전체 보고서, 고객 관리, 사원 관리 |
| MANAGER | 대시보드, 전체 보고서 | 내 보고서, 고객 관리, 사원 관리 |
| ADMIN | 전체 메뉴 | 없음 |

---

## 11. 테스트 케이스 요약

| 영역 | 총 케이스 | P1 | P2 | P3 |
|------|:---------:|:--:|:--:|:--:|
| 인증 | 5 | 4 | 1 | 0 |
| 영업 사원 | 7 | 3 | 4 | 0 |
| 고객 | 7 | 3 | 4 | 0 |
| 일일 보고서 | 14 | 10 | 4 | 0 |
| 방문 기록 | 5 | 4 | 1 | 0 |
| 과제·계획 | 5 | 3 | 2 | 0 |
| 댓글 | 6 | 3 | 3 | 0 |
| 통합 테스트 | 3 | 3 | 0 | 0 |
| E2E 테스트 | 4 | 2 | 2 | 0 |
| **합계** | **56** | **35** | **21** | **0** |
