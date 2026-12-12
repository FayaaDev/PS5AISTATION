FROM python:3.13-slim-bookworm
RUN apt-get update \
    && apt-get install -y --no-install-recommends git poppler-utils tesseract-ocr-eng tesseract-ocr-ara tesseract-ocr \
    && rm -rf /var/lib/apt/lists/*
CMD ["python3", "-I", "/app/telegram-workspace.py"]
