# 1. Build stage
FROM python:3.12-slim AS builder

WORKDIR /app

# Install uv for faster package installation
RUN pip install uv

# Install dependencies using uv
COPY requirements.txt .
RUN uv pip install --system --no-cache -r requirements.txt

# 2. Final stage
FROM python:3.12-slim

WORKDIR /app

# Copy installed dependencies and executables from builder
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin

# Copy application code
COPY . .

# Expose port and run the application
EXPOSE 8000
CMD ["gunicorn", "-k", "uvicorn.workers.UvicornWorker", "-w", "4", "-b", "0.0.0.0:8000", "main:app"]
