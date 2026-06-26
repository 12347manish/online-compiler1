FROM node:18-bullseye

RUN apt-get update && apt-get install -y \
    g++ \
    python3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN mkdir -p codes outputs

ENV PORT=5000
EXPOSE 5000

CMD ["node", "index.js"]
