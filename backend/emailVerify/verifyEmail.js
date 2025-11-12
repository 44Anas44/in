import nodemailer from "nodemailer"
import "dotenv/config"

export const verifyEmail = (token,email)=>{
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
        }
    });
    const mailConfigurations = {

        from: process.env.MAIL_USER,

        to: email ,

        subject: 'BMS-Email Verification',
        
        text: `Please follow the given link to verify your email
            http://localhost:5173/verify/${token} 
            Thanks`
};

    transporter.sendMail(mailConfigurations, function(error, info){
        if (error) {throw Error(error)};
        console.log('Email Sent Successfully');
        console.log(info);
});
}