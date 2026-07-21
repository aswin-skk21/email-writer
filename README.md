# Email Writer

An AI-powered email reply generator made up of three parts:

- **`email-writer-sb`** — Spring Boot backend that calls the Google Gemini API to generate email replies.
- **`email-writer-react`** — React (Vite + MUI) web app with a form to paste an email and get a generated reply.
- **`email-writer-ext`** — Chrome extension (Manifest V3) that injects a reply-generation button into Gmail's compose UI.

## Architecture

```
Gmail (content script) ─┐
                         ├──▶ Spring Boot API (/api/email/generate) ──▶ Google Gemini API
React web app ───────────┘
```

## Backend — `email-writer-sb`

Spring Boot 4 / Java 21 service exposing a single REST endpoint that builds a prompt from the original email (and an optional tone) and forwards it to the Gemini API.

### Endpoint

`POST /api/email/generate`

```json
{
  "emailContent": "Hi, can we reschedule our meeting?",
  "emailTone": "professional"
}
```

Returns the generated reply as plain text.

### Configuration

Set the following environment variables before running:

```
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=
GEMINI_API_KEY=your-gemini-api-key
```

### Run

```bash
cd email-writer-sb
./mvnw spring-boot:run
```

The server starts on `http://localhost:8080`.

## Web app — `email-writer-react`

A simple React interface for pasting an email and generating a reply with a selectable tone.

```bash
cd email-writer-react
npm install
npm run dev
```

By default it calls the backend at `http://localhost:8080/api/email/generate`.

## Chrome extension — `email-writer-ext`

Injects an AI reply button directly into Gmail's compose window.

### Install (unpacked)

1. Run the backend locally (`http://localhost:8080`).
2. Open `chrome://extensions`, enable **Developer mode**.
3. Click **Load unpacked** and select the `email-writer-ext` folder.
4. Open Gmail and compose/reply to an email to see the injected button.

## Prerequisites

- Java 21+ and Maven (or use the included `mvnw` wrapper)
- Node.js 18+
- A Google Gemini API key
