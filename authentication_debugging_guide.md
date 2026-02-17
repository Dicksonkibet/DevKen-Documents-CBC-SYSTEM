# 401 Unauthorized Error - Debugging Guide

## Common Issues and Solutions

### 1. **JWT Token Format in Request**
**Problem:** Token might not be sent correctly in the Authorization header.

**Check:**
- Header format should be: `Authorization: Bearer <your-token>`
- No extra quotes or brackets
- No "Bearer " prefix if using Swagger's built-in authorization (it adds it automatically)

**Frontend Fix (if using Angular/HTTP):**
```typescript
// Correct way to send token
const headers = new HttpHeaders({
  'Authorization': `Bearer ${token}`
});

// Or using interceptor (recommended)
intercept(req: HttpRequest<any>, next: HttpHandler) {
  const token = localStorage.getItem('access_token');
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  return next.handle(req);
}
```

### 2. **Middleware Order Issue** ✅ (Your code looks correct)
Your middleware order is correct:
```
UseAuthentication() → TenantMiddleware → UseAuthorization()
```

### 3. **JWT Configuration Mismatch**
**Problem:** JWT settings in token generation vs validation don't match.

**Check your JwtService (token generation):**
```csharp
// Ensure these match appsettings.json
var securityKey = new SymmetricSecurityKey(
    Encoding.UTF8.GetBytes(_jwtSettings.SecretKey)
);

var credentials = new SigningCredentials(
    securityKey, 
    SecurityAlgorithms.HmacSha256  // Must match validation
);

var token = new JwtSecurityToken(
    issuer: _jwtSettings.Issuer,        // Must match
    audience: _jwtSettings.Audience,    // Must match
    claims: claims,
    expires: DateTime.UtcNow.AddMinutes(_jwtSettings.AccessTokenLifetimeMinutes),
    signingCredentials: credentials
);
```

### 4. **Authentication Configuration Missing**
**Problem:** Your `AddInfrastructure` extension might not be configuring JWT properly.

**Verify this exists in your Infrastructure layer:**
```csharp
public static IServiceCollection AddInfrastructure(
    this IServiceCollection services, 
    IConfiguration configuration)
{
    // Get JWT settings
    var jwtSettings = configuration.GetSection("JwtSettings");
    var secretKey = jwtSettings["SecretKey"];
    
    if (string.IsNullOrEmpty(secretKey))
        throw new InvalidOperationException("JWT SecretKey is not configured");

    // Configure JWT Authentication
    services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.SaveToken = true;
        options.RequireHttpsMetadata = false; // Set to true in production
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(secretKey)
            ),
            ClockSkew = TimeSpan.Zero // Remove default 5-minute tolerance
        };

        // Add event handlers for debugging
        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                Console.WriteLine($"Authentication failed: {context.Exception.Message}");
                return Task.CompletedTask;
            },
            OnTokenValidated = context =>
            {
                Console.WriteLine("Token validated successfully");
                return Task.CompletedTask;
            },
            OnChallenge = context =>
            {
                Console.WriteLine($"OnChallenge: {context.Error}, {context.ErrorDescription}");
                return Task.CompletedTask;
            }
        };
    });

    return services;
}
```

### 5. **CORS Issue Blocking Authorization Header**
**Problem:** CORS policy might be rejecting the Authorization header.

**Your CORS config looks correct, but verify:**
```csharp
// Your current config is good:
policy.WithOrigins("https://localhost:7258")
      .AllowAnyHeader()      // ✅ This allows Authorization header
      .AllowAnyMethod()
      .AllowCredentials();
```

**But ensure CORS is before Authentication:**
```csharp
app.UseCors(angularCorsPolicy);  // ✅ Already correct in your code
app.UseApiPipeline();
app.UseRequestLocalization(localizationOptions);
app.UseAuthentication();
```

### 6. **Token Expiration**
**Problem:** Token might be expired.

**Check:**
- Current AccessTokenLifetimeMinutes = 15 minutes
- Verify token hasn't expired using jwt.io

### 7. **Claims Not Being Added**
**Problem:** Required claims missing from token.

**Verify your token generation includes:**
```csharp
var claims = new List<Claim>
{
    new Claim("user_id", userId.ToString()),
    new Claim(ClaimTypes.Email, email),
    new Claim(ClaimTypes.Name, name),
    new Claim("tenant_id", tenantId.ToString()), // If applicable
    // Add permissions
    // Add roles
};

// For permissions (multiple claims with same type)
foreach (var permission in permissions)
{
    claims.Add(new Claim("permissions", permission));
}
```

## Debugging Steps

### Step 1: Check if token is being sent
Add this endpoint to your NavigationController:

```csharp
[HttpGet("debug/auth-header")]
[AllowAnonymous]
public IActionResult CheckAuthHeader()
{
    var authHeader = Request.Headers["Authorization"].FirstOrDefault();
    
    return Ok(new
    {
        HasAuthHeader = authHeader != null,
        AuthHeaderValue = authHeader,
        IsAuthenticated = User.Identity?.IsAuthenticated ?? false,
        Claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList()
    });
}
```

### Step 2: Test with [AllowAnonymous]
Temporarily add `[AllowAnonymous]` to one endpoint:

```csharp
[HttpGet("test")]
[AllowAnonymous]
public IActionResult Test()
{
    return Ok("Endpoint works without auth");
}
```

### Step 3: Enable detailed JWT logging
In appsettings.Development.json:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore.Authentication": "Debug",
      "Microsoft.AspNetCore.Authorization": "Debug"
    }
  }
}
```

### Step 4: Decode your JWT token
Go to https://jwt.io and paste your token to verify:
- ✅ Token structure is valid
- ✅ Claims are present
- ✅ Expiration (exp) is in the future
- ✅ Issuer (iss) matches your config
- ✅ Audience (aud) matches your config

### Step 5: Test with Postman/Swagger
1. Get token from login endpoint
2. Copy the FULL token (not including "Bearer ")
3. In Swagger: Click "Authorize" button, paste token
4. In Postman: Add header `Authorization: Bearer <token>`

## Quick Fix Checklist

- [ ] Token is valid (not expired, check at jwt.io)
- [ ] Authorization header format: `Authorization: Bearer <token>`
- [ ] JWT configuration exists in AddInfrastructure
- [ ] Issuer and Audience match between generation and validation
- [ ] SecretKey is the same in both places
- [ ] Claims are being added to token during login
- [ ] CORS allows Authorization header (AllowAnyHeader)
- [ ] Middleware order is correct (you have this right)
- [ ] Authentication scheme is registered
- [ ] [Authorize] attribute is being used correctly

## Most Likely Issues

Based on your code, the most likely causes are:

1. **Missing JWT Configuration** - The `AddInfrastructure` method might not be configuring authentication
2. **Token format error** - Frontend might be sending token incorrectly
3. **Claim name mismatch** - Token generation uses different claim names than BaseApiController expects
