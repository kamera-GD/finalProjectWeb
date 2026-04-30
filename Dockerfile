# ============================
# Stage 1: Build Tailwind CSS
# ============================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files and install ALL dependencies (including devDependencies for Tailwind)
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build Tailwind CSS
RUN npx @tailwindcss/cli -i ./public/css/input.css -o ./public/css/output.css

# ============================
# Stage 2: Production image
# ============================
FROM node:20-alpine

WORKDIR /app

# Copy package files and install production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev

# Copy source code from host
COPY . .

# Copy compiled CSS from builder stage
COPY --from=builder /app/public/css/output.css ./public/css/output.css

# Create uploads directory
RUN mkdir -p /app/public/uploads

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "server.js"]
