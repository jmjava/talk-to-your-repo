# Talk to Your Repo

A project that reuses the Embabel Hub frontend to enable "talk to docs" functionality for your codebase.

## Overview

This project integrates with Embabel Hub's frontend, redirecting it to work with your codebase repository instead of documentation. Users can ask questions about your codebase in natural language, and the system will use RAG (Retrieval-Augmented Generation) to provide contextually relevant answers.

## Features

- **Codebase-aware chat**: Ask questions about your code using natural language
- **Semantic search**: Find relevant code sections using vector embeddings
- **Reference citations**: Answers include references to the actual code locations
- **Embabel Hub integration**: Reuses the proven Embabel Hub frontend interface

## Architecture

The application consists of:

1. **Frontend**: Reused Embabel Hub frontend (configured to point to this backend)
2. **Backend**: API service that connects to your codebase
3. **Indexing**: Service to process and index your codebase for semantic search
4. **Configuration**: Settings to specify which codebase to use

## Setup

### Prerequisites

- Node.js (for frontend)
- Java/Kotlin (for Embabel backend integration)
- Access to Embabel Hub frontend codebase

### Installation

```bash
# Clone this repository
git clone <repository-url>
cd talk-to-your-repo

# Install dependencies
npm install  # or yarn install

# Configure your codebase path
cp config.example.yaml config.yaml
# Edit config.yaml to point to your codebase
```

### Configuration

Edit `config.yaml` to specify:

- **Codebase path**: Location of your source code repository
- **Indexing settings**: How to process and index your code
- **API endpoints**: Connection to Embabel backend services
- **Frontend integration**: How to connect to Embabel Hub frontend

## Usage

1. Start the indexing service to process your codebase
2. Start the API backend
3. Point Embabel Hub frontend to this backend
4. Open the frontend and start asking questions about your code

## Development

```bash
# Start development servers
npm run dev

# Build for production
npm run build
```

## License

[Add your license here]
