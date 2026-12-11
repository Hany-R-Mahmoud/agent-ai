# The Clerk's Hatch

Night Exchange, Sorting Hall: pack a capsule of message slips so the Clerk behind the hatch can read it (Chapter 2, messages bench).

No agent environment is declared (`claims.agents` is false). The play surface is the DOM; `window.__GA__` runs one step at a time (one read step or one challenge) with `idle`, `pick`, `wire`, `move`, `pin`, `send` and `continue` actions. There is no loss state: a wrong send burns a lamp and lights the room's cold mark, and the capsule returns with a new seed.
