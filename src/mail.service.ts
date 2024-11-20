import { Injectable } from '@nestjs/common';
import * as sgMail from '@sendgrid/mail';
import { env } from 'process';
import { APP_CONSTANTS } from './global/constants/app.constant';

@Injectable()
export class MailService {
    constructor() {
        sgMail.setApiKey(env.SENDGRID_API_KEY);
    }

    async sendResetPasswordLink(to: string, resetToken: string) {
        const resetLink = `${env.APP_URL + APP_CONSTANTS.RESET_PASSWORD}?token=${resetToken}`;

        const msg = {
            to,
            from: env.DEV_MAIL,
            subject: 'Password Reset Request',
            text: `You requested a password reset. Please click the link below to reset your password:\n\n${resetLink}`,
            html: `<p>You requested a password reset. Please click the link below to reset your password:</p><a href="${resetLink}">Reset Password</a>`,
        };

        try {
            await sgMail.send(msg);
            return { message: 'Password reset link sent successfully.' };
        } catch (error) {
            console.error(error.response.body.errors);
            throw new Error(`Failed to send email: ${error.message}`);
        }
    }
}
