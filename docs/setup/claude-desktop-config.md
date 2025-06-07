# Claude Desktop Configuration Guide

This guide explains how to configure Claude Desktop to use the PerfexCRM MCP server.

## Prerequisites

1. **Claude Desktop** installed on your system
2. **PerfexCRM MCP Server** built and ready to run
3. **Valid PerfexCRM API credentials**

## Configuration File Location

The Claude Desktop configuration file is located at:

**macOS:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```
%APPDATA%/Claude/claude_desktop_config.json
```

**Linux:**
```
~/.config/Claude/claude_desktop_config.json
```

## Basic Configuration

### Method 1: Using Environment Variables (Recommended)

Create or edit your `claude_desktop_config.json` file:

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/absolute/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://your-perfex-instance.com",
        "PERFEX_API_TOKEN": "your_api_token_here"
      }
    }
  }
}
```

### Method 2: Using .env File

If you prefer to use a `.env` file in your project directory:

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/absolute/path/to/perfexMCP/dist/index.js"],
      "cwd": "/absolute/path/to/perfexMCP"
    }
  }
}
```

Make sure your `.env` file contains:
```env
PERFEX_API_BASE_URL=https://your-perfex-instance.com
PERFEX_API_TOKEN=your_api_token_here
```

## Advanced Configuration

### With Custom Settings

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/absolute/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://your-perfex-instance.com",
        "PERFEX_API_TOKEN": "your_api_token_here",
        "PERFEX_API_TIMEOUT": "30000",
        "PERFEX_API_RETRY_ATTEMPTS": "3",
        "PERFEX_LOG_LEVEL": "info"
      }
    }
  }
}
```

### Multiple MCP Servers

You can configure multiple MCP servers alongside PerfexCRM:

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
    },
    "other-server": {
      "command": "python",
      "args": ["/path/to/other-server/main.py"]
    }
  }
}
```

## Configuration Parameters

### Required Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `PERFEX_API_BASE_URL` | Your PerfexCRM instance URL | `https://demo.perfexcrm.com` |
| `PERFEX_API_TOKEN` | API authentication token | `abc123def456ghi789` |

### Optional Parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| `PERFEX_API_TIMEOUT` | 30000 | Request timeout in milliseconds |
| `PERFEX_API_RETRY_ATTEMPTS` | 3 | Number of retry attempts for failed requests |
| `PERFEX_LOG_LEVEL` | info | Logging level (debug, info, warn, error) |

## Obtaining PerfexCRM API Credentials

### 1. Enable API in PerfexCRM

1. Log in to your PerfexCRM admin panel
2. Go to **Setup → Settings → API**
3. Enable the API and set your desired settings
4. Save the configuration

### 2. Generate API Token

1. Go to **Staff → Staff Members**
2. Edit your staff member profile
3. Find the **API Token** section
4. Generate or copy your existing API token

### 3. Test API Access

You can test your API credentials using curl:

```bash
curl -X GET \
  "https://your-perfex-instance.com/api/customers" \
  -H "authtoken: your_api_token_here"
```

## Troubleshooting

### Server Won't Start

**Error: Command not found**
- Ensure Node.js is installed and in your PATH
- Verify the path to your built MCP server is correct
- Check that `dist/index.js` exists after building

**Error: Module not found**
- Run `npm install` in your project directory
- Ensure the project was built with `npm run build`

### Authentication Issues

**Error: Authentication failed**
- Verify your API token is correct
- Check that API is enabled in PerfexCRM settings
- Ensure the base URL is correct and accessible

**Error: Invalid API token**
- Regenerate your API token in PerfexCRM
- Make sure there are no extra spaces in the token
- Check that the staff member has appropriate permissions

### Connection Issues

**Error: Network timeout**
- Check your internet connection
- Verify the PerfexCRM instance is accessible
- Consider increasing `PERFEX_API_TIMEOUT`

**Error: SSL certificate**
- Ensure your PerfexCRM instance has a valid SSL certificate
- Check if the URL should be `http://` instead of `https://`

### Configuration Issues

**Error: Configuration file not found**
- Create the configuration directory if it doesn't exist
- Ensure the file is named exactly `claude_desktop_config.json`
- Check file permissions (should be readable by Claude Desktop)

**Error: Invalid JSON**
- Validate your JSON syntax using a JSON validator
- Check for missing commas or brackets
- Ensure proper escaping of backslashes in paths

## Example Complete Configuration

Here's a complete working example:

```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/Users/username/projects/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://demo.perfexcrm.com",
        "PERFEX_API_TOKEN": "8f2e4b1c7d3a9e5f6b2d8a4c1e7f3b9d",
        "PERFEX_API_TIMEOUT": "30000",
        "PERFEX_API_RETRY_ATTEMPTS": "3",
        "PERFEX_LOG_LEVEL": "info"
      }
    }
  }
}
```

## Verification

After configuration:

1. **Restart Claude Desktop** completely
2. **Open a new conversation** in Claude
3. **Test a simple command** like "List all customers"
4. **Check for errors** in Claude's response

If everything is working, you should see customer data returned from your PerfexCRM instance.

## Security Considerations

- **Never commit** your `claude_desktop_config.json` with real credentials to version control
- **Use environment variables** for credentials when possible
- **Regularly rotate** your API tokens
- **Limit API permissions** to only what's needed
- **Use HTTPS** for your PerfexCRM instance