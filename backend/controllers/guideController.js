const mongoose =
  require("mongoose");

const Guide =
  require("../models/Guide");

const createSlug = (value = "") => {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// GET all guides
const getGuides = async (
  req,
  res
) => {
  try {
    const guides =
      await Guide.find().sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: guides.length,
      guides,
    });
  } catch (error) {
    console.error(
      "Get guides error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load buying guides.",
    });
  }
};

// GET guide by ID
const getGuideById = async (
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
          "Invalid guide ID.",
      });
    }

    const guide =
      await Guide.findById(id);

    if (!guide) {
      return res.status(404).json({
        success: false,
        message:
          "Guide not found.",
      });
    }

    return res.status(200).json({
      success: true,
      guide,
    });
  } catch (error) {
    console.error(
      "Get guide error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load guide.",
    });
  }
};

// GET guide by slug
const getGuideBySlug = async (
  req,
  res
) => {
  try {
    const slug =
      createSlug(
        req.params.slug
      );

    if (!slug) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid guide slug.",
      });
    }

    const guide =
      await Guide.findOne({
        slug,
      });

    if (!guide) {
      return res.status(404).json({
        success: false,
        message:
          "Guide not found.",
      });
    }

    return res.status(200).json({
      success: true,
      guide,
    });
  } catch (error) {
    console.error(
      "Get guide by slug error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load guide.",
    });
  }
};

// CREATE guide
const createGuide = async (
  req,
  res
) => {
  try {
    const {
      title,
      slug,
      category,
      summary,
      content,
      image,
      readTime,
      featured,
    } = req.body;

    const cleanTitle =
      typeof title === "string"
        ? title.trim()
        : "";

    const cleanCategory =
      typeof category === "string"
        ? category.trim()
        : "";

    const cleanSummary =
      typeof summary === "string"
        ? summary.trim()
        : "";

    const cleanContent =
      typeof content === "string"
        ? content.trim()
        : "";

    const cleanImage =
      typeof image === "string"
        ? image.trim()
        : "";

    if (!cleanTitle) {
      return res.status(400).json({
        success: false,
        message:
          "Guide title is required.",
      });
    }

    if (!cleanCategory) {
      return res.status(400).json({
        success: false,
        message:
          "Guide category is required.",
      });
    }

    if (!cleanSummary) {
      return res.status(400).json({
        success: false,
        message:
          "Guide summary is required.",
      });
    }

    if (!cleanContent) {
      return res.status(400).json({
        success: false,
        message:
          "Guide content is required.",
      });
    }

    if (!cleanImage) {
      return res.status(400).json({
        success: false,
        message:
          "Guide image is required.",
      });
    }

    const normalizedSlug =
      createSlug(
        slug || cleanTitle
      );

    const existingGuide =
      await Guide.findOne({
        slug:
          normalizedSlug,
      });

    if (existingGuide) {
      return res.status(409).json({
        success: false,
        message:
          "A guide with this slug already exists.",
      });
    }

    const guide =
      await Guide.create({
        title:
          cleanTitle,

        slug:
          normalizedSlug,

        category:
          cleanCategory,

        summary:
          cleanSummary,

        content:
          cleanContent,

        image:
          cleanImage,

        readTime:
          typeof readTime ===
            "string" &&
          readTime.trim()
            ? readTime.trim()
            : "5 min read",

        featured:
          Boolean(featured),
      });

    return res.status(201).json({
      success: true,
      message:
        "Buying guide created successfully.",
      guide,
    });
  } catch (error) {
    console.error(
      "Create guide error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A guide with this slug already exists.",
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
          "Invalid guide data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to create buying guide.",
    });
  }
};

// UPDATE guide
const updateGuide = async (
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
          "Invalid guide ID.",
      });
    }

    const guide =
      await Guide.findById(id);

    if (!guide) {
      return res.status(404).json({
        success: false,
        message:
          "Guide not found.",
      });
    }

    const {
      title,
      slug,
      category,
      summary,
      content,
      image,
      readTime,
      featured,
    } = req.body;

    if (title !== undefined) {
      const value =
        String(title).trim();

      if (!value) {
        return res.status(400).json({
          success: false,
          message:
            "Guide title cannot be empty.",
        });
      }

      guide.title =
        value;
    }

    if (slug !== undefined) {
      const value =
        createSlug(slug);

      if (!value) {
        return res.status(400).json({
          success: false,
          message:
            "Guide slug cannot be empty.",
        });
      }

      const duplicate =
        await Guide.findOne({
          slug:
            value,
          _id: {
            $ne: id,
          },
        });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message:
            "Another guide with this slug already exists.",
        });
      }

      guide.slug =
        value;
    }

    if (
      category !== undefined
    ) {
      const value =
        String(
          category
        ).trim();

      if (!value) {
        return res.status(400).json({
          success: false,
          message:
            "Guide category cannot be empty.",
        });
      }

      guide.category =
        value;
    }

    if (
      summary !== undefined
    ) {
      guide.summary =
        String(
          summary
        ).trim();
    }

    if (
      content !== undefined
    ) {
      guide.content =
        String(
          content
        ).trim();
    }

    if (image !== undefined) {
      guide.image =
        String(
          image
        ).trim();
    }

    if (
      readTime !== undefined
    ) {
      guide.readTime =
        String(
          readTime
        ).trim();
    }

    if (
      featured !== undefined
    ) {
      guide.featured =
        Boolean(
          featured
        );
    }

    await guide.save();

    return res.status(200).json({
      success: true,
      message:
        "Buying guide updated successfully.",
      guide,
    });
  } catch (error) {
    console.error(
      "Update guide error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A guide with this slug already exists.",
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
          "Invalid guide data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to update buying guide.",
    });
  }
};

// DELETE guide
const deleteGuide = async (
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
          "Invalid guide ID.",
      });
    }

    const guide =
      await Guide.findById(id);

    if (!guide) {
      return res.status(404).json({
        success: false,
        message:
          "Guide not found.",
      });
    }

    await guide.deleteOne();

    return res.status(200).json({
      success: true,
      message:
        "Buying guide deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete guide error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to delete buying guide.",
    });
  }
};

module.exports = {
  getGuides,
  getGuideById,
  getGuideBySlug,
  createGuide,
  updateGuide,
  deleteGuide,
};