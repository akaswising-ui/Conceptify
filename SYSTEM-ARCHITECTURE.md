# Conceptify — Target System Architecture

> **Document type:** Target architecture and implementation roadmap  
> **Status:** Architecture specification — not a claim that every service below is already deployed.  
> **Client baseline:** React/Vite web client, offline PWA, and Android Java host with the Rust learning core and a thin C++ JNI boundary.

This document records the intended production architecture for Conceptify. The current repository contains a working client prototype and a CI-built Android debug APK. Cloud services, production identity, remote AI inference, OCR workers, the secure Java runner, server-side synchronization, production signing, and Play Store operations remain implementation work until explicitly verified in code and deployment.

## 1. Architecture overview

Conceptify has two client surfaces that share learning rules and synchronization contracts:

- **Android app:** Java owns Android UI, lifecycle, permissions, file picker, platform integration and the thin JNI boundary. Rust owns primary business rules and safe native core operations. C++ is limited to JNI glue and already-existing C++ CV/DSP/parsing libraries; new product/business logic must not be added to C++.
- **Offline PWA:** React/Vite owns the browser UI. Service Worker and Cache API provide the app shell and explicitly versioned offline curriculum assets. IndexedDB stores local state and a durable outbox queue.

Both clients communicate with the same HTTPS API contracts. They can continue to record learning activity while offline and synchronize idempotent events when connectivity returns.

```mermaid
flowchart TB
  subgraph CLIENTS["Client applications"]
    subgraph ANDROID["Android native app"]
      AUI["Java UI and Android lifecycle"]
      JNI["Thin JNI / FFI safety boundary"]
      RUST["Rust core: primary rules, crypto primitives, local policy"]
      CPP["C++ NDK: JNI glue and existing CV / DSP / parsing libraries"]
      AUI --> JNI
      JNI --> RUST
      JNI --> CPP
    end
    subgraph PWA["Offline PWA"]
      REACT["React / Vite UI"]
      SW["Service Worker + Cache API"]
      IDB["IndexedDB + durable outbox queue"]
      REACT --> SW
      REACT --> IDB
    end
  end

  subgraph LOCAL["Local data and synchronization"]
    SQLITE["Android SQLite / Room"]
    EVENT["Append-only event log"]
    VV["Version vectors + conflict resolver"]
    RETRY["Exponential backoff + jitter"]
    SQLITE --> EVENT
    IDB --> EVENT
    EVENT --> VV --> RETRY
  end

  ANDROID --> LOCAL
  PWA --> LOCAL

  GATEWAY["HTTPS API / Edge Gateway<br/>TLS 1.3 • WAF • rate limits • request tracing<br/>JWT verification • revocation • KMS / secret manager"]
  RETRY --> GATEWAY

  subgraph SERVICES["Backend service plane"]
    AUTH["Auth & Identity<br/>registration • login • OTP/email recovery<br/>refresh rotation • session revocation"]
    AI["AI Tutor Router<br/>unified schema • Provider A/B adapters<br/>failover • quotas • safety • cache"]
    BROKER["Async job broker<br/>SQS / RabbitMQ / Redis"]
    GATEWAY --> AUTH
    GATEWAY --> AI
    GATEWAY --> BROKER
    BROKER --> OCR["OCR & Vision worker pool<br/>object storage • OCR / handwriting<br/>confidence gate • low-confidence fallback"]
    BROKER --> JAVA["Java sandbox runner pool<br/>ephemeral microVM • no network<br/>read-only FS • resource and syscall limits"]
  end

  subgraph DATA["Data, storage and content plane"]
    PG["PostgreSQL<br/>users • progress • sync cursors<br/>row-level isolation"]
    OBJ["Object storage<br/>images • scans • code artifacts<br/>TTL auto-delete"]
    CDN["Curriculum CDN<br/>immutable syllabus bundles<br/>version IDs + SHA-256"]
  end
  AUTH --> PG
  AI --> PG
  OCR --> OBJ
  JAVA --> OBJ
  BROKER --> PG
  GATEWAY --> CDN
  RETRY <--> PG

  subgraph OPS["Observability and release plane"]
    OBS["Telemetry and audit<br/>structured logs • metrics • alerts<br/>dead-letter queue"]
    CICD["CI/CD and signing<br/>automated tests • external keystore<br/>Play App Signing"]
    PLAY["Play Store operations<br/>staged rollout • Crashlytics / ANR<br/>privacy and Data safety"]
  end
  SERVICES --> OBS
  DATA --> OBS
  CLIENTS --> OBS
  CICD --> PLAY
```

The diagram is logical. It does not mandate a single cloud vendor. Select one queue implementation and one deployment model for the first production release rather than operating SQS, RabbitMQ and Redis as interchangeable brokers at the same time.

## 2. Client architecture

### 2.1 Android application

**Java 17 responsibilities**

- Own the Android Activity and UI host, navigation lifecycle, system insets, accessibility, permissions, document picker and platform-specific integrations.
- Coordinate the local database, network client, secure storage and background sync scheduler.
- Expose only narrow, typed operations through JNI. Do not expose arbitrary native pointers or raw database handles to UI code.
- Keep UI and lifecycle code out of the Rust core.

**Rust core responsibilities**

- Own primary, deterministic learning rules: answer evaluation, XP and hearts rules, progress bounds, lesson/chapter unlock rules, course state transitions and validation.
- Provide crypto primitives, canonical event serialization, checksums and local policy validation where appropriate.
- Keep unsafe Rust confined to small FFI adapters. Validate all pointers, lengths, enum values and UTF-8 at the boundary; never trust caller-provided lengths or string termination.
- Publish a versioned C ABI and explicit error codes. Add property tests and fuzz tests for FFI inputs.
- Use OS-backed key storage for key custody. Rust crypto code must not become a substitute for Android Keystore or server-side key management.

**C++ NDK responsibilities**

- Keep the JNI bridge thin and auditable.
- Reuse existing C++ computer-vision, digital-signal-processing or parsing dependencies only where required.
- Do not reimplement the Rust learning rules, auth policy, data model or application services in C++.
- Pin native dependency versions and validate ABI coverage in CI.

**Android local storage**

- Use SQLite through Room for structured state and migrations.
- Store an append-only event log separately from materialized progress views.
- Use Android Keystore for encryption keys and protect cached credentials/tokens with platform-backed storage.
- WorkManager (or an equivalent Android scheduler) should drain the outbox under network and battery constraints; foreground activity must not be required for eventual sync.

### 2.2 Offline PWA

- React/Vite remains the shared browser UI.
- The Service Worker caches the application shell and immutable, versioned curriculum bundles. Do not cache authenticated API responses or private user data in a shared public cache.
- IndexedDB stores learning state, event records, outbox entries, sync cursor and downloaded content metadata.
- The outbox must survive reloads and browser restarts. A failed request remains queued until it succeeds, is rejected permanently, or is moved to a visible/manual recovery state.
- Background Sync may be used where supported, but the app must also sync on startup, focus/visibility restoration and an explicit user action.
- Cache eviction must be recoverable: the PWA can re-download a bundle by immutable version and verify its checksum.

## 3. Shared local data and synchronization layer

The Android and PWA clients must implement the same logical event contract even though their local storage engines differ.

### 3.1 Event envelope

Every event should include:

- Globally unique `event_id` (UUIDv7 or another sortable, collision-resistant ID).
- `user_id` and device installation identifier, attached by trusted client session context and verified server-side.
- `event_type`, `schema_version`, `created_at` and client application version.
- Entity key, payload, and the entity's prior version/vector metadata.
- Idempotency key and a content hash for duplicate detection and audit.

Never trust a client-supplied user ID as authorization. The authenticated server principal determines which user owns the event.

### 3.2 Sync protocol

1. Commit the event and its local state transition in one local database transaction.
2. Place the event in the durable outbox before reporting that the change is safely stored.
3. Upload batches over HTTPS with idempotency keys and bounded payload sizes.
4. The server validates the schema, authorization, ownership and event ordering, then commits the event and materialized view transactionally.
5. The server returns per-event accepted, duplicate, retryable or permanently rejected outcomes plus a new sync cursor.
6. The client removes only acknowledged outbox entries. Retryable failures remain queued.
7. Pull remote deltas from the cursor and apply them transactionally.

### 3.3 Version vectors and conflict handling

- Use per-device sequence numbers and version vectors to detect concurrent edits; do not use wall-clock timestamps as the sole conflict rule.
- Define merge policy per entity. Additive activity events can be deduplicated and folded; preferences may use an explicit last-writer policy; destructive operations require tombstones and authorization.
- Progress must be derived from accepted, deduplicated events and deterministic domain rules where possible.
- Keep a bounded conflict record for cases that cannot be merged automatically. Never silently discard a valid user event.
- Support schema migrations for both local databases and server event payloads.

### 3.4 Retry policy

Use exponential backoff with jitter, a maximum delay, maximum batch size and network-aware scheduling. Respect server `Retry-After` responses. Distinguish transient errors (network timeout, 429, selected 5xx) from permanent validation or authorization failures. After the configured retry threshold, move poison events to a dead-letter/recovery state and surface an actionable message; do not delete them silently.

## 4. Edge gateway and API security

All public client traffic enters through a single versioned HTTPS API boundary.

- Enforce TLS 1.3 where supported by the chosen edge and origin stack; disable weak protocol/cipher configurations.
- Put a WAF and request-size/content-type validation in front of application services.
- Apply rate limits by authenticated user and by IP/device signals using Redis or an equivalent low-latency store. Rate-limit login, OTP, refresh, tutor and upload routes separately.
- Assign or propagate a request/trace ID at ingress and include it in structured logs and error responses.
- Validate access-token signature, issuer, audience, expiry and allowed algorithm. Use short-lived access tokens and rotated refresh tokens.
- Maintain token-family/session revocation state. Detect refresh-token reuse and revoke the affected session family.
- Keep provider keys, signing secrets and database credentials in KMS/Secret Manager. Never place secrets in the web bundle, APK, Git repository, source maps or logs.
- Use strict CORS, CSRF protection for cookie-authenticated browser flows, secure cookie attributes where cookies are used, and explicit origin checks.
- Apply per-route authorization and object-level ownership checks. Authentication alone does not authorize access to another user's progress, image, job or code artifact.

## 5. Backend service plane

### 5.1 Auth and Identity

Responsibilities:

- Registration, login, email/OTP verification and password recovery.
- Password hashing with a modern adaptive password hash; never store reversible passwords.
- Short-lived access tokens, refresh-token rotation, device/session management and revocation.
- Email delivery through a provider adapter with abuse controls and resend throttling.
- Account deletion and export workflows with auditable completion semantics.
- Optional offline local unlock is a device convenience only; the server remains authoritative for account identity and protected cloud data.

### 5.2 AI Tutor Router

The browser and Android clients call one Conceptify-owned tutor API. Provider credentials stay server-side.

- Define one versioned request/response schema independent of model vendor.
- Implement Provider A and Provider B behind separate adapters with model capability metadata, timeouts and normalized errors.
- Fail over only on configured transient/provider-health errors. Do not retry invalid requests or policy refusals against another provider.
- Enforce per-user quotas, token/cost budgets, concurrency limits and daily/monthly usage ceilings through Redis or an equivalent store.
- Apply prompt-injection handling, input/output safety checks, age-appropriate product policy and PII minimization.
- Cache only safe, non-user-specific responses with explicit cache keys and expiry. Do not leak one learner's private context into another user's cache result.
- Record model/provider, latency, token usage, cost estimate and request ID without logging secrets or unnecessary personal content.
- Support streaming responses with cancellation, timeout and provider-disconnect handling.
- Provide a deterministic degraded-mode response when both providers are unavailable; label it as local/offline assistance, not a generative-model answer.

### 5.3 Async job broker

Long-running or resource-intensive operations must not block an API request. Use one selected broker (SQS, RabbitMQ or Redis-backed queue) with:

- Durable job IDs, idempotent handlers, bounded retries and dead-letter queues.
- Explicit job states: queued, running, succeeded, failed, cancelled and expired.
- Per-user concurrency and quota enforcement.
- Job status polling or authenticated event delivery to the requesting client.
- Payloads containing object references rather than large image/code blobs.

### 5.4 OCR and Vision worker pool

- Accept authenticated uploads into private object storage using short-lived, scoped upload URLs.
- Validate MIME type, magic bytes, size, dimensions and decompression limits. Malware-scan files where appropriate.
- Run OCR, document parsing and handwriting recognition in isolated workers with CPU, memory and wall-time limits.
- Return structured text, page/region coordinates and confidence values.
- Apply a confidence gate. Low-confidence content must be marked uncertain and routed to a retry, alternate recognizer or user correction flow; never silently fabricate missing text.
- Use short retention and TTL auto-delete for source scans and derived artifacts according to the privacy policy. Provide deletion propagation for related derivatives.
- Do not send scans to an external model/provider unless the user-facing disclosure, consent and data-processing configuration permit it.

### 5.5 Java sandbox runner pool

Java execution is a separate untrusted-code service, not code running inside the main API process.

- Allocate an ephemeral microVM or comparably strong isolation boundary per execution/job.
- Disable outbound and inbound network access, mount a read-only base filesystem, and provide a size-limited temporary workspace.
- Apply CPU, RAM, process-count, file-size, output-size and wall-clock limits.
- Enforce syscall filtering and drop all unnecessary capabilities; run as an unprivileged identity.
- Kill the entire sandbox after completion or timeout, then destroy temporary storage.
- Use fixed JDK/compiler images with pinned digests and automated security updates.
- Return bounded stdout/stderr, exit code, compile diagnostics and timing metadata.
- Never mount secrets, production credentials, host sockets, Docker sockets or user data into the sandbox.

## 6. Data, storage and curriculum plane

### 6.1 PostgreSQL

PostgreSQL is the system of record for users, identity metadata, progress snapshots, sync cursors, job metadata, quota accounting and other relational entities.

- Enforce row-level security and tenant/user isolation in the database, not only in application code.
- Use least-privilege database roles and separate migration/runtime credentials.
- Add indexes for user-scoped queries, sync cursor scans and retention cleanup.
- Use transactional event ingestion and materialized progress updates.
- Back up, restore-test and monitor replication/connection capacity.
- Keep secrets, uploaded binaries and large immutable curriculum files out of relational rows.

### 6.2 Object storage

Private object storage holds uploaded images/scans, generated documents and code artifacts.

- Use random object keys; do not expose user names or other personal data in paths.
- Issue narrowly scoped, short-lived signed upload/download URLs.
- Encrypt at rest and enforce private bucket policies.
- Apply lifecycle TTL policies, deletion workflows and size limits.
- Store content type, checksum, owner, job ID and expiry metadata; validate ownership before issuing access URLs.

### 6.3 Curriculum CDN

- Publish immutable, versioned curriculum bundles.
- Include a manifest with schema version, language/board/class/subject identifiers, bundle version, file size and SHA-256 checksum.
- Verify checksums before activating downloaded bundles offline.
- Do not overwrite an already-published version; publish a new immutable version and update the signed/approved manifest pointer.
- Keep source provenance and licensing metadata for textbook and curriculum materials.
- Allow clients to pin a known-good bundle and roll back if a new bundle fails validation.

## 7. Observability, audit and release plane

### 7.1 Telemetry and audit

- Emit structured logs with request ID, trace ID, service name, environment, user pseudonymous identifier and outcome.
- Exclude passwords, access/refresh tokens, provider API keys, raw scans and unnecessary message content from logs.
- Collect service metrics for latency, error rate, saturation, queue depth, retry volume, provider health, cost and quota rejections.
- Alert on auth abuse, elevated 5xx, sync backlog, DLQ growth, OCR confidence degradation, sandbox timeouts and provider budget anomalies.
- Keep security audit events append-only with access controls and defined retention.
- Support privacy-aware client crash/ANR reporting only after appropriate disclosure and configuration.

### 7.2 CI/CD and signing

- Require formatting, static analysis, unit tests, integration tests, contract tests, dependency scanning and secret scanning.
- Test Rust core rules on host and Android ABIs; fuzz FFI boundaries and validate JNI failure handling.
- Test sync idempotency, duplicate delivery, version-vector conflict cases and outbox recovery.
- Build reproducible web and Android artifacts from pinned toolchains and locked dependencies.
- Keep upload keystores and signing credentials outside the repository in a protected secret store. Never commit a keystore or signing password.
- Use Play App Signing and a protected upload key for Play releases.
- Promote immutable build artifacts through test, internal, closed and staged production tracks.

### 7.3 Play Store operations

- Use staged rollout with crash/ANR and backend health gates.
- Monitor Android crash-free sessions, ANR rate, startup time, sync failures and API compatibility by app version.
- Maintain privacy policy, Data safety declarations, data deletion/export flows, permission rationale and age-appropriate disclosures.
- Provide a rollback/stop-rollout procedure and an incident owner for critical releases.

## 8. API contract boundaries

Use versioned routes and shared OpenAPI schemas. Suggested initial boundaries:

| API | Purpose |
|---|---|
| `/v1/auth/*` | Registration, login, verification, recovery, refresh and logout |
| `/v1/sync/push` | Idempotent client event batches |
| `/v1/sync/pull` | Delta retrieval from a server cursor |
| `/v1/tutor/respond` | Unified AI Tutor request/response and optional streaming |
| `/v1/uploads/*` | Scoped upload initiation and completion |
| `/v1/jobs/*` | Async OCR/vision/Java job submission and status |
| `/v1/curriculum/manifest` | Approved immutable bundle manifest |
| `/v1/account/*` | Profile, export, deletion and device/session management |

All endpoints require explicit authentication/authorization policy, request validation, rate limits, idempotency where mutations occur, and a documented error schema.

## 9. Implementation status against the current repository

This table separates verified code from the intended production target. Update it only after code, tests and deployment evidence exist.

| Area | Current repository status | Target state |
|---|---|---|
| Four-tab React/Vite client | Implemented | Preserve and evolve |
| Offline PWA shell | Basic Service Worker/cache support implemented | Versioned offline bundles and recovery |
| Browser local persistence | IndexedDB with localStorage fallback | Durable event log and outbox |
| Android host | Java-based Android host and WebView integration present | Keep Java as platform/UI layer |
| Rust learning core | Selected learning rules implemented and tested | Expand deterministic core and FFI tests |
| C++ JNI bridge | Present | Thin bridge only; reuse existing native libraries |
| SQLite/Room event log | Not yet established as full sync event store | Implement |
| Version vectors and conflict resolution | Not implemented | Implement |
| Remote auth and token revocation | Not configured | Implement |
| API gateway/WAF/Redis/KMS | Not configured | Deploy |
| AI Tutor | Local deterministic helper; no remote model inference | Provider A/B router |
| OCR/handwriting workers | Not implemented | Isolated asynchronous workers |
| Java code execution | Source checks only; no JVM execution service | Isolated Java sandbox |
| PostgreSQL/object storage/CDN | Not configured | Deploy |
| Structured telemetry/audit | Basic CI exists; production telemetry not established | Implement |
| Android CI/debug APK | GitHub Actions build pipeline exists | Harden release pipeline |
| Production signing/Play operations | Not completed | Configure and validate |

## 10. Delivery roadmap

### Phase 0 — Stabilize contracts and existing clients
- Freeze shared domain event names and schema versions.
- Document current local storage migrations and backup format.
- Add architecture decision records for queue, database, cloud host and identity provider.
- Preserve the existing four-tab UX and browser fallbacks.

### Phase 1 — Security and backend foundation
- Stand up environments, secrets management, TLS ingress, WAF, request tracing and rate limits.
- Implement PostgreSQL schema, row-level security, migrations and backup/restore tests.
- Implement registration, verification, recovery, refresh rotation and revocation.
- Add the API contract and authorization test suite.

### Phase 2 — Offline-first synchronization
- Implement event envelopes, append-only local logs and outbox transactions on Android and PWA.
- Add idempotent push/pull APIs and per-entity merge rules.
- Add version-vector conflict handling, retry/backoff and dead-letter/manual recovery.
- Test airplane-mode, process-kill, duplicate delivery, clock skew and partial-batch recovery.

### Phase 3 — Remote AI Tutor
- Build the unified tutor contract and provider adapters.
- Add quotas, budgets, safety controls, caching, streaming and failover tests.
- Keep the local deterministic tutor as an explicitly labelled fallback.

### Phase 4 — Async OCR and Java execution
- Add private upload flows, object lifecycle policies and worker broker.
- Implement OCR/handwriting confidence gates and user correction UX.
- Implement the isolated Java runner and adversarial sandbox tests.

### Phase 5 — Production operations
- Add dashboards, alerting, audit retention and incident runbooks.
- Complete signing, Play App Signing, staged rollout and crash/ANR gates.
- Complete privacy policy, Data safety, export/deletion and retention verification.

## 11. Architecture invariants

1. No API secret or signing secret is shipped in a client.
2. The server derives user identity from the authenticated principal; it never trusts a client-supplied owner ID.
3. Every sync mutation is idempotent and recoverable after a crash.
4. A locally committed learning event is not silently discarded because a network request failed.
5. Rust owns shared deterministic learning rules; C++ does not become a second business-logic implementation.
6. No user-provided Java code executes in the app process or main backend process.
7. Low-confidence OCR is marked uncertain and requires fallback or user review.
8. Private scans, generated files and code artifacts have explicit ownership, access expiry and deletion behavior.
9. Curriculum bundles are immutable, versioned and checksum-verified.
10. Production claims require tests and deployment evidence; a diagram or passing client build alone does not prove a backend service exists.
