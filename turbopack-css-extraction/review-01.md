# Review of ticket 01

Six reviews of the uncommitted work, then one review of the fixes. No review
found a blocker in the first round. The final review found one flaky test.

| Review      | Main findings                                                                                                                            | Result                                |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Standards   | Unused parameters, two copies of the build call and of the probe names, comments that did not match the code                             | Fixed                                 |
| Spec        | With two routers only the first sheet was read; the id check could pass with one evaluation; `/many` was not checked after a lost ledger | Fixed                                 |
| Logic       | A build that hangs could pass as "stops the build"; no cause for a red specifier; worker processes stayed after a timeout                | Fixed                                 |
| Design      | No way to keep the evidence of a red run; canary on each pull request                                                                    | Fixed: `--keep`, canary only at night |
| Performance | Windows ran builds that it does not need; a job timeout lost the summary; the stamp could be read too late                               | Fixed                                 |
| Security    | Code that no lockfile pins could write to the pnpm store that release builds restore; weaker release age                                 | Fixed: no cache for the job, 3 days   |
| Final       | A test asked for a dead process too early; SIGTERM did not stop the runner; an interrupted run left its directory                        | Fixed                                 |

## Not changed

- The floor and `latest` run on each pull request that is not a draft, because
  the ticket wants a red one to block. A new Next.js release can thus make an
  unrelated pull request red.
- Fixed waits in the ledger probe. It needs a quiet machine.

## Proof that the checks can fail

Each change was made in a copy, on 16.5.3:

| Change                                              | Check that failed                  |
| --------------------------------------------------- | ---------------------------------- |
| The carrier reads the stamp with an untracked read  | The edit check and seven more      |
| The ledger id is always the same                    | The deleted ledger check           |
| The ledger id is new for each evaluation            | The two id checks                  |
| The loader writes the stamp on each run             | The same-data edit check           |
| The data module also runs a line of the user module | "No user module runs", each router |
| The data module throws a different error            | "A data module that throws"        |
| The data modules do not stop at a cycle             | The route data checks              |
| Some route files do not match the query rule        | The route data checks              |
