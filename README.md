
# Interactive Reading & Gamification Platform

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-729B1B?style=for-the-badge&logo=vitest&logoColor=white)
![Team Project](https://img.shields.io/badge/Development-Collaborative%20Team%20Project-673AB7?style=for-the-badge)

A full-stack interactive reading and digital publishing platform combining interactive storytelling, book management, gamification, personalized avatars, role-based interfaces, and containerized deployment.

The platform brings together readers, authors, editors, and administrators within an integrated application environment.

Developed as a collaborative team project, the application demonstrates full-stack software engineering, frontend-backend integration, database management, automated testing, containerization, and collaborative software development.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Project Objectives](#project-objectives)
- [Team Collaboration](#team-collaboration)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Frontend Development](#frontend-development)
- [Backend Development](#backend-development)
- [Database Management](#database-management)
- [Interactive Reading System](#interactive-reading-system)
- [Gamification System](#gamification-system)
- [Avatar Customization](#avatar-customization)
- [Authentication and Authorization](#authentication-and-authorization)
- [API Architecture](#api-architecture)
- [Installation and Setup](#installation-and-setup)
- [Docker Deployment](#docker-deployment)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)
- [Technical Skills Demonstrated](#technical-skills-demonstrated)
- [Acknowledgments](#acknowledgments)
- [License](#license)

---

## Project Overview

The Interactive Reading & Gamification Platform is a full-stack application designed to combine digital reading, interactive storytelling, content management, and gamified user engagement.

The platform provides a shared environment where readers can discover books, follow interactive reading experiences, track their progress, customize avatars, and participate in mini-games.

Authors and editors have dedicated interfaces for managing books, collections, and interconnected story pages, while administrators have access to user management and activity monitoring tools.

The application combines a TypeScript-based frontend and backend with Prisma-based database integration and Docker deployment configuration.

This repository contains the collaborative project implementation, including application source code, database migrations, automated tests, and deployment resources.

---

## Project Objectives

- Develop an integrated full-stack application.
- Create interactive digital reading experiences.
- Support digital book creation and content management.
- Implement role-based application interfaces.
- Integrate frontend and backend services.
- Manage relational data using Prisma ORM.
- Introduce gamification through mini-games, experience points, and leaderboards.
- Provide personalized avatar customization.
- Implement automated frontend and backend testing.
- Support containerized application deployment.
- Apply collaborative software engineering practices.

---

## Team Collaboration

This application was developed as a collaborative team project.

The project brings together multiple areas of software development within a shared codebase, including frontend development, backend services, database management, testing, and deployment.

### Collaborative Development Areas

| Area | Scope |
|---|---|
| Frontend Development | User interfaces, navigation, interactive components, and reading experiences |
| Backend Development | API routes, business logic, authentication, and data management |
| Database Development | Database modeling, migrations, relationships, and seed data |
| Content Management | Books, collections, story pages, and publishing workflows |
| Gamification | Mini-games, avatars, experience points, and leaderboards |
| Quality Assurance | Frontend and backend automated testing |
| Deployment | Docker containers, environment configuration, and Nginx |

### Teamwork and Engineering Practices

The project illustrates collaborative work across several technical areas:

- Shared source code management.
- Integration of independently developed application components.
- Modular development and separation of concerns.
- Coordination between frontend and backend interfaces.
- Shared database models.
- Application testing and integration.
- Deployment configuration.
- Technical documentation.

The functionality documented in this repository represents the collective work of the development team rather than the work of a single contributor.

---

## Key Features

### Interactive Reading

- Digital book discovery and browsing.
- Book reader interface.
- Interactive story pages.
- Navigation between linked story pages.
- Reading progress tracking.
- Personal reading history.
- Book search functionality.
- Book activity tracking.

### Book Management

- Book creation and editing.
- Book deletion.
- Story page creation and editing.
- Page linking.
- Page ordering and index management.
- Visual book tree representation.
- Book status management.
- Book image management.

### Collection Management

- Collection creation and editing.
- Collection deletion.
- Organization of books into collections.
- Author invitation management.
- Collection-based content management.
- Dedicated editor interfaces.

### Gamification

- Interactive mini-games.
- Game score recording.
- Experience point management.
- Leaderboard functionality.
- Player progression.
- Personalized gaming experience.

### Avatar Customization

- Avatar creation and customization.
- Avatar presets.
- Color palettes.
- Avatar traits.
- Active avatar selection.
- Avatar badges.
- DiceBear-based avatar integration.

### User Management

- User authentication.
- Role-based navigation.
- Protected application routes.
- Administrator dashboard.
- User creation and modification.
- User deletion.
- User account suspension support.

### Deployment and Infrastructure

- Docker container configuration.
- Docker Compose orchestration.
- Backend and frontend deployment configuration.
- Nginx reverse proxy configuration.
- Environment-based application settings.
- Database migration and seed resources.

---

## User Roles

The platform includes application functionality organized around four main user roles.

| Role | Main Responsibilities |
|---|---|
| Player / Reader | Discover books, read interactive stories, play games, and customize avatars |
| Author | Create and manage books, organize story pages, and respond to invitations |
| Editor | Manage collections, coordinate content, and access editorial tools |
| Administrator | Manage users and monitor platform activity |

### Player / Reader

Readers can explore the digital library, follow reading progress, participate in mini-games, and personalize their profiles through avatars.

### Author

Authors have access to book creation and editing tools, linked story pages, and book-related collaboration features.

### Editor

Editors have dedicated interfaces for organizing collections, managing books, and coordinating author participation.

### Administrator

Administrators have access to user management and book activity monitoring interfaces.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based user interface development |
| TypeScript | Typed application development |
| Vite | Frontend development and build tooling |
| CSS | Application styling |
| DiceBear Integration | Avatar generation and customization |
| ESLint | Static code analysis |
| Vitest | Frontend automated testing |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Backend JavaScript runtime |
| TypeScript | Backend application development |
| Prisma ORM | Database access and data modeling |
| SQL Migrations | Database schema evolution |
| Vitest | Backend automated testing |

### Infrastructure and Development Tools

| Technology | Purpose |
|---|---|
| Docker | Application containerization |
| Docker Compose | Multi-service orchestration |
| Nginx | Web serving and reverse proxy |
| npm | Package and dependency management |
| Git | Source code version control |

Exact dependency versions are maintained in the frontend and backend `package.json` and `package-lock.json` files.

---

## System Architecture

The following conceptual architecture illustrates the main application components and their responsibilities.

```mermaid
flowchart TD
    U[Application Users] --> F[React Frontend]

    F --> A[Authentication]
    F --> R[Interactive Reading]
    F --> G[Gamification]
    F --> C[Content Management]
    F --> M[Administration]

    A --> API[Backend API]
    R --> API
    G --> API
    C --> API
    M --> API

    API --> L[Application Logic]
    L --> P[Prisma ORM]
    P --> DB[(Relational Database)]

    L --> S[Image Storage]

    N[Nginx Reverse Proxy] --> F
    N --> API

    D[Docker Compose] -.-> N
    D -.-> API
    D -.-> F
    D -.-> DB
```

### Presentation Layer

The React frontend provides application screens, interactive components, user navigation, reading experiences, and role-specific interfaces.

### Application Layer

The TypeScript backend provides API routes, application logic, authentication-related operations, and data management.

### Data Access Layer

Prisma ORM provides database access, schema modeling, relationships, and migration management.

### Infrastructure Layer

Docker, Docker Compose, and Nginx provide configuration for containerized application deployment and service integration.

---

## Project Structure

The following structure highlights the main application directories and selected source files.

```text
Web-Mobile-Platform/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   ├── src/
│   │   ├── img/
│   │   │   ├── books/
│   │   │   ├── collections/
│   │   │   └── pages/
│   │   │
│   │   ├── lib/
│   │   │   ├── auth.ts
│   │   │   ├── bookActivity.ts
│   │   │   ├── imageStorage.ts
│   │   │   └── prisma.ts
│   │   │
│   │   ├── routes/
│   │   │   ├── Admin/
│   │   │   ├── Author/
│   │   │   ├── Books/
│   │   │   ├── Collection/
│   │   │   └── ...
│   │   │
│   │   └── index.ts
│   │
│   ├── tests/
│   │   └── routes/
│   ├── docker-compose.yml
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   └── README.md
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── games/
│   │   │       ├── MemoryGame.tsx
│   │   │       ├── SnakeGame.tsx
│   │   │       └── TicTacToeGame.tsx
│   │   │
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   │   ├── Books/
│   │   │   ├── Editor/
│   │   │   ├── player/
│   │   │   ├── BookReader.tsx
│   │   │   ├── BooksList.tsx
│   │   │   ├── MyReadings.tsx
│   │   │   └── ...
│   │   │
│   │   ├── tests/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   └── README.md
│
├── deployment/
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   ├── Dockerfile.nginx-proxy
│   ├── docker-compose.yml
│   ├── backend-entrypoint.sh
│   ├── frontend-entrypoint.sh
│   ├── nginx.conf
│   ├── nginx-reverse-proxy.conf
│   ├── env.example
│   └── README.md
│
├── .gitattributes
├── .gitignore
└── README.md
```

### Directory Responsibilities

| Directory | Responsibility |
|---|---|
| `backend/` | Backend services, API routes, and database integration |
| `frontend/` | React application, user interfaces, and interactive components |
| `deployment/` | Containerization and deployment configuration |
| `backend/prisma/` | Database schema, migrations, and seed data |
| `backend/tests/` | Backend automated tests |
| `frontend/src/tests/` | Frontend automated tests |

---

## Frontend Development

The frontend is developed using React and TypeScript.

Its modular structure separates reusable components, application pages, authentication hooks, API configuration, and interactive features.

### Main Frontend Responsibilities

- Application navigation.
- User authentication interfaces.
- Role-specific dashboards.
- Book discovery and reading.
- Interactive story visualization.
- Book and collection management.
- Player profile management.
- Avatar customization.
- Mini-game interfaces.
- Leaderboard visualization.
- Communication with backend services.

### Reusable Components

The application includes reusable components for:

- Navigation.
- Avatar badges.
- Active avatar indicators.
- Protected routes.
- Administrator routes.
- Author routes.
- Editor routes.
- Interactive mini-games.

### Frontend Organization

```mermaid
flowchart TD
    A[React Application] --> B[Application Pages]
    A --> C[Reusable Components]
    A --> D[Authentication Hooks]
    A --> E[API Configuration]

    B --> F[Reader Interface]
    B --> G[Author Interface]
    B --> H[Editor Interface]
    B --> I[Admin Interface]
    B --> J[Player Dashboard]

    C --> K[Mini Games]
    C --> L[Avatar Components]
    C --> M[Navigation]
```

---

## Backend Development

The backend is organized around TypeScript application services and modular API route handlers.

### Main Backend Responsibilities

- User account management.
- Authentication-related operations.
- Book creation and modification.
- Story page management.
- Collection management.
- Author invitation workflows.
- Reading progress management.
- Avatar and trait management.
- Game score persistence.
- Leaderboard data.
- Image storage and retrieval.
- Database communication.

### Route Organization

| Route Group | Responsibility |
|---|---|
| `Admin/` | User administration |
| `Author/` | Author invitation workflows |
| `Books/` | Books, linked pages, and book activities |
| `Collection/` | Collection management and author coordination |
| General Routes | Reading progress, avatars, authentication, scores, and leaderboards |

---

## Database Management

The application uses Prisma ORM to manage its relational database integration.

Prisma provides a typed data access interface and supports database schema evolution through migrations.

### Database Resources

```text
backend/prisma/
├── schema.prisma
├── seed.ts
└── migrations/
```

### Database-Related Functionality

- User information.
- Books and story pages.
- Collections.
- Author relationships.
- Reading progress.
- Book activities.
- Avatars and traits.
- Experience points.
- Game scores.

### Database Migration Workflow

```mermaid
flowchart LR
    A[Prisma Schema] --> B[Database Migrations]
    B --> C[(Database)]
    C --> D[Prisma Client]
    D --> E[Backend Services]
    E --> F[Frontend Application]
```

Database provider settings and connection configuration are defined in the Prisma schema and application environment configuration.

Seed data is provided for database initialization where appropriate.

---

## Interactive Reading System

The interactive reading system combines traditional digital reading with linked story pages.

Instead of organizing all content exclusively as sequential pages, the application includes functionality for creating connections between story pages.

### Reading Features

- Browse available books.
- Search for books.
- Open a book in the reading interface.
- Navigate between connected pages.
- Track reading progress.
- Resume reading experiences.
- Access personal reading history.

### Story Management Features

- Create new story pages.
- Edit existing pages.
- Delete pages.
- Link pages together.
- Update page ordering.
- Visualize story relationships through tree views.

### Conceptual Story Structure

```mermaid
flowchart TD
    A[Story Start] --> B[Chapter One]
    B --> C[Story Path A]
    B --> D[Story Path B]
    C --> E[Next Story Page]
    D --> F[Alternative Story Page]
    E --> G[Ending A]
    F --> H[Ending B]
```

This diagram illustrates a possible branching story structure rather than a specific book included in the repository.

---

## Gamification System

The platform integrates interactive games and progression-related features to increase user engagement.

### Available Mini-Games

| Game | Description |
|---|---|
| Memory Game | A memory-based matching challenge |
| Snake | A classic movement-based arcade game |
| Tic-Tac-Toe | A strategy-based grid game |

### Player Progression

The application includes functionality related to:

- Experience points.
- Game score recording.
- Leaderboards.
- Player ranking.
- Avatar progression and customization.

### Conceptual Gamification Workflow

```mermaid
flowchart TD
    A[Player Dashboard] --> B[Select Mini Game]
    B --> C[Play Game]
    C --> D[Game Result]
    D --> E[Record Game Score]
    E --> F[Player Progression]
    F --> G[Leaderboard]
```

The exact experience point and reward calculations depend on the implemented game rules.

---

## Avatar Customization

The avatar system allows players to personalize their application experience.

### Avatar Features

- Avatar creation.
- Avatar presets.
- Custom color palettes.
- Trait management.
- Avatar variant selection.
- Active avatar selection.
- Avatar badges.
- DiceBear-based avatar integration.

### Related Frontend Components

```text
frontend/src/
├── components/
│   ├── ActiveAvatarBadge.tsx
│   └── AvatarBadge.tsx
├── lib/
│   ├── avatarPalettes.ts
│   ├── avatarPresets.ts
│   ├── avatarService.ts
│   ├── avatarVariantMaps.ts
│   ├── dicebearAdapter.ts
│   └── traitsService.ts
└── pages/
    └── player/
        └── AvatarCreator.tsx
```

The avatar customization system combines graphical personalization with player-related application data.

---

## Authentication and Authorization

The application includes authentication-related functionality and role-specific navigation.

### Authentication Components

- Backend authentication configuration.
- Custom login functionality.
- Frontend authentication client.
- Authentication hooks.
- Protected application routes.
- Role-specific route components.

### Role-Based Access

```mermaid
flowchart TD
    A[User Login] --> B[Authentication]
    B --> C{User Role}

    C --> D[Reader Dashboard]
    C --> E[Author Dashboard]
    C --> F[Editor Dashboard]
    C --> G[Administrator Dashboard]
```

Frontend route protection supports navigation control. Backend authorization must also be enforced independently for sensitive operations.

Authentication and authorization should be reviewed before production deployment.

---

## API Architecture

The frontend communicates with backend services through application APIs.

The backend route structure includes handlers for the following functional areas:

| API Category | Functionality |
|---|---|
| Authentication | Login and identity-related operations |
| Administration | User creation, modification, and deletion |
| Books | Book creation, search, editing, and deletion |
| Story Pages | Page creation, modification, linking, and ordering |
| Collections | Collection creation, modification, and management |
| Author Collaboration | Invitations and participation management |
| Reading | Library access and reading progress |
| Avatars | Avatar management and customization |
| Traits | Avatar trait management |
| Games | Game score persistence |
| Leaderboards | Player ranking data |
| Images | Image retrieval and storage-related operations |

Exact HTTP methods, request schemas, and endpoint paths can be found in the backend route implementations and application entry point.

---

## Installation and Setup

### Prerequisites

Before running the project, ensure the following tools are available:

- Git
- Node.js
- npm
- A database compatible with the Prisma configuration
- Docker and Docker Compose for containerized deployment

Recommended development environment:

- Visual Studio Code
- A modern web browser
- Docker Desktop for Windows or macOS

### 1. Clone the Repository

Copy the repository HTTPS URL from the GitHub Code button.

```bash
git clone <repository-url> Web-Mobile-Platform
cd Web-Mobile-Platform
```

Replace `<repository-url>` with the HTTPS URL of this repository.

### 2. Install Backend Dependencies

```bash
cd backend
npm ci
```

Review the available backend commands:

```bash
npm run
```

### 3. Configure the Backend Environment

Review the environment configuration requirements in:

```text
deployment/env.example
backend/README.md
deployment/README.md
```

Configure the required database connection and application environment variables.

Do not commit real credentials or secret environment configuration files.

### 4. Generate the Prisma Client

From the backend directory:

```bash
npx prisma generate
```

After configuring the database connection, apply the database migrations:

```bash
npx prisma migrate deploy
```

Use a dedicated local development database when initializing or testing the application.

### 5. Install Frontend Dependencies

From the project root:

```bash
cd frontend
npm ci
```

Review the available frontend commands:

```bash
npm run
```

### 6. Start the Application

Use the development scripts defined in the frontend and backend `package.json` files.

Ensure that:

- The database is running.
- Required environment variables are configured.
- The backend service is available.
- The frontend API configuration points to the correct backend address.

Refer to the component-specific documentation for the exact development startup commands and service ports.

- [Backend Documentation](backend/README.md)
- [Frontend Documentation](frontend/README.md)
- [Deployment Documentation](deployment/README.md)

---

## Docker Deployment

The repository includes Docker configuration for containerized application deployment.

### Deployment Components

| File | Purpose |
|---|---|
| `Dockerfile.backend` | Backend container configuration |
| `Dockerfile.frontend` | Frontend container configuration |
| `Dockerfile.nginx-proxy` | Nginx reverse proxy container configuration |
| `docker-compose.yml` | Service orchestration |
| `nginx.conf` | Nginx web server configuration |
| `nginx-reverse-proxy.conf` | Reverse proxy routing configuration |
| `backend-entrypoint.sh` | Backend container initialization |
| `frontend-entrypoint.sh` | Frontend container initialization |
| `env.example` | Example environment configuration |

### Conceptual Deployment Architecture

```mermaid
flowchart TD
    U[Web Browser] --> N[Nginx Reverse Proxy]

    N --> F[Frontend Container]
    N --> B[Backend Container]

    B --> P[Prisma ORM]
    P --> DB[(Database Service)]

    D[Docker Compose] -.-> N
    D -.-> F
    D -.-> B
    D -.-> DB
```

### Start the Deployment

Navigate to the deployment directory:

```bash
cd deployment
```

Review the example environment configuration and prepare the environment variables required by the deployment.

Validate the Docker Compose configuration:

```bash
docker compose config --quiet
```

Build and start the configured services:

```bash
docker compose up -d --build
```

These commands assume that the required environment variables, build resources, and deployment configuration have been prepared.

### Check Running Services

```bash
docker compose ps
```

### View Application Logs

```bash
docker compose logs -f
```

### Stop the Application

```bash
docker compose down
```

For additional configuration requirements, refer to the [Deployment Documentation](deployment/README.md).

---

## Testing and Quality Assurance

The project includes automated frontend and backend test files using Vitest.

### Backend Testing

Backend test coverage areas include:

- Administrator user management.
- Author invitation workflows.
- Book creation and deletion.
- Story page creation and deletion.
- Page linking.
- Book searching.
- Book status management.
- Collection management.
- Reading-related operations.

Backend tests are located in:

```text
backend/tests/
```

### Frontend Testing

Frontend test coverage areas include:

- Memory Game.
- Snake Game.
- Tic-Tac-Toe.
- Book creation.
- Book editing.
- Book tree visualization.
- Collection management.
- Editor interfaces.
- Book listing.
- Application dashboards.
- Reading interface.
- Player leaderboard interface.

Frontend tests are located in:

```text
frontend/src/tests/
```

### Run Backend Tests

From the backend directory, after installing dependencies:

```bash
npx vitest run
```

### Run Frontend Tests

From the frontend directory, after installing dependencies:

```bash
npx vitest run
```

### Testing Documentation

Additional testing information is available in:

- [Backend Test Summary](backend/tests/TEST_SUMMARY.md)
- [Backend Coverage Guide](backend/COVERAGE_GUIDE.md)
- [Frontend Testing Documentation](frontend/src/tests/README.md)

The presence of automated tests does not establish that all tests currently pass. Execute the test suites in a correctly configured development environment to verify their status.

---

## Security Considerations

Before deploying the application publicly, review the following areas:

- Authentication configuration.
- Backend authorization checks.
- User input validation.
- Database connection security.
- Secret and credential management.
- File upload validation.
- Image storage security.
- Dependency vulnerabilities.
- Environment configuration.
- HTTPS configuration.
- Error handling and logging.

### Environment Variables

Real environment files should remain outside the public source code repository.

Example configuration files should contain placeholder values only.

### Version Control

The repository includes `.gitignore` and `.gitattributes` configuration to support source code management and consistent line endings across development environments.

Generated dependencies, build artifacts, private credentials, and sensitive local data should not be committed.

---

## Future Improvements

The following enhancements are proposed as potential future development directions.

### Application Features

- [ ] Expand interactive storytelling capabilities.
- [ ] Introduce additional mini-games.
- [ ] Expand avatar customization options.
- [ ] Improve reading recommendations.
- [ ] Introduce achievements and additional progression features.
- [ ] Enhance book discovery and search functionality.

### User Experience

- [ ] Improve responsive layouts across screen sizes.
- [ ] Enhance accessibility.
- [ ] Add multilingual support.
- [ ] Improve loading states and error feedback.
- [ ] Introduce interactive onboarding.

### Backend and Database

- [ ] Expand API documentation.
- [ ] Introduce additional request validation.
- [ ] Review and optimize database queries.
- [ ] Improve application logging and monitoring.
- [ ] Review authentication and authorization security.

### Testing and Software Quality

- [ ] Expand automated test coverage.
- [ ] Introduce end-to-end testing.
- [ ] Add performance testing.
- [ ] Introduce GitHub Actions for continuous integration.
- [ ] Integrate automated dependency security checks.

### Deployment

- [ ] Improve production deployment documentation.
- [ ] Review HTTPS and reverse proxy configuration.
- [ ] Introduce automated deployment workflows.
- [ ] Configure monitoring and service health checks.
- [ ] Evaluate cloud deployment options.

---

## Technical Skills Demonstrated

The project collectively demonstrates practical software engineering capabilities across several technical domains.

### Full-Stack Development

- React application development.
- TypeScript programming.
- Frontend and backend integration.
- API-based application communication.
- Modular application architecture.
- Component-based development.

### Backend Engineering

- API route organization.
- Application business logic.
- Authentication-related functionality.
- Role-based application design.
- Database integration.
- Image management.

### Database Engineering

- Prisma ORM.
- Relational database modeling.
- Database schema management.
- SQL migrations.
- Database initialization and seed data.
- Application data relationships.

### Frontend Engineering

- Interactive user interfaces.
- Reusable components.
- Application navigation.
- Protected routes.
- Interactive reading interfaces.
- Avatar customization.
- Mini-game development.

### Software Testing

- Automated frontend testing.
- Automated backend testing.
- Vitest configuration.
- Test case organization.
- Quality assurance practices.

### DevOps and Infrastructure

- Docker containerization.
- Docker Compose orchestration.
- Nginx configuration.
- Reverse proxy configuration.
- Environment management.
- Deployment configuration.

### Collaborative Software Development

- Team-based project development.
- Shared codebase management.
- Integration of application modules.
- Cross-functional technical collaboration.
- Version control.
- Technical documentation.
- Collaborative problem-solving.

---

## Acknowledgments

This application was developed through a collaborative team effort.

Acknowledgment is given to all project contributors for their collective work across application development, system integration, testing, and deployment.

The project also utilizes technologies maintained by the open-source software community:

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Node.js](https://nodejs.org/)
- [Prisma](https://www.prisma.io/)
- [Vite](https://vite.dev/)
- [Vitest](https://vitest.dev/)
- [Docker](https://www.docker.com/)
- [Nginx](https://nginx.org/)
- [DiceBear](https://www.dicebear.com/)

---

## License

This repository presents a collaborative software development project.

No additional open-source license is granted through this README.

Use, modification, publication, and redistribution of the source code remain subject to the applicable rights, existing licenses, and permissions of the project contributors.

Third-party libraries, images, and other resources remain subject to their respective licenses.

---

<p align="center">
  <strong>Interactive Reading & Gamification Platform</strong>
</p>

<p align="center">
  Full-Stack Development · Interactive Storytelling · Gamification · Software Engineering
</p>

<p align="center">
  Developed through collaborative teamwork.
</p>
