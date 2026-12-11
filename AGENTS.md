# ConnectCRM — Development Guidelines

## Technology Stack

- Vue 3, TypeScript, Composition API
- Pinia and Vue Router
- Java and Spring Boot
- Spring Data JPA
- PostgreSQL
- Vitest and JUnit

## Architecture

- Use a simple, maintainable monolithic architecture.
- Avoid premature optimization and overengineering.
- Follow standard Vue and Spring Boot conventions.
- Use straightforward controller, service, repository, and entity layers.
- Keep frontend and backend responsibilities separate.
- Introduce abstractions only when necessary.
- Avoid microservices, Kubernetes, Redis, Kafka, CQRS, and complex design patterns for now.

## Coding Standards

- Use clear and descriptive variable and function names.
- Maintain consistent naming conventions and formatting.
- Prefer simple, readable functions over clever implementations.
- Avoid unnecessary dependencies, design patterns, and helper classes.
- Use comments to explain non-obvious logic.
- Use consistent validation and error handling.
- Write basic unit tests for important functionality.

## Development Workflow

- Implement one feature at a time.
- Explain architectural decisions and implementation choices.
- Ensure each feature works before moving to the next.
- Do not commit or push changes automatically. Leave review, staging, and committing to the user.
- Provide suggested conventional commit messages, such as:
  - `feat: add customer management`
  - `feat: implement Pinia customer store`
  - `fix: resolve form validation errors`
  - `test: add customer service unit tests`
  - `docs: update project README`
- Keep documentation accurate and concise.
- Do not rewrite existing commit attribution to conceal AI involvement.

## Recommended Folder Structure

```text
ConnectCRM/
├── frontend/
│   └── src/
│       ├── components/
│       ├── views/
│       ├── stores/
│       ├── services/
│       ├── router/
│       ├── types/
│       └── assets/
├── backend/
│   └── src/
│       ├── main/
│       │   ├── java/com/connectcrm/
│       │   │   ├── controller/
│       │   │   ├── service/
│       │   │   ├── repository/
│       │   │   ├── entity/
│       │   │   ├── dto/
│       │   │   └── exception/
│       │   └── resources/
│       └── test/
├── README.md
├── AGENTS.md
└── .gitignore
```

## Project Objective

Build a functional CRM application that serves as a practical learning project for an early-career software developer. Prioritize readability, maintainability, and code that can be understood, explained, and independently modified.
