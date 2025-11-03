# StatTeX Converter Architecture

This document describes the technical architecture and design decisions for the StatTeX Converter MVP.

## Overview

StatTeX Converter is a Next.js web application that converts statistics problem sets into professionally formatted LaTeX documents. It uses AI (LLM) to solve problems, extract style preferences, and synthesize LaTeX output that matches the user's preferred formatting.

## System Design

### High-Level Flow

```
User Uploads Files
    ↓
[Mode B] Extract Style from References → StyleProfile
    ↓
[Mode A] Solve Problems from Assignment → CSR (Canonical Solution Representation)
    ↓
[Mode C] Synthesize LaTeX (CSR + StyleProfile + FeedbackProfile) → LaTeX
    ↓
[Mode D] QA/Compliance Check → QA Report
    ↓
[Mode E] (Optional) Process User Feedback → Update FeedbackProfile
```

### Operating Modes

The system operates in distinct modes, each with a specific responsibility:

1. **Mode A — Solve**: Solve statistics problems independently
   - Input: Problem set text, optional user guidance
   - Output: CSR JSON with complete solutions
   - LLM Prompt: `llm/prompts/solve.ts`

2. **Mode B — Style Extract**: Parse reference materials to infer style
   - Input: Past LaTeX solutions, reference files
   - Output: StyleProfile JSON
   - LLM Prompt: `llm/prompts/style.ts`

3. **Mode C — Synthesize LaTeX**: Merge CSR + Style + Feedback → LaTeX
   - Input: CSR, StyleProfile, FeedbackProfile
   - Output: Standalone or BodyOnly LaTeX
   - LLM Prompt: `llm/prompts/synth.ts`

4. **Mode D — QA/Compliance**: Verify completeness and correctness
   - Input: LaTeX output, CSR, StyleProfile
   - Output: QA Report with checks
   - LLM Prompt: `llm/prompts/qa.ts`

5. **Mode E — Feedback Learn**: Ingest user feedback
   - Input: Natural language feedback
   - Output: Updated FeedbackProfile
   - LLM Prompt: `llm/prompts/feedback.ts`

6. **Mode F — Codegen**: Scaffold and modify code (for development)

## Data Models

### StyleProfile

Defines formatting preferences extracted from reference materials:

```typescript
{
  version: 1,
  priority: ["feedback", "explicit_user_overrides", ...],
  header: { problem_label_pattern, bold_headers, section_spacing },
  answer_presentation: { final_answer_wrap, summary_section },
  theorem_citations: { format, preferred_sources, always_cite },
  language: { formality, transitions, preferred_terms },
  notation: { E: "\\mathbb{E}", Var: "\\operatorname{Var}", ... },
  equation_format: { align_env, number_equations },
  overrides: {}
}
```

### FeedbackProfile

Stores user feedback as timestamped preference changes:

```typescript
{
  version: 1,
  preferences: [
    { ts: "2025-11-03T00:00:00Z", rule: "no_boxed", 
      change: { "answer_presentation.final_answer_wrap": "" } }
  ]
}
```

### Canonical Solution Representation (CSR)

Internal representation of solved problems:

```typescript
{
  problems: [{
    id: "1",
    parts: [{
      id: "a",
      givens: "...",
      goal: "Show that ...",
      assumptions: ["iid"],
      definitions: ["pmf"],
      steps: [{ type, math, justification }],
      result: { math: "...", units: null }
    }]
  }],
  theorems_used: ["LLN", "CLT"],
  notes: ""
}
```

## Technology Stack

### Frontend

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS 4** (dark mode support)
- **Client-side components**: Uploader, FilePreview, LatexPreview, FeedbackBox

### Backend

- **Next.js API Routes**: `/api/ingest`, `/api/style`, `/api/solve`, `/api/synth`, `/api/feedback`
- **Server-side rendering** for protected routes
- **Edge functions** where appropriate (future optimization)

### Storage

- **Vercel Blob**: File uploads and retrieved materials
  - Organized by user: `users/{userId}/{fileType}/{filename}`
- **Vercel KV** (Redis): User profiles and feedback
  - Keys: `style:{userId}`, `feedback:{userId}`

### OCR & Parsing

- **Tesseract.js**: Client-side image OCR (handwritten notes, screenshots)
- **PDF.js**: Client-side PDF text extraction
- **Hybrid**: PDF with images → PDF.js for text, Tesseract for images

### AI/LLM

- **Provider Abstraction**: `llm/provider.ts` interface
- **Default**: Google Gemini (via `@google/generative-ai`)
- **Extensible**: Easy to swap to Claude/GPT by implementing the `LLM` interface

### Testing

- **Jest**: Unit tests for core libraries
- **React Testing Library**: Component tests (future)
- **Test Coverage**: `lib/csr.ts`, `lib/style.ts`

## File Organization

```
├── app/
│   ├── api/                    # API routes
│   │   ├── ingest/route.ts     # File upload → Blob
│   │   ├── style/route.ts      # Extract StyleProfile (Mode B)
│   │   ├── solve/route.ts      # Solve problems (Mode A)
│   │   ├── synth/route.ts      # Synthesize LaTeX (Mode C)
│   │   └── feedback/route.ts   # Process feedback (Mode E)
│   ├── layout.tsx              # Root layout with metadata
│   └── page.tsx                # Main UI (upload + generate + feedback)
│
├── components/                 # React components
│   ├── Uploader.tsx           # Drag-and-drop file upload
│   ├── FilePreview.tsx        # Display uploaded files + extracted text
│   ├── LatexPreview.tsx       # Display generated LaTeX + copy button
│   └── FeedbackBox.tsx        # Text input for user feedback
│
├── lib/                        # Core utilities
│   ├── types.ts               # Shared TypeScript types
│   ├── blob.ts                # Vercel Blob helpers
│   ├── kv.ts                  # Vercel KV helpers + profile management
│   ├── ocr.ts                 # OCR/PDF extraction wrappers
│   ├── style.ts               # StyleProfile extraction + merging
│   ├── csr.ts                 # CSR validation, formatting
│   ├── latex.ts               # LaTeX synthesis (Mode C)
│   └── qa.ts                  # QA checks (Mode D)
│
├── llm/                        # LLM abstraction
│   ├── provider.ts            # LLM interface
│   ├── index.ts               # LLM factory (Gemini by default)
│   ├── providers/
│   │   └── gemini.ts          # Gemini implementation
│   └── prompts/               # Mode-specific prompts
│       ├── solve.ts           # Mode A: Solve
│       ├── style.ts           # Mode B: Extract style
│       ├── synth.ts           # Mode C: Synthesize LaTeX
│       ├── feedback.ts        # Mode E: Parse feedback
│       └── qa.ts              # Mode D: QA check
│
├── public/samples/             # Sample files
│   ├── default-style-profile.json
│   ├── example-problem.txt
│   └── example-theorem-bank.json
│
└── __tests__/                  # Unit tests
    ├── csr.test.ts
    └── style.test.ts
```

## API Routes

### POST /api/ingest

**Purpose**: Upload and ingest files

**Request**: `FormData` with `file`, `userId`, `fileType`

**Response**:
```json
{
  "success": true,
  "blob": { "url", "pathname", "contentType" },
  "extractedText": "string"
}
```

### POST /api/style

**Purpose**: Extract StyleProfile from references (Mode B)

**Request**: `{ text, userId }`

**Response**:
```json
{
  "success": true,
  "mode": "B",
  "styleProfile": { ... }
}
```

### POST /api/solve

**Purpose**: Solve problems → CSR (Mode A)

**Request**: `{ problemText, userGuidance? }`

**Response**:
```json
{
  "success": true,
  "mode": "A",
  "csr": { ... }
}
```

### POST /api/synth

**Purpose**: Synthesize LaTeX (Mode C)

**Request**: `{ csr, styleProfile, format: "Standalone"|"BodyOnly" }`

**Response**:
```json
{
  "success": true,
  "mode": "C",
  "latex": { "format": "...", "content": "..." }
}
```

### POST /api/feedback

**Purpose**: Process user feedback (Mode E)

**Request**: `{ feedbackText, userId }`

**Response**:
```json
{
  "success": true,
  "mode": "E",
  "preferences": [{ ts, rule, change }],
  "feedbackProfile": { ... }
}
```

## LaTeX Synthesis Rules

1. **Preamble**: Minimal, includes only necessary packages (amsmath, amssymb, amsthm, mathtools, bm, geometry, hyperref, cleveref)
2. **Format**: Standalone (full document) or BodyOnly (content only)
3. **Organization**: Problem-by-problem, part-by-part
4. **Narrative**: Full sentences, transitions ("Since", "Therefore", "Thus")
5. **No step skipping**: Include intermediate steps and justifications
6. **Citations**: Explicit theorem references per StyleProfile
7. **Final answers**: Styled per preference (\boxed, \fbox, etc.)
8. **Notation**: Consistent per StyleProfile
9. **Compilation**: Must compile without errors

## Quality Assurance

### QA Checklist (Mode D)

- [ ] All problems and parts present and labeled correctly
- [ ] No skipped reasoning; intermediate steps included
- [ ] Theorems cited explicitly where used
- [ ] Consistent notation with StyleProfile
- [ ] Preamble minimal yet sufficient
- [ ] Compiles without errors
- [ ] Final answers wrapped per preference

## Security & Privacy

- **User isolation**: Files and profiles scoped by `userId`
- **File access**: Public blobs (consider private blobs for production)
- **API keys**: Stored server-side in environment variables
- **No sensitive data**: Don't log extracted text or LaTeX output

## Deployment

- **Platform**: Vercel (recommended)
- **Environment variables**: All API keys + tokens
- **Storage**: Vercel Blob + KV automatically linked
- **Build**: `npm run build` passes with no errors
- **Testing**: `npm test` passes before deployment

## Future Enhancements

1. **Real-time preview**: Live LaTeX rendering with MathJax/KaTeX
2. **Theorem bank UI**: Visual editor for custom theorems
3. **Multi-user**: Authentication (NextAuth.js)
4. **Version history**: Track style changes over time
5. **Collaboration**: Share style profiles with teammates
6. **Export formats**: PDF, DOCX, HTML
7. **Batch processing**: Multiple assignments at once
8. **Advanced OCR**: Better handling of handwritten math
9. **LLM switching**: UI toggle for different providers
10. **Analytics**: Track usage patterns and popular styles

## Performance Considerations

- **Client-side OCR**: Use web workers for Tesseract.js
- **File size limits**: 10MB per file (configurable)
- **LLM caching**: Cache CSR results for repeated solves
- **KV caching**: Cache StyleProfile and FeedbackProfile
- **Batch processing**: Consider streaming for large problem sets

## Monitoring

- **Error tracking**: Vercel Analytics or Sentry
- **API usage**: Monitor LLM API calls and costs
- **Storage usage**: Track Blob and KV growth
- **Performance**: Next.js Analytics for Core Web Vitals

