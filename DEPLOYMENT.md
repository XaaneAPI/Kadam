# Deployment

## Desktop

On a Windows developer machine with Node.js, Rust, and the required Microsoft build tools:

```powershell
.\scripts\bootstrap-dev.ps1
.\scripts\build-release.ps1
.\scripts\verify-release.ps1
```

Students install the produced NSIS `.exe`; they do not need developer tooling.

## API gateway

```powershell
Set-Location .\server
npm install
npm test
npm run build
$env:INFERENCE_BASE_URL = "http://private-inference-host:8000"
$env:INFERENCE_MODEL = "validated-model-id"
$env:DAILY_AI_LIMIT = "20"
npm start
```

For production, build `server/deployment/Dockerfile`, place the API behind HTTPS, keep inference private, inject secrets through the platform secret manager, and replace the development `x-student-id` identity boundary with audited authentication. Do not expose the current skeleton publicly before those controls and the checklist pass.

Run model bake-offs with:

```powershell
$env:TUTOR_ENDPOINT = "http://private-inference-host:8000/v1/chat/completions"
$env:MODEL_ID = "exact-model-revision"
$env:MODEL_LABEL = "short-result-label"
node .\ai-evaluation\runners\run-bakeoff.mjs
```
