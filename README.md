# DocuInsight AI

An AI-powered document intelligence platform that converts PDFs into summaries, insights, action items, sentiment, and shareable reports.

This repository now contains two implementations:

- **Apache static edition:** the root `index.html` app runs from XAMPP or any static host without a Node.js API.
- **Full-stack SaaS edition:** `frontend/` and `backend/` implement the real Next.js + NestJS + PostgreSQL + Prisma + BullMQ + Redis + OpenAI architecture.

For the real API-backed project, start with [docs/FULL_STACK_PROJECT.md](docs/FULL_STACK_PROJECT.md).

## Live Demo

- Local Apache demo: `http://localhost/AI-PDF_SaaS/`
- Hosted demo: add your Vercel, Netlify, Cloudflare Pages, or cPanel URL after deployment.

## Demo Login

- Email: `demo@docuinsight.ai`
- Password: `demo1234`

## Features

- Local signup and login flow with protected dashboard routes.
- SaaS dashboard with document metrics, recent reports, and processing queue.
- PDF upload with drag and drop, PDF-only validation, empty-file rejection, and 20MB max size.
- Browser-side text extraction using `pdf.js`.
- Scanned PDF handling with OCR-ready failure messaging.
- Static insight engine that generates structured report JSON:
  - Short summary
  - Detailed summary
  - Key insights
  - Action items
  - Sentiment
  - Recommended next steps
  - Confidence score
- Report history with search, sentiment filter, status filter, and date sorting.
- Report details page with polished summary, insights, actions, confidence, and next steps.
- Email export flow using a prefilled `mailto:` draft plus a local email log.
- Settings page with profile details, usage counters, preferences, demo data load, and reset controls.
- Portfolio-ready demo records for financial, legal, medical, meeting, and scanned-document cases.

## Screenshots

![Dashboard](assets/img/screenshot-dashboard.svg)

![Report details](assets/img/screenshot-report.svg)

## Tech Stack

### Static Edition Implemented Here

- HTML5
- CSS3 with custom SaaS design system
- Vanilla JavaScript SPA
- `pdf.js` browser extraction via CDN
- Browser `localStorage` as the static database
- `mailto:` email export
- Apache/XAMPP static hosting

### Full SaaS Production Target

- Frontend: Next.js, Tailwind CSS, Shadcn UI, React Hook Form, Axios or TanStack Query
- Backend: Node.js, NestJS, PostgreSQL, Prisma ORM, BullMQ, Redis, OpenAI API
- Storage: AWS S3 or Cloudinary
- Email: Nodemailer or SendGrid
- Deployment: Vercel plus Railway, Render, AWS, Supabase, Neon, Upstash, or equivalent services

## Architecture

```text
Apache / static host
  index.html
  assets/css/styles.css
  assets/js/app.js
  assets/js/static-api.js
  assets/js/pdf-service.js
  assets/js/report-engine.js

Browser runtime
  Auth session -> localStorage
  Documents table -> localStorage
  Reports table -> localStorage
  Email logs table -> localStorage
  PDF extraction -> pdf.js
  Insight generation -> static local engine
  Email export -> mailto draft
```

The static API keeps the route shape close to the planned backend contract so the frontend can later be migrated to real HTTP calls.

## Static API Endpoint Map

These routes are represented by `assets/js/static-api.js`:

```text
POST   /auth/signup
POST   /auth/login
GET    /auth/me
POST   /auth/logout
POST   /documents/upload
GET    /documents
GET    /documents/:id
GET    /documents/:id/status
GET    /reports
GET    /reports/:id
POST   /reports/:id/email
DELETE /reports/:id
GET    /metrics
```

## Local Setup

1. Copy or keep this folder inside XAMPP `htdocs`:

```text
c:\xampp\htdocs\AI-PDF_SaaS
```

2. Start Apache from the XAMPP Control Panel.

3. Open:

```text
http://localhost/AI-PDF_SaaS/
```

4. Sign in with the demo account or create a local account.

No `npm install`, build step, database, Redis, or Node.js API is required for this static edition.

## Sample PDF

Use `samples/vendor-contract-2026.pdf` to test the upload flow immediately. It contains selectable text so the browser extraction step can generate a report.

## Environment Variables

The Apache static edition does not need environment variables.

For the future full-stack NestJS/OpenAI implementation, use these variables:

```env
DATABASE_URL=
JWT_SECRET=
OPENAI_API_KEY=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
AWS_BUCKET_NAME=
REDIS_HOST=
REDIS_PORT=
EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASS=
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Data Model

The browser stores these logical tables in `localStorage`:

```text
Users
  id, name, email, passwordHash, role, company, createdAt, updatedAt

Documents
  id, userId, fileName, fileUrl, fileSize, pageCount, status, progressStage, errorMessage, createdAt, updatedAt

Reports
  id, userId, documentId, summaryShort, summaryLong, keyPoints, actionItems, sentiment, recommendedNextSteps, aiModel, confidence, createdAt, updatedAt

Email Logs
  id, userId, reportId, sentTo, status, optionalMessage, createdAt
```

Document statuses:

```text
uploaded
processing
completed
failed
```

## Important Static Edition Notes

- This build intentionally avoids a Node.js API so it can run directly on Apache.
- Authentication is local-demo authentication, not production security.
- The insight engine is deterministic browser logic, not a live OpenAI API call.
- Uploaded PDFs are not sent to a server and are not stored as files. Metadata and generated reports are stored locally.
- Email export opens a prefilled email draft and logs the export locally. It does not send SMTP mail from Apache.
- Scanned PDFs without readable text are rejected with: `This PDF does not contain readable text. OCR support can be added in the next version.`

## Upgrade Path To Real SaaS Backend

1. Replace `StaticApi` methods with Axios or TanStack Query calls.
2. Add NestJS modules: `auth`, `users`, `documents`, `reports`, `ai`, `upload`, `email`, `queue`, `common`.
3. Add Prisma models for users, documents, reports, and email logs.
4. Store PDFs in S3 or Cloudinary instead of browser memory.
5. Move PDF extraction and OpenAI analysis to BullMQ workers.
6. Send report emails with Nodemailer or SendGrid.
7. Add production JWT auth, password hashing, rate limiting, and audit logs.
8. Deploy the frontend as a static/Next export and the backend as a managed Node service.

## Future Improvements

- OCR support for scanned PDFs
- Team workspace
- Role-based access
- Webhook automation
- Zapier integration
- PDF report export
- Multi-language document analysis
- Document comparison
- AI chat with document
- Real OpenAI structured JSON response validation
- Background retry policy with BullMQ and Redis

## Portfolio Positioning

**Project title:** DocuInsight AI - PDF to Business Intelligence Platform

**One-line pitch:** An AI-powered document intelligence platform that converts PDFs into summaries, insights, action items, and shareable reports.

**Client-facing description:** DocuInsight AI helps teams save hours of manual document review by automatically extracting key information from PDFs and turning it into structured business reports.
