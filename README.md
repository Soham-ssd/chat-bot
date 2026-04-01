# Naming Assistant Chat Bot

A simple chat-style interface and backend API powered by OpenAI to:

- Review candidate names against your organization naming standards.
- Explain whether each name is compliant.
- Suggest corrected names and fresh alternatives.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment:
   ```bash
   cp .env.example .env
   ```
   Add your OpenAI API key in `.env`.
3. Run:
   ```bash
   npm start
   ```
4. Open: `http://localhost:3000`

## API

### POST `/api/naming-review`

Request body:

```json
{
  "orgStandard": "Variables must be camelCase...",
  "context": "billing service",
  "candidateNames": ["Invoice_generator", "paymentRetryPolicy"]
}
```

Response:

- `summary`
- `results[]` with `isCompliant`, reasons, and suggestions
- `newSuggestions[]`
