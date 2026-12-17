# LawBotics v2

An AI-assisted contract analysis and management app built with Next.js, Convex and Google Gemini. The repository also includes a separate notebook for fine-tuning a LLaMA model on the Contract Understanding Atticus Dataset (CUAD).

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Installation](#installation)
- [Usage](#usage)
- [AI Model Training](#ai-model-training)
- [Project Structure](#project-structure)
- [Technology Stack](#technology-stack)
- [Development](#development)
- [Backend Functions](#backend-functions)
- [Contributing](#contributing)

## 🎯 Overview

LawBotics helps with contract review and contract management. You upload a PDF contract, and Google Gemini (called from Convex backend functions) returns a summary, key clauses with recommendations, and a risk score. You can also ask questions about a document in chat, and draft, revise, approve and export contracts.

The CUAD fine-tuning notebook in `ai-model/` is separate from the web app: the app does not use the fine-tuned model.

## ✨ Features

### Document Analysis

- **PDF Upload**: Upload contracts as PDF files
- **AI Analysis**: Gemini produces a summary, key clauses with recommendations, and a risk score
- **Party Extraction**: Identifies the parties named in a document
- **Legal Document Check**: Gemini screens each upload and deletes it if it does not look like a legal document
- **Document Chat**: Ask questions about an uploaded document (LangChain PDF loading, chunking and Gemini embeddings)

### Contract Management

- **Contract Drafting**: Create and edit contracts; each edit saves a new version
- **PDF Export**: Download contracts as PDF
- **Dashboard**: Charts and analytics, plus search of documents by title and type
- **Backend only (no screens yet)**: templates, clause library, approvals and notifications

### User Experience

- **Authentication**: User management with Clerk
- **Dark/Light Mode**: Theme switching
- **Responsive Design**: Works on desktop and mobile
- **Toast Notifications**: Status messages with Sonner

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────────┐    ┌─────────────────┐
│   Web Frontend  │    │   Convex Backend     │    │   Google Gemini │
│   (Next.js 15)  │◄──►│ (database, files,    │◄──►│   (AI analysis, │
│                 │    │  AI actions)         │    │    chat)        │
└─────────────────┘    └──────────────────────┘    └─────────────────┘
         │                       ▲
         ▼                       │ user sync webhook
┌─────────────────┐              │
│  Authentication │──────────────┘
│     (Clerk)     │
└─────────────────┘

Separate: ai-model/ notebook (LLaMA 3.2 fine-tuning on CUAD, run in Jupyter/Colab)
```

## 🚀 Installation

### Prerequisites

- **Node.js** (v18 or higher)
- **Python** (v3.8 or higher, only for the `ai-model/` notebook)
- **Git**
- **npm** or **yarn**

### Quick Start

1. **Clone the repository**

   ```bash
   git clone https://github.com/kbarglind/lawbotics.git
   cd lawbotics
   ```

2. **Install dependencies**

   ```bash
   # Install web UI dependencies
   cd apps/web
   npm install

   # Return to root
   cd ../..
   ```

3. **Set up the Next.js environment variables**

   ```bash
   cp apps/web/.env.example apps/web/.env.local
   ```

   Then fill in `apps/web/.env.local`:

   ```env
   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=

   # Convex (printed by `npx convex dev`)
   NEXT_PUBLIC_CONVEX_URL=
   ```

4. **Point Convex at your Clerk instance**

   Edit `apps/web/convex/auth.config.ts` and replace the `domain` with your own Clerk issuer URL (Clerk dashboard → JWT Templates → Convex). It currently points at the original developer's Clerk instance.

5. **Set the Convex backend environment variables**

   These are read by the Convex functions, so they go in Convex, not `.env.local`:

   ```bash
   cd apps/web
   npx convex env set GOOGLE_API_KEY <your Google AI key>
   npx convex env set GOOGLE_API_KEY_1 <your Google AI key>
   npx convex env set CLERK_WEBHOOK_SECRET <your Clerk webhook signing secret>
   ```

   `GOOGLE_API_KEY_1` is used only by party extraction; it can be the same key.

6. **Start the development servers** (two terminals, both in `apps/web`)

   ```bash
   npx convex dev
   ```

   ```bash
   npm run dev
   ```

7. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

## 🎮 Usage

### Web Interface

1. **Sign Up/Login**: Create an account or log in using the Clerk authentication system
2. **Upload Contract**: Upload a PDF of the contract from the dashboard
3. **AI Analysis**: The app processes the PDF and runs the Gemini analysis
4. **Review Results**: Read the summary, key clauses, recommendations and risk score
5. **Ask Questions**: Open a chat on the document to ask about specific terms
6. **Manage Contracts**: Create and edit contracts, and export them as PDF

## 🧠 AI Model Training

The `ai-model/` folder holds a notebook for fine-tuning LLaMA 3.2 (3B) on CUAD with Unsloth. It is separate from the web app, which does not use the resulting model.

### Dataset Information

- **CUAD v1**: 13,000+ labeled examples across 510 commercial contracts
- **41 Clause Categories**: As defined by CUAD (see `master_clauses.csv`)
- **Included here**: the dataset README, `master_clauses.csv`, and the contract PDFs

### Training Process

1. **Navigate to AI model directory**

   ```bash
   cd ai-model
   ```

2. **Open Jupyter Notebook**

   ```bash
   jupyter notebook Fine_tuning_code.ipynb
   ```

3. **Follow the training steps**:
   - Data preparation and preprocessing
   - Model fine-tuning with LLaMA architecture
   - Evaluation and validation
   - Model export and deployment

### Models

- **Notebook**: LLaMA 3.2 3B, instruction-tuned with Unsloth
- **Web app**: Google Gemini 1.5 Flash and 1.5 Pro through the Google Generative AI API

## 📁 Project Structure

```
lawbotics/
├── 📁 ai-model/                    # AI/ML model training and data
│   ├── 📄 Fine_tuning_code.ipynb   # Jupyter notebook for model training
│   └── 📁 data-set/                # CUAD dataset and training data
│       ├── 📄 CUAD_v1_README.txt   # Dataset documentation
│       ├── 📄 master_clauses.csv   # Clause categorization data
│       └── 📁 full_contract_pdf/   # Original contract PDFs
├── 📁 apps/                        # Application modules
│   ├── 📁 admin/                   # Admin dashboard (in progress)
│   └── 📁 web/                     # Main web application
│       ├── 📄 package.json         # Dependencies and scripts
│       ├── 📄 next.config.ts       # Next.js configuration
│       ├── 📄 postcss.config.mjs   # Tailwind CSS (PostCSS) configuration
│       ├── 📄 middleware.ts        # Authentication middleware
│       ├── 📁 convex/              # Convex database functions and actions
│       ├── 📁 src/                 # Source code
│       │   ├── 📁 app/             # Next.js app router pages
│       │   ├── 📁 components/      # Reusable UI components
│       │   ├── 📁 lib/             # Utility functions and configs
│       │   ├── 📁 hooks/           # Custom React hooks
│       │   ├── 📁 store/           # State management (Zustand)
│       │   ├── 📁 constants/       # Shared constants
│       │   └── 📁 types/           # TypeScript types
└── 📁 docs/                        # Project documentation (PDF)
```

## 🛠️ Technology Stack

### Frontend

- **Next.js 15**: React framework with App Router
- **React 19**: Latest React with concurrent features
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Modern utility-first CSS framework
- **Radix UI**: Accessible component primitives
- **Lucide React**: Modern icon library

### Backend & Services

- **Convex**: Real-time database and backend
- **Clerk**: Authentication and user management
- **SVIX**: Webhook management
- **Axios**: HTTP client for API requests

### AI & Machine Learning

- **LangChain**: AI application framework
- **Google Generative AI**: AI model integration
- **Python**: Model training and processing
- **Jupyter**: Interactive development environment

### State Management & Utils

- **Zustand**: Lightweight state management
- **React PDF**: PDF processing and viewing
- **Recharts**: Data visualization
- **Sonner**: Toast notifications

## 👩‍💻 Development

### Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

### Code Style

- **ESLint**: Code linting with Next.js configuration
- **TypeScript**: Strict type checking enabled
- **Prettier**: Code formatting (recommended)

### Development Guidelines

1. **Component Structure**: Use functional components with TypeScript
2. **State Management**: Utilize Zustand for global state
3. **Styling**: Implement Tailwind CSS classes with component variants
4. **Backend Logic**: Put data access and AI calls in Convex functions under `apps/web/convex/`
5. **Error Handling**: Implement comprehensive error boundaries

## 📚 Backend Functions

The app has no REST API routes. Sign-in is handled by Clerk, and all data and AI work runs as [Convex](https://www.convex.dev) functions in `apps/web/convex/`:

- **Data** – `contracts.ts`, `documents.ts`, `analyses.ts`, `contract_revisions.ts`, `contract_approvals.ts`, `contract_parties.ts`, `contract_attachments.ts`, `contract_templates.ts`, `contract_notifications.ts`, `clause_library.ts`, `extractedParties.ts`, `users.ts`, `analytics.ts`
- **AI actions** (`actions/`) – `processDocument`, `analyzeDocument`, `checkLegalDocument`, `extractParties`, `chat`, `pdfGeneration`
- **HTTP** – `POST /clerk-webhook` (in `http.ts`) syncs Clerk users, verified with `CLERK_WEBHOOK_SECRET`
- **Schema** – `schema.ts`

## 🤝 Contributing

We welcome contributions to LawBotics v2! Please follow these guidelines:

### Getting Started

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes and add tests
4. Commit your changes: `git commit -m 'Add some feature'`
5. Push to the branch: `git push origin feature/your-feature-name`
6. Submit a pull request

### Contribution Guidelines

- Follow the existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR
- Provide clear commit messages and PR descriptions

### Issues and Bug Reports

Please use the GitHub issue tracker to report bugs or request features. Include:

- Detailed description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details

## 🙏 Acknowledgments

- **The Atticus Project**: For providing the CUAD dataset
- **Next.js Team**: For the excellent React framework
- **Clerk**: For seamless authentication solutions
- **Radix UI**: For accessible component primitives
- **Tailwind CSS**: For the utility-first CSS framework

## 📞 Support

For support and questions:

- 📖 Documentation: see the `docs/` folder
- 🐛 Issues: [GitHub Issues](https://github.com/kbarglind/lawbotics/issues)

---

**Built with ❤️ by the LawBotics Team**

_Empowering legal professionals with AI-driven contract analysis_
