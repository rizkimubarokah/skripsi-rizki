#!/usr/bin/env bash
# scaffold_frontend.sh
# Step 1: Create React project with Vite
npx -y create-vite@latest frontend -- --template react

# Step 2: Install dependencies
cd frontend
npm install

# Step 3: Install additional packages (React Router, Axios for API calls)
npm install react-router-dom axios

echo "✅ Frontend scaffolded successfully in ./frontend"
echo "Run 'cd frontend && npm run dev' to start dev server"
