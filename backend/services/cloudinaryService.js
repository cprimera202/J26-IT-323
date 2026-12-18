
const cloudinary = require("../config/cloudinary");

const uploadMedicalReport = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "medical-reports",
        resource_type: "raw",
        type: "authenticated",
        public_id: `${Date.now()}-${file.originalname.replace(/\.pdf$/i, "")}`,
        format: "pdf",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
};

module.exports = { uploadMedicalReport };
