# ESLint Configuration

This project uses **ESLint 9+** with the modern **flat config** format.

## Stack

| Package | Purpose |
|---------|---------|
| `eslint` (v9+) | Core linter engine |
| `@eslint/js` | JavaScript recommended rules |
| `typescript-eslint` | TypeScript parser and rules |
| `eslint-plugin-react` | React-specific rules |
| `eslint-plugin-react-hooks` | Rules of Hooks enforcement |
| `eslint-plugin-react-refresh` | Vite HMR compatibility |
| `globals` | Browser/ES global definitions |

## Configuration Structure

The configuration (`eslint.config.js`) is organized in layers:

### 1. Base JavaScript Rules
- ESLint recommended rules for JavaScript

### 2. TypeScript Rules (Strict)
- `recommendedTypeChecked` - Recommended rules with type information
- `stylisticTypeChecked` - Stylistic rules with type information

Key rules enabled:
- `@typescript-eslint/no-unused-vars` - Unused variables (with _ prefix exception)
- `@typescript-eslint/explicit-function-return-type` - Require return types
- `@typescript-eslint/consistent-type-imports` - Use `type` for type-only imports
- `@typescript-eslint/consistent-type-definitions` - Prefer `interface` over `type`
- `@typescript-eslint/no-floating-promises` - Catch unhandled promises
- `@typescript-eslint/prefer-nullish-coalescing` - Use `??` over `||`
- `@typescript-eslint/prefer-optional-chain` - Use `?.` optional chaining

### 3. React Rules
- React recommended + JSX runtime rules
- React Hooks rules of hooks
- React Refresh for Vite compatibility

Key rules enabled:
- `react/prop-types: off` - Using TypeScript instead
- `react/jsx-no-target-blank` - Security for `target="_blank"`
- `react/jsx-curly-brace-presence` - Clean JSX
- `react/self-closing-comp` - Self-close empty components
- `react/jsx-sort-props` - Consistent prop ordering
- `react-refresh/only-export-components` - Vite HMR compatibility

### 4. Test Files (Relaxed)
Test files (`*.test.ts`, `*.spec.ts`) have relaxed rules:
- Allow `any` types
- Allow non-null assertions
- Allow unsafe operations

### 5. Config Files (Relaxed)
Config files (`*.config.ts`) have relaxed type checking.

## Commands

```bash
# Check for issues
npm run lint
make lint

# Auto-fix issues
npm run lint:fix
make lint-fix

# Generate JSON report
npm run lint:report
make lint-report
```

## Current Status

Run `npm run lint` to see current issues:
- **32 errors** - Must be fixed
- **61 warnings** - Should be fixed

### Issue Categories

| Category | Count | Type |
|----------|-------|------|
| Unsafe `any` usage | 15 | Error |
| Prefer `??` over `||` | 12 | Warning |
| JSX prop sorting | 25 | Warning |
| Non-null assertions | 10 | Warning |
| React hooks deps | 3 | Warning |
| Type imports | 2 | Error |
| Other | 26 | Mixed |

### Auto-fixable

~34 issues can be auto-fixed with `npm run lint:fix`:
- Type import style
- JSX prop sorting
- Self-closing components
- Nullish coalescing
- `const` vs `let`

## Integration with IDE

### VS Code
Add to `.vscode/settings.json`:
```json
{
  "eslint.useFlatConfig": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

### WebStorm/IntelliJ
- Settings → Languages & Frameworks → JavaScript → Code Quality Tools → ESLint
- Enable "Automatic ESLint configuration"

## Adding New Rules

Edit `eslint.config.js` and add rules to the appropriate section:

```javascript
// For all TypeScript files
{
  files: ['**/*.{ts,tsx}'],
  rules: {
    'your-new-rule': 'error',
  },
}
```

## Disabling Rules

### Inline (single line)
```typescript
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const data: any = response;
```

### Block
```typescript
/* eslint-disable @typescript-eslint/no-explicit-any */
// Multiple lines
/* eslint-enable @typescript-eslint/no-explicit-any */
```

### File-level
```typescript
/* eslint-disable @typescript-eslint/no-explicit-any */
// Entire file
```

## References

- [ESLint Flat Config](https://eslint.org/docs/latest/use/configure/configuration-files)
- [typescript-eslint](https://typescript-eslint.io/)
- [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react)
- [eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks)
