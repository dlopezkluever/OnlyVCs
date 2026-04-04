For **Mac specifically**, I’d build it **hook-first**.

The cleanest Ralph-loop-like setup on macOS is: **Codex runs normally, the `Stop` hook fires at the end of each turn, your hook script evaluates whether the task is actually done, and if not it blocks termination and feeds Codex a compact continuation instruction for the next pass.** Codex’s hooks are designed for deterministic scripts during the lifecycle, `Stop` runs at turn scope, and hooks are enabled through `config.toml`. ([OpenAI Developers][1])

## The actual implementation shape

You want four pieces inside the repo:

1. `.codex/config.toml`
2. `.codex/hooks.json`
3. `.codex/hooks/stop_loop.py`
4. `.codex/loop-state.json`

The important architectural idea is that the **hook script is the controller**. It should not do the coding work itself. It should only inspect state, decide whether to continue, and produce the next short prompt. That matches Codex’s lifecycle model and also keeps your loop stable. ([OpenAI Developers][1])

## Step 1: enable hooks in Codex

Create `.codex/config.toml` in the repo and turn hooks on:

```toml
[features]
codex_hooks = true
```

Codex reads project-scoped config from `.codex/config.toml`, and hooks are enabled with `codex_hooks = true`. Project config is loaded from trusted repos, and repo-local hooks/config are the right place for a project-specific loop like this. ([OpenAI Developers][2])

## Step 2: add a repo-local `hooks.json`

Create `.codex/hooks.json` like this:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "/usr/bin/python3 \"$(git rev-parse --show-toplevel)/.codex/hooks/stop_loop.py\"",
            "statusMessage": "Evaluating iteration state",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

That follows the documented hook shape: event name, matcher group, then one or more handlers. For `Stop`, you generally do not need a matcher if you want it to run every turn. Also, OpenAI explicitly recommends resolving repo-local hooks from the git root rather than assuming Codex was launched from the repo root. ([OpenAI Developers][1])

## Step 3: define the state file

Create `.codex/loop-state.json` with a minimal schema like:

```json
{
  "goal": "Implement the requested feature and verify it with the required checks.",
  "iteration": 0,
  "max_iterations": 6,
  "status": "running",
  "last_checks": {},
  "known_failures": [],
  "next_prompt": "",
  "done": false
}
```

This file is what makes the loop feel Ralph-like instead of “just a hook.” Each turn, the hook reads it, updates it, and decides whether to continue. You want the state outside the model context so the loop stays deterministic even if the conversation gets long. That also fits the prompting guidance: keep the agent focused on execution, not bloated status narration. ([OpenAI Developers][3])

## Step 4: make the Stop hook act like a loop controller

Your `stop_loop.py` should do exactly this sequence:

* read `.codex/loop-state.json`
* stop immediately if `done == true`
* stop immediately if `iteration >= max_iterations`
* inspect repo state
* run your validation checks
* decide one of three outcomes:

  * **done**
  * **retry with focused next step**
  * **abort because stuck**
* if retry, write a concise `next_prompt`
* increment `iteration`
* return the hook output that tells Codex not to end yet and to continue with that prompt

The key Ralph-loop behavior is not “repeat forever.” It is **evaluate -> tighten objective -> continue only if justified**. That aligns with OpenAI’s guidance that Codex works best when you keep it action-oriented and avoid excessive planning chatter. ([OpenAI Developers][3])

## Step 5: what the hook should evaluate

For a coding loop, your evaluator should be brutally simple. Check things in this order:

**A. Is the target condition satisfied?**
Examples: target file exists, required code path is present, expected test passes, build succeeds.

**B. Is there a clear, fixable failure?**
Examples: one failing test, one type error, one missing import, one unfinished function.

**C. Is Codex thrashing?**
Examples: same failure for 2 turns, same files rewritten repeatedly, no net progress.

If A is true, mark `done = true`.
If B is true, generate a very narrow next prompt.
If C is true, end the loop or switch to fallback mode.

This is what makes the loop useful rather than just recursive. ([OpenAI Developers][3])

## Step 6: keep the continuation prompt short

Your hook should generate prompts like this:

```text
Continue from the current repo state.

Current blocker:
- 2 failing tests in auth/session.test.ts
- build passes

Next task:
Fix only the session expiration logic causing those tests to fail.
Do not refactor unrelated files.
When done, rerun the targeted test file.
```

That style is important. OpenAI’s Codex prompting guide specifically recommends removing prompts that ask for upfront plans, preambles, or status-heavy communication, because that can cause Codex to stop early instead of rolling out the work. ([OpenAI Developers][3])

## Step 7: what the hook script can practically run

On each stop, have the hook script run a small validator suite such as:

* `git diff --name-only`
* a targeted test command
* a build or typecheck command if relevant
* maybe a lint check if the task is close to done

Do not run your entire CI unless the task genuinely needs it. The stop hook should be fast and decisive. Hooks have a timeout and are meant for deterministic lifecycle logic, not huge orchestration jobs. ([OpenAI Developers][1])

## Step 8: suggested folder layout

Use this:

```text
repo/
  .codex/
    config.toml
    hooks.json
    loop-state.json
    hooks/
      stop_loop.py
```

That keeps the whole loop self-contained and portable across Mac machines using the repo. Codex explicitly supports repo-local `.codex/config.toml` and `.codex/hooks.json`. ([OpenAI Developers][2])

## Recommended control logic for `stop_loop.py`

This is the behavior I would implement:

```python
load state

if state["done"]:
    allow_stop()

if state["iteration"] >= state["max_iterations"]:
    mark status = "max_iterations_reached"
    allow_stop()

results = run_validators()

if results["success"]:
    state["done"] = True
    state["status"] = "complete"
    save state
    allow_stop()

next_prompt = build_compact_prompt(results, state)

if repeated_failure(results, state):
    state["status"] = "stuck"
    save state
    allow_stop()

state["iteration"] += 1
state["status"] = "retry"
state["next_prompt"] = next_prompt
save state

block_stop_and_continue_with(next_prompt)
```

The two most important implementation details are:
first, **persist everything to disk**; second, **never let the continuation prompt become a giant summary**. Keep it tactical. That is the difference between a loop that compounds progress and one that gets mushy. ([OpenAI Developers][1])

## How to actually start the run

On Mac, you can launch Codex in the repo with your initial task prompt and let the Stop hook take over after each turn. Codex CLI supports starting from the working directory and taking an initial prompt directly. Its config can also be overridden per run if needed. ([OpenAI Developers][4])

A typical pattern is:

```bash
cd /path/to/repo
codex "Implement X. Verify with Y. Keep changes minimal and repo-consistent."
```

Then the hook owns iteration after each stop. That is the clean Mac-first version.

## When to add the outer loop fallback

For Mac, I would treat the outer loop as an **optional reliability harness**, not the primary architecture. Add it only if you want one of these:

* resumability after Codex crashes
* stricter logging across iterations
* a hard supervisory layer for long jobs
* easier CI-style replay

Hooks are documented as experimental, so keeping a shell fallback available is reasonable, but on Mac your main path should still be the Stop hook because it is closer to the native agent lifecycle and cleaner for Ralph-style iteration. ([OpenAI Developers][1])

## My blunt recommendation

For a Mac-only Ralph-like Codex loop, build it like this:

* repo-local `.codex/config.toml` with hooks enabled
* repo-local `.codex/hooks.json` with a global `Stop` hook
* one Python stop-controller script
* one persisted JSON state file
* narrow validators
* short continuation prompts
* hard max-iteration cap, like 5 to 8

That is the cleanest implementation right now for the behavior you want. ([OpenAI Developers][1])

I can draft the actual `hooks.json`, `config.toml`, `loop-state.json`, and a first-pass `stop_loop.py` next.

[1]: https://developers.openai.com/codex/hooks/ "Hooks – Codex | OpenAI Developers"
[2]: https://developers.openai.com/codex/config-advanced/ "Advanced Configuration – Codex | OpenAI Developers"
[3]: https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide/ "Codex Prompting Guide"
[4]: https://developers.openai.com/codex/cli/reference/ "Command line options – Codex CLI | OpenAI Developers"
