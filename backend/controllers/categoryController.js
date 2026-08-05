const mongoose = require("mongoose");

const Category = require("../models/Category");

const createSlug = (value = "") => {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// GET /api/categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error(
      "Get categories error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load categories.",
    });
  }
};

// GET /api/categories/:id
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid category ID.",
      });
    }

    const category =
      await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message:
          "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    console.error(
      "Get category error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load category.",
    });
  }
};

// POST /api/categories
const createCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      image,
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
          "Category name is required.",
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
          "Category slug is required.",
      });
    }

    const existingCategory =
      await Category.findOne({
        $or: [
          {
            name: {
              $regex:
                `^${cleanName.replace(
                  /[.*+?^${}()|[\]\\]/g,
                  "\\$&"
                )}$`,
              $options: "i",
            },
          },
          {
            slug:
              normalizedSlug,
          },
        ],
      });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message:
          "A category with this name or slug already exists.",
      });
    }

    const category =
      await Category.create({
        name: cleanName,
        slug: normalizedSlug,
        description:
          typeof description ===
          "string"
            ? description.trim()
            : "",
        image:
          typeof image === "string"
            ? image.trim()
            : "",
        featured:
          featured === true,
        active:
          active !== false,
      });

    return res.status(201).json({
      success: true,
      message:
        "Category created successfully.",
      category,
    });
  } catch (error) {
    console.error(
      "Create category error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A category with this name or slug already exists.",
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
          "Invalid category data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to create category.",
    });
  }
};

// PUT /api/categories/:id
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid category ID.",
      });
    }

    const category =
      await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message:
          "Category not found.",
      });
    }

    const {
      name,
      slug,
      description,
      image,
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
            "Category name cannot be empty.",
        });
      }

      category.name =
        cleanName;
    }

    if (slug !== undefined) {
      const normalizedSlug =
        createSlug(slug);

      if (!normalizedSlug) {
        return res.status(400).json({
          success: false,
          message:
            "Category slug cannot be empty.",
        });
      }

      category.slug =
        normalizedSlug;
    }

    const duplicate =
      await Category.findOne({
        _id: {
          $ne: id,
        },

        $or: [
          {
            name: category.name,
          },
          {
            slug: category.slug,
          },
        ],
      });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message:
          "A category with this name or slug already exists.",
      });
    }

    if (description !== undefined) {
      category.description =
        String(
          description
        ).trim();
    }

    if (image !== undefined) {
      category.image =
        String(image).trim();
    }

    if (featured !== undefined) {
      category.featured =
        Boolean(featured);
    }

    if (active !== undefined) {
      category.active =
        Boolean(active);
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message:
        "Category updated successfully.",
      category,
    });
  } catch (error) {
    console.error(
      "Update category error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A category with this name or slug already exists.",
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
          "Invalid category data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to update category.",
    });
  }
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid category ID.",
      });
    }

    const category =
      await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message:
          "Category not found.",
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message:
        "Category deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete category error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to delete category.",
    });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};