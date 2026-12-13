import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, storage } from "../api/client";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (storage.getToken() ? storage.getUser() : null));

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authApi.login({ email, password });
    storage.save(data.access, data.user);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    async (name, email, password) => {
      await authApi.register({ name, email, password });
      return login(email, password); // sign the new user straight in
    },
    [login]
  );

  const updateUser = useCallback((next) => {
    storage.save(storage.getToken(), next);
    setUser(next);
  }, []);

  const logout = useCallback(() => {
    storage.clear();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAdmin: !!user?.is_admin, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
