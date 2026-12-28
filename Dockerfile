# Static build for the HDFC issue dossier. Built by Dokploy from this repo.
# nginx serves one page plus the evidence files; no runtime, no build step here
# beyond the COPYs (public/index.html is generated on the release machine).
FROM nginx:alpine

COPY nginx-default.conf /etc/nginx/conf.d/default.conf
COPY index.html  /usr/share/nginx/html/index.html
COPY og-card.png /usr/share/nginx/html/og-card.png
COPY robots.txt  /usr/share/nginx/html/robots.txt
COPY sitemap.xml /usr/share/nginx/html/sitemap.xml
COPY assets/     /usr/share/nginx/html/assets/
COPY files/      /usr/share/nginx/html/files/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
