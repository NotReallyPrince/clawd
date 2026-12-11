# Changelog

## 1.0.5

- **OpenAI-compatible APIs as accounts:** **Add account… → OpenAI-compatible API** takes a base URL and key, fetches
  the API's models and asks for a default. Chats on it keep Claude Code's tools, edits and agents: a local translator
  (127.0.0.1, per-session secret) turns its requests into `/chat/completions` calls and back. The model menu lists
  the API's models. **Switch Claude Account** is now **Switch Account**.
- **Run in background:** a button on a running command or agent (and Ctrl+B in the chat) lets it go on in the
  background while the reply continues, as Ctrl+B does in Claude Code's terminal.
- **Switch chat tabs** with Ctrl+Shift+Right / Ctrl+Shift+Left.
- **Bypass approvals** now also lets edits outside the folder and to command-running files through without asking.
- **Fix: an agent's prompt** shows above its steps, not below them.
- **Remote Control per chat:** a **Remote Control** switch in the model menu (also **Clawd: Toggle Remote Control for
  This Chat** and the tab's **…** menu) connects that chat to claude.ai/code and the Claude app, through Claude Code's
  own Remote Control. A bar above the input shows the status, with **Open**, **Copy link** and **Turn off**. The chat
  keeps its process (and so its remote session) while you work in other chats, and reconnects after a restart or
  when you reopen it.
- **A Claude account per chat:** add other Claude subscription accounts and pick one for each chat, so an office
  chat and a personal chat can run side by side (**Switch Claude Account** in the **…** menu at the top, or **Clawd:
  Switch Claude Account**). **Add account…** offers a **Full login** (`claude auth login` in the account's own
  Claude Code folder, which links chats and settings to `~/.claude`; Remote Control and the usage page work) or a
  **Token** (`claude setup-token`, chatting only, kept in VS Code's secret storage). A chat keeps its account when reopened, and new chats start on the last one picked.
  Chat history stays shared. Plan usage, the plan label and the Log in button follow the chat's account.
- **Fix: each chat listed once everywhere.** Retry, Restore, Edit and compaction save a chat into a new file, and the
  old copies stayed in Claude Code's session folder, so VS Code's Copilot Sessions view (and `claude --resume` for
  unused background-compaction copies) listed one chat many times. Old copies now move to a `.clawd-history`
  subfolder that no list reads; Clawd still finds them for Redo and for the messages before a compaction. History
  search also lists each chat once instead of every copy that matched.
- **Log in from the chat:** when Claude Code's login has expired or is missing, the error card shows a **Log in**
  button. It runs Claude Code's own sign-in (`claude auth login`) in a terminal, and once you're signed in the card
  says so and offers **Retry**. Also in the Command Palette as **Clawd: Log In to Claude**.
- **Hide a chat tab:** **Ctrl+Shift+Alt+H** (or a middle-click on a tab) hides that chat's tab as if it were closed,
  while it keeps running; the shortcut brings hidden tabs back.
- **Fix: "No conversation found".** A chat moved to `.clawd-history` comes back before Clawd resumes it, and saved
  tabs are never moved there.
- **Fix: Open in Editor showed a blank chat** for a chat continued from another folder; the tab now keeps its folder,
  also after a reload.
- **Fix: usage for added accounts** now loads on switching (a 1-token request reads its limits), and the status bar
  click opens one usage card, not one per tab. The usage card's header no longer wraps.

## 1.0.4

- **Fix: Continue in Clawd opens that terminal's chat.** Right-clicking a terminal tab now finds the Claude running
  in that terminal and opens its chat, even when it was started in another folder (after `cd`); the chat keeps
  running in that folder. Before, it opened the newest chat for the workspace, which could be someone else's.
- **Refresh usage any time:** the usage card's refresh button is always there, and fetches your usage once even
  with `clawd.pollUsage` off. Opening the card from the status bar loads the latest numbers too, with a placeholder
  while they load.

## 1.0.3

- **Cleaner `/compact`:** a `/compact` message no longer shows the edit, retry or restore-checkpoint buttons, because
  there is nothing to edit, retry or undo. The "Conversation compacted" notice stays.
- **Fix:** a chat no longer disappears from history after Undo, Restore or a compaction makes a new copy that has
  no message of its own yet. The chat stays listed, and its pin stays put, until you send something in the copy.
- **Usage polling is opt-in:** Clawd no longer asks Anthropic for your plan usage on its own. The status bar and usage
  card update from Claude Code with each reply. Turn on `clawd.pollUsage` to also refresh every 2 minutes, as before.
- **Marketplace ready:** categories, keywords and links for the listing, an updated README (install from the
  Marketplace, every setting, new screenshots), and a smaller package without the README images.
- **Agent Changes view:** files waiting for Keep or Undo now show in their own "Agent Changes" section of the
  Source Control sidebar, with each file's folder and +/− counts, instead of as a "Clawd" repository among your git
  repos. Keep or Undo a file inline, or all of them from the section's title (Undo All asks first).
- **Browser tools switch:** turn Claude's browser tools on or off from the model menu, under Ultracode, instead of in
  Settings. A globe next to the model name shows they're on. It applies to every chat from its next message, and
  turning it back on returns to the window or headless mode you had.
- **Fewer compactions:** chats now compact on their own at 500k tokens instead of 200k. At 200k, the ~30–90k that
  every chat starts with left so little room that long chats compacted every few dozen replies. Change it under
  Settings → Clawd: Auto Compact At.

## 1.0.2

- **Crowned logo:** the Bracket Crab now wears a gold crown with a small gap above its head, and has shaded legs.
  The light bar across the top of the head is gone.
- **Sharper small logo:** the sidebar, tab and status bar icons use a simplified crab with bolder brackets and
  bigger eyes, so it no longer blurs into a blob at 16px.

## 1.0.1

- **New logo:** the Bracket Crab, a pixel crab whose claws are code brackets. It's used for the Marketplace icon,
  the sidebar and tab icon, the status bar and the chat header.

## 1.0.0

Initial release of **Clawd — Agent Sidebar for Claude Code**: a Copilot-style coding agent in VS Code's secondary
sidebar, powered by your local Claude Code CLI and its login.

- **Several chats at once:** tabs, chats in editor tabs, a message queue, and chats that come back after a reload.
- **Context:** the current file and selection, `@` file mentions, files and folders, pasted images, and the `/` menu
  with every Claude Code command and your skills.
- **Controls:** Agent and Plan modes, model and effort pickers, an Ultracode switch for multi-agent work, approval
  policies (Review, Ask, Bypass), a context meter, and plan usage in the status bar.
- **Every step visible:** reads, searches, edits with +/− counts, commands with their output, thinking, todos,
  sub-agents nested under their step, and background tasks that keep running.
- **Review and undo:** Keep or Undo each change in the editor, restore any checkpoint (including changes made by
  commands in a git repo), redo, edit a sent message, retry.
- **History shared with Claude Code:** every chat for the folder, searchable, with rename, delete and pins. Chats show
  up in `claude --resume` and in the Claude Code extension, and the other way round.
- **Browser tools:** Claude can open, read, click, type and take screenshots in its own Chrome, with a live view.
- **Git:** commit messages written from your diff.
