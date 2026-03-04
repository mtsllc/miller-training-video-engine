import * as fs from 'fs';
import * as path from 'path';
import { parseScript } from '../src/parse-script';

// We'll use real FS for fixture tests, and mocks for specific edge cases to avoid creating many files
jest.mock('fs', () => {
  const originalModule = jest.requireActual('fs');
  return {
    ...originalModule,
    readFileSync: jest.fn((path: string, options: any) => {
      // If path includes 'fixtures', use real fs
      if (path.toString().includes('fixtures')) {
        return originalModule.readFileSync(path, options);
      }
      // Otherwise allow mocking in tests
      return originalModule.readFileSync(path, options);
    }),
  };
});

describe('parseScript', () => {
  const fixturesDir = path.join(__dirname, 'fixtures');
  const mockRead = fs.readFileSync as jest.Mock;

  beforeEach(() => {
     mockRead.mockClear();
  });

  test('parses a valid script from fixture', () => {
    const scriptPath = path.join(fixturesDir, 'valid-script.md');
    const result = parseScript(scriptPath, 'valid-topic');

    expect(result.topicSlug).toBe('valid-topic');
    expect(result.metadata.title).toBe('Test Valid Script');
    expect(result.sections).toHaveLength(4);
    expect(result.sections[0].id).toBe('hook');
    expect(result.sections[0].spokenText).toBe('Welcome to the test video!');
    expect(result.sections[1].id).toBe('keyPoint');
    expect(result.sections[2].id).toBe('demoTip');
    expect(result.sections[3].id).toBe('cta');
  });

  // This test expects failure currently because the parser is strict about headers
  test('handles flexible headers (## vs ###)', () => {
    const script = `
## Script
## Hook
> Welcome!
## Key Point
> Key point.
## Demo Tip
> Demo tip.
## CTA
> CTA.
`;
    mockRead.mockImplementation((p) => {
        if (p === 'dummy-flexible.md') return script;
        return fs.readFileSync(p); // fallback
    });
    
    const result = parseScript('dummy-flexible.md', 'flexible-topic');
    expect(result.sections).toHaveLength(4);
    expect(result.sections[0].id).toBe('hook');
  });

  // This test expects failure currently because the parser requires space after >
  test('handles blockquotes without space (>Text)', () => {
    const script = `
## Script
### Hook
>Welcome!
### Key Point
>Key point.
### Demo Tip
>Demo tip.
### CTA
>CTA.
`;
    mockRead.mockImplementation((p) => {
        if (p === 'dummy-nospace.md') return script;
        return fs.readFileSync(p);
    });

    const result = parseScript('dummy-nospace.md', 'nospace-topic');
    expect(result.sections[0].spokenText).toBe('Welcome!');
  });

  test('throws error if a required section is missing', () => {
    const script = `
## Script
### Hook
> Welcome!
`;
    mockRead.mockImplementation((p) => {
        if (p === 'dummy-missing.md') return script;
        return fs.readFileSync(p);
    });

    expect(() => parseScript('dummy-missing.md', 'missing-topic')).toThrow(/Missing required section/);
  });

  test('throws error if spoken text is missing', () => {
    const script = `
## Script
### Hook

### Key Point
> Key point.
### Demo Tip
> Demo tip.
### CTA
> CTA.
`;
    mockRead.mockImplementation((p) => {
        if (p === 'dummy-empty.md') return script;
        return fs.readFileSync(p);
    });

    expect(() => parseScript('dummy-empty.md', 'empty-topic')).toThrow(/Missing spoken text/);
  });

  test('extracts screen callouts correctly', () => {
     const script = `
## Script
### Hook
> Welcome!
### Key Point
> Key point.
### Demo Tip
> Watch this.
[SCREEN: Show terminal]
### CTA
> CTA.
`;
    mockRead.mockImplementation((p) => {
        if (p === 'dummy-callout.md') return script;
        return fs.readFileSync(p);
    });

    const result = parseScript('dummy-callout.md', 'callout-topic');
    expect(result.sections[2].screenCallouts).toHaveLength(1);
    expect(result.sections[2].screenCallouts[0].description).toBe('Show terminal');
  });
});
