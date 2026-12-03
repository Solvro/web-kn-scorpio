#Base image with Node.js
FROM node:24-alpine

#Working dir
WORKDIR /app

#Enable corepack
RUN corepack enable

#Copy dependency manifests
COPY package.json pnpm-lock.yaml ./

#Install dependencies
RUN pnpm install --frozen-lockfile

#Copy application
COPY . .

#Build application
RUN pnpm build

#Environment
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

#Expose port
EXPOSE 3000

#Start application
CMD ["pnpm","start"]

