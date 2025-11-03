# StatTeX Converter

Automatically convert statistics problem set solutions into professional, compiling LaTeX that mirrors your personal style—while ensuring mathematical correctness and graduate-level justification.

## Features

- **Correctness First**: Solve statistics problems accurately and completely
- **Style Learning**: Extract and apply formatting, notation, and phrasing conventions from reference materials
- **LaTeX Output Quality**: Produce compiling, copy-pastable LaTeX with proper preamble and clear structure
- **Adaptive Feedback**: Store, surface, and apply user feedback (recent feedback overrides past)
- **OCR Support**: Extract text from PDFs, images, and handwritten notes using Tesseract.js and PDF.js

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Storage**: Vercel Blob for files, Vercel KV for profiles/feedback
- **OCR/Parsing**: Tesseract.js, PDF.js
- **LLM**: Google Gemini (pluggable provider architecture)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Vercel account (for Blob and KV storage)
- Google Gemini API key (or configure another LLM provider)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd "Statex Converter"
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env.local
```

Edit `.env.local` with your credentials:
- `BLOB_READ_WRITE_TOKEN`: Vercel Blob token
- `KV_*`: Vercel KV credentials
- `GEMINI_API_KEY`: Your Gemini API key
- `LLM_PROVIDER`: `gemini` (or another provider)

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Setting Up Vercel Services

#### Vercel Blob
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Create a new Blob store
3. Copy the `BLOB_READ_WRITE_TOKEN`

#### Vercel KV
1. Go to [vercel.com/kv](https://vercel.com/kv)
2. Create a new KV database
3. Copy the connection credentials (URL and tokens)

#### Google Gemini
1. Go to [makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Add it to your `.env.local`

## Usage

1. **Upload Reference Materials** (optional):
   - Past problem set solutions (PDF, LaTeX files)
   - Custom theorem wordbank/reference sheet
   - Used to extract your style preferences

2. **Upload Current Assignment**:
   - New problem set (PDF, images, plain text)
   - Solution work (handwritten notes, screenshots, photos)

3. **Configure Style & Preferences**:
   - Match past style
   - Detail level
   - Theorem citations
   - Output format

4. **Generate LaTeX Solution**:
   - Click "Generate LaTeX Solution"
   - Wait for processing
   - Copy the generated LaTeX code

5. **Provide Feedback** (optional):
   - Submit style preferences
   - Future generations will incorporate your feedback

## Architecture

```
app/
  api/
    ingest/   # File uploads to Blob storage
    style/    # Extract style from references (Mode B)
    solve/    # Generate CSR from problems (Mode A)
    synth/    # Merge CSR+Style to LaTeX (Mode C)
    feedback/ # Process user feedback (Mode E)
components/
  Uploader.tsx
  FilePreview.tsx
  LatexPreview.tsx
  FeedbackBox.tsx
lib/
  blob.ts    # Vercel Blob helpers
  kv.ts      # Vercel KV helpers
  ocr.ts     # OCR and PDF extraction
  style.ts   # Style profile extraction
  csr.ts     # Canonical Solution Representation
  latex.ts   # LaTeX synthesis
  qa.ts      # Quality assurance checks
  types.ts   # TypeScript types
llm/
  provider.ts      # LLM interface
  providers/
    gemini.ts      # Gemini implementation
  prompts/
    solve.ts       # Mode A prompts
    style.ts       # Mode B prompts
    synth.ts       # Mode C prompts
    feedback.ts    # Mode E prompts
    qa.ts          # Mode D prompts
```

## Operating Modes

- **Mode A — Solve**: Independently solve problems from uploaded assignment
- **Mode B — Style Extract**: Parse reference materials to infer style profile
- **Mode C — Synthesize LaTeX**: Merge CSR + StyleProfile + FeedbackProfile to produce LaTeX
- **Mode D — QA/Compliance**: Verify mathematical completeness, style adherence, and LaTeX compilation
- **Mode E — Feedback Learn**: Ingest text feedback and update FeedbackProfile

## Deployment

Deploy to Vercel:

```bash
vercel
```

Or connect your GitHub repository to Vercel for automatic deployments.

## Development

Run tests:
```bash
npm test
```

Build for production:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a pull request.
