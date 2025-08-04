import 'dotenv/config';
import servers from './app.js';
import connectDb from './db/dbConnected.js';


connectDb().then(()=>{
    servers.listen(process.env.PORT || 3000,()=>{
        console.log(`Server is running on port ${process.env.PORT || 3000}`);
        servers.on('error', (err) => {
            console.error('Server error:', err);
        });
    })
}).catch(err => {
    console.error('Failed to connect to the database:', err);    
});


// index.js
// import 'dotenv/config';
// import { server } from './app.js';
// import connectDb from './db/dbConnected.js';

// const PORT = process.env.PORT || 3000;

// connectDb().then(() => {
//     server.listen(PORT, () => {  // ✅ changed from app.listen to server.listen
//         console.log(`🚀 Server with Socket.IO is running on port ${PORT}`);
//     });

//     server.on('error', (err) => {
//         console.error('Server error:', err);
//     });
// }).catch(err => {
//     console.error('Failed to connect to the database:', err);
// });
