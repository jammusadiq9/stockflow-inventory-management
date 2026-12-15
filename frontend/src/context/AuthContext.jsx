
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(() => {
    const id = sessionStorage.getItem("user_id");
    const name = sessionStorage.getItem("user_name");
    const email = sessionStorage.getItem("user_email");
    const role = sessionStorage.getItem("user_role");
    const token = sessionStorage.getItem("access_token");

    if (!token) return null;

    return { id, name, email, role, token };
  });

  const login = (userData) => {
    sessionStorage.setItem("access_token", userData.access_token);
    sessionStorage.setItem("user_id", userData.id);
    sessionStorage.setItem("user_name", userData.name);
    sessionStorage.setItem("user_email", userData.email);
    sessionStorage.setItem("user_role", userData.role);

    setUser({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      token: userData.access_token,
    });
  };

  const logout = () => {
    sessionStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
