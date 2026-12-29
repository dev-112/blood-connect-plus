FROM node:24-bookworm-slim AS build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/index.html frontend/vite.config.js ./
COPY frontend/src ./src
ENV VITE_API_URL=/api
RUN npm run build

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PUBLIC_DEMO=true
WORKDIR /app
COPY requirements-review.txt .
RUN pip install --no-cache-dir -r requirements-review.txt
COPY backend/ ./backend/
COPY demo_schema.sql indian_locations.json ./
COPY --from=build /app/frontend/dist ./frontend/dist
EXPOSE 8000
CMD ["sh", "-c", "python -m backend.seed_demo && exec uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
