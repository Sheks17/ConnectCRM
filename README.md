# ConnectCRM

A simple CRM learning project built with Vue and Spring Boot. See [AGENTS.md](AGENTS.md) for development standards and [CONTRIBUTING.md](CONTRIBUTING.md) for manual Git instructions.

## Stack and architecture

- Vue 3 Composition API, TypeScript, Pinia, Vue Router, and Vite.
- Java 21, Spring Boot 4.2, Spring Data JPA, and PostgreSQL.
- Vitest for frontend tests and JUnit for backend tests.

One frontend and one monolithic backend. Frontend views use components, Pinia stores, and HTTP services. Backend features use controller → service → repository layers with entities and request/response DTOs.

```text
frontend/src/                # components, views, stores, services, router, types, assets
backend/src/main/java/com/connectcrm/
                            # controller, service, repository, entity, dto, exception
backend/src/main/resources/  # application configuration and database migrations
backend/src/test/            # backend tests and test configuration
```

## Features

- Create, list, view, edit, and delete customer records.
- Customer ID, first/last name, email, phone, company, status, and creation date.
- Lead, Active, and Inactive statuses; names and email are required, phone/company are optional.
- Client/server validation, unique emails, loading states, retryable errors, and delete confirmation.
- Dashboard with a backend and database connection check.

Customer data and request state live in Pinia. IDs and creation dates are assigned by the backend. Emails are trimmed and lowercased. Authentication, interactions, tasks, search, and deployment are not implemented in this local portfolio version.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET / POST | `/api/customers` | List / create customers |
| GET / PUT / DELETE | `/api/customers/{id}` | View / update / delete a customer |

The API returns 201 for creation, 204 for deletion, 400 for invalid input, 404 for missing records, and 409 for duplicate emails. Validation errors include a `message` and `fieldErrors` map.

## Local setup

Install Node.js 24.12+ (Node 24), JDK 21 or 25, and PostgreSQL 17+. Set `JAVA_HOME` to your JDK. The included Maven wrapper downloads Maven automatically; first-time dependency installation needs internet access.

### 1. Create a database

Open SQL Shell (`psql`) or run `psql -U postgres -h localhost`, then enter:

```sql
CREATE ROLE connectcrm WITH LOGIN;
\password connectcrm
CREATE DATABASE connectcrm OWNER connectcrm;
\q
```

Choose a password at the prompt. Reuse an existing database/role if you already created them.

### 2. Start the backend

From the project root in PowerShell:

```powershell
cd backend
Copy-Item application-local.properties.example application-local.properties
```

Skip the copy if your local file already exists. Edit the copied file with your database settings:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/connectcrm
spring.datasource.username=connectcrm
spring.datasource.password=your-local-password
```

The local file is ignored by Git. Run from the `backend` directory so Spring can find it:

```powershell
.\mvnw.cmd spring-boot:run
```

On macOS/Linux, use `cp` to copy the example and `sh ./mvnw spring-boot:run`. Alternatively, omit the local file and set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in the backend environment.

Check [localhost:8080/api/health](http://localhost:8080/api/health): `{"status":"UP"}` confirms the application and database are healthy. If startup fails, check PostgreSQL is running and the credentials match. Keep the backend terminal open.

Flyway applies the versioned SQL migration in `backend/src/main/resources/db/migration` on startup. JPA then validates the schema (`ddl-auto=validate`); it does not recreate existing customer data. Add a new migration for future schema changes instead of editing an applied migration. See [Spring's migration documentation](https://docs.spring.io/spring-boot/how-to/data-initialization.html).

### 3. Start the frontend

In another terminal, from the project root:

```sh
cd frontend
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite forwards `/api` requests to port 8080; no frontend secrets or CORS changes are needed. If you change the backend port, update the proxy targets in `frontend/vite.config.ts`. Stop servers with **Ctrl+C**.

## Tests and builds

From `frontend`:

```sh
npm test
npm run build
```

From `backend` in PowerShell:

```powershell
.\mvnw.cmd verify
```

Use `sh ./mvnw verify` on macOS/Linux. Backend tests use isolated H2 databases and do not modify your local PostgreSQL data. A real PostgreSQL smoke check is separate from these automated tests.

Tests cover customer CRUD, input normalization and validation, duplicate emails, missing records, Pinia loading/error states, stale requests, and customer forms. For a PostgreSQL smoke check, add a disposable customer through the UI, edit it, reload to confirm persistence, then delete it and confirm it disappears from the list.

The frontend build is in `frontend/dist`; the backend JAR is in `backend/target`. From `backend`, run `java -jar target/connectcrm-0.0.1-SNAPSHOT.jar`. From `frontend`, run `npm run preview` to preview the build on port 4173 with the backend running.
