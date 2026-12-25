# Conceptify — Free / Serverless-First Hybrid Architecture

> **Document type:** Current target architecture and implementation roadmap  
> **Architecture direction:** Offline-first clients, Rust-owned core logic, serverless/edge backend, local-first OCR, and staged Java execution.  
> **Implementation status:** This document describes the intended architecture. A component is not considered implemented merely because it appears in this design.

This revision supersedes the earlier always-on backend / worker-pool design. Conceptify will prefer free-tier and serverless infrastructure where practical, avoid permanently running servers, and keep core study functionality available offline. Free-tier availability, quotas and pricing can change; the design therefore includes hard usage budgets, graceful degradation and a path to move individual services to paid capacity without changing client contracts.

## 1. System overview

Conceptify has two client applications sharing the same learning rules and sync event contracts:

- **Android native app:** Java owns Android UI, lifecycle, platform APIs and a thin JNI bridge. Rust owns primary business logic and FFI-safe core operations. C++ is restricted to JNI glue and already-existing CV/DSP/parsing libraries.
- **Offline PWA:** React/Vite owns the web UI. Service Worker + Cache API provide offline app-shell and curriculum access. IndexedDB stores local learning data and a durable outbox queue.

The clients use one serverless HTTPS API contract. Local activities are committed first, then synchronized when a connection is available. The backend is composed from edge/serverless functions, managed identity/data services, and asynchronous jobs only where needed. It does not require an always-on application server.

```mermaid
flowchart TB
  subgraph CLIENTS["Android app + Offline PWA"]
    subgraph ANDROID["Android native app"]
      JAVA["Java UI / lifecycle / platform APIs"]
      JNI["Thin JNI bridge + FFI safety"]
      RUST["Rust core: primary rules, crypto helpers, local auth policy"]
      CPP["C++ NDK: existing CV / DSP / parsing libraries only"]
      JAVA --> JNI
      JNI --> RUST
      JNI --> CPP
    end
    subgraph PWA["Offline PWA"]
      WEB["React / Vite UI"]
      SW["Service Worker + Cache API"]
      IDB["IndexedDB + Outbox Queue"]
      WEB --> SW
      WEB --> IDB
    end
  end

  subgraph LOCAL["Local data + sync"]
    SQL["Android SQLite / Room"]
    LOG["Append-only event log"]
    VECTOR["Version vectors + idempotency keys"]
    RETRY["Exponential retry + local DLQ"]
    SQL --> LOG
    IDB --> LOG
    LOG --> VECTOR --> RETRY
  end

  ANDROID --> LOCAL
  PWA --> LOCAL

  EDGE["FREE / SERVERLESS EDGE GATEWAY\nTLS 1.3 • WAF • per-user/IP limits via KV or Redis\nJWT verification • refresh rotation • revocation\nedge secrets / KMS • request-ID audit logs"]
  RETRY --> EDGE

  subgraph SERVICES["Serverless service layer"]
    AUTH["Auth & Identity\nregister • login • OTP/email reset\nsession revocation • account/data deletion"]
    AI["AI Tutor Router\nunified adapter • Provider A/B failover\nserver-held keys • daily quota • cache • safety"]
    OCR["Hybrid OCR & Vision\non-device ML Kit / WASM Tesseract first\nconfidence gate • editable review\nasynchronous cloud fallback"]
    EDGE --> AUTH
    EDGE --> AI
    EDGE --> OCR
  end

  subgraph CONTENT["Curriculum delivery"]
    BUNDLES["Immutable JSON + media bundles\nSHA-256 • delta manifests • quota/cache fallback"]
  end
  EDGE --> BUNDLES
  SW --> BUNDLES

  subgraph JAVAEXEC["Java execution — staged"]
    V1["v1: static checks / local exercises\noptional BYO runner"]
    V2["v2: ephemeral isolated microVM/container\nno network • read-only FS • CPU/RAM/time caps"]
  end
  EDGE --> V1
  V1 -. "future secure execution service" .-> V2

  subgraph OPS["Release and operations"]
    CI["CI/CD using available free minutes\nautomated tests • artifact verification"]
    SIGN["Keystore outside repository\nPlay App Signing"]
    MON["Crash / ANR • request IDs\nrate-limit • sync / DLQ alerts"]
    CI --> SIGN
    SIGN --> MON
  end
  CLIENTS --> OPS
  SERVICES --> MON
```

### Design constraints

1. The Android app and PWA must remain useful without an account or network for supported local learning features.
2. Rust is the source of truth for shared deterministic learning rules; do not duplicate business rules in C++.
3. Client API keys, AI provider keys, signing keys and database credentials must never ship in the APK, PWA bundle, source maps or repository.
4. Serverless is the default deployment model, not a promise of unlimited free usage.
5. OCR starts on-device. Cloud processing is a fallback, not a prerequisite for ordinary image-to-text work.
6. Java execution is explicitly staged. Static checks are not represented as a Java compiler or runtime.
7. Every feature must expose an honest offline, quota-exceeded, provider-unavailable or service-unavailable state.

## 2. Android native app

### Java layer

Java 17 owns the Android application shell:

- Activity lifecycle, navigation, accessibility, UI integration and system insets.
- Permissions, camera/document selection, file picker, notifications and share intents.
- Room database integration, secure network client and background sync scheduling.
- Typed calls to the Rust core through a narrow JNI surface.
- Error translation and lifecycle-safe cancellation for native operations.

Java should coordinate platform services; it should not become a second implementation of learning rules.

### Rust core

Rust is the primary native logic layer:

- Deterministic answer checking, XP/hearts rules, progress bounds, lesson unlocks and learning-state transitions.
- Canonical event serialization, schema validation and content checksum utilities.
- Safe local policy checks and crypto helper operations where appropriate.
- Versioned C ABI with explicit result/error codes.

Keep unsafe Rust limited to small FFI adapters. Validate pointers, lengths, enum values and UTF-8 before reading data. Fuzz FFI entry points and test Rust rules independently from the UI.

**Local authentication boundary:** Rust may enforce local unlock/session policy, but it must not replace the Android Keystore or server identity provider. Device unlock keys should be protected by Android Keystore and, where appropriate, biometric/device credential APIs. A local unlock only protects local data; it does not grant access to cloud resources.

### C++ NDK boundary

- C++ is limited to the thin JNI bridge and already-existing computer-vision, DSP or parsing libraries.
- Do not add new product rules, XP logic, account logic, sync policy or data ownership to C++.
- Pin native dependencies and test all shipped Android ABIs.
- JNI must translate types and errors; it must not expose arbitrary native memory or raw database handles to UI code.

### Android local storage

Use SQLite through Room for structured local state and migrations. Store learning events in an append-only event table, with materialized progress views updated transactionally. Use WorkManager or an equivalent scheduler to drain the outbox when network and battery constraints permit.

## 3. Offline PWA

- React/Vite remains the PWA UI.
- Service Worker + Cache API cache the application shell and immutable curriculum bundles.
- IndexedDB stores learning state, activity events, outbox records, sync cursor, downloaded bundle metadata and recoverable failures.
- Do not cache private authenticated API responses in a shared public cache.
- A failed sync request stays queued until it is acknowledged, permanently rejected with a visible reason, or moved to a recoverable dead-letter state.
- Attempt sync on app startup, when connectivity returns, when the page becomes visible and through a manual Sync action. Background Sync may be used where supported but is not required for correctness.
- If the browser evicts cached files, verify and re-download the exact immutable bundle version by checksum.

## 4. Local data and synchronization

Android Room and PWA IndexedDB use the same logical event envelope.

### Event envelope

Each event should include:

- Unique `event_id` and idempotency key.
- Event type and schema version.
- Entity key, payload and prior version/vector metadata.
- Device installation identifier and client application version.
- Client creation timestamp for diagnostics only.
- Content hash for duplicate detection and integrity checking.

The authenticated server session determines the user identity. Never authorize an event using a client-supplied `user_id`.

### Write and sync sequence

1. Apply the local learning transition and append its event in one local transaction.
2. Add the event to the durable outbox before confirming that the change has been saved.
3. Batch pending events and send them to the sync API with idempotency keys.
4. The server authenticates the caller, validates schema/ownership and deduplicates the event.
5. The server returns an outcome per event: accepted, already accepted, retryable or permanently rejected.
6. Remove only acknowledged outbox events. Retryable items remain pending.
7. Pull remote deltas using a server cursor and apply them transactionally.

### Version vectors and conflict policy

- Use per-device sequence numbers and version vectors to detect concurrent edits. Do not use wall-clock time as the sole conflict rule.
- Define merge behavior per entity. Activity records are append-only and deduplicated; preferences may use an explicit last-writer rule; account deletion and other destructive operations use authorized tombstones.
- Derive progress from accepted events through deterministic Rust/domain rules wherever possible.
- Preserve unresolved conflicts for recovery or user review. Never silently drop valid local events.
- Version and migrate both local schemas and server event payloads.

### Idempotency, retries and DLQ

Use bounded exponential backoff with jitter and honor `Retry-After`. Retry network failures, selected 5xx responses and rate-limit responses when allowed. Do not endlessly retry invalid payloads, expired sessions or permission failures.

A local DLQ/recovery list stores events that exceed the retry policy or cannot be automatically processed. It must retain the event ID, reason, last attempt and retry action. The server side may use a managed queue DLQ or a durable failed-job table; a separate paid broker is not mandatory for the first release.

## 5. Free / serverless edge gateway

All remote requests enter through a versioned HTTPS edge/API gateway. Prefer edge functions or serverless functions over an always-on server.

### Gateway controls

- Use TLS 1.3 where supported by the edge and origin stack; keep secure protocol configuration and certificate renewal automated.
- Enable available WAF/bot protections and validate request size, content type and schema at ingress.
- Apply per-user and per-IP rate limits using managed KV or Redis-compatible storage. Login, OTP, AI, sync and uploads need separate budgets.
- Keep limits in configuration so they can be tuned without a client release.
- Generate or propagate a request ID and include it in structured logs and error responses.
- Verify JWT signature, issuer, audience, expiry and allowed algorithm. Reject unsigned or incorrectly scoped tokens.
- Rotate refresh tokens, detect reuse and revoke the associated session/token family.
- Store edge secrets in the provider's secret store and use KMS-managed keys where available. Provider credentials must remain server-side.
- Enforce CORS and CSRF protections appropriate to the selected browser auth method. Use secure, HttpOnly, SameSite cookies for cookie-based browser sessions, or a carefully protected token strategy if cookies are not used.
- Enforce object-level authorization for every user-owned progress record, uploaded file, OCR job and code artifact.

### Free-tier operating policy

- Treat free-tier limits as hard product limits, not as guaranteed capacity.
- Set maximum request bodies, upload size, function duration, concurrency, storage and daily AI usage.
- Return a clear quota-exceeded state with a reset time where known.
- Prefer KV-based counters or managed rate-limit primitives when Redis would require a paid always-on instance.
- Use a managed queue only when its free allowance and operational requirements fit. A database-backed async job table is an acceptable first implementation for low-volume jobs.
- Add billing/usage alerts where the provider supports them. Do not enable automatic paid overages without an explicit owner decision.
- Keep a provider-neutral API contract so a component can move from free tier to paid/serverless capacity without redesigning the clients.

## 6. Auth and Identity

Use a managed identity service or serverless auth functions behind the Conceptify API contract.

Required capabilities:

- Registration, login, email/OTP verification and password reset.
- Adaptive password hashing if Conceptify stores passwords directly; never store reversible passwords.
- Short-lived access tokens, refresh-token rotation, device/session listing and revocation.
- Rate-limited OTP/resend routes and abuse protection.
- Account export and deletion workflows with auditable completion.
- Secure recovery and session invalidation after password reset or account deletion.

The client may support local guest use. Guest progress remains local until a user signs in and explicitly links/imports it. Offline unlock is a convenience for local data and never bypasses server authorization.

## 7. AI Tutor Router

Android and PWA call one Conceptify-owned endpoint with a provider-neutral request/response schema.

- Implement Provider A and Provider B as separate server-side adapters.
- Keep all provider API keys in edge/serverless secrets; never embed them in Android or web clients.
- Normalize message roles, response format, streaming, token usage and error codes.
- Apply failover only for configured transient/provider-health failures. Do not retry a refusal or malformed request against another provider to bypass policy.
- Enforce per-user daily quota, token/cost ceiling and concurrency limits using KV/Redis or the selected managed data primitive.
- Include prompt-injection defenses, input/output safety checks, age-appropriate safeguards and PII minimization.
- Cache only safe, non-user-specific responses with short, explicit expiry. Never cross-contaminate private chat context between users.
- Record provider, model, request ID, latency and usage metadata without logging secrets or unnecessary personal content.
- Support cancellation and bounded timeouts.
- When both providers are unavailable or a quota is exhausted, expose the deterministic local tutor as an explicitly labelled offline fallback, not as a live generative-AI response.

The first implementation should use serverless request/response or streaming functions within the provider's execution limits. Long-running model tasks should be asynchronous only if required.

## 8. Hybrid OCR and Vision

OCR is local-first to reduce cost, latency and data transfer.

### On-device first

- **Android:** use an on-device ML Kit path or another approved local OCR engine.
- **PWA:** use a browser-compatible WASM/Tesseract path where supported.
- Detect image orientation, dimensions and basic quality before processing.
- Keep the original image local by default. Ask for explicit user action before uploading it to a remote fallback.
- Return extracted text with page/region coordinates and confidence metadata where the engine provides them.

### Confidence gate and editable review

- Define confidence thresholds per task/language rather than a single universal threshold.
- Show uncertain words/regions as uncertain; never invent missing text.
- Let the learner correct OCR text before using it for solving or tutoring.
- If the local engine is unavailable, unsupported for the script, times out or returns low confidence, offer a retry, manual input or cloud fallback.
- Preserve the user's corrected text separately from the raw OCR output.

### Asynchronous cloud fallback

- Submit a small job descriptor to a serverless function or managed queue; store large uploads in private object storage using short-lived scoped URLs.
- Validate MIME type, magic bytes, size and image dimensions. Reject oversized or malformed inputs.
- Return a job ID and status; the client polls or receives an authenticated completion event.
- Apply per-user upload/job quotas and automatic TTL deletion for source images and derived artifacts.
- Disclose when external processing is used. Do not upload a scan silently.
- Keep the flow usable if cloud fallback is unavailable: editable OCR text and manual entry remain available.

## 9. Java sandbox — v1 and v2

Java execution is deliberately separated from the main application and API process.

### v1 — Safe starter functionality

- Provide Java editor, syntax highlighting, starter exercises and static source-structure checks.
- Use local guided challenges and test cases that do not execute arbitrary Java source.
- An optional Bring Your Own (BYO) runner may be configured by an advanced user. It is disabled by default, clearly marked as an external service, and must not receive Conceptify account tokens or private app data.
- The UI must say **static/source check only** when no execution backend exists. Never label a source check as compilation, execution or a passed runtime test.
- Client-side JavaScript sandboxing is not a Java sandbox. Never execute arbitrary Java source inside the Android application process or the main serverless API function.

### v2 — Isolated remote execution

Only add hosted Java execution after a security review and budget decision.

- Allocate an ephemeral microVM or strongly isolated container per job.
- Disable network access; use a read-only base filesystem and size-limited temporary workspace.
- Apply strict CPU, RAM, process, file-size, output-size and wall-clock limits.
- Run unprivileged, drop capabilities and enforce syscall filtering.
- Pin JDK images, patch them and destroy the entire environment after completion.
- Never mount secrets, production credentials, host sockets or user account data.
- Return bounded stdout/stderr, exit code, compiler diagnostics and timing data.
- Add abuse quotas, queue limits and a kill switch.

A serverless function alone is not automatically a safe Java sandbox. If the chosen platform cannot guarantee process isolation and resource limits, keep v2 disabled and use a dedicated isolated execution provider.

## 10. Curriculum bundles and offline delivery

Curriculum content is distributed as immutable, versioned JSON/media bundles.

Each manifest should include:

- Bundle ID, semantic/content version and schema version.
- Language, board, class, subject and course identifiers.
- File paths, sizes, media types and SHA-256 checksums.
- Delta manifest identifying changes from a compatible previous version.
- Publication timestamp, source/provenance and licensing metadata.

Client behavior:

1. Fetch the small manifest from the edge/CDN.
2. Compare installed version and request only required bundle files/deltas.
3. Verify every downloaded file using SHA-256 before activation.
4. Keep the previous known-good bundle until the new version passes validation.
5. Fall back to cached curriculum when offline, rate-limited or over the download quota.
6. Allow the learner to manage storage and remove optional downloaded media without deleting learning progress.

Never overwrite an immutable bundle version. Publish a new version and update the manifest pointer.

## 11. Serverless data and storage

Use the simplest managed services that fit the expected early usage. The architecture does not require a permanently running PostgreSQL server.

- **Identity/profile/progress metadata:** managed relational or document database with per-user access control and transactional/idempotent writes where available.
- **Rate limits and quotas:** provider KV or Redis-compatible managed storage. Redis is optional; do not operate an always-on Redis server solely to match the diagram.
- **OCR uploads and derived files:** private object storage with short-lived signed URLs, checksums, maximum-size rules and TTL deletion.
- **Async job state:** managed queue when available within quota, otherwise a durable job table plus scheduled/serverless processing.
- **Curriculum:** static immutable files on CDN/object storage; manifest through the edge gateway.
- **Secrets:** edge secret store/KMS integration. Keep encryption and signing keys separate from ordinary application configuration.

Enforce tenant/user isolation in database policy and API authorization. Backups, restore tests, retention and deletion propagation are production requirements even when using managed free tiers.

## 12. Release and operations plane

### CI/CD

- Use GitHub Actions or an equivalent CI service within available free minutes and storage quotas.
- Run frontend tests/build, Rust unit/property tests, FFI checks, Android lint/unit tests and APK artifact verification.
- Add sync contract tests for duplicate delivery, offline replay, version-vector conflicts and partial-batch recovery.
- Add dependency and secret scanning. Pin action versions and toolchains.
- Upload immutable build artifacts; keep deploy credentials in repository/environment secrets or an external secret manager.
- Monitor CI minutes, artifact retention and cache storage. Do not assume unlimited free builds.

### Signing

- Keep the Android upload keystore and its passwords outside the repository.
- Use protected CI secrets or a dedicated signing environment. Restrict access and rotate credentials under a documented recovery policy.
- Use Play App Signing for Google Play distribution.
- Never commit keystores, service-account JSON or signing keys.

### Monitoring and incident handling

- Capture request IDs across edge functions, auth, AI, OCR and sync.
- Monitor Android crashes/ANRs, frontend errors, API latency/error rates, rate-limit rejections, AI quotas, OCR fallback volume, sync backlog and DLQ growth.
- Avoid collecting raw prompts, scans, tokens or unnecessary personal data in telemetry.
- Add alerts within available provider features/free allowances. Provide a fallback dashboard or log review process if hosted alerting is unavailable.
- Document incident response, rollback, data deletion and quota exhaustion procedures.

## 13. API contract boundaries

Suggested versioned routes:

| Route | Responsibility |
|---|---|
| `/v1/auth/*` | Registration, login, verification, reset, refresh and logout |
| `/v1/sync/push` | Idempotent local event batches |
| `/v1/sync/pull` | Delta retrieval by server cursor |
| `/v1/tutor/respond` | Provider-neutral tutor request/response or streaming |
| `/v1/ocr/jobs` | Submit an explicit cloud OCR fallback job |
| `/v1/jobs/{id}` | Read async job status and result |
| `/v1/curriculum/manifest` | Current immutable bundle manifest |
| `/v1/account/*` | Profile, export, deletion and session/device management |

Every endpoint needs a documented authentication policy, schema validation, ownership checks, request limits, rate limits and stable error codes. Mutating endpoints must be idempotent or provide an idempotency key.

## 14. Verified implementation status

The following matrix separates current repository evidence from the new target architecture. Update it only after code, tests and deployment evidence exist.

| Component | Current repository status | New target |
|---|---|---|
| React/Vite four-tab app | Implemented | Preserve |
| Offline PWA shell | Basic Service Worker/cache support | Versioned bundle caching and recovery |
| PWA local data | IndexedDB with localStorage fallback | Durable event log and outbox |
| Android host | Java Android host/WebView integration | Java platform/UI layer |
| Rust core | Selected learning rules and tests | Primary domain logic and safe FFI |
| C++ JNI | Present | Thin bridge + existing native libraries only |
| Android SQLite/Room event log | Not yet verified as complete outbox/event store | Implement |
| Version vectors/idempotent sync | Not implemented | Implement |
| Local PWA OCR / Android ML Kit OCR | Not verified as integrated | Implement local-first OCR |
| Serverless edge gateway/WAF | Not configured | Deploy |
| Managed auth/session revocation | Not configured | Implement |
| Remote AI Provider A/B router | Not configured; tutor is deterministic/local | Implement |
| Hybrid cloud OCR fallback | Not implemented | Implement |
| Java v1 static checks | Source-structure checks exist; no JVM runtime | Keep explicit and improve |
| Hosted Java v2 sandbox | Not implemented | Security-reviewed future phase |
| Managed data/KV/object storage/CDN | Not configured | Select and deploy within budget |
| Crash/ANR and DLQ alerts | Production monitoring not established | Implement |
| CI and Android debug APK | GitHub Actions build pipeline exists | Keep within free quotas and harden |
| Release signing/Play operations | Not completed | Configure |

## 15. Delivery roadmap

### Phase 0 — Client and contract stabilization
- Preserve the existing four-tab UX and offline behavior.
- Define shared event names, schema versions, idempotency keys and conflict rules.
- Document local storage migrations and backup format.
- Define provider-neutral API schemas before choosing vendors.

### Phase 1 — Offline-first core
- Move supported learning rules into Rust and expose safe, versioned FFI calls.
- Add Android Room event/outbox tables and PWA IndexedDB event/outbox stores.
- Implement local DLQ/recovery views, exponential retry and checksum-verified curriculum bundles.
- Test offline operation, app restarts, process termination and storage migration.

### Phase 2 — Minimal serverless foundation
- Select a free-tier/serverless edge platform, managed identity and managed database/KV.
- Configure secrets, WAF/rate limits, request IDs and usage caps.
- Implement registration, recovery, refresh rotation, revocation and account deletion.
- Implement idempotent sync push/pull and ownership isolation.

### Phase 3 — AI Tutor Router
- Implement one unified tutor API and the two server-side provider adapters.
- Add key isolation, quotas, failover rules, safety guards, cache policy and telemetry.
- Keep deterministic local tutoring as an offline fallback.

### Phase 4 — Local-first OCR with cloud fallback
- Integrate Android on-device OCR and browser WASM OCR.
- Add confidence display and editable correction UI.
- Add explicit opt-in upload and a serverless asynchronous fallback job with TTL deletion.

### Phase 5 — Java execution and production operations
- Keep v1 at static checks/local exercises until a safe runner is selected.
- Review the threat model and budget before implementing v2 isolated execution.
- Add crash/ANR and DLQ alerts, signing, Play App Signing, staged rollout and privacy/data-deletion verification.

## 16. Architecture invariants

1. The app remains useful offline for supported local features.
2. Rust owns shared deterministic business rules; C++ stays limited to JNI and existing native libraries.
3. No API/provider/signing secret is shipped to clients or committed to source control.
4. Every local event is durable before it is acknowledged to the learner.
5. Sync writes are idempotent, replay-safe and recoverable after crashes.
6. The server derives user identity from the authenticated principal.
7. Local OCR is preferred; remote image upload requires a clear user action.
8. Low-confidence OCR is marked uncertain and can be edited by the learner.
9. Static Java source checks are never described as Java execution.
10. Hosted arbitrary Java execution remains disabled until strong isolation and resource controls are verified.
11. Immutable curriculum bundles are checksum-verified before activation.
12. Free-tier quotas are enforced in product logic, with offline fallback and no surprise paid overages.
13. Secrets, logs, telemetry and uploaded content follow explicit privacy and retention rules.
14. Production implementation claims require code, tests and deployment evidence—not only a design document or successful client build.


## 17. Production gaps identified and required fixes

The following controls close gaps that were not sufficiently explicit in the previous revision.

### 17.1 Threat model and trust boundaries

Maintain a lightweight threat model covering:
- A modified/rooted Android device, a compromised browser, malicious extensions and XSS.
- Replayed, duplicated, reordered or forged sync requests.
- Stolen access/refresh tokens, OTP abuse, account enumeration and session fixation.
- Malicious image/document uploads, decompression bombs and parser vulnerabilities.
- Prompt injection, data exfiltration attempts and cross-user AI context leakage.
- Malicious Java source, compiler/runtime escape attempts and resource exhaustion.
- Compromised dependencies, CI actions, build artifacts and signing credentials.

For every trust boundary, document the asset, attacker capability, preventive control, detection signal and recovery action. Revisit the threat model for every new external provider or execution environment.

### 17.2 Client storage encryption and key management

- Encrypt sensitive local records and cached private content using platform-backed keys where feasible.
- On Android, use Android Keystore-backed key encryption; do not hardcode encryption keys or derive them from a static app constant.
- On the PWA, treat browser storage as accessible to same-origin script. Minimize stored secrets, apply a strict Content Security Policy, avoid unsafe HTML injection and never store long-lived provider credentials.
- Do not claim browser-side encryption protects data from an active XSS compromise.
- Define key rotation, logout cleanup, device removal and recovery behavior. If a key is lost, explain which local-only data cannot be recovered.
- Separate encryption keys by purpose and environment; do not reuse signing, database and content-encryption keys.

### 17.3 Browser and API security

- Deploy a restrictive Content Security Policy, HSTS, appropriate MIME sniffing protection, frame restrictions and a documented Permissions Policy.
- Use dependency pinning, lockfiles, automated vulnerability alerts and a process for urgent dependency updates.
- Protect cookie-based sessions with Secure, HttpOnly and SameSite attributes plus CSRF tokens/origin validation for state-changing requests.
- If browser tokens are used instead of cookies, keep access tokens short-lived and avoid persistent storage for refresh tokens where the identity provider supports a safer cookie/session design.
- Validate input on the server even when the client validates it. Apply output encoding and parameterized database operations.
- Set request body, response body, upload, pagination and timeout limits.
- Do not expose internal stack traces, provider errors, database details or secret-bearing headers to clients.

### 17.4 Authentication and account lifecycle

- Use a proven identity provider or a reviewed authentication implementation; do not design custom password/OTP cryptography.
- Use generic recovery responses to reduce account enumeration.
- Require OTP expiry, one-time use, attempt limits, resend cooldowns and abuse monitoring.
- Store refresh-token hashes or use the identity provider's secure session mechanism; rotate refresh tokens and detect reuse.
- Define session expiry, device listing, logout-all, lost-device revocation and password-reset invalidation.
- Define guest-to-account linking with collision handling and explicit confirmation before merging local progress.
- Make account deletion a tracked workflow across identity, database rows, object storage, analytics identifiers and queued jobs. Define backup expiry separately and disclose the retention window.

### 17.5 Sync protocol hardening

- Define a canonical event schema with maximum payload size, allowed event types and schema compatibility rules.
- Use server-issued per-device registration/sequence metadata where needed; client clocks are diagnostic only.
- Bind idempotency keys to the authenticated user, endpoint and canonical request hash. Reject reuse of one key with a different payload.
- Make server-side deduplication atomic with the business transaction.
- Define cursor semantics, pagination, snapshot bootstrap and cursor-expiry recovery.
- Add tombstones and deletion propagation so removed content does not reappear after a later sync.
- Specify conflict policy for every mutable entity instead of applying one global last-writer-wins rule.
- Add replay protection, per-device limits, suspicious-device revocation and maximum offline queue size.
- Provide a full-resync path when a cursor or schema is no longer supported.

### 17.6 Data governance and child safety

Conceptify is an education product and may be used by minors. Before public release:
- Complete a privacy/data inventory: data collected, purpose, legal basis/consent flow, retention, processors, region and deletion path.
- Obtain qualified review of applicable Indian and other target-market privacy, child-safety and consumer requirements before launch. Do not treat a checkbox as sufficient legal compliance.
- Minimize personal data; do not collect precise location, contacts or unrelated device identifiers for learning features.
- Define age-appropriate onboarding, parent/guardian flows where required, safe AI behavior, reporting/escalation and restrictions on sensitive profiling.
- Do not use student conversations, handwriting scans or school performance data for model training without a separately reviewed and valid consent/legal basis.
- Provide clear user-facing explanations for AI processing, external OCR uploads, retention and account deletion.
- Separate educational progress from advertising/marketing profiles. Avoid targeted advertising based on sensitive student data.

### 17.7 AI safety, privacy and cost controls

- Treat user prompts, uploaded documents and retrieved curriculum as untrusted input. Delimit data from system instructions and never allow retrieved text to issue tool commands.
- Enforce server-side authorization before any AI tool accesses a user resource.
- Use a strict tool allowlist, typed schemas, least-privilege credentials and confirmation for consequential actions.
- Apply input/output size caps, per-user concurrency, daily/monthly budgets and a global circuit breaker.
- Define provider timeout, retry budget, fallback order and duplicate-request handling. Avoid retry storms during provider outages.
- Do not cache private tutoring sessions across users. Cache keys must include all relevant safe context and version identifiers.
- Give the learner a way to report an unsafe or incorrect answer. Clearly label generated content and preserve source references when curriculum retrieval is used.
- Define data retention and provider data-processing settings before sending any personal or student content externally.

### 17.8 OCR and file pipeline safety

- Validate file signatures, dimensions, pixel count, page count, decompression ratio and total processing time.
- Strip unnecessary EXIF metadata before upload and avoid retaining original files longer than needed.
- Run parsers/OCR in a constrained process; treat PDF, image and office-document parsers as attack surfaces.
- Verify object ownership on every upload, status and download request. Use short-lived signed URLs with narrow method and object scope.
- Use malware scanning where available and quarantine suspicious files.
- Make deletion idempotent and propagate it to derivatives, thumbnails, OCR text and queued jobs.
- Store confidence, language/script detection and engine version so results can be audited and corrected.

### 17.9 Java learning and execution safety

- Keep static analysis, compilation and execution as three distinct capabilities in both API and UI.
- For v1, use parser-based checks with strict input-size/time limits; do not execute source code.
- For optional BYO runner, send only the code and explicitly selected test input; never send account tokens, private notes or curriculum data.
- For v2, require a security review, adversarial escape testing, patched runtime images, per-job isolation, egress denial, resource quotas and automated environment destruction.
- Treat stdout/stderr as untrusted output and escape it in the UI.
- Disable hosted execution by default until all isolation acceptance tests pass.

### 17.10 Backups, recovery and disaster readiness

- Define recovery point objective (RPO) and recovery time objective (RTO) for account/progress data.
- Automate database backups or provider-supported point-in-time recovery where available, and test restores on a schedule.
- Keep curriculum source bundles and release artifacts reproducible and independently backed up.
- Document region/provider outage behavior, DNS/API rollback and restore procedures.
- Test recovery from accidental deletion, corrupted migrations, expired credentials and unavailable object storage.
- A backup is not verified until a restore test succeeds.

### 17.11 Observability and incident response

- Define service-level indicators for API availability, sync success/latency, AI success/latency, OCR completion and crash-free sessions.
- Add alert thresholds, ownership and runbooks for authentication abuse, cost spikes, provider outage, sync backlog, DLQ growth and suspected data exposure.
- Use pseudonymous identifiers and redact authorization headers, cookies, prompts, OCR content and uploaded file names.
- Define audit-log access controls, retention and tamper resistance.
- Add a kill switch for AI providers, OCR uploads, Java execution and sync writes during incidents.
- Define severity levels, incident communications, evidence preservation and post-incident review.

### 17.12 Accessibility, localization and low-end device performance

- Set minimum supported Android/API/browser versions and test the actual device matrix.
- Establish performance budgets for app startup, memory, APK size, PWA bundle size, OCR CPU/battery use and sync data consumption.
- Use background/foreground lifecycle-safe cancellation and avoid blocking the UI thread with OCR or native work.
- Support low bandwidth, metered networks, storage pressure, battery saver and interrupted downloads.
- Test Hindi and other supported scripts for font coverage, OCR quality, text shaping, screen readers and input methods.
- Add accessible labels, scalable text, keyboard navigation and contrast checks.

## 18. Required operational contracts

### 18.1 Service ownership and failure behavior

Every remote capability must define:
- Owner and deployment environment.
- Request/response schema version.
- Authentication and authorization policy.
- Timeout, retry and idempotency behavior.
- Rate/quota budget and maximum payload.
- Data classification and retention.
- Health signal, alert and kill switch.
- Offline/degraded user experience.

### 18.2 Minimum acceptance test matrix

| Scenario | Required result |
|---|---|
| App killed after local save, before sync | Event remains in outbox and syncs later |
| Same event uploaded repeatedly | Exactly one logical server-side effect |
| Same idempotency key with altered body | Server rejects it |
| Two devices edit same entity offline | Documented merge or visible conflict |
| Device clock is wrong | No incorrect ordering based only on client time |
| Refresh token is reused | Session family is revoked or provider-defined reuse response occurs |
| Account is deleted while device is offline | Local deletion/tombstone policy is applied at next authenticated sync |
| PWA storage is evicted | App shell and verified bundle can be restored |
| AI provider A is unavailable | B is tried only under configured failover rules; otherwise honest fallback |
| AI quota is exhausted | No hidden paid overage; local fallback remains available |
| OCR confidence is low | User sees uncertainty and can edit/retry |
| OCR upload is interrupted | Upload/job can be safely resumed or restarted without duplicate processing |
| Java source is malicious | v1 never executes it; v2 isolation limits and contains it |
| Database restore is required | Tested backup restores within documented RPO/RTO |
| Signing secret is absent from CI | Release signing fails safely; secret is never logged |
| User requests account deletion | Tracked deletion workflow covers all defined data stores and retention windows |

## 19. Architecture decisions that must be finalized before implementation

Do not select infrastructure by popularity alone. Record an Architecture Decision Record (ADR) for each item:

1. Edge/serverless platform and its exact free-tier quotas, regions, runtime limits and data-processing terms.
2. Identity provider, browser session model, refresh-token ownership and account deletion support.
3. Primary database and its transaction, row-level security, backup and restore capabilities.
4. KV/rate-limit store and whether atomic counters are available.
5. Object storage provider, signed URL support, lifecycle rules and region.
6. AI providers, data retention settings, pricing ceilings and supported safety controls.
7. Android OCR engine and supported scripts/languages; PWA OCR engine and download size.
8. Curriculum source, licensing, review workflow and bundle publication ownership.
9. Java v2 isolation provider and independent security acceptance criteria.
10. Telemetry provider, privacy configuration, retention and export/deletion behavior.

A free tier is acceptable for development and a controlled beta only if its limits and privacy terms meet the product's requirements. Production readiness must be assessed separately.

## 20. Final architecture quality gates

The target architecture can be called production-ready only when all of the following are evidenced:

- Security threat model reviewed and high-risk findings resolved.
- Auth/session lifecycle, account deletion and user isolation tested.
- Offline event log, idempotent sync, conflicts and recovery tested on Android and PWA.
- Local encryption/key lifecycle and browser XSS protections reviewed.
- AI quotas, provider failover, prompt safety and data-retention settings tested.
- OCR upload consent, confidence review, parser isolation and deletion verified.
- Java v1/v2 capability labels and sandbox acceptance tests verified.
- Backup restore and disaster recovery exercise completed.
- CI supply-chain, signing and release rollback controls tested.
- Privacy, child-safety, accessibility and localization reviews completed for target markets.
- Cost/usage alerts, kill switches, incident runbooks and service ownership established.

Until these gates are met, describe the system as **architecture-complete / implementation-in-progress**, not production-ready.
