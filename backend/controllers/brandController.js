const Brand = require("../models/Brand");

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
    console.error("Get brands error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load brands.",
    });
  }
};

const getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found.",
      });
    }

    return res.status(200).json({
      success: true,
      brand,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid brand ID.",
    });
  }
};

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

    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        message: "Brand name and slug are required.",
      });
    }

    const normalizedSlug = slug
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

    const existingBrand = await Brand.findOne({
      $or: [
        { name: name.trim() },
        { slug: normalizedSlug },
      ],
    });

    if (existingBrand) {
      return res.status(400).json({
        success: false,
        message:
          "A brand with this name or slug already exists.",
      });
    }

    const brand = await Brand.create({
      name: name.trim(),
      slug: normalizedSlug,
      description: description?.trim() || "",
      logo: logo?.trim() || "",
      featured: featured === true,
      active: active !== false,
    });

    return res.status(201).json({
      success: true,
      message: "Brand created successfully.",
      brand,
    });
  } catch (error) {
    console.error("Create brand error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create brand.",
      error: error.message,
    });
  }
};

const updateBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found.",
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
      brand.name = name.trim();
    }

    if (slug !== undefined) {
      brand.slug = slug
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-");
    }

    if (description !== undefined) {
      brand.description = description.trim();
    }

    if (logo !== undefined) {
      brand.logo = logo.trim();
    }

    if (featured !== undefined) {
      brand.featured = featured;
    }

    if (active !== undefined) {
      brand.active = active;
    }

    await brand.save();

    return res.status(200).json({
      success: true,
      message: "Brand updated successfully.",
      brand,
    });
  } catch (error) {
    console.error("Update brand error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message:
          "A brand with this name or slug already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update brand.",
      error: error.message,
    });
  }
};

const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found.",
      });
    }

    await brand.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Brand deleted successfully.",
    });
  } catch (error) {
    console.error("Delete brand error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete brand.",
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