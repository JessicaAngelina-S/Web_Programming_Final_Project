

const mongoose = require("mongoose");
const userschema = new mongoose.Schema({
    username: {
        type: String,

        required: true,

        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type:  String,
        enum: ["Customer", "Admin"],
        default: "Customer"
    }
},
{timestamps: true});

module.exports = mongoose.model("User", userschema)

