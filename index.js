const {MongoClient,ObjectId}=require("mongodb");
const express=require("express");
const jwt=require("jsonwebtoken");
let app=express();

const cors=require("cors");
app.use(cors());
app.use(express.urlencoded({extended:true}));
app.use(express.json());

app.post("/signup",async(req,res)=>{
    console.log(req.body);
    let userid=req.body.userid;
    let username=req.body.username;
    let password=req.body.password;
    let designation=req.body.designation;
    let user={userid,username,password,designation};
    try{
        let client = new MongoClient("mongodb://localhost:27017/");
        await client.connect();
        let db=client.db("login");
        let query=db.collection(designation);
        await query.insertOne({userId:userid,userName:username,password:password,designation:designation});
        
        if(designation=="student"){
            let detailsdb=client.db("student");
            let detailscollection=detailsdb.collection("details");
            let count=await detailscollection.countDocuments();
            let rollNo = `2026CSE${String(count + 1).padStart(3, '0')}`;
            await detailscollection.insertOne({
                userId: userid,
                rollNo: rollNo,
                semester: 1,
                branch: "CSE",
                cgpa: null,
                enrolledCourses: []
            });

            let marksdb=client.db("students");
            let markscollection=marksdb.collection("marks");

        }
        console.log("Data Saved");
        
        const payload={userId:userid,username:username,designation:designation};
        const options={"expiresIn":"1h"};
        const secretKey="aasdfg122354";
        const token=jwt.sign(payload,secretKey,options);
        await client.close();
        res.json({"token":token});
    }
    catch(err){
        console.error(err);
    }
});
app.get("/show",async(req,res)=>{
    try{
        let client = new MongoClient("mongodb://localhost:27017/");
        await client.connect();
        let db=client.db("studentmanagment");
        let query=db.collection("applied");
        let data = await query.find({status:"0"}).sort({iq:-1}).toArray();
        await client.close();
        res.json({"data":data});
        }
    catch(err){
        console.error(err);
    }
});
function generateUserid(name,rollno){
    let userid = name.replace(/\s+/g, "").toLowerCase() + rollno;
    const chars ="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$&!";
    for(i=0;i<4;i++){
        userid+=chars.charAt(Math.floor(Math.random()*chars.length));
    }
    userid+="@schoolname.com"
    return userid;
}
function generatePassword(length = 10) {
    const chars =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$&!";
    let password = "";
    for (let i = 0; i < length; i++) {
        password += chars.charAt(
            Math.floor(Math.random() * chars.length)
        );
    }
    return password;
}
app.post("/accept", async (req, res) => {
    try {

        let {
            id,
            classNo,
            section,
            seatNo
        } = req.body;

        let client = new MongoClient("mongodb://localhost:27017/");
        await client.connect();

        let db = client.db("studentmanagment");

        // Find student application
        let appliedCollection = db.collection("applied");

        let studentData = await appliedCollection.findOne({
            _id: new ObjectId(id)
        });

        if (!studentData) {
            await client.close();

            return res.status(404).json({
                message: "Student not found"
            });
        }

        // Generate registration number
        let constantsCollection = db.collection("constants");

        let constants = await constantsCollection.findOne({});

        let regno = constants.regno + 1;

        await constantsCollection.updateOne(
            {},
            {
                $set: {
                    regno: regno
                }
            }
        );

        // Generate credentials
        let password = generatePassword();

        let userid = generateUserid(
            studentData.name,
            regno
        );

        // Check if seat already occupied
        let classCollection = db.collection("class");

        let seatResult = await classCollection.updateOne(
            {
                class: Number(classNo),
                section: section,
                "students.seat": { $ne: Number(seatNo) }
            },
            {
                $push: {
                    students: {
                        seat: Number(seatNo),
                        regno: regno
                    }
                }
            }
        );

        if (seatResult.modifiedCount === 0) {

            await client.close();

            return res.status(400).json({
                message: "Seat already occupied"
            });
        }

        // Create login account
        let loginCollection = db.collection("login");

        await loginCollection.insertOne({
            regno: regno,
            userid: userid,
            password: password,
            name: studentData.name,
            class: Number(classNo),
            section: section,
            seat: Number(seatNo),
            phoneno: studentData.phoneno,
            address: studentData.address
        });

        // Mark application accepted
        await appliedCollection.updateOne(
            {
                _id: new ObjectId(id)
            },
            {
                $set: {
                    status: "1"
                }
            }
        );

        await client.close();

        res.json({
            success: true,
            message: "Student assigned successfully",
            regno: regno,
            userid: userid,
            password: password
        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});
app.post("/reject", async(req,res)=>{
    try{
        let id = new ObjectId(req.body.id);

        let client = new MongoClient("mongodb://localhost:27017/");
        await client.connect();

        let db = client.db("studentmanagment");
        let query = db.collection("applied");

        let data = await query.deleteOne({ _id: id });

        await client.close();
        res.json({ data });
    }
    catch(err){
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


app.post("/findclass", async(req,res)=>{
    try{
        let id = Number(req.body.id);

        let client = new MongoClient("mongodb://localhost:27017/");
        await client.connect();

        let db = client.db("studentmanagment");
        let query = db.collection("class");

        let data = await query.find({ class: id }).toArray();

        console.log(data);

        await client.close();

        res.json({ data });
    }
    catch(err){
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});



app.listen(3000, () => {
    console.log("Server is running on port 3000");
});