const cloudinary = require('../config/cloudinary');

// Handles image upload and returns the Cloudinary URL
const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'club-booking-app',
    });

    return res.status(200).json({ success: true, url: result.secure_url });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { uploadImage }; 