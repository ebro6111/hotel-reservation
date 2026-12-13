const express=require("express");
const path =require("path");
const mysql=require("mysql2");

const app=express();
const port=3000;

//writte middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

//database connecting rule
const db=mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // write your MySQL password here
    database: "ebro_hotel",
    dateStrings: tru
});
db.connect(err=>{
    if (err) {
        console.log("Database connection failed:", err.message);
        return;
    }
    console.log("Database connected");
});



app.listen(port,()=>{
     console.log(`Server running at http://localhost:${PORT}`)
})
