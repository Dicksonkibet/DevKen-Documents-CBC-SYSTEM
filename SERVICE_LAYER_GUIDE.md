# Student Service Layer Implementation Guide

## 📋 Overview

Refactored Students controller to use a service layer pattern, following the same architecture as Teachers. This separates business logic from HTTP concerns and improves testability.

## 🏗️ Architecture

```
┌─────────────────────┐
│  StudentsController │  ← HTTP Layer (Routing, Auth, Validation)
└──────────┬──────────┘
           │
           ├─────────────────────────┐
           │                         │
┌──────────▼────────┐     ┌─────────▼─────────┐
│  IStudentService  │     │ IImageUploadService│
└──────────┬────────┘     └───────────────────┘
           │
┌──────────▼───────────────────────┐
│      StudentService              │  ← Business Logic Layer
│  - Validation                    │
│  - Tenant isolation              │
│  - Number generation             │
│  - DTO mapping                   │
└──────────┬───────────────────────┘
           │
┌──────────▼──────────────────────────────┐
│      IRepositoryManager                 │  ← Data Access Layer
│  - Student repository                   │
│  - School repository                    │
│  - Class repository                     │
│  - DocumentNumberSeriesRepository       │
└─────────────────────────────────────────┘
```

## 📁 Files Created

### 1. **IStudentService.cs**
Location: `Application/Services/Interfaces/Academic/IStudentService.cs`

Interface defining all student-related operations:
- CRUD operations
- Photo management
- Status toggling
- Admission number generation
- Business rule validations

### 2. **StudentService.cs**
Location: `Application/Services/Academic/StudentService.cs`

Implementation containing:
- Business logic and validation
- Tenant isolation enforcement
- Auto-generated admission numbers
- DTO mapping
- Exception handling

### 3. **StudentsController_WithService.cs**
Location: `Api/Controllers/Administration/Students/StudentsController.cs`

Simplified controller that:
- Handles HTTP concerns only
- Delegates to service layer
- Manages photo uploads (IFormFile)
- Logs user activities
- Returns appropriate HTTP responses

## 🔧 Service Registration

### Program.cs / Startup.cs

Add service registration:

```csharp
// Service Layer
builder.Services.AddScoped<IStudentService, StudentService>();

// Already registered (required dependencies)
builder.Services.AddScoped<IImageUploadService, ImageUploadService>();
builder.Services.AddScoped<IDocumentNumberSeriesRepository, DocumentNumberService>();
builder.Services.AddScoped<IRepositoryManager, RepositoryManager>();
```

## 🎯 Key Benefits

### 1. **Separation of Concerns**
```csharp
// BEFORE: Controller had everything
[HttpPost]
public async Task<IActionResult> Create([FromBody] CreateStudentRequest request)
{
    // Validation logic
    if (request.SchoolId == Guid.Empty) { ... }
    
    // Business logic
    var admissionNumber = await GenerateNumber();
    
    // Data access
    var student = new Student { ... };
    _repositories.Student.Create(student);
    
    // Response
    return SuccessResponse(...);
}

// AFTER: Controller delegates to service
[HttpPost]
public async Task<IActionResult> Create([FromBody] CreateStudentRequest request)
{
    var result = await _studentService.CreateStudentAsync(
        request, userSchoolId, IsSuperAdmin);
        
    return CreatedResponse(result, "Student created successfully");
}
```

### 2. **Testability**
```csharp
// Easy to unit test business logic
[Fact]
public async Task CreateStudent_WithoutAdmissionNumber_GeneratesOne()
{
    // Arrange
    var service = new StudentService(mockRepo, mockNumberSeries, mockImageUpload);
    var request = new CreateStudentRequest { /* no admission number */ };
    
    // Act
    var result = await service.CreateStudentAsync(request, schoolId, false);
    
    // Assert
    Assert.NotEmpty(result.AdmissionNumber);
    Assert.StartsWith("ADM-", result.AdmissionNumber);
}
```

### 3. **Reusability**
```csharp
// Service can be used from multiple controllers or background jobs
public class BulkImportController
{
    private readonly IStudentService _studentService;
    
    public async Task ImportStudents(List<CreateStudentRequest> students)
    {
        foreach (var request in students)
        {
            await _studentService.CreateStudentAsync(request, schoolId, true);
        }
    }
}
```

### 4. **Consistent Error Handling**
```csharp
// Service throws specific exceptions
throw new UnauthorizedException("You do not have access...");
throw new NotFoundException($"Student with ID '{id}' not found.");
throw new ValidationException("Primary guardian name is required.");
throw new ConflictException($"Admission number '{number}' already exists.");

// Controller catches and maps to HTTP responses
catch (NotFoundException ex) { return NotFoundResponse(ex.Message); }
catch (ValidationException ex) { return ValidationErrorResponse(ex.Message); }
```

## 📊 Comparison: Before vs After

| Aspect | Before (Direct Repository) | After (Service Layer) |
|--------|---------------------------|----------------------|
| **Controller LOC** | ~500 lines | ~300 lines |
| **Business Logic** | In controller | In service |
| **Testability** | Requires HTTP mocks | Pure business logic tests |
| **Reusability** | Controller-only | Service reusable anywhere |
| **Validation** | Scattered | Centralized in service |
| **Error Handling** | Manual checks | Typed exceptions |
| **DTO Mapping** | In controller | In service |

## 🔄 Migration Steps

### Step 1: Add Interface
```bash
# Create IStudentService.cs in Application/Services/Interfaces/Academic/
```

### Step 2: Implement Service
```bash
# Create StudentService.cs in Application/Services/Academic/
```

### Step 3: Register Service
```csharp
// In Program.cs
builder.Services.AddScoped<IStudentService, StudentService>();
```

### Step 4: Update Controller
```csharp
// Replace IRepositoryManager with IStudentService
private readonly IStudentService _studentService;

public StudentsController(
    IStudentService studentService,  // ← Changed
    IImageUploadService imageUpload,
    IUserActivityService? activityService = null)
```

### Step 5: Refactor Methods
```csharp
// Change from:
var students = await _repositories.Student.GetAllAsync(...);

// To:
var students = await _studentService.GetAllStudentsAsync(schoolId, userSchoolId, IsSuperAdmin);
```

### Step 6: Test
```bash
# Run tests to ensure everything still works
dotnet test
```

## 🧪 Testing Examples

### Unit Test - Service Layer
```csharp
public class StudentServiceTests
{
    [Fact]
    public async Task CreateStudent_WithExistingAdmissionNumber_ThrowsConflictException()
    {
        // Arrange
        var mockRepo = new Mock<IRepositoryManager>();
        mockRepo.Setup(x => x.Student.GetByAdmissionNumberAsync(It.IsAny<string>(), It.IsAny<Guid>()))
            .ReturnsAsync(new Student { Id = Guid.NewGuid() });
            
        var service = new StudentService(mockRepo.Object, mockNumberSeries, mockImageUpload);
        
        var request = new CreateStudentRequest
        {
            AdmissionNumber = "ADM-2026-00001",
            // ... other fields
        };
        
        // Act & Assert
        await Assert.ThrowsAsync<ConflictException>(
            () => service.CreateStudentAsync(request, schoolId, false));
    }
    
    [Fact]
    public async Task ToggleStatus_SetsIsActiveCorrectly()
    {
        // Arrange
        var student = new Student { Id = Guid.NewGuid(), IsActive = true };
        var mockRepo = new Mock<IRepositoryManager>();
        mockRepo.Setup(x => x.Student.GetByIdAsync(It.IsAny<Guid>(), true))
            .ReturnsAsync(student);
            
        var service = new StudentService(mockRepo.Object, mockNumberSeries, mockImageUpload);
        
        // Act
        var result = await service.ToggleStudentStatusAsync(student.Id, false, schoolId, false);
        
        // Assert
        Assert.False(student.IsActive);
        mockRepo.Verify(x => x.Student.Update(It.IsAny<Student>()), Times.Once);
    }
}
```

### Integration Test - Controller
```csharp
public class StudentsControllerTests : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task CreateStudent_ReturnsCreatedWithAdmissionNumber()
    {
        // Arrange
        var client = _factory.CreateClient();
        var request = new CreateStudentRequest
        {
            SchoolId = TestSchoolId,
            FirstName = "John",
            LastName = "Doe",
            // ... other required fields
        };
        
        // Act
        var response = await client.PostAsJsonAsync("/api/academic/students", request);
        
        // Assert
        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<ApiResponse<StudentDto>>();
        Assert.NotNull(result.Data.AdmissionNumber);
        Assert.StartsWith("ADM-", result.Data.AdmissionNumber);
    }
}
```

## 🔐 Security Benefits

### 1. **Centralized Tenant Isolation**
```csharp
// Service enforces access control consistently
if (!isSuperAdmin && student.TenantId != userSchoolId)
    throw new UnauthorizedException("You do not have access to this student.");

// No chance of forgetting this check in different controller methods
```

### 2. **Input Validation**
```csharp
// All validation in one place
if (string.IsNullOrWhiteSpace(request.FirstName))
    throw new ValidationException("FirstName is required.");

if (request.SchoolId == Guid.Empty && isSuperAdmin)
    throw new ValidationException("SchoolId is required for SuperAdmin.");
```

### 3. **Business Rule Enforcement**
```csharp
// Can't bypass business rules
public async Task<string> GenerateAdmissionNumberAsync(Guid schoolId)
{
    var seriesExists = await _numberSeries.SeriesExistsAsync("Student", schoolId);
    if (!seriesExists)
    {
        // Auto-create series if missing
        await _numberSeries.CreateSeriesAsync(...);
    }
    return await _numberSeries.GenerateAsync("Student", schoolId);
}
```

## 📚 Service Methods Reference

### Read Operations
```csharp
Task<IEnumerable<StudentDto>> GetAllStudentsAsync(Guid? schoolId, Guid? userSchoolId, bool isSuperAdmin)
Task<StudentDto> GetStudentByIdAsync(Guid id, Guid? userSchoolId, bool isSuperAdmin)
```

### Write Operations
```csharp
Task<StudentDto> CreateStudentAsync(CreateStudentRequest request, Guid? userSchoolId, bool isSuperAdmin)
Task<StudentDto> UpdateStudentAsync(Guid id, UpdateStudentRequest request, Guid? userSchoolId, bool isSuperAdmin)
Task DeleteStudentAsync(Guid id, Guid? userSchoolId, bool isSuperAdmin)
Task<StudentDto> ToggleStudentStatusAsync(Guid id, bool isActive, Guid? userSchoolId, bool isSuperAdmin)
```

### Photo Operations
```csharp
Task<string> UploadStudentPhotoAsync(Guid id, byte[] photoData, string fileName, Guid? userSchoolId, bool isSuperAdmin)
Task DeleteStudentPhotoAsync(Guid id, Guid? userSchoolId, bool isSuperAdmin)
```

### Helper Methods
```csharp
Task<bool> AdmissionNumberExistsAsync(string admissionNumber, Guid schoolId, Guid? excludeStudentId = null)
Task<string> GenerateAdmissionNumberAsync(Guid schoolId)
Task<bool> CanPromoteStudentAsync(Guid id)
Task<int> GetStudentCountBySchoolAsync(Guid schoolId)
```

## ⚠️ Important Notes

### Photo Upload Special Case
Photo upload remains in the controller because:
1. `IFormFile` is an HTTP-specific type
2. Direct file handling is a controller responsibility
3. Service layer should remain HTTP-agnostic

```csharp
// Controller handles IFormFile
var photoUrl = await _imageUpload.UploadImageAsync(file, "students");

// Then uses service to update student
await _studentService.UpdateStudentAsync(id, updateRequest, ...);
```

### Exception Handling Pattern
```csharp
// Service throws typed exceptions
throw new NotFoundException("...");
throw new ValidationException("...");
throw new UnauthorizedException("...");
throw new ConflictException("...");

// Controller maps to HTTP responses
catch (NotFoundException ex) { return NotFoundResponse(ex.Message); }
catch (ValidationException ex) { return ValidationErrorResponse(ex.Message); }
catch (UnauthorizedException ex) { return ForbiddenResponse(ex.Message); }
catch (ConflictException ex) { return ConflictResponse(ex.Message); }
```

## 🚀 Next Steps

1. **Add service layer to other controllers** (Classes, Teachers, etc.)
2. **Write comprehensive unit tests** for business logic
3. **Add integration tests** for API endpoints
4. **Consider adding** caching layer if needed
5. **Implement** audit logging in service layer
6. **Add** performance monitoring

## 📝 Best Practices

1. ✅ **Keep controllers thin** - only HTTP concerns
2. ✅ **Put business logic in services** - validation, calculations
3. ✅ **Use specific exceptions** - easier to handle and test
4. ✅ **Always validate access** - tenant isolation is critical
5. ✅ **Map entities to DTOs** - don't expose domain entities
6. ✅ **Make services testable** - inject dependencies
7. ✅ **Document service methods** - XML comments for IntelliSense

---

**Last Updated:** February 2026  
**Version:** 2.0  
**Pattern:** Service Layer Architecture
