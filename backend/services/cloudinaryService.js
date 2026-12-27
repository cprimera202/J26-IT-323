
const cloudinary = require("../config/cloudinary");
const crypto = require("crypto");
const path = require("path");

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

const uploadLaboratoryAttachment = (file, testId) =>
  new Promise((resolve, reject) => {
    const resourceType =
      file.mimetype === "application/pdf" ? "raw" : "image";
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "laboratory-investigations",
        public_id: `${testId}-${crypto.randomBytes(12).toString("hex")}`,
        resource_type: resourceType,
        type: "authenticated"
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          resourceType: result.resource_type,
          format: result.format || "",
          bytes: result.bytes
        });
      }
    );

    uploadStream.end(file.buffer);
  });

const uploadFundusAttachment = (file, testId) =>
  new Promise((resolve, reject) => {
    const resourceType =
      file.mimetype === "application/pdf" ? "raw" : "image";
    const extension = resourceType === "raw" ? ".pdf" : "";
    const publicId = `${testId}-${crypto.randomBytes(12).toString("hex")}${extension}`;
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "fundus-investigations",
        public_id: publicId,
        resource_type: resourceType,
        type: "authenticated"
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          secureUrl: cloudinary.url(result.public_id, {
            resource_type: result.resource_type,
            type: "authenticated",
            secure: true,
            sign_url: true
          }),
          resourceType: result.resource_type,
          format: result.format || "",
          bytes: result.bytes
        });
      }
    );

    uploadStream.end(file.buffer);
  });

const uploadMedicalHistoryDocument = (file) =>
  new Promise((resolve, reject) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const publicId = `medical-history-${crypto.randomBytes(16).toString("hex")}${extension}`;
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "medical-history",
        public_id: publicId,
        resource_type: "raw",
        type: "authenticated"
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          fileName: file.originalname,
          mimetype: file.mimetype,
          bytes: result.bytes
        });
      }
    );

    uploadStream.end(file.buffer);
  });

const deleteMedicalHistoryDocument = (document) =>
  cloudinary.uploader.destroy(document.publicId, {
    resource_type: "raw",
    type: "authenticated"
  });

const getMedicalHistoryDocumentUrl = (publicId) =>
  cloudinary.url(publicId, {
    resource_type: "raw",
    type: "authenticated",
    secure: true,
    sign_url: true
  });

const deleteLaboratoryAttachment = (attachment) =>
  cloudinary.uploader.destroy(attachment.publicId, {
    resource_type: attachment.resourceType,
    type: "authenticated"
  });

const deleteFundusAttachment = (attachment) =>
  cloudinary.uploader.destroy(attachment.publicId, {
    resource_type: attachment.resourceType,
    type: "authenticated"
  });

module.exports = {
  uploadMedicalReport,
  uploadLaboratoryAttachment,
  deleteLaboratoryAttachment,
  uploadFundusAttachment,
  deleteFundusAttachment,
  uploadMedicalHistoryDocument,
  deleteMedicalHistoryDocument,
  getMedicalHistoryDocumentUrl
};
