// Fixed illustrative code, separate from localized explanations. Nothing is executed in the browser.
export const previewCode = [
  { file: 'report.py', code: 'def valid_limit(value):\n    limit = int(value)\n    if not 1 <= limit <= 1000:\n        raise ValueError("Expected 1–1000 records")\n    return limit' },
  { file: 'report.py', code: 'def output_path(limit, requested=None):\n    if requested is not None:\n        return requested\n    return f"summary_{limit}.txt"' },
  { file: 'cli.py', code: 'def main(args):\n    limit = valid_limit(args.limit)\n    output = output_path(limit, args.output)\n    print(f"limit={limit}")\n    print(f"output={output}")\n\n# TEMP: remove when file processing is restored.' },
  { file: 'report-cli', code: 'request\n  → validate input and choose output\n  → read records\n  → create summary\n  → write result' },
];
