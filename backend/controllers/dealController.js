const Deal = require("../models/Deal");
const Product = require("../models/Product");

// ========================================
// CALCULATE SALE PRICE
// ========================================

const calculateSalePrice = (
  productPrice,
  discountType,
  discountValue
) => {
  const price = Number(productPrice);
  const discount = Number(discountValue);

  if (
    Number.isNaN(price) ||
    Number.isNaN(discount)
  ) {
    throw new Error(
      "Invalid price or discount value."
    );
  }

  if (price <= 0) {
    throw new Error(
      "Product price must be greater than 0."
    );
  }

  if (discount < 0) {
    throw new Error(
      "Discount cannot be negative."
    );
  }

  // Percentage discount
  if (discountType === "percentage") {
    if (discount > 100) {
      throw new Error(
        "Percentage discount cannot be greater than 100%."
      );
    }

    const discountAmount =
      (price * discount) / 100;

    return Math.max(
      0,
      Math.round(
        (price - discountAmount) * 100
      ) / 100
    );
  }

  // Fixed amount discount
  if (discountType === "fixed") {
    if (discount > price) {
      throw new Error(
        "Fixed discount cannot be greater than the product price."
      );
    }

    return Math.max(
      0,
      Math.round(
        (price - discount) * 100
      ) / 100
    );
  }

  throw new Error(
    "Invalid discount type."
  );
};

// ========================================
// GET ALL DEALS
// ADMIN
// ========================================

const getDeals = async (req, res) => {
  try {
    const deals = await Deal.find()
      .populate(
        "productId",
        "name slug image price oldPrice brand category"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: deals.length,
      deals,
    });
  } catch (error) {
    console.error(
      "Get deals error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load deals.",
    });
  }
};

// ========================================
// GET ONE DEAL
// ========================================

const getDealById = async (
  req,
  res
) => {
  try {
    const deal =
      await Deal.findById(
        req.params.id
      ).populate(
        "productId",
        "name slug image price oldPrice brand category"
      );

    if (!deal) {
      return res.status(404).json({
        success: false,
        message:
          "Deal not found.",
      });
    }

    return res.status(200).json({
      success: true,
      deal,
    });
  } catch (error) {
    console.error(
      "Get deal error:",
      error
    );

    return res.status(400).json({
      success: false,
      message:
        "Invalid deal ID.",
    });
  }
};

// ========================================
// GET ACTIVE PUBLIC DEALS
// ========================================

const getActiveDeals = async (
  req,
  res
) => {
  try {
    const now = new Date();

    const deals = await Deal.find({
      active: true,

      startDate: {
        $lte: now,
      },

      endDate: {
        $gte: now,
      },
    })
      .populate(
        "productId",
        "name slug image price oldPrice rating reviews brand category categorySlug"
      )
      .sort({
        endDate: 1,
      });

    return res.status(200).json({
      success: true,
      count: deals.length,
      deals,
    });
  } catch (error) {
    console.error(
      "Get active deals error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load active deals.",
    });
  }
};

// ========================================
// CREATE DEAL
// ========================================

const createDeal = async (
  req,
  res
) => {
  try {
    const {
      title,
      productId,
      discountType,
      discountValue,
      startDate,
      endDate,
      active,
    } = req.body;

    if (
      !title ||
      !productId ||
      discountValue === undefined ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title, product, discount, start date and end date are required.",
      });
    }

    const product =
      await Product.findById(
        productId
      );

    if (!product) {
      return res.status(404).json({
        success: false,
        message:
          "Product not found.",
      });
    }

    const type =
      discountType ||
      "percentage";

    if (
      type !== "percentage" &&
      type !== "fixed"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Discount type must be percentage or fixed.",
      });
    }

    const discount =
      Number(discountValue);

    if (
      Number.isNaN(discount)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Discount value must be a valid number.",
      });
    }

    let salePrice;

    try {
      salePrice =
        calculateSalePrice(
          product.price,
          type,
          discount
        );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message:
          error.message,
      });
    }

    const start =
      new Date(startDate);

    const end =
      new Date(endDate);

    if (
      Number.isNaN(
        start.getTime()
      ) ||
      Number.isNaN(
        end.getTime()
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide valid start and end dates.",
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message:
          "End date must be after the start date.",
      });
    }

    const deal =
      await Deal.create({
        title:
          title.trim(),

        productId,

        discountType:
          type,

        discountValue:
          discount,

        // IMPORTANT
        // backend calculates this
        salePrice,

        startDate:
          start,

        endDate:
          end,

        active:
          active !== false,
      });

    const populatedDeal =
      await deal.populate(
        "productId",
        "name slug image price oldPrice brand category categorySlug"
      );

    return res.status(201).json({
      success: true,

      message:
        "Deal created successfully.",

      deal:
        populatedDeal,
    });
  } catch (error) {
    console.error(
      "Create deal error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to create deal.",
      error:
        error.message,
    });
  }
};

// ========================================
// UPDATE DEAL
// ========================================

const updateDeal = async (
  req,
  res
) => {
  try {
    const deal =
      await Deal.findById(
        req.params.id
      );

    if (!deal) {
      return res.status(404).json({
        success: false,
        message:
          "Deal not found.",
      });
    }

    const {
      title,
      productId,
      discountType,
      discountValue,
      startDate,
      endDate,
      active,
    } = req.body;

    // ====================================
    // PRODUCT
    // ====================================

    if (productId) {
      const product =
        await Product.findById(
          productId
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message:
            "Product not found.",
        });
      }

      deal.productId =
        productId;
    }

    // ====================================
    // NORMAL FIELDS
    // ====================================

    if (
      title !== undefined
    ) {
      deal.title =
        title.trim();
    }

    if (
      discountType !==
      undefined
    ) {
      if (
        discountType !==
          "percentage" &&
        discountType !==
          "fixed"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Discount type must be percentage or fixed.",
        });
      }

      deal.discountType =
        discountType;
    }

    if (
      discountValue !==
      undefined
    ) {
      const discount =
        Number(
          discountValue
        );

      if (
        Number.isNaN(
          discount
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Discount value must be a valid number.",
        });
      }

      deal.discountValue =
        discount;
    }

    if (
      startDate !==
      undefined
    ) {
      deal.startDate =
        new Date(startDate);
    }

    if (
      endDate !==
      undefined
    ) {
      deal.endDate =
        new Date(endDate);
    }

    if (
      Number.isNaN(
        deal.startDate.getTime()
      ) ||
      Number.isNaN(
        deal.endDate.getTime()
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide valid start and end dates.",
      });
    }

    if (
      deal.endDate <=
      deal.startDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "End date must be after the start date.",
      });
    }

    if (
      active !== undefined
    ) {
      deal.active =
        active;
    }

    // ====================================
    // RECALCULATE SALE PRICE
    // ====================================

    const product =
      await Product.findById(
        deal.productId
      );

    if (!product) {
      return res.status(404).json({
        success: false,
        message:
          "Product not found.",
      });
    }

    try {
      deal.salePrice =
        calculateSalePrice(
          product.price,
          deal.discountType,
          deal.discountValue
        );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message:
          error.message,
      });
    }

    await deal.save();

    const populatedDeal =
      await deal.populate(
        "productId",
        "name slug image price oldPrice brand category categorySlug"
      );

    return res.status(200).json({
      success: true,

      message:
        "Deal updated successfully.",

      deal:
        populatedDeal,
    });
  } catch (error) {
    console.error(
      "Update deal error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to update deal.",
      error:
        error.message,
    });
  }
};

// ========================================
// DELETE DEAL
// ========================================

const deleteDeal = async (
  req,
  res
) => {
  try {
    const deal =
      await Deal.findById(
        req.params.id
      );

    if (!deal) {
      return res.status(404).json({
        success: false,
        message:
          "Deal not found.",
      });
    }

    await deal.deleteOne();

    return res.status(200).json({
      success: true,
      message:
        "Deal deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete deal error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to delete deal.",
    });
  }
};

module.exports = {
  getDeals,
  getDealById,
  getActiveDeals,
  createDeal,
  updateDeal,
  deleteDeal,
};