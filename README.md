# ConnectCRM

A CRM learning project built with Vue 3 and Spring Boot. This initial version provides a dashboard, routing, a shared connection store, and a backend health endpoint connected to PostgreSQL. Customer management is the next feature; customer records and authentication are not implemented yet.

## Stack and architecture

- Frontend: Vue 3 Composition API, TypeScript, Pinia, Vue Router, Vite, and Vitest.
- Backend: Java 21, Spring Boot 4.2, Spring MVC, Spring Data JPA, and JUnit.
- Database: PostgreSQL for local application runs; an isolated H2 database for automated backend tests only.

The application has one frontend and one monolithic backend. Components render the interface, stores hold shared state, and frontend services make HTTP requests. Future backend features will use controller → service → repository layers, with entities for persistence and DTOs for request/response data.

```text
ConnectCRM/
├── frontend/
│   └── src/
│       ├── assets/       # Shared styles
│       ├── components/   # Reusable UI
│       ├── views/        # Route pages
│       ├── stores/       # Pinia state
│       ├── services/     # HTTP calls
│       ├── router/       # Route definitions
│       └── types/        # Shared TypeScript types
├── backend/
│   ├── .mvn/wrapper/     # Maven wrapper configuration
│   ├── src/main/java/com/connectcrm/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── entity/
│   │   ├── dto/
│   │   └── exception/
│   ├── src/main/resources/
│   └── src/test/
├── AGENTS.md
└── README.md
```

The backend layer folders contain placeholders until their first feature needs them. Spring Boot Actuator supplies `GET /api/health`, including a database connectivity check, without a custom health controller. Only health is exposed, and database details are omitted from its response.

## Prerequisites

- Node.js 24.12 or newer in the Node 24 release line, with npm.
- JDK 21 or 25, with `JAVA_HOME` pointing to the JDK and Java on `PATH`.
- PostgreSQL 17 or newer, running locally, with access to the `postgres` administrator account.
- Git for your manual commits and pushes.

Maven does not need to be installed globally. The checked-in Maven wrapper downloads Maven on first use. Both npm installation and the first Maven run need internet access.

## 1. Create the local PostgreSQL database

Open PostgreSQL's SQL Shell (`psql`) or run this in a terminal where `psql` is on `PATH`:

```sh
psql -U postgres -h localhost
```

Run the following in `psql`. The `\password` command prompts for a password; use that same password in the backend configuration below.

```sql
CREATE ROLE connectcrm WITH LOGIN;
\password connectcrm
CREATE DATABASE connectcrm OWNER connectcrm;
\q
```

These commands are for a new local database. If the role or database already exists, reuse it and adjust the connection settings instead of recreating it.

## 2. Configure and start the backend

From the project root in PowerShell:

```powershell
cd backend
Copy-Item application-local.properties.example application-local.properties
```

Edit `backend/application-local.properties`, replacing the example password with the password you chose. This file is ignored by Git. The example contains:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/connectcrm
spring.datasource.username=connectcrm
spring.datasource.password=replace-with-your-local-password
```

Then, from the `backend` directory:

```powershell
.\mvnw.cmd spring-boot:run
```

For macOS/Linux, use `cp application-local.properties.example application-local.properties`, edit the copied file, then run `sh ./mvnw spring-boot:run`.

Keep this terminal open. The backend listens on [localhost:8080](http://localhost:8080). Open [the health endpoint](http://localhost:8080/api/health); a working backend and database return:

```json
{"status":"UP"}
```

The backend reads the local file relative to its working directory, so always run these commands inside `backend`. Alternatively, omit the local file and set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in the backend process environment. Standard Spring `SPRING_DATASOURCE_*` environment variables can also override datasource properties.

JPA uses `ddl-auto=validate`; it will not create, update, or delete your tables. This scaffold has no entities, so an empty database is sufficient. Add explicit schema changes with the first persistence feature.

## 3. Start the frontend

Open a second terminal at the project root:

```powershell
cd frontend
npm ci
npm run dev
```

Open [ConnectCRM on localhost:5173](http://localhost:5173). The dashboard checks the connection automatically. Use **Check connection** to retry after starting the backend.

Vite proxies `/api` requests to `http://localhost:8080`, so the browser uses one origin and no permissive CORS configuration is needed. The proxy is defined in `frontend/vite.config.ts` for development and local preview. There are no frontend secrets or required frontend environment variables.

Stop each server with **Ctrl+C** in its terminal.

## Tests and builds

From `frontend`:

```sh
npm test
npm run build
```

`npm test` runs Vitest once. `npm run test:unit` runs in watch mode. Tests cover health requests, connection failures, retry behavior, and the connection UI. The build checks TypeScript and writes the production frontend to `frontend/dist`.

From `backend` in PowerShell:

```powershell
.\mvnw.cmd verify
```

On macOS/Linux, use `sh ./mvnw verify`. JUnit tests load the application with the `test` profile and an in-memory H2 database, check the health endpoint, and confirm that other management endpoints are not exposed. These tests do not require or modify a PostgreSQL database, and do not replace a real PostgreSQL smoke check.

The backend build writes `backend/target/connectcrm-0.0.1-SNAPSHOT.jar`. To run it from `backend` with your local PostgreSQL configuration:

```sh
java -jar target/connectcrm-0.0.1-SNAPSHOT.jar
```

For a local preview of the built frontend, run `npm run preview` in `frontend` and open [localhost:4173](http://localhost:4173), with the backend still running. A deployment will need to serve the built frontend, forward `/api` to the backend, and fall back to `index.html` for frontend routes.

## Troubleshooting

- **Java or JAVA_HOME errors:** confirm `java -version` and `javac -version` report JDK 21 or 25, then open a new terminal after updating environment variables.
- **Connection refused or database authentication failure:** start PostgreSQL, check port 5432, and confirm the database name, role, and password in the ignored local configuration file.
- **Unresolved DB_PASSWORD:** create the local configuration file as above, or set `DB_PASSWORD` before launching the backend. Run from the `backend` directory.
- **Dashboard says connection unavailable:** check the backend terminal and `http://localhost:8080/api/health`, then retry. Health requests time out after five seconds.
- **Port already in use:** stop the existing process or update the relevant port configuration. If the backend port changes, also update both Vite proxy targets.
- **psql not found on Windows:** use the SQL Shell installed with PostgreSQL, or add PostgreSQL's `bin` directory to `PATH`.

## Review, commit, and push manually

No commits or pushes are performed automatically. If this folder is not yet a Git repository, run the following from the project root:

```sh
git init -b main
```

Set your identity for this repository, replacing both placeholders. Use an email associated with your GitHub account (or your GitHub-provided private email) if you want GitHub to associate your commits with that account.

```sh
git config user.name "Your Name"
git config user.email "your-email@example.com"
git config --get user.name
git config --get user.email
```

Review and stage the files yourself. Check that local passwords and generated folders are excluded before committing:

```sh
git status --short
git add .
git diff --cached --stat
git diff --cached
git commit -m "feat: initialize ConnectCRM frontend and backend"
```

Create an empty GitHub repository, replace the URL below, then push:

```sh
git remote add origin https://github.com/YOUR_USERNAME/ConnectCRM.git
git push -u origin main
```

If you already have an `origin` remote, inspect it with `git remote -v` instead of adding it again. Git records the configured author name and email when you **commit**; pushing uploads those commits using your authenticated account. Do not rewrite existing attribution to conceal AI involvement.

## References

- [Vue quick start](https://vuejs.org/guide/quick-start)
- [Spring Boot system requirements](https://docs.spring.io/spring-boot/system-requirements.html)
- [Spring Boot health and management endpoints](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
- [Project development guidelines](AGENTS.md)
