# Online Banking System - OOSE Analysis & Design

## 1. PROBLEM STATEMENT ANALYSIS

### System Overview
The Online Banking System is a web-based application that allows users to perform banking transactions securely over the internet. It provides account management, fund transfers, transaction history, and account monitoring capabilities.

### Problem Definition
- **Current State**: Users need to visit physical banks for transactions
- **Desired State**: Secure, 24/7 online banking accessible from anywhere
- **Constraints**: Security, data integrity, compliance with banking standards

---

## 2. SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

### Functional Requirements
1. **User Management**
   - Account creation and registration
   - Login/Logout authentication
   - Profile management
   - Password reset functionality

2. **Account Management**
   - View account details (balance, account number)
   - View transaction history
   - Account statements
   - Multi-account support

3. **Transactions**
   - Intra-bank fund transfers
   - View pending/completed transactions
   - Transaction confirmation
   - Transaction status tracking

4. **Security & Admin**
   - Role-based access control (User, Admin)
   - Audit trail for transactions
   - Account statements generation
   - User activity monitoring

### Non-Functional Requirements
- **Security**: Password encryption, HTTPS, session tokens
- **Performance**: Response time < 2 seconds
- **Reliability**: 99.5% uptime
- **Scalability**: Support 1000+ concurrent users
- **Maintainability**: Clean code, design patterns, documentation

---

## 3. IMPROVEMENTS & ENHANCEMENTS

### Based on OOSE Principles

1. **Design Pattern Implementation**
   - **Singleton**: Database connection pool
   - **Factory**: User and Account object creation
   - **Observer**: Transaction status notifications
   - **MVC**: Separation of concerns

2. **Security Enhancements**
   - JWT token-based authentication
   - Password hashing with bcrypt
   - Transaction verification OTP
   - Rate limiting on API endpoints

3. **Scalability Improvements**
   - Middleware caching for frequently accessed data
   - Database indexing on critical fields
   - Connection pooling for Database
   - Stateless API design

4. **Maintainability**
   - Custom middleware for error handling
   - Comprehensive logging system
   - Modular code structure
   - RESTful API design

---

## 4. USE CASE DIAGRAM & ACTORS

### Primary Actors
1. **Customer** - Bank customer performing transactions
2. **Admin** - System administrator managing users and monitoring

### Use Cases

#### Customer Use Cases
- Register/Login
- View Account Details
- Make Fund Transfer
- View Transaction History
- Change Password
- View Account Statement
- Logout

#### Admin Use Cases
- Manage User Accounts
- View Audit Trail
- Generate Reports
- Monitor System Health
- Reset User Password

---

## 5. DOMAIN MODEL & CLASS DIAGRAM

### Core Classes

```
User
├── id (String)
├── name (String)
├── email (String)
├── password (String - hashed)
├── role (Enum: CUSTOMER, ADMIN)
├── createdAt (Date)
└── updatedAt (Date)

Account
├── id (String)
├── userId (Foreign Key)
├── accountNumber (String)
├── balance (Number)
├── type (Enum: SAVINGS, CHECKING)
├── status (Enum: ACTIVE, INACTIVE)
└── createdAt (Date)

Transaction
├── id (String)
├── fromAccountId (Foreign Key)
├── toAccountId (Foreign Key)
├── amount (Number)
├── type (Enum: DEBIT, CREDIT)
├── status (Enum: PENDING, COMPLETED, FAILED)
├── description (String)
├── timestamp (Date)
└── transactionHash (String)

AuditLog
├── id (String)
├── userId (Foreign Key)
├── action (String)
├── details (Object)
├── timestamp (Date)
└── ipAddress (String)
```

---

## 6. INTERACTIONS & SEQUENCE DIAGRAMS

### Sequence 1: User Login
```
Customer -> Frontend -> Backend -> Database
    |         |          |           |
    |--- Request Login -->|           |
    |                     |-- Query User -->|
    |                     |<-- User Data ---|
    |                     |-- Validate --> |
    |                     |-- Generate JWT |
    |<-- JWT Token -------|           |
    |-- Stored in Memory  |           |
```

### Sequence 2: Fund Transfer
```
Customer -> Frontend -> Backend -> Database
    |         |          |           |
    |--- Create Transfer -->|        |
    |                     |-- Validate Accounts -->|
    |                     |<-- Account Data ---|
    |                     |-- Check Balance   |
    |                     |-- Debit Source Account
    |                     |-- Credit Dest Account
    |                     |-- Create Transaction
    |                     |-- LOG AUDIT TRAIL
    |<-- Confirmation ---|           |
```

---

## 7. STATE CHART DIAGRAM

### Transaction States
```
PENDING ──> PROCESSING ──> COMPLETED ──> SETTLED
            |                 |
            └──> FAILED ──────┘

Account States:
INACTIVE ──> ACTIVE ──> SUSPENDED ──> CLOSED
```

---

## 8. TECH STACK & TOOLS

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT + bcrypt
- **Middleware**: Custom error handling, logging, auth

### Frontend
- **Library**: React 18
- **State Management**: Context API
- **Styling**: CSS3
- **HTTP Client**: Fetch API
- **Form Validation**: Custom hooks

### Development Tools
- **Package Manager**: npm
- **Environment**: .env configuration
- **Testing**: Jest (recommended)
- **Version Control**: Git

### Security Tools
- HTTPS (SSL/TLS)
- CORS configuration
- Rate limiting
- Input validation
- Password encryption

---

## 9. SYSTEM ARCHITECTURE

### Layered Architecture
```
┌─────────────────────────────────┐
│     Presentation Layer          │  React Components
│  (UI, Forms, Dashboards)        │
├─────────────────────────────────┤
│     API Layer                   │  REST Endpoints
│  (Routes, Controllers)          │
├─────────────────────────────────┤
│     Business Logic Layer        │  Services, Validation
│  (Transactions, Auth)           │
├─────────────────────────────────┤
│     Data Access Layer           │  Models, Database
│  (MongoDB, Queries)             │
├─────────────────────────────────┤
│     Infrastructure Layer        │  Logger, Config
│  (Utilities, Helpers)           │
└─────────────────────────────────┘
```

### Design Patterns Used
1. **MVC**: Models, Controllers, Views separation
2. **Factory**: User/Account creation
3. **Singleton**: Database connection
4. **Observer**: Transaction notifications
5. **Middleware**: Cross-cutting concerns
6. **DAO**: Data Access Objects pattern

---

## 10. FILE STRUCTURE (Max 15 Files)

```
online-banking/
├── server/
│   ├── config.js           # Configuration & DB connection
│   ├── server.js           # Express app initialization
│   ├── middleware.js       # Auth, error, logging middleware
│   ├── userModel.js        # User schema & methods
│   ├── accountModel.js     # Account schema & methods
│   ├── transactionModel.js # Transaction schema & methods
│   ├── auditLogModel.js    # Audit trail schema
│   ├── routes.js           # API routes
│   └── controllers.js      # Business logic
├── client/
│   ├── index.html          # Main HTML
│   ├── App.jsx            # Root React component
│   ├── Dashboard.jsx      # Main dashboard
│   ├── Transfer.jsx       # Transfer component
│   ├── style.css          # Styling
│   └── app.js             # App initialization
├── package.json            # Dependencies
└── .env                    # Environment variables
```

This design follows OOSE principles with proper separation of concerns, design patterns, and scalable architecture.
