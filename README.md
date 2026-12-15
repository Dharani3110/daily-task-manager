# Daily Task Manager

A small 3-tier task manager (MERN stack) that I built to practice Docker and CI/CD.
You can add tasks with a priority, category and due date, search them, filter them and mark them as done.

The main goal of this project was not the app itself, but how it is built, scanned and shipped:

- multi-stage Dockerfiles for frontend and backend
- docker compose with a named volume and two networks
- config in a `.env` file, the database password as a docker secret
- GitHub Actions: build -> Trivy scan -> push to Docker Hub

## How it works

```
browser --> frontend (nginx :8080) --> backend (express :5000) --> mongo (:27017)
            app-net                    app-net + db-net            db-net only
```

| Tier     | Tech                 | Notes                                              |
|----------|----------------------|----------------------------------------------------|
| Frontend | React (Vite) + nginx | nginx serves the build and proxies `/api` to backend |
| Backend  | Node.js + Express    | REST API, talks to mongo with mongoose             |
| Database | MongoDB 8            | data is stored in a named volume (`mongo-data`)    |

The database is on an `internal` network, so the frontend can not reach it and it has no internet access.
Only the frontend port is published to the host.

## Project structure

```
daily-task-manager/
├── backend/               express api + Dockerfile
├── frontend/              react app + nginx.conf + Dockerfile
├── secrets/               mongo password (not committed)
├── .github/workflows/     docker-ci.yml pipeline
├── docker-compose.yml
└── .env.example
```

## Run it with docker compose

You need Docker and Docker Compose installed.

```bash
git clone https://github.com/<your-github-username>/daily-task-manager.git
cd daily-task-manager

# 1. config
cp .env.example .env
# open .env and put your docker hub username

# 2. database password (secret)
cp secrets/mongo_password.txt.example secrets/mongo_password.txt
# open the file and change the password

# 3. build and start everything
docker compose up -d --build
```

Open http://localhost:8080

Useful commands:

```bash
docker compose ps              # check the containers and their health
docker compose logs -f backend # backend logs
docker compose down            # stop (data is kept in the volume)
docker compose down -v         # stop and delete the database volume too
```

To check that the volume works: add a task, run `docker compose down`, run `docker compose up -d` again and the task should still be there.

### Run the images from Docker Hub instead of building

After the pipeline has pushed the images:

```bash
docker compose pull
docker compose up -d
```

## Run without docker (development)

You need Node 22+ and a MongoDB running on localhost.

```bash
# terminal 1
cd backend
npm install
npm run dev

# terminal 2
cd frontend
npm install
npm run dev
```

Frontend opens on http://localhost:3000 (vite forwards `/api` calls to port 5000).

## CI/CD pipeline

File: `.github/workflows/docker-ci.yml`

1. **compose-check**: validates `docker-compose.yml`
2. **build-scan-push** (backend and frontend in parallel)
   - builds the image
   - scans it with **Trivy**, the pipeline fails on `HIGH` or `CRITICAL` vulnerabilities that have a fix
   - on a push to `main`: logs in and pushes `<sha>` and `latest` tags to Docker Hub

On pull requests it only builds and scans, it never pushes.

### Setup needed in GitHub

1. Create a Docker Hub access token: Docker Hub -> Account settings -> Personal access tokens (Read & Write).
2. In the GitHub repo go to Settings -> Secrets and variables -> Actions
   - **Variables** tab: `DOCKERHUB_USERNAME` = your docker hub username
   - **Secrets** tab: `DOCKERHUB_TOKEN` = the token from step 1
3. Push to `main` and watch the **Actions** tab.

The images are created on Docker Hub automatically on the first push.

## Secrets

- `.env` and `secrets/mongo_password.txt` are in `.gitignore`, only the `.example` files are committed
- the db password is passed with a docker secret (file mounted at `/run/secrets/`), so it does not show up in `docker inspect` or in the image
- `.dockerignore` keeps `.env` out of the images
- Docker Hub login uses an access token stored as a GitHub secret

## Troubleshooting

- **backend can't read the password file**: the backend runs as a non-root user inside the container. If you did `chmod 600` on the secret file and your Linux user id is not 1000, it can't be read. Use `chmod 644 secrets/mongo_password.txt`.
- **changed the password but login fails**: mongo only sets the root password the first time the volume is created. Run `docker compose down -v` and start again (this deletes the data).
- **Trivy fails the pipeline**: read the table in the log, then update the base image tag in the Dockerfile or the vulnerable npm package. Rebuilding also pulls newer base image patches.

## Things I want to add later

- tests for the API
- deploy to an AWS EC2 instance (provision it with Terraform)
- run it on Kubernetes
