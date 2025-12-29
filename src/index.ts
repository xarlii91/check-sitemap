import { CsvUrlRepository } from './infrastructure/csv-url.repository';
import { HttpSitemapRepository } from './infrastructure/http-sitemap.repository';
import { CheckUrlsUseCase } from './application/check-urls.usecase';

import * as readline from 'node:readline';

const askQuestion = (query: string): Promise<string> => {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    return new Promise((resolve) => rl.question(query, (ans) => {
        rl.close();
        resolve(ans);
    }));
};

import { MailService } from './presentation/email.service';
import { SendMailUseCase } from './application/send-mail.usecase';

(async () => {
    try {
        console.log('--- Check Sitemap Tool ---');

        const sitemapUrl = await askQuestion('Introduce la URL del sitemap: ');
        if (!sitemapUrl) throw new Error('La URL del sitemap es obligatoria');

        let inputCsv = await askQuestion('Introduce el path del fichero CSV a consultar (ej: ./urls.csv): ');
        if (!inputCsv) inputCsv = './urls.csv';

        let outputCsv = await askQuestion('Introduce el nombre del fichero resultante CSV (ej: ./result.csv): ');
        if (!outputCsv) outputCsv = './result.csv';

        const emailsInput = await askQuestion('Introduce los emails para enviar el resultado (separados por coma): ');
        const emailList = emailsInput.split(',').map(e => e.trim()).filter(e => e !== '');

        console.log('\nIniciando proceso...\n');

        const urlRepo = new CsvUrlRepository(inputCsv.trim(), outputCsv.trim());
        const sitemapRepo = new HttpSitemapRepository();
        const mailService = new MailService();
        const sendMailUseCase = new SendMailUseCase(mailService);
        const useCase = new CheckUrlsUseCase(urlRepo, sitemapRepo, sendMailUseCase);

        await useCase.execute(sitemapUrl.trim(), emailList);

        console.log(`✅ Resultado generado: ${outputCsv}`);
    } catch (err: any) {
        console.error('❌ Error:', err.message);
    }
})();
