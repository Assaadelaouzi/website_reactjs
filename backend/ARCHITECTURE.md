# Backend Code Organization - Professional Structure

## 📁 Project Structure

```
backend/
├── config/
│   └── paths.js                 # All file paths and constants
├── middleware/
│   ├── auth.js                  # JWT authentication
│   └── security.js              # Security headers
├── routes/
│   ├── auth.js                  # Authentication endpoints (login, change-password, change-email)
│   ├── funds.js                 # Funds CRUD operations
│   ├── vls.js                   # VLS CRUD operations
│   ├── upload.js                # File upload handling
│   └── traffic.js               # Traffic tracking
├── utils/
│   ├── validators.js            # Input validation functions
│   └── database.js              # Database file operations
├── server.js                    # Main application entry point
├── package.json
└── data/                        # JSON data storage
    ├── users.json
    ├── fonds.json
    ├── vls.json
    ├── traffic.json
    ├── Notes_information_fonds/
    ├── Inventaire_fonds/
    └── Bulletin_souscription_fonds/
```

## 🎯 Architecture Benefits

### 1. **Separation of Concerns**
- **Config**: Centralized configuration and constants
- **Middleware**: Reusable middleware functions
- **Routes**: API endpoint definitions
- **Utils**: Helper functions for common tasks

### 2. **Maintainability**
- Easy to locate and modify specific functionality
- Clear file organization reduces cognitive load
- Single Responsibility Principle (SRP) applied

### 3. **Scalability**
- Simple to add new routes: create new file in `routes/` folder
- Easy to add new validators: extend `utils/validators.js`
- Middleware can be easily added for new requirements

### 4. **Testability**
- Each module can be tested independently
- Utilities are isolated and easy to unit test
- Routes follow consistent patterns

### 5. **Code Reusability**
- Middleware can be applied to multiple routes
- Validation functions are centralized
- Database utilities are shared across all routes

## 📋 Module Descriptions

### `config/paths.js`
Contains all file paths and upload type configurations. Centralized so changes only need to be made in one place.

### `middleware/auth.js`
JWT authentication middleware that verifies tokens and attaches user info to requests.

### `middleware/security.js`
Sets security headers (CSP, X-Frame-Options, etc.) for all responses.

### `routes/auth.js`
- `POST /login` - User authentication
- `PUT /change-password` - Password change
- `PUT /change-email` - Email update

### `routes/funds.js`
- `GET /fonds` - Get all funds
- `POST /fonds` - Create fund
- `PUT /fonds/:id` - Update fund
- `DELETE /fonds/:id` - Delete fund

### `routes/vls.js`
- `GET /vls` - Get all VLS
- `POST /vls` - Create VL
- `PUT /vls/:id` - Update VL
- `DELETE /vls/:id` - Delete VL

### `routes/upload.js`
- `POST /upload` - Upload PDF file (authenticated)

### `routes/traffic.js`
- `GET /traffic` - Get traffic data (authenticated)
- `POST /track` - Track page visit

### `utils/validators.js`
Validation functions:
- `validateUsername()` - Username format validation
- `validatePassword()` - Password requirements
- `validateEmail()` - Email format validation
- `validateUploadType()` - Upload type validation

### `utils/database.js`
Database operations:
- `readJsonFile()` - Synchronous file read
- `writeJsonFile()` - Synchronous file write
- `readJsonFileAsync()` - Asynchronous file read
- `writeJsonFileAsync()` - Asynchronous file write
- `initializeDataFiles()` - Initialize missing files
- `ensureFolders()` - Create directories if needed

## 🚀 How to Extend

### Adding a New Route
1. Create `routes/newFeature.js`
2. Import in `server.js`
3. Register with `app.use('/', newFeatureRoutes)`

### Adding New Validation
1. Add function to `utils/validators.js`
2. Import where needed: `const { newValidator } = require('../utils/validators')`

### Adding New Middleware
1. Create file in `middleware/`
2. Import in routes where needed
3. Apply to specific routes: `router.post('/endpoint', newMiddleware, handler)`

## ✅ Benefits of This Structure

- **DRY (Don't Repeat Yourself)**: Database operations, validators, and middleware are written once
- **Clear Dependencies**: Import statements show exactly what each file depends on
- **Easy Debugging**: Errors can be quickly traced to the specific module
- **Team Collaboration**: Different developers can work on different features without conflicts
- **Version Control**: Small, focused files make git diffs easier to understand

## 🔒 Security Features Maintained

✅ JWT Authentication
✅ Rate Limiting
✅ Input Validation
✅ CORS Protection
✅ Security Headers
✅ Password Hashing (bcrypt, 12 rounds)
✅ File Upload Validation
✅ Error Handling

---

**Last Updated**: April 13, 2026
**Structure Pattern**: MVC-inspired modular pattern
