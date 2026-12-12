# Run in PowerShell 7 with JDK 17 and Android SDK 34 installed.
param(
    [string]$Sdk = $(if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { 'C:\Android\sdk' }),
    [switch]$CreateSigningKey
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$root = Split-Path $PSScriptRoot -Parent
$tools = Join-Path $Sdk 'build-tools\34.0.0'
$jar = Join-Path $Sdk 'platforms\android-34\android.jar'
[xml]$manifest = Get-Content -Raw "$PSScriptRoot\AndroidManifest.xml"
$version = $manifest.manifest.versionName
if ($version -notmatch '^\d+\.\d+$') { throw 'Invalid Android version' }
$dir = Join-Path $PSScriptRoot ('build\' + [guid]::NewGuid().ToString('N'))
$destination = "$root\releases\Gundam-Assembler-v$version.apk"
$signing = Join-Path $env:LOCALAPPDATA 'GundamAssembler\signing'
$key = Join-Path $signing 'release.p12'
$secret = Join-Path $signing 'password.dpapi'
if ($CreateSigningKey) {
    if ((Test-Path $key) -or (Test-Path $secret)) { throw 'Signing key already initialized. Omit -CreateSigningKey.' }
    New-Item -ItemType Directory -Path $signing -Force | Out-Null
    $env:GA_STORE_PASSWORD = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
    try {
        ConvertTo-SecureString $env:GA_STORE_PASSWORD -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -Path $secret -Encoding ascii
        keytool -genkeypair -alias assembler -keystore $key -storetype PKCS12 -storepass:env GA_STORE_PASSWORD -keyalg RSA -keysize 3072 -validity 12000 -dname 'CN=Gundam Assembler'
    } finally { Remove-Item Env:GA_STORE_PASSWORD -ErrorAction SilentlyContinue }
}
if (!(Test-Path $key) -or !(Test-Path $secret)) { throw 'Missing signing key. Restore the original local signing folder for an existing app.' }

New-Item -ItemType Directory -Force -Path "$dir\classes","$dir\assets","$root\releases" | Out-Null
python "$root\build.py"
Copy-Item -LiteralPath "$root\index.html" -Destination "$dir\assets\index.html"
& "$tools\aapt2.exe" compile --dir "$PSScriptRoot\res" -o "$dir\res.zip"
& "$tools\aapt2.exe" link -I $jar -A "$dir\assets" --manifest "$PSScriptRoot\AndroidManifest.xml" -o "$dir\unsigned.apk" "$dir\res.zip"
javac -encoding UTF-8 --release 8 -classpath $jar -d "$dir\classes" "$PSScriptRoot\src\MainActivity.java"
& "$env:JAVA_HOME\bin\jar.exe" cf "$dir\app.jar" -C "$dir\classes" .
& "$tools\d8.bat" --lib $jar --min-api 26 --release --output $dir "$dir\app.jar"
python -c "import sys, zipfile; z=zipfile.ZipFile(sys.argv[1],'a',zipfile.ZIP_DEFLATED); z.write(sys.argv[2],'classes.dex'); z.close()" "$dir\unsigned.apk" "$dir\classes.dex"
& "$tools\zipalign.exe" -f 4 "$dir\unsigned.apk" "$dir\aligned.apk"
try {
    $env:GA_STORE_PASSWORD = ConvertTo-SecureString (Get-Content $secret -Raw).Trim() | ConvertFrom-SecureString -AsPlainText
    & "$tools\apksigner.bat" sign --ks $key --ks-key-alias assembler --ks-pass env:GA_STORE_PASSWORD --v4-signing-enabled false --out "$dir\signed.apk" "$dir\aligned.apk"
} finally { Remove-Item Env:GA_STORE_PASSWORD -ErrorAction SilentlyContinue }
& "$tools\apksigner.bat" verify --verbose --print-certs "$dir\signed.apk"
& "$tools\zipalign.exe" -c 4 "$dir\signed.apk"
Copy-Item "$dir\signed.apk" -Destination $destination
Get-FileHash $destination -Algorithm SHA256 | Format-List
