#!/usr/bin/env bun

import { performance } from "perf_hooks";
import { execSync } from "child_process";
import fs from "fs";

// Test URLs for different file sizes
const TEST_URLS = {
  small:
    "https://www.scribd.com/doc/249398282/The-Minds-of-Billy-Milligan-Daniel-Keyes", // ~50 pages
  medium:
    "https://www.scribd.com/document/391420779/Mohamed-Haji-Mukhtar-Historical-Dictionary-of-So-b-ok-xyz-pdf", // ~400 pages
  large:
    "https://www.slideshare.net/slideshow/everything-you-need-to-know-about-chatgpt-8ba3/266783915", // ~100+ slides
};

// Benchmark configuration
const BENCHMARK_CONFIG = {
  iterations: 3, // Number of test runs per runtime
  warmupRuns: 1, // Warmup runs before actual benchmark
  timeoutMs: 300000, // 5 minutes timeout
};

class BenchmarkRunner {
  constructor() {
    this.results = {
      nodejs: {},
      bun: {},
    };
  }

  // Format time for human readability
  humanTime(ms) {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    const s = ms / 1000;
    if (s < 60) return `${s.toFixed(1)}s`;
    const m = Math.floor(s / 60);
    const sec = (s % 60).toFixed(1);
    return `${m}m ${sec}s`;
  }

  // Check if runtime is available
  checkRuntime(runtime) {
    try {
      const version = execSync(`${runtime} --version`, {
        encoding: "utf8",
      }).trim();
      return version;
    } catch (error) {
      return null;
    }
  }

  // Run a single benchmark test
  async runSingleTest(runtime, url, testName) {
    const startTime = performance.now();

    try {
      // Run the download command
      const command = runtime === "node" ? "node run.js" : "bun run.js";
      const result = execSync(`${command} "${url}"`, {
        timeout: BENCHMARK_CONFIG.timeoutMs,
        encoding: "utf8",
      });

      const endTime = performance.now();
      const duration = endTime - startTime;

      // Extract file path from output
      const fileMatch = result.match(/Generated: (.+)/);
      const filePath = fileMatch ? fileMatch[1] : null;

      return {
        success: true,
        duration,
        filePath,
        output: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        duration: performance.now() - startTime,
      };
    }
  }

  // Run benchmark for a specific runtime and URL
  async runBenchmark(runtime, url, testName) {
    console.log(`\n🔄 Running ${runtime} benchmark for ${testName}...`);

    const results = [];

    // Warmup runs
    for (let i = 0; i < BENCHMARK_CONFIG.warmupRuns; i++) {
      console.log(`  Warming up... (${i + 1}/${BENCHMARK_CONFIG.warmupRuns})`);
      await this.runSingleTest(runtime, url, testName);
      await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait between runs
    }

    // Actual benchmark runs
    for (let i = 0; i < BENCHMARK_CONFIG.iterations; i++) {
      console.log(`  Test run ${i + 1}/${BENCHMARK_CONFIG.iterations}...`);
      const result = await this.runSingleTest(runtime, url, testName);
      results.push(result);

      if (!result.success) {
        console.log(`  ❌ Failed: ${result.error}`);
        break;
      }

      console.log(`  ✅ Completed in ${this.humanTime(result.duration)}`);
      await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait between runs
    }

    // Calculate statistics
    const successfulRuns = results.filter((r) => r.success);
    if (successfulRuns.length === 0) {
      return {
        runtime,
        testName,
        success: false,
        error: "All runs failed",
      };
    }

    const durations = successfulRuns.map((r) => r.duration);
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    const minDuration = Math.min(...durations);
    const maxDuration = Math.max(...durations);

    return {
      runtime,
      testName,
      success: true,
      runs: successfulRuns.length,
      avgDuration,
      minDuration,
      maxDuration,
      durations,
    };
  }

  // Run all benchmarks
  async runAllBenchmarks() {
    console.log("🚀 Starting Node.js vs Bun Performance Benchmark\n");

    // Check runtime availability
    const nodeVersion = this.checkRuntime("node");
    const bunVersion = this.checkRuntime("bun");

    if (!nodeVersion) {
      console.log("❌ Node.js not found");
      return;
    }

    if (!bunVersion) {
      console.log("❌ Bun not found");
      return;
    }

    console.log(`📋 Runtime Versions:`);
    console.log(`   Node.js: ${nodeVersion}`);
    console.log(`   Bun: ${bunVersion}\n`);

    // Run benchmarks for each test case
    for (const [size, url] of Object.entries(TEST_URLS)) {
      console.log(`\n📊 Testing ${size.toUpperCase()} file (${url})`);
      console.log("=".repeat(60));

      // Test Node.js
      const nodeResult = await this.runBenchmark("node", url, size);
      this.results.nodejs[size] = nodeResult;

      // Test Bun
      const bunResult = await this.runBenchmark("bun", url, size);
      this.results.bun[size] = bunResult;

      // Compare results
      this.printComparison(nodeResult, bunResult, size);
    }

    // Generate final report
    this.generateReport();
  }

  // Print comparison between Node.js and Bun results
  printComparison(nodeResult, bunResult, testName) {
    console.log(`\n📈 ${testName.toUpperCase()} COMPARISON:`);
    console.log("-".repeat(40));

    if (!nodeResult.success || !bunResult.success) {
      console.log("❌ One or both tests failed");
      return;
    }

    const speedup = nodeResult.avgDuration / bunResult.avgDuration;
    const improvement = ((speedup - 1) * 100).toFixed(1);

    console.log(`Node.js: ${this.humanTime(nodeResult.avgDuration)} (avg)`);
    console.log(`Bun:     ${this.humanTime(bunResult.avgDuration)} (avg)`);
    console.log(
      `Speedup: ${speedup.toFixed(2)}x (${improvement}% faster with Bun)`
    );
  }

  // Generate comprehensive report
  generateReport() {
    console.log("\n" + "=".repeat(60));
    console.log("📊 FINAL BENCHMARK REPORT");
    console.log("=".repeat(60));

    const report = {
      timestamp: new Date().toISOString(),
      config: BENCHMARK_CONFIG,
      results: this.results,
    };

    // Save detailed report to file
    fs.writeFileSync("benchmark_report.json", JSON.stringify(report, null, 2));
    console.log("📄 Detailed report saved to: benchmark_report.json");

    // Print summary
    console.log("\n📋 SUMMARY:");
    for (const [size, nodeResult] of Object.entries(this.results.nodejs)) {
      const bunResult = this.results.bun[size];

      if (nodeResult.success && bunResult.success) {
        const speedup = nodeResult.avgDuration / bunResult.avgDuration;
        const improvement = ((speedup - 1) * 100).toFixed(1);

        console.log(
          `${size.toUpperCase()}: Bun is ${speedup.toFixed(
            2
          )}x faster (${improvement}% improvement)`
        );
      } else {
        console.log(`${size.toUpperCase()}: Test failed`);
      }
    }

    console.log("\n🎯 RECOMMENDATION:");
    const avgSpeedup =
      Object.keys(this.results.nodejs)
        .filter(
          (size) =>
            this.results.nodejs[size].success && this.results.bun[size].success
        )
        .map(
          (size) =>
            this.results.nodejs[size].avgDuration /
            this.results.bun[size].avgDuration
        )
        .reduce((a, b) => a + b, 0) / Object.keys(this.results.nodejs).length;

    if (avgSpeedup > 1.1) {
      console.log(
        `✅ Bun is significantly faster (${avgSpeedup.toFixed(
          2
        )}x average speedup)`
      );
    } else if (avgSpeedup > 1.0) {
      console.log(
        `✅ Bun is slightly faster (${avgSpeedup.toFixed(2)}x average speedup)`
      );
    } else {
      console.log(`⚠️  Node.js performed better in this test`);
    }
  }
}

// Run benchmark if this file is executed directly
if (import.meta.main) {
  const runner = new BenchmarkRunner();
  await runner.runAllBenchmarks();
}
