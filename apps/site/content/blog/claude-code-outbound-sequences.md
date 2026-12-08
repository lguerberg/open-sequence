---
title: "Build outbound sequences with Claude Code"
h1: "Build your outbound sequences with Claude Code, on an engine you own"
description: "Connect Claude Code or Cursor to an open source sequence engine over MCP. The agent builds the sequence; the engine sends it and stops on replies."
date: 2026-12-07
updated: 2026-12-07
author: Leo Guerberg
tags: [ai-agents, mcp, claude-code, cold-email, sequences]
keyword: "Claude Code cold email"
kind: guide
---

You can build a whole outbound sequence by talking to Claude Code: the steps, the copy, the waits, the branch for people who do not answer. The agent is good at that part. What it should not do is send the email itself, because sending needs things a chat session does not have: a clock that runs while you sleep, a daily cap per mailbox, reply detection, and a guarantee that a retried tool call does not email the same person twice.

This guide connects Claude Code (or Cursor, or Claude Desktop) to OpenSequence, an open source sequence engine with an MCP server. The agent builds the sequence and enrolls the contacts through MCP. The engine sends every step from your reps' own mailboxes and stops the moment someone replies. We build OpenSequence, so read this with that in mind.

## What the agent does and what the engine does

| Claude Code does                                         | The engine does                                              |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| Writes the sequence: steps, copy, waits, branches        | Validates it against a closed schema before it can publish   |
| Picks who to enroll and with which rep                   | Sends each step from that rep's mailbox, under a daily cap   |
| Writes a personal first line per contact, as an attribute | Waits for the contact's business hours, in their time zone   |
| Reads the journey and the analytics, and suggests changes | Threads follow-ups and stops on a reply, bounce or opt-out   |
| Drafts a new version when the copy underperforms          | Keeps running enrollments on the version they started on     |

A sequence in OpenSequence is one JSON document with a fixed vocabulary: node types, named transitions, one duration grammar, no code. That is what makes it safe for an agent to write. A wrong field comes back from validation with its path, and the agent fixes it.

## 1. Run the engine

OpenSequence is one Docker image and a Postgres. The [quickstart](https://docs.opensequence.dev/docs/get-started/quickstart) starts both with `docker compose up -d`, then creates a project, which returns the project's first `admin` key once. In development every provider is a mock, so nothing leaves your machine until you connect a real mailbox.

## 2. Connect Claude Code over MCP

The MCP server ships with the engine as `@opensequence/mcp`. To run it locally next to Claude Code:

```bash
claude mcp add opensequence \
  -e OPENSEQUENCE_URL=http://localhost:8080 \
  -e OPENSEQUENCE_API_KEY=sk_live_… \
  -- npx -y @opensequence/mcp --stdio
```

In Cursor, put the same command in `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "opensequence": {
      "command": "npx",
      "args": ["-y", "@opensequence/mcp", "--stdio"],
      "env": {
        "OPENSEQUENCE_URL": "http://localhost:8080",
        "OPENSEQUENCE_API_KEY": "sk_live_…"
      }
    }
  }
}
```

For a team, run the server once over HTTP and let each person connect with their own key ([MCP server setup](https://github.com/lguerberg/open-sequence/tree/main/packages/mcp)).

**Which key to give the agent.** Keys have scopes. An `admin` key can create and publish sequences and change senders. An `enroll` key can enroll contacts, read journeys and pull analytics, but cannot edit a sequence. Use an admin key while you build with the agent, then give any agent that runs unattended an enroll key. The server checks nothing itself: the API refuses what the key's scope does not allow.

## 3. Ask for the sequence

Tell the agent who you are writing to and what you want to happen. For example:

> Build a sequence called "UK outbound, VP Sales". Email first, from the rep's mailbox. If there is no reply after 2 business days, a follow-up in the same thread. Then a call task for the rep, due the next business day. If the call is not answered, one last email. Stop on a reply or a booked meeting. Send only on weekdays, 08:00 to 18:00 in the contact's time zone.

The agent calls `create_sequence`, writes the definition, runs `validate_sequence_definition`, fixes what comes back, and saves the draft with `save_sequence_draft`. The document it produces looks like this:

```json
{
  "schema_version": 1,
  "entry": "intro",
  "settings": {
    "send_window": { "days": ["mon", "tue", "wed", "thu", "fri"], "from": "08:00", "to": "18:00", "tz": "contact" },
    "jitter": "15m"
  },
  "exit_on": ["reply", "meeting_booked"],
  "nodes": {
    "intro": {
      "type": "outreach", "channel": "email", "action": "send",
      "params": {
        "subject": "Quick question, {{ contact.first_name | \"there\" }}",
        "body": "{{ attrs.first_line }}\n\n…\n\n{{ unsubscribe_url }}"
      },
      "next": { "sent": "wait_2bd" }
    },
    "wait_2bd": { "type": "wait", "params": { "duration": "2bd" }, "next": { "then": "bump" } },
    "bump": {
      "type": "outreach", "channel": "email", "action": "send",
      "params": { "subject": "Re: Quick question", "body": "…\n\n{{ unsubscribe_url }}", "reply_in_thread": true },
      "next": { "sent": "call" }
    },
    "call": {
      "type": "task",
      "params": { "kind": "call", "title": "Call {{ contact.first_name | \"them\" }}", "due": "1bd" },
      "next": { "completed": "done", "no_answer": "last_email" }
    },
    "last_email": {
      "type": "outreach", "channel": "email", "action": "send",
      "params": { "subject": "Re: Quick question", "body": "…\n\n{{ unsubscribe_url }}", "reply_in_thread": true },
      "next": { "sent": "done" }
    },
    "done": { "type": "end", "params": { "label": "Done" } }
  }
}
```

Read the draft before you publish it. The agent can show it with `get_sequence_version`, and the definition is plain enough to review in a pull request if you keep sequences in your repository. When it is right, ask the agent to publish: `publish_sequence_version`. Published versions never change. Edits go into a new draft, and running enrollments stay on the version they started on.

## 4. Enroll contacts

Give the agent the list, from a CSV, your CRM or a data provider, and the rep who sends:

> Enroll these 40 people in "UK outbound, VP Sales" as Max. For each one, write a first line from their LinkedIn headline and store it as `first_line`.

The agent upserts each contact with `upsert_contact`, puts the personal line in the contact's attributes, checks the batch with `preview_enrollment`, and enrolls it with `enroll_contacts`. The preview tells it who would be skipped and why: no email address, already in a sequence, suppressed after an earlier opt-out.

From there the agent is out of the loop. The engine sends the first email inside the send window, waits two business days in each contact's own time zone, threads the follow-up, creates the call task in the rep's list, and exits the enrollment when the contact answers. A crash between a send and the database write does not send twice: every step has an idempotency key and its own Message-ID, and the engine checks the Sent folder before it retries.

## 5. Ask what happened

The next day, ask the agent:

> Who replied to UK outbound, and which step got the replies?

It reads `analytics_summary` and `analytics_nodes` for the counts, and `get_enrollment_journey` for any one contact: every step, the branch it took, the facts it read, every message and signal. Each reply is credited once, to the touch that earned it, so the per-step numbers are usable for deciding what to rewrite. When a step underperforms, the agent drafts `v2` with `create_sequence_version`, and new enrollments get the new copy.

## What this replaces

The sequencing part of Apollo, Outreach, Salesloft or lemlist: multi-step email, SMS, AI calls, call and LinkedIn tasks, reply detection and exits, per-step analytics. Those tools charge per seat, per month, and several now sell an MCP server on top of the seat so an agent can drive them. Here the engine is Apache-2.0 and runs on your own Postgres, so the bill is a container and a database whether 5 people send or 500.

It does not replace a contact database or inbox warm-up. Keep your data provider, on fewer seats if it is Apollo, and let the agent pull lists from it. Our [Apollo alternatives guide](/blog/apollo-alternatives) covers that split, and the [AI SDR guide](/blog/ai-sdr-sequencing-backend) covers running the same setup with an agent that works unattended.

## Limits to know first

- **Mailboxes.** Email goes out over SMTP and replies come in over IMAP, with a password or app password. Gmail and Google Workspace work. Microsoft 365 has turned password sign-in off, so a Microsoft 365 team cannot use it yet.
- **Caps.** Each sender starts at 30 emails a day and 60 seconds between sends. You can raise both per channel, and you should raise them slowly.
- **No UI.** The agent, your CRM or your own tool is the interface. That is the point for a team that already works in Claude Code, and a gap for a team that wants a dashboard.
- **Pre-1.0.** The API is stable in shape, and the changelog lists every change.

Start with the [quickstart](https://docs.opensequence.dev/docs/get-started/quickstart), then point your agent at `docs.opensequence.dev/llms.txt`: it lists every docs page in one file the agent can read.
