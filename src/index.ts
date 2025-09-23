declare global {
    namespace Express {
        export interface Request {
            userId?: string
        }
    }
}

import express from "express";
import z from "zod";
import { Content, Link, User } from "./db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authProtect } from "./middleware.js";
import { random } from "./utils.js";

const app = express();
const port = 3000;
app.use(express.json());

const JWT_SECRET_KEY = "!122122";

app.post("/api/v1/user/signup", async (req, res) => {
    try {
        const validationUserSchema = z.object({
        username: z.string()
        .min(10),
        password: z.string()
        .min(6)
    })

    const success = validationUserSchema.safeParse(req.body);
    if(!success) return res.status(411).json({
        success: false,
        message: "invalid input"
    })

    const { username, password } = req.body;

    const isUserAlreadyExsit = await User.findOne({username});
    if(isUserAlreadyExsit) return res.status(400).json({
        success: false,
        message: "user already exsit with this credentials."
    })

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
        username,
        password: hashedPassword
    })

    res.status(200).json({
        success: true,
        message:  `user reg successfully`,
        newUser
    })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: `server error something went wrong: ${error}`
        })
        console.log(`error while reg new user: ${error}`);
        
    }
})


app.post("/api/v1/user/signin", async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if(!user) return res.status(404).json({
        success: false,
        message: "user not found with this credentials"
    })

    const isValidPassword = await bcrypt.compare(password, user.password);
    if(!isValidPassword) return res.status(400).json({
        success: false,
        message: "user password are invalid."
    })

    const token = jwt.sign({userId: user._id}, JWT_SECRET_KEY);
    res.json({
        message: "user sign in successfully.",
        token
    })
    
})

app.post("/api/v1/content", authProtect, async (req, res) => {
    try {
        const { title, link } = req.body;
        
        if(!title || !link) return res.status(400).json({
            success: false,
            message: "please provide title and link"
        })


        const content = await Content.create({
            title,
            link,
            tags:[],
            userId: req.userId 
        })

        if(!content) return res.status(400).json({
            success: false,
            message: "failed to add content"
        })

        res.status(200).json({
            success: true,
            content: content
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: `server error something went wrong: ${error}`
        })
    }
})

app.get("/api/v1/content", authProtect, async (req, res) => {
    try {
        const  userId  = req.userId;
        

        const contents = await Content.find({userId}).populate("userId", "username");
        
        if(!contents) return res.status(404).json({
            success: false,
            message: "failed to get user contents"
        })

        res.status(200).json({
            success: true,
            userContents: contents
        })

     } catch (error) {
        res.status(500).json({
            success: false,
            message: `server error something went wrong: ${error}`
        })
    }
})

app.delete("/api/v1/delete/content", authProtect, async (req, res) => {
    try {
        const { contentId } = req.body;
        if(!contentId) return res.status(400).json({
            success: false,
            message: "please provide content id to delete contents."
        })
        const userId = req.userId;

        const deletedContent = await Content.deleteMany({
            _id: contentId,
            userId: userId
        })

        if(!deletedContent) return res.status(401).json({
            success: false,
            message: "failed to delete user content"
        })

        res.status(200).json({
            success: true,
            message: "user deleted content successfully."
        })


     } catch (error) {
        res.status(500).json({
            success: false,
            message: `server error something went wrong: ${error}`
        })
    }
})

app.post("/api/v1/share-link", authProtect, async (req, res) => {
    try {
        const { share } = req.body;
        
        if(!share) {
            await Link.deleteOne({userId: req.userId});
            return res.status(200).json({
                success: true,
                message: "Link removed."
            })
        } 

        const isUserAlreadyAddedLink = await Link.findOne({ userId: req.userId });
        if(isUserAlreadyAddedLink) {
            return res.status(200).json({
                success: true,
                radomSting: isUserAlreadyAddedLink.hash
        }) 
    }
        
        const content = await Content.findOne({userId: req.userId});
        if(!content) return res.status(404).json({
            success: false,
            message: "content not found : user must be add a content"
        })

        const link = await Link.create({
            hash: random(10),
            userId: req.userId
        })

        if(!link) res.status(400).json({
            success: false,
            message: "failed to add link."
        })


        res.status(200).json({
            success: true,
            link: `${content.link}/${link.hash}`
        })

    } catch (error) {
       res.status(500).json({
            success: false,
            message: `server error something went wrong : ${error}`
       }) 
    }
})

app.get("/api/v1/share/:sharelink", async (req, res) => {
    try {
        const { sharelink } = req.params;
        const link = await Link.findOne({hash: sharelink});
        if(!link) return res.status(404).json({
            success: false,
            message: "please use a valid link."
        })

        const content = await Content.find({userId: link.userId});
        if(!content) return res.status(404).json({
            success: false,
            message: "content not found maybe user does not added any content yet, please add a content"
        })

        res.status(200).json({
            success: true,
            userContents: content
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: `server error something went wrong: ${error}`
        })
    }
})







app.listen(port, () => {
    console.log(`server is running at: http://localhost:${port}`);
    
})