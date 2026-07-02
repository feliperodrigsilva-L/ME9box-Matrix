# 4. Users

**Primary users (operators of v0):**

- **Senior Engineering Managers (SEMs)** running their own team's calibration. One SEM, one team, one browser. They open the tool, add their team, drag people onto the grid, export CSV. Their session is the canonical use case the product is built for.

- **The M&E department lead** running the cross-team rebalance. Imports the unified CSV that has been manually merged from per-SEM exports in Excel/Sheets (with an added `SEM` column identifying each row's owner), then rebalances people across teams on the same grid the SEMs used. The dept lead's session is editable per Epic 11 but operates on a population locked to the imported CSV — they cannot add or remove people, only move them.

**Secondary users (consumers of the calibration outputs):**

- **HR, talent reviewers, succession planning.** They consume the unified CSV after the department-wide rebalance is final. They do not interact with the tool directly.

- **The SEM, retroactively.** A SEM may re-import their own CSV to review or revise their calibration before department day. The tool does not distinguish "my calibration" from "an imported calibration" by ownership — it simply renders the loaded data. A SEM importing their own CSV gets the same view as a department lead importing the unified one.

**Audience for the calibration outputs (not direct users):**

- **The calibration conversation itself** — the meeting where the dept lead and SEMs walk the grid together. The tool is on the screen during that conversation; it is the surface they negotiate over. The "user" of the tool in that moment is whoever holds the keyboard, but the audience is everyone in the room.
