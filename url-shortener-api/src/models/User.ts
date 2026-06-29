import { model, Schema } from "mongoose";

const userSchema = new Schema({
    clerkId: {
        type: String,
        required: true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    firstName: {
        type: String,
        default: "",
    },
    lastName: {
        type: String,
        default: "",
    },
    profileImageUrl: {
        type: String,
        default: "",
    },
}, {
    timestamps: true,
});

export const User = model("User", userSchema);
