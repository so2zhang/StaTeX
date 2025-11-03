# Setup Guide for StatTeX Converter

This guide walks you through setting up the StatTeX Converter MVP locally and on Vercel.

## Prerequisites

- **Node.js 18+** and npm
- A **Vercel account** (free tier is sufficient)
- A **Google Gemini API key** (or another LLM provider)

## Local Development Setup

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd "Statex Converter"
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp env.example .env.local
```

Edit `.env.local` with your credentials:

```env
# Vercel Blob Storage
BLOB_READ_WRITE_TOKEN=your_blob_token_here

# Vercel KV (Redis)
KV_URL=your_kv_url_here
KV_REST_API_URL=your_kv_rest_api_url_here
KV_REST_API_TOKEN=your_kv_token_here
KV_REST_API_READ_ONLY_TOKEN=your_kv_read_only_token_here

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash

# LLM Provider (gemini, claude, gpt)
LLM_PROVIDER=gemini
```

### 3. Get Your API Keys

#### Vercel Blob

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Navigate to **Storage** → **Create** → **Blob**
3. Create a new Blob store
4. Copy the `BLOB_READ_WRITE_TOKEN` to your `.env.local`

#### Vercel KV

1. Go to [vercel.com/kv](https://vercel.com/kv)
2. Click **Create Database**
3. Choose a name (e.g., "statex-data")
4. Copy all connection details to your `.env.local`:
   - `KV_URL`
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`
   - `KV_REST_API_READ_ONLY_TOKEN`

#### Google Gemini

1. Go to [makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click **Create API Key**
4. Copy the key to `.env.local` as `GEMINI_API_KEY`

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Test the Application

1. **Upload Reference Materials** (optional):
   - Try uploading `public/samples/example-problem.txt`
   - Or upload your own past solutions

2. **Upload Current Assignment**:
   - Upload `public/samples/example-problem.txt` as a test
   - Or upload your own problem set

3. **Generate LaTeX Solution**:
   - Click "Generate LaTeX Solution"
   - Wait for processing (may take 10-30 seconds)
   - Copy the generated LaTeX code

4. **Provide Feedback** (optional):
   - Type feedback like "Don't use \boxed for answers"
   - Click Submit
   - Future generations will incorporate your feedback

## Deploy to Vercel

### Option 1: Quick Deploy

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

Follow the prompts to link your project.

### Option 2: GitHub Integration

1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repository
4. Vercel will auto-detect Next.js
5. Add your environment variables in the dashboard:
   - Go to **Settings** → **Environment Variables**
   - Add all variables from your `.env.local`

### Configure Vercel Environment Variables

In your Vercel project dashboard:

1. Go to **Settings** → **Environment Variables**
2. Add each variable:
   - `BLOB_READ_WRITE_TOKEN`
   - `KV_URL`
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`
   - `KV_REST_API_READ_ONLY_TOKEN`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, defaults to gemini-1.5-flash)
   - `LLM_PROVIDER` (optional, defaults to gemini)

3. Re-deploy your project

### Link Vercel Services

Make sure to link your Vercel Blob and KV stores in the Vercel dashboard:

1. Go to **Storage** tab
2. Link your Blob store if not already linked
3. Link your KV database if not already linked

## Troubleshooting

### Build Errors

```bash
# Clear and reinstall dependencies
rm -rf node_modules package-lock.json .next
npm install
npm run build
```

### API Errors

**"Failed to upload file"**
- Check that `BLOB_READ_WRITE_TOKEN` is set correctly
- Verify your Blob store is active

**"Failed to save style profile"**
- Check that all `KV_*` variables are set correctly
- Verify your KV database is active

**"Failed to get response from Gemini"**
- Check that `GEMINI_API_KEY` is set
- Verify the API key is valid at [makersuite.google.com](https://makersuite.google.com)

### OCR/PDF Errors

The OCR functionality (Tesseract.js and PDF.js) runs client-side. Ensure:
- Modern browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- Sufficient memory for large files

## Development Workflow

```bash
# Start development server
npm run dev

# Run tests
npm test

# Run linter
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

## Project Structure

```
app/
  api/            # API routes (ingest, style, solve, synth, feedback)
  page.tsx        # Main UI
components/       # React components
lib/             # Core utilities (blob, kv, ocr, style, csr, latex, qa)
llm/             # LLM provider abstraction
public/samples/  # Sample files for testing
```

## Next Steps

- Read the main [README.md](README.md) for usage details
- Check `public/samples/` for example inputs
- Customize the default style profile in `public/samples/default-style-profile.json`
- Add more theorem definitions to `public/samples/example-theorem-bank.json`

## Support

For issues or questions:
- Open a GitHub issue
- Check the [PRD](./docs/PRD.md) for specifications
- Review the system prompt in your instructions

