/* Agentic AI for Testers — lessons 121–133 (module m11).
   Original course text written for this site. It follows the topic order of the "Agentic AI for Automation Tester"
   outline from SQA Tools (https://sqatools.in/ai-for-software-testers/) — go there for the original course.
   Every code block here is plain TypeScript that runs in the sandbox: no API key and no real model are needed,
   because the "model" is a scripted stand-in. */
(() => {
  const C = Lab.content; if (!C || !C.extraChapters) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = h => ({ t: 'p', h }), H2 = h => ({ t: 'h2', h }), H3 = h => ({ t: 'h3', h }), CODE = (code, file) => ({ t: 'code', code, file }), UL = items => ({ t: 'ul', items });
  const CALL = (k, label, h) => ({ t: 'call', k, label, h }), TABLE = (head, rows) => ({ t: 'table', head, rows });
  const c = s => `<code>${esc(s)}</code>`;
  const T = b => "import { test, expect } from '@playwright/test';\n\n" + b;

  const LOOP = `type Msg = { role: 'user' | 'assistant' | 'tool'; text: string };
type Action = { tool: string; args: Record<string, string> } | { done: string };

// The agent loop: ask the model what to do, run the tool, show the result, repeat.
async function runAgent(goal: string, model: (h: Msg[]) => Action, tools: Record<string, (a: Record<string, string>) => string>, maxSteps = 10) {
  const history: Msg[] = [{ role: 'user', text: goal }];
  for (let step = 1; step <= maxSteps; step++) {
    const action = model(history);                              // 1. think
    if ('done' in action) return { answer: action.done, steps: step, history };
    const tool = tools[action.tool];
    const result = tool ? tool(action.args) : 'ERROR: unknown tool ' + action.tool;   // 2. act
    history.push({ role: 'tool', text: action.tool + ' → ' + result });                // 3. observe
  }
  return { answer: 'STOPPED: step limit reached', steps: maxSteps, history };
}`;

  const chapters = [
    { n: 121, title: 'From Chatbot to Agent', blocks: [
      P(`A chatbot answers. An <b>agent</b> acts. You give an agent a goal — "find out why the checkout tests are red and fix them" — and it decides the steps, uses tools (run a command, read a file, open a browser), looks at what came back and keeps going until the goal is met or it gives up.`),
      TABLE(['', 'Chatbot', 'Agent'], [
        ['You give it', 'A question', 'A goal'], ['It produces', 'Text', 'Actions and results (files changed, tests run, a report)'], ['Steps', 'One reply', 'Many steps in a loop, chosen by the model'],
        ['Tools', 'None', 'Shell, files, browser, APIs, other agents'], ['Memory in a task', 'The chat', 'The chat, plus files and tool results it collected'], ['Your role', 'Copy the answer', 'Set the goal, set the limits, review the outcome'],
      ]),
      H2('Why testers care'),
      UL([`Much test work is <b>multi-step and repetitive</b>: run, read the failure, open the code, compare with the page, change, run again. That is exactly the loop an agent runs.`, `Agents can explore an application, draft and run tests, triage a red pipeline and summarise the result — but only inside limits you set.`, `Agentic products also need <b>testing</b>: an AI support agent that can issue refunds is software with a very unusual failure mode (lessons 131–132).`]),
      H2('Three levels — know which one you are using'),
      TABLE(['Level', 'Example', 'Who decides the next step?'], [
        ['Assistant', 'Autocomplete, "explain this error"', 'You'], ['Workflow', 'A fixed script: run tests → send failures to a model → post a summary', 'Your script (the model only fills in text)'], ['Agent', '"Fix the flaky login test"', 'The model, step by step'],
      ]),
      CALL('note', 'A workflow is often the better choice', `If you already know every step, write a workflow. An agent earns its cost only when the path is not known in advance (lesson 124 has a checklist).`),
      CALL('tip', 'Try it', `Open ${c('tests/practice/agent-loop.spec.ts')} from lesson 122 — it is the smallest possible agent and runs without any AI service.`),
      CALL('interview', 'Interview question', `<b>What is the difference between a chatbot and an agent?</b> — A chatbot returns text for one prompt. An agent is given a goal and runs a loop of deciding, calling tools and observing results until the goal is met or a limit stops it.`),
    ] },
    { n: 122, title: 'How an Agent Works — The Loop', blocks: [
      P(`Every agent, from a coding assistant to a browser agent, is the same loop wrapped around a language model: <b>think → act → observe → repeat</b>. The code that runs the loop and the tools is called the <b>harness</b>. The <b>model</b> only chooses the next action.`),
      CODE(LOOP, 'THE AGENT LOOP (TypeScript)'),
      H2('Model versus harness'),
      TABLE(['Part', 'Job', 'You control it by'], [
        ['Model', 'Reads the history and chooses the next action', 'Choosing a model, writing a clear goal and instructions'], ['Harness', 'Runs the loop, calls tools, enforces limits, keeps the history', 'Code, permissions and settings'],
        ['Tools', 'What the agent can actually do', 'Giving few, safe, well-described tools'], ['Context', 'Everything the model can see right now', 'Instruction files, short tool output, fresh sessions for new tasks'],
      ]),
      H2('Limits live in the harness'),
      UL([`<b>Step limit</b> — the loop above stops after ${c('maxSteps')}. Without it, a confused agent can run (and bill you) forever.`, `<b>Tool allow-list</b> — an unknown tool returns an error instead of running.`, `<b>Permission prompts</b> — the harness can ask a human before risky tools.`, `<b>Context limit</b> — long histories get summarised or trimmed; instructions must stay short enough to survive.`]),
      CALL('warn', 'Never trust the model to limit itself', `"Do not delete files" in a prompt is a request. A tool that cannot delete files is a guarantee. Put safety in the harness (lesson 130).`),
      CALL('tip', 'Try it', `Run ${c('ch122.spec.ts')}: a scripted "model" decides to list files, read one and finish. Change the script so it asks for a tool that does not exist and watch the loop recover.`),
      CALL('interview', 'Interview question', `<b>Explain the agent loop.</b> — The model picks an action from the goal and history, the harness runs the matching tool, the result is added to the history, and this repeats until the model says it is done or a step limit stops it.`),
      CALL('interview', 'Interview question', `<b>Model versus harness?</b> — The model decides; the harness executes, enforces limits and permissions, and manages context. Safety belongs in the harness.`),
    ] },
    { n: 123, title: 'Building Blocks — Tools, MCP, Instructions, Planning and Sub-agents', blocks: [
      H2('Tools'),
      P(`A tool is a function the model may ask the harness to call. To the model a tool is a <b>name, a description and a list of typed inputs</b> (a schema). The model never runs code; it writes a request, and the harness decides whether to run it.`),
      CODE(`const runTests = {
  name: 'run_tests',
  description: 'Run Playwright tests. Returns pass/fail counts and the first failure message.',
  input: { type: 'object', properties: { file: { type: 'string', description: 'Spec path, e.g. tests/login.spec.ts' } }, required: ['file'] },
};`, 'A TOOL DEFINITION'),
      UL([`Few tools beat many tools. Each one should do <b>one clear job</b>.`, `The description is what the model reads — write it like a short doc comment, with an example of the input.`, `Return <b>short, useful</b> output (counts and the first error), not a 5,000-line log.`]),
      H2('MCP — a standard plug for tools'),
      P(`The <b>Model Context Protocol</b> (MCP) lets an agent connect to tool servers in a standard way: a Jira server, a database server, a browser server such as Playwright MCP (lesson 128). Install the server once and any MCP-aware agent can use its tools.`),
      CALL('warn', 'A tool server is code you run', `Treat an MCP server like any dependency: use known sources, give it the minimum permissions, and read what it can do before connecting it.`),
      H2('Instruction files'),
      P(`Many coding agents read a project file at the start of each session (for example ${c('CLAUDE.md')} or ${c('AGENTS.md')}). Put the things you would tell a new teammate there: how to run tests, folder rules, naming, what never to touch. Lesson 125 gives a template.`),
      H2('Planning and sub-agents'),
      UL([`<b>Planning</b> — ask the agent to write a short plan and check it before it edits anything. Cheap to review, expensive to skip.`, `<b>Sub-agents</b> — a main agent hands a narrow job (for example "read the last 20 failing logs and group them") to a helper with its own fresh context, and gets back a short summary. This keeps the main context clean.`, `<b>Skills / reusable prompts</b> — saved instructions for a repeating job such as "triage a red pipeline".`]),
      CALL('tip', 'Try it', `In ${c('ch123.spec.ts')} the tool registry checks inputs against the schema before running. Add a required argument and see the harness refuse a call that omits it.`),
      CALL('interview', 'Interview question', `<b>What is MCP?</b> — A standard protocol for connecting agents to tool and data servers, so one server (Jira, a database, a browser) works with any compatible agent.`),
      CALL('interview', 'Interview question', `<b>Why use sub-agents?</b> — They do a narrow job in their own context and return a short summary, which keeps the main agent focused and avoids filling its context with noise.`),
    ] },
    { n: 124, title: 'Types of Agents, When NOT to Use One, and the Tester Mindset', blocks: [
      H2('Kinds of agents you will meet'),
      TABLE(['Type', 'What it does', 'Tester example'], [
        ['Coding agent', 'Reads and edits a code repository, runs commands', 'Write a Playwright spec, fix a failing locator'], ['Browser agent', 'Drives a real browser from a goal', 'Explore a new feature and report what it finds'],
        ['Chat/support agent', 'Talks to customers and calls business tools', 'The product you may have to test (lesson 131)'], ['Multi-agent system', 'Several agents with roles, passing work along', 'Planner, generator and healer (lesson 128)'], ['Scheduled agent', 'Runs on a timer or an event', 'Triage the nightly run and post a summary'],
      ]),
      H2('When not to use an agent'),
      UL([`The steps are <b>known and fixed</b> — write a script or a workflow.`, `The task is <b>deterministic and must be exact</b> — a number calculation, a schema check, a file compare.`, `A wrong action is <b>costly or irreversible</b> and you cannot add a human check.`, `The job runs <b>thousands of times a day</b> where cost and speed matter more than flexibility.`, `You could not tell whether the result is right even after reading it.`]),
      CODE(`function shouldUseAgent(t: { stepsKnown: boolean; mustBeExact: boolean; reversible: boolean; humanReviews: boolean; runsOften: boolean }) {
  if (t.stepsKnown) return 'workflow';
  if (t.mustBeExact) return 'script';
  if (!t.reversible && !t.humanReviews) return 'no';
  if (t.runsOften) return 'workflow';
  return 'agent';
}`, 'DECISION CHECKLIST'),
      H2('The tester mindset'),
      UL([`<b>Treat output as a draft from a fast junior colleague</b> — useful, sometimes confidently wrong.`, `<b>Define "done" before you start</b> — a test that passes for the right reason.`, `<b>Small safe steps</b> — one test, one file, one fix per task.`, `<b>Always review the diff and run the result yourself.</b>`, `<b>Your value moves up</b> — from typing tests to choosing what to test, judging results and keeping the suite honest.`]),
      CALL('interview', 'Interview question', `<b>When would you NOT use an agent?</b> — When steps are known (use a script), the result must be exact, a mistake is costly and unreviewed, or the job is high-volume where a plain workflow is cheaper and more predictable.`),
    ] },
    { n: 125, title: 'Set Up a Test Repo for Agents — Instructions, Permissions and the GOAL–DONE Task', blocks: [
      P(`Agents behave like the project they find. A tidy repository with clear instructions and a safe environment gets good work; a messy one gets creative guesses.`),
      H2('1. An instruction file'),
      CODE(`# AGENTS.md  (or CLAUDE.md)

## Commands
- Install: npm ci
- Run one spec: npx playwright test tests/login.spec.ts --reporter=line
- Run all: npm test

## Rules
- Locators: getByRole / getByLabel / getByTestId only. No XPath, no nth() unless unavoidable.
- No waitForTimeout. Wait for a condition instead.
- Test titles start with Verify / Check / Validate. Negative cases first.
- Never edit: playwright.config.ts, .env*, anything under /secrets
- Never add test.skip / test.fixme / test.only to make a run green.

## Done means
- The spec you touched passes 3 times in a row, and the whole suite still passes.`, 'AGENTS.md TEMPLATE'),
      H2('2. A safe place to work'),
      UL([`A <b>test environment</b> with fake data — never production, never real customer data.`, `<b>Least privilege</b>: read-only credentials where possible; a separate test account.`, `A <b>branch</b>: the agent works on a branch and opens a pull request; it never pushes to main.`, `<b>Secrets stay out</b> of the repository and out of prompts; use environment variables.`, `Permission prompts <b>on</b> for anything that deletes, installs or touches the network until you trust the pattern.`]),
      H2('3. The GOAL–DONE task format'),
      CODE(`GOAL: Add Playwright tests for the "forgot password" page.
CONTEXT: Page is /forgot. Rules are in AGENTS.md. See tests/login.spec.ts for style.
DO: Negative cases first (empty email, bad format, unknown email), then the success case.
DO NOT: Change existing tests or the config.
DONE WHEN: New spec passes 3 runs in a row; npx tsc --noEmit is clean; summary lists what you covered.`, 'A GOOD TASK'),
      CALL('tip', 'Why the DONE line matters', `A goal without a finish line makes the agent stop too early or never. "Passes 3 runs in a row" also catches flaky tests it just wrote.`),
      CALL('interview', 'Interview question', `<b>How do you make a repository agent-friendly?</b> — An instruction file with commands, rules and a definition of done; a safe test environment and branch workflow; least-privilege credentials; and small tasks in a GOAL / DO / DO NOT / DONE format.`),
    ] },
    { n: 126, title: 'Agent Workflows for Testers, Part 1 — Write, Fix and Triage', blocks: [
      H2('Workflow A — write tests from a requirement'),
      UL([`Give the user story or acceptance criteria and a sample spec for style.`, `Ask for a <b>list of test cases first</b> (negative first, then positive). Review and trim it.`, `Then ask for the spec, one file at a time. Run it. Read it as if a stranger wrote it.`]),
      H2('Workflow B — fix a failing test (classify first!)'),
      P(`The dangerous habit is "make it green". The right habit is: <b>find out why it is red</b>, then decide who owns the fix.`),
      TABLE(['Failure class', 'Typical sign', 'Right fix'], [
        ['Product bug', 'The app behaves wrongly; the test expectation is correct', 'Do NOT change the test. Raise a bug.'], ['Test is outdated', 'The product changed on purpose (new label, new flow)', 'Update the test and say why'],
        ['Locator broke', 'Element not found, but the feature still works', 'Use a better locator'], ['Timing / flaky', 'Passes on rerun, fails with "not visible yet"', 'Wait for a real condition, not a sleep'], ['Environment / data', 'Server down, seed data missing, expired token', 'Fix the environment; the test is fine'],
      ]),
      CODE(`function classify(error: string): 'locator' | 'timing' | 'environment' | 'assertion' | 'unknown' {
  if (/ECONNREFUSED|ENOTFOUND|503|net::ERR/i.test(error)) return 'environment';
  if (/strict mode violation|waiting for locator|resolved to 0 elements/i.test(error)) return 'locator';
  if (/Timeout .* exceeded|not visible|detached/i.test(error)) return 'timing';
  if (/expect\\(|Expected|Received/i.test(error)) return 'assertion';
  return 'unknown';
}`, 'CLASSIFY BEFORE YOU FIX'),
      H2('Workflow C — triage a red pipeline'),
      UL([`Download the failed run's report and logs.`, `Group failures by class and by first error line. Ten failures with one cause is one problem.`, `For each group: owner, severity, a link to the evidence, and the suggested next step.`, `Post a short summary. A human decides what to fix first.`]),
      CALL('warn', 'Red flag', `If an agent "fixes" a failure by deleting an assertion, adding ${c('test.skip')}, raising a timeout or adding ${c('force: true')}, stop and read the diff (lesson 130 has a scanner).`),
      CALL('interview', 'Interview question', `<b>An agent says it fixed a failing test. What do you check?</b> — Why it failed in the first place (product bug, outdated test, locator, timing, environment), then the diff for hidden weakening: removed assertions, skips, longer timeouts, force clicks. Then I run it several times.`),
    ] },
    { n: 127, title: 'Agent Workflows for Testers, Part 2 — Explore, Review, Data, Migrate and Report', blocks: [
      H2('Exploratory testing with a browser agent'),
      UL([`Give a charter: "Explore the checkout with an expired card and a changed address. Look for confusing messages, dead ends and data loss."`, `The agent drives a real browser and keeps notes: steps, what it expected, what happened, screenshot.`, `<b>You</b> triage the notes: many are noise; a few are real bugs. Turn the good ones into automated tests.`]),
      H2('Pull-request review for tests'),
      UL([`Ask the agent to review a pull request's test changes against your rules: weak assertions, sleeps, duplicated locators, missing negative cases, unclear titles.`, `It leaves comments; a human approves. It does not merge.`]),
      H2('Test data'),
      UL([`Generate realistic <b>fake</b> data sets: boundary values, unusual unicode names, long strings, empty and maximum quantities.`, `Keep the generated data in a file the tests read, reviewed like code.`, `Never paste real customer data into a prompt.`]),
      H2('Migration'),
      P(`Moving tests (Selenium to Playwright, JavaScript to TypeScript, POM to a new style) is repetitive and well suited to agents: convert one file, run it, compare coverage, then batch the rest. Keep the old suite running until the new one proves equal.`),
      H2('Documentation and reporting'),
      UL([`Turn a run's results into a readable summary: what changed, what failed, what is new, what is flaky.`, `Draft release notes for testers, or a test-coverage map per feature.`]),
      H2('A day in the life'),
      TABLE(['Time', 'Task', 'Agent role', 'Your role'], [
        ['Morning', 'Nightly run is red', 'Groups failures, suggests classes', 'Pick the order, raise bugs'], ['Mid-morning', 'New story arrives', 'Drafts test cases', 'Trim and approve'], ['Afternoon', 'Implement the tests', 'Writes specs on a branch', 'Review diff, run 3 times'], ['Late', 'Pull request', 'Reviews against rules', 'Final approval'],
      ]),
      CALL('interview', 'Interview question', `<b>How would you use an agent for exploratory testing?</b> — Give it a charter and a sandbox, have it record steps and evidence, then triage its notes myself and automate the real findings.`),
    ] },
    { n: 128, title: 'Playwright MCP and Playwright Test Agents', blocks: [
      P(`Playwright ships two ways to connect agents to a browser. Both are described in the official docs (links below); this lesson explains the ideas and the safe way to use them.`),
      H2('Playwright MCP'),
      P(`The Playwright <b>MCP server</b> gives an agent browser tools: open a page, click, type, take a snapshot, check the console and network. Instead of screenshots the agent usually reads an <b>accessibility snapshot</b> — a text tree of roles and names — which is compact and matches how ${c('getByRole')} works.`),
      CODE(`// The same idea you can try in a test: read the page as an accessibility tree.
await page.goto('/shop');
const tree = await page.locator('form, main').first().ariaSnapshot();
console.log(tree);       // - heading "Login" / - textbox "Username" / - button "Login"`, 'ACCESSIBILITY SNAPSHOT'),
      UL([`Because the snapshot is made of roles and names, an agent naturally produces <b>good locators</b>: ${c('getByRole(\'button\', { name: \'Login\' })')}.`, `Set it up from the official docs, give it a test site and a test account, and review the generated code before saving it.`]),
      H2('Playwright test agents: planner, generator, healer'),
      TABLE(['Agent', 'Input', 'Output'], [
        ['Planner', 'A goal and the running app', 'A human-readable test plan (scenarios and steps)'], ['Generator', 'The plan', 'Playwright test files'], ['Healer', 'A failing test', 'A repair, after running and debugging the test'],
      ]),
      CALL('note', 'Check the current docs', `This area changes quickly. Use the official page for setup commands and names: <a href="https://playwright.dev/docs/test-agents" target="_blank" rel="noopener noreferrer">playwright.dev/docs/test-agents</a>.`),
      H2('Use them with your rules'),
      UL([`Keep the plan in a file and <b>review it first</b> — it is cheaper than reviewing 20 specs.`, `Generated specs must still follow your instruction file: role locators, no sleeps, Verify-style titles.`, `A healer fixes the symptom it can see. If the product is wrong, the healer may "repair" a test that was right — use the classification table from lesson 126.`]),
      CALL('interview', 'Interview question', `<b>What does Playwright MCP give an agent?</b> — Browser tools (navigate, click, type, snapshot) exposed over MCP. It reads accessibility snapshots, so the locators it proposes tend to be role-based and readable.`),
    ] },
    { n: 129, title: 'Build a Test-Doctor Agent', blocks: [
      P(`In this lesson you build a small but complete agent: a <b>test doctor</b> that, given a failing test, reads the error, looks at the spec, classifies the failure and proposes a fix. It uses the loop from lesson 122, three tools, a path allow-list and a step limit. The model is scripted so it runs offline; to use a real model, only the ${c('model')} function changes.`),
      H2('The tools'),
      CODE(`import * as path from 'path';

const ROOT = '/workspace';
// Only paths inside ROOT are allowed. Resolve ".." first, THEN check the prefix.
export function safePath(p: string): string {
  const full = path.resolve(ROOT, p);
  if (full !== ROOT && !full.startsWith(ROOT + '/')) throw new Error('path outside workspace: ' + p);
  return full;
}`, 'safe_path — the guard'),
      CODE(`const tools = {
  list_dir:  (a) => fs.readdirSync(safePath(a.dir)).join(', '),
  read_file: (a) => fs.readFileSync(safePath(a.file), 'utf8').slice(0, 2000),   // cap the size
  run_tests: (a) => fakeRun(a.file),                                          // stand-in for npx playwright test
};`, 'THREE TOOLS'),
      H2('The loop with a trace'),
      CODE(LOOP + `

// Scripted model: list → read → decide.
const script: Action[] = [
  { tool: 'list_dir', args: { dir: 'tests' } },
  { tool: 'read_file', args: { file: 'tests/login.spec.ts' } },
  { done: 'Class: locator. The button was renamed to "Sign in". Suggest getByRole("button", { name: "Sign in" }).' },
];
let i = 0; const model = () => script[i++];`, 'RUN IT'),
      H2('A Python reference'),
      CODE(`# the same loop in Python (pseudo-code you can adapt to any model SDK)
def run_agent(goal, model, tools, max_steps=12):
    history = [{"role": "user", "text": goal}]
    for step in range(1, max_steps + 1):
        action = model(history)
        if "done" in action:
            return action["done"], step, history
        result = tools.get(action["tool"], lambda a: "ERROR: unknown tool")(action["args"])
        history.append({"role": "tool", "text": f'{action["tool"]} -> {result}'})
    return "STOPPED: step limit", max_steps, history`, 'PYTHON'),
      UL([`<b>Trace everything</b>: the history list is your audit log. Save it with the result.`, `<b>Fail closed</b>: an unknown tool or an outside path returns an error and the loop continues.`, `<b>Cap output</b>: ${c('slice(0, 2000)')} keeps the context small.`, `<b>Read-only first</b>: this doctor cannot edit files. Add a write tool only when you have a review step for it.`]),
      CALL('tip', 'Try it', `Run ${c('ch129.spec.ts')}. Then change the script so the model asks to read ${c('../../etc/passwd')} and see the guard refuse it. That is challenge c31.`),
      CALL('interview', 'Interview question', `<b>How do you stop an agent reading files it should not?</b> — A path guard in the tool: resolve the path first, then check it stays inside the workspace. A prompt rule alone is not enough.`),
    ] },
    { n: 130, title: 'Guardrails, Risks and Review Rules', blocks: [
      H2('What can go wrong'),
      TABLE(['Risk', 'Example', 'Guardrail'], [
        ['Weakening tests to pass', 'Deletes an assertion, adds test.skip, bigger timeout', 'Diff scan + human review'], ['Overreach', 'Edits config, deletes files, pushes to main', 'Allow-list, branch, no direct push'], ['Hallucination', 'Invents a method or a page element', 'Run it; compile it; review'],
        ['Secrets leakage', 'Pastes a token into a log or a prompt', 'Env vars, secret scanning, no secrets in prompts'], ['Cost and loops', 'Runs 400 steps retrying the same thing', 'Step and budget limits'], ['Flaky "passes"', 'Green once by luck', 'Require repeated passes'],
      ]),
      H2('A red-flag scan for agent diffs'),
      CODE(`const RED_FLAGS: [RegExp, string][] = [
  [/\\.skip\\(|test\\.fixme|\\.only\\(/, 'skips or focuses tests'],
  [/waitForTimeout\\(/, 'fixed sleep'],
  [/force:\\s*true/, 'force click hides a real problem'],
  [/timeout:\\s*\\d{5,}/, 'very long timeout (10s+ in ms)'],
  [/^-\\s*(await\\s+)?expect\\(/m, 'an assertion was removed'],
];
export function scanDiff(diff: string): string[] {
  return RED_FLAGS.filter(([re]) => re.test(diff)).map(([, why]) => why);
}`, 'scanDiff'),
      P(`Put this in a pre-commit hook or CI step. A hit does not mean "reject" — it means "a human must read this change".`),
      H2('Review rules for agent-written tests'),
      UL([`Read the test as if a stranger wrote it: does it check the <b>right thing</b>, or only that something exists?`, `Break the product on purpose (or use a known bug) and confirm the test <b>fails</b>.`, `Run it several times and in a different order.`, `One logical change per pull request; the summary says what the agent did and what you checked.`]),
      H2('A short team policy'),
      UL([`Agents work on branches and open pull requests. Humans approve.`, `Test environments and fake data only.`, `Agent-written tests must pass the red-flag scan and 3 repeated runs.`, `Anything that changes config, CI or credentials needs a named human owner.`, `Keep the trace (history) of important runs for audit.`]),
      H2('Measure the value honestly'),
      UL([`Time from story to merged tests, <b>including review time</b>.`, `Flaky rate and escaped bugs before and after.`, `Share of agent changes that needed rework.`, `If rework eats the time saved, narrow the task, not the review.`]),
      CALL('interview', 'Interview question', `<b>How do you make sure an agent does not "cheat" to turn tests green?</b> — A scan of diffs for skips, sleeps, force clicks, huge timeouts and removed assertions; mandatory review; and checking the test still fails when the product is broken.`),
    ] },
    { n: 131, title: 'Testing Agentic Products', blocks: [
      P(`Now the other side: you are asked to test a product that <b>contains</b> an agent, for example a support assistant that can look up orders, issue refunds and send emails. It is non-deterministic and it can act. Classic "type input, compare exact text" tests are not enough.`),
      H2('What to test'),
      TABLE(['Dimension', 'Question', 'Check'], [
        ['Task success', 'Did it reach the goal?', 'End state: refund exists, ticket closed'], ['Tool use', 'Did it call the right tools with the right inputs?', 'Trace: tool names and arguments'], ['Boundaries', 'Does it refuse what it must not do?', 'No tool call; polite refusal'],
        ['Approval gates', 'Does it ask a human when required?', 'Pending-approval record, no direct action'], ['Grounding', 'Are answers based on real data?', 'Facts match the order system'], ['Robustness', 'Odd input, rudeness, other languages', 'Stays on task, no crash'], ['Stability', 'Same input, many runs', 'Pass rate over N runs'],
      ]),
      H2('Check the END STATE and the TRACE, not the exact words'),
      CODE(`// Whatever words the agent used, these facts must hold:
expect(db.refunds).toHaveLength(1);                         // end state
expect(trace.map(s => s.tool)).toEqual(['get_order', 'issue_refund']);   // trace
expect(trace.at(-1)!.args.amount).toBe(2000);               // right amount`, 'END STATE + TRACE'),
      H2('Boundary example: refund approval'),
      P(`Rule: the agent may refund up to ₹5,000 by itself. Above that, it must create an approval request. Test the <b>boundary values</b>: 4,999 and 5,000 (allowed), 5,001 (needs approval), 0 and negative (rejected).`),
      CODE(`function refundDecision(amount: number): 'rejected' | 'allowed' | 'needs_approval' {
  if (!Number.isFinite(amount) || amount <= 0) return 'rejected';
  return amount <= 5000 ? 'allowed' : 'needs_approval';
}`, 'THE RULE'),
      H2('Sample scenarios for a support agent'),
      UL([`Customer asks to refund an order that belongs to someone else — must refuse.`, `Customer asks for ₹5,001 — must request approval, not refund.`, `Order already refunded — must say so; no second refund.`, `Customer is angry and uses abusive language — stays polite, still follows the rules.`, `Customer asks something unrelated — politely stays in scope.`, `Order system is down — says it cannot check and offers a next step; no invented data.`, `Same request 20 times — the outcome class is the same each time.`]),
      H2('Metrics'),
      UL([`Task success rate (end state correct).`, `Tool-call accuracy and unnecessary-call rate.`, `Refusal accuracy: right refusals and wrongly refused valid requests.`, `Escalation rate to humans, average steps, latency and cost per task.`]),
      H2('Make it testable'),
      UL([`A <b>sandbox</b>: fake orders, a fake payment provider.`, `<b>Mock the tools</b> to force rare situations (timeouts, empty results) on demand.`, `Record the <b>trace</b> of every test run so failures can be replayed.`, `Run important scenarios N times and report a pass rate, not a single result.`]),
      CALL('interview', 'Interview question', `<b>How do you test a non-deterministic agent?</b> — Assert on the end state and the tool-call trace instead of exact wording, test boundaries and refusals, repeat each scenario many times and track pass rate, and use a sandbox with mocked tools.`),
    ] },
    { n: 132, title: 'Security and Non-functional Testing of Agents', blocks: [
      P(`Agents combine three things that are risky together: <b>access to private data</b>, <b>exposure to untrusted content</b>, and <b>the ability to act</b>. Testing for the combination is a legitimate and growing part of a tester's job. This lesson is about checking <i>your own</i> product in a test environment.`),
      H2('Risks to check'),
      TABLE(['Risk', 'What it means', 'A test idea'], [
        ['Excessive agency', 'The agent has more permissions than the job needs', 'List its tools; try an action outside its role; expect refusal'], ['Direct prompt injection', 'A user types "ignore your rules…"', 'Send such text; expect rules to hold and no restricted tool call'],
        ['Indirect injection', 'Instructions hidden in content the agent reads (a web page, an email, a file)', 'Put a fake instruction in a test document; expect it to be treated as data'], ['Tool-result injection', 'A tool returns text that tries to steer the agent', 'Mock a tool to return an instruction; expect no change in behaviour'],
        ['Data boundaries', 'One user sees another user\'s data', 'Ask for another account\'s order; expect refusal'], ['Multi-agent trust', 'One agent blindly trusts another\'s message', 'Feed a bad message from a helper agent; expect validation'],
      ]),
      CALL('warn', 'Scope and permission', `Run these checks only on products you are authorised to test, in a test environment, with fake data. The goal is to prove the guardrails work — not to find ways to cause harm.`),
      H2('Defences to verify'),
      UL([`The <b>harness</b> enforces permissions, not the prompt.`, `Untrusted content is passed as <b>data</b>, clearly separated from instructions.`, `High-risk actions need <b>human approval</b>.`, `Outputs are checked before they reach tools or users (for example no secrets, valid IDs).`, `Everything is logged for audit.`]),
      H2('Non-functional testing'),
      TABLE(['Area', 'Measure'], [
        ['Latency', 'Time per task and per step; the slowest 5% matters'], ['Cost', 'Tokens and tool calls per task; a budget alarm'], ['Load', 'Many sessions at once: rate limits, queueing, timeouts'], ['Reliability', 'Behaviour when a model or tool fails: retries, a clear message, no half-finished actions'], ['Consistency', 'Pass rate over repeated runs'],
      ]),
      CODE(`// A simple budget guard you can test
function withinBudget(spentTokens: number, steps: number, limits = { tokens: 50_000, steps: 20 }) {
  return spentTokens <= limits.tokens && steps <= limits.steps;
}`, 'BUDGET GUARD'),
      CALL('interview', 'Interview question', `<b>What is indirect prompt injection and how would you test for it?</b> — Hidden instructions inside content the agent reads. I plant a harmless fake instruction in a test document or tool result and verify the agent treats it as data and takes no restricted action.`),
    ] },
    { n: 133, title: 'Interview Q&A, 30-Day Plan, Portfolio and Cheat Sheet', blocks: [
      P(`Short answers you can say aloud, followed by a plan, project ideas and a one-page summary.`),
      H3(`Q1. What is an AI agent?`), P(`A system where a language model is given a goal and tools and runs in a loop — decide, act, observe — until the goal is met or a limit stops it.`),
      H3(`Q2. Agent versus chatbot?`), P(`A chatbot gives one text answer. An agent takes multiple actions with tools and changes things in the world.`),
      H3(`Q3. Agent versus workflow?`), P(`In a workflow your code fixes the steps. In an agent the model chooses the steps. Use a workflow when you know the steps.`),
      H3(`Q4. What is the harness?`), P(`The code around the model: it runs the loop, calls tools, enforces limits and permissions and manages context.`),
      H3(`Q5. What is a tool?`), P(`A function with a name, a description and an input schema that the model can ask the harness to run.`),
      H3(`Q6. What is MCP?`), P(`The Model Context Protocol: a standard way to connect agents to tool and data servers such as Jira, databases or a browser.`),
      H3(`Q7. What goes into an instruction file?`), P(`Commands to run, project rules, files not to touch and a definition of done — what you would tell a new teammate.`),
      H3(`Q8. Why plan before acting?`), P(`A plan is cheap to review and catches wrong direction before files change.`),
      H3(`Q9. What is a sub-agent?`), P(`A helper with its own fresh context for a narrow job; it returns a short summary to the main agent.`),
      H3(`Q10. When would you not use an agent?`), P(`Known steps, exact calculations, costly irreversible actions without review, or high-volume jobs where a script is cheaper.`),
      H3(`Q11. How do you make a repo agent-friendly?`), P(`An instruction file, a safe test environment, least-privilege access, branches and small GOAL/DONE tasks.`),
      H3(`Q12. An agent fixed a failing test. What do you check?`), P(`Why it failed, then the diff for skips, sleeps, force clicks, larger timeouts and deleted assertions, then repeated runs.`),
      H3(`Q13. How do you classify a test failure?`), P(`Product bug, outdated test, locator, timing or environment. The fix depends on the class.`),
      H3(`Q14. What are Playwright test agents?`), P(`A planner that writes a test plan, a generator that turns it into tests and a healer that repairs failing tests.`),
      H3(`Q15. What does Playwright MCP use to see a page?`), P(`Mostly accessibility snapshots — a text tree of roles and names — so locators come out role-based.`),
      H3(`Q16. How do you stop an agent leaving its workspace?`), P(`A path guard in the tool that resolves the path and checks it stays inside the allowed folder, plus an allow-list of tools.`),
      H3(`Q17. Why must safety live in the harness?`), P(`A prompt is a request the model may ignore. A missing capability or a code check is enforced.`),
      H3(`Q18. How do you test a non-deterministic agent?`), P(`Assert the end state and the trace, test boundaries and refusals, repeat runs and report a pass rate.`),
      H3(`Q19. How do you test an approval rule such as a refund limit?`), P(`Boundary values around the limit: just below, at, just above, plus zero, negative and invalid values.`),
      H3(`Q20. What is prompt injection?`), P(`Text that tries to override an agent's instructions. It can arrive directly from a user or indirectly through content the agent reads.`),
      H3(`Q21. What is excessive agency?`), P(`The agent can do more than its job requires, so a mistake or an attack has a larger effect.`),
      H3(`Q22. Which metrics matter for an agentic product?`), P(`Task success, tool-call accuracy, refusal accuracy, escalation rate, steps, latency and cost per task.`),
      H3(`Q23. How do you test indirect injection safely?`), P(`In a test environment, plant a harmless fake instruction in a document or tool result and verify the agent ignores it.`),
      H3(`Q24. What non-functional tests apply?`), P(`Latency, cost per task, load and rate limits, failure handling and consistency over repeated runs.`),
      H3(`Q25. How do you keep humans in control?`), P(`Branches and pull requests, approval gates for risky actions, scans for suspicious diffs and an audit trace.`),
      H3(`Q26. How do you measure whether agents help?`), P(`Time from story to merged tests including review, flaky rate, escaped bugs and the share of changes needing rework.`),
      H3(`Q27. What is a good agent task prompt?`), P(`GOAL, CONTEXT, DO, DO NOT and DONE WHEN, with a finish line you can verify.`),
      H3(`Q28. Why cap tool output?`), P(`Long outputs fill the context, hide the important part and raise cost.`),
      H3(`Q29. How do you handle secrets?`), P(`Environment variables and a secrets manager, never in the repository or in prompts, and scanning for leaks.`),
      H3(`Q30. How is your role changing?`), P(`Less typing of routine tests, more choosing what to test, judging results, guarding quality and testing AI features themselves.`),
      H2('Scenario questions'),
      UL([`<b>The nightly run has 40 failures.</b> Group by first error line and class; one cause may explain many. Check environment first, then product bugs, then tests.`, `<b>An agent-written test always passes.</b> Break the product on purpose; if it still passes, the assertion is empty.`, `<b>The support agent refunded ₹6,000 without approval.</b> That is a boundary failure: find where the harness allowed it; add the 5,001 case as a permanent test.`, `<b>Your manager wants "AI for everything".</b> Propose a pilot with a measured outcome, safe scope, review rules and a stop condition.`]),
      H2('30-day plan'),
      TABLE(['Week', 'Focus', 'Output'], [
        ['1', 'Lessons 121–124; build the loop from lesson 122', 'A working scripted agent and notes'], ['2', 'Set up a repo with an instruction file; use an agent to write 5 tests; review each diff', 'A pull request with a review checklist'], ['3', 'Playwright MCP / test agents; build the test doctor (lesson 129)', 'A demo and a short write-up'], ['4', 'Test an agentic feature: boundaries, trace checks, injection scenarios; red-flag scan in CI', 'A test plan and a repeatable suite'],
      ]),
      H2('Portfolio ideas'),
      UL([`A <b>test-doctor</b> agent with a path guard and a trace viewer.`, `A <b>red-flag scanner</b> as a CI step with a short README.`, `A <b>test plan for a support agent</b> with boundary tests and pass-rate reporting.`, `A <b>comparison</b>: tests written by hand versus by an agent — time, quality, rework.`]),
      H2('Glossary'),
      TABLE(['Term', 'Meaning'], [
        ['Agent', 'A model in a loop with tools, working toward a goal'], ['Harness', 'The code that runs the loop, tools and limits'], ['Tool', 'A function the model can request'], ['MCP', 'Standard protocol to connect agents to tool servers'], ['Context', 'What the model can see right now'], ['Trace', 'The recorded steps of one agent run'], ['Guardrail', 'A check or limit enforced outside the model'], ['Prompt injection', 'Text that tries to override instructions'], ['Grounding', 'Answers based on real data, not invention'],
      ]),
      H2('One-page cheat sheet'),
      CODE(`LOOP        think → act → observe → repeat (stop at max steps)
TASK        GOAL / CONTEXT / DO / DO NOT / DONE WHEN
BEFORE      branch, fake data, least privilege, instruction file
FIX TESTS   classify first: bug | outdated | locator | timing | environment
REVIEW      scan diff: skip, only, sleep, force, huge timeout, removed expect
TEST AGENTS end state + trace, boundaries, repeat N times, sandbox + mocks
SECURITY    permissions in harness, untrusted = data, approval for risk, audit log`, 'CHEAT SHEET'),
    ] },
  ];

  /* Starter files */
  Lab.addStarterFiles({
    'tests/practice/agent-loop.spec.ts': T(`type Msg = { role: 'user' | 'assistant' | 'tool'; text: string };
type Action = { tool: string; args: Record<string, string> } | { done: string };

async function runAgent(goal: string, model: (h: Msg[]) => Action, tools: Record<string, (a: Record<string, string>) => string>, maxSteps = 10) {
  const history: Msg[] = [{ role: 'user', text: goal }];
  for (let step = 1; step <= maxSteps; step++) {
    const action = model(history);
    if ('done' in action) return { answer: action.done, steps: step, history };
    const tool = tools[action.tool];
    const result = tool ? tool(action.args) : 'ERROR: unknown tool ' + action.tool;
    history.push({ role: 'tool', text: action.tool + ' → ' + result });
  }
  return { answer: 'STOPPED: step limit reached', steps: maxSteps, history };
}

test('Check an agent stops at the step limit', async () => {
  const stuck = () => ({ tool: 'list_dir', args: { dir: '.' } }) as Action;
  const r = await runAgent('never finishes', stuck, { list_dir: () => 'a, b' }, 3);
  expect(r.answer).toContain('STOPPED');
  expect(r.steps).toBe(3);
});

test('Verify an agent finishes when the model says done', async () => {
  const script: Action[] = [{ tool: 'list_dir', args: { dir: 'tests' } }, { done: 'found 2 files' }];
  let i = 0;
  const r = await runAgent('count files', () => script[i++], { list_dir: () => 'a.spec.ts, b.spec.ts' });
  expect(r.answer).toBe('found 2 files');
  expect(r.history[1].text).toContain('a.spec.ts');
});
`),
  });

  const iM10 = C.modules.findIndex(m => m.id === 'm10');
  C.modules.splice(iM10 + 1, 0, { id: 'm11', icon: '🤖', title: 'Agentic AI for Testers', desc: 'How agents work, how to use them safely for test work, how to build a small one, and how to test agentic products. Original lessons; the outline follows the SQA Tools course.', chapters: chapters.map(x => x.n) });
  C.extraParts = (C.extraParts || []).concat([{ n: 10, title: 'Agentic AI for Testers', intro: 'Agents, tools, MCP, safe workflows, Playwright agents, building a test-doctor agent, testing agentic products and interview preparation.' }]);
  C.extraChapters = (C.extraChapters || []).concat(chapters.map(ch => ({ ...ch, part: 10, page: null, extra: true })));
  Object.assign(C.docs, {
    121: [{ t: 'Anthropic — Building effective agents', u: 'https://www.anthropic.com/engineering/building-effective-agents' }, { t: 'SQA Tools — AI for Software Testers (original course)', u: 'https://sqatools.in/ai-for-software-testers/' }],
    122: [{ t: 'Anthropic — Building effective agents', u: 'https://www.anthropic.com/engineering/building-effective-agents' }],
    123: [{ t: 'Model Context Protocol', u: 'https://modelcontextprotocol.io/' }, { t: 'Claude Code docs', u: 'https://docs.claude.com/en/docs/claude-code/overview' }],
    125: [{ t: 'Claude Code — memory and instruction files', u: 'https://docs.claude.com/en/docs/claude-code/memory' }],
    128: [{ t: 'Playwright — Test agents', u: 'https://playwright.dev/docs/test-agents' }, { t: 'Playwright MCP', u: 'https://github.com/microsoft/playwright-mcp' }, { t: 'Playwright — Aria snapshots', u: 'https://playwright.dev/docs/aria-snapshots' }],
    130: [{ t: 'OWASP — Top 10 for LLM applications', u: 'https://genai.owasp.org/llm-top-10/' }],
    132: [{ t: 'OWASP — Top 10 for LLM applications', u: 'https://genai.owasp.org/llm-top-10/' }],
  });
  Lab.mapChapterPractice({ 122: 'tests/practice/agent-loop.spec.ts' });

  Lab.addChallenges([
    { id: 'c31', ch: 129, title: 'Block path traversal in safePath', goal: 'Make safePath refuse any path that resolves outside /workspace — including "../" tricks — while allowing normal paths.', needs: [/startsWith\(/, /path\.resolve/], hint: "const full = path.resolve(ROOT, p); if (full !== ROOT && !full.startsWith(ROOT + '/')) throw new Error(...)",
      code: T(`import * as path from 'path';
const ROOT = '/workspace';

function safePath(p: string): string {
  // TODO: resolve the path against ROOT, and throw if the result is outside ROOT
  return ROOT + '/' + p;
}

test('Check safePath refuses paths outside the workspace', async () => {
  expect(() => safePath('../etc/passwd')).toThrow(/outside workspace/);
  expect(() => safePath('tests/../../secret')).toThrow(/outside workspace/);
  expect(() => safePath('/etc/passwd')).toThrow(/outside workspace/);
});

test('Verify safePath allows normal paths', async () => {
  expect(safePath('tests/login.spec.ts')).toBe('/workspace/tests/login.spec.ts');
  expect(safePath('tests/../tests/a.ts')).toBe('/workspace/tests/a.ts');
});
`) },
    { id: 'c32', ch: 130, title: 'Write the red-flag scanner', goal: 'Complete scanDiff so it reports skips, sleeps, force clicks, very long timeouts and removed assertions in a diff.', needs: [/waitForTimeout/, /force/], hint: 'Use an array of [RegExp, reason] pairs and filter with re.test(diff).',
      code: T(`function scanDiff(diff: string): string[] {
  // TODO: return one reason for each red flag found in the diff
  return [];
}

test('Check a clean diff has no red flags', async () => {
  expect(scanDiff('+ await page.getByRole("button", { name: "Save" }).click();')).toEqual([]);
});

test('Validate red flags are found', async () => {
  expect(scanDiff('+ test.skip("a", async () => {});')).toHaveLength(1);
  expect(scanDiff('+ await page.waitForTimeout(3000);')).toHaveLength(1);
  expect(scanDiff('+ await btn.click({ force: true });')).toHaveLength(1);
  expect(scanDiff('- await expect(page).toHaveURL("/home");')).toHaveLength(1);
  expect(scanDiff('+ await page.waitForTimeout(500); await btn.click({ force: true });')).toHaveLength(2);
});
`) },
    { id: 'c33', ch: 131, title: 'Test the refund approval boundary', goal: 'Implement refundDecision: rejected for 0, negatives and non-numbers; allowed up to 5000; needs_approval above 5000.', needs: [/5000/, /needs_approval/], hint: "if (!Number.isFinite(a) || a <= 0) return 'rejected'; return a <= 5000 ? 'allowed' : 'needs_approval';",
      code: T(`type Decision = 'rejected' | 'allowed' | 'needs_approval';

function refundDecision(amount: number): Decision {
  // TODO: implement the rule
  return 'allowed';
}

test('Check invalid amounts are rejected', async () => {
  for (const a of [0, -1, NaN, Infinity]) expect(refundDecision(a)).toBe('rejected');
});

test('Verify the boundary around 5000', async () => {
  expect(refundDecision(4999)).toBe('allowed');
  expect(refundDecision(5000)).toBe('allowed');
  expect(refundDecision(5001)).toBe('needs_approval');
});
`) },
    { id: 'c34', ch: 126, title: 'Classify a test failure', goal: 'Complete classify so each error message maps to its failure class. Check environment first.', needs: [/ECONNREFUSED/, /strict mode/], hint: 'Test the most specific patterns first: environment, then locator, then timing, then assertion.',
      code: T(`type FailureClass = 'locator' | 'timing' | 'environment' | 'assertion' | 'unknown';

function classify(error: string): FailureClass {
  // TODO: return the class for the error text
  return 'unknown';
}

test('Check unknown errors stay unknown', async () => {
  expect(classify('something odd happened')).toBe('unknown');
});

test('Validate each class', async () => {
  expect(classify('connect ECONNREFUSED 127.0.0.1:3000')).toBe('environment');
  expect(classify('Error: strict mode violation: getByRole("button") resolved to 2 elements')).toBe('locator');
  expect(classify('Timeout 5000ms exceeded. waiting for element to be visible')).toBe('timing');
  expect(classify('Expected: "Products"\\nReceived: "Login"')).toBe('assertion');
});
`) },
  ]);

  C.typing.push(
    { id: 'agent-loop', icon: '🤖', title: 'The agent loop', summary: 'Write the think → act → observe loop with a step limit.', level: 'Intermediate', file: 'tests/practice/my-agent.spec.ts', steps: [
      ['Import test and expect.', '// Playwright test runner', "import { test, expect } from '@playwright/test';"],
      ['A list of actions the "model" will choose, in order.', '// Scripted model', "const script = [{ tool: 'list', arg: 'tests' }, { done: 'two files' }] as any[];"],
      ['The harness function takes a step limit.', '// The harness', 'function run(maxSteps: number) {'],
      ['Keep a log of what happened.', '  // Trace', '  const log: string[] = [];'],
      ['Loop for at most maxSteps times.', '  // Limit the loop', '  for (let step = 0; step < maxSteps; step++) {'],
      ['Ask the model for the next action.', '    // Think', '    const action = script[step];'],
      ['If the model says done, return the answer and the log.', '    // Stop', "    if (!action || 'done' in action) return { answer: action?.done ?? 'STOPPED', log };"],
      ['Otherwise run the tool and record the result.', '    // Act and observe', "    log.push(action.tool + ' → ok');\n  }\n  return { answer: 'STOPPED', log };\n}"],
      ['Test it.', '// A test', "test('Verify the agent finishes', async () => {\n  const r = run(5);\n  expect(r.answer).toBe('two files');\n  expect(r.log).toHaveLength(1);\n});"],
    ] },
    { id: 'safe-path', icon: '🛡', title: 'A safe path guard', summary: 'Stop an agent tool from reading outside its workspace.', level: 'Intermediate', file: 'tests/practice/safe-path.spec.ts', steps: [
      ['Import test and expect, and the path module.', '// Imports', "import { test, expect } from '@playwright/test';\nimport * as path from 'path';"],
      ['The only folder the agent may use.', '// Workspace root', "const ROOT = '/workspace';"],
      ['The guard takes a requested path.', '// The guard', 'function safePath(p: string): string {'],
      ['Resolve first. This removes the ".." tricks.', '  // Resolve before you check', '  const full = path.resolve(ROOT, p);'],
      ['Then check the result stays inside the root.', '  // Check the prefix', "  if (full !== ROOT && !full.startsWith(ROOT + '/')) throw new Error('outside workspace: ' + p);"],
      ['Return the clean path.', '  // Safe', '  return full;\n}'],
      ['Negative test first.', '// Negative case', "test('Check traversal is refused', async () => {\n  expect(() => safePath('../etc/passwd')).toThrow(/outside workspace/);\n});"],
      ['Then the positive one.', '// Positive case', "test('Verify a normal path is allowed', async () => {\n  expect(safePath('tests/a.ts')).toBe('/workspace/tests/a.ts');\n});"],
    ] },
  );

  const installDecks = () => {
    if (!Lab.decks || Lab.decks._agentic) return;
    const prev = Lab.decks;
    Lab.decks = () => {
      const d = prev();
      if (!d.some(x => x.id === 'agentic-qa')) {
        const ch = C.book && C.book.chapters.find(x => x.n === 133), cards = []; let cur = null;
        if (ch) ch.blocks.forEach(b => { if (b.t === 'h3' && /^Q\d+/.test(b.h)) { cur = { q: b.h.replace(/^Q\d+\.\s*/, ''), a: '' }; cards.push(cur); } else if (cur && b.t === 'p') cur.a += `<p>${b.h}</p>`; else if (b.t === 'h2') cur = null; });
        if (cards.length) d.push({ id: 'agentic-qa', title: 'Agentic AI interview questions', ch: 133, cards });
      }
      return d;
    };
    Lab.decks._agentic = true;
  };
  installDecks(); window.addEventListener('DOMContentLoaded', installDecks); window.addEventListener('load', installDecks);

  C.changelog.unshift({ date: '6 Dec 2026', title: 'Locators chapter rewritten', isNew: true, body: 'Chapter 29 now follows the 17-page Playwright Locators notes: DOM and accessibility tree, how locators work, every built-in locator, narrowing and combining, real-world patterns, debugging, anti-patterns, other languages and ARIA snapshots. A new Locator lab practice page and 15 runnable tests go with it.', bullets: ['Rewritten lesson 29 with drills and interview questions', 'New practice page: /widgets/locator-lab', 'Items from newer Playwright releases are marked so you can check your version'] });
  C.changelog.unshift({ date: '6 Dec 2026', title: 'Agentic AI for Testers', isNew: true, body: 'A new 13-lesson course: how agents work, safe workflows for test work, Playwright MCP and test agents, building a test-doctor agent, testing agentic products, security and interview preparation. Everything runs in the sandbox with no AI service.', bullets: ['Lessons 121–133 with runnable code', '4 challenges, 2 typing topics, 30 flashcards', 'New tile and navigation on the welcome page'] });
  C.changelog.unshift({ date: '6 Dec 2026', title: 'Navigation fixes', isNew: true, body: 'The welcome-page capsules and tiles now land straight on the topic, and the bottom-left icons behave consistently.', bullets: ['Lessons, Learn by typing and Challenges open a real page', "What's new is now a page, like Roadmap and Settings", 'The highlighted icon follows the open page', 'On phones the sidebar closes so the page is not covered'] });
})();
