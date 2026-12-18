# Server settings to add (nginx / OpenResty)

Checked on the live site 2026-12-18. Responses currently have **no compression** and **no Cache-Control**, and HSTS is only 7 days. Add inside the `server { ... }` block for redlinesiteservices.com, then `nginx -t && systemctl reload nginx`.

```nginx
# Compression (HTML/CSS/JS/XML/TXT; images are already compressed)
gzip on;
gzip_vary on;
gzip_comp_level 5;
gzip_min_length 512;
gzip_types text/plain text/css text/xml application/xml application/json application/javascript text/javascript image/svg+xml;

# Caching: images/CSS/JS for 30 days, HTML always revalidated
location ~* \.(?:jpg|jpeg|png|webp|svg|ico|woff2)$ { expires 30d; add_header Cache-Control "public"; access_log off; }
location ~* \.(?:css|js)$ { expires 7d; add_header Cache-Control "public"; }
location ~* \.(?:html)$ { add_header Cache-Control "no-cache"; }

# Headers (keep the ones already set; nginx add_header in a location block REPLACES inherited ones, so repeat them there if needed)
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;   # only after confirming every subdomain serves HTTPS
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
```

Also still open from earlier audits: `absolute_redirect off;` (avoid port in redirects), claim Yelp/BBB/Angi/Chamber listings and add them to `sameAs`.
