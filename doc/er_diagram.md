# 영업 일일 보고 시스템 ER 다이어그램

```mermaid
erDiagram
    User {
        string user_id PK
        string name
        string email
        string password_hash
        string role "SALESPERSON | MANAGER | ADMIN"
        string department
        string phone
        datetime created_at
    }

    Customer {
        string customer_id PK
        string company_name
        string contact_person
        string phone
        string email
        string address
        string industry
        string status "ACTIVE | INACTIVE"
        datetime created_at
        datetime updated_at
    }

    DailyReport {
        string report_id PK
        string salesperson_id FK
        date report_date
        string status "DRAFT | SUBMITTED | REVIEWED"
        datetime created_at
        datetime updated_at
    }

    VisitRecord {
        string visit_id PK
        string report_id FK
        string customer_id FK
        text visit_content
        int visit_order
        datetime created_at
    }

    ReportItem {
        string item_id PK
        string report_id FK
        string item_type "PROBLEM | PLAN"
        text content
        int item_order
        datetime created_at
        datetime updated_at
    }

    Comment {
        string comment_id PK
        string item_id FK
        string commenter_id FK
        text content
        datetime created_at
        datetime updated_at
    }

    User ||--o{ DailyReport : "작성"
    User ||--o{ Comment : "작성"
    DailyReport ||--|{ VisitRecord : "포함"
    DailyReport ||--o{ ReportItem : "포함"
    Customer ||--o{ VisitRecord : "방문됨"
    ReportItem ||--o{ Comment : "받음"
```
