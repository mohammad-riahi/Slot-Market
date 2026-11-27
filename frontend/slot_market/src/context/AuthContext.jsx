import { children, createContext, useContext, useState } from "react";

// below is the space for saving data
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // below func only runs when
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
    //using JSON.parsed to change string to object so we can use the data in it
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  const login = (userData, accessToken) => {
    setUser(userData);
    setToken(accessToken);

    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", accessToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

//making a custome hook
export const useAuth = () => {
  return useContext(AuthContext);
};
