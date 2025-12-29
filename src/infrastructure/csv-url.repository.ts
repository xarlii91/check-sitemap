import fs from 'node:fs';
import csv from 'csv-parser';
import { format } from 'fast-csv';
import { IUrlRepository } from '../domain/interfaces';
import { UrlStatus } from '../domain/types';

export class CsvUrlRepository implements IUrlRepository {
    constructor(private inputPath: string, private outputPath: string) { }

    readUrls(): Promise<Map<string, UrlStatus>> {
        return new Promise((resolve, reject) => {
            const map = new Map<string, UrlStatus>();

            if (!fs.existsSync(this.inputPath)) {
                return reject(new Error(`Input file not found: ${this.inputPath}`));
            }

            fs.createReadStream(this.inputPath)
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

    saveResults(results: Map<string, UrlStatus>): Promise<void> {
        return new Promise((resolve, reject) => {
            const ws = fs.createWriteStream(this.outputPath);
            const csvStream = format({
                headers: ['url', 'exists_in_sitemap', 'sitemap_found_in']
            });

            csvStream.pipe(ws);
            ws.on('error', reject);
            ws.on('finish', resolve);

            for (const entry of results.values()) {
                csvStream.write({
                    url: entry.url,
                    exists_in_sitemap: entry.found ? 'YES' : 'NO',
                    sitemap_found_in: entry.sitemap ?? ''
                });
            }

            csvStream.end();
        });
    }
}
