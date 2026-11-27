param(
    [string]$ApiBase = "http://127.0.0.1:8080/api",
    [string]$Origin = "http://127.0.0.1:5173"
)

$ErrorActionPreference = "Stop"
$stamp = Get-Date -Format "yyyyMMddHHmmss"
$testPassword = [Guid]::NewGuid().ToString("N") + "Aa1!"
$doctorEmail = "doctor$stamp@caresync.test"
$patientEmail = "patient$stamp@caresync.test"
$headers = @{ Origin = $Origin }

function Invoke-Json($Method, $Path, $Body = $null, $AuthToken = $null) {
    $requestHeaders = $headers.Clone()
    if ($AuthToken) {
        $requestHeaders.Authorization = "Bearer $AuthToken"
    }

    $params = @{
        Uri = "$ApiBase$Path"
        Method = $Method
        Headers = $requestHeaders
        ContentType = "application/json"
    }

    if ($null -ne $Body) {
        $params.Body = ($Body | ConvertTo-Json)
    }

    Invoke-RestMethod @params
}

$preflight = Invoke-WebRequest `
    -Uri "$ApiBase/auth/signup" `
    -Method OPTIONS `
    -Headers @{
        Origin = $Origin
        "Access-Control-Request-Method" = "POST"
        "Access-Control-Request-Headers" = "content-type"
    } `
    -UseBasicParsing

if ($preflight.Headers["Access-Control-Allow-Origin"] -ne $Origin) {
    throw "CORS preflight failed for $Origin"
}

$doctorSignup = Invoke-Json Post "/auth/signup" @{
    fullName = "E2E Doctor"
    email = $doctorEmail
    password = $testPassword
    role = "DOCTOR"
    gender = "FEMALE"
    dateOfBirth = "1985-01-10"
    governmentId = $null
    licenseId = $null
    specialization = "Cardiology"
    department = $null
    yearsExp = $null
}

$doctorLogin = Invoke-Json Post "/auth/signin" @{
    email = $doctorEmail
    password = $testPassword
}

$patientSignup = Invoke-Json Post "/auth/signup" @{
    fullName = "E2E Patient"
    email = $patientEmail
    password = $testPassword
    role = "PATIENT"
    gender = "MALE"
    dateOfBirth = "1995-02-20"
    governmentId = $null
    bloodGroup = "O+"
    emergencyContactName = "Emergency Contact"
    emergencyContactPhone = "+919876543210"
    allergies = ""
    chronicConditions = ""
}

$patientLogin = Invoke-Json Post "/auth/signin" @{
    email = $patientEmail
    password = $testPassword
}

$profile = Invoke-Json Get "/patients/me/profile" $null $patientLogin.token

$vitals = Invoke-Json Post "/vitals" @{
    age = 31
    sex = 1
    cp = 0
    trestbps = 120
    chol = 190
    fbs = 0
    restecg = 0
    thalach = 150
    exang = 0
    oldpeak = 0.5
    slope = 1
    ca = 0
    thal = 2
} $patientLogin.token

$latestVitals = Invoke-Json Get "/patients/me/vitals/latest" $null $patientLogin.token
$doctorDashboard = Invoke-Json Get "/doctor/dashboard" $null $doctorLogin.token

[pscustomobject]@{
    status = "PASS"
    corsOrigin = $preflight.Headers["Access-Control-Allow-Origin"]
    doctorEmail = $doctorEmail
    doctorCareId = $doctorSignup.careId
    patientEmail = $patientEmail
    patientCareId = $patientSignup.careId
    profileName = $profile.name
    vitalsStatus = $vitals.status
    latestBp = $latestVitals.trestbps
    doctorPatients = $doctorDashboard.totalPatients
} | ConvertTo-Json
