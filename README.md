# Online Banking System

Simple MERN Stack Project for OOSE Laboratory.

## Features

- User Registration & Login
- Check Account Balance
- Transfer Money Between Accounts
- Transaction History & Storage
- Audit Logging for Security

## Technology Used

**Frontend**
- HTML5
- CSS3
- Vanilla JavaScript (ES6+)

**Backend**
- Node.js
- Express.js
- JWT Authentication

**Database**
- MongoDB
- Mongoose ODM

## How to Run

### Prerequisites
- Node.js v18 or higher
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Install Node.js and MongoDB**
   - Download from https://nodejs.org/ and https://www.mongodb.com/

2. **Install dependencies**
   ```bash
   cd d:\online-banking
   npm install
   ```

3. **Configure environment**
   - Update `.env` file with your MongoDB connection string

4. **Start MongoDB**
   ```bash
   mongod
   ```

5. **Start the server**
   ```bash
   npm start
   ```

6. **Open frontend in browser**
   ```bash
   # Option 1: Direct file access
   Open: file:///d:/online-banking/client/index.html
   
   # Option 2: Using Python HTTP server
   cd client
   python -m http.server 8000
   # Then visit: http://localhost:8000
   ```

## Project Structure

```
online-banking/
├── client/                 # Frontend (HTML/CSS/JS)
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   ├── Dashboard.jsx
│   ├── Transfer.jsx
│   └── App.jsx
├── server/                 # Backend (Node.js/Express)
│   ├── server.js
│   ├── config.js
│   ├── db.js
│   ├── middleware.js
│   ├── routes.js
│   ├── controllers.js
│   ├── userModel.js
│   ├── accountModel.js
│   ├── transactionModel.js
│   └── auditLogModel.js
├── .env                    # Environment variables
├── package.json
└── README.md
```

## OOSE Design Patterns Implemented

- **Factory Pattern**: User and Account creation
- **Observer Pattern**: Audit logging for transactions
- **DAO Pattern**: Database models and controllers
- **MVC Architecture**: Separation of concerns
- **Singleton Pattern**: Database connection

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/profile` - Get user profile

### Accounts & Balance
- `GET /api/accounts` - Get all accounts
- `GET /api/accounts/:accountId` - Get specific account
- `POST /api/accounts` - Create new account

### Transactions
- `GET /api/transactions/:accountId` - Get transaction history
- `POST /api/transfer` - Transfer money
- `GET /api/balance` - Check balance

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/admin/audit-trail` - View audit logs (admin only)

## Security Features

✓ Password hashing with bcryptjs
✓ JWT token-based authentication
✓ CORS protection
✓ Rate limiting on API endpoints
✓ Comprehensive audit logging
✓ Input validation and sanitization

## Testing Credentials

```
Email: test@example.com
Password: Test123
Account Balance: 5000
```

## Future Enhancements

- [ ] Payment gateway integration
- [ ] Mobile app version
- [ ] Email notifications
- [ ] Two-factor authentication
- [ ] Advanced analytics dashboard

## License

MIT - OOSE Laboratory Project

## Author

Sribalaji Govindharasu

---

**Last Updated:** March 2026
**Version:** 1.0.0
