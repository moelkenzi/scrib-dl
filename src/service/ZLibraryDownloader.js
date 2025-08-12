import cliProgress from "cli-progress";
import { puppeteerSg } from "../utils/request/PuppeteerSg.js";
import { configLoader } from "../utils/io/ConfigLoader.js";
import { directoryIo } from "../utils/io/DirectoryIo.js";
import * as zLibraryRegex from "../const/ZLibraryRegex.js";
import axios from "axios";
import fs from "fs";
import sanitize from "sanitize-filename";

const output = configLoader.load("DIRECTORY", "output");
const filename = configLoader.load("DIRECTORY", "filename");

class ZLibraryDownloader {
  constructor() {
    if (!ZLibraryDownloader.instance) {
      ZLibraryDownloader.instance = this;
    }
    return ZLibraryDownloader.instance;
  }

  async execute(url) {
    if (url.match(zLibraryRegex.ZLIBRARY_BOOK)) {
      await this.downloadBook(url);
    } else if (url.match(zLibraryRegex.ZLIBRARY_SEARCH)) {
      await this.searchAndDownload(url);
    } else {
      throw new Error(`Unsupported Z-Library URL: ${url}`);
    }
  }

  async downloadBook(url) {
    const startTime = performance.now();

    try {
      // navigate to z-library
      let page = await puppeteerSg.getPage(url);

      // wait rendering
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // get book information
      const bookInfo = await page.evaluate(() => {
        // eslint-disable-next-line no-undef
        const titleElement = document.querySelector(
          "h1.book-title, h1.title, .book-title"
        );
        // eslint-disable-next-line no-undef
        const authorElement = document.querySelector(
          ".book-author, .author, .book-info .author"
        );
        // eslint-disable-next-line no-undef
        const downloadBtn = document.querySelector(
          'a[href*="download"], .download-btn, .download-button'
        );

        return {
          title: titleElement
            ? titleElement.textContent.trim()
            : "Unknown Book",
          author: authorElement
            ? authorElement.textContent.trim()
            : "Unknown Author",
          downloadUrl: downloadBtn ? downloadBtn.href : null,
        };
      });

      if (!bookInfo.downloadUrl) {
        throw new Error(
          "Download link not found. Book might require registration or be unavailable."
        );
      }

      // Display file information
      const bookTitle = `${bookInfo.title} - ${bookInfo.author}`;
      const fileName = `${sanitize(
        filename == "title" ? bookTitle : "zlib-book"
      )}.pdf`;
      console.log(`📚 Downloading: ${bookInfo.title}`);
      console.log(`👤 Author: ${bookInfo.author}`);
      console.log(`📁 File: ${fileName}`);

      // download the book
      const bar = new cliProgress.SingleBar(
        {},
        cliProgress.Presets.shades_classic
      );
      bar.start(1, 0);

      // Create output directory
      await directoryIo.create(output);

      // Download the file
      const response = await axios({
        method: "GET",
        url: bookInfo.downloadUrl,
        responseType: "stream",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
          Referer: url,
        },
      });

      const filePath = `${output}/${fileName}`;
      const writer = fs.createWriteStream(filePath);

      response.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on("finish", resolve);
        writer.on("error", reject);
      });

      bar.update(1);
      bar.stop();

      const endTime = performance.now();
      const durationMs = endTime - startTime;
      const durationStr =
        durationMs < 1000
          ? `~${Math.round(durationMs)} ms`
          : `~${(durationMs / 1000).toFixed(1)} s`;

      console.log(`Generated: ${filePath}`);
      console.log(`⏱️  Time taken: ${durationStr}`);

      await page.close();
      await puppeteerSg.close();
    } catch (error) {
      console.log(`❌ Failed to download book: ${error.message}`);
      throw error;
    }
  }

  async searchAndDownload(url) {
    console.log("🔍 Search functionality not yet implemented for Z-Library");
    console.log("Please provide direct book URLs instead of search URLs");
    throw new Error(
      "Search downloads not supported yet. Use direct book URLs."
    );
  }
}

export const zLibraryDownloader = new ZLibraryDownloader();
