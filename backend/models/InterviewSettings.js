const mongoose = require("mongoose");

const interviewSettingsSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        category: {
            type: String,
            default: "Full Stack",
        },

        difficulty: {
            type: String,
            default: "Medium",
        },

        experienceYears: {
            type: Number,
            default: 2,
        },

        mode: {
            type: String,
            default: "Mixed",
        },

        durationMinutes: {
            type: Number,
            default: 30,
        },

        totalQuestions: {
            type: Number,
            default: 5,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "InterviewSettings",
    interviewSettingsSchema
);