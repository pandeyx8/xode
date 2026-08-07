# Xode

<p align="center">

**AI-Powered Browser IDE built with Next.js, WebContainers, Monaco Editor and Ollama.**

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)
![WebContainers](https://img.shields.io/badge/WebContainers-Enabled-orange)
![Monaco](https://img.shields.io/badge/Monaco-Editor-007ACC)
![Ollama](https://img.shields.io/badge/Ollama-Local%20LLMs-black)
![License](https://img.shields.io/badge/License-MIT-green)

</p>

---

## Overview

Xode is a browser-based development environment that combines **WebContainers**, **Monaco Editor**, and **local LLMs via Ollama** to deliver a complete coding experience inside the browser. It includes project templates, an integrated terminal, AI-assisted development, authentication, and real-time project execution without requiring a local runtime.

> **Performance Notice**
>
> WebContainers and locally hosted LLMs are computationally intensive. Initial startup, dependency installation, and AI responses may be slower depending on your system specifications and the selected model.

---

## Features

* OAuth authentication with Google and GitHub (NextAuth)
* Modern UI built with Tailwind CSS and shadcn/ui
* Dark and Light theme support
* Project templates (React, Next.js, Express, Hono, Vue, Angular)
* File and folder management
* Monaco Editor with syntax highlighting and formatting
* AI-powered inline code completion using Ollama
* AI chat for debugging, refactoring, and code explanation
* In-browser application runtime via WebContainers
* Persistent interactive terminal powered by xterm.js and WebContainer's jsh shell
* Non-destructive dev server lifecycle (Stop / Start / Restart without losing terminal state)

---

## Tech Stack

| Category       | Technology              |
| -------------- | ----------------------- |
| Framework      | Next.js (App Router)    |
| Language       | TypeScript              |
| Styling        | Tailwind CSS, shadcn/ui |
| Authentication | NextAuth                |
| Editor         | Monaco Editor           |
| Runtime        | WebContainers           |
| AI             | Ollama                  |
| Terminal       | xterm.js + jsh shell    |
| Database       | MongoDB                 |

---

## Getting Started

### Clone the repository

```bash
git clone https://github.com/pandeyx8/xode.git
cd xode
```

### Install dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env.local` file.

```env
AUTH_SECRET=

AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=

DATABASE_URL=

NEXTAUTH_URL=http://localhost:3000
```

### Start Ollama

```bash
ollama run codellama
```

Compatible models include:

* codellama
* deepseek-coder
* qwen2.5-coder
* starcoder2

### Start the development server

```bash
npm run dev
```

Open **http://localhost:3000**

---

## Keyboard Shortcuts

| Shortcut       | Action                |
| -------------- | --------------------- |
| `Ctrl + Space` | Trigger AI completion |
| `Double Enter` | Trigger AI completion |
| `Tab`          | Accept AI suggestion  |

---

## WebContainer & Terminal

The integrated terminal runs a **persistent jsh shell** session inside the WebContainer. All commands execute in a real shell environment with:

* Persistent working directory across commands
* Environment variables carried between commands
* Proper job control (Ctrl+C kills the running process, not the shell)
* Tab completion and history handled natively by the shell

### Container Controls

| Button           | Behavior                                                                 |
| ---------------- | ------------------------------------------------------------------------ |
| **Hide Terminal** | Hides the terminal panel from view. The shell session stays alive and all output is preserved. Clicking "Show Terminal" restores it. |
| **Stop**          | Kills the running dev server. The preview clears but the terminal remains fully interactive — you can run commands manually. |
| **Start**         | Re-runs the full setup (mount files → install dependencies → start dev server). Only shown when the server is not running. |
| **Restart**       | Kills the current dev server and re-runs the full setup from scratch. Only shown when the server is running. |

---

## Preview

> Add screenshots or GIFs of the Landing Page, Dashboard, Editor, AI Chat, and Terminal.

---

## Contributing

Contributions are welcome.

If you'd like to improve Xode, feel free to fork the repository, implement your changes, and open a Pull Request. Whether it's fixing bugs, improving performance, refining the UI, or adding new features, all contributions are appreciated.

```bash
git clone https://github.com/pandeyx8/xode.git

git checkout -b feature/your-feature

git commit -m "Add your feature"

git push origin feature/your-feature
```

Then create a Pull Request describing your changes.

---

## Acknowledgements

* Next.js
* Monaco Editor
* WebContainers
* Ollama
* xterm.js
* Tailwind CSS
* shadcn/ui
* NextAuth

---

## License

This project is licensed under the MIT License.
