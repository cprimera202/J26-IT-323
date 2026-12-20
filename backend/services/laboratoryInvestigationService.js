const Counter = require("../models/Counter");

exports.getNextLaboratoryTestId = async () => {
  let counter;

  try {
    counter = await Counter.findOneAndUpdate(
      { _id: "laboratory-investigation" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    counter = await Counter.findOneAndUpdate(
      { _id: "laboratory-investigation" },
      { $inc: { sequence: 1 } },
      { new: true }
    );
  }

  if (!counter) {
    throw new Error("Unable to allocate a laboratory test ID");
  }

  return `LAB-${String(counter.sequence).padStart(6, "0")}`;
};

exports.getNextFundusTestId = async () => {
  let counter;

  try {
    counter = await Counter.findOneAndUpdate(
      { _id: "fundus-investigation" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    counter = await Counter.findOneAndUpdate(
      { _id: "fundus-investigation" },
      { $inc: { sequence: 1 } },
      { new: true }
    );
  }

  if (!counter) {
    throw new Error("Unable to allocate a Fundus test ID");
  }

  return `FU-${String(counter.sequence).padStart(6, "0")}`;
};
