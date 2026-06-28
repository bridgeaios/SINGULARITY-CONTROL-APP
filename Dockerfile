FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package.json and install dependencies
COPY package*.json ./
RUN npm ci

# Copy the rest of the application
COPY . .

# Build the application
RUN npm run build

# Expose the production governed port
EXPOSE 3011

# Start the application using the governed startup path
CMD ["npm", "run", "start:governed"]
