export const getVerificationEmailTemplate = (username, otp) => {
    return {
        subject: "Verify Your Email Address",
        html: `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f7; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                    <h2 style="color: #333333; text-align: center;">Welcome, ${username}!</h2>
                    <p style="color: #555555; font-size: 16px;">Thank you for registering with our AI Platform. Please use the verification code below to activate your account:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: bold; background: #f0f4ff; color: #0052cc; padding: 12px 24px; border-radius: 6px; letter-spacing: 4px; display: inline-block;">
                            ${otp}
                        </span>
                    </div>

                    <p style="color: #777777; font-size: 14px;">This code will expire in 15 minutes. If you didn't request this, please ignore this email.</p>
                    <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;" />
                    <p style="color: #999999; font-size: 12px; text-align: center;">&copy; ${new Date().getFullYear()} AI Agent Platform. All rights reserved.</p>
                </div>
            </div>
        `
    };
};