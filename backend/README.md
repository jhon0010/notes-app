# Backend README

## How to run it

- `cd backend` – enter the Spring Boot project root.
- `./mvnw spring-boot:run` – downloads dependencies and starts the API on http://localhost:8080 (requires Java 17+ and a running PostgreSQL instance reachable via the connection string in `src/main/resources/application.yaml`).
- `SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:5432/ensolvers SPRING_DATASOURCE_USERNAME=<user> SPRING_DATASOURCE_PASSWORD=<pass> ./mvnw spring-boot:run` – override DB credentials without editing files.
- `./mvnw clean package` – builds the executable JAR (`target/notes-backend-0.0.1-SNAPSHOT.jar`). Run it with `java -jar target/...jar` for production-like usage.
- Optional sanity check: `./mvnw test` (currently just verifies the context loads; expand with real tests as features arrive).

## Folder structure

```
backend/
├── pom.xml                     # Maven coordinates + Spring Boot deps
├── mvnw* & .mvn/               # Maven Wrapper for reproducible builds
├── src/
│   ├── main/
│   │   ├── java/com/ensolvers/notes/
│   │   │   ├── NotesBackendApplication.java   # Bootstraps Spring
│   │   │   ├── controller/NoteController.java # REST endpoints
│   │   │   ├── service/NoteService.java       # Business rules
│   │   │   ├── repository/NoteRepository.java # JPA gateway
│   │   │   ├── model/Note.java                # ORM entity
│   │   │   └── dto/config/... (room for future layers)
│   │   └── resources/application.yaml         # DB + server config
│   └── test/java/...                          # Spring tests live here
└── README.md                                  # Backend-specific notes
```

This mirrors a standard controller → service → repository layering, leaving clear places for DTOs, mappers, configuration, and future modules (e.g., tag management, authentication). Since this deliverable is purely backend, the “example files” are shown as the entry point, REST controller, and service instead of React components.

## Architecture notes

- **Layered boundaries:** Controllers expose HTTP contracts only; services encapsulate business rules (archiving, timestamps); repositories isolate persistence. This keeps each responsibility testable, promotes reuse, and satisfies Ensolvers’ request for explicit layering.
- **Domain-first modeling:** `model/Note` represents the relational entity once, so controllers, services, and repositories share the same source of truth and ORMs can evolve with migrations (Phase 2 tags fit naturally via the `@ElementCollection`).
- **Configuration isolation:** `application.yaml` centralizes DB/server tuning and is easily overridden via environment variables, which helps automation scripts mentioned in the exercise.
- **Wrapper + Maven:** Shipping `mvnw` and a clean `pom.xml` removes external toolchain drift—contributors can run commands without installing Maven and still benefit from dependency locking via Spring Boot’s BOM.
- **Extension-ready packages:** Empty-but-reserved dto, config, or integration packages make room for request/response models, mappers, and future adapters (login, filtering, etc.) without refactoring existing classes when Phase 2 requirements arrive.

## Helpful Docker commands

- `docker build -f docker/postgres.Dockerfile -t ensolvers-postgres .`
- `docker run -d --name ensolvers-pg -p 5432:5432 ensolvers-postgres`
- `docker start ensolvers-pg`
