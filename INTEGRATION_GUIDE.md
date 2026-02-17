# M-Pesa Integration Guide for Existing Codebase

## ✅ Files Match Your Project Structure

All files have been updated to work with your existing architecture:
- Uses your `BaseEntity` pattern
- Uses your `IRepositoryManager` pattern
- Uses your `BaseApiController`
- Uses your permission system (`PermissionKeys.PaymentWrite`)
- Uses your tenant system (`CurrentTenantId`)

## 📋 Backend Integration Steps

### Step 1: Add Entity

**File:** `Domain/Entities/Payments/MpesaPaymentRecord.cs`

Copy the content from: `MpesaPaymentRecord_Entity.cs`

This entity extends your existing `BaseEntity` class and includes all required fields.

### Step 2: Add DTOs

**File:** `Application/DTOs/Payments/MpesaPaymentDTOs.cs`

Copy the content from: `MpesaPaymentDTOs.cs`

### Step 3: Add Repository Interface

**File:** `Application/RepositoryManagers/Interfaces/Payments/IMpesaPaymentRepository.cs`

Copy the content from: `IMpesaPaymentRepository.cs`

### Step 4: Add Repository Implementation

**File:** `Infrastructure/Repositories/Payments/MpesaPaymentRepository.cs`

Copy the content from: `MpesaPaymentRepository_Implementation.cs`

### Step 5: Update IRepositoryManager

**File:** `Application/RepositoryManagers/Interfaces/Common/IRepositoryManager.cs`

Add this property:
```csharp
IMpesaPaymentRepository MpesaPayment { get; }
```

See: `IRepositoryManager_Addition.cs`

### Step 6: Update RepositoryManager

**File:** `Infrastructure/RepositoryManagers/RepositoryManager.cs`

Add:
```csharp
private IMpesaPaymentRepository? _mpesaPayment;

public IMpesaPaymentRepository MpesaPayment =>
    _mpesaPayment ??= new MpesaPaymentRepository(_context);
```

See: `RepositoryManager_Addition.cs`

### Step 7: Update ApplicationDbContext

**File:** `Infrastructure/Data/ApplicationDbContext.cs`

Add:
```csharp
public DbSet<MpesaPaymentRecord> MpesaPaymentRecords { get; set; }
```

And add configuration in `OnModelCreating`.

See: `ApplicationDbContext_Addition.cs`

### Step 8: Replace MpesaController

**File:** `API/Controllers/Payments/MpesaController.cs`

**REPLACE YOUR EXISTING CONTROLLER** with: `MpesaController_Updated.cs`

This updated controller includes:
- ✅ Your existing `initiate` and `query` endpoints
- ✅ NEW `status/{checkoutRequestId}` endpoint (for polling)
- ✅ NEW `callback` endpoint (for M-Pesa callbacks)
- ✅ Proper integration with your repository pattern
- ✅ Uses your permission system
- ✅ Uses your tenant system

### Step 9: Update appsettings.json

Merge the content from `appsettings.mpesa.json` into your `appsettings.json`:

```json
{
  "Mpesa": {
    "ConsumerKey": "YOUR_CONSUMER_KEY",
    "ConsumerSecret": "YOUR_CONSUMER_SECRET",
    "ShortCode": "174379",
    "PassKey": "YOUR_PASSKEY",
    "CallbackUrl": "https://your-ngrok-url.ngrok.io/api/mpesa/callback",
    "StkPushUrl": "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
    "StkQueryUrl": "https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query",
    "AuthUrl": "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    "Environment": "sandbox"
  }
}
```

### Step 10: Run Migration

```bash
# Add migration
dotnet ef migrations add AddMpesaPaymentRecords

# Or use the provided migration file: AddMpesaPaymentRecords_Migration.cs

# Update database
dotnet ef database update
```

### Step 11: Add Permission (if not exists)

In your `PermissionKeys.cs`, ensure you have:
```csharp
public const string PaymentRead = "Payment.Read";
public const string PaymentWrite = "Payment.Write";
```

## 📱 Frontend Integration

### Step 1: Copy Services

**File:** `src/app/services/mpesa-payment.service.ts`

Copy from: `mpesa-payment.service.ts`

### Step 2: Copy M-Pesa Dialog Component

**Folder:** `src/app/components/mpesa-payment-dialog/`

Copy these files:
- `mpesa-payment-dialog.component.ts`
- `mpesa-payment-dialog.component.html`
- `mpesa-payment-dialog.component.scss`

### Step 3: Update Subscription Dialog

**File:** `src/app/components/manage-subscription-dialog/manage-subscription-dialog.component.ts`

Replace with: `manage-subscription-dialog.component.ts`

This updated version:
- ✅ Opens M-Pesa dialog before creating subscription
- ✅ Waits for payment confirmation
- ✅ Only creates subscription after successful payment
- ✅ Includes payment reference in subscription

### Step 4: Update Types

**File:** `src/app/types/school.types.ts`

Replace with: `school.types.ts`

## 🧪 Testing the Integration

### Backend Test (using Postman/Thunder Client)

1. **Test Initiate Payment:**
```http
POST http://localhost:5000/api/mpesa/initiate
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "phoneNumber": "254712345678",
  "amount": 1000,
  "accountReference": "TEST123",
  "transactionDesc": "Test Payment"
}
```

2. **Test Get Status:**
```http
GET http://localhost:5000/api/mpesa/status/{checkoutRequestId}
Authorization: Bearer YOUR_TOKEN
```

### Frontend Test

1. Navigate to subscription management
2. Select a plan
3. Click "Create Subscription"
4. M-Pesa dialog should open
5. Enter phone: 254712345678
6. Click "Pay Now"
7. Check phone for STK push
8. Enter PIN: 1234 (sandbox)
9. Wait for confirmation
10. Subscription should be created automatically

## 🔍 Key Differences from Your Original Code

### 1. Added `/status/{checkoutRequestId}` Endpoint

Your original code only had `/query/{id}` which queries M-Pesa API directly.

The new `/status/{id}` endpoint:
- Reads from YOUR database (faster)
- Used for polling by frontend
- Returns payment status immediately

### 2. Added `/callback` Endpoint

M-Pesa sends payment results here automatically.

This endpoint:
- Receives payment confirmation from M-Pesa
- Updates database with payment status
- Runs asynchronously (doesn't block user)

### 3. Repository Pattern Integration

Uses your `IRepositoryManager` pattern instead of direct DbContext access.

### 4. Entity Inheritance

`MpesaPaymentRecord` extends your `BaseEntity` class for consistency.

### 5. Proper Tenant Isolation

All payments are scoped to `CurrentTenantId`.

## 🚨 Important Notes

### Callback URL Configuration

For local development, use ngrok:

```bash
# Start ngrok
ngrok http 5000

# Copy the https URL
https://abc123.ngrok.io

# Update appsettings.json
"CallbackUrl": "https://abc123.ngrok.io/api/mpesa/callback"

# Restart your API
```

### Payment Flow

```
User → Create Subscription
  ↓
M-Pesa Dialog Opens
  ↓
User Enters Phone
  ↓
POST /api/mpesa/initiate → STK Push sent
  ↓
Frontend Polls: GET /api/mpesa/status/{id}
  ↓
M-Pesa → POST /api/mpesa/callback (updates DB)
  ↓
Frontend Gets Success from polling
  ↓
POST /api/subscription (create subscription)
  ↓
Success!
```

### Error Handling

All endpoints return proper error messages:
- Invalid phone → "Invalid phone number"
- M-Pesa unavailable → "Mpesa unavailable"
- Permission denied → "Permission denied"
- Record not found → "Payment record not found"

## ✅ Checklist

Backend:
- [ ] Add MpesaPaymentRecord entity
- [ ] Add MpesaPaymentDTOs
- [ ] Add IMpesaPaymentRepository interface
- [ ] Add MpesaPaymentRepository implementation
- [ ] Update IRepositoryManager
- [ ] Update RepositoryManager
- [ ] Update ApplicationDbContext
- [ ] Replace MpesaController
- [ ] Update appsettings.json
- [ ] Run migration
- [ ] Add Payment permissions (if not exists)

Frontend:
- [ ] Copy mpesa-payment.service.ts
- [ ] Copy mpesa-payment-dialog component
- [ ] Update manage-subscription-dialog component
- [ ] Update school.types.ts

Testing:
- [ ] Get M-Pesa sandbox credentials
- [ ] Start ngrok
- [ ] Update callback URL
- [ ] Test payment initiation
- [ ] Test payment status
- [ ] Test full subscription flow

## 🎉 You're Ready!

Once all steps are complete, you'll have a fully working M-Pesa payment integration that:
- Sends STK push to user's phone
- Polls for payment status in real-time
- Receives automatic callbacks from M-Pesa
- Creates subscriptions only after successful payment
- Tracks all payments in your database
- Works with your existing architecture
