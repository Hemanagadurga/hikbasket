const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

// GET logged-in user's wishlist
const getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({
      userId: req.user._id,
    }).populate("products");

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: req.user._id,
        products: [],
      });

      await wishlist.populate("products");
    }

    return res.status(200).json({
      success: true,
      wishlist: wishlist.products,
    });
  } catch (error) {
    console.error(
      "Get wishlist error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load wishlist.",
    });
  }
};

// ADD product
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message:
          "Product ID is required.",
      });
    }

    const product = await Product.findById(
      productId
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message:
          "Product not found.",
      });
    }

    let wishlist = await Wishlist.findOne({
      userId: req.user._id,
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: req.user._id,
        products: [],
      });
    }

    const exists =
      wishlist.products.some(
        (id) =>
          id.toString() === productId
      );

    if (!exists) {
      wishlist.products.push(productId);

      await wishlist.save();
    }

    await wishlist.populate("products");

    return res.status(200).json({
      success: true,
      message:
        "Product added to wishlist.",
      wishlist: wishlist.products,
    });
  } catch (error) {
    console.error(
      "Add wishlist error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to add product to wishlist.",
    });
  }
};

// REMOVE product
const removeFromWishlist = async (
  req,
  res
) => {
  try {
    const { productId } = req.params;

    const wishlist =
      await Wishlist.findOne({
        userId: req.user._id,
      });

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        wishlist: [],
      });
    }

    wishlist.products =
      wishlist.products.filter(
        (id) =>
          id.toString() !== productId
      );

    await wishlist.save();

    await wishlist.populate("products");

    return res.status(200).json({
      success: true,
      message:
        "Product removed from wishlist.",
      wishlist: wishlist.products,
    });
  } catch (error) {
    console.error(
      "Remove wishlist error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to remove product from wishlist.",
    });
  }
};

// CLEAR wishlist
const clearWishlist = async (
  req,
  res
) => {
  try {
    const wishlist =
      await Wishlist.findOne({
        userId: req.user._id,
      });

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        wishlist: [],
      });
    }

    wishlist.products = [];

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message:
        "Wishlist cleared.",
      wishlist: [],
    });
  } catch (error) {
    console.error(
      "Clear wishlist error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to clear wishlist.",
    });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};