//middleware -> middleware is function that executed before executing the controller function
// midlleware is used to check if the user is authenticated or not
//using this middleware we can protect our routes so that if user is not authenticated 
// then he cannot access the routes

import User from "../models/User.js";
import jwt from 'jsonwebtoken';

//middleware to protect the routes
// this middleware will check if the user is authenticated or not
// if the user is authenticated then it will call the next middleware or controller function
export const protectRoutes = async(req, resp, next) => {
    try{
        const token = req.headers.token; //-> get the token from the headers 
        console.log(token);
        const decoded = jwt.verify(token, process.env.JWT_SECRET); //-> verify the token using jwt
        if(!decoded || !decoded.userID){
            return resp.status(401).json({
                success: false,
                message: "Unauthorized access"
            });
        }
        
        const user = await User.findById(decoded.userID).select("-password"); //-> find the user by id
        if(!user){
            return resp.status(401).json({
                success: false,
                message: "Unauthorized access"
            });
        }
        req.user = user; //-> set the user in the request object
        next(); //-> call the next middleware or controller function

    }catch(err){
        console.log('hello',err.message);
        resp.status(401).json({
            success: false,
            message: "Unauthorized access"
        });

    }
}
