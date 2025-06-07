# Claude Desktop Configuration Examples

This document provides comprehensive examples for configuring the PerfexCRM MCP Server with Claude Desktop.

## 📁 Configuration File Locations

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`  
**Windows**: `%APPDATA%/Claude/claude_desktop_config.json`  
**Linux**: `~/.config/claude/claude_desktop_config.json`

---

## 🚀 Basic Configuration

### Minimal Setup
The simplest configuration for getting started:

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://your-perfex-instance.com",
        "PERFEX_API_TOKEN": "your_api_token_here"
      }
    }
  }
}
```

### Standard Configuration
Recommended configuration with logging and basic performance settings:

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://your-perfex-instance.com",
        "PERFEX_API_TOKEN": "your_api_token_here",
        "PERFEX_LOG_LEVEL": "info",
        "PERFEX_API_TIMEOUT": "30000",
        "PERFEX_API_RETRY_ATTEMPTS": "3",
        "PERFEX_CACHE_TTL": "300000"
      }
    }
  }
}
```

---

## ⚙️ Advanced Configurations

### High Performance Configuration
Optimized for high-volume usage with performance monitoring:

```json
{
  "mcpServers": {
    "perfex-prod": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://your-perfex-instance.com",
        "PERFEX_API_TOKEN": "your_api_token_here",
        "PERFEX_LOG_LEVEL": "warn",
        
        "PERFEX_API_TIMEOUT": "60000",
        "PERFEX_API_RETRY_ATTEMPTS": "5",
        "PERFEX_API_RETRY_DELAY": "2000",
        
        "PERFEX_CACHE_TTL": "600000",
        "PERFEX_CACHE_MAX_SIZE": "2000",
        "PERFEX_CACHE_STRATEGY": "lru",
        
        "PERFEX_RATE_LIMIT_REQUESTS": "200",
        "PERFEX_RATE_LIMIT_WINDOW": "60000",
        
        "PERFEX_ENABLE_METRICS": "true",
        "PERFEX_ENABLE_PERFORMANCE_MONITORING": "true",
        "PERFEX_METRICS_RETENTION_DAYS": "90"
      }
    }
  }
}
```

### Development Configuration
Development setup with detailed logging and debugging:

```json
{
  "mcpServers": {
    "perfex-dev": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://dev.your-perfex-instance.com",
        "PERFEX_API_TOKEN": "dev_api_token_here",
        "PERFEX_LOG_LEVEL": "debug",
        
        "PERFEX_API_TIMEOUT": "10000",
        "PERFEX_API_RETRY_ATTEMPTS": "1",
        
        "PERFEX_CACHE_TTL": "60000",
        "PERFEX_ENABLE_METRICS": "true",
        "PERFEX_ENABLE_PERFORMANCE_MONITORING": "true",
        "PERFEX_ENABLE_REQUEST_LOGGING": "true",
        
        "PERFEX_CIRCUIT_BREAKER_THRESHOLD": "2",
        "PERFEX_CIRCUIT_BREAKER_TIMEOUT": "30000"
      }
    }
  }
}
```

### Enterprise Configuration
Enterprise setup with error recovery and monitoring:

```json
{
  "mcpServers": {
    "perfex-enterprise": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://enterprise.perfex-instance.com",
        "PERFEX_API_TOKEN": "enterprise_api_token_here",
        "PERFEX_LOG_LEVEL": "info",
        
        "PERFEX_API_TIMEOUT": "45000",
        "PERFEX_API_RETRY_ATTEMPTS": "5",
        "PERFEX_API_RETRY_DELAY": "1500",
        
        "PERFEX_CACHE_TTL": "900000",
        "PERFEX_CACHE_MAX_SIZE": "5000",
        "PERFEX_CACHE_STRATEGY": "lfu",
        
        "PERFEX_RATE_LIMIT_REQUESTS": "500",
        "PERFEX_RATE_LIMIT_WINDOW": "60000",
        
        "PERFEX_CIRCUIT_BREAKER_THRESHOLD": "10",
        "PERFEX_CIRCUIT_BREAKER_TIMEOUT": "120000",
        "PERFEX_ENABLE_FALLBACKS": "true",
        
        "PERFEX_ENABLE_METRICS": "true",
        "PERFEX_ENABLE_PERFORMANCE_MONITORING": "true",
        "PERFEX_METRICS_RETENTION_DAYS": "365",
        
        "PERFEX_SEARCH_MAX_RESULTS": "2000",
        "PERFEX_SEARCH_TIMEOUT": "15000",
        "PERFEX_ENABLE_FUZZY_SEARCH": "true",
        
        "PERFEX_CASCADE_DELETE": "false",
        "PERFEX_VALIDATE_RELATIONSHIPS": "true",
        "PERFEX_MAX_RELATIONSHIP_DEPTH": "10"
      }
    }
  }
}
```

---

## 🔧 Environment-Specific Configurations

### Multiple Environment Setup
Running multiple PerfexCRM instances (development, staging, production):

```json
{
  "mcpServers": {
    "perfex-dev": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://dev.perfex-instance.com",
        "PERFEX_API_TOKEN": "dev_token_here",
        "PERFEX_LOG_LEVEL": "debug",
        "PERFEX_CACHE_TTL": "60000"
      }
    },
    "perfex-staging": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://staging.perfex-instance.com",
        "PERFEX_API_TOKEN": "staging_token_here",
        "PERFEX_LOG_LEVEL": "info",
        "PERFEX_CACHE_TTL": "300000"
      }
    },
    "perfex-prod": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://perfex-instance.com",
        "PERFEX_API_TOKEN": "prod_token_here",
        "PERFEX_LOG_LEVEL": "warn",
        "PERFEX_CACHE_TTL": "600000",
        "PERFEX_ENABLE_METRICS": "true"
      }
    }
  }
}
```

### Testing Configuration
Optimized for testing with reduced timeouts and caching:

```json
{
  "mcpServers": {
    "perfex-test": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://test.perfex-instance.com",
        "PERFEX_API_TOKEN": "test_token_here",
        "PERFEX_LOG_LEVEL": "debug",
        
        "PERFEX_API_TIMEOUT": "5000",
        "PERFEX_API_RETRY_ATTEMPTS": "1",
        
        "PERFEX_CACHE_TTL": "10000",
        "PERFEX_CACHE_MAX_SIZE": "100",
        
        "PERFEX_RATE_LIMIT_REQUESTS": "50",
        "PERFEX_RATE_LIMIT_WINDOW": "60000",
        
        "PERFEX_ENABLE_METRICS": "false",
        "PERFEX_CIRCUIT_BREAKER_THRESHOLD": "1",
        "PERFEX_CIRCUIT_BREAKER_TIMEOUT": "5000"
      }
    }
  }
}
```

---

## 🔒 Security Configurations

### Secure Production Setup
Security-focused configuration with strict validation:

```json
{
  "mcpServers": {
    "perfex-secure": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://secure.perfex-instance.com",
        "PERFEX_API_TOKEN": "secure_api_token_here",
        "PERFEX_LOG_LEVEL": "warn",
        
        "PERFEX_API_TIMEOUT": "30000",
        "PERFEX_API_RETRY_ATTEMPTS": "3",
        
        "PERFEX_RATE_LIMIT_REQUESTS": "50",
        "PERFEX_RATE_LIMIT_WINDOW": "60000",
        
        "PERFEX_VALIDATE_RELATIONSHIPS": "true",
        "PERFEX_CASCADE_DELETE": "false",
        
        "PERFEX_ENABLE_REQUEST_LOGGING": "false",
        "PERFEX_LOG_SENSITIVE_DATA": "false"
      }
    }
  }
}
```

### Read-Only Configuration
Limited to read operations only:

```json
{
  "mcpServers": {
    "perfex-readonly": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://readonly.perfex-instance.com",
        "PERFEX_API_TOKEN": "readonly_token_here",
        "PERFEX_LOG_LEVEL": "info",
        
        "PERFEX_READONLY_MODE": "true",
        "PERFEX_DISABLE_WRITE_OPERATIONS": "true",
        "PERFEX_DISABLE_DELETE_OPERATIONS": "true",
        
        "PERFEX_CACHE_TTL": "1800000",
        "PERFEX_ENABLE_METRICS": "true"
      }
    }
  }
}
```

---

## 🛠️ Specialized Configurations

### Analytics-Focused Setup
Optimized for data analysis and reporting:

```json
{
  "mcpServers": {
    "perfex-analytics": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://analytics.perfex-instance.com",
        "PERFEX_API_TOKEN": "analytics_token_here",
        "PERFEX_LOG_LEVEL": "info",
        
        "PERFEX_SEARCH_MAX_RESULTS": "5000",
        "PERFEX_SEARCH_TIMEOUT": "30000",
        "PERFEX_ENABLE_FUZZY_SEARCH": "true",
        
        "PERFEX_CACHE_TTL": "3600000",
        "PERFEX_CACHE_MAX_SIZE": "10000",
        
        "PERFEX_ENABLE_METRICS": "true",
        "PERFEX_ENABLE_PERFORMANCE_MONITORING": "true",
        "PERFEX_METRICS_RETENTION_DAYS": "730",
        
        "PERFEX_MAX_RELATIONSHIP_DEPTH": "15"
      }
    }
  }
}
```

### High-Volume Bulk Operations
Optimized for bulk data operations:

```json
{
  "mcpServers": {
    "perfex-bulk": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://bulk.perfex-instance.com",
        "PERFEX_API_TOKEN": "bulk_operations_token_here",
        "PERFEX_LOG_LEVEL": "warn",
        
        "PERFEX_API_TIMEOUT": "120000",
        "PERFEX_API_RETRY_ATTEMPTS": "5",
        "PERFEX_API_RETRY_DELAY": "5000",
        
        "PERFEX_RATE_LIMIT_REQUESTS": "1000",
        "PERFEX_RATE_LIMIT_WINDOW": "60000",
        
        "PERFEX_CACHE_TTL": "300000",
        "PERFEX_CACHE_MAX_SIZE": "20000",
        
        "PERFEX_CIRCUIT_BREAKER_THRESHOLD": "20",
        "PERFEX_CIRCUIT_BREAKER_TIMEOUT": "300000",
        
        "PERFEX_BULK_OPERATION_BATCH_SIZE": "100",
        "PERFEX_BULK_OPERATION_DELAY": "1000"
      }
    }
  }
}
```

---

## 🔧 Configuration Best Practices

### 1. Environment Variables
Store sensitive data in environment variables:

```bash
# .env file (not committed to version control)
PERFEX_API_TOKEN=your_secret_token_here
PERFEX_API_BASE_URL=https://your-perfex-instance.com
```

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "${PERFEX_API_BASE_URL}",
        "PERFEX_API_TOKEN": "${PERFEX_API_TOKEN}"
      }
    }
  }
}
```

### 2. Path Resolution
Use absolute paths for reliability:

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/Users/username/projects/perfexMCP/dist/index.js"]
    }
  }
}
```

### 3. Resource Monitoring
Monitor resource usage with appropriate limits:

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["--max-old-space-size=2048", "/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_CACHE_MAX_SIZE": "1000",
        "PERFEX_METRICS_RETENTION_DAYS": "30"
      }
    }
  }
}
```

---

## 🚨 Troubleshooting

### Debug Configuration
Use this configuration for troubleshooting issues:

```json
{
  "mcpServers": {
    "perfex-debug": {
      "command": "node",
      "args": ["--inspect", "/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://your-perfex-instance.com",
        "PERFEX_API_TOKEN": "your_api_token_here",
        "PERFEX_LOG_LEVEL": "debug",
        "PERFEX_ENABLE_REQUEST_LOGGING": "true",
        "PERFEX_ENABLE_PERFORMANCE_MONITORING": "true",
        "PERFEX_API_TIMEOUT": "60000"
      }
    }
  }
}
```

### Common Issues

1. **Permission Errors**: Ensure the path to the server file is correct and accessible
2. **API Connection**: Verify `PERFEX_API_BASE_URL` includes protocol (https://)
3. **Token Issues**: Confirm `PERFEX_API_TOKEN` is valid and has necessary permissions
4. **Memory Issues**: Add `--max-old-space-size=2048` to Node.js args
5. **Network Issues**: Increase `PERFEX_API_TIMEOUT` for slow connections

### Validation Commands

Test your configuration with these Claude commands:

```
"List the first 5 customers"
"Get cache statistics"
"Generate a performance report"
"Check system health status"
```

---

This comprehensive configuration guide should help you set up the PerfexCRM MCP Server for any environment or use case. Choose the configuration that best matches your needs and customize the environment variables as required.