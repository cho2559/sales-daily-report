# 영업 일일 보고 시스템 API 명세서

## 공통 사항

### Base URL
```
/api
```

### 인증
모든 API는 로그인 후 발급된 JWT 토큰을 `Authorization` 헤더에 포함해야 합니다.
```
Authorization: Bearer {token}
```

### 공통 응답 형식
```json
{
  "success": true,
  "data": { ... }
}
```
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "오류 메시지"
  }
}
```

### 공통 오류 코드

| HTTP 상태 | 코드 | 설명 |
|-----------|------|------|
| 400 | VALIDATION_ERROR | 요청 파라미터 오류 |
| 401 | UNAUTHORIZED | 인증 토큰 없음 또는 만료 |
| 403 | FORBIDDEN | 권한 없음 |
| 404 | NOT_FOUND | 리소스 없음 |
| 409 | CONFLICT | 중복 데이터 (예: 같은 날 보고서 중복) |
| 500 | INTERNAL_ERROR | 서버 내부 오류 |

### 역할 (Role)

| 값 | 설명 |
|----|------|
| `SALESPERSON` | 영업 사원 |
| `MANAGER` | 상급자 |
| `ADMIN` | 관리자 (마스터 관리 권한 포함) |

---

## 1. 인증 (Auth)

### 1.1 로그인

```
POST /api/auth/login
```

**Request Body**
```json
{
  "email": "hong@company.com",
  "password": "password123"
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "user_id": "usr_001",
      "name": "홍길동",
      "email": "hong@company.com",
      "role": "SALESPERSON",
      "department": "영업1팀"
    }
  }
}
```

**Response 401** — 이메일 또는 비밀번호 불일치
```json
{
  "success": false,
  "error": { "code": "UNAUTHORIZED", "message": "이메일 또는 비밀번호가 올바르지 않습니다." }
}
```

---

### 1.2 로그아웃

```
POST /api/auth/logout
```

**Response 200**
```json
{
  "success": true,
  "data": null
}
```

---

## 2. 영업 사원 (Users)

> 목록·등록·수정·삭제는 `ADMIN`만 가능. 본인 정보 조회는 전체 역할 가능.

### 2.1 사원 목록 조회

```
GET /api/users
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|:----:|------|
| `name` | string | - | 이름 검색 (부분 일치) |
| `role` | string | - | 역할 필터 (`SALESPERSON` \| `MANAGER` \| `ADMIN`) |
| `page` | number | - | 페이지 번호 (기본값: 1) |
| `limit` | number | - | 페이지당 건수 (기본값: 20) |

**Response 200**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "user_id": "usr_001",
        "name": "홍길동",
        "email": "hong@company.com",
        "role": "SALESPERSON",
        "department": "영업1팀",
        "phone": "010-1234-5678",
        "created_at": "2026-01-10T09:00:00Z"
      }
    ],
    "total": 10,
    "page": 1,
    "limit": 20
  }
}
```

---

### 2.2 사원 단건 조회

```
GET /api/users/:userId
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "user_id": "usr_001",
    "name": "홍길동",
    "email": "hong@company.com",
    "role": "SALESPERSON",
    "department": "영업1팀",
    "phone": "010-1234-5678",
    "created_at": "2026-01-10T09:00:00Z"
  }
}
```

---

### 2.3 사원 등록

```
POST /api/users
```
> 권한: `ADMIN`

**Request Body**
```json
{
  "name": "이영희",
  "email": "lee@company.com",
  "password": "initial1234",
  "role": "SALESPERSON",
  "department": "영업1팀",
  "phone": "010-9876-5432"
}
```

**Response 201**
```json
{
  "success": true,
  "data": {
    "user_id": "usr_002",
    "name": "이영희",
    "email": "lee@company.com",
    "role": "SALESPERSON",
    "department": "영업1팀",
    "phone": "010-9876-5432",
    "created_at": "2026-05-20T10:00:00Z"
  }
}
```

---

### 2.4 사원 수정

```
PUT /api/users/:userId
```
> 권한: `ADMIN`

**Request Body** (변경할 필드만 포함)
```json
{
  "name": "이영희",
  "role": "MANAGER",
  "department": "영업2팀",
  "phone": "010-1111-2222"
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "user_id": "usr_002",
    "name": "이영희",
    "email": "lee@company.com",
    "role": "MANAGER",
    "department": "영업2팀",
    "phone": "010-1111-2222",
    "created_at": "2026-05-20T10:00:00Z"
  }
}
```

---

### 2.5 사원 삭제

```
DELETE /api/users/:userId
```
> 권한: `ADMIN`

**Response 200**
```json
{
  "success": true,
  "data": null
}
```

---

## 3. 고객 (Customers)

> 목록 조회는 전체 역할 가능. 등록·수정·삭제는 `ADMIN`만 가능.

### 3.1 고객 목록 조회

```
GET /api/customers
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|:----:|------|
| `keyword` | string | - | 회사명·담당자명 검색 (부분 일치) |
| `status` | string | - | `ACTIVE` \| `INACTIVE` |
| `page` | number | - | 페이지 번호 (기본값: 1) |
| `limit` | number | - | 페이지당 건수 (기본값: 20) |

**Response 200**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "customer_id": "cus_001",
        "company_name": "(주)ABC",
        "contact_person": "김대표",
        "phone": "02-1234-5678",
        "email": "ceo@abc.com",
        "address": "서울시 강남구",
        "industry": "IT",
        "status": "ACTIVE",
        "created_at": "2026-01-15T09:00:00Z"
      }
    ],
    "total": 30,
    "page": 1,
    "limit": 20
  }
}
```

---

### 3.2 고객 단건 조회

```
GET /api/customers/:customerId
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "customer_id": "cus_001",
    "company_name": "(주)ABC",
    "contact_person": "김대표",
    "phone": "02-1234-5678",
    "email": "ceo@abc.com",
    "address": "서울시 강남구",
    "industry": "IT",
    "status": "ACTIVE",
    "created_at": "2026-01-15T09:00:00Z",
    "updated_at": "2026-04-01T10:00:00Z"
  }
}
```

---

### 3.3 고객 등록

```
POST /api/customers
```
> 권한: `ADMIN`

**Request Body**
```json
{
  "company_name": "대한상사",
  "contact_person": "이부장",
  "phone": "031-000-0000",
  "email": "lee@daehan.com",
  "address": "경기도 성남시",
  "industry": "제조",
  "status": "ACTIVE"
}
```

**Response 201**
```json
{
  "success": true,
  "data": {
    "customer_id": "cus_002",
    "company_name": "대한상사",
    "contact_person": "이부장",
    "phone": "031-000-0000",
    "email": "lee@daehan.com",
    "address": "경기도 성남시",
    "industry": "제조",
    "status": "ACTIVE",
    "created_at": "2026-05-20T11:00:00Z"
  }
}
```

---

### 3.4 고객 수정

```
PUT /api/customers/:customerId
```
> 권한: `ADMIN`

**Request Body** (변경할 필드만 포함)
```json
{
  "contact_person": "박차장",
  "phone": "031-111-1111",
  "status": "INACTIVE"
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "customer_id": "cus_002",
    "company_name": "대한상사",
    "contact_person": "박차장",
    "phone": "031-111-1111",
    "status": "INACTIVE",
    "updated_at": "2026-05-20T14:00:00Z"
  }
}
```

---

### 3.5 고객 삭제

```
DELETE /api/customers/:customerId
```
> 권한: `ADMIN`

**Response 200**
```json
{
  "success": true,
  "data": null
}
```

---

## 4. 일일 보고서 (Daily Reports)

### 4.1 보고서 목록 조회

```
GET /api/reports
```
> `SALESPERSON`: 본인 보고서만 조회. `MANAGER` / `ADMIN`: 전체 조회 가능.

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|:----:|------|
| `salesperson_id` | string | - | 특정 사원 필터 (MANAGER/ADMIN 전용) |
| `date_from` | string | - | 조회 시작일 (`YYYY-MM-DD`) |
| `date_to` | string | - | 조회 종료일 (`YYYY-MM-DD`) |
| `status` | string | - | `DRAFT` \| `SUBMITTED` \| `REVIEWED` |
| `page` | number | - | 페이지 번호 (기본값: 1) |
| `limit` | number | - | 페이지당 건수 (기본값: 20) |

**Response 200**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "report_id": "rpt_001",
        "salesperson": {
          "user_id": "usr_001",
          "name": "홍길동"
        },
        "report_date": "2026-05-19",
        "status": "REVIEWED",
        "visit_count": 3,
        "created_at": "2026-05-19T17:00:00Z",
        "updated_at": "2026-05-19T18:30:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 20
  }
}
```

---

### 4.2 보고서 단건 조회

```
GET /api/reports/:reportId
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "report_id": "rpt_001",
    "salesperson": {
      "user_id": "usr_001",
      "name": "홍길동"
    },
    "report_date": "2026-05-19",
    "status": "REVIEWED",
    "visit_records": [
      {
        "visit_id": "vis_001",
        "customer": {
          "customer_id": "cus_001",
          "company_name": "(주)ABC"
        },
        "visit_content": "신규 계약 조건 논의",
        "visit_order": 1
      },
      {
        "visit_id": "vis_002",
        "customer": {
          "customer_id": "cus_002",
          "company_name": "대한상사"
        },
        "visit_content": "클레임 처리 완료 확인",
        "visit_order": 2
      }
    ],
    "report_items": [
      {
        "item_id": "itm_001",
        "item_type": "PROBLEM",
        "content": "ABC 계약 조건 검토 필요",
        "item_order": 1,
        "comments": [
          {
            "comment_id": "cmt_001",
            "commenter": {
              "user_id": "usr_010",
              "name": "김팀장"
            },
            "content": "법무팀에 문의 후 진행하세요",
            "created_at": "2026-05-19T18:30:00Z"
          }
        ]
      },
      {
        "item_id": "itm_002",
        "item_type": "PLAN",
        "content": "ABC 법무팀 미팅 일정 조율",
        "item_order": 1,
        "comments": []
      }
    ],
    "created_at": "2026-05-19T17:00:00Z",
    "updated_at": "2026-05-19T18:30:00Z"
  }
}
```

---

### 4.3 보고서 생성

```
POST /api/reports
```
> 권한: `SALESPERSON`. 같은 날짜의 보고서가 이미 존재하면 `409` 반환.

**Request Body**
```json
{
  "report_date": "2026-05-20",
  "visit_records": [
    {
      "customer_id": "cus_001",
      "visit_content": "신규 계약 논의",
      "visit_order": 1
    }
  ],
  "report_items": [
    {
      "item_type": "PROBLEM",
      "content": "계약서 법무 검토 지연",
      "item_order": 1
    },
    {
      "item_type": "PLAN",
      "content": "내일 법무팀 미팅 준비",
      "item_order": 1
    }
  ]
}
```

**Response 201**
```json
{
  "success": true,
  "data": {
    "report_id": "rpt_002",
    "salesperson_id": "usr_001",
    "report_date": "2026-05-20",
    "status": "DRAFT",
    "created_at": "2026-05-20T15:00:00Z"
  }
}
```

**Response 409** — 같은 날짜 보고서 중복
```json
{
  "success": false,
  "error": { "code": "CONFLICT", "message": "해당 날짜의 보고서가 이미 존재합니다." }
}
```

---

### 4.4 보고서 수정

```
PUT /api/reports/:reportId
```
> 권한: `SALESPERSON` (본인 보고서, `DRAFT` 상태만 가능)

**Request Body**
```json
{
  "visit_records": [
    {
      "visit_id": "vis_001",
      "customer_id": "cus_001",
      "visit_content": "신규 계약 조건 최종 논의",
      "visit_order": 1
    },
    {
      "customer_id": "cus_003",
      "visit_content": "신규 고객 미팅",
      "visit_order": 2
    }
  ],
  "report_items": [
    {
      "item_id": "itm_001",
      "item_type": "PROBLEM",
      "content": "계약서 법무 검토 지연 (2주째)",
      "item_order": 1
    },
    {
      "item_type": "PLAN",
      "content": "법무팀 담당자 직접 연락",
      "item_order": 1
    }
  ]
}
```

> - `visit_id` / `item_id` 있으면 수정, 없으면 신규 추가
> - 요청에서 빠진 기존 항목은 삭제

**Response 200**
```json
{
  "success": true,
  "data": {
    "report_id": "rpt_002",
    "status": "DRAFT",
    "updated_at": "2026-05-20T16:00:00Z"
  }
}
```

---

### 4.5 보고서 제출

```
PATCH /api/reports/:reportId/submit
```
> 권한: `SALESPERSON` (본인 보고서, `DRAFT` 상태만 가능)

**Response 200**
```json
{
  "success": true,
  "data": {
    "report_id": "rpt_002",
    "status": "SUBMITTED",
    "updated_at": "2026-05-20T17:00:00Z"
  }
}
```

---

### 4.6 보고서 검토완료 처리

```
PATCH /api/reports/:reportId/review
```
> 권한: `MANAGER`, `ADMIN`. `SUBMITTED` 상태만 가능.

**Response 200**
```json
{
  "success": true,
  "data": {
    "report_id": "rpt_002",
    "status": "REVIEWED",
    "updated_at": "2026-05-20T18:00:00Z"
  }
}
```

---

## 5. 방문 기록 (Visit Records)

> 보고서가 `DRAFT` 상태인 경우에만 추가·수정·삭제 가능.

### 5.1 방문 기록 추가

```
POST /api/reports/:reportId/visits
```

**Request Body**
```json
{
  "customer_id": "cus_003",
  "visit_content": "제품 데모 진행",
  "visit_order": 3
}
```

**Response 201**
```json
{
  "success": true,
  "data": {
    "visit_id": "vis_003",
    "report_id": "rpt_002",
    "customer_id": "cus_003",
    "visit_content": "제품 데모 진행",
    "visit_order": 3,
    "created_at": "2026-05-20T15:30:00Z"
  }
}
```

---

### 5.2 방문 기록 수정

```
PUT /api/reports/:reportId/visits/:visitId
```

**Request Body**
```json
{
  "customer_id": "cus_003",
  "visit_content": "제품 데모 및 견적 제출",
  "visit_order": 3
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "visit_id": "vis_003",
    "customer_id": "cus_003",
    "visit_content": "제품 데모 및 견적 제출",
    "visit_order": 3
  }
}
```

---

### 5.3 방문 기록 삭제

```
DELETE /api/reports/:reportId/visits/:visitId
```

**Response 200**
```json
{
  "success": true,
  "data": null
}
```

---

## 6. 과제·계획 항목 (Report Items)

> 보고서가 `DRAFT` 상태인 경우에만 추가·수정·삭제 가능.

### 6.1 항목 추가

```
POST /api/reports/:reportId/items
```

**Request Body**
```json
{
  "item_type": "PROBLEM",
  "content": "경쟁사 가격 인하 대응 방안 필요",
  "item_order": 2
}
```

**Response 201**
```json
{
  "success": true,
  "data": {
    "item_id": "itm_003",
    "report_id": "rpt_002",
    "item_type": "PROBLEM",
    "content": "경쟁사 가격 인하 대응 방안 필요",
    "item_order": 2,
    "created_at": "2026-05-20T15:45:00Z"
  }
}
```

---

### 6.2 항목 수정

```
PUT /api/reports/:reportId/items/:itemId
```

**Request Body**
```json
{
  "content": "경쟁사 가격 인하 대응 — 팀장 논의 필요",
  "item_order": 2
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "item_id": "itm_003",
    "item_type": "PROBLEM",
    "content": "경쟁사 가격 인하 대응 — 팀장 논의 필요",
    "item_order": 2,
    "updated_at": "2026-05-20T16:00:00Z"
  }
}
```

---

### 6.3 항목 삭제

```
DELETE /api/reports/:reportId/items/:itemId
```

**Response 200**
```json
{
  "success": true,
  "data": null
}
```

---

## 7. 댓글 (Comments)

> 권한: `MANAGER`, `ADMIN`만 등록 가능. 본인 댓글만 수정·삭제 가능.

### 7.1 댓글 등록

```
POST /api/items/:itemId/comments
```

**Request Body**
```json
{
  "content": "다음 주 전략 회의에서 함께 논의합시다."
}
```

**Response 201**
```json
{
  "success": true,
  "data": {
    "comment_id": "cmt_002",
    "item_id": "itm_003",
    "commenter": {
      "user_id": "usr_010",
      "name": "김팀장"
    },
    "content": "다음 주 전략 회의에서 함께 논의합시다.",
    "created_at": "2026-05-20T18:10:00Z"
  }
}
```

---

### 7.2 댓글 수정

```
PUT /api/items/:itemId/comments/:commentId
```

**Request Body**
```json
{
  "content": "다음 주 월요일 전략 회의에서 안건으로 올려주세요."
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "comment_id": "cmt_002",
    "content": "다음 주 월요일 전략 회의에서 안건으로 올려주세요.",
    "updated_at": "2026-05-20T18:20:00Z"
  }
}
```

---

### 7.3 댓글 삭제

```
DELETE /api/items/:itemId/comments/:commentId
```

**Response 200**
```json
{
  "success": true,
  "data": null
}
```

---

## 8. 엔드포인트 요약

| 메서드 | 엔드포인트 | 설명 | 권한 |
|--------|-----------|------|------|
| POST | `/api/auth/login` | 로그인 | 전체 |
| POST | `/api/auth/logout` | 로그아웃 | 전체 |
| GET | `/api/users` | 사원 목록 | ADMIN |
| GET | `/api/users/:userId` | 사원 단건 조회 | 전체 |
| POST | `/api/users` | 사원 등록 | ADMIN |
| PUT | `/api/users/:userId` | 사원 수정 | ADMIN |
| DELETE | `/api/users/:userId` | 사원 삭제 | ADMIN |
| GET | `/api/customers` | 고객 목록 | 전체 |
| GET | `/api/customers/:customerId` | 고객 단건 조회 | 전체 |
| POST | `/api/customers` | 고객 등록 | ADMIN |
| PUT | `/api/customers/:customerId` | 고객 수정 | ADMIN |
| DELETE | `/api/customers/:customerId` | 고객 삭제 | ADMIN |
| GET | `/api/reports` | 보고서 목록 | 전체 (본인/전체) |
| GET | `/api/reports/:reportId` | 보고서 단건 조회 | 전체 (본인/전체) |
| POST | `/api/reports` | 보고서 생성 | SALESPERSON |
| PUT | `/api/reports/:reportId` | 보고서 수정 | SALESPERSON |
| PATCH | `/api/reports/:reportId/submit` | 보고서 제출 | SALESPERSON |
| PATCH | `/api/reports/:reportId/review` | 보고서 검토완료 | MANAGER, ADMIN |
| POST | `/api/reports/:reportId/visits` | 방문 기록 추가 | SALESPERSON |
| PUT | `/api/reports/:reportId/visits/:visitId` | 방문 기록 수정 | SALESPERSON |
| DELETE | `/api/reports/:reportId/visits/:visitId` | 방문 기록 삭제 | SALESPERSON |
| POST | `/api/reports/:reportId/items` | 과제/계획 추가 | SALESPERSON |
| PUT | `/api/reports/:reportId/items/:itemId` | 과제/계획 수정 | SALESPERSON |
| DELETE | `/api/reports/:reportId/items/:itemId` | 과제/계획 삭제 | SALESPERSON |
| POST | `/api/items/:itemId/comments` | 댓글 등록 | MANAGER, ADMIN |
| PUT | `/api/items/:itemId/comments/:commentId` | 댓글 수정 | MANAGER, ADMIN (본인) |
| DELETE | `/api/items/:itemId/comments/:commentId` | 댓글 삭제 | MANAGER, ADMIN (본인) |
