# BriefReady — AI-Powered Requirement Clarification & Specification Platform

> **Understand the Brief. Before You Build.**

BriefReady is a full-stack requirements engineering platform built for freelancers and small software teams. It converts informal, ambiguous client requests into evidence-backed, validated project specifications and deliverables checklists—while enforcing one core rule: **never convert an AI assumption into a client-confirmed requirement**.

---

## Architecture Overview

- **Frontend (`frontend/`)**: React 19, Vite, Tailwind CSS v4, Framer Motion, React Router, Axios, Lucide Icons, and `jsPDF` for client-side PDF generation.
- **Backend (`backend/`)**: Node.js, Express.js, Mongoose (MongoDB), Zod structured AI output validation, bcryptjs password hashing, JWT authentication, Helmet, CORS, and express-rate-limit.
- **Hybrid AI + Deterministic Reliability**:
  - **AI Modules**: Requirement Extraction & Classification, Ambiguity Detection, Requirement Elaboration, Prioritised Clarification Question Generation, Client Answer Analysis & Contradiction Detection, and Specification Drafting.
  - **Deterministic Safeguards**: Verbatim substring evidence verification (downgrades unverified `confirmed` claims to `unclear`), offset calculation, contradiction preservation (never auto-resolved), weighted readiness calculation, strict per-user MongoDB access control, and `To be confirmed` enforcement.

---

## Environment Configuration

### 1. Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/briefready
JWT_SECRET=replace_with_a_strong_random_jwt_secret_key
JWT_EXPIRES_IN=7d

# Supported providers: gemini | openai_compatible
LLM_PROVIDER=gemini
LLM_API_KEY=your_llm_api_key_here
LLM_MODEL=gemini-2.5-flash
LLM_BASE_URL=
LLM_TIMEOUT_MS=45000
MAX_FOLLOWUP_ROUNDS=3
```

### 2. Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **Note on AI Availability**: If `LLM_API_KEY` is omitted or left as the placeholder, the backend returns a clear `503 AI_NOT_CONFIGURED` error and preserves the client's original request in MongoDB. You can still inspect the full 13-step hackathon demonstration at `/demo` (explicitly badged as precomputed sample data) or manage projects and specifications manually.

---

## Local Development Setup

### Prerequisites
- Node.js 20+
- MongoDB running locally (or MongoDB Atlas URI)

### Install & Run

```bash
# 1. Backend
cd backend
npm install
npm run dev

# 2. Frontend (in a second terminal)
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`.

---

## Automated Tests

Start MongoDB and run the backend integration & deterministic validator test suite:

```bash
cd backend
npm test
```

Build the frontend for production:

```bash
cd frontend
npm run build
```

---

## Key Routes

| Route | Purpose |
| --- | --- |
| `/` | Anubi-inspired Editorial Landing Page & Interactive Preview |
| `/demo` | 13-Step Hackathon Demo Walkthrough (Clearly labelled sample data) |
| `/signup`, `/login`, `/forgot-password` | Authentication flows |
| `/dashboard`, `/projects` | Live DB metrics, project search, filtering, duplicate & delete |
| `/new-brief` | Verbatim client request intake, templates & sample loader |
| `/projects/:projectId` | Requirements & Evidence, Ambiguity Review, Clarification Loop, Readiness |
| `/projects/:projectId/specification` | Editable 13-section Specification, Deliverables Checklist, PDF & Share |
| `/shared/:token` | Public read-only shared specification |
