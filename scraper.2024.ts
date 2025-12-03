import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import OpenAI from 'openai';
var TurndownService = require('turndown')

/*
 * The tool to load sharing from 2024, convert it to markdown and save to a file
 * Then create Pull Request to update the content of the file in the repository
 * Target for 2024, please extends later if needed.
 */

const URL_2024 = 'https://we-build-vn.notion.site/13ad61cdcc3580478202fbc845cfa009?v=13ad61cdcc3581be9d9e000cc6720809';
const COUNT_2024 = 31;
const SKIP_DAYS = [4, 19, 29, 30];
const SKIP_AI_DAYS = [1]

async function scrapePageToFile(url: string) {
  await scrapePage(url);
  await convertPageContentToDraftMarkdown();
  await polishTheMarkdown();
}

async function scrapePage(url: string) {
  // Launch browser
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Delete all files and directories in temp folder
    const tempFolder = path.join(__dirname, 'temp');
    const files = fs.readdirSync(tempFolder);
    files.forEach(file => {
      const filePath = path.join(tempFolder, file);
      const stats = fs.statSync(filePath);
      if (stats.isDirectory()) {
        fs.rmSync(filePath, { recursive: true, force: true });
      } else {
        fs.unlinkSync(filePath);
      }
    });
    
    // Load the page
    console.log(`Loading page: ${url}`);
    await page.goto(url, { waitUntil: 'domcontentloaded' });

    

    // Loop through each div with data-index
    for (let i = 0; i < COUNT_2024; i++) {
        if (SKIP_DAYS.includes(i + 1)) {
          console.log(`Skipping day ${i + 1}`);
          continue;
        }

        // Get all divs with data-index attributes
        // During scrolling, the divs will be added to the DOM, so we need to wait for the divs to be visible
        console.log(`Processing div with data-index="${i}"`);

        // Hover over the target element
        const targetElement = page.locator(`main#main div.notion-table-view div[data-index="${i}"] div.notion-table-view-cell[data-col-index="0"]`);
        await targetElement.waitFor({ state: 'visible' });
        await targetElement.hover();

        const targetElementHoverButton = page.locator(`main#main div.notion-table-view div[data-index="${i}"] div.notion-table-view-cell[data-col-index="0"] div.quickActionContainer`);
        await targetElementHoverButton.waitFor({ state: 'visible' });
        await targetElementHoverButton.click();

        const targetElementPeekRenderer = page.locator('div.notion-peek-renderer');
        await targetElementPeekRenderer.waitFor({ state: 'visible' });

        const targetElementAuthor = page.locator('div.notion-peek-renderer div[aria-label="Page properties"] div[role="cell"]').nth(3);
        const author = await targetElementAuthor.textContent();

        const targetElementPageContent = page.locator('div.notion-peek-renderer div.notion-page-content');
        const pageContent = await targetElementPageContent.innerHTML();

        const dayIndex = (i + 1).toString().padStart(2, '0');
        const dayFolder = path.join(__dirname, 'temp', `day-${dayIndex}`);
        if (!fs.existsSync(dayFolder)) {
          fs.mkdirSync(dayFolder, { recursive: true });
        }
        const authorFilePath = path.join(dayFolder, 'author.txt');
        fs.writeFileSync(authorFilePath, author ? author.trim() : '', 'utf-8');
        const pageContentFilePath = path.join(dayFolder, 'page-content.html');
        fs.writeFileSync(pageContentFilePath, pageContent ? pageContent : '', 'utf-8');
        console.log(`- Author: ${author}`);
    }
  } catch (error) {
    console.error('Error scraping page:', error);
  } finally {
    await browser.close();
  }
}

async function convertPageContentToDraftMarkdown() {
    const tempFolder = path.join(__dirname, 'temp');
    const dayFolders = fs.readdirSync(tempFolder)
        .filter(file => {
            const filePath = path.join(tempFolder, file);
            return fs.statSync(filePath).isDirectory() && file.startsWith('day-');
        })
        .sort();

    const turndownService = new TurndownService();

    for (const dayFolder of dayFolders) {
        const dayPath = path.join(tempFolder, dayFolder);
        const pageContentFilePath = path.join(dayPath, 'page-content.html');
        const pageContent = fs.readFileSync(pageContentFilePath, 'utf-8');
        const draftMarkdown = turndownService.turndown(pageContent);
        fs.writeFileSync(path.join(dayPath, 'page-content.draft.md'), draftMarkdown, 'utf-8');
    }
}

async function polishTheMarkdown() {
    const client = new OpenAI({
        apiKey: openAIKey,
    });

    const tempFolder = path.join(__dirname, 'temp');
    const dayFolders = fs.readdirSync(tempFolder)
        .filter(file => {
            const filePath = path.join(tempFolder, file);
            return fs.statSync(filePath).isDirectory() && file.startsWith('day-');
        })
        .sort();

    for (const dayFolder of dayFolders) {
        const dayPath = path.join(tempFolder, dayFolder);
        if (SKIP_AI_DAYS.includes(parseInt(dayFolder.split('-')[1]))) {
            console.log(`- Skipping ${dayFolder}: AI is not allowed`);
            continue;
        }

        // Read author
        const authorFilePath = path.join(dayPath, 'author.txt');
        let author = '';
        if (fs.existsSync(authorFilePath)) {
            author = fs.readFileSync(authorFilePath, 'utf-8').trim();
        }

        let pageContent = '';
        const mdFilePath = path.join(dayPath, 'page-content.draft.md');
        
        if (fs.existsSync(mdFilePath)) {
            pageContent = fs.readFileSync(mdFilePath, 'utf-8');
        } else {
            console.log(`- Skipping ${dayFolder}: no page-content file found`);
            continue;
        }

        if (!pageContent) {
            console.log(`- Skipping ${dayFolder}: page-content is empty`);
            continue;
        }

        console.log(`- Processing ${dayFolder}...`);
        console.log(`- Start to convert page content to markdown`);
        
        const response = await client.responses.create({
            model: 'gpt-5.1',
            instructions: 'You are a markdown converter that converts the HTML content to github markdown.',
            input: [
              {
                role: "user",
                content: [
                  {
                    type: "input_text",
                    text: 'Convert the following HTML content to github markdown, downloadable, no explain, just the markdown content. Polish the markdown format, add headline or code block if needed. The image if relative path, convert it to absolute path with domain https://we-build-vn.notion.site:',
                  },
                  {
                    type: "input_text",
                    text: pageContent,
                  },
                ],
              },
            ],
          });
        console.log(`- Convert page content to markdown completed`);
        
        let markdownText = response.output_text || '';
        
        // Prepend author to the markdown if author exists
        if (author) {
            markdownText = `**Author:** ${author}\n\n---\n\n${markdownText}`;
        }
        
        const markdownFilePath = path.join(dayPath, 'page-content.md');
        fs.writeFileSync(markdownFilePath, markdownText, 'utf-8');
        console.log(`- Save markdown content to file completed for ${dayFolder}`);

        await new Promise(resolve => setTimeout(resolve, 3000));
    }
    
    console.log(`- All conversions completed`);
}

// Usage
const url = process.argv[2] || URL_2024;
const openAIKey = process.env.OPENAI_API_KEY;

scrapePageToFile(url);