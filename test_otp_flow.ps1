#!/usr/bin/env pwsh
# Test OTP Flow - Customer Registration

$apiUrl = "http://127.0.0.1:8000"
$testEmail = "debug_test_$(Get-Random)@example.com"
$testPhone = "9876543210"

Write-Host "=== Starting OTP Flow Test ===" -ForegroundColor Green
Write-Host "API URL: $apiUrl" -ForegroundColor Cyan
Write-Host "Test Email: $testEmail" -ForegroundColor Cyan
Write-Host ""

# STEP 1: Register Customer
Write-Host "[STEP 1] Registering customer..." -ForegroundColor Yellow
$registerBody = @{
    full_name = "Test User"
    email = $testEmail
    phone_number = $testPhone
    date_of_birth = "1990-01-01"
    address = "123 Test St"
} | ConvertTo-Json

Write-Host "Register Body: $registerBody" -ForegroundColor Gray

$registerResponse = $null
try {
    $registerResponse = Invoke-WebRequest -Uri "$apiUrl/api/auth/customer/register" `
        -Method POST `
        -Headers @{"Content-Type" = "application/json"} `
        -Body $registerBody `
        -UseBasicParsing
    Write-Host "✓ Register Status: $($registerResponse.StatusCode)" -ForegroundColor Green
    $registerData = $registerResponse.Content | ConvertFrom-Json
    Write-Host "Customer ID: $($registerData.id)" -ForegroundColor Green
} catch {
    Write-Host "✗ Register failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# STEP 2: Request OTP
Write-Host "[STEP 2] Requesting OTP..." -ForegroundColor Yellow
$otpRequestBody = @{
    email_or_phone = $testEmail
} | ConvertTo-Json

Write-Host "OTP Request Body: $otpRequestBody" -ForegroundColor Gray

$otpResponse = $null
$generatedOtp = $null
try {
    $otpResponse = Invoke-WebRequest -Uri "$apiUrl/api/auth/customer/request-otp" `
        -Method POST `
        -Headers @{"Content-Type" = "application/json"} `
        -Body $otpRequestBody `
        -UseBasicParsing
    Write-Host "✓ OTP Request Status: $($otpResponse.StatusCode)" -ForegroundColor Green
    $otpData = $otpResponse.Content | ConvertFrom-Json
    Write-Host "OTP Response: $($otpData.message)" -ForegroundColor Green
    
    # NOTE: In a real flow, the OTP would be sent via email/SMS
    # For testing, check the backend logs to see the OTP that was generated
    Write-Host "IMPORTANT: Check backend terminal for generated OTP!" -ForegroundColor Yellow
    Write-Host "Look for: [REQUEST-OTP] Generated OTP: <number>" -ForegroundColor Yellow
} catch {
    Write-Host "✗ OTP Request failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# STEP 3: Verify OTP (USER MUST PROVIDE THE OTP FROM BACKEND LOGS)
Write-Host "[STEP 3] Verifying OTP..." -ForegroundColor Yellow
$generatedOtp = Read-Host "Enter the OTP from backend logs"

if ([string]::IsNullOrEmpty($generatedOtp)) {
    Write-Host "✗ No OTP provided" -ForegroundColor Red
    exit 1
}

$otpVerifyBody = @{
    email_or_phone = $testEmail
    otp = $generatedOtp
    user_type = "customer"
} | ConvertTo-Json

Write-Host "OTP Verify Body: $otpVerifyBody" -ForegroundColor Gray

try {
    $verifyResponse = Invoke-WebRequest -Uri "$apiUrl/api/auth/customer/verify-otp" `
        -Method POST `
        -Headers @{"Content-Type" = "application/json"} `
        -Body $otpVerifyBody `
        -UseBasicParsing
    Write-Host "✓ OTP Verification Status: $($verifyResponse.StatusCode)" -ForegroundColor Green
    $verifyData = $verifyResponse.Content | ConvertFrom-Json
    Write-Host "Access Token: $($verifyData.access_token.Substring(0, 20))..." -ForegroundColor Green
    Write-Host "✓ OTP Flow Completed Successfully!" -ForegroundColor Green
} catch {
    Write-Host "✗ OTP Verification failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Check backend logs for details" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Green
