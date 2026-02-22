# 🐛 DEBUG GUIDE - Frontend Login Still Failing

## Problem
- Form submits but page reloads
- No error message shown
- Backend logs: `401 Unauthorized`

## Root Cause Analysis

**The 401 error means:** Username/password doesn't match database records.

### Verification Steps:

**1. Check what credentials you're using in browser:**
- Player: `player1` / `player123` ✓
- Admin: `admin@phochobamien.com` / `admin123` ✓

**2. Check if these accounts exist in database:**

```bash
# Connect to PostgreSQL and check
cd /Users/nguyenhuythai/Desktop/PCBM/PhoChoBaMien

# Check admin account
.venv/bin/python -c "
from app.database import execute_query
admin = execute_query('SELECT email, role FROM accounts WHERE email = %s', ('admin@phochobamien.com',), fetch_one=True)
print('Admin:', admin)
"

# Check player account
.venv/bin/python -c "
from app.database import execute_query
player = execute_query('SELECT username FROM users WHERE username = %s', ('player1',), fetch_one=True)
print('Player:', player)
"
```

## Solution Steps

### Step 1: Verify Database Has Accounts

Run this to check:
```bash
cd /Users/nguyenhuythai/Desktop/PCBM/PhoChoBaMien
.venv/bin/python << 'EOF'
from app.database import execute_query

# Check admin
admin = execute_query(
    "SELECT email, role, status FROM accounts WHERE email = 'admin@phochobamien.com'",
    fetch_one=True
)
print("✅ Admin account:", admin if admin else "❌ NOT FOUND")

# Check player
player = execute_query(
    "SELECT u.username, a.status FROM users u JOIN accounts a ON u.account_id = a.id WHERE u.username = 'player1'",
    fetch_one=True
)
print("✅ Player account:", player if player else "❌ NOT FOUND")
EOF
```

### Step 2: If Accounts Don't Exist, Create Them

```bash
cd /Users/nguyenhuythai/Desktop/PCBM/PhoChoBaMien

# Re-initialize database (this will recreate everything)
.venv/bin/python init_db.py

# Register player1 via API
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": "Player One",
    "dob": "2000-01-01",
    "email": "player1@test.com",
    "username": "player1",
    "password": "player123"
  }'
```

### Step 3: Test Login with curl

```bash
# Test player login
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"player1","password":"player123"}'

# Test admin login  
curl -X POST http://localhost:8000/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@phochobamien.com","password":"admin123"}'
```

**Expected:** Both should return `"message": "Đăng nhập thành công!"` with `access_token`.

### Step 4: Check Frontend Console

After fixing database, reload frontend and check browser console:

**You should see:**
```
🔐 Login attempt: {username: "player1"}
🎮 Trying player login...
✅ Player login success: {message: ..., user: ..., token: ...}
🔑 Token received: YES
💾 Token saved to localStorage
👤 User role: player
🚀 Redirecting to player dashboard...
```

**If you see:**
```
❌ Player login failed: 401
```

Then the account doesn't exist or password is wrong.

## Common Issues

### Issue 1: "player1" account doesn't exist
**Solution:** Run register API or init_db.py again

### Issue 2: Password hash doesn't match
**Cause:** Maybe account was created with different password
**Solution:** Delete and recreate account

### Issue 3: Form reloads page without any console logs
**Cause:** JavaScript error preventing code from running
**Solution:** Check browser console for React errors

## Quick Fix Command

Run this to ensure everything is set up:

```bash
cd /Users/nguyenhuythai/Desktop/PCBM/PhoChoBaMien

# 1. Init database
.venv/bin/python init_db.py

# 2. Create player1
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":"Player One","dob":"2000-01-01","email":"player1@test.com","username":"player1","password":"player123"}'

# 3. Test both logins
echo "Testing player login..."
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"player1","password":"player123"}'

echo -e "\n\nTesting admin login..."
curl -X POST http://localhost:8000/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@phochobamien.com","password":"admin123"}'
```

If both curl commands return success, then frontend should work too!

---

**Next:** After confirming curl works, reload frontend and check browser console for detailed logs.

