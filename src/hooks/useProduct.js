import { useEffect, useState } from "react";
import api from "../services/api";

function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/products");

      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load products. Make sure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return {
    products,
    loading,
    errorMessage,
    refetchProducts: fetchProducts,
  };
}

export default useProducts;