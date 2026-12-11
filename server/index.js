const express = require('express');

const app = express();
const port = Number(process.env.PORT) || 3000;
const modelApiUrl = (process.env.ML_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const modelApiTimeout = 10000;

app.use(express.json({ limit: '16kb' }));

class ApiError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

async function requestModelApi(path, options = {}) {
  let response;
  try {
    response = await fetch(`${modelApiUrl}${path}`, {
      ...options,
      signal: AbortSignal.timeout(modelApiTimeout),
    })
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new ApiError('The prediction service timed out.', 504);
    }

    throw new ApiError('The prediction service is unavailable. Start the model API and try again.', 503);
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new ApiError('The prediction service returned an invalid response.', 502);
  }

  return { response, body };
}

app.get('/', (req, res) => {
  res.json({
    name: 'Titanic Survival Predictor API',
    endpoints: ['/health', '/api/health', '/api/predict'],
  });
});

app.get(['/health', '/api/health'], async (req, res) => {
  const { response } = await requestModelApi('/health');
  if (!response.ok) {
    return res.status(503).json({ status: 'degraded', model_api: 'unavailable' });
  }

  return res.json({ status: 'ok', model_api: 'ok' });
});

app.post('/api/predict', async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ detail: 'Request body must be a JSON object.' });
  }

  const { response, body } = await requestModelApi('/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req.body),
  });

  return res.status(response.status).json(body);
});

app.use('/api', (req, res) => {
  res.status(404).json({ detail: 'API route not found.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ detail: 'Request body must contain valid JSON.' });
  }

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  const detail = statusCode === 500 ? 'An unexpected server error occurred.' : error.message;
  console.error(`[server] ${error.message}`);
  return res.status(statusCode).json({ detail });
});

app.listen(port, () => {
  console.log(`Titanic API server listening on http://127.0.0.1:${port}`);
});
