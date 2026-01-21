# Plan: Customize Guide for datadog-drilldown Codebase

## Overview

This document outlines the steps to customize Embabel Guide to work with the **menkelabs/datadog-drilldown** repository. The repository contains:
- `embabel-dice-rca` - RCA Agent module (Kotlin/Spring Boot)
- `dice-server` - DICE Server module (Kotlin/Spring Boot)

The goal is to enable Guide to ingest and answer questions about this codebase.

## Prerequisites

- Guide repository cloned/customized (following GUIDE-CUSTOMIZATION.md)
- datadog-drilldown repository access
- Java 21+ and Maven installed
- Neo4j running (for Guide's RAG)
- OpenAI API key configured

## Phase 1: Repository Setup

### Step 1.1: Clone datadog-drilldown Repository

**Goal**: Get the codebase locally for Guide to index

**Actions**:
```bash
# Clone the repository
cd ~/github  # or your preferred location
git clone https://github.com/menkelabs/datadog-drilldown.git
cd datadog-drilldown

# Verify structure
ls -la
# Should see: embabel-dice-rca/, dice-server/, README.md, etc.
```

**Verification**:
- Repository cloned successfully
- Both modules (`embabel-dice-rca`, `dice-server`) are present
- README.md exists

### Step 1.2: Verify Guide Customization

**Goal**: Ensure Guide has been customized for codebase ingestion

**Actions**:
1. Check Guide has `codebasePath` property in `GuideProperties.java`
2. Verify `DataManager.loadReferences()` supports `ingestDirectory()`
3. Confirm customization follows GUIDE-CUSTOMIZATION.md

**Verification**:
- GuideProperties.java includes `String codebasePath` field
- DataManager.loadReferences() checks for codebasePath and calls ingestDirectory()

## Phase 2: Configure Guide for datadog-drilldown

### Step 2.1: Configure Guide Properties

**Goal**: Point Guide to the datadog-drilldown codebase

**Option A: Local Configuration (application.yml)**

Edit `guide/src/main/resources/application.yml`:
```yaml
guide:
  reload-content-on-startup: true
  codebase-path: /absolute/path/to/datadog-drilldown  # Full path to repo
  urls: []  # Empty for codebase-only mode
  default-persona: adaptive
  chat-llm:
    model: gpt-4.1-mini
```

**Option B: Environment Variable**

```bash
export GUIDE_CODEBASE_PATH=/absolute/path/to/datadog-drilldown
```

**Verification**:
- Configuration file updated or environment variable set
- Path points to correct datadog-drilldown directory

### Step 2.2: Configure Codebase-Specific Settings (Optional)

**Goal**: Optimize Guide for Kotlin/Spring Boot codebase

**Considerations**:
- Guide's Tika parser should handle `.kt` (Kotlin) files automatically
- Consider excluding build artifacts (target/, build/, .gradle/)
- May want to focus on source directories: `embabel-dice-rca/src/`, `dice-server/src/`

**Note**: Guide's default ingestion should work, but filtering can be configured if needed.

## Phase 3: Build and Start Guide

### Step 3.1: Start Neo4j

**Goal**: Ensure Neo4j is running for Guide's RAG storage

**Actions**:
```bash
cd guide
docker compose up neo4j -d
```

**Verification**:
- Neo4j container is running
- Accessible at `bolt://localhost:7687`
- Can connect: `docker exec embabel-neo4j cypher-shell -u neo4j -p brahmsian "RETURN 1"`

### Step 3.2: Build Guide

**Goal**: Compile Guide with customization changes

**Actions**:
```bash
cd guide
mvn clean install
```

**Verification**:
- Build succeeds without errors
- JAR created in `target/guide-0.1.0-SNAPSHOT.jar`

### Step 3.3: Start Guide

**Goal**: Run Guide and verify codebase ingestion

**Actions**:
```bash
cd guide
mvn spring-boot:run
# Or: java -jar target/guide-0.1.0-SNAPSHOT.jar
```

**Verification**:
- Guide starts successfully
- Logs show: `⏳Loading codebase from: /path/to/datadog-drilldown...`
- Logs show: `✅ Loaded codebase from: /path/to/datadog-drilldown`
- No Java exceptions in logs
- Guide is accessible at `http://localhost:1337`

## Phase 4: Verify Ingestion

### Step 4.1: Check Ingestion Logs

**Goal**: Confirm codebase was indexed successfully

**Actions**:
- Monitor Guide logs during startup
- Look for parsing messages for Kotlin files
- Check for any errors or warnings

**Expected Output**:
```
⏳Loading codebase from: /path/to/datadog-drilldown...
Parsed root: datadog-drilldown with N descendants
✅ Loaded codebase from: /path/to/datadog-drilldown
```

### Step 4.2: Verify Neo4j Data

**Goal**: Confirm codebase content is stored in Neo4j

**Actions**:
```bash
# Connect to Neo4j
docker exec -it embabel-neo4j cypher-shell -u neo4j -p brahmsian

# Query for indexed documents
MATCH (d:Document) RETURN d.title LIMIT 10;
```

**Verification**:
- Documents from datadog-drilldown appear in Neo4j
- File names match expected structure (e.g., `*.kt` files)

### Step 4.3: Test Guide API

**Goal**: Verify Guide's chat endpoint works

**Actions**:
```bash
# Test MCP/SSE endpoint
curl -i http://localhost:1337/sse

# Should return: Content-Type: text/event-stream
```

**Verification**:
- Endpoint responds successfully
- No connection errors

## Phase 5: Test with Questions

### Step 5.1: Test Basic Questions

**Goal**: Verify Guide can answer questions about the codebase

**Sample Questions**:
1. "What is the datadog-drilldown project about?"
2. "How does the RCA agent work?"
3. "What is the DICE server used for?"
4. "Show me the main entry points"
5. "How does telemetry collection work?"

**Actions**:
- Use Guide's chat interface (Embabel Hub or React frontend)
- Or test via API: `POST /api/v1/chat` with `{"message": "question"}`

**Verification**:
- Questions receive relevant responses
- Responses include references to code files
- References point to correct files in datadog-drilldown

### Step 5.2: Test Module-Specific Questions

**Goal**: Verify Guide understands the two-module structure

**Sample Questions**:
1. "What's the difference between embabel-dice-rca and dice-server?"
2. "How does embabel-dice-rca collect telemetry from Datadog?"
3. "What APIs does dice-server expose?"
4. "Show me the Spring Boot configuration in dice-server"

**Verification**:
- Guide can distinguish between the two modules
- Responses are accurate to the codebase structure

## Phase 6: Frontend Integration

### Step 6.1: Configure React Frontend (Optional)

**Goal**: Use the included React frontend to interact with Guide

**Actions**:
```bash
cd talk-to-your-repo/frontend

# Set API URL to point to Guide
export REACT_APP_API_BASE_URL=http://localhost:1337

# Start frontend
npm start
```

**Verification**:
- Frontend starts successfully
- Connects to Guide at http://localhost:1337
- Can send questions and receive responses

### Step 6.2: Test End-to-End

**Goal**: Verify complete user flow

**Actions**:
1. Open frontend in browser (http://localhost:3000)
2. Send a question about datadog-drilldown
3. Verify response includes code references
4. Check that references display correctly

**Verification**:
- Frontend displays responses correctly
- Code references are shown in ReferenceList component
- File paths point to datadog-drilldown repository

## Phase 7: Docker Deployment (Optional)

### Step 7.1: Build Custom Guide Image

**Goal**: Create Docker image with customized Guide

**Actions**:
```bash
cd guide
docker build -t guide-datadog-drilldown:latest -f Dockerfile .
```

**Verification**:
- Docker image builds successfully
- Image contains customized Guide code

### Step 7.2: Configure Docker Compose

**Goal**: Set up Docker Compose with codebase mount

**Actions**:
1. Copy `docker-compose.override.yml.example` to `docker-compose.override.yml`
2. Update volume mount:
   ```yaml
   services:
     guide:
       environment:
         - GUIDE_CODEBASE_PATH=/codebase
       volumes:
         - /absolute/path/to/datadog-drilldown:/codebase:ro
   ```

3. Start services:
   ```bash
   docker compose --profile java up -d
   ```

**Verification**:
- Services start successfully
- Codebase is mounted correctly in container
- Guide ingests codebase on startup

## Phase 8: Documentation

### Step 8.1: Document Configuration

**Goal**: Record the setup for future reference

**Actions**:
- Document the codebase path used
- Note any specific configuration choices
- Record any issues encountered and solutions

**Deliverables**:
- Configuration notes
- Troubleshooting tips specific to datadog-drilldown

### Step 8.2: Create Usage Guide

**Goal**: Document how to ask questions about the codebase

**Actions**:
- Create example questions that work well
- Document expected response format
- Note any limitations or gotchas

## Success Criteria

- ✅ datadog-drilldown repository is accessible to Guide
- ✅ Guide successfully ingests the codebase (logs confirm)
- ✅ Neo4j contains indexed content from datadog-drilldown
- ✅ Guide can answer questions about the codebase
- ✅ Responses include relevant code references
- ✅ Frontend (optional) works with Guide
- ✅ Docker deployment (optional) works correctly

## Troubleshooting

### Issue: Guide can't find codebase

**Solution**: 
- Verify absolute path is correct
- Check file permissions
- Ensure path doesn't contain symlinks (use resolved path)

### Issue: Kotlin files not being parsed

**Solution**:
- Tika should handle `.kt` files automatically
- Check logs for parsing errors
- Verify files have correct extensions

### Issue: Large codebase takes too long to ingest

**Solution**:
- Consider filtering out build artifacts (`target/`, `build/`, `.gradle/`)
- Set `reload-content-on-startup: false` after first ingestion
- Use incremental ingestion if Guide supports it

### Issue: Responses not relevant to codebase

**Solution**:
- Verify ingestion completed successfully
- Check Neo4j contains expected documents
- Ensure codebase path is correct (not pointing to wrong directory)
- Try more specific questions

## Estimated Time

- Phase 1 (Repository Setup): 10-15 minutes
- Phase 2 (Configuration): 5-10 minutes
- Phase 3 (Build and Start): 10-15 minutes
- Phase 4 (Verify Ingestion): 10-15 minutes
- Phase 5 (Test Questions): 20-30 minutes
- Phase 6 (Frontend): 15-20 minutes
- Phase 7 (Docker): 20-30 minutes (optional)
- Phase 8 (Documentation): 15-20 minutes

**Total**: ~2-3 hours for complete setup

## Next Steps After Setup

1. **Customize Persona**: Adjust Guide's persona for better responses about the codebase
2. **Add Codebase-Specific References**: Configure `references.yml` with repository URLs
3. **Tune Chunking**: Adjust chunk size for Kotlin code if needed
4. **Filter Files**: Exclude build artifacts, generated files, etc.
5. **Continuous Updates**: Set up automated re-ingestion when codebase changes

## Quick Start Commands

```bash
# 1. Clone datadog-drilldown
git clone https://github.com/menkelabs/datadog-drilldown.git
export DATADOG_DRILLDOWN_PATH=$(pwd)/datadog-drilldown

# 2. Configure Guide
cd guide
# Edit application.yml: codebase-path: $DATADOG_DRILLDOWN_PATH
# Or: export GUIDE_CODEBASE_PATH=$DATADOG_DRILLDOWN_PATH

# 3. Start Neo4j
docker compose up neo4j -d

# 4. Build and start Guide
mvn clean install
mvn spring-boot:run

# 5. Test
curl -i http://localhost:1337/sse
# Or use frontend at http://localhost:3000
```
