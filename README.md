# Titanic Survival Predictor

A passenger survival prediction app with a React interface, an Express API server, and a FastAPI service that loads a trained scikit-learn pipeline.

## Project structure

```text
client/       React + Vite user interface
server/       Express API and proxy to the model service
ml_api/       FastAPI prediction service and trained model
```

## Screenshots

### Main

![Main screen](./main.png)

### Prediction

![Prediction form](./pred.png)

## Requirements

- Node.js 20 or newer
- Python 3.13 recommended for the pinned scikit-learn dependency
- A Windows environment permitted to load the required Python packages

The model is stored at `ml_api/model/pipe.pkl`. Scikit-learn pickles can depend on the version used to create them. The API requirements currently pin scikit-learn to `1.6.1`; use a version compatible with the model.

## Run locally on Windows

Run each service in a separate PowerShell terminal. Start the model API first.

### 1. Start the Python model API

```powershell
cd .\ml_api
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app:app --reload --port 8000
```

The API health endpoint is `http://127.0.0.1:8000/health`; interactive API documentation is at `http://127.0.0.1:8000/docs`.

### 2. Start the Express server

```powershell
cd .\server
npm install
npm run dev
```

The server listens on port `3000` by default and forwards prediction requests to the Python API on port `8000`.

### 3. Start the React client

```powershell
cd .\client
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. Vite forwards `/api` requests to Express, so the browser does not call the Python service directly.

## API routes

### Express server

- `GET /` - service information
- `GET /health` or `GET /api/health` - checks the model API
- `POST /api/predict` - forwards a passenger profile to the model API

### Python model API

- `GET /health`
- `POST /predict`

Example request:

```json
{
  "pclass": 1,
  "sex": "female",
  "age": 28,
  "sibsp": 0,
  "parch": 0,
  "fare": 32.5,
  "embarked": "S"
}
```

`age` and `embarked` may be `null`. `sex` must be `female` or `male`; `embarked` must be `C`, `Q`, or `S`.

Example response:

```json
{
  "prediction": 1,
  "survived": true,
  "survival_probability": 0.75
}
```

The probability in this example is illustrative. Predictions are model estimates, not historical records or guarantees.

## Configuration

The Express server supports:

- `PORT` - Express port; defaults to `3000`
- `ML_API_URL` - Python API base URL; defaults to `http://127.0.0.1:8000`

For example, in PowerShell:

```powershell
$env:ML_API_URL = "http://127.0.0.1:8000"
npm run dev
```

## Troubleshooting

### Python reports `Could not find platform independent libraries <prefix>`

The Python installation or virtual environment cannot locate its standard library. Repair or reinstall Python, then create a fresh virtual environment using the intended interpreter.

### Windows Application Control blocks `_isfinite.cp314-win_amd64.pyd`

This is a Windows policy block of scikit-learn's native extension, not an application route error. Ask the administrator to approve the trusted Python/package installation. Do not disable or work around the policy.

### The UI reports that the prediction service is unavailable

Check that the Python API is running and `http://127.0.0.1:8000/health` responds with `{"status":"ok"}`. Then check Express at `http://127.0.0.1:3000/health`. Express returns `503` while the model API is unavailable.
