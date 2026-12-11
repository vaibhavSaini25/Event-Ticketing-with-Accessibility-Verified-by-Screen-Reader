import { useState } from "react";
import AuthContext from "./AuthContext.js";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("eventease-current-user") || "null"
      );
    } catch {
      localStorage.removeItem("eventease-current-user");
      return null;
    }
  });

  const login = (user) => {
    if (!user || !user.email) {
      throw new Error("Invalid user details.");
    }

    const userData = {
      name: user.name || "User",
      email: user.email,
    };

    localStorage.setItem(
      "eventease-current-user",
      JSON.stringify(userData)
    );

    setCurrentUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("eventease-current-user");
    setCurrentUser(null);
  };

  const isAuthenticated = Boolean(currentUser);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}