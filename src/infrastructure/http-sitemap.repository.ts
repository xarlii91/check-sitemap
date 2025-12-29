import axios from 'axios';
import { parseStringPromise } from 'xml2js';
import { ISitemapRepository } from '../domain/interfaces';

export class HttpSitemapRepository implements ISitemapRepository {
    private async fetchXml(url: string): Promise<any> {
        const res = await axios.get(url, {
            timeout: 30000,
            responseType: 'text'
        });
        return parseStringPromise(res.data);
    }

    async getSitemapIndex(url: string): Promise<string[]> {
        const data = await this.fetchXml(url);
        if (data.sitemapindex && data.sitemapindex.sitemap) {
            return data.sitemapindex.sitemap.map((s: any) => s.loc[0]);
        }
        return [];
    }

    async getUrlsFromSitemap(url: string): Promise<string[]> {
        try {
            const data = await this.fetchXml(url);
            if (data.urlset && data.urlset.url) {
                return data.urlset.url
                    .map((u: any) => u.loc?.[0]?.trim())
                    .filter((u: string | undefined) => !!u) as string[];
            }
        } catch (error) {
            console.error(`Error fetching sitemap ${url}:`, error);
        }
        return [];
    }
}
