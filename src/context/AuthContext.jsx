import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [authLoading, setAuthLoading] =
    useState(true);

  useEffect(() => {
    try {
      const token =
        localStorage.getItem(
          "hikbasket-token"
        );

      const admin =
        localStorage.getItem(
          "hikbasket-admin"
        );

      if (token && admin) {
        setUser({
          token,
          ...JSON.parse(admin),
        });
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error(
        "Unable to restore admin session:",
        error
      );

      localStorage.removeItem(
        "hikbasket-token"
      );

      localStorage.removeItem(
        "hikbasket-admin"
      );

      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const login = ({
    token,
    admin,
  }) => {
    localStorage.setItem(
      "hikbasket-token",
      token
    );

    localStorage.setItem(
      "hikbasket-admin",
      JSON.stringify(admin)
    );

    setUser({
      token,
      ...admin,
    });

    setAuthLoading(false);
  };

  const logout = () => {
    localStorage.removeItem(
      "hikbasket-token"
    );

    localStorage.removeItem(
      "hikbasket-admin"
    );

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        authLoading,
        isAuthenticated:
          Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}