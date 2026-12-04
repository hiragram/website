import RSS from 'rss';
import { getAllPosts } from '@/libs/posts';
import { getOgImage, ogHeight, ogWidth, readOgManifest } from '@/libs/og.mjs';

const generateFeed = async (): Promise<string> => {
    const feed = new RSS({
        title: 'hiragram.app',
        site_url: 'https://hiragram.app',
        feed_url: '/feed',
        language: 'ja',
        custom_namespaces: { media: 'http://search.yahoo.com/mrss/' },
    });

    const posts = await getAllPosts();
    const manifest = readOgManifest();
    posts
    .sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .forEach((post: any) => {
        const image = getOgImage(manifest, post);
        feed.item({
            title: post.title,
            description: post.body,
            date: new Date(post.publishedAt),
            url: `https://hiragram.app/posts/${post.id}`,
            custom_elements: image ? [{
                'media:content': {
                    _attr: { url: image, medium: 'image', type: 'image/png', width: ogWidth, height: ogHeight },
                },
            }] : [],
        })
    });
    
    // XML形式の文字列にする
    return feed.xml();
};

export default generateFeed;
