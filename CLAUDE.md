# CLAUDE.md

## Project Overview

**KurusKurus** — Cimri/Akakce tarzı fiyat takip ve karşılaştırma platformu.

- **Architecture:** Separate repos (this is the main repo with API + Frontend)
- **Backend:** NestJS (Fastify adapter) — TypeScript
- **Frontend:** Next.js 14 (App Router) — TypeScript + Tailwind CSS
- **AI Service:** Python (FastAPI) — Claude API + ML (port 8001)
- **Scraper:** Python (Scrapy + FastAPI) — Web scraping (port 8000)

## Build & Run Commands

### Backend (`/backend`)
```bash
cd backend
npm install
npm run dev          # Development (watch mode)
npm run build        # Production build
npm run start:prod   # Run production build
npm run lint         # ESLint
npm test             # Jest tests
npm run migration:run    # Run DB migrations
npm run migration:generate  # Generate migration
```

### Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev    # Development on port 3000
npm run build  # Production build
npm run start  # Production server
npm run lint   # ESLint
```

### AI Service (`/ai-service`)
```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --port 8001 --reload   # Development
```

### Scraper (`/scraper`)
```bash
cd scraper
pip install -r requirements.txt
uvicorn app.main:app --port 8000 --reload   # Management API
scrapy crawl trendyol                        # Run single spider
scrapy crawl hepsiburada                     # Run single spider
```

### Infrastructure
```bash
cd docker
docker-compose up -d         # Start PostgreSQL, Redis, Elasticsearch, AI Service, Scraper
docker-compose down          # Stop services
docker-compose down -v       # Stop and remove volumes
```

## Project Structure

```
kuruskurus/
├── backend/                    # NestJS API (port 3001)
│   └── src/
│       ├── main.ts             # Fastify bootstrap + Swagger
│       ├── app.module.ts       # Root module
│       ├── config/             # Environment configuration
│       ├── database/
│       │   ├── entities/       # TypeORM entities
│       │   ├── migrations/     # DB migrations
│       │   └── seeds/          # Seed data
│       └── modules/
│           ├── product/        # Product CRUD
│           ├── category/       # Category tree
│           ├── merchant/       # Store/merchant management
│           ├── price/          # Price tracking, history, stats
│           ├── search/         # Product search + autocomplete
│           ├── auth/           # JWT authentication
│           └── user/           # User management
├── frontend/                   # Next.js (port 3000)
│   └── src/
│       ├── app/                # App Router pages
│       │   ├── (home)/         # Homepage
│       │   ├── product/[slug]/ # Product detail + price comparison
│       │   ├── category/[slug]/# Category listing
│       │   └── search/         # Search results
│       ├── components/
│       │   ├── layout/         # Header, Footer
│       │   ├── product/        # ProductCard
│       │   ├── price/          # PriceChart (lightweight-charts)
│       │   ├── search/         # SearchBar
│       │   └── ui/             # Shared UI components
│       ├── lib/                # API client, utilities
│       ├── hooks/              # Custom React hooks
│       ├── types/              # TypeScript type definitions
│       └── styles/             # Global CSS + Tailwind
├── ai-service/                 # Python AI Service (port 8001)
│   └── app/
│       ├── main.py             # FastAPI app
│       ├── config.py           # Pydantic settings
│       ├── database.py         # SQLAlchemy async
│       ├── models/             # DB models (read-only)
│       ├── services/           # AI business logic
│       │   ├── claude_client.py    # Anthropic SDK wrapper
│       │   ├── product_matcher.py  # Product deduplication
│       │   ├── categorizer.py      # Auto-categorization
│       │   ├── anomaly_detector.py # Price anomaly detection
│       │   ├── price_predictor.py  # Price forecasting
│       │   ├── smart_alerts.py     # Buy/wait recommendations
│       │   ├── description_enricher.py # AI descriptions
│       │   ├── semantic_search.py  # NL query parsing
│       │   ├── review_summarizer.py    # Review analysis
│       │   ├── similar_products.py     # Product similarity
│       │   └── image_recognizer.py     # Visual recognition
│       └── routers/            # API endpoints
├── scraper/                    # Python Scraper Service (port 8000)
│   ├── app/
│   │   ├── main.py             # FastAPI management API
│   │   ├── config.py           # Pydantic settings
│   │   ├── database.py         # SQLAlchemy (sync + async)
│   │   ├── models/             # DB models (shared with ai-service)
│   │   └── routers/
│   │       └── jobs.py         # Spider job management
│   └── scraper/
│       ├── items.py            # Scraped item definitions
│       ├── settings.py         # Scrapy settings (throttle, UA)
│       ├── middlewares.py      # User-agent rotation
│       ├── pipelines.py        # DB write pipeline
│       └── spiders/
│           ├── base.py         # Base spider class
│           ├── trendyol.py     # Trendyol spider
│           ├── hepsiburada.py  # Hepsiburada spider
│           ├── amazon_tr.py    # Amazon.com.tr spider
│           ├── n11.py          # N11 spider
│           └── mediamarkt.py   # MediaMarkt spider
├── docker/                     # Docker Compose (dev services)
└── docs/                       # Documentation
```

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| API Framework | NestJS + Fastify | High-perf HTTP, modular architecture |
| ORM | TypeORM | PostgreSQL integration, migrations |
| Queue | BullMQ (Redis) | Scraping job management |
| Frontend | Next.js 14 (App Router) | SSR, ISR, SEO |
| Styling | Tailwind CSS | Utility-first CSS |
| Charts | lightweight-charts | Price history visualization |
| State | Zustand + TanStack Query | Client + server state |
| DB | PostgreSQL 17 | Products, categories, merchants, users |
| Cache | Redis 7 | Caching, rate limiting, sessions |
| Search | Elasticsearch 8 | Faceted product search |
| AI Framework | FastAPI + Uvicorn | AI microservice |
| AI Model | Claude API (Anthropic) | NLP, categorization, matching |
| AI ML | scikit-learn, numpy, pandas | Price prediction, anomaly detection |
| AI ORM | SQLAlchemy (async) | PostgreSQL read access |
| Scraping | Scrapy | Web scraping framework |
| Scraper API | FastAPI | Spider job management |
| API Docs | Swagger (auto-generated) | :3001/docs, :8001/docs, :8000/docs |

## Database Entities

- **Product** — name, slug, brand, attributes (JSONB), minPrice, maxPrice
- **Category** — hierarchical (self-referencing parent), slug
- **Merchant** — name, domain, rating, scrapeConfig (JSONB)
- **PriceRecord** — price, originalPrice, currency, inStock, scrapedAt
- **User** — email, passwordHash, priceAlerts (JSONB)

## API Endpoints

```
GET    /api/v1/products          — List products (paginated)
GET    /api/v1/products/:slug    — Product detail with prices
GET    /api/v1/categories        — Category tree
GET    /api/v1/categories/:slug  — Category detail
GET    /api/v1/merchants         — List merchants
GET    /api/v1/merchants/:slug   — Merchant detail
GET    /api/v1/prices/:id/latest — Latest prices across merchants
GET    /api/v1/prices/:id/history— Price history (time series)
GET    /api/v1/prices/:id/stats  — Price statistics (min, max, avg)
GET    /api/v1/search?q=         — Full-text product search
GET    /api/v1/search/suggest?q= — Search autocomplete
POST   /api/v1/auth/login        — User login (JWT)
POST   /api/v1/auth/register     — User registration
POST   /api/v1/search/reindex   — Reindex products to Elasticsearch
```

### AI Service Endpoints (port 8001)
```
POST   /api/match               — Match two products
POST   /api/match/duplicates    — Find duplicate products
POST   /api/categorize/:id      — Auto-categorize a product
POST   /api/categorize/batch    — Batch categorize uncategorized products
POST   /api/anomaly/detect/:id  — Detect price anomalies
POST   /api/predict/:id         — Predict future prices
POST   /api/alerts/analyze/:id  — Buy now / wait recommendation
POST   /api/enrich/:id          — Enrich product description
POST   /api/search/semantic     — Parse natural language query
POST   /api/reviews/summarize   — Summarize product reviews
POST   /api/similar/:id         — Find similar products
POST   /api/image/analyze       — Analyze product image
GET    /health                  — Health check
```

### Scraper Service Endpoints (port 8000)
```
POST   /api/jobs/start          — Start a spider (body: {"spider": "trendyol"})
POST   /api/jobs/start-all      — Start all spiders
GET    /api/jobs/status          — Active job statuses
POST   /api/jobs/stop/:id       — Stop a running job
GET    /api/jobs/spiders         — List available spiders
GET    /health                   — Health check
```

## Code Conventions

- TypeScript strict mode everywhere
- Prefer `const` over `let`; never `var`
- Named exports over default exports (except Next.js pages)
- async/await over raw Promises
- File naming: kebab-case for files, PascalCase for components/classes
- Backend: NestJS conventions (modules, services, controllers, DTOs)
- Frontend: React Server Components by default, 'use client' only when needed

## Environment Setup

1. Copy `.env.example` to `.env` in `backend/`, `frontend/`, `ai-service/`, and `scraper/`
2. Start Docker services: `cd docker && docker-compose up -d`
3. Install deps: `cd backend && npm install` and `cd frontend && npm install`
4. Install AI deps: `cd ai-service && pip install -r requirements.txt`
5. Install scraper deps: `cd scraper && pip install -r requirements.txt`
6. Run backend: `cd backend && npm run dev`
7. Run frontend: `cd frontend && npm run dev`
8. Run AI service: `cd ai-service && uvicorn app.main:app --port 8001 --reload`
9. Run scraper API: `cd scraper && uvicorn app.main:app --port 8000 --reload`

## Git Conventions

- Commit messages: imperative mood (e.g., "Add price history endpoint")
- Branch naming: `feature/`, `fix/`, `chore/` prefixes

## Platform

- OS: Windows 10
- Shell: bash (Unix-style paths and syntax)
- Node.js required
- Python 3.12+ required (AI service)
- Docker required for dev services
