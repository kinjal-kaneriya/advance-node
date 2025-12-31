const http = require('http');
const { Server } = require('socket.io');
const { app } = require('./app')

const server = http.createServer(app);
const io = new Server(server);

let comments = {};

io.on("connection", (socket) => {
    console.log("User connected");

    socket.on('newComment', ({ blogId, text }) => {
        if (!comments[blogId]) {
            comments[blogId] = [];
        }

        const comment = { text, time: new Date().toLocaleTimeString(), timestamp: Date.now()};

        comments[blogId].push(comment);

        io.emit("commentAdded", { blogId, comment });
    });

    socket.on("disconnect", () => {
        console.log("User disconnected");
    });
})

setInterval(() => {
    const now = Date.now();

    for(let blogId in comments) {
        comments[blogId] = comments[blogId].filter(comment => {
            return now - comment.timestamp < 60 * 1000;
        });

        if(comments[blogId].length === 0) {
            delete comments[blogId];
        }
    }

    io.emit("commentsUpdated", comments);

    console.log("Background task: Old comments removed")
}, 60 * 1000)

const PORT = 3000

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
