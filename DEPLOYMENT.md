Automatic deployment setup

This repository includes two GitHub Actions workflows to enable automatic deployment when you push to the `main` branch.

1) Frontend (static client)
- Workflow: `.github/workflows/deploy-client.yml`
- Builds the React app in `client/` and deploys the `client/build` output to GitHub Pages using `peaceiris/actions-gh-pages`.
- No additional secrets required — the workflow uses the built-in `GITHUB_TOKEN`.

After the first successful run, enable Pages in your repository Settings → Pages and set the source to the `gh-pages` branch (the action will create/update it).

2) Backend (container image)
- Workflow: `.github/workflows/publish-backend.yml`
- Builds a Docker image from the `backend/` folder and pushes it to GitHub Container Registry (`ghcr.io/<owner>/online-compiler-backend`).
- The workflow uses the `GITHUB_TOKEN` to authenticate to GHCR. Make sure Packages permissions are enabled for Actions in your repository settings if needed.

Deploying the backend service
- After the image is published to GHCR you can deploy it to any container hosting provider (Render, Fly, DigitalOcean App Platform, AWS ECS, etc.).
- Many providers support automatic deploys from GHCR or GitHub — follow the provider docs and provide the image URL and any runtime environment variables (for example, ports, API keys).

Optional: Render or Heroku automated deploy
- If you want the workflow to automatically deploy the backend to a specific provider (Render, Heroku, etc.) we can add a step that calls the provider API or CLI. That requires adding repository secrets (API keys / service IDs).

Next steps for you
- Push this branch to GitHub (to `main`) to trigger the workflows.
- If you want me to also add a workflow that deploys the backend directly to Render (or another provider), tell me which provider and I'll add the template and list required repository secrets.

Vercel deployment (recommended for frontend)
- Workflow: `.github/workflows/deploy-to-vercel.yml`
- Purpose: Deploys the `client` directory to Vercel on push to `main` using the Vercel CLI.
- Required repository secret: `VERCEL_TOKEN` (create a Vercel Personal Token at https://vercel.com/account/tokens and add it under the repo Settings → Secrets).

Notes about backend hosting
- Vercel is optimized for static sites and serverless functions. Your backend currently expects a long-running Node process and includes a Dockerfile — it is better hosted on services that run containers (Fly.io, Render, Railway, DigitalOcean App Platform, etc.).
If you'd like, I can add a deploy workflow to automatically push the backend container to one of those providers — tell me which provider and I'll add the workflow and list required repo secrets.

DigitalOcean deployment (DOCR + App Platform)
- Workflow: `.github/workflows/publish-backend-digitalocean.yml`
- Purpose: Builds the Docker image from `backend/` and pushes to DigitalOcean Container Registry (DOCR). Optionally triggers a deployment on DigitalOcean App Platform if you provide an App ID.
- Required repository secrets:
	- `DO_API_TOKEN` — a DigitalOcean Personal Access Token with `read` and `write` for registry and `write` for apps. Create at https://cloud.digitalocean.com/account/api/tokens.
	- `DOCR_REGISTRY` — the short name of your DigitalOcean Container Registry (for example `myregistry`). Your image will be pushed to `registry.digitalocean.com/<DOCR_REGISTRY>/online-compiler-backend:latest`.
	- Optional: `DO_APP_ID` — your App Platform app ID to trigger an automatic deployment after the image is pushed.

How it works
- Create a Container Registry in the DigitalOcean control panel and note its short name (this is `DOCR_REGISTRY`).
- Create an App Platform app (Web Service) that pulls the container image from your DOCR repo, or leave it to be created later. If you provide `DO_APP_ID` the workflow will call the App Platform API to trigger a deployment after pushing the image.

Add secrets to GitHub: `DO_API_TOKEN`, `DOCR_REGISTRY`, and optionally `DO_APP_ID`. Push to `main` to run the workflow.

Creating the App automatically (one-time)
- A manual GitHub Action is included: `.github/workflows/create-do-app.yml`. It runs on `workflow_dispatch` so you can trigger it from the Actions tab.
- What to do:
	1. Add repo secrets `DO_API_TOKEN` and `DOCR_REGISTRY`.
	2. In GitHub Actions → Workflows, run the **Create DigitalOcean App Platform App** workflow.
	3. After it completes, the action log will print the created App ID. Copy that value and add it as the repository secret `DO_APP_ID` so future pushes automatically trigger app deployments.

Once `DO_APP_ID` is set, the publish workflow will push the image and trigger App Platform deployments automatically.
