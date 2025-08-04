



import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from 'bcryptjs'
import cloudinary from "../lib/cloudinary.js";

//signup a new user
export const signup = async(req,resp)=>{
    const {fullName, email, password, bio} = req.body;
    try{
        if(!fullName || !email || !password || !bio){
            return resp.json({
                success:false,
                message:"missing Details"
            })
        }
        const user = await User.findOne({email})

        if(user){
            return resp.send({
                success:false,
                message:"Account already exists"
            })
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

        const newUser = await User.create({
            fullName,email,password:hashedPassword, bio
        });

        const token = generateToken(newUser._id);
        resp.json({
            success:true,
            userData:newUser,token,
            message:"Account created Successfully"
        })

    }catch(err){
        console.log(err.message)
        resp.json({
            success:false,
            message:err.message || "Internal Server Error"
        })
    }
}

//controller to login user

export const login = async(req, resp)=>{
    try{
        const {email, password} = req.body;
        
        const userData = await User.findOne({email});
        console.log(userData.password);
        const isPasswordCorrect = await bcrypt.compare(password,userData.password);
        console.log(isPasswordCorrect);
        if(!isPasswordCorrect){
            return resp.json({
                succes:false,
                message:"Invalid credentials"
            })
        }
        
         const token = generateToken(userData._id);
         resp.json({
            success:true, userData, token, 
            message:"Login successfully"
         })
    }
    catch(err){
        console.log(err.message);
        resp.json({
            succes:false,
            message:err.message || "Login Server Error"
        })
    }
}

//controller to check if user is authenticated or not
export const checkAuth = async(req, resp)=> {
    try{
        const user = req.user; //-> get the user from the request object
        if(!user){
            return resp.json({
                success:false,
                message:"Unauthorized access"
            })
        }
        resp.json({
            success:true,
            userData:user,
            message:"User is authenticated"
        })
    }catch(err){
        console.log(err.message);
        resp.json({
            success:false,
            message:err.message || "Internal Server Error"
        })
    }
}

//controller to update user profile details
export const updateProfile = async(req, resp) => {
    try{
        const {fullName, profilePic, bio} = req.body;
        const userId = req.user._id; //-> get the user from the request object
        let updatedUser;
        
        //update user details
        if(!profilePic){
            updatedUser = await User.findByIdAndUpdate(userId, {fullName, bio}, {new:true});
        }else{
            const upload = await cloudinary.uploader.upload(profilePic);

            updatedUser = await User.findByIdAndUpdate(userId, {fullName,bio, profilePic:upload.secure_url}, {new:true});
        }
        resp.json({
            success:true,
            userData:updatedUser,
            message:"Profile updated successfully"
        })
    }catch(err){
        console.log(err.message);
        resp.json({
            success:false,
            message:err.message || "Internal Server Error"
        })
    }
}