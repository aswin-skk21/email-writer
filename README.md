# Email Writer

An AI-powered email reply generator made up of three parts:

- **[`email-writer-sb`](#backend--email-writer-sb)** — Spring Boot backend that calls the Google Gemini API to generate email replies.
- **[`email-writer-react`](#web-app--email-writer-react)** — React (Vite + MUI) web app with a form to paste an email and get a generated reply.
- **[`email-writer-ext`](#chrome-extension--email-writer-ext)** — Chrome extension (Manifest V3) that injects a reply-generation button into Gmail's compose UI.

## Architecture

```
Gmail (content script) ─┐
                         ├──▶ Spring Boot API (/api/email/generate) ──▶ Google Gemini API
React web app ───────────┘
```

Both frontends (the Gmail extension and the standalone web app) are thin clients — all prompt construction and the Gemini API call happen server-side in the Spring Boot backend, so the Gemini API key never has to reach the browser.

## Repository layout

```
email-writer/
├── email-writer-sb/       Spring Boot backend
│   └── src/main/java/.../
│       ├── EmailWriterApplication.java     app entrypoint
│       ├── EmailGeneratorController.java   REST controller (/api/email/generate)
│       ├── EmailGeneratorService.java      prompt building + Gemini API call
│       ├── EmailRequest.java               request DTO
│       └── WebClientConfig.java            reactive WebClient bean
├── email-writer-react/     React + Vite web app
│   └── src/
│       ├── App.jsx                         form UI, calls the backend
│       └── main.jsx
└── email-writer-ext/       Chrome extension (Manifest V3)
    ├── manifest.json
    ├── content.js                          injects the "AI Reply" button into Gmail
    └── content.css
```

## Backend — `email-writer-sb`

Spring Boot 4 / Java 21 service exposing a single REST endpoint that builds a prompt from the original email (and an optional tone) and forwards it to the Gemini API via a reactive `WebClient`.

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

These map to `gemini.api.url` / `gemini.api.key` in `src/main/resources/application.properties`. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Run

```bash
cd email-writer-sb
./mvnw spring-boot:run
```

The server starts on `http://localhost:8080`.

### Test

```bash
cd email-writer-sb
./mvnw test
```

### Build a jar

```bash
cd email-writer-sb
./mvnw clean package
java -jar target/email-writer-*.jar
```

## Web app — `email-writer-react`

A React (Vite + MUI) interface for pasting an email and generating a reply with a selectable tone.

```bash
cd email-writer-react
npm install
npm run dev
```

By default it calls the backend at `http://localhost:8080/api/email/generate` — update the URL in `src/App.jsx` if your backend runs elsewhere.

Other scripts:

```bash
npm run build     # production build to dist/
npm run preview   # preview the production build locally
npm run lint      # run ESLint
```

## Chrome extension — `email-writer-ext`

Manifest V3 extension that injects an "AI Reply" button directly into Gmail's compose/reply toolbar. A `MutationObserver` watches for Gmail's compose window opening, `content.js` inserts the button, reads the surrounding email thread text from the DOM, and inserts the generated reply straight into the compose box.

### Install (unpacked)

1. Run the backend locally (`http://localhost:8080`) — the extension's `host_permissions` are scoped to `http://localhost:8080/*` and `https://mail.google.com/*`.
2. Open `chrome://extensions`, enable **Developer mode**.
3. Click **Load unpacked** and select the `email-writer-ext` folder.
4. Open Gmail, open/reply to an email, and click the injected **AI Reply** button in the compose toolbar.

### Notes

- The button and email-content selectors (`.btC`, `.aDh`, `.a3s.aiL`, etc.) target Gmail's current DOM structure and may need updating if Google changes Gmail's markup.
- Since this loads as an unpacked extension, Chrome will flag it as unverified — that's expected for local development.

## Prerequisites

- Java 21+ and Maven (or use the included `mvnw` wrapper)
- Node.js 18+
- A Google Gemini API key
- Google Chrome (for the extension)

## Quickstart

```bash
# 1. Backend
cd email-writer-sb
export GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=
export GEMINI_API_KEY=your-gemini-api-key
./mvnw spring-boot:run

# 2. Web app (in a new terminal)
cd email-writer-react
npm install
npm run dev

# 3. Chrome extension
# chrome://extensions → Developer mode → Load unpacked → select email-writer-ext/
```

## Tech stack

| Component | Stack |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring WebFlux (`WebClient`), Lombok, Maven |
| Web app | React, Vite, MUI |
| Extension | Vanilla JS, Manifest V3 |
| AI | Google Gemini API |

## License

No license file is currently included; all rights reserved by the repository owner unless a license is added.
