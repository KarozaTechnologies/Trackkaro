# Script to create backdated commits for GitHub profile
# Starting from November 13, 2025

$startDate = Get-Date "2025-11-13"
$endDate = Get-Date "2026-01-03"
$currentDate = $startDate

# Array of commit messages representing project progress
$commitMessages = @(
    "Initial project setup and configuration",
    "Add Firebase configuration and authentication",
    "Implement dashboard layout and routing",
    "Create bus tracking components",
    "Add driver management features",
    "Implement student management system",
    "Add live tracking functionality",
    "Create admin notifications panel",
    "Implement route setting features",
    "Add settings page and user preferences",
    "Enhance UI with improved styling",
    "Add real-time location updates",
    "Implement ETA calculation utilities",
    "Create protected route components",
    "Add sidebar and topbar navigation",
    "Implement help and support page",
    "Add Firebase functions for backend",
    "Create database seeding scripts",
    "Implement distance calculation utilities",
    "Add nearest point detection",
    "Enhance tracking accuracy",
    "Add modal components for data entry",
    "Implement bus management features",
    "Add driver profile management",
    "Create student registration forms",
    "Improve authentication flow",
    "Add error handling and validation",
    "Optimize performance and loading",
    "Add responsive design improvements",
    "Implement data caching strategies",
    "Add map configuration utilities",
    "Create custom hooks for data fetching",
    "Improve code structure and organization",
    "Add TypeScript support",
    "Configure Vite build system",
    "Optimize bundle size",
    "Add production build configuration",
    "Implement security improvements",
    "Add user feedback mechanisms",
    "Create comprehensive README",
    "Add code documentation",
    "Implement testing framework",
    "Add accessibility features",
    "Improve mobile responsiveness",
    "Add dark mode support",
    "Implement notification system",
    "Add offline support",
    "Create deployment scripts",
    "Add monitoring and analytics",
    "Final polish and bug fixes"
)

$messageIndex = 0
$commitCount = 0

Write-Host "Creating backdated commits from $startDate to $endDate..." -ForegroundColor Cyan

# Create commits spread across the date range
while ($currentDate -le $endDate -and $messageIndex -lt $commitMessages.Length) {
    # Random number of commits per day (0-3)
    $commitsToday = Get-Random -Minimum 0 -Maximum 4
    
    for ($i = 0; $i -lt $commitsToday -and $messageIndex -lt $commitMessages.Length; $i++) {
        $hour = Get-Random -Minimum 9 -Maximum 23
        $minute = Get-Random -Minimum 0 -Maximum 60
        $commitDate = $currentDate.AddHours($hour).AddMinutes($minute)
        $dateString = $commitDate.ToString("yyyy-MM-ddTHH:mm:ss")
        
        $commitMessage = $commitMessages[$messageIndex]
        
        # Make a small change to a file to commit
        $timestamp = $commitDate.ToString("yyyy-MM-dd HH:mm:ss")
        Add-Content -Path "README.md" -Value "<!-- Commit: $commitMessage - $timestamp -->"
        
        # Stage the changes
        git add .
        
        # Set environment variables for backdating
        $env:GIT_AUTHOR_DATE = $dateString
        $env:GIT_COMMITTER_DATE = $dateString
        
        # Make the commit
        git commit -m $commitMessage
        
        if ($LASTEXITCODE -eq 0) {
            $commitCount++
            Write-Host "✓ Created commit #$commitCount : $commitMessage ($dateString)" -ForegroundColor Green
        }
        
        $messageIndex++
    }
    
    # Move to next day
    $currentDate = $currentDate.AddDays(1)
}

Write-Host "`nSuccessfully created $commitCount backdated commits!" -ForegroundColor Green
Write-Host "`nTo push to GitHub, run:" -ForegroundColor Yellow
Write-Host "git branch -M main" -ForegroundColor White
Write-Host "git push -u origin main --force" -ForegroundColor White
Write-Host "`nWarning: This will overwrite the remote repository history!" -ForegroundColor Red
