import { MailService } from "../presentation/email.service";

interface SendMailProps {
    execute(to: string | string[], subject: string, body: string, attachments?: { filename: string, path: string }[]): Promise<boolean>;
}

export class SendMailUseCase implements SendMailProps {

    constructor(
        private readonly emailService: MailService
    ) { };

    async execute(to: string | string[], subject: string, body: string, attachments: { filename: string, path: string }[] = []): Promise<boolean> {
        try {
            const sent = await this.emailService.sendEmail({
                to,
                subject,
                body,
                attachments
            });

            if (!sent) {
                throw new Error('Failed to send email');
            }
            return true;
        } catch (error) {
            console.log(error);
            return false;
        }
    }
}