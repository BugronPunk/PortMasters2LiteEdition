FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PM_DB_PATH=/data/portmasters.db

WORKDIR /app
RUN mkdir /data

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY server.py .
COPY backend backend
COPY frontend frontend

EXPOSE 8765
CMD ["python", "server.py"]
