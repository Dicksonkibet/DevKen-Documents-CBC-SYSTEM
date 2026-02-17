-- =====================================================
-- SEED PERMISSIONS AND ROLES MIGRATION
-- Run this after creating your initial database schema
-- =====================================================

-- This migration script can be generated using EF Core migrations
-- or run manually to seed initial data

-- ══════════════════════════════════════════════════════
-- STEP 1: Insert all permissions (global, not tenant-specific)
-- ══════════════════════════════════════════════════════

-- NOTE: In your actual implementation, these will be seeded 
-- automatically when a new school registers via the 
-- PermissionSeedService. This script is for reference or 
-- manual seeding if needed.

-- Example of how permissions would be stored:
/*
INSERT INTO Permissions (Id, Key, DisplayName, GroupName, Description, CreatedAt, UpdatedAt)
VALUES 
    (NEWID(), 'School.Read', 'View School Settings', 'Administration', 'Read school profile and configuration', GETUTCDATE(), GETUTCDATE()),
    (NEWID(), 'School.Write', 'Edit School Settings', 'Administration', 'Update school name, logo, contact info', GETUTCDATE(), GETUTCDATE()),
    -- ... and so on for all permissions
*/

-- ══════════════════════════════════════════════════════
-- NOTES FOR IMPLEMENTATION
-- ══════════════════════════════════════════════════════

-- 1. Permissions are global and shared across all tenants
-- 2. Roles are tenant-specific (each school has its own set of roles)
-- 3. The PermissionSeedService handles all seeding automatically
-- 4. Seeding happens during school registration

-- ══════════════════════════════════════════════════════
-- MANUAL VERIFICATION QUERIES
-- ══════════════════════════════════════════════════════

-- Check all permissions
-- SELECT * FROM Permissions ORDER BY GroupName, DisplayName;

-- Check roles for a specific school
-- SELECT * FROM Roles WHERE TenantId = @SchoolId;

-- Check permissions assigned to a specific role
/*
SELECT 
    r.Name AS RoleName,
    p.Key AS PermissionKey,
    p.DisplayName AS PermissionName,
    p.GroupName
FROM Roles r
INNER JOIN RolePermissions rp ON r.Id = rp.RoleId
INNER JOIN Permissions p ON rp.PermissionId = p.Id
WHERE r.TenantId = @SchoolId
ORDER BY r.Name, p.GroupName, p.DisplayName;
*/

-- Check user permissions
/*
SELECT DISTINCT
    u.FullName,
    u.Email,
    r.Name AS RoleName,
    p.Key AS PermissionKey
FROM Users u
INNER JOIN UserRoles ur ON u.Id = ur.UserId
INNER JOIN Roles r ON ur.RoleId = r.Id
INNER JOIN RolePermissions rp ON r.Id = rp.RoleId
INNER JOIN Permissions p ON rp.PermissionId = p.Id
WHERE u.Id = @UserId
ORDER BY r.Name, p.Key;
*/
