import nodemailer from 'nodemailer';
import { envs } from '../config/plugins/envs.plugin';

interface EmailServiceOptions {
    to: string | string[],
    subject: string,
    body: string,
    attachments?: Attachment[]
}

interface Attachment {
    filename: string;
    path: string;
}

export class MailService {
    private readonly transporter = nodemailer.createTransport({
        service: envs.MAILER_SERVICE,
        auth: {
            user: envs.MAILER_EMAIL,
            pass: envs.MAILER_SECRET_KEY
        }
    });

    async sendEmail(options: EmailServiceOptions): Promise<boolean> {
        const { to, subject, body, attachments } = options
        try {
            await this.transporter.sendMail({
                to,
                subject,
                html: body,
                attachments: attachments
            });
            return true;
        } catch (error) {
            console.log(error);
            return false;
        }
    }
}