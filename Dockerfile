# Dockerfile for Django + React (Vite) on Render
FROM python:3.11-slim

# Install system dependencies and Node.js (v20)
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    gcc \
    ca-certificates curl gnupg && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    rm -rf /var/lib/apt/lists/*

# Set Python environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Create work directory
WORKDIR /app

# Install Python dependencies (cached layer)
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Install Node dependencies (cached layer)
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Copy application source code
COPY backend/ ./backend/
COPY src/ ./src/
COPY public/ ./public/
COPY entrypoint.sh ./
RUN chmod +x entrypoint.sh

# Expose the port Render provides via $PORT
EXPOSE $PORT

# Use entrypoint to build frontend, run migrations, collect static, then start Gunicorn
ENTRYPOINT ["./entrypoint.sh"]
