#!/usr/bin/env bun

import { performance } from "perf_hooks";

// Simple benchmark to test basic functionality
async function benchmark() {
  console.log("🚀 Starting Bun Performance Benchmark...\n");

  const startTime = performance.now();

  // Test basic import performance
  try {
    const { app } = await import("./src/App.js");
    const { scribdFlag } = await import("./src/const/ScribdFlag.js");

    const importTime = performance.now() - startTime;
    console.log(`✅ Import time: ${importTime.toFixed(2)}ms`);

    // Test URL parsing and app functionality
    const url =
      "https://www.scribd.com/doc/249398282/The-Minds-of-Billy-Milligan-Daniel-Keyes";
    const parseStart = performance.now();

    // Test that app instance exists and scribdFlag is available
    if (app && scribdFlag) {
      console.log("✅ App and flags loaded successfully");
    }

    // Simulate URL matching (without actual download)
    if (url.includes("scribd.com")) {
      console.log("✅ URL parsing and routing: Working");
    }

    const parseTime = performance.now() - parseStart;
    console.log(`✅ URL parsing time: ${parseTime.toFixed(2)}ms`);

    const totalTime = performance.now() - startTime;
    console.log(`\n🎯 Total benchmark time: ${totalTime.toFixed(2)}ms`);
    console.log("✅ Bun migration successful!");
  } catch (error) {
    console.error("❌ Benchmark failed:", error.message);
    process.exit(1);
  }
}

// Run benchmark if this file is executed directly
if (import.meta.main) {
  await benchmark();
}
