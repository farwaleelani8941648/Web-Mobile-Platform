# Code Coverage Guide

## Quick Start

### 1. Install Coverage Provider

```bash
npm install --save-dev @vitest/coverage-v8
```

### 2. Run Tests with Coverage

```bash
npm run test:coverage
```

## Coverage Reports

After running `npm run test:coverage`, you'll get:

### Terminal Output
A summary table showing coverage percentages:
```
Test Files  8 passed (8)
     Tests  95 passed (95)

 % Coverage report from v8
-------------------------------
File                | % Stmts | % Branch | % Funcs | % Lines
--------------------|---------|----------|---------|--------
All files           |    XX.X |     XX.X |    XX.X |    XX.X
 src/routes/Admin   |    XX.X |     XX.X |    XX.X |    XX.X
 src/routes/Books   |    XX.X |     XX.X |    XX.X |    XX.X
 src/routes/Player  |    XX.X |     XX.X |    XX.X |    XX.X
```

### HTML Report (Recommended)
Open `coverage/index.html` in your browser for:
- ✅ Interactive file-by-file coverage
- ✅ Line-by-line highlighting (green = covered, red = uncovered)
- ✅ Coverage percentages per file
- ✅ Easy navigation through your codebase

### JSON Report
Located at `coverage/coverage-final.json` - useful for:
- CI/CD integration
- Automated coverage tracking
- Custom reporting tools

### LCOV Report
Located at `coverage/lcov.info` - compatible with:
- Codecov
- Coveralls
- GitHub Actions
- Other coverage services

## Understanding Coverage Metrics

- **Statements**: Percentage of code statements executed
- **Branches**: Percentage of conditional branches (if/else, switch) tested
- **Functions**: Percentage of functions called during tests
- **Lines**: Percentage of code lines executed

## Coverage Thresholds

Current thresholds (in `vitest.config.ts`):
- Lines: 80%
- Functions: 80%
- Branches: 80%
- Statements: 80%

To change thresholds, edit `vitest.config.ts`:

```typescript
coverage: {
  lines: 90,    // Change to 90%
  functions: 90,
  branches: 90,
  statements: 90,
}
```

## What's Excluded from Coverage

The following are excluded (configured in `vitest.config.ts`):
- `node_modules/` - Dependencies
- `tests/` - Test files themselves
- `dist/` - Compiled output
- `**/*.test.ts` - Test files
- `**/*.config.*` - Config files
- `prisma/` - Prisma files
- `**/generated/**` - Generated code

## Tips for Improving Coverage

1. **Run coverage regularly**: `npm run test:coverage`
2. **Check HTML report**: Open `coverage/index.html` to see uncovered lines
3. **Focus on uncovered files**: Red lines indicate untested code
4. **Test edge cases**: Increase branch coverage
5. **Test error paths**: Ensure error handling is covered

## CI/CD Integration

### GitHub Actions Example

```yaml
- name: Run tests with coverage
  run: npm run test:coverage

- name: Upload coverage to Codecov
  uses: codecov/codecov-action@v3
  with:
    file: ./coverage/lcov.info
    flags: unittests
```

## Troubleshooting

### "Coverage provider not found"
```bash
npm install --save-dev @vitest/coverage-v8
```

### Coverage shows 0%
- Check that files are in `src/` directory
- Verify `include` pattern in `vitest.config.ts`
- Ensure tests are actually running

### HTML report not generating
- Check that `coverage/` directory exists
- Verify write permissions
- Check console for errors

## Commands Reference

```bash
# Run tests without coverage
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test tests/routes/Admin/getUsers.test.ts

# Run tests by directory
npm test tests/routes/Admin/
```

---

*For more details, see [TEST_SUMMARY.md](./TEST_SUMMARY.md)*
