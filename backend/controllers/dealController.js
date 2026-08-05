const mongoose = require("mongoose");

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
  const price =
    Number(productPrice);

  const discount =
    Number(discountValue);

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

  if (
    discountType ===
    "percentage"
  ) {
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
        (price -
          discountAmount) *
          100
      ) / 100
    );
  }

  if (
    discountType === "fixed"
  ) {
    if (discount > price) {
      throw new Error(
        "Fixed discount cannot be greater than the product price."
      );
    }

    return Math.max(
      0,
      Math.round(
        (price - discount) *
          100
      ) / 100
    );
  }

  throw new Error(
    "Invalid discount type."
  );
};

// ========================================
// CHECK OVERLAPPING DEAL
// ========================================

const findOverlappingDeal =
  async ({
    productId,
    startDate,
    endDate,
    excludeDealId = null,
  }) => {
    const query = {
      productId,

      active: true,

      startDate: {
        $lte: endDate,
      },

      endDate: {
        $gte: startDate,
      },
    };

    if (excludeDealId) {
      query._id = {
        $ne: excludeDealId,
      };
    }

    return Deal.findOne(query);
  };

// ========================================
// GET ALL DEALS
// ========================================

const getDeals = async (
  req,
  res
) => {
  try {
    const deals =
      await Deal.find()
        .populate(
          "productId",
          "name slug image price oldPrice brand category categorySlug"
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
      error.message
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
    const { id } = req.params;

    if (
      !mongoose.isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid deal ID.",
      });
    }

    const deal =
      await Deal.findById(id)
        .populate(
          "productId",
          "name slug image price oldPrice brand category categorySlug"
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
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load deal.",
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
    const now =
      new Date();

    const deals =
      await Deal.find({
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
      error.message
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

    // TITLE

    const cleanTitle =
      typeof title === "string"
        ? title.trim()
        : "";

    if (!cleanTitle) {
      return res.status(400).json({
        success: false,
        message:
          "Deal title is required.",
      });
    }

    // PRODUCT ID

    if (!productId) {
      return res.status(400).json({
        success: false,
        message:
          "Product is required.",
      });
    }

    if (
      !mongoose.isValidObjectId(
        productId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid product ID.",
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

    // DISCOUNT TYPE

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

    // DISCOUNT VALUE

    if (
      discountValue === undefined ||
      discountValue === null ||
      discountValue === ""
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Discount value is required.",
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

    if (discount < 0) {
      return res.status(400).json({
        success: false,
        message:
          "Discount cannot be negative.",
      });
    }

    // CALCULATE SALE PRICE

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

    // DATES

    if (
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Start date and end date are required.",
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

    // PREVENT OVERLAPPING ACTIVE DEALS

    if (active !== false) {
      const overlappingDeal =
        await findOverlappingDeal({
          productId,
          startDate: start,
          endDate: end,
        });

      if (overlappingDeal) {
        return res.status(409).json({
          success: false,
          message:
            "This product already has an active deal during the selected dates.",
        });
      }
    }

    // CREATE

    const deal =
      await Deal.create({
        title:
          cleanTitle,

        productId,

        discountType:
          type,

        discountValue:
          discount,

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
      error.message
    );

    if (
      error.name ===
      "ValidationError"
    ) {
      const firstError =
        Object.values(
          error.errors
        )[0];

      return res.status(400).json({
        success: false,
        message:
          firstError?.message ||
          "Invalid deal data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to create deal.",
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
    const { id } =
      req.params;

    if (
      !mongoose.isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid deal ID.",
      });
    }

    const deal =
      await Deal.findById(id);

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

    // TITLE

    if (
      title !== undefined
    ) {
      const cleanTitle =
        String(title).trim();

      if (!cleanTitle) {
        return res.status(400).json({
          success: false,
          message:
            "Deal title cannot be empty.",
        });
      }

      deal.title =
        cleanTitle;
    }

    // PRODUCT

    if (
      productId !== undefined
    ) {
      if (
        !mongoose.isValidObjectId(
          productId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid product ID.",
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

      deal.productId =
        productId;
    }

    // DISCOUNT TYPE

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

    // DISCOUNT VALUE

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

      if (discount < 0) {
        return res.status(400).json({
          success: false,
          message:
            "Discount cannot be negative.",
        });
      }

      deal.discountValue =
        discount;
    }

    // DATES

    if (
      startDate !==
      undefined
    ) {
      const start =
        new Date(
          startDate
        );

      if (
        Number.isNaN(
          start.getTime()
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid start date.",
        });
      }

      deal.startDate =
        start;
    }

    if (
      endDate !==
      undefined
    ) {
      const end =
        new Date(
          endDate
        );

      if (
        Number.isNaN(
          end.getTime()
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid end date.",
        });
      }

      deal.endDate =
        end;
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
        Boolean(active);
    }

    // GET PRODUCT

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

    // RECALCULATE SALE PRICE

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

    // CHECK OVERLAP

    if (deal.active) {
      const overlappingDeal =
        await findOverlappingDeal({
          productId:
            deal.productId,

          startDate:
            deal.startDate,

          endDate:
            deal.endDate,

          excludeDealId:
            deal._id,
        });

      if (overlappingDeal) {
        return res.status(409).json({
          success: false,
          message:
            "This product already has another active deal during the selected dates.",
        });
      }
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
      error.message
    );

    if (
      error.name ===
      "ValidationError"
    ) {
      const firstError =
        Object.values(
          error.errors
        )[0];

      return res.status(400).json({
        success: false,
        message:
          firstError?.message ||
          "Invalid deal data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to update deal.",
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
    const { id } =
      req.params;

    if (
      !mongoose.isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid deal ID.",
      });
    }

    const deal =
      await Deal.findById(id);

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
      error.message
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