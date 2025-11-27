require("dotenv").config();
const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmail = async ({ to, subject, html }) => {
    const msg = {
        to,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject,
        html,
    };

    try {
        await sgMail.send(msg);
        console.log("✔ Email sent to:", to);
    } catch (error) {
        console.error("❌ Email sending failed:", error);

        if (error.response) {
            console.error("❌ SendGrid response.body:", error.response.body);
        }
        throw error;
    }
};

module.exports = sendEmail;
