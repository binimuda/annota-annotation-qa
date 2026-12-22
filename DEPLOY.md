# Deploy to Vercel
1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import it.
3. Preset: Vite. Build command `npm run build`. Output directory `dist`. No environment variables.
4. Use Node 22 or later, then deploy.
5. Open the live URL, submit a task, refresh, and download one CSV.

Sections use hash URLs (`/#qa`), so no rewrite rules are needed. Data stays in each visitor's browser and does not move between domains.
