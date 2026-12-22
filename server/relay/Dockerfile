FROM python:3.15-alpine
RUN apk upgrade --no-cache && apk add --no-cache su-exec
WORKDIR /app
COPY requirements.txt requirements-dev.txt ./
RUN pip install --no-cache-dir -r requirements-dev.txt
COPY app.py report.py test_app.py entrypoint.sh ./
# The image does not build if the relay's own tests fail.
RUN python -m pytest -q test_app.py && pip uninstall -y pytest
RUN adduser -D -u 10001 relay && mkdir -p /data
ENV RELAY_DB=/data/relay.sqlite3
EXPOSE 8000
ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["gunicorn", "--workers", "1", "--threads", "4", "--bind", "0.0.0.0:8000", "--access-logfile", "-", "app:app"]
