using System.ComponentModel.DataAnnotations;

namespace Devken.CBC.SchoolManagement.Application.Dtos
{
    /// <summary>
    /// Request to register a new school with first admin user
    /// </summary>
    public class RegisterSchoolRequest
    {
        // School Information
        [Required(ErrorMessage = "School name is required")]
        [StringLength(200, ErrorMessage = "School name must not exceed 200 characters")]
        public string SchoolName { get; set; } = null!;

        [Required(ErrorMessage = "School slug is required")]
        [StringLength(100, ErrorMessage = "School slug must not exceed 100 characters")]
        [RegularExpression(@"^[a-z0-9-]+$", ErrorMessage = "Slug must contain only lowercase letters, numbers, and hyphens")]
        public string SchoolSlug { get; set; } = null!;

        [Required(ErrorMessage = "School email is required")]
        [EmailAddress(ErrorMessage = "Invalid email address")]
        public string SchoolEmail { get; set; } = null!;

        [Phone(ErrorMessage = "Invalid phone number")]
        public string? SchoolPhone { get; set; }

        [StringLength(500, ErrorMessage = "Address must not exceed 500 characters")]
        public string? SchoolAddress { get; set; }

        // First Admin User Information
        [Required(ErrorMessage = "Admin full name is required")]
        [StringLength(200, ErrorMessage = "Full name must not exceed 200 characters")]
        public string AdminFullName { get; set; } = null!;

        [Required(ErrorMessage = "Admin email is required")]
        [EmailAddress(ErrorMessage = "Invalid email address")]
        public string AdminEmail { get; set; } = null!;

        [Phone(ErrorMessage = "Invalid phone number")]
        public string? AdminPhone { get; set; }

        [Required(ErrorMessage = "Admin password is required")]
        [StringLength(100, MinimumLength = 8, ErrorMessage = "Password must be between 8 and 100 characters")]
        [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$",
            ErrorMessage = "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character")]
        public string AdminPassword { get; set; } = null!;

        [Required(ErrorMessage = "Password confirmation is required")]
        [Compare("AdminPassword", ErrorMessage = "Passwords do not match")]
        public string ConfirmPassword { get; set; } = null!;
    }

    /// <summary>
    /// Response after successful school registration
    /// </summary>
    public class RegisterSchoolResponse
    {
        public Guid SchoolId { get; set; }
        public string AccessToken { get; set; } = null!;
        public string RefreshToken { get; set; } = null!;
        public UserDto User { get; set; } = null!;
    }

    /// <summary>
    /// User data transfer object
    /// </summary>
    public class UserDto
    {
        public Guid Id { get; set; }
        public string Email { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public Guid SchoolId { get; set; }
        public string SchoolName { get; set; } = null!;
        public string[] Roles { get; set; } = Array.Empty<string>();
        public List<string> Permissions { get; set; } = new();
    }

    /// <summary>
    /// Login request
    /// </summary>
    public class LoginRequest
    {
        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email address")]
        public string Email { get; set; } = null!;

        [Required(ErrorMessage = "Password is required")]
        public string Password { get; set; } = null!;

        [Required(ErrorMessage = "School slug is required")]
        public string SchoolSlug { get; set; } = null!;
    }

    /// <summary>
    /// Login response
    /// </summary>
    public class LoginResponse
    {
        public string AccessToken { get; set; } = null!;
        public string RefreshToken { get; set; } = null!;
        public int AccessTokenExpiresInSeconds { get; set; }
        public UserDto User { get; set; } = null!;
    }

    /// <summary>
    /// Refresh token request
    /// </summary>
    public record RefreshTokenRequest(string RefreshToken);

    /// <summary>
    /// Refresh token response
    /// </summary>
    public class RefreshTokenResponse
    {
        public string AccessToken { get; set; } = null!;
        public string RefreshToken { get; set; } = null!;
        public int AccessTokenExpiresInSeconds { get; set; }
    }

    /// <summary>
    /// Change password request
    /// </summary>
    public class ChangePasswordRequest
    {
        [Required(ErrorMessage = "Current password is required")]
        public string CurrentPassword { get; set; } = null!;

        [Required(ErrorMessage = "New password is required")]
        [StringLength(100, MinimumLength = 8, ErrorMessage = "Password must be between 8 and 100 characters")]
        [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$",
            ErrorMessage = "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character")]
        public string NewPassword { get; set; } = null!;

        [Required(ErrorMessage = "Password confirmation is required")]
        [Compare("NewPassword", ErrorMessage = "Passwords do not match")]
        public string ConfirmPassword { get; set; } = null!;
    }

    /// <summary>
    /// Super admin login request
    /// </summary>
    public class SuperAdminLoginRequest
    {
        [Required(ErrorMessage = "Username is required")]
        public string Username { get; set; } = null!;

        [Required(ErrorMessage = "Password is required")]
        public string Password { get; set; } = null!;
    }

    /// <summary>
    /// Generic operation result
    /// </summary>
    public class OperationResult
    {
        public bool Success { get; set; }
        public string? Error { get; set; }
        public string? Message { get; set; }

        public static OperationResult SuccessResult(string? message = null)
            => new() { Success = true, Message = message };

        public static OperationResult FailureResult(string error)
            => new() { Success = false, Error = error };
    }
}
