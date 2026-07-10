import { fetchAll, getCrawler } from '../src/lib/crawlers';

async function main() {
  const platform = process.argv[2];

  if (platform) {
    console.log(`\n=== Testing crawler: ${platform} ===\n`);
    const crawler = getCrawler(platform);
    if (!crawler) {
      console.error(`Unknown platform: ${platform}`);
      console.log(`Available: weibo, zhihu, bilibili, douyin, juejin, hackernews`);
      process.exit(1);
    }
    try {
      const data = await crawler.fetch();
      console.log(`✓ ${crawler.meta.title} - ${data.length} items`);
      data.slice(0, 5).forEach((item, i) => {
        console.log(`  ${i + 1}. [${item.hot}] ${item.title}`);
        if (item.url) console.log(`     ${item.url}`);
      });
    } catch (err) {
      console.error(`✗ ${crawler.meta.title} failed:`, err);
    }
  } else {
    console.log('\n=== Testing all crawlers ===\n');
    const responses = await fetchAll();
    let success = 0;
    let failed = 0;
    for (const resp of responses) {
      if (resp.error) {
        console.log(`✗ ${resp.meta.title}: ${resp.error}`);
        failed++;
      } else {
        console.log(`✓ ${resp.meta.title} - ${resp.data.length} items`);
        if (resp.data[0]) {
          console.log(`  Top: [${resp.data[0].hot}] ${resp.data[0].title}`);
        }
        success++;
      }
    }
    console.log(`\n=== Result: ${success} ok, ${failed} failed ===\n`);
  }
}

main().catch(console.error);
