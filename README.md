# Talk to Your Repo

A guide for customizing [Embabel Guide](https://github.com/embabel/guide) to enable "talk to your codebase" functionality.

## Overview

**Goal**: Instead of reimplementing Guide's backend, this project documents how to **customize Guide directly** to work with your codebase instead of documentation URLs.

**Why Customize Guide?**
- Guide already has all the infrastructure: RAG, agent framework, chat, frontend integration
- Guide already has `ingestDirectory()` method that can index local directories
- Minimal changes needed: just configuration and data ingestion logic
- Everything else (ChatActions, RAG store, frontend, agent framework) works as-is

## Quick Start

### Option 1: Fork and Customize Guide

1. **Fork or clone Guide**:
   ```bash
   git clone https://github.com/embabel/guide.git
   cd guide
   ```

2. **Make the minimal changes** (see [GUIDE-CUSTOMIZATION.md](./GUIDE-CUSTOMIZATION.md)):
   - Add `codebasePath` property to `GuideProperties`
   - Modify `DataManager.loadReferences()` to use `ingestDirectory()` for codebase
   - Configure codebase path in `application.yml`

3. **Configure and run**:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

### Option 2: Use Guide as a Library

Extend Guide's components in your own Spring Boot application:

```java
@Service
@Primary
public class CodebaseDataManager extends DataManager {
    @Override
    public void loadReferences() {
        // Use ingestDirectory() for your codebase
        ingestDirectory("/path/to/your/codebase");
    }
}
```

See [GUIDE-CUSTOMIZATION.md](./GUIDE-CUSTOMIZATION.md) for detailed instructions.

## What Gets Customized?

### Minimal Changes in Guide:

1. **GuideProperties.java** - Add codebase path configuration
2. **DataManager.java** - Modify `loadReferences()` to use `ingestDirectory()` when codebase path is set
3. **application.yml** - Configure codebase path instead of (or in addition to) URLs

### Everything Else Stays the Same:

- ✅ ChatActions with `@Action` triggers
- ✅ RAG infrastructure (DrivineStore, vector search, chunking)
- ✅ Frontend integration (WebSocket/SSE, Embabel Hub)
- ✅ Agent framework and LLM integration
- ✅ Reference provider system

## Frontend Options

After customizing Guide, you can use:

1. **Embabel Hub Frontend** (built into Guide) - Primary frontend that Guide uses
2. **React Frontend** (included in this repo) - Alternative React frontend in `frontend/` directory

The React frontend is a standalone alternative that can connect to your customized Guide backend.

## Documentation

- **[GUIDE-CUSTOMIZATION.md](./GUIDE-CUSTOMIZATION.md)** - Step-by-step guide to customize Guide for codebase ingestion (including Docker setup)
- **[TESTING.md](./TESTING.md)** - Comprehensive testing plan for customized Guide (local and Docker)
- **[DATADOG-DRILLDOWN-SETUP.md](./DATADOG-DRILLDOWN-SETUP.md)** - Setup guide for using Guide with menkelabs/datadog-drilldown repository
- **[ALTERNATIVE-APPROACH.md](./ALTERNATIVE-APPROACH.md)** - Detailed comparison of customizing vs reimplementing
- **[CODE-EXAMPLES.md](./CODE-EXAMPLES.md)** - Exact code changes needed for Guide customization

## Example Configuration

```yaml
guide:
  reload-content-on-startup: true
  codebase-path: /path/to/your/codebase  # NEW: Your codebase path
  urls: []  # Empty if using codebase only (or keep for docs)
  default-persona: adaptive
  chat-llm:
    model: gpt-4.1-mini
```

## Benefits of This Approach

| Aspect | Customizing Guide | Reimplementing |
|--------|------------------|----------------|
| **Complexity** | Very Low | High |
| **Lines of Code Changed** | ~50 lines | Thousands |
| **Maintenance** | Low (upstream updates) | High (maintain everything) |
| **Features** | All Guide features | Need to implement |
| **Frontend** | Already integrated | Need to integrate |
| **Time to Value** | Fast (minutes) | Slow (days/weeks) |

## Previous Approach

This repository previously attempted to replicate Guide's backend. That approach has been **abandoned in favor of directly customizing Guide**, which is significantly simpler and more maintainable.

See [ALTERNATIVE-APPROACH.md](./ALTERNATIVE-APPROACH.md) for the full rationale of why customizing Guide is the better approach.

## License

[Add your license here]
