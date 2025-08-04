import { createContext , useEffect,useState} from "react";
import axios from "axios";
import { io } from "socket.io-client";
import toast  from "react-hot-toast";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
axios.defaults.baseURL = backendUrl;


export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token,setToken] = useState(localStorage.getItem("token"));
    const [authUser, setAuthUser] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [socket, setSocket] = useState(null);
    // check if user is authenticated and if so, set the user data and connect the socket

    const checkAuth = async()=>{
        try{
            const {data} = await axios.get("/api/auth/check");
            console.log("token",token);
            console.log("Data",data.userData);
            if(data.success){
                // setAuthUser(data.user);---> yaha par user undefined aa raha tha
                // connectSocket(data.user);---> yaha par user undefined aa raha tha
                setAuthUser(data.userData);
                connectSocket(data.userData);
            }

        }catch(error){
            console.error("Error checking authentication:", error);
            toast.error("Authentication failed. Please log in again.",error.message);
            // Handle error, e.g., redirect to login or show an error message
        }
    }

    //Login function to handle user authentication and socket connection
    const login = async (state, credentials) => {
        try{
            // post method is used to dend the to a server to create and update a resource 
            const {data} = await axios.post(`/api/auth/${state}`,credentials);
            console.log("Login Data",data);
            if(data.success){
                // You are setting the authenticated user data in the context.
                // This will allow other components to access the user data.
                setAuthUser(data.userData);

                // You are calling the connectSocket function to establish a socket connection
                // and pass the user data to it.
                connectSocket(data.userData);

                // You are setting a default HTTP header called token for all Axios requests.
                axios.defaults.headers.common["token"] = data.token;
               
                // You are calling a function setToken to update the token state in your context.
                // This function is likely defined in your context to manage the authentication token.
                setToken(data.token);

                //You are saving the token (usually received after login) into the browser’s localStorage under the key "token".
                localStorage.setItem("token",data.token);

                //You are displaying a success message using the toast library.
                toast.success(data.message);
            }else{
                toast.error(data.message)
            }
        }catch(error){
            toast.error(error.message)
        }
    }

    //Logout function to handle user logout and socket disconnection

    const logout = async()=>{
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null);
        setOnlineUsers([]);
        axios.defaults.headers.common["token"] = null;
        toast.success("You have been logged out.");
        socket.disconnect();
    }

    //update profile function to handle user profile updates

    const updateProfile = async(body)=>{
        try{
            const{data} = await axios.put("/api/auth/update-profile",body);
            if(data.success){
                setAuthUser(data.user);
                toast.success("Profile updated successfully");
            }     
        }catch(error){
            toast.error(error.message);
        }
    }


    //connect socket function to handle socket connection and online users updates
    const connectSocket = (userdata) => {

        //--> ||-It returns the first truthy value, or the last value if none are truthy.

        // the ?. is the optional chaining operator in JavaScript.
        // It allows you to safely access deeply nested properties of an object without having to check if each property in the chain exists.
        // If any property in the chain is null or undefined, it will return undefined instead of throwing an error.
        // If userdata is falsy or socket is already connected, it returns early.
        if(!userdata || socket?.connected) return;
        const newSocket = io(backendUrl, {
            query: { userId: userdata._id },
        })
        newSocket.connect()
        setSocket(newSocket)

        newSocket.on("getOnlineUsers",(userIds)=>{
            setOnlineUsers(userIds)
        })
    };

    useEffect(() => {
       if(token){
        axios.defaults.headers.common["token"] = token;   
       }
        checkAuth();
    }, []);

    const value = {
        axios,
        token,
        setToken,
        authUser,
        setAuthUser,
        onlineUsers,
        setOnlineUsers,
        socket,
        setSocket,
        login,
        logout,
        updateProfile
    };
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}