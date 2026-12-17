import express from "express"
import mongoose from "mongoose"
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import *as z from "zod";
import { contentModel, userModel } from "./db.js";
import { jwt_PASSWORD } from "./secret.js";
import { userMiddleware } from "./middleware.js";
import crypto from "crypto";
import cors from "cors"
import { tagModel } from "./db.js";





const app = express();
app.use(express.json());
app.use(cors({
    origin: "http://localhost:5173"
}))

const signupSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(8)
        
});

async function resolveTagIds(tags: unknown) {
    if (tags === undefined) {
        return { tagIds: [] };
    }

    if (!Array.isArray(tags) || !tags.every((tag): tag is string => typeof tag === "string")) {
        return null;
    }

    const titles = [...new Set(tags.map(tag => tag.trim()).filter(tag => tag.length > 0))];
    const tagIds = await Promise.all(
        titles.map(async title => {
            const existingTag = await tagModel.findOne({ title });
            if (existingTag) {
                return existingTag._id;
            }

            const newTag = await tagModel.create({ title });
            return newTag._id;
        })
    );

    return { tagIds };
}


app.post("/api/v1/signup", async (req, res) =>{
    const result = signupSchema.safeParse(req.body);
    if(!result.success){
        return res.status(400).json({
            message:"validation failed",
            errors: result.error.flatten().fieldErrors
        });
    }
    const { username, password} = result.data;
    if( !username || !password ){
        return res.status(400).json({message :"Enter email, password od the user."});
    }
    try {
        const hashedpassword = await bcrypt.hash(password, 10);

        await userModel.create({
            username: username,
            password: hashedpassword
        });

        return res.status(200).json({
            message: "user signed up"
        });

    } catch (e: any) {

        return res.status(400).json({
            message: "user already exist"
        });
    }

});


app.post("/api/v1/signin",  async(req, res) =>{
    const username = req.body.username;
    const password = req.body.password

    const existingUser : any = await userModel.findOne({
        username : username
    })

    if(!existingUser){
        return res.status(403).json({
            message : "wrong credwntials"
        })     
    }

    const ispasswordCorrect =  await bcrypt.compare(
        password,
        existingUser.password
    )
    if(!ispasswordCorrect){
        return res.status(403).json({
            message: "wrong credentials"
        })
    }

    const token = jwt.sign({
        id: existingUser._id
    }, jwt_PASSWORD)

    res.json({
        token
    })


});

app.post("/api/v1/content",userMiddleware,  async(req, res) =>{
    if (!req.userId) {
        return res.status(401).json({
            message: "User ID missing"
        });
    }
    const link = req.body.link;
    const title = req.body.title;
    const resolvedTags = await resolveTagIds(req.body.tags);
    if (resolvedTags === null) {
        return res.status(400).json({
            message: "Tags must be an array of strings"
        });
    }
    await contentModel.create({
        title,
        link,
        userId : req.userId,
        tags : resolvedTags.tagIds
    })

    return res.json({
        message : "content added !"
    });

})

app.get("/api/v1/content", userMiddleware,  async(req, res) =>{
    if(!req.userId){
        return res.status(401).json({
            message : "userID os miaaing"
        })
    }
    const userId = new  mongoose.Types.ObjectId(req.userId);
    const content = await contentModel.find({
        userId : userId
    }).populate("userId", "username").populate("tags", "title");

    res.json({
        content
    });
});

app.delete("/api/v1/content", userMiddleware, async(req, res)=>{
    if(!req.userId){
        return res.status(401).json({
            message :"userId does not exist"
        })
    }
    const userId = new mongoose.Types.ObjectId(req.userId);
    const contentId = req.body.contentId;
    await contentModel.deleteOne({
        _id : contentId,
        userId : userId
    });

    res.json({
        message : "deleted"
    })
});

app.post("/api/v1/brain/share", userMiddleware, async(req, res) =>{

    if(!req.userId){
        return res.status(401).json({
            message : "userId is missig"
        })
    }
    const userId = new mongoose.Types.ObjectId(req.userId);
    const existingUser =  await userModel.findOne({
        _id : userId
    })
    if(!existingUser){
        return res.status(404).json({
            message: "User not found"
        });
    }
    if(existingUser.shareEnable === true && existingUser.shareLink){
        // shring is enabled already
        return  res.json({
            shareLink : existingUser.shareLink
        })
    }
    const shareLink = crypto.randomBytes(16).toString("hex");

    await userModel.findOneAndUpdate(
       { _id : req.userId},
       {
            shareEnable: true,
            shareLink :  shareLink
        }
    )

    return res.json({
        shareLink
    });
});

app.get("/api/v1/brain/:ShareLink", async (req, res) =>{
    const shareLink = req.params.ShareLink;

    const existingUser = await userModel.findOne({
        shareLink : shareLink

    })

    if(!existingUser || !existingUser.shareEnable ){
        return res.status(404).json({
            message: "ivalide user or disbaled sharelink"
        })
    }

    if(existingUser && existingUser?.shareEnable==true){
        const content = await contentModel.find({
            userId: existingUser._id
        }).populate("tags", "title");
        return res.json({
            username: existingUser.username,
            content
        });
    } 
});

app.post("/api/v1/brain/unshare", userMiddleware, async(req,res) =>{
    await  userModel.findOneAndUpdate(
        {_id : req.userId},
        {
            shareEnable: false,
            shareLink : null
        }
        
    )

    return res.json({
        message: "Sharing disabled successfully"
    });
});

app.put("/api/v1/brain/update", userMiddleware, async(req, res) =>{
    
    const contentId = req.body.contentId
    if (!req.userId) {
        return res.status(401).json({
            message: "User ID missing"
        });
    }
    const userId = new mongoose.Types.ObjectId(req.userId);
    const resolvedTags = await resolveTagIds(req.body.tags);
    if (resolvedTags === null) {
        return res.status(400).json({
            message: "Tags must be an array of strings"
        });
    }
    const updatedcontent = await contentModel.findOneAndUpdate(
        {_id : contentId, userId :userId},
        {   title : req.body.title,
            link : req.body.link,
            tags : resolvedTags.tagIds
        },
        { returnDocument: "after"}
    )

    if(updatedcontent === null){
        return res.status(404).json({
            message : "no content found "
        })
    }
    return res.json({
        message: "Content updated successfully",
        updatedcontent: updatedcontent
    });
})




app.listen(3000);
