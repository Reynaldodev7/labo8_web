import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import bodyParser from "body-parser";
import cors from "cors";
import { pool } from "./data/conexion.js";
import { displayHome } from "./server/displayHome.js";
import {getUsers} from "./server/getUser.js";
import { getUserById } from "./server/getUserById.js";
import { createUser } from "./server/createUsers.js";
import { updateUser } from "./server/updateUsers.js";
import { deleteUser } from "./server/deleteUsers.js";


const app = express();
const PORT = 5000;
const JWT_SECRET = "your_jwt_secret"; // Usa una clave fuerte real en producción

app.use(bodyParser.json());
app.use(cors());

const users = []; // Base de datos temporal (solo para pruebas)

// Middleware para verificar token
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });

    const token = authHeader.split(" ")[1];
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Invalid token" });
        req.user = user;
        next();
    });
};

// Ruta de login
app.post("/signin", async (req, res) => {
    const { email, password } = req.body;

    try{

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1 LIMIT 1",
            [email]
        )
    

    const isPasswordValid = true;
    const user = { id: 1, email };

    const token = jwt.sign(
        {
            id: user.id,
            name: user.name,
            email: user.email
        },
        JWT_SECRET,
        {expiresIn: '1h'}
    )

    res.status(200).json({token})
    }catch(err){
        res.status(500).json({message: "Error en el servidor", error: err.message})
    }
});

// Ruta protegida (requiere token válido)
app.get("/protected", verifyToken, (req, res) => {
    res.status(200).json({ message: "Protected data accessed", user: req.user });
});

app.listen(PORT, () =>
    console.log(`Server running at http://localhost:${PORT}`)
);

//Rutas

//displayHome
app.get("/", verifyToken, displayHome)
//getUsers
app.get("/users", verifyToken, getUsers);
//getUserById
app.get("/users/:id", verifyToken, getUserById);
//createUsers
app.post("/users", verifyToken, createUser);
//updateUsers
app.put("/users/:id", verifyToken, updateUser);
//deleteUsers
app.delete("/users/:id", verifyToken, deleteUser);