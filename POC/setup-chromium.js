const puppeteer = require('puppeteer');

console.log('📥 Baixando Chromium para o projeto...');

(async () => {
  try {
    const browserFetcher = puppeteer.createBrowserFetcher();
    const revisionInfo = await browserFetcher.download('982053');
    
    console.log('✅ Chromium baixado com sucesso!');
    console.log(`📍 Localização: ${revisionInfo.executablePath}`);
    console.log(`📦 Revisão: ${revisionInfo.revision}`);
  } catch (error) {
    console.error('❌ Erro ao baixar Chromium:', error);
  }
})();
