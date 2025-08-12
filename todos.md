# Performance Improvement Todos & Guide

## 1. Evaluate Switching to Bun Runtime

- [ ] Research Bun compatibility with all dependencies (puppeteer, pdfkit, sharp, etc.)
- [ ] Test running the app with Bun (`bun run run.js` or equivalent)
- [ ] Update scripts and documentation for Bun if compatible
- [ ] Benchmark performance (Node.js vs Bun)
- [ ] Address any compatibility issues or bugs

## 2. Optimize Download Pipeline

- [ ] Profile current download and PDF generation speed (identify bottlenecks)
- [ ] Enable parallel downloads for multi-page documents (if not already)
- [ ] Use async/await and Promise.all for concurrent network/file operations
- [ ] Optimize Puppeteer usage (reduce page reloads, use headless mode, tune wait times)
- [ ] Minimize disk IO (buffer in memory before writing, batch writes)
- [ ] Use streams for large file handling

## 3. Improve PDF/Image Processing

- [ ] Profile PDFKit and Sharp usage for slow operations
- [ ] Use worker threads or child processes for CPU-intensive tasks (image/PDF processing)
- [ ] Consider alternative libraries if current ones are slow under Bun

## 4. Network & Request Optimizations

- [ ] Tune axios/Puppeteer request concurrency and timeouts
- [ ] Add retry logic for failed downloads
- [ ] Use HTTP/2 if supported by target sites

## 5. General Codebase Improvements

- [ ] Refactor code for modularity and easier parallelization
- [ ] Add more granular logging/timing for each step
- [ ] Write tests for new performance features

---

_Follow these todos step-by-step to migrate to Bun and/or improve download speed. Tackle one section at a time, and benchmark after each major change to measure impact._
