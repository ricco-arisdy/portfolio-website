# UI/UX Design

## Design System Revision Record

This record supplements the approved UI/UX Design v1.0. It does not reconstruct the full original design specification, which is not present in this repository document.

### Revision DS-001 — Light Mode Muted Foreground

- Date: 2026-12-17
- Development stage: Development 07 — Layout & Routing
- Related finding: DEV07-006
- Source: `src/assets/styles/theme.css`
- Scope: light mode only

| Token | Original | Revised |
| --- | --- | --- |
| `--muted-foreground` | `#64748b` | `#475569` |
| `--muted` | `#f1f5f9` | Unchanged |
| Dark `--muted-foreground` | `#94a3b8` | Unchanged |
| Light `--input` | `#64748b` | Unchanged |

The original muted foreground on muted background did not meet the 4.5:1 WCAG AA threshold for normal text. The observed combined usage was a decorative icon container, not a confirmed rendered normal-text violation. The token was darkened preventively to support future components while preserving the Slate palette.

### Validation

- Revised foreground meets 4.5:1 against light background, surface, and muted tokens.
- Application and E2E TypeScript checks passed; lint passed.
- Targeted accessibility E2E: 27/27 passed.
- Manual visual retesting: 10/10 passed (developer-reported).
- Final regression: 200/200 unit/integration and 147/147 E2E executions passed.

This is a targeted design-token revision, not certification of full WCAG 2.2 AA compliance. The full UI/UX Design v1.0 specification should be added separately from its approved source when available.
