import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { api, hasToken, setToken } from "./api";
import { Person, Project } from "./domain";
import { useQueryClient } from "@tanstack/react-query";

const Auth = createContext<{
  user: Person | null;
  loading: boolean;
  login: (token: string, user: Person) => void;
  logout: () => void;
}>({ user: null, loading: true, login: () => {}, logout: () => {} });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Person | null>(null);
  const [loading, setLoading] = useState(hasToken());
  const client = useQueryClient();
  const logout = () => {
    setToken(null);
    setUser(null);
    client.clear();
  };
  useEffect(() => {
    if (hasToken())
      api<Person>("/auth/me")
        .then(setUser)
        .catch(() => {
          setToken(null);
          setUser(null);
        })
        .finally(() => setLoading(false));
    const expire = () => {
      setUser(null);
      client.clear();
    };
    window.addEventListener("session-expired", expire);
    return () => window.removeEventListener("session-expired", expire);
  }, [client]);
  return (
    <Auth.Provider
      value={{
        user,
        loading,
        logout,
        login: (token, person) => {
          client.clear();
          setToken(token);
          setUser(person);
        },
      }}
    >
      {children}
    </Auth.Provider>
  );
}
export const useAuth = () => useContext(Auth);
export const ProjectContext = createContext<Project | null>(null);
export function useProject() {
  const project = useContext(ProjectContext);
  if (!project) throw new Error("Project context required");
  return project;
}
