# Frontend README - Cipe Studio

## Introduction
Cipe Studio is a digital platform for interactive "Choose Your Own Adventure" books.This frontend application is built using React and provides specialized interfaces for Players, Authors, Editors, and Administrators
## Core Features
Character persistency and customization: Players can define hero appearance parameters such as skin, hair, and eyes.
Visual story tree: An interactive editor based on React Flow to visualize narrative branches.
Integrity control: The system highlights orphaned pages in red to ensure story coherence.
Integrated WYSIWYG editor: Allows authors to format story text and dialogues without external libraries.
Progression system: Experience points (XP) are accumulated through reading and mini-games, contributing to a global leaderboard.

## Technologies
React: Main frontend framework.
React Flow: For tree structure visualization.
Dicebear: Used for the avatar customization module.
BetterAuth SDK: For client-side session management.

## Installation
You must install the following libraries:
* better-auth
* reactflow
* @dicebear/core
* @dicebear/collection

To install the dependencies:
npm install

To start the development server:
npm run dev
