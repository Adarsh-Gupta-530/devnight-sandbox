# Application Configuration Management

The application uses a centralized configuration module (`config.js`) to load, validate, and provide safe defaults for environment variables, supporting both development and production environments.

## Configuration Variables

| Variable Name | Type | Required? | Default (Development) | Default (Production) | Description |
| --- | --- | --- | --- | --- | --- |
| `NODE_ENV` | string | No | `development` | `development` | The runtime environment (`development` or `production`). |
| `PORT` | number | No | `3000` | `8080` | The port the server listens on. |
| `LOG_LEVEL` | string | No | `debug` | `info` | Logging verbosity level. |
| `HOST` | string | No | `localhost` | `0.0.0.0` | Host interface to bind to. |
| `DATABASE_URL` | string | **Yes** (in production) | `sqlite://dev.db` | *None* (throws if missing) | Database connection string. |

## Usage

```javascript
const { loadConfig } = require("./config");
const config = loadConfig(); // Reads from process.env by default
```
