// import mongoose from "mongoose";
// const connectDB =async()=>{
//     try{
//        const connectionInstance =  await mongoose.connect(`${process.env.MONGODB_URI}/chat-app`, {          
//         });
//        console.log(`\n MongoDB Connected !! DB HOST: ${connectionInstance.connection.host}`);
//      //    console.log(connectionInstance)

//     }catch(error){
//         console.log("Mongodb connection error: ",error);
//         process.exit(1);  //read more about exit
//     }
// }
// export default connectDB;

//what is parsing
//Parsing means analyzing and understanding a piece of text or data,
//so a program can work with it.

// useNewUrlParser: true, //Tells Mongoose (or the MongoDB Node.js driver) to use the modern way of parsing your MongoDB connection string (URL).
// useUnifiedTopology: true, //Tells the MongoDB driver to use the new engine (Unified Topology) for managing connections to the MongoDB server.
// Connecting to the database
// Monitoring server state
// Handling failovers and replica sets 

import mongoose from "mongoose";
const connectDB = async()=>{
    try{
        mongoose.connection.on('connected',()=>{
            console.log("Mongoose connected to MongoDB");
        })
        await mongoose.connect(`${process.env.MONGODB_URI}/chat-app`);
       
    }catch(err){
        console.log("Mongodb connection error: ",err);
        process.exit(1);  // Exit the process with a failure code
    }
}
export default connectDB;