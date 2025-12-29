import axios from 'axios';
import { parseStringPromise } from 'xml2js';
import fs from 'node:fs';
import csv from 'csv-parser';
import { format } from 'fast-csv';
import { MailService } from './presentation/email.service';

const SITEMAP_INDEX = 'https://www.iberinform.es/sitemap.xml';
const INPUT_CSV = './urls.csv';
const OUTPUT_CSV = './result.csv';

type UrlStatus = {
    url: string;
    found: boolean;
    sitemap?: string;
};

/**
 * Descarga y parsea XML
 */
async function fetchXml(url: string): Promise<any> {
    const res = await axios.get(url, {
        timeout: 30000,
        responseType: 'text'
    });
    return parseStringPromise(res.data);
}

/**
 * Obtiene sub-sitemaps del sitemap index
 */
async function getSubSitemaps(): Promise<string[]> {
    const data = await fetchXml(SITEMAP_INDEX);
    return data.sitemapindex.sitemap.map((s: any) => s.loc[0]);
}

/**
 * Lee URLs del CSV → Map para marcar encontradas
 */
function readUrlsFromCsv(): Promise<Map<string, UrlStatus>> {
    return new Promise((resolve, reject) => {
        const map = new Map<string, UrlStatus>();

        fs.createReadStream(INPUT_CSV)
            .pipe(csv())
            .on('data', row => {
                if (row.url) {
                    const url = row.url.trim();
                    map.set(url, { url, found: false });
                }
            })
            .on('end', () => resolve(map))
            .on('error', reject);
    });
}

/**
 * Procesa un sitemap y marca coincidencias
 */
async function processSitemap(
    sitemapUrl: string,
    urlMap: Map<string, UrlStatus>
): Promise<void> {
    const data = await fetchXml(sitemapUrl);
    const urls = data.urlset?.url || [];

    for (const u of urls) {
        const loc = u.loc?.[0]?.trim();
        if (!loc) continue;

        const entry = urlMap.get(loc);
        if (entry && !entry.found) {
            entry.found = true;
            entry.sitemap = sitemapUrl;
        }
    }
}

/**
 * Escribe resultado a CSV
 */
function writeResultCsv(urlMap: Map<string, UrlStatus>): Promise<void> {
    return new Promise(resolve => {
        const ws = fs.createWriteStream(OUTPUT_CSV);
        const csvStream = format({
            headers: ['url', 'exists_in_sitemap', 'sitemap_found_in']
        });

        csvStream.pipe(ws);

        for (const entry of urlMap.values()) {
            csvStream.write({
                url: entry.url,
                exists_in_sitemap: entry.found ? 'YES' : 'NO',
                sitemap_found_in: entry.sitemap ?? ''
            });
        }

        csvStream.end();
        resolve();
    });
}

function sendEmailWithResults(): Promise<boolean> {
    return new MailService().sendEmail({
        to: 'cibarragranero@gmail.com',
        subject: 'Resultados de la verificación de URLs',
        body: 'Se han verificado las URLs y se han encontrado los siguientes resultados:'
    });
}

/**
 * MAIN
 */
(async () => {
    try {
        console.log('📥 Leyendo URLs del CSV...');
        const urlMap = await readUrlsFromCsv();
        console.log(`🔍 URLs a buscar: ${urlMap.size}`);

        console.log('📂 Cargando sitemap index...');
        const subSitemaps = await getSubSitemaps();
        console.log(`🗂 Sub-sitemaps encontrados: ${subSitemaps.length}`);

        let processed = 0;

        for (const sitemap of subSitemaps) {
            processed++;
            console.log(`➡️ Procesando sitemap ${processed}/${subSitemaps.length}`);

            await processSitemap(sitemap, urlMap);

            // Parada anticipada si ya están todas encontradas
            const remaining = Array.from(urlMap.values()).some(u => !u.found);
            if (!remaining) {
                console.log('✅ Todas las URLs encontradas, cortando proceso');
                break;
            }
        }

        console.log('📤 Generando CSV de salida...');
        await writeResultCsv(urlMap);
        console.log(`✅ Resultado generado: ${OUTPUT_CSV}`);

        await sendEmailWithResults();

    } catch (err: any) {
        console.error('❌ Error:', err.message);
    }
})();