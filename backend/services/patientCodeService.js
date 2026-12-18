const Counter = require("../models/Counter");
const User = require("../models/User");

const missingPatientCode = {
  $or: [
    { patientCode: { $exists: false } },
    { patientCode: null },
    { patientCode: "" }
  ]
};

exports.getNextPatientCode = async () => {
  let counter;

  try {
    counter = await Counter.findOneAndUpdate(
      { _id: "patient" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    counter = await Counter.findOneAndUpdate(
      { _id: "patient" },
      { $inc: { sequence: 1 } },
      { new: true }
    );
  }

  if (!counter) {
    throw new Error("Unable to allocate a patient code");
  }

  return `PAT-${String(counter.sequence).padStart(6, "0")}`;
};

exports.ensurePatientCodes = async (patientFilter) => {
  const patientsWithoutCodes = await User.find({
    $and: [patientFilter, missingPatientCode]
  }).select("_id");

  for (const patient of patientsWithoutCodes) {
    const patientCode = await exports.getNextPatientCode();
    await User.updateOne(
      {
        _id: patient._id,
        ...missingPatientCode
      },
      { $set: { patientCode } }
    );
  }
};
