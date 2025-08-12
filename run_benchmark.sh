#!/bin/bash

echo "🚀 Node.js vs Bun Performance Benchmark"
echo "========================================"
echo ""

# Check if both runtimes are available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    exit 1
fi

if ! command -v bun &> /dev/null; then
    echo "❌ Bun not found. Please install Bun first."
    exit 1
fi

echo "✅ Both Node.js and Bun are available"
echo ""

# Run the benchmark
echo "Starting benchmark comparison..."
echo "This will test downloading large files (400+ pages) with both runtimes."
echo "The process may take several minutes..."
echo ""

bun run benchmark_comparison.js

echo ""
echo "🎉 Benchmark completed!"
echo "Check benchmark_report.json for detailed results." 