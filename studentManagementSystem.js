const express=require('express')

const app=express()

const connectDB=require('./config/connectDB')

const dotenv=require('dotenv')

dotenv.config()

app.use(express.urlencoded({extended:true}))
//for HTML forms

app.use(express.json())

app.listen(process.env.PORT,()=>{
    console.log("Server started on the port 3000")
})

connectDB()

app.set("view engine","ejs")

app.get("/",(req,res)=>{
    res.render('index')
})

app.post('/addStudent',(req,res)=>{
    const name=req.body.name 
    const section=req.body.email
    const marks=req.body.marks
    
})