# Conceptify Academic Library and RAG Architecture

## Scope and implementation boundary

The native Android feature provides board/year/class/medium/subject filters, built-in official links, user-added HTTPS board portals, source-page change checks, local licensed-PDF text extraction, teacher-authored micro-lessons, optional teacher-authored MCQs, a review queue, curriculum-filtered local retrieval, page-aware citations, difficulty tags, a grounded LLM prompt contract, subject lesson flows and hint-first Mathematics practice.

The Android APK stores its catalogue, source-check validators, documents, chunks, quiz progress and review records locally in LearningStore (SharedPreferences JSON). Official-source checks run when the library is opened (at most once per 24 hours per source) and on manual request. They compare HTTP ETag, Last-Modified and a bounded page fingerprint; a change is only a **possible update** signal and requires a human to inspect the official board page. Checks do not run while the app is closed, and they do not silently replace a syllabus.

Selectable PDF text can be extracted on-device with PdfBox-Android 2.0.27.0 only after the user confirms ownership or written permission to index that text. The importer limits each PDF to 40 MB and 180 pages, and the local text index to 300,000 characters. It records page ranges for citations. Image-only/scanned PDFs are not OCR-processed in this build. NCERT's official notice prohibits republishing or hosting its textbooks as part of software without written permission, so public download availability is not treated as indexing permission.

The current APK still does **not** have a deployed cloud database, scheduled background source crawler, OCR worker, hosted vector database or connected generative-AI provider. Local retrieval is metadata-filtered lexical matching over the latest human-verified passages; the app can display a grounded prompt contract, but it does not yet send that prompt to a hosted LLM. No provider API key belongs in the APK.

## Curriculum hierarchy

Every learning object must resolve through this hierarchy:

Board → AcademicYear → Class → Medium → Subject → Chapter → Topic → MicroLesson → Quiz / Practice

Required metadata:

- board_id, academic_year, class_grade, medium_code, subject_code
- chapter_id, topic_id, lesson_id, difficulty
- source_id, source_url, source_edition, source_checksum
- publication_status, license_status, proofread_status, human_verified_by, verified_at
- valid_from, valid_until, archived_at

Never infer a learner's board or academic year from the textbook title alone. Every RAG query must filter by all five curriculum dimensions before ranking passages.

## PostgreSQL schema proposal

    CREATE TABLE boards (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      official_home_url TEXT NOT NULL,
      enabled BOOLEAN NOT NULL DEFAULT TRUE
    );

    CREATE TABLE academic_years (
      id TEXT PRIMARY KEY,
      starts_on DATE,
      ends_on DATE,
      is_current BOOLEAN NOT NULL DEFAULT FALSE
    );

    CREATE TABLE curriculum_nodes (
      id UUID PRIMARY KEY,
      board_id TEXT NOT NULL REFERENCES boards(id),
      academic_year_id TEXT NOT NULL REFERENCES academic_years(id),
      class_grade SMALLINT NOT NULL CHECK (class_grade BETWEEN 1 AND 12),
      medium_code TEXT NOT NULL,
      subject_code TEXT NOT NULL,
      parent_id UUID REFERENCES curriculum_nodes(id),
      node_type TEXT NOT NULL CHECK (node_type IN
        ('subject','chapter','topic','micro_lesson','quiz','practice')),
      title TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft'
    );

    CREATE TABLE source_documents (
      id UUID PRIMARY KEY,
      board_id TEXT NOT NULL REFERENCES boards(id),
      academic_year_id TEXT NOT NULL REFERENCES academic_years(id),
      class_grade SMALLINT NOT NULL CHECK (class_grade BETWEEN 1 AND 12),
      medium_code TEXT NOT NULL,
      subject_code TEXT NOT NULL,
      source_title TEXT NOT NULL,
      official_url TEXT NOT NULL,
      edition_label TEXT NOT NULL,
      examination_year TEXT,
      sha256 TEXT,
      mime_type TEXT,
      rights_status TEXT NOT NULL CHECK (rights_status IN
        ('external_link_only','permission_pending','permission_confirmed','public_domain')),
      publication_status TEXT NOT NULL CHECK (publication_status IN
        ('draft','pending_review','latest','archived','rejected')),
      published_at TIMESTAMPTZ,
      checked_at TIMESTAMPTZ,
      archived_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE content_chunks (
      id UUID PRIMARY KEY,
      document_id UUID NOT NULL REFERENCES source_documents(id),
      curriculum_node_id UUID REFERENCES curriculum_nodes(id),
      page_start INTEGER,
      page_end INTEGER,
      language_code TEXT NOT NULL,
      heading TEXT,
      body TEXT NOT NULL,
      glossary JSONB NOT NULL DEFAULT '[]',
      proofread_status TEXT NOT NULL DEFAULT 'pending',
      auto_proofread_at TIMESTAMPTZ,
      human_verified BOOLEAN NOT NULL DEFAULT FALSE,
      verified_by TEXT,
      verified_at TIMESTAMPTZ,
      search_vector TSVECTOR
    );

    CREATE INDEX source_curriculum_filter ON source_documents
      (board_id, academic_year_id, class_grade, medium_code, subject_code, publication_status);
    CREATE INDEX chunk_search ON content_chunks USING GIN(search_vector);
    CREATE INDEX curriculum_lookup ON curriculum_nodes
      (board_id, academic_year_id, class_grade, medium_code, subject_code, node_type);

    CREATE TABLE review_audit (
      id UUID PRIMARY KEY,
      document_id UUID NOT NULL REFERENCES source_documents(id),
      chunk_id UUID REFERENCES content_chunks(id),
      reviewer_id TEXT NOT NULL,
      action TEXT NOT NULL,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE ingestion_jobs (
      id UUID PRIMARY KEY,
      document_id UUID NOT NULL REFERENCES source_documents(id),
      state TEXT NOT NULL,
      error_code TEXT,
      error_detail TEXT,
      started_at TIMESTAMPTZ,
      finished_at TIMESTAMPTZ
    );

Use a PostgreSQL full-text index as the minimum search implementation. A vector extension may be added later, but semantic ranking must run **after** strict metadata and publication filters.

## Ingestion and versioning workflow

1. The built-in registry includes the official NCERT, CBSE, CISCE, HBSE, UPMSP, Maharashtra and RBSE links. Additional state or examination boards can be added with their HTTPS official portal URL.
2. An authorised editor registers a PDF or official syllabus URL. The Android importer stores a SHA-256 checksum, edition label, difficulty and academic-year metadata.
3. When ownership or written indexing permission is confirmed, PdfBox-Android extracts selectable text page by page. Each chunk records pageStart/pageEnd, source document ID, chapter, topic and source title. Image-only PDFs are marked for OCR review; OCR is not shipped.
4. Source portals are checked when the library opens after the 24-hour interval, or manually. ETag, Last-Modified and a 256 KB page fingerprint are compared with the previous check. Any change creates a possible-update notice only; a teacher/editor must inspect the official page and register the new edition.
5. Text enters pending_review. The local quality pass normalises Unicode, whitespace and punctuation, flags selected Devanagari matra issues, and compares supplied canonical terms for likely spelling variants. It is a heuristic check, not a full dictionary or a zero-error guarantee. A server-side LLM proofreading prompt contract is available, but no hosted AI proofreading request is executed in this APK.
6. A teacher/editor verifies exact spelling, matras, terms, facts, formulas, answer keys, source edition, meaning, rights and board/class fit. Approval records a reviewer name and timestamp and changes the chunk to humanVerified = true and the document to latest.
7. When a newer academic year or edition is approved for the same board/class/medium/subject/chapter, archive the superseded edition. Keep the historical row for audit and do not delete learner progress.



A source labelled latest means a human editor has checked the official portal and approved that specific edition. It does not mean the app can guarantee that an authority will never publish another revision.

## RAG request and answer contract

Example request:

    {
      "boardId": "hbse",
      "academicYear": "2026-27",
      "classGrade": 10,
      "medium": "Hindi",
      "subject": "Mathematics",
      "question": "समतुल्य भिन्न क्या होते हैं?"
    }

The retrieval query must first require:

- exact board, academic year, class, medium and subject;
- document publication status latest;
- rights status permission_confirmed or another explicitly approved reuse category;
- chunk proofread status passed and human_verified = true.

Then rank the eligible chunks by full-text/vector relevance and return a small number of passages with document title, edition, chapter, page range and source URL. If no eligible source matches, the tutor must say that the approved library has no evidence and must not answer from model memory.

The server prompt must say: explain in small age-appropriate steps; preserve the exact textbook spelling and terminology; cite every factual claim; do not invent a syllabus; do not reproduce long copyrighted passages; and clearly say when the evidence is insufficient.

## Suggested server API

- GET /v1/academic/sources?boardId=hbse&academicYear=2026-27
- POST /v1/academic/documents — register metadata and rights declaration.
- POST /v1/academic/documents/{id}/upload — signed/authorised PDF upload only.
- POST /v1/academic/documents/{id}/ingest — extraction and chunk creation.
- POST /v1/academic/chunks/{id}/proofread — automatic second pass.
- POST /v1/academic/chunks/{id}/approve — named human review and audit.
- POST /v1/academic/tutor/answer — metadata-filtered retrieval plus LLM response.
- GET /v1/academic/review-queue — items requiring editorial action.

The server must authenticate every endpoint, authorise board/editor roles, validate the licence declaration, rate-limit model calls and audit writes. Provider API keys, database credentials and service tokens must exist only in the server's secret manager/environment. Never place them in Android resources, BuildConfig, source code or the APK.

## Proofreading policy

Layer 1: Unicode NFC normalisation, controlled whitespace, punctuation checks, incomplete Unicode detection and selected Devanagari orphan-matra checks. Teacher-provided canonical terms can trigger a likely-variant warning; the code does not auto-rewrite technical vocabulary.

Layer 2: the app prepares a language-specific second-pass proofreading prompt with canonical terms. A secure server-side model may suggest spelling/matra/grammar corrections, but it must preserve facts, formulas, answer keys and meaning. That model request is not active in this APK.

Layer 3: a named teacher/editor verifies spelling, meaning, formulas, source edition, rights and syllabus mapping. Only then can the passage become RAG-eligible.

No automated tool can honestly guarantee zero spelling errors across every Indian language. The quality gate reduces errors and makes human sign-off mandatory.

## Subject lesson templates

- Mathematics: known values → one operation per step → hint after a wrong attempt → explanation after a correct attempt → substitution/unit check.
- Science: concept → real-life example → three concept checks → diagram/experiment question → source review.
- History/Geography/Civics: narrative or process → chronology/map/cause-effect → definitions and dates flashcards → source-based question.
- Languages: grammar drill → reading comprehension → short writing task → spelling/matra/punctuation feedback and editor review.
- Other subjects: learning goal → explanation → worked example → short quiz → applied task.

## Official source registry seeded in the Android catalogue

- NCERT textbook portal: https://ncert.nic.in/textbook.php
- NCERT/ePathshala resources: https://www.ciet.ncert.gov.in/initiative/epathshala
- CBSE curriculum 2026-27: https://cbseacademic.nic.in/curriculum_2027.html
- CISCE publications: https://cisce.org/publications/
- HBSE student resources: https://bseh.org.in/student-corner-base
- HBSE Class IX-XII syllabus pages: https://bseh.org.in/syllabus-qpd-9th-2026, https://bseh.org.in/syllabusqpd10th2026, https://bseh.org.in/syllabus-class-11th-for-session-2026, https://bseh.org.in/syllabusclass12thforsession2026
- UPMSP syllabus: https://upmsp.edu.in/Board_Syllabus.aspx
- eBalbharati books and licensing: https://ebalbharati.in/main/publicHome.aspx
- RBSE curriculum and books: https://rajeduboard.rajasthan.gov.in/contents.htm

**Important NCERT restriction:** NCERT's online textbook notice permits downloading/using the books as textbooks or for reference, but says republication, redistribution and hosting as part of digital content packages/software are prohibited without written permission. Conceptify therefore opens NCERT's original source link and does not mirror NCERT books by default. Other publishers' content also requires its own rights check.
