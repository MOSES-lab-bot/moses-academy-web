FROM python:3.13-slim
WORKDIR /app
COPY public_server.py news.py public.html public.js public.css ./
COPY app.js learn.html learn.js learn.css ./
ENV PUBLIC_HOST=0.0.0.0
ENV PORT=10000
EXPOSE 10000
USER 10001
CMD ["python", "-u", "-B", "public_server.py"]
