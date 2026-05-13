# Full-Stack Migration Plan

This static Apache build is structured so the browser `StaticApi` can be replaced by real HTTP calls later.

## Target Folders

```text
frontend/
  app/
    login/
    signup/
    dashboard/
    upload/
    reports/[id]/
    settings/
  components/
    layout/
    upload/
    reports/
    ui/
  lib/
    api.ts
    auth.ts
  hooks/
  types/

backend/
  src/
    auth/
    users/
    documents/
    reports/
    ai/
    upload/
    email/
    queue/
    common/
  prisma/
    schema.prisma
  main.ts
```

## Backend Modules

- `auth`: signup, login, JWT, password hashing, guards.
- `users`: profile and workspace ownership.
- `documents`: upload records, statuses, file metadata.
- `upload`: Multer validation and S3 or Cloudinary upload.
- `queue`: BullMQ producer and worker wiring.
- `ai`: OpenAI structured JSON analysis and validation.
- `reports`: report persistence, filtering, details, deletion.
- `email`: Nodemailer or SendGrid report export.
- `common`: filters, DTO validation, user-safe error handling.

## Queue Flow

```text
PDF uploaded
  -> create document row with status uploaded
  -> enqueue pdf-processing-queue job
  -> worker downloads PDF
  -> pdf-parse extracts readable text
  -> scanned or empty PDFs fail with OCR-ready message
  -> OpenAI returns strict JSON
  -> report row is created
  -> document status becomes completed
```

## Prisma Models

```prisma
model User {
  id           String   @id @default(uuid())
  name         String
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  documents    Document[]
}

model Document {
  id        String   @id @default(uuid())
  userId    String
  fileName  String
  fileUrl   String
  fileSize  Int
  status    String
  error     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user      User     @relation(fields: [userId], references: [id])
  report    Report?
}

model Report {
  id                   String   @id @default(uuid())
  documentId           String   @unique
  summaryShort         String
  summaryLong          String
  keyPoints            Json
  actionItems          Json
  sentiment            String
  recommendedNextSteps Json
  aiModel              String
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt
  document             Document @relation(fields: [documentId], references: [id])
  emailLogs            EmailLog[]
}

model EmailLog {
  id        String   @id @default(uuid())
  reportId  String
  sentTo    String
  status    String
  createdAt DateTime @default(now())
  report    Report   @relation(fields: [reportId], references: [id])
}
```

## Replacement Strategy

1. Keep the current UI routes and visual system.
2. Replace calls such as `StaticApi.listReports()` with `api.get('/reports')`.
3. Preserve the response shapes currently returned by `assets/js/static-api.js`.
4. Move PDF extraction from `PdfService` to a BullMQ worker.
5. Replace `ReportEngine.analyzeText()` with OpenAI structured JSON analysis.
6. Replace `mailto:` with `/reports/:id/email` backed by Nodemailer or SendGrid.
