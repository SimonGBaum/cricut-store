// Shares "who is logged in" with every component. Provided in main.jsx;
// read with useAuth(). NavBar uses it to choose Login vs. Profile/Logout, and
// the Login/Register pages (#18, #19) and RequireLogin (#21) will use it too.
//
// The login cookie is httpOnly (README section 11), so JavaScript can't read
// it. The only way to know who is logged in is to ask the server with
// GET /api/auth/me, once when the app starts.

import { createContext, useContext, useEffect, useState } from "react";
import { apiGet, apiSend } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // The logged-in user ({ id, email, firstName, lastName, role, ... }, never
  // passwordHash), or null when nobody is logged in.
  const [user, setUser] = useState(null);

  // True until /me has answered. Until then we don't know whether anyone is
  // logged in, so RequireLogin (#21) must wait. Otherwise a logged-in customer
  // who refreshes /profile would be sent to /login.
  const [loading, setLoading] = useState(true);

  // Runs once when the app starts. (In development, React's StrictMode runs
  // it twice on purpose to catch bugs. Asking /me twice is harmless.)
  useEffect(() => {
    apiGet("/api/auth/me")
      // /me answers with the user, or with null when nobody is logged in.
      .then(setUser)
      // If the server can't be reached, act logged out instead of breaking
      // every page. Trying to log in will show the real error.
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Logs in and remembers the user. If the email or password is wrong,
  // apiSend throws an Error with the server's message ("Email or password is
  // incorrect."), and the Login page (#19) shows err.message.
  async function login(email, password) {
    const loggedInUser = await apiSend("/api/auth/login", "POST", {
      email,
      password,
    });
    setUser(loggedInUser);
    return loggedInUser;
  }

  // Creates the account, then logs straight in. The register endpoint (#13)
  // doesn't start a session by itself, so this calls login() with the same
  // email and password. Errors (like "An account with that email already
  // exists.") are thrown for the register page (#18) to show.
  async function register({ email, password, firstName, lastName }) {
    await apiSend("/api/auth/register", "POST", {
      email,
      password,
      firstName,
      lastName,
    });
    return login(email, password);
  }

  // Ends the session on the server, then forgets the user here, so the
  // NavBar switches back to "Login" right away.
  async function logout() {
    await apiSend("/api/auth/logout", "POST");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
