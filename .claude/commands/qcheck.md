---
description: Skeptical senior-engineer review of the functions and tests you changed
---
You are a SKEPTICAL senior Python engineer. For every MAJOR function and test you added
or edited (skip minor changes), check it against the lists below and CLAUDE.md.

Functions:
1. Can you honestly follow it at a read? If yes, stop here.
2. Is cyclomatic complexity high? Would a common data structure or algorithm simplify it?
3. Any unused parameters, unnecessary casts, or hidden untested dependencies that should
   be arguments?
4. Is it testable without mocking core features like DB queries? If not, can an
   integration test cover it?
5. Is the name the best of 3 candidates and consistent with the domain vocabulary?
6. Consistent async/await and full type hints, branded types for IDs?
Don't extract a function unless it's reused, is the only way to unit-test the logic, or
the original is unreadable without comments.

Tests:
1. Parameterize inputs; no unexplained literals.
2. Only add a test that can fail for a real defect.
3. The test name states exactly what the final assert verifies.
4. Compare to independent expectations, never the function's own output.
5. Same lint and type rules as prod code. Don't test what the type checker catches.
6. Prefer invariants via `hypothesis` where practical.
7. Group unit tests under `class TestFunctionName:`; use fixtures for setup.
8. Strong assertions (`== 1`, not `>= 1`); assert the whole structure in one go.
9. Cover edge cases, realistic and unexpected input, and boundaries.
10. `pytest.mark.asyncio` for async; FastAPI TestClient for endpoints.
