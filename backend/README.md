# Backend README - Cipe Studio

## Introduction
The backend is built with HonoJS to manage interactive story logic, user progression, and data security.It supports four distinct user roles with specific API permissions.

## Features and Logic
Authentication and Persistence: BetterAuth manages session tokens valid for one week.
Playability Validation: A Breadth-First Search (BFS) algorithm checks if every page is reachable and if exactly one start page exists.
Database Transactions: Prisma ORM handles structured data and activity logs for each book.
Automated Indexing: Sequential page numbering based on the logical discovery of nodes.

## Technologies
HonoJS: Backend framework.
Prisma: ORM for database management.
BetterAuth Engine: For authentication logic.

## Installation
You must install the following libraries:
* hono
* better-auth
* prisma
* @prisma/client

To install the dependencies:
npm install

To synchronize your database:
npx prisma generate
npx prisma db push

To start the development server:
npm run dev