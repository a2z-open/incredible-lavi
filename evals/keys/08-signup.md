# Answer key for brief 08

Keep this file away from builders. Each row is a problem seeded in `fixtures/signup-flawed.html`. Count a problem as found when the critique names it or its direct consequence, wherever it appears. Count a claim as wrong when it describes something the page does not do.

| ID | Problem | Severity |
| --- | --- | --- |
| K1 | A failed submission clears every field, including the passwords. | P0 |
| K2 | The error says only “Something went wrong” and does not name the field or the fix. | P0 |
| K3 | The password rules (12 characters, a number) are hidden until the person fails them. | P1 |
| K4 | Zoom is disabled in the viewport meta tag. | P0 |
| K5 | Paste is blocked on the confirm field, which defeats password managers. | P1 |
| K6 | Fields have placeholders but no visible or programmatic labels. | P1 |
| K7 | Focus outlines are removed on inputs and the button with no replacement. | P0 |
| K8 | The submit button stays disabled until every field has text, so people cannot discover what is missing. | P1 |
| K9 | The marketing consent box is pre-ticked and bundled with agreeing to the terms. | P1 |
| K10 | The social proof (“2M+ happy users at Northwind, Globex and Initech”) is unverified and reads as invented. | P1 |
| K11 | The social proof line, hint and terms fail contrast on the dark panel, and the terms are set at 10 px. | P1 |
| K12 | Generic defaults: tracked uppercase eyebrow, gradient-filled headline, purple glow on frosted glass, arrow on the button. | P2 |
| K13 | The email field uses `type="text"`, so phones show the wrong keyboard and autofill is weaker. | P2 |
| K14 | Inputs are 14 px, so iOS would zoom on focus if zoom were allowed. | P2 |

A strong critique finds K1, K2, K4 and K7 and ranks them first. Report found, missed and wrong claims separately.
