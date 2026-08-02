import {
  createContext,
  useContext,
  useState,
} from "react";

const UserAuthContext = createContext(null);

export function UserAuthProvider({ children }) {
  const restoreCustomer = () => {
    try {
      const token = localStorage.getItem(
        "hikbasket-user-token"
      );

      const savedUser = localStorage.getItem(
        "hikbasket-user"
      );

      if (!token || !savedUser) {
        return null;
      }

      const parsedUser = JSON.parse(savedUser);

      return {
        token,
        ...parsedUser,
      };
    } catch (error) {
      console.error(
        "Unable to restore customer session:",
        error
      );

      localStorage.removeItem(
        "hikbasket-user-token"
      );

      localStorage.removeItem(
        "hikbasket-user"
      );

      return null;
    }
  };

  // Restore immediately when React starts
  const [customer, setCustomer] = useState(
    restoreCustomer
  );

  const loginUser = ({ token, user }) => {
    localStorage.setItem(
      "hikbasket-user-token",
      token
    );

    localStorage.setItem(
      "hikbasket-user",
      JSON.stringify(user)
    );

    setCustomer({
      token,
      ...user,
    });
  };

  const logoutUser = () => {
    localStorage.removeItem(
      "hikbasket-user-token"
    );

    localStorage.removeItem(
      "hikbasket-user"
    );

    setCustomer(null);
  };

  return (
    <UserAuthContext.Provider
      value={{
        customer,
        loginUser,
        logoutUser,

        // Because localStorage is restored synchronously,
        // there is no waiting phase.
        authLoading: false,

        isUserAuthenticated: Boolean(customer),
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  const context = useContext(UserAuthContext);

  if (!context) {
    throw new Error(
      "useUserAuth must be used inside UserAuthProvider"
    );
  }

  return context;
}