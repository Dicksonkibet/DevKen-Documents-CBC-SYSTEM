# Step-by-Step Troubleshooting for 401 Error

## IMMEDIATE ACTIONS

### Action 1: Verify AddInfrastructure Method
**Location:** `Devken.CBC.SchoolManagement.Infrastructure` project

Open your Infrastructure DependencyInjection or similar file and verify it contains:

```csharp
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => { ... });
```

**If missing:** Use the `AddInfrastructure_Implementation.cs` file I created.

### Action 2: Test with Debug Controller
1. Add the `AuthDebugController.cs` to your project
2. Run your application
3. Test these endpoints IN ORDER:

**Test 1: Public endpoint (should work)**
```
GET https://localhost:7258/api/debug/public
```
Expected: 200 OK, message "This endpoint works without authentication"

**Test 2: Check JWT configuration**
```
GET https://localhost:7258/api/debug/jwt-config
```
Expected: Should show your JWT settings (without exposing the secret key)

**Test 3: Check authorization header (WITHOUT logging in)**
```
GET https://localhost:7258/api/debug/check-auth-header
```
Expected: HasAuthorizationHeader = false

**Test 4: Login and get token**
```
POST https://localhost:7258/api/auth/login
{
  "email": "your@email.com",
  "password": "yourpassword"
}
```
Expected: You get an access_token

**Test 5: Check authorization header (WITH token)**
```
GET https://localhost:7258/api/debug/check-auth-header
Headers: Authorization: Bearer <your-token-here>
```
Expected: 
- HasAuthorizationHeader = true
- HasBearerPrefix = true
- IsAuthenticated = true

**Test 6: Protected endpoint (WITH token)**
```
GET https://localhost:7258/api/debug/protected
Headers: Authorization: Bearer <your-token-here>
```
Expected: 200 OK with your user details

**Test 7: View all claims**
```
GET https://localhost:7258/api/debug/claims
Headers: Authorization: Bearer <your-token-here>
```
Expected: List of all claims in your token

**Test 8: Test base controller properties**
```
GET https://localhost:7258/api/debug/base-properties
Headers: Authorization: Bearer <your-token-here>
```
Expected: All properties should work without errors

## COMMON FAILURE POINTS

### If Test 5 shows IsAuthenticated = false
**Problem:** Token is not being validated correctly

**Solutions:**
1. Check JWT configuration in AddInfrastructure
2. Verify Issuer and Audience match between token generation and validation
3. Check SecretKey is exactly the same (case-sensitive!)

### If Test 6 returns 401
**Problem:** Authentication middleware not configured

**Solutions:**
1. Verify `services.AddAuthentication()` is called in AddInfrastructure
2. Verify `app.UseAuthentication()` is called BEFORE `app.UseAuthorization()`
3. Check middleware order in Program.cs

### If Test 7 shows no claims
**Problem:** Claims not being added to token during login

**Check your login/token generation code:**
```csharp
var claims = new List<Claim>
{
    new Claim("user_id", user.Id.ToString()),
    new Claim(ClaimTypes.Email, user.Email),
    new Claim(ClaimTypes.Name, user.FullName),
    // etc.
};
```

## SWAGGER TESTING

### Using Swagger UI:
1. Go to https://localhost:7258 (your Swagger UI)
2. Click the "Authorize" button (green lock icon)
3. Paste your JWT token (WITHOUT "Bearer " prefix)
4. Click "Authorize"
5. Try calling `/api/navigation` or `/api/debug/protected`

### Common Swagger Issues:
- ❌ Including "Bearer " in the token field (Swagger adds it automatically)
- ❌ Including quotes around the token
- ❌ Token is expired (check at jwt.io)

## POSTMAN TESTING

1. Set request type: GET
2. URL: `https://localhost:7258/api/navigation`
3. Go to "Headers" tab
4. Add header:
   - Key: `Authorization`
   - Value: `Bearer <your-full-token-here>` (include "Bearer ")
5. Send request

## ANGULAR/FRONTEND TESTING

### Check browser DevTools:
1. Open Network tab
2. Call the navigation endpoint
3. Check the request headers
4. Verify "Authorization: Bearer <token>" is present

### Common Frontend Issues:
```typescript
// ❌ WRONG - Missing Bearer prefix
headers: { 'Authorization': token }

// ❌ WRONG - Extra quotes
headers: { 'Authorization': `"Bearer ${token}"` }

// ✅ CORRECT
headers: { 'Authorization': `Bearer ${token}` }
```

## CHECKING TOKEN VALIDITY

1. Copy your access token
2. Go to https://jwt.io
3. Paste the token
4. Verify:
   - ✅ Token structure is valid (no "Invalid Token" error)
   - ✅ "exp" (expiration) is in the future
   - ✅ "iss" (issuer) = "https://localhost:7258"
   - ✅ "aud" (audience) = "devken-cbc-clients"
   - ✅ Claims include: user_id, email, permissions, etc.

## LOGGING

### Enable detailed authentication logging:
In `appsettings.Development.json`:
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore.Authentication": "Debug",
      "Microsoft.AspNetCore.Authorization": "Debug",
      "Microsoft.AspNetCore.Hosting": "Information"
    }
  }
}
```

### Check console output for:
- "JWT Authentication failed: ..."
- "JWT token validated successfully for user: ..."
- "JWT Challenge triggered. Error: ..."

## QUICK CHECKLIST

Run through this checklist:

- [ ] AddInfrastructure method configures authentication
- [ ] services.AddAuthentication() is called
- [ ] app.UseAuthentication() is called BEFORE app.UseAuthorization()
- [ ] JWT SecretKey is the same in generation and validation
- [ ] JWT Issuer matches
- [ ] JWT Audience matches
- [ ] Token is not expired
- [ ] Token is sent with "Bearer " prefix
- [ ] CORS allows Authorization header
- [ ] Claims are being added to token during login
- [ ] User.Identity.IsAuthenticated returns true

## LIKELY ROOT CAUSES (in order of probability)

1. **AddInfrastructure missing authentication configuration** (80% likely)
   - Solution: Implement the AddInfrastructure method I provided

2. **Token not sent correctly from frontend** (10% likely)
   - Solution: Check browser DevTools network tab

3. **Issuer/Audience mismatch** (5% likely)
   - Solution: Verify appsettings.json values match token generation

4. **Token expired** (3% likely)
   - Solution: Get a fresh token

5. **Claims not in token** (2% likely)
   - Solution: Check login endpoint token generation code

## NEXT STEPS

1. Add the AuthDebugController to your project
2. Run the tests in order (Test 1-8)
3. Note where it first fails
4. Report back with the results

The debug controller will tell us EXACTLY where the problem is.
