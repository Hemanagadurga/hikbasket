const Guide = require("../models/Guide");

// GET all guides
const getGuides = async (req, res) => {
  try {
    const guides = await Guide.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: guides.length,
      guides,
    });
  } catch (error) {
    console.error("Get guides error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load buying guides.",
      error: error.message,
    });
  }
};

// GET guide by MongoDB ID
const getGuideById = async (req, res) => {
  try {
    const guide = await Guide.findById(req.params.id);

    if (!guide) {
      return res.status(404).json({
        success: false,
        message: "Guide not found.",
      });
    }

    return res.status(200).json({
      success: true,
      guide,
    });
  } catch (error) {
    console.error("Get guide by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load guide.",
      error: error.message,
    });
  }
};

// GET guide using slug
const getGuideBySlug = async (req, res) => {
  try {
    const guide = await Guide.findOne({
      slug: req.params.slug,
    });

    if (!guide) {
      return res.status(404).json({
        success: false,
        message: "Guide not found.",
      });
    }

    return res.status(200).json({
      success: true,
      guide,
    });
  } catch (error) {
    console.error("Get guide by slug error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load guide.",
      error: error.message,
    });
  }
};

// CREATE guide
const createGuide = async (req, res) => {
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

    if (
      !title ||
      !slug ||
      !category ||
      !summary ||
      !content ||
      !image
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title, slug, category, summary, content and image are required.",
      });
    }

    const existingGuide = await Guide.findOne({
      slug: slug.trim(),
    });

    if (existingGuide) {
      return res.status(400).json({
        success: false,
        message: "A guide with this slug already exists.",
      });
    }

    const guide = await Guide.create({
      title: title.trim(),
      slug: slug.trim(),
      category: category.trim(),
      summary: summary.trim(),
      content: content.trim(),
      image,
      readTime: readTime || "5 min read",
      featured: Boolean(featured),
    });

    return res.status(201).json({
      success: true,
      message: "Buying guide created successfully.",
      guide,
    });
  } catch (error) {
    console.error("Create guide error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create buying guide.",
      error: error.message,
    });
  }
};

// UPDATE guide
const updateGuide = async (req, res) => {
  try {
    const guide = await Guide.findById(req.params.id);

    if (!guide) {
      return res.status(404).json({
        success: false,
        message: "Guide not found.",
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

    if (slug && slug !== guide.slug) {
      const existingGuide = await Guide.findOne({
        slug: slug.trim(),
        _id: {
          $ne: guide._id,
        },
      });

      if (existingGuide) {
        return res.status(400).json({
          success: false,
          message:
            "Another guide with this slug already exists.",
        });
      }
    }

    guide.title = title ?? guide.title;
    guide.slug = slug ?? guide.slug;
    guide.category = category ?? guide.category;
    guide.summary = summary ?? guide.summary;
    guide.content = content ?? guide.content;
    guide.image = image ?? guide.image;
    guide.readTime = readTime ?? guide.readTime;

    if (featured !== undefined) {
      guide.featured = Boolean(featured);
    }

    await guide.save();

    return res.status(200).json({
      success: true,
      message: "Buying guide updated successfully.",
      guide,
    });
  } catch (error) {
    console.error("Update guide error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update buying guide.",
      error: error.message,
    });
  }
};

// DELETE guide
const deleteGuide = async (req, res) => {
  try {
    const guide = await Guide.findById(req.params.id);

    if (!guide) {
      return res.status(404).json({
        success: false,
        message: "Guide not found.",
      });
    }

    await guide.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Buying guide deleted successfully.",
    });
  } catch (error) {
    console.error("Delete guide error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete buying guide.",
      error: error.message,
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