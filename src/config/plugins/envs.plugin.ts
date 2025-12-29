import 'dotenv/config';
import * as env from 'env-var';

export const envs = {
    PORT: env.get('PORT').required().asPortNumber(),
    MAILER_SERVICE: env.get('MAILER_SERVICE').required().asString(),
    MAILER_EMAIL: env.get('MAILER_EMAIL').required().asEmailString(),
    MAILER_SECRET_KEY: env.get('MAILER_SECRET_KEY').required().asString(),
    MAILER_SUBJECT: env.get('MAILER_SUBJECT').default('Resultados de la verificación de URLs').asString(),
    MAILER_BODY: env.get('MAILER_BODY').default('Se han verificado las URLs y se han encontrado los siguientes resultados:').asString()
}