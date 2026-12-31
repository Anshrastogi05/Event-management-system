# Testing with TDD

This project follows the Red-Green-Refactor cycle for new behavior:

1. **Red — write a failing test.** Add the expected behavior first and run the smallest relevant suite. The failure must demonstrate that the behavior is not implemented yet.
2. **Green — write minimum code to pass.** Implement only what is needed for the new test and rerun the suite.
3. **Refactor — improve the code.** Remove duplication and improve readability while keeping the tests green.

Run all tests from the repository root:

```sh
npm test
```

Run one side independently:

```sh
npm run test:backend
npm run test:frontend
```

The primary test tools are:

- **Jest** for backend unit/integration test orchestration.
- **Supertest** for HTTP requests against the Express app without opening a real port.
- **Vitest** for frontend unit tests and mocked API responses.

Backend tests use the real Express app but do not connect to MongoDB, Redis, or external providers. Frontend tests mock browser APIs/network responses, including non-2xx API responses. Legacy Node test commands remain available as `test:legacy` in each package.
