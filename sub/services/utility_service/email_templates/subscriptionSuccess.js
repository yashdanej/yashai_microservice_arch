export const getSubscriptionSuccessTemplate = (username, planType) => {
    return {
        subject: `Subscription Confirmed: ${planType.toUpperCase()} Plan 🎉`,
        html: `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f7; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                    <h2 style="color: #333333;">Payment Successful!</h2>
                    <p style="color: #555555; font-size: 16px;">Hi <strong>${username}</strong>,</p>
                    <p style="color: #555555; font-size: 16px;">Thank you for upgrading! Your subscription to the <strong>${planType.toUpperCase()}</strong> plan has been successfully activated via Razorpay.</p>
                    
                    <div style="background: #f8f9fa; padding: 15px; border-left: 4px solid #28a745; margin: 20px 0;">
                        <p style="margin: 0; color: #333; font-size: 14px;">🔑 You can now access your integration API key and configure your website data source inside your dashboard.</p>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="https://yourwebsite.com/dashboard/api-keys" style="background: #28a745; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold; display: inline-block;">Get Your API Key</a>
                    </div>

                    <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;" />
                    <p style="color: #999999; font-size: 12px; text-align: center;">&copy; ${new Date().getFullYear()} AI Agent Platform. All rights reserved.</p>
                </div>
            </div>
        `
    };
};