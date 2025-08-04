import Message from "../models/Message.js";
import User from "../models/User.js";
import io, { userSocketMap } from "../app.js";

//get all users except the logged in user

export const getUsersForSidebar = async (req, resp) => {
    try {
        const userId = req.user._id; //-> get the user from the request object
        //we will add middleware before this end-point, so it will add userdata in the request
        // and from the userId we can fild the id;

        const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password");

        //count number of messages not seen
        const unseenMessages = {}

        //unseenMessages will be an object where key is userId and value is number of unseen messages
        //we will use this object to send the number of unseen messages for each user in the sidebar
        const promise = filteredUsers.map(async (user) => {
            const messages = await Message.find({ senderId: user._id, receiverId: userId, seen: false })
            //senderId:user._id --> only fetches messages sent by the current user
            //user._id is the ObjectId of the currently logged-in user.

            //receiverId: userId -->Only fetches messages received by the user with userId.
            //userId may come from request params/body, representing the chat partner.

            //seen: false
            // Only fetches unseen (unread) messages.

            if (messages.length > 0) {
                unseenMessages[user._id] = messages.length;
            }

            // unseenMessages = {
            //     "65c0af901fa2e45b12345678": 4
            // }
        })
        await Promise.all(promise);
        //Promise.all waits for all promises to resolve before proceeding
        //This ensures that all unseen messages are counted before sending the response.
        resp.json({
            success: true,
            users: filteredUsers, unseenMessages
        })
    } catch (error) {
        console.log(error.message);
        resp.josn({
            success: false,
            message: error.message
        })
    }
}

//get all messages for selected user

export const getMessages = async (req, resp) => {
    try {
        const { id: selectedUserId } = req.params;
        const myId = req.user._id;

        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: selectedUserId },
                { senderId: selectedUserId, receiverId: myId },
            ]
        })

        //You are fetching all messages exchanged between the logged-in user (myId) and 
        // the selected user (selectedUserId).

        //The $or query means:

        // Either:
        // The logged-in user sent the message (senderId: myId) and the selected user 
        // received it (receiverId: selectedUserId)

        // Or:
        // The selected user sent the message (senderId: selectedUserId) and the
        //  logged-in user received it (receiverId: myId).
        // This will give the entire conversation between these two users.



        await Message.updateMany({ senderId: selectedUserId, receiverId: myId },
            { seen: true }
        )
        //You are updating all messages sent by the selected user to the logged-in user,
        // marking them as seen.

        resp.josn({
            success: true, messages
        })

    } catch (error) {
        console.log(error.message);
        resp.json({
            success: false,
            message: error.message
        })
    }
}

//api to mark message as seen using message id
export const markMessageAsSeen = async (req, resp) => {
    try {
        const { id } = req.params;
        await Message.findByIdAndUpdate(id, { seen: true })
        resp.json({ success: true })
    } catch (error) {
        console.log(error.message);
        resp.json({ success: false, message: error.message })
    }
}

//send message to selected user

export const sendMessage = async (req, resp) => {
    try {
        const { text, image } = req.body;
        const receiverId = req.params.id;
        const senderId = req.user._id;

        let imageUrl;
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image)
            imageUrl = uploadResponse.secure_url;
        }
        const newMessage = await Message.create({
            senderId,
            receiverId,
            text,
            image: imageUrl
        })

        //emit the new message to the receiver
        const receverSocketId = userSocketMap[receiverId];
        if (receverSocketId) {
            io.to(receverSocketId).emit("newMessage", newMessage);
        }

        resp.json({
            success: true, newMessage
        });

    } catch (error) {
        console.log(error.meassage);
        resp.json({ success: false, message: error.message })
    }
}