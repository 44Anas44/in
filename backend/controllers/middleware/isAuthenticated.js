import { User } from "../../models/userModel.js"
import jwt from "jsonwebtoken"


export const isAuthenticated = async (req, res,next) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(400).json({
                success: false,
                message: "Authorization token is missing or invalid"
            })
        }
        const token = authHeader.split(" ")[1]
        let decoded
        try {
            decoded = jwt.verify(token, process.env.SECRET_KEY)
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                res.status(400).json({
                    success: false,
                    message: "Registration Token Expired"
                })
            }
            res.status(400).json({
                success: false,
                message: "Access Token Failed"
            })
        }
        const user = await User.findById(decoded.id)
        if (!user) {
            res.status(400).json({
                success: false,
                message: "User Not Found"
            })
        }
        req.user=user
        req.id=user._id
        next()
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            })
    
        }
}

export const isAdmin = async (req, res,next) => {
    try {
        if(req.user && req.user.role === "admin"){
            next()
        }
        else{
            res.status(403).json({
                message: `Access Denied For Non Admin Users`
            })
        }
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            })
    
        }
}