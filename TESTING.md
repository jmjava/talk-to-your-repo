# Testing Plan for Customized Guide

## Overview

This document provides a comprehensive testing plan for the customized Guide application for codebase ingestion, covering both local development and Docker-based testing. The customization (adding `codebasePath` property and modifying `DataManager.loadReferences()`) is fully compatible with Docker since Spring Boot supports environment variable binding.

## Key Assumptions

- Customization changes are already made to Guide (`GuideProperties.java` and `DataManager.java`)
- Guide's Docker setup can be used with volume mounts and environment variables
- Spring Boot binds `GUIDE_CODEBASE_PATH` to `guide.codebase-path` configuration property

## Testing Strategy

### Phase 1: Local Development Testing

**Goal**: Verify customization works before containerizing

**Prerequisites**:
- Neo4j running (via `docker compose up neo4j -d` from Guide)
- Guide code customized with codebase path support
- Test codebase available at local path

**Steps**:

1. **Configure Guide for local testing**
   - Edit `src/main/resources/application.yml`:
     ```yaml
     guide:
       codebase-path: /path/to/test/codebase
       reload-content-on-startup: true
       urls: []  # Empty for codebase-only mode
     ```
   - Or set via environment variable: `GUIDE_CODEBASE_PATH=/path/to/test/codebase`

2. **Build Guide**
   ```bash
   cd guide
   mvn clean install
   ```

3. **Run Guide locally**
   ```bash
   mvn spring-boot:run
   # Or: java -jar target/guide-0.1.0-SNAPSHOT.jar
   ```

4. **Verify ingestion**
   - Check logs for: `⏳Loading codebase from: ...` and `✅ Loaded codebase from: ...`
   - Verify Neo4j contains indexed chunks (query Neo4j or check Guide stats endpoint)

5. **Test chat functionality**
   - Connect to Guide's MCP/SSE endpoint: `curl -i http://localhost:1337/sse`
   - Send test query about codebase content
   - Verify response includes relevant code references

**Expected Results**:
- Guide successfully ingests codebase directory
- Chat queries return relevant code references
- No errors in logs

---

### Phase 2: Docker Testing with Customized Guide

**Goal**: Verify customized Guide works in Docker containers

**Approach**: Build custom Guide image with customization, use Guide's compose.yaml with volume mounts

**Prerequisites**:
- Customized Guide code ready
- Test codebase available
- Docker and Docker Compose installed

**Steps**:

1. **Build custom Guide Docker image**
   ```bash
   cd guide
   docker build -t guide-custom:latest -f Dockerfile .
   ```

2. **Create docker-compose override file**
   - Copy `docker-compose.override.yml.example` to `docker-compose.override.yml` in Guide directory
   - Or modify existing `compose.yaml`:
   ```yaml
   services:
     guide:
       image: guide-custom:latest  # Use custom image
       environment:
         - GUIDE_CODEBASE_PATH=/codebase  # Path inside container
       volumes:
         - ./test-codebase:/codebase:ro  # Mount codebase as read-only
         # Keep existing volumes (docker.sock, etc.)
       # Keep all other existing configuration
   ```

3. **Start services**
   ```bash
   cd guide
   docker compose --profile java up --build -d
   ```

4. **Verify container setup**
   - Check container logs: `docker logs embabel-guide`
   - Verify codebase mount: `docker exec embabel-guide ls -la /codebase`
   - Check environment variable: `docker exec embabel-guide env | grep GUIDE_CODEBASE_PATH`

5. **Verify ingestion in container**
   - Check logs for successful ingestion
   - Query Guide's health/stats endpoint if available
   - Verify Neo4j connection and data

6. **Test chat from container**
   - Connect to containerized Guide: `curl -i http://localhost:1337/sse`
   - Send queries and verify responses

**Expected Results**:
- Custom Guide image builds successfully
- Codebase is accessible inside container
- Guide ingests codebase on startup
- Chat functionality works with codebase references

---

### Phase 3: Frontend Integration Testing

**Goal**: Verify React frontend works with customized Guide

**Test Scenarios**:

**A. Local Guide + Local Frontend**

1. Start Guide locally (from Phase 1)
2. Start React frontend:
   ```bash
   cd talk-to-your-repo/frontend
   REACT_APP_API_BASE_URL=http://localhost:1337 npm start
   ```
3. Test in browser:
   - Verify connection to Guide
   - Send chat message about codebase
   - Verify response includes code references
   - Check ReferenceList component displays references

**B. Docker Guide + Local Frontend**

1. Start Guide in Docker (from Phase 2)
2. Start React frontend pointing to Docker Guide:
   ```bash
   REACT_APP_API_BASE_URL=http://localhost:1337 npm start
   ```
3. Test same scenarios as A

**C. Docker Guide + Docker Frontend (Full Stack)**

1. Use Guide's `compose.yaml` with frontend profile:
   ```bash
   docker compose --profile java --profile frontend up -d
   ```
2. Access frontend at configured port
3. Test end-to-end functionality

**Expected Results**:
- Frontend connects successfully to Guide
- Chat messages send and receive responses
- Code references display correctly
- Error handling works (show connection errors, etc.)

---

### Phase 4: Testing Scenarios & Verification

**Test Cases**:

1. **Codebase Ingestion**
   - [ ] Small codebase (< 100 files) ingests successfully
   - [ ] Large codebase (> 1000 files) ingests without timeout
   - [ ] Codebase with multiple languages works
   - [ ] Binary files are skipped gracefully
   - [ ] Ingestion progress visible in logs

2. **Query Functionality**
   - [ ] Questions about code structure return relevant files
   - [ ] Questions about specific functions/classes return exact matches
   - [ ] Questions about API endpoints return controller/service code
   - [ ] General questions return contextual answers
   - [ ] Invalid queries handled gracefully

3. **Reference Display**
   - [ ] File paths displayed correctly
   - [ ] Line numbers included when available
   - [ ] Code snippets shown in references
   - [ ] Links to code work (if implemented)

4. **Configuration**
   - [ ] Codebase path via `application.yml` works
   - [ ] Codebase path via `GUIDE_CODEBASE_PATH` env var works
   - [ ] Both codebase and URLs can be configured together
   - [ ] Empty URLs list works (codebase-only mode)
   - [ ] Invalid codebase path shows clear error

5. **Docker-Specific**
   - [ ] Volume mounts work correctly
   - [ ] Read-only mounts don't cause issues
   - [ ] Environment variables propagate correctly
   - [ ] Container restarts preserve Neo4j data
   - [ ] Multiple containers can share Neo4j

---

### Phase 5: Troubleshooting & Documentation

**Common Issues & Solutions**:

1. **Codebase not found in container**
   - **Solution**: Verify volume mount path matches `GUIDE_CODEBASE_PATH`
   - **Check**: `docker exec embabel-guide ls -la <codebase-path>`

2. **Ingestion fails silently**
   - **Solution**: Check Guide logs for Java exceptions
   - **Check**: Verify Neo4j is accessible from Guide container

3. **Environment variable not recognized**
   - **Solution**: Spring Boot uses `GUIDE_CODEBASE_PATH` for `guide.codebase-path`
   - **Check**: Verify `@ConfigurationProperties(prefix = "guide")` in GuideProperties

4. **Frontend can't connect**
   - **Solution**: Check CORS configuration in Guide
   - **Check**: Verify API endpoint paths match frontend expectations

**Documentation Output**:
- Update `GUIDE-CUSTOMIZATION.md` with Docker-specific instructions
- Create `TESTING.md` with this testing plan
- Add troubleshooting section

---

## Implementation Notes

### Customization Compatibility with Docker

The customization is **fully compatible** with Docker because:

1. **Configuration Binding**: Spring Boot automatically binds environment variables to configuration properties:
   - `GUIDE_CODEBASE_PATH` → `guide.codebase-path` property
   - No code changes needed beyond adding the property to `GuideProperties`

2. **Volume Mounts**: Docker Compose can mount the codebase directory into the container:
   - Host path: `/path/to/codebase`
   - Container path: `/codebase`
   - Set `GUIDE_CODEBASE_PATH=/codebase` in container environment

3. **No Deep Changes Required**: The customization only touches:
   - `GuideProperties.java` - adds one field (environment binding works)
   - `DataManager.loadReferences()` - adds conditional logic (no Docker-specific code needed)

### Alternative: Environment Variable Only

If volume mounting is complex, the codebase could be:
- Included in the Docker image during build (for static codebases)
- Cloned from Git during container startup (via init script)
- Accessed via network mount (NFS, etc.)

But volume mounting is the recommended approach for flexibility.

---

## Success Criteria

- ✅ Customized Guide builds and runs locally
- ✅ Guide ingests codebase successfully (logs confirm)
- ✅ Chat queries return relevant code references
- ✅ Custom Guide Docker image builds successfully
- ✅ Docker Guide can access mounted codebase
- ✅ Frontend connects and works with customized Guide
- ✅ All test scenarios pass
- ✅ Documentation updated with Docker instructions

---

## Files to Create/Update

1. **`TESTING.md`** - Full testing documentation (this file)
2. **`GUIDE-CUSTOMIZATION.md`** - Add Docker section
3. **`docker-compose.override.yml.example`** - Example override file
4. **`.env.example`** - Example environment variables for Docker

## Estimated Time

- Phase 1 (Local Testing): 30-60 minutes
- Phase 2 (Docker Testing): 30-60 minutes  
- Phase 3 (Frontend Integration): 30-45 minutes
- Phase 4 (Test Scenarios): 1-2 hours
- Phase 5 (Documentation): 30-60 minutes

**Total**: ~3-5 hours for complete testing plan execution
