import * as React from "react";
import { afterAll, afterEach, beforeAll, describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { useAuth } from "@/ui/hooks/useAuth";
import { makeValidJwt } from "../helpers/factories";
import { loginSuccessHandler, loginErrorHandler } from "../helpers/msw-handlers";

// ── MSW server ────────────────────────────────────────────────────────────────

const MOCK_USER = {
  id: "user_1",
  email: "jane@example.com",
  firstName: "Jane",
  lastName: "Doe",
  tier: "standard",
  points: 120,
  createdAt: "2024-01-01T00:00:00.000Z",
};

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
afterEach(() => {
  server.resetHandlers();
  // Reset Zustand store between tests
  useAuth.setState({ user: null, token: null, isLoading: false, error: null });
});
afterAll(() => server.close());

// ── Minimal component to exercise the store ───────────────────────────────────

function AuthTestHarness() {
  const { user, isLoading, error, signIn, signOut } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  return (
    <div>
      {user ? (
        <>
          <p data-testid="user-name">{user.firstName} {user.lastName}</p>
          <p data-testid="user-email">{user.email}</p>
          <button onClick={signOut}>Sign out</button>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await signIn(email, password);
          }}
        >
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Signing in…" : "Sign in"}
          </button>
          {error && <p data-testid="error">{error}</p>}
        </form>
      )}
    </div>
  );
}

function renderHarness() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AuthTestHarness />
    </QueryClientProvider>
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("useAuth — sign-in flow", () => {
  it("shows the sign-in form when user is null", () => {
    renderHarness();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("sets user in store after successful login", async () => {
    const user = userEvent.setup();
    server.use(loginSuccessHandler(MOCK_USER, makeValidJwt()));
    renderHarness();

    await user.type(screen.getByPlaceholderText("Email"), "jane@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
      expect(screen.getByTestId("user-name")).toHaveTextContent("Jane Doe")
    );
    expect(screen.getByTestId("user-email")).toHaveTextContent("jane@example.com");
  });

  it("shows error message on failed login", async () => {
    const user = userEvent.setup();
    server.use(loginErrorHandler("Invalid email or password"));
    renderHarness();

    await user.type(screen.getByPlaceholderText("Email"), "bad@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByTestId("error")).toHaveTextContent("Invalid email or password");
  });

  it("shows loading state while signing in", async () => {
    // Delay the response so we can observe loading
    server.use(
      graphql.mutation("Login", async () => {
        await new Promise((r) => setTimeout(r, 100));
        return HttpResponse.json({
          data: { login: { user: MOCK_USER, token: makeValidJwt(), error: null } },
        });
      })
    );
    const user = userEvent.setup();
    renderHarness();

    await user.type(screen.getByPlaceholderText("Email"), "jane@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByRole("button", { name: "Signing in…" })).toBeDisabled();
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Signing in…" })).not.toBeInTheDocument()
    );
  });

  it("shows generic error on network failure", async () => {
    server.use(
      graphql.mutation("Login", () => { throw new Error("Network error"); })
    );
    const user = userEvent.setup();
    renderHarness();

    await user.type(screen.getByPlaceholderText("Email"), "jane@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByTestId("error")).toHaveTextContent(/Unable to connect/i);
  });
});

describe("useAuth — sign-out flow", () => {
  it("clears user and token on sign-out", async () => {
    const user = userEvent.setup();
    // Seed the store with a logged-in user
    useAuth.setState({ user: MOCK_USER as any, token: makeValidJwt() });
    renderHarness();

    expect(screen.getByTestId("user-name")).toHaveTextContent("Jane Doe");
    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() =>
      expect(screen.getByPlaceholderText("Email")).toBeInTheDocument()
    );
  });
});

describe("useAuth.getToken", () => {
  it("returns the token when it is valid", () => {
    const token = makeValidJwt();
    useAuth.setState({ user: MOCK_USER as any, token });
    expect(useAuth.getState().getToken()).toBe(token);
  });

  it("returns null when the token is expired", () => {
    useAuth.setState({
      user: MOCK_USER as any,
      token: makeValidJwt(-60), // expired 60s ago
    });
    expect(useAuth.getState().getToken()).toBeNull();
  });

  it("returns null when no token is stored", () => {
    useAuth.setState({ user: null, token: null });
    expect(useAuth.getState().getToken()).toBeNull();
  });
});
