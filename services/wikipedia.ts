/**
 * Wikipedia Service
 * Fetches and cleans content from the Wikipedia REST API
 */
export async function fetchWikipediaContent(topic: string) {
    try {
        const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic.replace(/ /g, '_'))}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Wiki Summary Error:', error);
        return null;
    }
}

export async function fetchWikipediaExtract(topic: string) {
    try {
        const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(topic)}&format=json&origin=*`);
        const data = await response.json();
        const pages = data.query.pages;
        const pageId = Object.keys(pages)[0];
        return pages[pageId].extract || '';
    } catch (error) {
        console.error('Wiki Extract Error:', error);
        return '';
    }
}
