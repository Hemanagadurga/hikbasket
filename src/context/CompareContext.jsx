import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState(() => {
    const saved = localStorage.getItem("hikbasket-compare");

    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(
      "hikbasket-compare",
      JSON.stringify(compareItems)
    );
  }, [compareItems]);

  const getProductId = (product) => {
    return product?._id || product?.id;
  };

  const addToCompare = (product) => {
    const productId = getProductId(product);

    if (!productId) {
      return;
    }

    const alreadyExists = compareItems.some(
      (item) => getProductId(item) === productId
    );

    if (alreadyExists) {
      return;
    }

    if (compareItems.length >= 2) {
      alert("You can compare only 2 products.");
      return;
    }

    setCompareItems((currentItems) => [
      ...currentItems,
      product,
    ]);
  };

  const removeFromCompare = (productId) => {
    setCompareItems((currentItems) =>
      currentItems.filter(
        (item) => getProductId(item) !== productId
      )
    );
  };

  const isCompared = (productId) => {
    return compareItems.some(
      (item) => getProductId(item) === productId
    );
  };

  const clearCompare = () => {
    setCompareItems([]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        addToCompare,
        removeFromCompare,
        isCompared,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);

  if (!context) {
    throw new Error(
      "useCompare must be used inside CompareProvider"
    );
  }

  return context;
}