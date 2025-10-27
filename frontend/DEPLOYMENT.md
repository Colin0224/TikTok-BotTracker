# Deployment Guide

This guide covers deploying the Bot Instance Monitor dashboard to various platforms.

## Build for Production

First, create a production build:

```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

## Environment Configuration

Before deploying, ensure your production API URL is set. You have two options:

### Option 1: Environment Variable at Build Time
Set the environment variable before building:

```bash
VITE_API_BASE_URL=https://api.yourcompany.com npm run build
```

### Option 2: Use .env.production
Create a `.env.production` file:

```
VITE_API_BASE_URL=https://api.yourcompany.com
```

Then build normally:
```bash
npm run build
```

## Deployment Options

### 1. Static File Hosting (Recommended)

The dashboard is a static single-page application and can be hosted on any static file server.

#### Nginx

1. Copy the `dist/` folder to your server
2. Configure Nginx:

```nginx
server {
    listen 80;
    server_name monitor.yourcompany.com;
    root /var/www/bot-monitor/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Optional: Add CORS headers if needed
    location /api/ {
        proxy_pass http://your-backend-server:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Apache

Add this to your `.htaccess` in the `dist/` folder:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### 2. Netlify

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Build and deploy:
```bash
npm run build
netlify deploy --prod --dir=dist
```

Or connect your Git repository to Netlify:
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variables: Add `VITE_API_BASE_URL`

### 3. Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel --prod
```

Or connect your Git repository to Vercel.

### 4. AWS S3 + CloudFront

1. Build the application:
```bash
npm run build
```

2. Create an S3 bucket and enable static website hosting

3. Upload the `dist/` folder contents to S3:
```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

4. Create a CloudFront distribution pointing to your S3 bucket

5. Configure error pages to redirect to `index.html` for SPA routing

### 5. Docker

Create a `Dockerfile`:

```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Create `nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

Build and run:
```bash
docker build --build-arg VITE_API_BASE_URL=https://api.yourcompany.com -t bot-monitor .
docker run -p 80:80 bot-monitor
```

### 6. Kubernetes

Create `deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: bot-monitor
spec:
  replicas: 2
  selector:
    matchLabels:
      app: bot-monitor
  template:
    metadata:
      labels:
        app: bot-monitor
    spec:
      containers:
      - name: bot-monitor
        image: your-registry/bot-monitor:latest
        ports:
        - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: bot-monitor
spec:
  selector:
    app: bot-monitor
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer
```

Deploy:
```bash
kubectl apply -f deployment.yaml
```

## Post-Deployment Checklist

- [ ] Verify the dashboard loads correctly
- [ ] Check that the API connection works
- [ ] Test auto-refresh functionality (wait 5+ seconds)
- [ ] Verify pagination works if you have multiple pages
- [ ] Check responsive layout on different screen sizes
- [ ] Confirm status indicators update correctly
- [ ] Test error handling by temporarily stopping the backend
- [ ] Check browser console for any errors
- [ ] Verify CORS configuration if API and frontend are on different domains

## Performance Optimization

### CDN Configuration
- Enable gzip compression
- Set cache headers for static assets
- Use HTTP/2

### Monitoring
Consider adding:
- Application Performance Monitoring (APM)
- Error tracking (e.g., Sentry)
- Analytics (e.g., Google Analytics)

### Security
- Use HTTPS in production
- Configure Content Security Policy (CSP)
- Set appropriate CORS headers on your API
- Use environment variables for sensitive configuration

## Troubleshooting

### Dashboard shows "Error: Could not connect to the monitoring service"
- Check that `VITE_API_BASE_URL` is correct
- Verify the backend API is accessible from the frontend's network
- Check CORS configuration on the backend
- Verify firewall rules allow the connection

### Blank page after deployment
- Check browser console for errors
- Verify the build was successful
- Check that all static assets are accessible
- Ensure the web server is configured for SPA routing

### Stale data showing
- Clear browser cache
- Check that auto-refresh is working (should update every 5 seconds)
- Verify the API is returning fresh data

## Support

For deployment issues, check:
1. Build logs for errors
2. Browser console for client-side errors
3. Network tab for API call failures
4. Server logs for backend errors
