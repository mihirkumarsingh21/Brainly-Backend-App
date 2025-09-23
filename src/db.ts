import mongoose from "mongoose";

await mongoose.connect("mongodb://127.0.0.1:27017/brainly").then(() => {
    console.log(`database connected successfully`);
    
}).catch((err) => {
    console.log(`failed to connect database: ${err}`);
    
})


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        required: true
    },

    password: {
        type: String,
        required: true
    }

}, {timestamps: true})

export const User = mongoose.model("User", userSchema);


const contentSchema = new mongoose.Schema({
    title: String,
    link: String,
    tags: [{
        type: mongoose.Types.ObjectId,
        ref: "Tag"
    }],
    userId: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {timestamps: true})


export const Content = mongoose.model("Content", contentSchema);

export const linkSchema = new mongoose.Schema({
    hash: {
        type: String,
        required: true,
        unique: true
    },

    userId: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        unique: true,
    }
}, {timestamps: true})

export const Link = mongoose.model("Link", linkSchema);