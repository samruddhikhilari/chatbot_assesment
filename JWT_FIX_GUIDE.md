# 🔐 JWT Configuration Error - Fix Guide

## ❌ The Problem
The backend cannot start because `JWT_SECRET` and `REFRESH_SECRET` environment variables are not set.

```
❌ JWT CONFIGURATION ERROR:
   - JWT_SECRET environment variable is not set
   - REFRESH_SECRET environment variable is not set
```

---

## ✅ SOLUTION 1: Create .env File (RECOMMENDED - Easiest)

### Step 1: Create `.env` file in backend directory
```bash
cd backend
```

### Step 2: Create the file (Windows PowerShell)
```powershell
# Open PowerShell and run this:
@"
JWT_SECRET=your_jwt_secret_key_min_32_chars_long_for_production
REFRESH_SECRET=your_refresh_token_secret_key_min_32_chars_for_production
NODE_ENV=development
"@ | Out-File -FilePath .env -Encoding UTF8
```

**OR** (Windows CMD):
```cmd
cd backend
(
echo JWT_SECRET=your_jwt_secret_key_min_32_chars_long_for_production
echo REFRESH_SECRET=your_refresh_token_secret_key_min_32_chars_for_production
echo NODE_ENV=development
) > .env
```

### Step 3: Generate Secure Keys (BEST PRACTICE)

Use this Node.js snippet to generate proper random secrets:

```bash
# In PowerShell:
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex')); console.log('REFRESH_SECRET=' + require('crypto').randomBytes(32).toString('hex'));"
```

**This will output:**
```
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9
REFRESH_SECRET=z9y8x7w6v5u4t3s2r1q0p9o8n7m6l5k4j3i2h1g0f9e8d7c6b5a4z3y2x1w0
```

**Copy these values into your `.env` file:**

```
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9
REFRESH_SECRET=z9y8x7w6v5u4t3s2r1q0p9o8n7m6l5k4j3i2h1g0f9e8d7c6b5a4z3y2x1w0
NODE_ENV=development
```

### Step 4: Restart Backend
```bash
# In backend directory:
npm run dev
```

---

## ✅ SOLUTION 2: Set Environment Variables (Temporary - Session Only)

### Windows PowerShell:
```powershell
$env:JWT_SECRET = "your_generated_secret_here_minimum_32_chars"
$env:REFRESH_SECRET = "your_generated_secret_here_minimum_32_chars"
$env:NODE_ENV = "development"

# Then start backend:
npm run dev
```

### Windows CMD:
```cmd
set JWT_SECRET=your_generated_secret_here_minimum_32_chars
set REFRESH_SECRET=your_generated_secret_here_minimum_32_chars
set NODE_ENV=development

npm run dev
```

### macOS/Linux:
```bash
export JWT_SECRET="your_generated_secret_here_minimum_32_chars"
export REFRESH_SECRET="your_generated_secret_here_minimum_32_chars"
export NODE_ENV=development

npm run dev
```

---

## ✅ SOLUTION 3: Auto-Generate Secrets (Script Method)

### Create a setup script

**Windows PowerShell - Save as `setup-jwt.ps1`:**
```powershell
# Navigate to backend directory
cd backend

# Generate secrets and create .env
$jwt_secret = [System.Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 -Minimum 0 -as [byte] }))
$refresh_secret = [System.Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 -Minimum 0 -as [byte] }))

@"
JWT_SECRET=$jwt_secret
REFRESH_SECRET=$refresh_secret
NODE_ENV=development
"@ | Out-File -FilePath .env -Encoding UTF8

Write-Host "✅ .env file created with secrets!"
Write-Host "JWT_SECRET=$jwt_secret"
Write-Host "REFRESH_SECRET=$refresh_secret"
```

Run it:
```powershell
.\setup-jwt.ps1
```

---

## 📋 Quick Reference: .env File Location

```
dottie/
├── backend/
│   ├── .env          ← CREATE THIS FILE HERE
│   ├── server.ts
│   ├── config/
│   │   └── jwt.ts
│   └── ...
├── frontend/
└── ...
```

---

## ✅ VERIFICATION CHECKLIST

After setting up JWT secrets:

- [ ] `.env` file created in `backend/` directory
- [ ] Contains `JWT_SECRET` (32+ characters)
- [ ] Contains `REFRESH_SECRET` (32+ characters)  
- [ ] Contains `NODE_ENV=development`
- [ ] Run `npm run dev` - should start without JWT errors
- [ ] Should see: `✅ Environment validation passed`

---

## 🚀 Expected Success Output

After fixing the JWT issue, you should see:

```
✅ Environment validation passed

🟢 Server running on port 5000
✅ Database initialized: sqlite
✅ Routes registered successfully
```

---

## 🔒 Security Tips

### For Development:
- Use auto-generated random strings (32+ characters)
- Store in `.env` file (add to `.gitignore` - already done in project)

### For Production:
- Use **strong random secrets** (minimum 32 characters)
- Store in secure environment management system:
  - Vercel Secrets
  - Google Cloud Secret Manager
  - AWS Secrets Manager
  - GitHub Actions Secrets

### DO NOT:
- ❌ Use simple strings like `"password"` or `"secret123"`
- ❌ Commit `.env` file to Git
- ❌ Reuse same secret for both JWT and REFRESH
- ❌ Share secrets publicly

---

## 🆘 Still Getting Errors?

### If error persists after `.env` creation:

1. **Check file was created:**
   ```powershell
   Get-Content backend\.env
   ```

2. **Verify `.env` format** (no spaces around `=`):
   ```
   JWT_SECRET=abc123...
   REFRESH_SECRET=xyz789...
   NODE_ENV=development
   ```

3. **Clear node cache and reinstall:**
   ```bash
   cd backend
   rm -r node_modules package-lock.json
   npm install
   npm run dev
   ```

4. **Check if `dotenv` package exists:**
   ```bash
   npm list dotenv
   ```

5. **Restart terminal/IDE** - sometimes environment changes need a fresh shell

---

## 📚 Related Files

- `backend/config/jwt.ts` - JWT configuration file
- `backend/scripts/setup-env.ts` - Environment setup script
- `backend/server.ts` - Server initialization (checks JWT config)

---

## 🎯 Next Steps

Once JWT secrets are set and backend starts:

1. ✅ Backend running on `http://localhost:5000`
2. ✅ Frontend running on `http://localhost:5173`
3. ✅ Database initialized with SQLite
4. ✅ Access UI at `http://localhost:5173`

