/**
 * Wikipedia API Service
 * Fetches content summary and extracts from Wikipedia
 */

export interface WikiSummary {
    title: string;
    extract: string;
    url: string;
    thumbnail?: string;
}

/**
 * Fetches a summary of a Wikipedia page
 */
export async function fetchWikipediaContent(topic: string): Promise<WikiSummary | null> {
    try {
        const encodedTopic = encodeURIComponent(topic);
        const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedTopic}`;

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'NeuralLearn/1.0 (contact: admin@neurallearn.ai)'
            }
        });

        if (!response.ok) return null;

        const data = await response.json();
        return {
            title: data.title,
            extract: data.extract,
            url: data.content_urls.desktop.page,
            thumbnail: data.thumbnail?.source
        };
    } catch (error) {
        console.error('Wikipedia summary error:', error);
        return null;
    }
}

/**
 * Fetches the full text extract of a Wikipedia page
 */
export async function fetchWikipediaExtract(topic: string): Promise<string | null> {
    try {
        const encodedTopic = encodeURIComponent(topic);
        const url = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exlimit=1&titles=${encodedTopic}&explaintext=1&format=json&origin=*`;

        const response = await fetch(url);
        if (!response.ok) return null;

        const data = await response.json();
        const pages = data.query.pages;
        const pageId = Object.keys(pages)[0];

        if (pageId === "-1") return null;

        return pages[pageId].extract;
    } catch (error) {
        console.error('Wikipedia extract error:', error);
        return null;
    }
}
