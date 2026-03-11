# Agent Chat App – Personal AI Agent Workspace

Agent Chat App is a **personal AI agent workspace** built on **LangGraph**, **LangChain**, and a **Next.js chat UI**.  
It lets you run a suite of specialized agents (research, memory, retrieval, email, and more) behind a single, polished chat experience.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Running the App](#running-the-app)
- [Personal AI Capabilities](#personal-ai-capabilities)
- [Configuration & Customization](#configuration--customization)
- [Tech Stack](#tech-stack)
- [Project Scripts](#project-scripts)
- [Roadmap Ideas](#roadmap-ideas)
- [License](#license)

---

## Overview

This project is a **personal AI agent system** designed to:

- Give you a **single place** to talk to multiple specialized agents.
- Leverage **LangGraph** for reliable, tool-using agents.
- Provide a **premium, modern chat UI** for day-to-day use.

You can extend it with your own tools, memory stores, and third-party integrations to build a bespoke “AI operating system” for your work and life.

---

## Key Features

- **Personal AI workspace**: Central chat interface connecting to one or more LangGraph agents.
- **Multi-agent suite**:
  - ReAct-style general-purpose reasoning agent.
  - **Memory agent** that persists user-specific information.
  - **Retrieval / research agents** for grounded answers over external data.
  - **Email / productivity tools** (e.g., Gmail integrations) for real workflows.
- **Modern web UI**:
  - Next.js + Tailwind-based chat interface.
  - Typing indicators, message streaming, markdown rendering, code blocks, math, and more.
- **Production-minded foundation**:
  - Turborepo monorepo layout.
  - TypeScript everywhere.
  - ESLint + Prettier + scripts for formatting and linting.

---

## Architecture

This repository is a **Turborepo monorepo** with two main applications:

- `apps/agents` – **LangGraph agents server**
  - Houses multiple agent graphs (e.g., `react-agent`, `memory-agent`, `retrieval-agent`, `research-agent`, `email-agent`).
  - Built with `@langchain/langgraph` and the broader LangChain ecosystem.
  - Exposes LangGraph-compatible APIs that the UI can call.

- `apps/web` – **Next.js chat UI**
  - Premium chat interface for interacting with LangGraph agents.
  - Built with Next.js 15, React 19, Tailwind CSS, and Radix UI primitives.
  - Uses `@langchain/langgraph-sdk` / related packages to talk to deployed graphs.

At the root, `turbo` coordinates builds, linting, formatting, and dev workflows across the workspace.

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20 (recommended)
- **pnpm** ≥ 10 (used as the package manager)
- Optional but recommended:
  - **LangGraph Studio** for local graph development and visualization.

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd agent-chat-app
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Environment configuration

Create a `.env` file at the project root (or copy from an example if present):

```bash
cp .env.example .env   # if .env.example exists
```

Typical variables you may need include (adjust to your providers/tools):

```bash
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
TAVILY_API_KEY=...
LANGSMITH_API_KEY=...
MONGODB_URI=...
PINECONE_API_KEY=...
ELASTICSEARCH_URL=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

Only set the providers and tools you actually plan to use.

---

## Running the App

From the repository root you can start both the agents server and the web UI together:

```bash
pnpm dev
```

This runs:

- `apps/agents`: LangGraph agents server (via `@langchain/langgraph-cli`).
- `apps/web`: Next.js chat UI.

You can also run each app independently:

### Agents server only

```bash
cd apps/agents
pnpm dev
```

This starts the LangGraph dev server (see `langgraph.json` for configuration).

### Web UI only

```bash
cd apps/web
pnpm dev
```

By default, the Next.js app will be available on `http://localhost:3000` (unless configured otherwise).

---

## Personal AI Capabilities

The `apps/agents` workspace contains several example / template agents you can adapt into a cohesive personal AI:

- **ReAct Agent (`react-agent`)**
  - General-purpose agent using the ReAct pattern for tool-calling and reasoning.
  - Great starting point for “do anything” personal assistant behavior.

- **Memory Agent (`memory-agent`)**
  - Persists **long-lived user memories** (preferences, facts, context) keyed by a `userId`.
  - Allows your agent to feel more personal and consistent across threads and sessions.

- **Retrieval & Research Agents (`retrieval-agent`, `research-agent`)**
  - Use retrieval and web search tools (e.g., Tavily) for grounded, up-to-date answers.
  - Ideal for knowledge work, research, and summarization workflows.

- **Email / Productivity Agents (`email-agent`)**
  - Integrate with Gmail and other productivity APIs.
  - Power higher-level workflows like drafting replies, triaging inboxes, or summarizing threads.

You can enable, disable, or extend these agents depending on what you want your personal AI to focus on.

---

## Configuration & Customization

There are several common extension points:

- **Tools**
  - Add or modify tools in each agent’s `tools.ts` (e.g., search, email, custom APIs, internal services).
  - Tools are just TypeScript functions wrapped with LangChain tool abstractions.

- **Prompts & System Messages**
  - Each agent typically has a `prompts.ts` or configuration block that defines:
    - System prompt / persona.
    - Behavioral guidelines.
    - How it uses tools and memory.

- **Models**
  - Switch between Anthropic, OpenAI, and other providers by changing the configured model IDs and corresponding API keys.
  - Example: `anthropic/claude-3-7-sonnet-latest`, `openai/gpt-4o`, etc.

- **Chat UI**
  - `apps/web` is a full-featured Next.js app.
  - You can customize:
    - Brand, color system, typography.
    - Layout and components.
    - How graphs / assistants are selected and displayed.

---

## Tech Stack

- **Core**
  - TypeScript
  - Turborepo

- **Agents**
  - `@langchain/langgraph`
  - `langchain` + various integrations (Anthropic, OpenAI, Tavily, MongoDB, Pinecone, Elasticsearch, Gmail, etc.)

- **Web UI**
  - Next.js 15 + React 19
  - Tailwind CSS 4
  - Radix UI primitives
  - Framer Motion, Lucide icons, markdown / math rendering, and more

- **Tooling**
  - ESLint
  - Prettier
  - TypeScript

---

## Project Scripts

At the **root** (`package.json`):

- `pnpm dev` – Run web + agents in parallel (recommended during development).
- `pnpm build` – Build all apps.
- `pnpm lint` – Run linting across the workspace.
- `pnpm lint:fix` – Lint and attempt to fix issues.
- `pnpm format` – Run formatting across the workspace.

Within **`apps/agents`**:

- `pnpm dev` – Start LangGraph dev server for agents.
- `pnpm build` – Build agents for production.
- `pnpm lint`, `pnpm lint:fix`, `pnpm format` – Quality tooling for the agents codebase.

Within **`apps/web`**:

- `pnpm dev` – Start the Next.js dev server.
- `pnpm build` – Build the web app for production.
- `pnpm start` – Run the production build.
- `pnpm lint`, `pnpm lint:fix`, `pnpm format` – Quality tooling for the UI.

---

## Roadmap Ideas

Some directions you might extend this personal AI workspace:

- Richer long-term memory with better summarization and aging strategies.
- Opinionated “modes” (research mode, planning mode, inbox-zero mode, etc.).
- Multi-user support with per-user personalization and permissions.
- Hosted / cloud deployment templates (e.g., Vercel + LangGraph Cloud).

---

## License

Choose the license that best fits your use case (e.g., MIT, Apache-2.0, or proprietary).  
Add the appropriate `LICENSE` file at the repo root if you plan to open source or distribute this project.

