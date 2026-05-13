# DocuInsight AI - Full-Stack Edition

This is the real API-backed implementation of DocuInsight AI.

## Apps

```text
frontend/  Next.js, Tailwind CSS, React Hook Form, Axios, TanStack Query
backend/   NestJS, PostgreSQL, Prisma, BullMQ, Redis, OpenAI, pdf-parse, Nodemailer
```

The Apache static edition remains at the repository root. This full-stack version does not use the static browser API.

## Local Run

1. Start PostgreSQL and Redis:

```bash
docker compose up -d
```

2. Configure backend environment:

```bash
cd backend
copy .env.example .env
```

3. Generate Prisma client and migrate database:

```bash
npm run prisma:generate
npm run prisma:migrate
```

4. Start backend:

```bash
npm run dev
```

5. Configure frontend environment:

```bash
cd ../frontend
copy .env.example .env.local
```

6. Start frontend:

```bash
npm run dev
```

7. Open:

```text
http://localhost:3000
```

## API Flow

```text
POST /auth/signup
POST /auth/login
GET  /auth/me

POST /documents/upload
GET  /documents
GET  /documents/:id
GET  /documents/:id/status

GET    /reports
GET    /reports/:id
POST   /reports/:id/email
DELETE /reports/:id
```

## Processing Flow

```text
PDF upload
  -> local file storage in backend/uploads
  -> document row created as uploaded
  -> BullMQ job added to pdf-processing-queue
  -> worker extracts text with pdf-parse
  -> OpenAI generates structured JSON when OPENAI_API_KEY is set
  -> fallback analyzer runs when OPENAI_API_KEY is empty
  -> report row is saved
  -> document status becomes completed or failed
```

## Production Notes

- Replace local disk uploads with S3 or Cloudinary.
- Use managed PostgreSQL such as Neon, Supabase, Railway, or RDS.
- Use managed Redis such as Upstash or Railway Redis.
- Configure SMTP, SendGrid, or another transactional provider for report email delivery.
- Set a long random `JWT_SECRET`.
- Add OCR with Textract, Tesseract, Google Document AI, or Azure Document Intelligence for scanned PDFs.
