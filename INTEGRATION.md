# Integration Guide: Embabel Hub Frontend

This document explains how to integrate this project with Embabel Hub's frontend to enable "talk to docs" functionality for your codebase.

## Overview

Embabel Hub provides a frontend interface for interacting with documentation. This project adapts that frontend to work with your codebase instead, using the same RAG (Retrieval-Augmented Generation) capabilities that power "talk to docs" in Embabel Guide.

## Integration Approaches

### Option 1: Embed as Backend Service

If you have access to the Embabel Hub frontend codebase:

1. **Clone or reference Embabel Hub frontend**:
   ```bash
   git clone <embabel-hub-frontend-repo> ../embabel-hub-frontend
   ```

2. **Configure frontend to point to this backend**:
   - Update the frontend's API endpoint configuration
   - Point it to `http://localhost:8080/api/v1/chat`

3. **Use the same API contract**:
   - This backend implements the same API endpoints expected by Embabel Hub
   - Chat endpoint: `POST /api/v1/chat`
   - Search endpoint: `POST /api/v1/search`

### Option 2: Standalone with API Proxy

If the Embabel Hub frontend is hosted separately:

1. **Set up API proxy** in your configuration:
   ```yaml
   embabel_hub:
     frontend_url: "https://hub.embabel.com"
     api:
       base_url: "http://your-backend:8080"
   ```

2. **Configure CORS** to allow the frontend to connect

3. **Use reverse proxy** if needed to match the expected API format

## Embabel Backend Integration

To enable the actual RAG functionality, you'll need to integrate with Embabel's backend services:

### Required Components

1. **Codebase Indexing Service**
   - Process your codebase files
   - Create embeddings using Embabel's embedding models
   - Store in a vector database (compatible with Embabel's search operations)

2. **Search Operations**
   - Implement semantic search using `SearchOperations` from Embabel
   - Support vector search, text search, and hybrid search
   - Enable result expansion and chunking

3. **Reference Provider**
   - Convert code chunks to `LlmReference` format
   - Include metadata: file path, line numbers, function/class names
   - Support the same reference expansion as Embabel Guide

### Implementation Notes

The backend should use Embabel's agent framework:

```kotlin
// Example structure (pseudo-code)
@Agent
class CodebaseChatAgent {
    
    @Action
    fun chat(@Prompt message: String): String {
        return llm.call(message)
            .withReference(codebaseReferences)
            .withSearch(searchOperations)
    }
    
    private val searchOperations = SearchOperations.builder()
        .withVectorSearch(codebaseEmbeddings)
        .withTextSearch(codebaseIndex)
        .build()
}
```

## API Contract

The backend must implement these endpoints to be compatible with Embabel Hub frontend:

### POST /api/v1/chat

**Request:**
```json
{
  "message": "How does authentication work?",
  "context": {}
}
```

**Response:**
```json
{
  "response": "Authentication uses JWT tokens...",
  "references": [
    {
      "path": "src/auth/AuthService.kt",
      "line": 45,
      "snippet": "fun authenticate(...)"
    }
  ],
  "metadata": {
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### POST /api/v1/search

**Request:**
```json
{
  "query": "authentication",
  "limit": 10
}
```

**Response:**
```json
{
  "results": [
    {
      "path": "src/auth/AuthService.kt",
      "content": "...",
      "score": 0.95
    }
  ]
}
```

## Next Steps

1. **Locate Embabel Hub frontend**: Determine if you have access to the frontend codebase
2. **Set up indexing**: Implement codebase indexing using Embabel's tools
3. **Integrate search**: Connect to Embabel's SearchOperations
4. **Test integration**: Verify the frontend can connect and search your codebase
5. **Deploy**: Set up production configuration

## Resources

- [Embabel Agent Guide](https://docs.embabel.com/embabel-agent/guide/)
- [Embabel Search Operations](https://docs.embabel.com/embabel-agent/guide/0.3.0/)
- [Embabel Reference Provider](https://docs.embabel.com/embabel-agent/guide/0.3.0/)
