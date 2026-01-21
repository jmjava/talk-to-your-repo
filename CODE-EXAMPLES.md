# Code Examples for Guide Customization

This file contains the exact code changes needed to customize Guide for codebase ingestion.

## 1. GuideProperties.java Changes

**File**: `src/main/java/com/embabel/guide/GuideProperties.java`

**Add to the record:**
```java
@ConfigurationProperties(prefix = "guide")
public record GuideProperties(
        boolean reloadContentOnStartup,
        @NotBlank(message = "defaultPersona must not be blank")
        String defaultPersona,
        LlmOptions chatLlm,
        @NotNull
        @NotBlank(message = "projectsPath must not be blank")
        String projectsPath,
        @NestedConfigurationProperty ContentChunker.Config chunkerConfig,
        @DefaultValue("references.yml")
        @NotBlank(message = "referencesFile must not be blank")
        String referencesFile,
        List<String> urls,
        String codebasePath,  // ADD THIS LINE
        @DefaultValue("")
        String toolPrefix,
        Set<String> toolGroups
) {
    // ... rest of methods stay the same
}
```

## 2. DataManager.java Changes

**File**: `src/main/java/com/embabel/guide/rag/DataManager.java`

**Replace the `loadReferences()` method:**
```java
/**
 * Load all referenced URLs from configuration or codebase directory
 */
public void loadReferences() {
    // If codebase path is configured, use directory ingestion
    if (guideProperties.codebasePath() != null && !guideProperties.codebasePath().isEmpty()) {
        try {
            logger.info("⏳Loading codebase from: {}...", guideProperties.codebasePath());
            ingestDirectory(guideProperties.codebasePath());
            logger.info("✅ Loaded codebase from: {}", guideProperties.codebasePath());
        } catch (Throwable t) {
            logger.error("❌ Failure loading codebase from {}: {}", 
                    guideProperties.codebasePath(), t.getMessage(), t);
            throw new RuntimeException("Failed to load codebase", t);
        }
        return;  // Skip URL ingestion if using codebase
    }

    // Otherwise, use existing URL-based ingestion
    int successCount = 0;
    int failureCount = 0;

    for (var url : guideProperties.urls()) {
        try {
            logger.info("⏳Loading URL: {}...", url);
            ingestPage(url);
            logger.info("✅ Loaded URL: {}", url);
            successCount++;

        } catch (Throwable t) {
            logger.error("❌ Failure loading URL {}: {}", url, t.getMessage(), t);
            failureCount++;
        }
    }
    logger.info("Loaded {}/{} URLs successfully ({} failed)",
            successCount, guideProperties.urls().size(), failureCount);
}
```

**Alternative: Support Both Codebase and URLs:**
```java
/**
 * Load codebase directory and/or URLs from configuration
 */
public void loadReferences() {
    // Load codebase if configured
    if (guideProperties.codebasePath() != null && !guideProperties.codebasePath().isEmpty()) {
        try {
            logger.info("⏳Loading codebase from: {}...", guideProperties.codebasePath());
            ingestDirectory(guideProperties.codebasePath());
            logger.info("✅ Loaded codebase from: {}", guideProperties.codebasePath());
        } catch (Throwable t) {
            logger.error("❌ Failure loading codebase from {}: {}", 
                    guideProperties.codebasePath(), t.getMessage(), t);
        }
    }

    // Load URLs if configured
    if (guideProperties.urls() != null && !guideProperties.urls().isEmpty()) {
        int successCount = 0;
        int failureCount = 0;

        for (var url : guideProperties.urls()) {
            try {
                logger.info("⏳Loading URL: {}...", url);
                ingestPage(url);
                logger.info("✅ Loaded URL: {}", url);
                successCount++;

            } catch (Throwable t) {
                logger.error("❌ Failure loading URL {}: {}", url, t.getMessage(), t);
                failureCount++;
            }
        }
        logger.info("Loaded {}/{} URLs successfully ({} failed)",
                successCount, guideProperties.urls().size(), failureCount);
    }
}
```

## 3. application.yml Configuration

**File**: `src/main/resources/application.yml`

**Example for codebase-only:**
```yaml
guide:
  reload-content-on-startup: true
  
  # Your codebase path (absolute or relative)
  codebase-path: /path/to/your/codebase
  
  # Empty URLs list - using codebase only
  urls: []
  
  default-persona: adaptive
  chat-llm:
    model: gpt-4.1-mini
  
  # ... rest of configuration stays the same
```

**Example for codebase + docs:**
```yaml
guide:
  reload-content-on-startup: true
  
  # Your codebase path
  codebase-path: /path/to/your/codebase
  
  # Also load documentation URLs
  urls:
    - https://docs.example.com/getting-started
    - https://docs.example.com/api-reference
  
  default-persona: adaptive
  chat-llm:
    model: gpt-4.1-mini
```

**Example with relative path:**
```yaml
guide:
  codebase-path: ../my-other-project  # Relative to Guide's working directory
```

## Summary of Changes

| File | Changes | Lines Changed |
|------|---------|---------------|
| `GuideProperties.java` | Add `String codebasePath` field | +1 line |
| `DataManager.java` | Modify `loadReferences()` method | ~20 lines |
| `application.yml` | Add `codebase-path` configuration | +1-2 lines |

**Total: ~22 lines of code changed** vs thousands for reimplementation!

## Verification

After making these changes:

1. **Build Guide**:
   ```bash
   mvn clean compile
   ```
   Should compile without errors.

2. **Run Guide**:
   ```bash
   mvn spring-boot:run
   ```

3. **Check Logs**:
   Look for:
   ```
   ⏳Loading codebase from: /path/to/your/codebase...
   Parsed root: [root name] with [N] descendants
   ✅ Loaded codebase from: /path/to/your/codebase
   ```

4. **Test Chat**:
   - Connect Embabel Hub frontend (or use included frontend)
   - Ask: "Show me the main entry point"
   - Should get results from your codebase

## Notes

- The `ingestDirectory()` method already exists in `DataManager` - you don't need to implement it!
- Guide uses Apache Tika to parse files, so it handles many file types automatically
- Large codebases may take time to index - be patient on first load
- Neo4j must be running for RAG storage to work
