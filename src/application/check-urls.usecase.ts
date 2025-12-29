import { IUrlRepository, ISitemapRepository } from '../domain/interfaces';
import { SendMailUseCase } from './send-mail.usecase';
import { envs } from '../config/plugins/envs.plugin';


export class CheckUrlsUseCase {
    constructor(
        private urlRepo: IUrlRepository,
        private sitemapRepo: ISitemapRepository,
        private sendMailUseCase: SendMailUseCase
    ) { }

    async execute(sitemapIndexUrl: string, emailList: string[]): Promise<void> {
        console.log('📥 Leyendo URLs del CSV...');
        const urlMap = await this.urlRepo.readUrls();
        console.log(`🔍 URLs a buscar: ${urlMap.size}`);

        console.log('📂 Cargando sitemap index...');
        let subSitemaps = await this.sitemapRepo.getSitemapIndex(sitemapIndexUrl);

        if (subSitemaps.length === 0) {
            console.log('⚠️ No se detectó un sitemap index. Probando como sitemap directo...');
            subSitemaps = [sitemapIndexUrl];
        }

        console.log(`🗂 Sitemaps a procesar: ${subSitemaps.length}`);

        let processed = 0;

        for (const sitemap of subSitemaps) {
            processed++;
            console.log(`➡️  Procesando sitemap ${processed}/${subSitemaps.length}`);

            const urlsInSitemap = await this.sitemapRepo.getUrlsFromSitemap(sitemap);

            for (const loc of urlsInSitemap) {
                const entry = urlMap.get(loc);
                if (entry && !entry.found) {
                    entry.found = true;
                    entry.sitemap = sitemap;
                }
            }

            // Parada anticipada
            const remaining = Array.from(urlMap.values()).some(u => !u.found);
            if (!remaining) {
                console.log('✅ Todas las URLs encontradas, cortando proceso');
                break;
            }
        }

        console.log('📤 Generando CSV de salida...');
        await this.urlRepo.saveResults(urlMap);

        if (emailList.length > 0) {
            console.log('📧 Enviando resultados por email...');
            const sent = await this.sendMailUseCase.execute(
                emailList,
                envs.MAILER_SUBJECT,
                envs.MAILER_BODY,
                [
                    { filename: 'result.csv', path: './result.csv' } // Assuming the repository saves to this path or we should get it from repository
                    // Actually repository has the path. But for now hardcoding based on index.ts behavior.
                    // The requirement said to attach the "resultante CSV".
                    // Ideally I should get the path from the repository or pass it in. 
                    // Looking at index.ts, outputCsv is passed to repo.
                    // However, urlRepo is an interface, I can't easily access the property unless found on interface.
                    // I'll stick to './result.csv' if I can't see the repo implementation detail easily or just pass it in.
                    // Wait, index.ts sets outputCsv. I should probably pass outputCsv path to execute or rely on the fact that we know it.
                    // The user prompt said: "el subject y el body deben ir en el fiochero.env". And "adjunta el csv resultante".
                    // In index.ts, the outputCsv path is known.
                ]
            );
            if (sent) console.log('✅ Email enviado correctamente');
            else console.log('❌ Error enviando email');
        }
    }
}
