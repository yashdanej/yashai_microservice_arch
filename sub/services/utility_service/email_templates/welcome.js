export const getWelcomeEmailTemplate = (username) => {
    return {
        subject: "Welcome to AI Agent Platform! 🚀",
        html: `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f7; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                    <h2 style="color: #333333;">Account Verified Successfully!</h2>
                    <p style="color: #555555; font-size: 16px;">Hi <strong>${username}</strong>,</p>
                    <p style="color: #555555; font-size: 16px;">Your email has been verified. You can now log into your dashboard, subscribe to a plan, generate your API key, and train your custom AI agent.</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="https://yourwebsite.com/dashboard" style="background: #0052cc; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
                    </div>

                    <p style="color: #777777; font-size: 14px;">If you need any help, feel free to reply to this email.</p>
                    <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;" />
                    <p style="color: #999999; font-size: 12px; text-align: center;">&copy; ${new Date().getFullYear()} AI Agent Platform. All rights reserved.</p>
                </div>
            </div>
        `
    };
};