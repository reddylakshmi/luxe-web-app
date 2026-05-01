import "@testing-library/jest-dom/vitest";

// GraphQL endpoint intercepted by MSW in tests
process.env.NEXT_PUBLIC_GRAPHQL_URL = "http://localhost:4000/graphql";

