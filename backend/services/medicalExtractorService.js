
const axios = require("axios");
const FormData = require("form-data");

const extractMedicalReport = async (file) => {
  const form = new FormData();

  // The field name must be "file" because FastAPI expects UploadFile named file.
  form.append("file", file.buffer, {
    filename: file.originalname,
    contentType: file.mimetype,
  });

  const response = await axios.post(
    `${process.env.MEDICAL_EXTRACTOR_URL}/extract`,
    form,
    {
      headers: form.getHeaders(),
      maxBodyLength: 15 * 1024 * 1024,
      maxContentLength: 15 * 1024 * 1024,
      timeout: 120000,
    }
  );

  return response.data;
};

module.exports = { extractMedicalReport };
