// Shares "who is logged in" with every component. Provided in main.jsx;
// read with useAuth() (NavBar uses it to choose Login vs. Profile/Logout).
// Phase 0 stub: nobody is ever logged in. Phase 2 fills this in.

import { createContext, useContext } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // TODO (Phase 2): load the user from GET /api/auth/me on start,
  // and add login, logout, and register functions.
  const user = null;

  function logout() {
    // TODO (Phase 2): call POST /api/auth/logout and clear the user.
  }

  return <AuthContext.Provider value={{ user, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
