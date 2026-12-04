// Provide email delivery utilities.
const nodemailer = require('nodemailer');

let transporterPromise;

// Helper: get transporter.
async function getTransporter() {
    if (!transporterPromise) {
        transporterPromise = (async () => {
            if (process.env.EMAIL_MODE === 'test') {
                const account = await nodemailer.createTestAccount();

                return nodemailer.createTransport({
                    host: account.smtp.host,
                    port: account.smtp.port,
                    secure: account.smtp.secure,
                    auth: {
                        user: account.user,
                        pass: account.pass
                    },
                    connectionTimeout: 10000,
                    greetingTimeout: 10000,
                    socketTimeout: 15000
                });
            }

            if (process.env.EMAIL_MODE !== 'live') {
                throw new Error('Email is not enabled.');
            }

            if (!process.env.SMTP_HOST ||
                !process.env.SMTP_USER ||
                !process.env.SMTP_PASSWORD ||
                !process.env.EMAIL_FROM) {
                throw new Error('SMTP configuration is incomplete.');
            }

            return nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT || 587),
                secure: process.env.SMTP_PORT === '465',
                requireTLS: process.env.SMTP_PORT !== '465',
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASSWORD
                },
                connectionTimeout: 10000,
                greetingTimeout: 10000,
                socketTimeout: 15000
            });
        })().catch(error => {
            transporterPromise = null;
            throw error;
        });
    }

    return transporterPromise;
}

// Helper: send email.
async function sendEmail({ to, subject, text }) {
    if (!to || !subject || !text) {
        throw new Error('Missing email information.');
    }

    const transporter = await getTransporter();

    const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM ||
            'SRCA <notifications@srca.example>',
        to,
        subject,
        text
    });

    if (!info.accepted || info.accepted.length === 0) {
        throw new Error('Email was not accepted.');
    }

    if (process.env.EMAIL_MODE === 'test') {
        console.log(
            'Email preview:',
            nodemailer.getTestMessageUrl(info)
        );
    }

    return info;
}

module.exports = { sendEmail };