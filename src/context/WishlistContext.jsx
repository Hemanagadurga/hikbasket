import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";
import { useUserAuth } from "./UserAuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const {
    customer,
    isUserAuthenticated,
  } = useUserAuth();

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(
        "hikbasket-wishlist"
      );

      return saved
        ? JSON.parse(saved)
        : [];
    } catch {
      return [];
    }
  });

  const [wishlistLoading, setWishlistLoading] =
    useState(false);

  // ---------------------------------------
  // Helper: get product ID
  // ---------------------------------------

  const getProductId = (product) => {
    return product?._id || product?.id;
  };

  // ---------------------------------------
  // Keep localStorage for logged-out users
  // ---------------------------------------

  useEffect(() => {
    if (!isUserAuthenticated) {
      localStorage.setItem(
        "hikbasket-wishlist",
        JSON.stringify(wishlist)
      );
    }
  }, [
    wishlist,
    isUserAuthenticated,
  ]);

  // ---------------------------------------
  // Load MongoDB wishlist after login
  // ---------------------------------------

  useEffect(() => {
    const loadUserWishlist = async () => {
      if (
        !isUserAuthenticated ||
        !customer?.token
      ) {
        return;
      }

      try {
        setWishlistLoading(true);

        const response = await api.get(
          "/wishlist",
          {
            headers: {
              Authorization:
                `Bearer ${customer.token}`,
            },
          }
        );

        const mongoWishlist =
          response.data.wishlist || [];

        setWishlist(mongoWishlist);
      } catch (error) {
        console.error(
          "Unable to load user wishlist:",
          error
        );
      } finally {
        setWishlistLoading(false);
      }
    };

    loadUserWishlist();
  }, [
    isUserAuthenticated,
    customer?.token,
  ]);

  // ---------------------------------------
  // ADD TO WISHLIST
  // ---------------------------------------

  const addToWishlist = async (product) => {
    const productId =
      getProductId(product);

    if (!productId) {
      return;
    }

    const exists =
      wishlist.some(
        (item) =>
          getProductId(item) ===
          productId
      );

    if (exists) {
      return;
    }

    // Logged-out user:
    // save locally
    if (!isUserAuthenticated) {
      setWishlist(
        (currentWishlist) => [
          ...currentWishlist,
          product,
        ]
      );

      return;
    }

    // Logged-in user:
    // save in MongoDB
    try {
      const response =
        await api.post(
          "/wishlist",
          {
            productId,
          },
          {
            headers: {
              Authorization:
                `Bearer ${customer.token}`,
            },
          }
        );

      setWishlist(
        response.data.wishlist || []
      );
    } catch (error) {
      console.error(
        "Unable to add wishlist item:",
        error
      );
    }
  };

  // ---------------------------------------
  // REMOVE FROM WISHLIST
  // ---------------------------------------

  const removeFromWishlist = async (
    productId
  ) => {
    if (!productId) {
      return;
    }

    // Logged-out user
    if (!isUserAuthenticated) {
      setWishlist(
        (currentWishlist) =>
          currentWishlist.filter(
            (item) =>
              getProductId(item) !==
              productId
          )
      );

      return;
    }

    // Logged-in user
    try {
      const response =
        await api.delete(
          `/wishlist/${productId}`,
          {
            headers: {
              Authorization:
                `Bearer ${customer.token}`,
            },
          }
        );

      setWishlist(
        response.data.wishlist || []
      );
    } catch (error) {
      console.error(
        "Unable to remove wishlist item:",
        error
      );
    }
  };

  // ---------------------------------------
  // CHECK WISHLIST
  // ---------------------------------------

  const isWishlisted = (productId) => {
    if (!productId) {
      return false;
    }

    return wishlist.some(
      (item) =>
        getProductId(item) ===
        productId
    );
  };

  // ---------------------------------------
  // CLEAR WISHLIST
  // ---------------------------------------

  const clearWishlist = async () => {
    // Logged-out user
    if (!isUserAuthenticated) {
      setWishlist([]);

      return;
    }

    // Logged-in user
    try {
      const response =
        await api.delete(
          "/wishlist/clear",
          {
            headers: {
              Authorization:
                `Bearer ${customer.token}`,
            },
          }
        );

      setWishlist(
        response.data.wishlist || []
      );
    } catch (error) {
      console.error(
        "Unable to clear wishlist:",
        error
      );
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistLoading,

        addToWishlist,
        removeFromWishlist,
        isWishlisted,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context =
    useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}