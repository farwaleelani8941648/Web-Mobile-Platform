
# Cipe Studio – Frontend Application

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Flow](https://img.shields.io/badge/React_Flow-FF0072?style=for-the-badge)
![DiceBear](https://img.shields.io/badge/DiceBear-Avatar_Customization-673AB7?style=for-the-badge)
![BetterAuth](https://img.shields.io/badge/BetterAuth-Authentication-000000?style=for-the-badge)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-729B1B?style=for-the-badge&logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Team Project](https://img.shields.io/badge/Development-Collaborative_Team_Project-555555?style=for-the-badge)

The frontend application of **Cipe Studio**, a full-stack digital platform for interactive Choose Your Own Adventure books, digital publishing, personalized avatars, and gamified reading experiences.

Built with React, TypeScript, React Flow, DiceBear, and BetterAuth, the frontend provides specialized interfaces for Players, Authors, Editors, and Administrators.

Developed as part of a collaborative team project, the application demonstrates modern frontend engineering, interactive graph visualization, custom rich-text editing, component-based architecture, authentication integration, gamification, and automated testing.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Frontend Architecture](#frontend-architecture)
- [Project Structure](#project-structure)
- [User Roles](#user-roles)
- [Interactive Reading Experience](#interactive-reading-experience)
- [Visual Story Tree](#visual-story-tree)
- [Story Integrity Control](#story-integrity-control)
- [Integrated WYSIWYG Editor](#integrated-wysiwyg-editor)
- [Avatar Customization](#avatar-customization)
- [Gamification and Player Progression](#gamification-and-player-progression)
- [Authentication and Protected Routes](#authentication-and-protected-routes)
- [Reusable Components](#reusable-components)
- [Backend API Integration](#backend-api-integration)
- [Installation and Setup](#installation-and-setup)
- [Running the Application](#running-the-application)
- [Building the Application](#building-the-application)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [Docker Integration](#docker-integration)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)
- [Technical Skills Demonstrated](#technical-skills-demonstrated)
- [Team Collaboration](#team-collaboration)
- [Related Documentation](#related-documentation)
- [Acknowledgments](#acknowledgments)
- [License](#license)

---

## Project Overview

Cipe Studio is an interactive digital reading and publishing platform based on the Choose Your Own Adventure storytelling concept.

Unlike traditional linear books, interactive stories allow readers to explore different narrative branches and discover alternative outcomes through their choices.

The frontend provides a unified application environment where players can read books, customize characters, participate in mini-games, and accumulate experience points.

Authors and editors have specialized tools for creating interactive books, managing narrative relationships, organizing collections, and formatting story content.

Administrators have dedicated interfaces for managing users and monitoring book-related activities.

The application combines interactive user interfaces with backend API integration, persistent application data, visual graph-based editing, and gamification.

---

## Project Objectives

- Develop a modular frontend using React and TypeScript.
- Create interactive Choose Your Own Adventure reading experiences.
- Provide specialized interfaces for four distinct user roles.
- Visualize branching narrative structures using React Flow.
- Highlight disconnected story pages through visual integrity controls.
- Implement a custom integrated WYSIWYG text editor.
- Support persistent character customization.
- Integrate DiceBear-based avatar generation.
- Introduce gamification through mini-games and experience points.
- Display player progression through a global leaderboard.
- Integrate authentication and session management.
- Communicate with backend application APIs.
- Support automated frontend testing.
- Integrate the frontend into a containerized deployment architecture.
- Apply collaborative software engineering practices.

---

## Key Features

### Interactive Reading

- Digital book discovery and browsing.
- Choose Your Own Adventure reading experiences.
- Interactive narrative navigation.
- Reading progress tracking.
- Personal reading history.
- Book search functionality.
- Dedicated player library interfaces.

### Visual Story Management

- Interactive story tree visualization.
- Graph-based narrative representation.
- Story page creation and editing.
- Connections between narrative pages.
- Visual representation of branching story paths.
- Page ordering and management.
- Orphaned page identification.

### Integrated Text Editing

- Custom WYSIWYG editor.
- Story text formatting.
- Dialogue formatting.
- Integrated content editing.
- Rich-text editing without an external WYSIWYG library.

### Character Customization

- Personalized character creation.
- Skin customization.
- Hair customization.
- Eye customization.
- Avatar presets.
- Color palettes.
- Persistent character appearance.
- Active avatar selection.
- Avatar badges and traits.

### Gamification

- Experience point accumulation through reading.
- Experience point accumulation through mini-games.
- Game score management.
- Player progression.
- Global leaderboard.
- Interactive gaming interfaces.

### Role-Based Interfaces

- Player dashboard.
- Author book management.
- Editor collection management.
- Administrator dashboard.
- Protected application routes.
- Role-specific navigation.

---

## Technology Stack

### Frontend Technologies

| Technology | Purpose |
|---|---|
| React | Component-based user interface development |
| TypeScript | Typed application programming |
| Vite | Development server and frontend build tooling |
| React Flow | Interactive graph and narrative tree visualization |
| DiceBear | Avatar generation and customization |
| BetterAuth SDK | Client-side authentication and session management |
| CSS | Application styling and visual presentation |
| Vitest | Automated frontend testing |
| ESLint | Static code analysis and code quality |
| npm | Package and dependency management |

### Backend Integration

| Technology | Purpose |
|---|---|
| HonoJS | Backend API services |
| BetterAuth | Authentication and session management |
| Prisma ORM | Backend database access |
| PostgreSQL | Persistent relational data storage |
| HTTP APIs | Communication between frontend and backend |

### Infrastructure

| Technology | Purpose |
|---|---|
| Docker | Frontend containerization |
| Docker Compose | Multi-service application deployment |
| Nginx | Web serving and reverse proxy |
| HTTPS | Encrypted application communication |
| Git | Source code version control |

Exact dependency versions are maintained in `package.json` and `package-lock.json`.

---

## Frontend Architecture

The following conceptual architecture illustrates the main frontend components and their relationships.

```mermaid
flowchart TD
    U[Application Users] --> A[React Application]

    A --> N[Navigation and Protected Routes]
    A --> H[Authentication Hooks]
    A --> C[Reusable Components]

    N --> P[Player Interface]
    N --> AU[Author Interface]
    N --> E[Editor Interface]
    N --> AD[Administrator Interface]

    P --> R[Interactive Book Reader]
    P --> AV[Avatar Customization]
    P --> G[Mini Games]
    P --> L[Leaderboard]

    AU --> T[React Flow Story Tree]
    AU --> W[Custom WYSIWYG Editor]

    E --> CM[Collection Management]
    AD --> UM[User Management]

    AV --> D[DiceBear]

    H --> B[BetterAuth Client]

    R --> API[Backend API]
    AV --> API
    G --> API
    L --> API
    T --> API
    W --> API
    CM --> API
    UM --> API
    B --> API

    API --> DB[(PostgreSQL Database)]
```

### Presentation Layer

The presentation layer provides user-facing application pages, visual components, navigation, dashboards, reading interfaces, and content editing tools.

### Component Layer

Reusable React components support application functionality such as navigation, avatar badges, protected routes, and mini-games.

### Application Logic Layer

Frontend application logic handles interactive user actions, graph visualization, character customization, reading-related operations, and game interactions.

### Authentication Layer

BetterAuth client integration and authentication hooks support session management and protected application navigation.

### Service Integration Layer

Frontend service modules coordinate communication with backend APIs for application data, authentication, avatars, traits, and player progression.

---

## Project Structure

The following structure highlights the main frontend directories and selected application files.

```text
frontend/
│
├── public/
│   └── logo.svg
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── games/
│   │   │   ├── MemoryGame.tsx
│   │   │   ├── SnakeGame.tsx
│   │   │   └── TicTacToeGame.tsx
│   │   │
│   │   ├── ActiveAvatarBadge.tsx
│   │   ├── AvatarBadge.tsx
│   │   ├── Navbar.tsx
│   │   ├── AdminRoute.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── ProtectedRouteAuthor.tsx
│   │   └── ProtectedRouteEditor.tsx
│   │
│   ├── hooks/
│   │   └── useAuth.ts
│   │
│   ├── lib/
│   │   ├── apiConfig.ts
│   │   ├── auth-client.ts
│   │   ├── avatarPalettes.ts
│   │   ├── avatarPresets.ts
│   │   ├── avatarService.ts
│   │   ├── avatarVariantMaps.ts
│   │   ├── dicebearAdapter.ts
│   │   └── traitsService.ts
│   │
│   ├── pages/
│   │   ├── Books/
│   │   │   ├── bookCreation.tsx
│   │   │   ├── bookEdit.tsx
│   │   │   ├── bookTreeView.tsx
│   │   │   └── booksPanel.tsx
│   │   │
│   │   ├── Editor/
│   │   │   ├── EditCollection.tsx
│   │   │   ├── EditorBooksPanel.tsx
│   │   │   ├── EditorPanel.tsx
│   │   │   ├── bookTreeViewEditor.tsx
│   │   │   └── collectionCreation.tsx
│   │   │
│   │   ├── player/
│   │   │   ├── AvatarCreator.tsx
│   │   │   ├── PlayerSearchBooks.tsx
│   │   │   └── ladderXpPage.tsx
│   │   │
│   │   ├── BookActivity.tsx
│   │   ├── BookReader.tsx
│   │   ├── BooksList.tsx
│   │   ├── MyReadings.tsx
│   │   ├── adminBookActivity.tsx
│   │   ├── adminDashboard.tsx
│   │   ├── adminUserManagement.tsx
│   │   ├── dashboard.tsx
│   │   ├── home.tsx
│   │   └── player.tsx
│   │
│   ├── tests/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── setup.ts
│   │   └── README.md
│   │
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── tsconfig.test.json
├── vite.config.ts
├── vitest.config.ts
└── README.md
```

### Directory Responsibilities

| Directory or File | Responsibility |
|---|---|
| `src/components/` | Reusable application components |
| `src/components/games/` | Interactive mini-game implementations |
| `src/hooks/` | Reusable React hooks |
| `src/lib/` | API configuration and application service modules |
| `src/pages/` | Application screens and role-specific interfaces |
| `src/pages/Books/` | Author book management interfaces |
| `src/pages/Editor/` | Editorial and collection management |
| `src/pages/player/` | Player customization and progression interfaces |
| `src/tests/` | Automated frontend tests |
| `src/App.tsx` | Main application component |
| `src/main.tsx` | Frontend application entry point |
| `vite.config.ts` | Frontend build configuration |
| `vitest.config.ts` | Automated testing configuration |

---

## User Roles

The platform provides specialized interfaces for four distinct application user roles.

| Role | Main Responsibilities |
|---|---|
| Player / Reader | Discover books, explore stories, customize avatars, play games, and accumulate XP |
| Author | Create books, edit story content, and manage narrative branches |
| Editor | Organize collections, manage editorial content, and coordinate authors |
| Administrator | Manage application users and monitor book-related activities |

### Player / Reader Interface

The player interface supports:

- Digital book discovery.
- Interactive reading.
- Reading history.
- Character creation.
- Avatar customization.
- Mini-games.
- Experience point progression.
- Global leaderboard access.

### Author Interface

The author interface provides tools for:

- Creating interactive books.
- Editing book information.
- Creating and editing story pages.
- Formatting narrative content.
- Connecting story pages.
- Visualizing branching narratives.
- Identifying orphaned pages.

### Editor Interface

The editor interface supports:

- Collection creation.
- Collection modification.
- Book organization.
- Editorial book management.
- Story tree visualization.
- Author coordination.

### Administrator Interface

The administrator interface provides functionality related to:

- User account management.
- Administrative dashboards.
- Book activity monitoring.
- Application management.

---

## Interactive Reading Experience

Cipe Studio uses the Choose Your Own Adventure concept to provide interactive reading experiences.

Readers navigate through interconnected story pages rather than following an exclusively linear narrative.

Each narrative branch can lead to different pages and alternative story outcomes.

### Reading Features

- Browse available books.
- Search for interactive stories.
- Open books in the reading interface.
- Explore connected narrative pages.
- Track reading progression.
- Access personal reading history.
- Accumulate experience points through reading activities.

### Conceptual Reading Workflow

```mermaid
flowchart TD
    A[Player Dashboard] --> B[Browse Digital Library]
    B --> C[Select Interactive Book]
    C --> D[Open Story Start Page]

    D --> E{Choose Story Direction}

    E --> F[Narrative Branch A]
    E --> G[Narrative Branch B]

    F --> H[Continue Reading]
    G --> I[Alternative Reading Path]

    H --> J[Story Outcome A]
    I --> K[Story Outcome B]

    J --> L[Reading Progress]
    K --> L

    L --> M[Player Progression]
```

This diagram illustrates a possible interactive reading experience rather than a specific story implementation.

### Related Source Files

```text
src/pages/BookReader.tsx
src/pages/BooksList.tsx
src/pages/MyReadings.tsx
src/pages/player/PlayerSearchBooks.tsx
```

---

## Visual Story Tree

One of the main technical features of the frontend is its interactive narrative visualization system based on React Flow.

The visual story tree represents interactive books as graph structures consisting of story pages and connections.

### Graph Representation

| Graph Element | Application Meaning |
|---|---|
| Node | Individual story page |
| Edge | Connection between story pages |
| Start Node | Narrative entry point |
| Branch | Alternative story direction |
| Ending Node | Possible narrative outcome |
| Orphaned Node | Disconnected or unreachable story page |

### Conceptual Narrative Graph

```mermaid
flowchart TD
    A[Start Page] --> B[Introduction]

    B --> C[Choice A]
    B --> D[Choice B]

    C --> E[Story Page 4]
    C --> F[Story Page 5]

    D --> G[Story Page 6]

    E --> H[Ending A]
    F --> I[Ending B]
    G --> J[Ending C]
```

### React Flow Integration

React Flow provides the foundation for visualizing narrative relationships through interactive graph components.

The graph-based interface helps authors and editors understand how individual pages connect within a story.

### Story Tree Features

- Visualization of story pages as nodes.
- Visualization of connections as edges.
- Representation of alternative narrative branches.
- Visual organization of story relationships.
- Identification of disconnected pages.
- Author and editor story visualization interfaces.

### Related Source Files

```text
src/pages/Books/bookTreeView.tsx
src/pages/Editor/bookTreeViewEditor.tsx
```

### Technical Benefits

- Improved visualization of complex story structures.
- Easier identification of disconnected narrative pages.
- Better understanding of branching relationships.
- Support for non-linear storytelling.
- Improved content management workflows.

---

## Story Integrity Control

The frontend includes visual integrity controls designed to help authors identify disconnected story pages.

Orphaned pages are highlighted in red within the visual story structure.

This provides immediate visual feedback when reviewing interactive narratives.

### Conceptual Integrity Visualization

```mermaid
flowchart TD
    A[Start Page] --> B[Connected Page]
    A --> C[Connected Page]

    B --> D[Ending A]
    C --> E[Ending B]

    F[Orphaned Page]

    style F fill:#FDE8E7,stroke:#DC2626,color:#991B1B
```

### Integrity Control Objectives

- Identify disconnected pages.
- Highlight potential narrative structure problems.
- Provide visual feedback to authors and editors.
- Support story structure correction.
- Improve interactive book consistency.

### Frontend and Backend Validation

The frontend provides visual indicators for story integrity.

The backend implements Breadth-First Search (BFS) to verify structural playability requirements, including:

- Exactly one start page.
- Reachability of all story pages from the start page.

These two application layers support complementary aspects of interactive story validation.

```mermaid
flowchart TD
    A[Author Creates Story Structure] --> B[Visual Story Tree]

    B --> C[Visual Integrity Feedback]
    C --> D[Review and Correct Connections]

    D --> E[Backend Structural Validation]
    E --> F[BFS Reachability Check]

    F --> G{Structure Valid?}

    G -->|Yes| H[Structural Validation Successful]
    G -->|No| I[Review Story Structure]

    I --> D
```

The exact communication between visual indicators and backend validation depends on the application implementation.

---

## Integrated WYSIWYG Editor

The frontend includes a custom integrated WYSIWYG editor for interactive story content.

WYSIWYG stands for What You See Is What You Get.

The editor allows authors to format narrative text and dialogues directly within the application without relying on an external WYSIWYG editing library.

### Editor Features

- Integrated story content editing.
- Text formatting.
- Dialogue formatting.
- Narrative content creation.
- Modification of existing story content.
- Visual editing within the book management interface.

### Conceptual Editing Workflow

```mermaid
flowchart LR
    A[Author] --> B[Book Editing Interface]
    B --> C[Custom WYSIWYG Editor]
    C --> D[Formatted Story Content]
    D --> E[Backend API]
    E --> F[(Database)]
```

### Technical Benefits

- Reduced reliance on external rich-text editor libraries.
- Integrated content editing experience.
- Greater control over editor behavior.
- Support for interactive story creation.
- Custom application-specific editing functionality.

### Related Source File

```text
src/pages/Books/bookEdit.tsx
```

The exact supported formatting operations and content representation are defined by the source implementation.

---

## Avatar Customization

The avatar customization system allows players to personalize their hero's appearance.

DiceBear provides the avatar generation foundation, while application-specific modules manage customization parameters, presets, palettes, and traits.

### Character Customization Features

| Feature | Description |
|---|---|
| Skin | Customize character skin appearance |
| Hair | Customize character hair appearance |
| Eyes | Customize character eye appearance |
| Color Palettes | Select supported appearance colors |
| Presets | Use predefined avatar configurations |
| Traits | Manage character-related attributes |
| Active Avatar | Select the avatar used within the application |
| Persistence | Preserve character appearance between sessions |

### Conceptual Avatar Workflow

```mermaid
flowchart TD
    A[Player] --> B[Avatar Creator]

    B --> C[Skin Configuration]
    B --> D[Hair Configuration]
    B --> E[Eye Configuration]
    B --> F[Color Palettes]
    B --> G[Avatar Presets]

    C --> H[Avatar Configuration]
    D --> H
    E --> H
    F --> H
    G --> H

    H --> I[DiceBear Integration]
    I --> J[Generated Avatar]

    J --> K[Avatar Service]
    K --> L[Backend API]
    L --> M[(Persistent Data)]

    M --> N[Player Avatar Display]
```

### Avatar Service Modules

| Module | Responsibility |
|---|---|
| `avatarPalettes.ts` | Avatar color palette definitions |
| `avatarPresets.ts` | Predefined avatar configurations |
| `avatarService.ts` | Avatar-related application operations |
| `avatarVariantMaps.ts` | Avatar appearance variant mappings |
| `dicebearAdapter.ts` | DiceBear integration |
| `traitsService.ts` | Character trait-related operations |

### Related Source Files

```text
src/pages/player/AvatarCreator.tsx
src/components/AvatarBadge.tsx
src/components/ActiveAvatarBadge.tsx
src/lib/avatarPalettes.ts
src/lib/avatarPresets.ts
src/lib/avatarService.ts
src/lib/avatarVariantMaps.ts
src/lib/dicebearAdapter.ts
src/lib/traitsService.ts
```

### Character Persistence

Character appearance parameters are designed to remain associated with the player's application data.

The frontend communicates with backend services to support persistent character customization.

---

## Gamification and Player Progression

The application combines interactive reading with gamification features designed to encourage player engagement.

Players accumulate experience points through reading activities and mini-games.

Progression contributes to a global leaderboard.

### Available Mini-Games

| Game | Description |
|---|---|
| Memory Game | Memory-based matching challenge |
| Snake | Classic movement-based arcade game |
| Tic-Tac-Toe | Grid-based strategy game |

### Mini-Game Components

```text
src/components/games/
├── MemoryGame.tsx
├── SnakeGame.tsx
└── TicTacToeGame.tsx
```

### Experience Point System

The progression system supports:

- Experience point accumulation through reading.
- Experience point accumulation through mini-games.
- Player score management.
- Progression tracking.
- Global player rankings.

### Conceptual Progression Workflow

```mermaid
flowchart TD
    A[Player Dashboard] --> B[Interactive Reading]
    A --> C[Mini Games]

    C --> D[Memory Game]
    C --> E[Snake]
    C --> F[Tic Tac Toe]

    B --> G[Reading Activity]
    D --> H[Game Result]
    E --> H
    F --> H

    G --> I[Experience Points]
    H --> I

    I --> J[Player Progression]
    J --> K[Global Leaderboard]
```

Exact experience point calculations and reward rules depend on the application implementation.

### Leaderboard

The leaderboard provides an interface for viewing player rankings and experience point progression.

Related source file:

```text
src/pages/player/ladderXpPage.tsx
```

---

## Authentication and Protected Routes

The frontend integrates the BetterAuth SDK for client-side authentication and session management.

Authentication hooks and protected route components support role-specific application navigation.

### Authentication Features

- Client-side session management.
- Authentication state management.
- Protected application routes.
- Role-specific navigation.
- Integration with backend authentication services.
- User identity-related application state.

### Authentication Modules

```text
src/lib/auth-client.ts
src/hooks/useAuth.ts
```

### Protected Route Components

| Component | Responsibility |
|---|---|
| `ProtectedRoute.tsx` | General authenticated route protection |
| `AdminRoute.tsx` | Administrator route protection |
| `ProtectedRouteAuthor.tsx` | Author route protection |
| `ProtectedRouteEditor.tsx` | Editor route protection |

### Conceptual Authentication Workflow

```mermaid
flowchart TD
    A[User Login] --> B[BetterAuth Client]

    B --> C[Backend Authentication]
    C --> D{Valid Session?}

    D -->|No| E[Restrict Access]
    D -->|Yes| F[Authentication State]

    F --> G{User Role}

    G --> H[Player Interface]
    G --> I[Author Interface]
    G --> J[Editor Interface]
    G --> K[Administrator Interface]
```

Frontend route protection supports user navigation but does not replace server-side authorization.

Sensitive backend operations must independently verify user permissions.

---

## Reusable Components

The frontend follows a component-based application structure.

Reusable components help separate responsibilities and reduce duplication across application pages.

### Navigation Components

```text
src/components/Navbar.tsx
```

Responsibilities:

- Application navigation.
- Access to application sections.
- User-facing navigation controls.

### Avatar Components

```text
src/components/AvatarBadge.tsx
src/components/ActiveAvatarBadge.tsx
```

Responsibilities:

- Avatar visualization.
- Active avatar indicators.
- Reusable character presentation.

### Game Components

```text
src/components/games/
```

Responsibilities:

- Mini-game interfaces.
- Game interaction logic.
- Game-related application state.

### Route Components

```text
src/components/ProtectedRoute.tsx
src/components/AdminRoute.tsx
src/components/ProtectedRouteAuthor.tsx
src/components/ProtectedRouteEditor.tsx
```

Responsibilities:

- Authentication-aware navigation.
- Role-specific interface access.
- Protected application page rendering.

### Component-Based Architecture Benefits

- Separation of concerns.
- Reusable application functionality.
- Improved code organization.
- Easier component maintenance.
- Support for isolated testing.
- Improved collaboration across a shared codebase.

---

## Backend API Integration

The frontend communicates with backend application services through HTTP APIs.

API-related configuration and service modules are maintained within the frontend library directory.

### API Configuration

```text
src/lib/apiConfig.ts
```

### Service Integration Areas

| Service Area | Functionality |
|---|---|
| Authentication | Login and session-related operations |
| Books | Book discovery, creation, and management |
| Story Pages | Story content and narrative connections |
| Collections | Collection creation and editorial management |
| Reading | Reading progress and personal library |
| Avatars | Character customization and persistence |
| Traits | Character-related attributes |
| Gamification | Game scores and experience point progression |
| Leaderboards | Player ranking information |
| Administration | User management and book activity monitoring |

### Conceptual API Communication

```mermaid
flowchart LR
    A[React Component] --> B[Frontend Service]
    B --> C[API Configuration]
    C --> D[HonoJS Backend]

    D --> E[Application Logic]
    E --> F[Prisma ORM]
    F --> G[(PostgreSQL)]

    G --> F
    F --> E
    E --> D
    D --> B
    B --> H[Updated User Interface]
```

The exact API endpoints, request formats, and response schemas are defined in the frontend service modules and backend route handlers.

---

## Installation and Setup

### Prerequisites

Before running the frontend, ensure that the following tools are installed:

- Node.js
- npm
- Git
- A modern web browser
- A running backend application for API-dependent features

Recommended development environment:

- Visual Studio Code
- Browser developer tools
- React Developer Tools

### 1. Navigate to the Frontend Directory

After cloning the main project repository:

```bash
cd frontend
```

### 2. Install Dependencies

Install the application dependencies:

```bash
npm install
```

Alternatively, use the existing lock file for reproducible dependency installation:

```bash
npm ci
```

### Core Frontend Dependencies

| Package | Purpose |
|---|---|
| `react` | Main frontend framework |
| `react-dom` | React DOM rendering |
| `better-auth` | Client-side authentication integration |
| `reactflow` | Interactive graph visualization |
| `@dicebear/core` | Avatar generation foundation |
| `@dicebear/collection` | Avatar style collection |

The complete dependency list is maintained in `package.json`.

### 3. Configure Backend Connectivity

Review the frontend API configuration:

```text
src/lib/apiConfig.ts
```

Review authentication-related configuration:

```text
src/lib/auth-client.ts
```

Ensure that the frontend points to the correct backend application address.

Environment-specific settings should be configured according to the existing application and deployment configuration.

### 4. Prepare the Backend

The complete application requires its backend services and database.

Refer to:

- [Backend Setup Guide](../backend/README.md)
- [Deployment Guide](../deployment/README.md)

---

## Running the Application

From the frontend directory, execute:

```bash
npm run dev
```

The Vite development server starts using the project's configured settings.

The default Vite development address is typically:

```text
http://localhost:5173
```

The actual listening address and port are displayed in the terminal and may differ according to the project configuration.

### Development Workflow

```mermaid
flowchart TD
    A[Install Dependencies] --> B[Configure Backend Connectivity]
    B --> C[Start Backend Services]
    C --> D[Start Frontend Development Server]
    D --> E[Open Application in Browser]
    E --> F[Develop and Test Features]
```

Ensure that:

- Frontend dependencies are installed.
- The backend service is running.
- Required environment variables are configured.
- The database is available.
- API and authentication configuration are correct.

---

## Building the Application

Vite provides frontend build and development tooling.

Review the available project scripts:

```bash
npm run
```

### Production Build

If the build script is configured in `package.json`:

```bash
npm run build
```

This typically generates optimized frontend build assets in the `dist/` directory.

### Preview the Production Build

If the preview script is available:

```bash
npm run preview
```

### Code Quality Analysis

If the lint script is configured:

```bash
npm run lint
```

The ESLint configuration is maintained in:

```text
eslint.config.js
```

Exact build, preview, and lint behavior depends on the scripts defined in `package.json`.

---

## Testing and Quality Assurance

The frontend includes automated tests organized around application components and pages.

Vitest provides the frontend testing framework.

### Testing Structure

```text
src/tests/
│
├── components/
│   └── games/
│       ├── MemoryGame.test.tsx
│       ├── SnakeGame.test.tsx
│       └── TicTacToeGame.test.tsx
│
├── pages/
│   ├── Editor/
│   ├── books/
│   ├── other/
│   └── player/
│
├── setup.ts
└── README.md
```

### Test Coverage Areas

| Module | Testing Scope |
|---|---|
| Memory Game | Game component behavior |
| Snake Game | Game interactions |
| Tic-Tac-Toe | Game functionality |
| Book Creation | Book creation interface |
| Book Editing | Book editing functionality |
| Story Tree | Visual story management |
| Book Management | Book management interfaces |
| Collection Management | Collection creation and editing |
| Editor Dashboard | Editorial application interfaces |
| Book Listing | Book browsing interface |
| Book Reader | Interactive reading interface |
| Player Leaderboard | Ranking interface |
| Application Dashboard | User-facing dashboard |
| Home Page | Main application interface |

### Run Frontend Tests

From the frontend directory:

```bash
npx vitest run
```

### Run Tests in Watch Mode

```bash
npx vitest
```

### Generate a Coverage Report

If the required coverage provider is configured:

```bash
npx vitest run --coverage
```

### Testing Configuration

```text
vitest.config.ts
src/tests/setup.ts
tsconfig.test.json
```

For additional testing information, refer to the [Frontend Testing Documentation](src/tests/README.md).

The presence of automated test files does not establish that all tests currently pass.

Execute the complete test suite in a properly configured development environment to verify its status.

---

## Docker Integration

The frontend is integrated into the project's containerized deployment architecture.

Docker provides frontend containerization, while Nginx supports web serving and reverse proxy configuration.

### Related Deployment Resources

```text
deployment/
├── Dockerfile.frontend
├── frontend-entrypoint.sh
├── Dockerfile.nginx-proxy
├── docker-compose.yml
├── nginx.conf
├── nginx-reverse-proxy.conf
└── env.example
```

### Conceptual Deployment Architecture

```mermaid
flowchart TD
    A[Web Browser] --> B[HTTPS Connection]
    B --> C[Nginx Reverse Proxy]

    C --> D[Frontend Container]
    C --> E[Backend Container]

    D --> F[React Application Assets]
    E --> G[HonoJS API]

    G --> H[(PostgreSQL Database)]
```

### Deployment Responsibilities

- Frontend build preparation.
- Frontend container configuration.
- Application environment configuration.
- Web application serving.
- Reverse proxy integration.
- HTTPS application access.
- Frontend and backend service connectivity.

For complete deployment instructions, refer to the [Deployment and Infrastructure Guide](../deployment/README.md).

---

## Security Considerations

The frontend includes authentication integration and protected application routes.

Before exposing the application publicly, the following areas should be reviewed:

### Authentication and Authorization

- Session handling.
- Authentication state management.
- Protected route behavior.
- Role-specific access controls.
- Backend authorization enforcement.

### Content Security

- Sanitization of user-generated story content.
- Safe rendering of rich-text content.
- Cross-site scripting prevention.
- Input validation.
- Safe handling of uploaded images.

### API Communication

- HTTPS communication.
- Safe handling of API responses.
- Appropriate error handling.
- Authentication configuration.
- Cross-origin request configuration.

### Environment Security

Frontend application bundles are accessible to users.

Sensitive values must never be embedded in client-side application code or publicly exposed frontend environment variables.

Examples include:

- Database passwords.
- Authentication secrets.
- Private API keys.
- Container registry tokens.
- Private infrastructure credentials.

### Dependency Management

- Review third-party dependencies.
- Keep supported dependencies updated.
- Evaluate reported security vulnerabilities.
- Maintain reproducible dependency installation.
- Review dependency licenses.

Frontend validation and route protection must be complemented by independent backend security controls.

---

## Future Improvements

The following enhancements are proposed as potential future development directions.

### User Interface and Experience

- [ ] Improve responsive layouts across desktop and mobile devices.
- [ ] Expand accessibility support.
- [ ] Improve keyboard navigation.
- [ ] Introduce multilingual support.
- [ ] Enhance loading states and error feedback.
- [ ] Introduce interactive user onboarding.

### Interactive Storytelling

- [ ] Expand visual story editing capabilities.
- [ ] Improve graph navigation for large narratives.
- [ ] Introduce detailed story validation feedback.
- [ ] Add advanced narrative search and filtering.
- [ ] Improve visualization of complex story relationships.
- [ ] Introduce additional reading experience options.

### WYSIWYG Editor

- [ ] Expand available text formatting tools.
- [ ] Evaluate undo and redo capabilities.
- [ ] Improve keyboard shortcuts.
- [ ] Enhance accessibility of editing controls.
- [ ] Review rich-text content sanitization.
- [ ] Evaluate automatic draft saving.

### Avatar Customization

- [ ] Expand character appearance options.
- [ ] Introduce additional avatar presets.
- [ ] Enhance customization preview functionality.
- [ ] Expand supported color palettes.
- [ ] Introduce additional character-related progression features.

### Gamification

- [ ] Introduce additional mini-games.
- [ ] Add achievement systems.
- [ ] Introduce reading milestones.
- [ ] Expand leaderboard filtering.
- [ ] Improve player progression visualization.

### Testing and Software Quality

- [ ] Expand automated component testing.
- [ ] Introduce end-to-end testing.
- [ ] Add accessibility testing.
- [ ] Introduce frontend performance testing.
- [ ] Integrate GitHub Actions for continuous integration.
- [ ] Introduce automated dependency security checks.

### Performance

- [ ] Evaluate component rendering performance.
- [ ] Optimize large narrative graph visualization.
- [ ] Improve frontend asset loading.
- [ ] Evaluate code splitting and lazy loading.
- [ ] Review application bundle size.

These items describe proposed enhancements and are not presented as completed features.

---

## Technical Skills Demonstrated

The frontend collectively demonstrates practical software engineering capabilities across several technical domains.

### Frontend Engineering

- React application development.
- TypeScript programming.
- Component-based architecture.
- Reusable UI component development.
- Application state management.
- Custom React hooks.
- Application navigation.
- Role-specific interfaces.
- Frontend service integration.

### Graph Visualization

- React Flow integration.
- Interactive graph visualization.
- Directed graph representation.
- Node and edge relationships.
- Branching narrative visualization.
- Visual integrity feedback.
- Story structure management.

### Custom Editor Development

- Integrated WYSIWYG editing.
- Custom text formatting functionality.
- Interactive content editing.
- Dialogue formatting.
- Application-specific editor development.
- Reduced reliance on external editor libraries.

### Avatar and Character Systems

- DiceBear integration.
- Avatar configuration.
- Character appearance customization.
- Color palette management.
- Avatar preset management.
- Persistent character customization.
- Reusable avatar components.

### Gamification

- Interactive mini-game development.
- Experience point progression.
- Game score integration.
- Player ranking interfaces.
- Leaderboard visualization.
- Interactive user engagement.

### Authentication Integration

- BetterAuth SDK integration.
- Client-side session management.
- Authentication hooks.
- Protected application routes.
- Role-specific navigation.
- Backend authentication communication.

### Software Testing

- Vitest-based automated testing.
- Component testing.
- Application page testing.
- Test case organization.
- Interactive functionality testing.
- Code quality analysis.

### Full-Stack Integration

- Frontend and backend communication.
- HTTP API integration.
- Persistent application data.
- Authentication service integration.
- Database-backed application features.
- Environment-specific configuration.

### DevOps Integration

- Vite build tooling.
- Frontend containerization.
- Docker deployment integration.
- Nginx web serving.
- HTTPS application access.
- Multi-service application architecture.

---

## Team Collaboration

The Cipe Studio frontend was developed as part of a collaborative software engineering project.

The complete platform represents the collective effort of a development team working across frontend development, backend services, database management, interactive storytelling, gamification, testing, and deployment.

### Collaborative Development Areas

| Area | Scope |
|---|---|
| Frontend Development | React interfaces and reusable components |
| Interactive Storytelling | Book reader and branching narrative experiences |
| Graph Visualization | React Flow story tree and integrity indicators |
| Content Editing | Integrated WYSIWYG story editor |
| Avatar Customization | DiceBear integration and persistent character appearance |
| Gamification | Mini-games, experience points, and leaderboard |
| Authentication | BetterAuth integration and protected navigation |
| API Integration | Communication between frontend and backend |
| Quality Assurance | Automated frontend testing |
| Infrastructure | Frontend containerization and deployment |

### Collaborative Engineering Practices

The project illustrates the importance of:

- Shared source code management.
- Modular application development.
- Separation of technical responsibilities.
- Integration of application components.
- Coordination between frontend and backend services.
- Collaborative testing.
- Technical documentation.
- Collective problem-solving.

The functionality documented in this repository represents shared project work rather than the exclusive contribution of an individual developer.

---

## Related Documentation

- [Main Project Documentation](../README.md)
- [Backend Documentation](../backend/README.md)
- [Deployment and Infrastructure Guide](../deployment/README.md)
- [Frontend Testing Documentation](src/tests/README.md)
- [Backend Test Summary](../backend/tests/TEST_SUMMARY.md)
- [Backend Coverage Guide](../backend/COVERAGE_GUIDE.md)

### Application Configuration

- [Package Configuration](package.json)
- [Vite Configuration](vite.config.ts)
- [Vitest Configuration](vitest.config.ts)
- [ESLint Configuration](eslint.config.js)
- [TypeScript Configuration](tsconfig.json)

---

## Acknowledgments

Cipe Studio was developed through a collaborative team effort.

Acknowledgment is given to all project contributors for their collective work in application development, interactive storytelling, frontend and backend integration, gamification, testing, and deployment.

The frontend utilizes technologies and resources maintained by the open-source software community.

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [React Flow](https://reactflow.dev/)
- [DiceBear](https://www.dicebear.com/)
- [BetterAuth](https://www.better-auth.com/)
- [Vitest](https://vitest.dev/)
- [ESLint](https://eslint.org/)
- [Docker](https://www.docker.com/)
- [Nginx](https://nginx.org/)

---

## License

This repository contains the frontend component of a collaborative software development project.

No additional open-source license is granted through this README.

Use, modification, publication, and redistribution of the source code remain subject to the applicable rights, existing licenses, and permissions of the project contributors.

Third-party libraries, images, avatar collections, and other resources remain subject to their respective licenses.

---

<p align="center">
  <strong>Cipe Studio – Frontend Application</strong>
</p>

<p align="center">
  React · TypeScript · React Flow · DiceBear · BetterAuth
</p>

<p align="center">
  Interactive Storytelling · Avatar Customization · Gamification
</p>

<p align="center">
  Developed through collaborative teamwork.
</p>
