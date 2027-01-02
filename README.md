# AI Academy

[Open the academy](https://moses-academy-web.pages.dev/) · [Projects](https://moses-academy-web.pages.dev/#projects) · [Customize](https://moses-academy-web.pages.dev/#customize) · [Courses](https://moses-academy-web.pages.dev/#plan)

A browser-based learning workspace with specialist tutors, course plans and three-seat roundtables.

## Using the workspace

- Start a chat from the sidebar. Attach TXT or Markdown using the composer’s plus button.
- Open Customize to connect model APIs, Streamable HTTP MCP servers, software links or meeting rooms. Supported model protocols are Responses, Chat Completions, Anthropic, Gemini, Dify Chatflow and Ollama. Model tests and roundtable requests may incur provider charges. Endpoints must allow browser cross-origin requests.
- Open Customize → GitHub to browse public repository folders and attach a selected UTF-8 text file up to 200 KB. This is read-only access without a GitHub account. Private repository OAuth requires an academy-owned GitHub App and is not configured.
- Open Customize → Skills to upload a text instruction file. Enable it to include its content in subsequent requests. Plugins provides local academy teaching presets that install enabled instructions. These are academy presets, not the Anthropic plugin marketplace or executable packages.
- Open Projects to collect goals and material, then start a chat with that context.
- Open Settings from the top-right button or bottom-left account menu. General provides language and Enter-key preferences. Appearance provides persistent theme and font choices. Profile preferences are included in requests.
- Teachers & knowledge creates a separate material list for every new tutor. Import text, inspect notes and remove material there. Roundtable seats allow independent tutor and model selection.
- Data & privacy can export local academy records or clear conversations. Storing model answers as unverified teaching notes is opt-in.
- Original course plans use the same browser storage keys as earlier releases. Course files can be separately exported and restored in Courses.

## Storage and access

Settings, course records, tutors, skills and projects are stored in this browser. This release has no cloud account system or cross-device sync. Browser data should be exported before clearing site storage.

Model and MCP credentials remain in page memory and are excluded from backups. Software links must not contain long-lived credentials.

The optional personal desktop edition runs with python server.py at http://127.0.0.1:8766/. It supports the locally signed-in Codex CLI through a loopback-only endpoint. Do not forward this port. The public deployment does not contain that execution channel.

## Build

Prebuilt public assets are committed. To edit the interface, run npm install and npm run build inside ui, then node cloudflare/build.mjs from the repository root. Model protocol checks run with node ui/check.mjs and use mock responses.

Serve the public edition with python public_server.py. Build Cloudflare Pages from cloudflare/site and copy cloudflare/worker.js into the deployment folder as _worker.js.

## Design references

The layout is informed by Claude’s public interface, its official appearance and connector documentation, and the user-provided workspace screenshots. The independent product name is AI Academy. Source links and implementation boundaries are recorded in the local design archive. Anthropic’s private services, account entitlements, private fonts and marketplace are not included.

English and Chinese cover the new workspace components. The existing language list offers additional languages with English fallback for new, untranslated controls. Original course and news components retain some legacy translation behavior.

Previous source is recoverable from Git history, including commit d40aa60 before this redesign.
