import { UrlStatus } from './types';

export interface IUrlRepository {
    readUrls(): Promise<Map<string, UrlStatus>>;
    saveResults(results: Map<string, UrlStatus>): Promise<void>;
}

export interface ISitemapRepository {
    getSitemapIndex(url: string): Promise<string[]>;
    getUrlsFromSitemap(url: string): Promise<string[]>;
}
