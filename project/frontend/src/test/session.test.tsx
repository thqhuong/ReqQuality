import { act, cleanup, fireEvent, render, screen } from "@testing-library/react/pure";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "../lib/session";
import { setToken } from "../lib/api";

const person = { id: "b", fullName: "Account B", email: "b@example.test" };
const oldPerson = { id: "a", fullName: "Account A", email: "a@example.test" };
const reply = (body: unknown, status = 200) => ({
  ok: status === 200, status,
  headers: { get: () => "application/json" }, json: async () => body,
}) as unknown as Response;
let resolveRestore: (response: Response) => void;
let client: QueryClient;
function Session() {
  const auth = useAuth();
  return <>
    <output>{auth.user?.fullName || "Signed out"}</output>
    <output>{auth.loading ? "Restoring" : "Ready"}</output>
    <button onClick={() => auth.login("token-b", person)}>Login B</button>
    <button onClick={auth.logout}>Logout</button>
  </>;
}
beforeEach(() => {
  setToken("token-a");
  global.fetch = jest.fn(() => new Promise<Response>((resolve) => { resolveRestore = resolve; }));
  client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><AuthProvider><Session /></AuthProvider></QueryClientProvider>);
});
afterEach(() => { cleanup(); client.clear(); setToken(null); });
test.each([200, 401])("a delayed restore %s cannot overwrite or expire the newly signed-in account", async (status) => {
  fireEvent.click(screen.getByText("Login B"));
  await act(async () => resolveRestore(reply(status === 200 ? oldPerson : { message: "Expired A" }, status)));
  expect(screen.getByText("Account B")).toBeInTheDocument();
  expect(screen.getByText("Ready")).toBeInTheDocument();
  expect(sessionStorage.getItem("reqquality.token")).toBe("token-b");
});
test("logout while restoring cannot resurrect the old account", async () => {
  fireEvent.click(screen.getByText("Logout"));
  await act(async () => resolveRestore(reply(oldPerson)));
  expect(screen.getByText("Signed out")).toBeInTheDocument();
  expect(screen.getByText("Ready")).toBeInTheDocument();
  expect(sessionStorage.getItem("reqquality.token")).toBeNull();
});
test("repeated login and logout ignores the initial restore", async () => {
  fireEvent.click(screen.getByText("Login B"));
  fireEvent.click(screen.getByText("Logout"));
  fireEvent.click(screen.getByText("Login B"));
  await act(async () => resolveRestore(reply(oldPerson)));
  expect(screen.getByText("Account B")).toBeInTheDocument();
  expect(sessionStorage.getItem("reqquality.token")).toBe("token-b");
});
test("an unmounted provider cannot clear a later session", async () => {
  cleanup();
  setToken("token-b");
  await act(async () => resolveRestore(reply({ message: "Expired A" }, 401)));
  expect(sessionStorage.getItem("reqquality.token")).toBe("token-b");
});
