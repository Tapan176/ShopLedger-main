# Repository Guidelines

## Project Structure & Module Organization

- `server.js` starts the Express app, serves the static frontend, mounts API routers under `/api`, and serves printable invoices.
- `routes/` contains HTTP handlers for products, orders, customers, and reports. Keep reusable business logic in `lib/`, alongside pricing, GST, inventory, coupons, and khata ledger operations.
- `public/` contains the browser UI in `index.html`, `js/app.js`, and `css/style.css`. See `docs/architecture.svg` for the system layout.
- `config.js` holds application defaults. `lib/store.js` reads and writes `data/db.json`.

## Build, Test, and Development Commands

- `npm ci` installs dependencies from `package-lock.json`.
- `npm start` serves the app at `http://localhost:3000` by default. Set `PORT` to use a different port.
- `node --check routes/orders.js` checks JavaScript syntax. Substitute the path of each changed JavaScript file.

The browser assets are served directly. The project has no build, lint, or formatting scripts. If PowerShell blocks `npm.ps1`, use `npm.cmd` for the same commands.

## Coding Style & Naming Conventions

Match the surrounding code. Use two-space indentation, single-quoted JavaScript strings, and semicolons. Follow the existing CommonJS pattern with `require` and `module.exports` or `exports`. Use camelCase for functions and variables and lowercase descriptive names for modules, such as `lib/pricing.js`. Reuse existing helpers when changing pricing, inventory, or ledger behavior.

## Testing Guidelines

`npm test` is a placeholder that exits with an error. There is no configured test framework, test naming convention, or coverage threshold. Run syntax checks, then smoke-test the affected workflow locally. For order changes, check totals, stock updates, and invoice output as applicable. Use a disposable copy of the app and its database for checks that write data.

## Commit & Pull Request Guidelines

Git history is unavailable in this checkout. Use short, imperative commit subjects such as `Fix GST rounding on invoices`. In pull requests, explain the behavior change and how you verified it, link the related issue when available, and attach screenshots for visible UI changes.
