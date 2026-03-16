# Student Document Check

<p align="center">
  <a href="https://github.com/Apurva873465/student-doc-cheker">
    <img src="https://img.shields.io/github/stars/Apurva873465/student-doc-cheker?style=social" alt="GitHub Stars"/>
  </a>
  <a href="https://github.com/Apurva873465/student-doc-cheker">
    <img src="https://img.shields.io/github/forks/Apurva873465/student-doc-cheker?style=social" alt="GitHub Forks"/>
  </a>
  <a href="https://github.com/Apurva873465/student-doc-cheker/issues">
    <img src="https://img.shields.io/github/issues/Apurva873465/student-doc-cheker" alt="GitHub Issues"/>
  </a>
  <a href="https://github.com/Apurva873465/student-doc-cheker/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/Apurva873465/student-doc-cheker" alt="License"/>
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.9-blue.svg" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Node.js-24-green.svg" alt="Node.js"/>
  <img src="https://img.shields.io/badge/pnpm-8.x-red.svg" alt="pnpm"/>
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License"/>
  <img src="https://img.shields.io/badge/Monorepo-pnpm%20Workspaces-purple.svg" alt="Monorepo"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Express-5.0-000000.svg" alt="Express"/>
  <img src="https://img.shields.io/badge/PostgreSQL-15-blue.svg" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Drizzle-ORM-0.29.3-orange.svg" alt="Drizzle ORM"/>
  <img src="https://img.shields.io/badge/Zod-3.22.4-blue.svg" alt="Zod"/>
</p>

<p align="center">
  <a href="https://student-document-check-2--kali0970q.replit.app/" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Site-View%20Online-brightgreen.svg" alt="Live Site"/>
  </a>
  <a href="https://student-document-check-2--kali0970q.replit.app/" target="_blank">
    <img src="https://img.shields.io/badge/Deployment-Replit-blue.svg" alt="Deployment"/>
  </a>
  <a href="https://github.com/Apurva873465/student-doc-cheker" target="_blank">
    <img src="https://img.shields.io/badge/Source%20Code-GitHub-black.svg" alt="GitHub"/>
  </a>
</p>

A modern TypeScript monorepo for student document validation and management system. Built with pnpm workspaces, featuring a robust API server with PostgreSQL database integration.

## 🚀 Features

- **Monorepo Architecture** - Organized multi-package setup with pnpm workspaces
- **TypeScript First** - Full type safety across the entire codebase
- **API-First Development** - OpenAPI 3.1 specification with automated code generation
- **Modern Stack** - Express 5, PostgreSQL, Drizzle ORM, Zod validation
- **Developer Experience** - Hot reloading, type checking, and automated builds

## 📦 Project Structure

```text
Student-Document-Check-2/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace configuration
├── tsconfig.base.json      # Shared TypeScript configuration
└── package.json            # Root package with hoisted devDeps
```

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Monorepo** | pnpm workspaces |
| **Runtime** | Node.js 24 |
| **Language** | TypeScript 5.9 |
| **API Framework** | Express 5 |
| **Database** | PostgreSQL |
| **ORM** | Drizzle ORM |
| **Validation** | Zod |
| **API Codegen** | Orval (OpenAPI) |
| **Build Tool** | esbuild |
| **Code Style** | Prettier |

## 🚀 Quick Start

### Prerequisites

- Node.js 24 or higher
- pnpm 8.x or higher
- PostgreSQL database

### Installation

```bash
# Clone the repository
git clone https://github.com/Apurva873465/student-doc-cheker.git
cd student-doc-cheker

# Install dependencies
pnpm install
```

### Development

```bash
# Type check all packages
pnpm run typecheck

# Build all packages
pnpm run build

# Start the API server in development mode
pnpm --filter @workspace/api-server run dev
```

### Database Setup

```bash
# Push database schema (development)
pnpm --filter @workspace/db run push

# Generate database migrations (production)
pnpm --filter @workspace/db run generate
```

## 📚 Available Scripts

### Root Scripts

- `pnpm run build` - Type check and build all packages
- `pnpm run typecheck` - Run TypeScript compiler with project references

### Package-specific Scripts

#### API Server (`@workspace/api-server`)
- `pnpm --filter @workspace/api-server run dev` - Start development server
- `pnpm --filter @workspace/api-server run build` - Build for production

#### Database (`@workspace/db`)
- `pnpm --filter @workspace/db run push` - Push schema to database
- `pnpm --filter @workspace/db run push-force` - Force push schema

#### API Spec (`@workspace/api-spec`)
- `pnpm --filter @workspace/api-spec run codegen` - Generate API clients and schemas

## 🔧 Development Workflow

1. **Make changes** to API specifications in `lib/api-spec/openapi.yaml`
2. **Run codegen** to update clients and schemas
3. **Type check** to ensure type safety
4. **Build** to create production bundles
5. **Test** your changes (add testing framework as needed)

## 📖 API Documentation

The API is documented using OpenAPI 3.1 specification. 

### Live Site
- **🌐 Live Application**: [https://student-document-check-2--kali0970q.replit.app/](https://student-document-check-2--kali0970q.replit.app/)

### API Endpoints
- **API Base URL**: `https://student-document-check-2--kali0970q.replit.app/api`
- **Health Check**: `https://student-document-check-2--kali0970q.replit.app/api/health`

### Local Development
- **API Endpoint**: `http://localhost:3000/api`
- **Health Check**: `http://localhost:3000/api/health`

## 🤝 Contributing

1. Fork the repository [https://github.com/Apurva873465/student-doc-cheker](https://github.com/Apurva873465/student-doc-cheker)
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run type checking and build (`pnpm run typecheck && pnpm run build`)
5. Commit your changes (`git commit -m 'Add some amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [pnpm Workspaces Documentation](https://pnpm.io/workspaces)
- [TypeScript Project References](https://www.typescriptlang.org/docs/handbook/project-references.html)
- [Express.js Documentation](https://expressjs.com/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [OpenAPI Specification](https://swagger.io/specification/)

---

<p align="center">
  <sub>Built with ❤️ using modern TypeScript tooling</sub>
</p>
