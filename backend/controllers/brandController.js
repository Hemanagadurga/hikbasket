const mongoose = require("mongoose");

const Brand = require("../models/Brand");

const createSlug = (value = "") => {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// GET /api/brands
const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: brands.length,
      brands,
    });
  } catch (error) {
    console.error(
      "Get brands error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load brands.",
    });
  }
};

// GET /api/brands/:id
const getBrandById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid brand ID.",
      });
    }

    const brand =
      await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message:
          "Brand not found.",
      });
    }

    return res.status(200).json({
      success: true,
      brand,
    });
  } catch (error) {
    console.error(
      "Get brand error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load brand.",
    });
  }
};

// POST /api/brands
const createBrand = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      logo,
      featured,
      active,
    } = req.body;

    const cleanName =
      typeof name === "string"
        ? name.trim()
        : "";

    if (!cleanName) {
      return res.status(400).json({
        success: false,
        message:
          "Brand name is required.",
      });
    }

    const normalizedSlug =
      createSlug(
        slug || cleanName
      );

    if (!normalizedSlug) {
      return res.status(400).json({
        success: false,
        message:
          "Brand slug is required.",
      });
    }

    const escapedName =
      cleanName.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

    const existingBrand =
      await Brand.findOne({
        $or: [
          {
            name: {
              $regex:
                `^${escapedName}$`,
              $options: "i",
            },
          },
          {
            slug:
              normalizedSlug,
          },
        ],
      });

    if (existingBrand) {
      return res.status(409).json({
        success: false,
        message:
          "A brand with this name or slug already exists.",
      });
    }

    const brand =
      await Brand.create({
        name:
          cleanName,

        slug:
          normalizedSlug,

        description:
          typeof description ===
          "string"
            ? description.trim()
            : "",

        logo:
          typeof logo === "string"
            ? logo.trim()
            : "",

        featured:
          featured === true,

        active:
          active !== false,
      });

    return res.status(201).json({
      success: true,
      message:
        "Brand created successfully.",
      brand,
    });
  } catch (error) {
    console.error(
      "Create brand error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A brand with this name or slug already exists.",
      });
    }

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
          "Invalid brand data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to create brand.",
    });
  }
};

// PUT /api/brands/:id
const updateBrand = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid brand ID.",
      });
    }

    const brand =
      await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message:
          "Brand not found.",
      });
    }

    const {
      name,
      slug,
      description,
      logo,
      featured,
      active,
    } = req.body;

    if (name !== undefined) {
      const cleanName =
        String(name).trim();

      if (!cleanName) {
        return res.status(400).json({
          success: false,
          message:
            "Brand name cannot be empty.",
        });
      }

      brand.name =
        cleanName;
    }

    if (slug !== undefined) {
      const normalizedSlug =
        createSlug(slug);

      if (!normalizedSlug) {
        return res.status(400).json({
          success: false,
          message:
            "Brand slug cannot be empty.",
        });
      }

      brand.slug =
        normalizedSlug;
    }

    const duplicate =
      await Brand.findOne({
        _id: {
          $ne: id,
        },

        $or: [
          {
            name:
              brand.name,
          },
          {
            slug:
              brand.slug,
          },
        ],
      });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message:
          "A brand with this name or slug already exists.",
      });
    }

    if (description !== undefined) {
      brand.description =
        String(
          description
        ).trim();
    }

    if (logo !== undefined) {
      brand.logo =
        String(
          logo
        ).trim();
    }

    if (featured !== undefined) {
      brand.featured =
        Boolean(featured);
    }

    if (active !== undefined) {
      brand.active =
        Boolean(active);
    }

    await brand.save();

    return res.status(200).json({
      success: true,
      message:
        "Brand updated successfully.",
      brand,
    });
  } catch (error) {
    console.error(
      "Update brand error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A brand with this name or slug already exists.",
      });
    }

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
          "Invalid brand data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to update brand.",
    });
  }
};

// DELETE /api/brands/:id
const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid brand ID.",
      });
    }

    const brand =
      await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message:
          "Brand not found.",
      });
    }

    await brand.deleteOne();

    return res.status(200).json({
      success: true,
      message:
        "Brand deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete brand error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to delete brand.",
    });
  }
};

module.exports = {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};