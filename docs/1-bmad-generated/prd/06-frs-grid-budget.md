# 6.2 Grid and budget (Epics 2, 4)

- **FR-7.** The grid is a 3×3 matrix. Potential is the vertical axis (1 at bottom, 3 at top); Performance is the horizontal axis (1 at left, 3 at right). The top-right cell is Extraordinary; the bottom-left is Below Expectations.
- **FR-8.** Each cell displays its band label (e.g., "On Target Performance"), its archetype name (e.g., "Key Players"), its R·P coordinates (e.g., "R2·P2"), and its point cost (sum of coordinates).
- **FR-9.** A cell's band is determined by the sum of its coordinates: 6 = Extraordinary, 5 = Great, 4 = On Target, 3 = Partially Meets, 2 = Below.
- **FR-10.** **The budget formula is `4 × eligible-headcount`.** Eligible = roster minus n/a. The 4-points-per-head constant is configurable in code (`POINTS_PER_EMPLOYEE` in `src/domain/budget.ts`) but the default is 4 and changing it shifts the product's central balance point — at 4, an all-On-Target team spends to exactly zero, which is the design baseline.
- **FR-11.** A placement costs the sum of the person's two scores: 2 (Below) to 6 (Extraordinary). Spent = sum of all placed costs. Remaining = budget − spent.
- **FR-12.** **Going over budget is allowed, not blocked.** The budget bar turns red and announces the overage in points; the tool expects the manager to rebalance, not that placement be rejected.
- **FR-13.** The legend lists all five bands plus n/a, each with its label, description, and color. Band colors are consistent across grid cells, roster badges, legend, and distribution summary.
- **FR-14.** The distribution summary at the bottom of the screen shows live counts per band plus n/a. Counts update on every placement, recalibration, or n/a toggle.
