import express from "express"
import { deleteUser,unverifyUser,register,verify,reVerify, login,logout, forgotPassword, verifyOTP, changePassword, allUsers, getUserById, updateUser } from "../controllers/userController.js"
import { isAdmin,isAuthenticated } from "../controllers/middleware/isAuthenticated.js"
import {singleUpload} from "../controllers/middleware/multer.js"
const router = express.Router()

router.post('/register',register)
router.post('/verify',verify)
router.post('/reverify',reVerify)
router.post('/login',login)
router.post('/logout',isAuthenticated,logout)
router.post('/forgot-password',forgotPassword)
router.post('/verify-otp/:email',verifyOTP)
router.post('/change-password/:email',changePassword)
router.get('/all-users',isAuthenticated,isAdmin,allUsers)
router.get('/get-user/:userId',getUserById)
router.put("/update/:id",isAuthenticated,singleUpload,updateUser)
router.put('/:userId/unverify', isAuthenticated, isAdmin, unverifyUser)
router.delete('/:userId', isAuthenticated, isAdmin, deleteUser)
export default router