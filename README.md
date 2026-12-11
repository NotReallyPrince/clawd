<p align="center">
  <img src="media/logo.png" width="96" alt="Clawd logo">
</p>

<h1 align="center">Clawd</h1>

<p align="center">
  <b>Claude Code in your VS Code sidebar, Copilot-style.</b><br>
  Chat, watch every step, approve what matters, and keep or undo each change.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/VS%20Code-1.94%2B-007ACC?logo=visualstudiocode&logoColor=white" alt="VS Code 1.94+">
  <img src="https://img.shields.io/badge/powered%20by-Claude%20Code-D97757?logo=anthropic&logoColor=white" alt="Powered by Claude Code">
  <img src="https://img.shields.io/badge/dependencies-none-2ea043" alt="No dependencies">
  <img src="https://img.shields.io/badge/license-MIT-6e7681" alt="MIT license">
</p>

<p align="center">
  <img src="docs/chat.png" width="460" alt="A Clawd chat: steps, a code answer, and the changed files ready to keep or undo">
</p>

Clawd is a coding agent for VS Code's secondary sidebar, powered by your local **Claude Code CLI** and its login.

Clawd has no API key, server or account of its own. Everything runs through the `claude` command you already use in the terminal, with your own Claude Code install and your own login, so sessions, skills, hooks, MCP servers and `CLAUDE.md` are shared with it. A chat started in Clawd shows up in `claude --resume`, and the other way round.

> Clawd is an independent project, not made or endorsed by Anthropic. Your usage counts against your own Claude plan or API account, under the terms you agreed to with Anthropic. Clawd sends nothing anywhere itself, unless you turn on **`clawd.pollUsage`** (see [Settings](#settings)).

## Requirements

- VS Code **1.94** or newer
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed and logged in (run `claude` once in a terminal)
- Git, for the commit-message button and for undoing changes made by commands

## Install

From the Marketplace: open the Extensions view, search for **Clawd**, and install *Clawd — Agent Sidebar for Claude Code*. Or run:

```bash
code --install-extension prince-terabits.clawd
```

The Clawd icon appears in the secondary sidebar, on the right. Open it with **Ctrl+Shift+Alt+I** (**Cmd+Shift+Alt+I** on a Mac).

If `claude` is not on your `PATH`, set **Settings → Clawd → Claude Path** to its full path, for example `~/.local/bin/claude`.

### From source

Needs Node.js to build the `.vsix`:

```bash
git clone https://github.com/notreallyprince/clawd.git
cd clawd
npx --yes @vscode/vsce package
code --install-extension clawd-*.vsix --force
```

Then run **Developer: Reload Window**. To update a source install:

```bash
cd clawd && git pull
rm -f *.vsix && npx --yes @vscode/vsce package
code --install-extension clawd-*.vsix --force
```

Then reload the window.

## Screenshots

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/hero.png" alt="Start screen with recent chats"><br><sub><b>Start screen:</b> recent chats and the current file ready to attach</sub></td>
    <td align="center" width="50%"><img src="docs/approval.png" alt="Command approval card and todo list"><br><sub><b>Approvals:</b> you decide which commands run; todos track the plan</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/background.png" alt="Background agents and a running server"><br><sub><b>Background work:</b> agents and servers keep running, with their steps nested</sub></td>
    <td align="center"><img src="docs/usage.png" alt="Plan usage card"><br><sub><b>Usage:</b> your 5-hour and weekly Claude limits at a glance</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/menu.png" alt="Model menu with effort, Ultracode and Browser tools switches"><br><sub><b>Model menu:</b> model, effort, and switches for Ultracode and browser tools</sub></td>
    <td align="center"><img src="docs/slash.png" alt="Slash command menu"><br><sub><b>Commands:</b> type <code>/</code> for every Claude Code command and your skills</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/browser.png" alt="Claude opening and checking a web page"><br><sub><b>Browser tools:</b> Claude opens, reads, clicks and checks pages in its own Chrome</sub></td>
    <td align="center"><img src="docs/changes.png" alt="Changed files list with Keep and Undo"><br><sub><b>Review:</b> every changed file with its +/− counts; keep or undo them all or one by one</sub></td>
  </tr>
</table>

## Highlights

| | |
|---|---|
| 💬 **Several chats at once** | Tabs, a message queue, and chats that come back after a reload |
| 👀 **Every step visible** | Reads, searches, edits with +/− counts, commands with their full output, sub-agents nested |
| ✅ **You stay in control** | Approve commands, review or auto-apply edits, Keep or Undo per change, restore any checkpoint |
| 🧵 **Background tasks** | Servers and agents keep running; Claude follows up when they finish |
| 🧠 **Same Claude as the terminal** | Your sessions, skills, hooks, MCP servers and `CLAUDE.md`, no API key |
| ✨ **Git help** | Commit messages from your diff, and Restore also undoes what commands changed |

## Features

### Chat

- **Several chats at once.** Each chat has its own Claude process and its own tab. A tab shows a spinner while it works, a dot when there's a reply you haven't seen, and a bell when it's waiting for your approval. Double-click a tab to rename it.
- **Chats in editor tabs:** the Clawd icon in any editor's title bar opens a new chat in a tab (also **Clawd: Open in New Tab**); the sidebar's ↗ icon moves the current chat into one. The tab has its own header with the chat title, **History**, **New Chat**, and Rename, Plan usage, Export and Delete under **…**, and it comes back after a reload.
- **Message queue.** Press Enter while Claude is replying to queue the next message. Queued messages can be edited, removed or sent right away, and they survive a window reload.
- **Open tabs come back** after a reload.
- **Notifications** when a chat in the background finishes or needs your approval.
- **Markdown replies** with syntax-highlighted code blocks and a copy button. File paths become clickable.
- **Export** a chat as Markdown: copy it, save it, or open it in an editor.

### Context

- The **current file** (and selection) is offered automatically as a suggestion chip.
- **`@` mentions:** type `@` and part of a file name to attach a file.
- **Add files and folders** with the **+** button, by **Shift**+dragging from the Explorer, or by right-clicking → *Add to Clawd Chat*.
- **Add selection:** **Ctrl+Shift+Alt+L**.
- **Paste images** into the input. Click an image to open it in VS Code.
- **`/` menu** with all Claude Code commands and your skills.

### Controls

- **Mode:** Agent or Plan. In Plan mode, Claude shows a plan card for you to approve first.
- **Model menu:** model and effort, plus two switches: **Ultracode** (big tasks run as several agents in parallel) and **Browser tools** (turns Claude's Chrome on or off for every chat; a 🌐 next to the model name shows it's on).
- **Approval policy:**
  - *Review* (default): edits are applied at once and you keep or undo them afterwards; commands ask first.
  - *Ask*: every edit shows a diff and waits for you. An **Allow all edits in this chat** button stops further asking for that chat.
  - *Bypass*: nothing asks, including edits outside the folder and to files that run commands. The one exception is a file with unsaved changes in the editor.
  - Whatever the policy, an edit that could make something else run commands later always asks: anything under `.git/`, `.claude/`, `.vscode/`, `.husky/`, `.devcontainer/` or `.github/workflows/`, a shell startup file such as `.bashrc`, and any file outside the open folder (symlinks are followed) apart from scratch files in the temp directory. The card says why it asked, and "Allow all edits" doesn't cover these.
  - Clawd settings can only be set in your user settings, not by a repo's `.vscode/settings.json`.
- **Context meter:** a ring that shows how full the context window is. Click it to run `/compact`. Long chats compact on their own at about 500k tokens (**`clawd.autoCompactAt`**).
- **Usage in the status bar:** your 5-hour and weekly plan usage, as Claude Code reports it with each reply. A percentage appears from 70%, yellow at 80% and red at 95%. Click it for details. Turn on **`clawd.pollUsage`** to also refresh it every 2 minutes, so usage from other Claude sessions shows up without sending a message.
- **Remote Control per chat:** turn on **Remote Control** in the model menu (or **Clawd: Toggle Remote Control for This Chat**) to continue that chat from claude.ai/code or the Claude app while VS Code is open. A bar above the input shows its status with **Open**, **Copy link** and **Turn off**. It stays on when you switch chats and comes back when you reopen the chat. Needs a Claude Code login that allows Remote Control.
- **A Claude account per chat** (say, office in one chat and personal in another): pick it with **Switch Account** in the **…** menu at the top (or **Clawd: Switch Account**). The chat uses it from its next message, keeps it when reopened, and new chats start on the last one picked. The model pill tags chats that aren't on Claude Code's login, and the usage card and status bar show the usage of the chat you're looking at. **Add account…** offers two ways in. **Full login** (recommended) runs `claude auth login` in a terminal; sign in with the other subscription in the browser, and Remote Control and the usage page work for it. Its login is kept in its own Claude Code folder, which links everything else (chats, settings, skills) to `~/.claude`. **Token** runs `claude setup-token`; paste the token it prints (kept in VS Code's secret storage). It can chat, but not use Remote Control. Chat history is shared across accounts, and **Claude Code login** is the account the terminal uses.
- **OpenAI-compatible APIs:** **Add account… → OpenAI-compatible API** takes a base URL (the part before `/chat/completions`) and an API key, fetches the API's models from `/models`, and asks for a default. A chat on that account works like any other Clawd chat (tools, edits, agents): Clawd runs a small translator on `127.0.0.1` that turns Claude Code's requests into `/chat/completions` calls and the answers back, and only this machine, with a per-session secret, can use it. The model menu lists that API's models; **Switch Account** has a refresh button to fetch them again. Limits: tools need a model that supports function calling; Anthropic-only features (extended thinking, server-side web search, prompt caching, plan usage, Remote Control) don't apply; and Claude Code's prompts are tuned for Claude, so results depend on the model.

### Watching Claude work

- **Live steps:** reads, searches, edits (with + and − line counts) and commands. Click a step to see the full command, its input and its output. When the reply ends, the steps fold into "N steps in Xs".
- **Thinking**, a **todo list**, and **images** that tools return (for example screenshots).
- **Sub-agents:** their steps nest under the Agent step that started them.
- **Background tasks:** commands and agents that keep running after the reply finishes show in a "Running in background" strip, with elapsed time, **Stop** and **Open output**. When one finishes, Claude follows up on its own.

### Reviewing and undoing changes

- **Keep or Undo** each change from the editor (per change or per file), from the changes panel above the input, or for all files at once.
- **Agent Changes** in the Source Control sidebar lists every file waiting for review, with its folder and +/− counts, separate from your git repositories. Click a file for its diff; ✓ and ↺ keep or undo one file, or all of them from the section's title.
- Changed lines are highlighted. Removed lines show as a faded "− was: …" note at the end of the line; hover over it to see the old lines.
- **Restore checkpoint** on any reply puts back the files changed since that point and makes Claude forget everything after it. This also covers files changed by commands (`sed`, scripts and so on) in a git repo.
- **Redo** brings a restore back, one step at a time.
- **Edit a sent message:** click the pencil on it. Clawd restores the checkpoint before it and sends the edited message.
- **Retry** and **Copy** on every reply.

### History

- **Chat History** lists every Claude Code session for this folder, including the ones started in the terminal.
- **Search** by title, or by message text once you type 3 or more characters.
- **Rename** or **delete** a chat. Deleting moves the chat's files to the system trash.

### Browser

Turn on **Browser tools** in the model menu (or set **`clawd.browser`** to `window` or `headless`) and Claude gets its own Chrome to test your app: open a page, read it, click, type, press keys, take screenshots and check the console. In headless mode a **Claude's Browser** tab opens beside the chat with a live view you can click, scroll and type into; run **Clawd: Show Claude's Browser** to open it in window mode too. Each chat gets a throwaway profile that's deleted when it ends, unless you turn on **`clawd.browserKeepLogins`**: then logins stay in a Clawd-only Chrome profile (not your own). Reading the page, screenshots and the console never ask; opening, clicking and typing follow your approval policy. Needs Chrome, Chromium or Edge installed.

### Git

- **Write Commit Message with Clawd** (the ✨ button in Source Control): writes a message from your staged changes (or unstaged ones if nothing is staged) using Haiku, and puts it in the commit box.

## Commands

| Command | Shortcut |
|---|---|
| Focus the chat | Ctrl+Shift+Alt+I |
| Hide the current chat tab (again: show hidden tabs) | Ctrl+Shift+Alt+H |
| Add Selection to Clawd Chat | Ctrl+Shift+Alt+L |
| New Chat, Chat History, Rename Chat, Delete Chat | |
| Add Files & Folders to Chat, Add to Clawd Chat | |
| Keep All Agent Changes, Undo All Agent Changes | |
| Export Chat as Markdown, Open Chat in Editor, Open in New Tab | |
| Write Commit Message with Clawd, Show Plan Usage, Show Claude's Browser | |
| Log In to Claude (runs `claude auth login`; a login error in a chat also shows a **Log in** button) | |
| Switch Account (add, switch or remove a Claude account or an OpenAI-compatible API) | Ctrl+Shift+Alt+A |

## Settings

| Setting | Default | What it does |
|---|---|---|
| `clawd.claudePath` | `claude` | Path to the Claude Code CLI |
| `clawd.defaultPolicy` | `review` | Approval policy for new chats: `review`, `ask` or `bypass` |
| `clawd.browser` | `off` | Browser tools for Claude: `off`, `window` (a visible Chrome) or `headless` |
| `clawd.browserKeepLogins` | `false` | Keep the browser's logins between chats |
| `clawd.autoCompactAt` | `500000` | When a long chat compacts on its own: 150k–500k tokens, Claude Code's default (near the model's limit), or off |
| `clawd.fallbackModel` | `sonnet` | Model a reply goes on with when the chat's model is overloaded or unavailable (or off) |
| `clawd.diagnostics` | `true` | After each edit, send the errors VS Code reports in that file back to Claude so it can fix them |
| `clawd.pollUsage` | `false` | Also refresh plan usage every 2 minutes by asking Anthropic directly with Claude Code's saved login. Off: usage updates with each reply |

All of them are machine-scoped on purpose: a folder's `.vscode/settings.json` can't change which binary Clawd launches or turn approvals off. Clawd also stays off in Restricted Mode until you trust the folder.

## Known limits

- VS Code only accepts drops onto a webview while **Shift** is held.
- Editors can't show deleted lines inline, so removed lines appear as an end-of-line note with a hover.
- Undoing command changes doesn't cover untracked files that already existed, or ignored files. The git snapshots it uses can be cleaned up by git after about two weeks.
- Queued images are not kept across a reload.
- Clawd relies on two Claude Code options that aren't listed in `claude --help` (`--resume-session-at` and `--permission-prompt-tool stdio`). The official Agent SDK uses both, but a future CLI update could break them.

## Development

Plain JavaScript with no build step and no npm dependencies. `marked` and the codicons are vendored in `media/vendor/`.

| File | Purpose |
|---|---|
| `extension.js` | Extension host: the CLI process, chats, approvals, checkpoints, history |
| `edits.js` | Keep/Undo review in the editor |
| `media/chat.js`, `media/chat.css` | The chat UI (webview) |
| `test/e2e.js` | Tests against the real CLI with a stubbed `vscode` module |

Run the tests from an **empty folder**, because they create files there:

```bash
mkdir -p /tmp/bs-test && cd /tmp/bs-test
node /path/to/clawd/test/e2e.js --quick      # no CLI needed
node /path/to/clawd/test/e2e.js --live-bg    # background tasks, chats, /compact, undo, commit message (about 3 min)
node /path/to/clawd/test/e2e.js              # full live suite (about 6 min, uses Haiku)
```
