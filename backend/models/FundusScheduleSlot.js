const mongoose = require("mongoose");

const fundusScheduleSlotSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    timeSlot: {
      type: String,
      enum: ["08:00-10:00", "12:00-14:00", "15:00-17:00"],
      required: true
    },
    requestIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "FundusInvestigationRequest"
        }
      ],
      default: []
    }
  },
  { timestamps: true }
);

fundusScheduleSlotSchema.index(
  { technicianId: 1, date: 1, timeSlot: 1 },
  { unique: true }
);

module.exports = mongoose.model("FundusScheduleSlot", fundusScheduleSlotSchema);
