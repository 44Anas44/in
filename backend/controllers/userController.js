import { User } from "../models/userModel.js"
import bcrypt from "bcryptjs"
import jwt from 'jsonwebtoken'
import { verifyEmail } from "../emailVerify/verifyEmail.js"
import { Session } from "../models/sessionModel.js"
import { sendOTPMail } from "../emailVerify/sendOTPMail.js"
import cloudinary from "../utils/cloudinary.js"
export const register = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }
        const user = await User.findOne({ email })
        if (user) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword
        })
        const token = jwt.sign({ id: newUser._id }, process.env.SECRET_KEY, { expiresIn: '60m' })
        verifyEmail(token, email)
        newUser.token = token
        await newUser.save()
        return res.status(201).json({
            success: true,
            message: "User registred Successfully",
            user: newUser
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })

    }
}
export const unverifyUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.isVerified = false;
    await user.save();
    return res.status(200).json({ success: true, message: 'User unverified' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    await User.findByIdAndDelete(userId);
    return res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
export const verify = async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(400).json({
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
                return res.status(400).json({
                    success: false,
                    message: "Registration Token Expired"
                })
            }
            return res.status(400).json({
                success: false,
                message: "Verification Token Failed"
            })
        }
        const user = await User.findById(decoded.id)
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User Not Found"
            })
        }
        user.token = null
        user.isVerified = true
        await user.save()
        return res.status(200).json({
            success: true,
            message: "Email Verified"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const reVerify = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User Not Found"
            })
        }
        const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: '60m' })
        verifyEmail(token, email)
        user.token =token
        await user.save()
        return res.status(200).json({
            success: true,
            message: "Verification Email Resent",
            token:user.token
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const login = async (req, res) => {
    try {
        const { email , password } = req.body;
        if(!email || !password){
            return res.status(400).json({
                success: false,
                message: "All Fields Are Required"
            })
        }
        const existingUser = await User.findOne({email})
        if(!existingUser){
            return res.status(400).json({
                success: false,
                message: "User Exist Not"
            })
        }
        const isPasswordValid =await bcrypt.compare(password,existingUser.password)
        if(!isPasswordValid){
            return res.status(400).json({
                success: false,
                message: "Incorrect Password"
            })
        }
        if(!existingUser.isVerified){
            return res.status(400).json({
                success: false,
                message: "Verify Your Email First"
            })
        }
        const accessToken =jwt.sign({id:existingUser._id},process.env.SECRET_KEY,{expiresIn:"10d"})
        const refreshToken =jwt.sign({id:existingUser._id},process.env.SECRET_KEY,{expiresIn:"30d"})

        existingUser.isLoggedIn=true
        await existingUser.save()
        const existingSession = await Session.findOne({userId:existingUser._id})
        if(existingSession){
            await Session.deleteOne({userId:existingUser._id})
        }
        await Session.create({userId:existingUser._id})
        return res.status(200).json({
            success: true,
            message: `Welcome Back ${existingUser.firstName}`,
            user:existingUser,
            accessToken,
            refreshToken
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const logout = async (req, res) => {
    try {
        const userId = req.id;
        await Session.deleteMany({userId:userId})
        await User.findByIdAndUpdate(userId,{isLoggedIn:false})
        return res.status(200).json({
            success: true,
            message: "User Logged Out"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const forgotPassword = async (req, res) => {
    try {
        const {email} = req.body;
        const user = await User.findOne({email})
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User Not Found"
            })
        }
        const otp = Math.floor(100000 + Math.random()*900000).toString()
        const otpExpiry = new Date(Date.now()+60*60*1000)
        user.otp = otp
        user.otpExpiry = otpExpiry
        await user.save()
        await sendOTPMail(otp,email)
        return res.status(200).json({
            success: true,
            message: "OTP Sent"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const verifyOTP = async (req, res) => {
    try {
        const {otp} = req.body
        const email = req.params.email
        if (!otp) {
            return res.status(400).json({
                success: false,
                message: "OTP Is Required"
            })
        }
        const user = await User.findOne({email})
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User Not Found"
            })
        }
        if (!user.otp || !user.otpExpiry) {
            return res.status(400).json({
                success: false,
                message: "OTP Not Sent or Already Verified"
            })
        }
        if (user.otpExpiry< new Date()) {
            return res.status(400).json({
                success: false,
                message: "OTP Expired , Please Request a New One"
            })
        }
        if (otp !== user.otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            })
        }
        user.otp = null
        user.otpExpiry = null
        await user.save()
        return res.status(200).json({
            success: true,
            message: "OTP Verified"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const changePassword = async (req, res) => {
    try {
        const {newPassword,confirmPassword}=req.body
        const {email} =req.params.email
        const user = await User.findOne(email)
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User Not Found"
            })
        }
        if (!confirmPassword || !newPassword  || confirmPassword !== newPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords Do Not Match"
            })
        }
        const newHashedPassword = (await bcrypt.hash(newPassword,10)).toString()
        user.password = newHashedPassword
        await user.save()
        return res.status(200).json({
            success: true,
            message: "Password Changed"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const allUsers = async (_, res) => {
    try {
        const users = await User.find()
        return res.status(200).json({
            success: true,
            users
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getUserById = async (req, res) => {
    try {
        const userId = req.params
        const user = await User.findById({userId}).select("-password -otp -otpExpiry -token")
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User Not Found"
            })
        }
        return res.status(200).json({
            success: true,
            user
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const updateUser = async(req, res) => {
    try {
        const userIdToUpdate = req.params.id
        const loggedInUser = req.user
        const {firstName,lastName,adress,city,zipCode,phoneNo,role}=req.body
        if(loggedInUser._id.toString() !== userIdToUpdate && loggedInUser.role !== "admin"){
            return res.status(403).json({
            success: false,
            message:"You are not allowed to update this profile"
        })
        }
        let user = await User.findById(userIdToUpdate);
        if(!user){
            return res.status(404).json({
            success: false,
            message:"User Not found"
        })
        }
        let profilePicUrl = user.profilePic;
        let profilePicPublicId =user.profilePicPublicId;
        if(req.file){
            if(profilePicPublicId){
                await cloudinary.uploader.destroy(profilePicPublicId)
            }
            const uploadResult = await new Promise((resolve,reject)=>{
                const stream = cloudinary.uploader.upload_stream(
                    {folder:"profiles"},
                    (error,result)=>{
                        if(error) reject(error)
                            else resolve(result)
                    }
                )
                stream.end(req.file.buffer)
            })
            profilePicUrl = uploadResult.secure_url;
            profilePicPublicId = uploadResult.public_id
        }
        user.firstName= firstName || user.firstName;
        user.lastName= lastName || user.lastName;
        user.city= city || user.city;
        user.adress= adress || user.adress;
        user.zipCode= zipCode || user.zipCode;
        user.phoneNo= phoneNo || user.phoneNo;
        user.role = role;
        user.profilePic = profilePicUrl;
        user.profilePicPublicId = profilePicPublicId
        const updateUser = await user.save()
        return res.status(200).json({
            success: true,
            message:"Profile Updated",
            user:updateUser, 
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}