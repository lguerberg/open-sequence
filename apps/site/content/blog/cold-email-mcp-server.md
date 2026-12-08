---
title: "Cold email MCP servers, and an open source one"
h1: "Cold email MCP servers: what each one lets your agent do, and an open source option"
description: "Saleshandy, Salesforge, Mailshake, Outreach and Reply.io sell MCP access to their sequencers. What an outbound MCP server needs, and an open source one."
date: 2026-12-07
updated: 2026-12-07
author: Leo Guerberg
tags: [mcp, ai-agents, cold-email, alternatives, open-source]
keyword: "cold email MCP server"
---

A cold email MCP server lets an AI agent, such as Claude Code, Cursor or Claude Desktop, work a sequencing tool directly: create a sequence, add prospects, enroll them, read the replies. Most sequencing vendors shipped one in 2026. They all share one design: the MCP server is a way into the vendor's product, and you still pay for the product's seats underneath it.

This page covers what an MCP server for outbound should let an agent do, what the main vendors say theirs does, and the open source alternative we build, OpenSequence. Read it with that in mind. We only describe other tools from their own published pages, linked below.

## What an outbound MCP server needs

An agent is good at deciding who to contact and writing what to say. It is bad at anything that has to be exact over days: sending at the right hour, never sending twice, noticing a reply that arrived overnight. A useful MCP server keeps those on the engine's side and gives the agent tools for the rest:

- **Build and change sequences**, with validation the agent can read and act on, not only a free-text body.
- **Enroll with a preview.** Before anything sends, the agent should see who would be skipped and why: already in a sequence, opted out, no address.
- **Read outcomes.** Replies, bounces, meetings and per-step results, so the agent can tell what worked.
- **Scoped access.** An agent running unattended should be able to enroll but not rewrite the sequences or the sending accounts.
- **Exits that do not depend on the agent.** A reply must stop the sequence even if no agent is running.

## What the vendors offer

**Saleshandy.** Its [cold email MCP server article](https://www.saleshandy.com/blog/cold-email-mcp-server/) describes support for more than 40 activities across sequences, prospects, sender accounts, replies and analytics.

**Salesforge.** Salesforge publishes [guides for automating cold email from Claude Code](https://www.salesforge.ai/blog/automate-cold-email-claude-code-salesforge-mcp) through its MCP server, where one configuration connects Claude Code to the Forge products as tools, and the agent fills in campaign steps, subject lines and copy.

**Mailshake.** Mailshake has a [guide to connecting an AI assistant to Mailshake over MCP](https://mailshake.com/?p=18395) and running outreach from a chat.

**Outreach, through Workato.** Workato offers a [pre-built Outreach MCP server](https://www.workato.com/product-hub/mcp-monday-outreach-sales-engagement-is-live/) with 12 tools covering prospects, sequence creation and enrollment, with a confirm-before-enroll pattern. It requires Workato's Enterprise MCP plan, on top of Outreach.

**Mixmax.** Mixmax's [MCP server](https://www.mixmax.com/why-mixmax/mcp-server-sdrs/) is aimed at analysis: it gives Claude and ChatGPT access to sequence performance and reply data.

**Reply.io.** Reply.io documents how to [build an AI SDR](https://docs.reply.io/guides/build-an-ai-sdr.md) across MCP, a CLI, Skills and its API.

Instantly, Smartlead and Apollo also offer MCP connections. In every case the sequences, contacts and send history live in the vendor's account, and the seat or plan price stays the same whether a person or an agent drives it.

## The open source option: OpenSequence

OpenSequence is an Apache-2.0 sequence engine you run yourself: one Docker image and a Postgres database you own. Its MCP server, [`@opensequence/mcp`](https://github.com/lguerberg/open-sequence/tree/main/packages/mcp), ships in the same repository and calls the same API your code would. It has 27 tools. The ones an agent uses most:

| Tool                           | What the agent does with it                                                  |
| ------------------------------ | ---------------------------------------------------------------------------- |
| `create_sequence`              | Starts a sequence and its first draft                                        |
| `validate_sequence_definition` | Checks a definition and gets every problem with its path, before saving      |
| `save_sequence_draft`          | Saves the draft                                                              |
| `publish_sequence_version`     | Publishes it; running enrollments keep the version they started on           |
| `upsert_contact`               | Creates or updates a contact by your own id, with attributes such as a first line |
| `preview_enrollment`           | Who would be enrolled, first touch times, who would be skipped and why       |
| `enroll_contacts`              | Enrolls contacts as one sender; `dry_run` sends nothing                      |
| `get_enrollment_journey`       | Every step a contact went through, the branch taken and the facts read       |
| `analytics_nodes`              | Results per step: delivered, skipped by reason, replies, meetings            |

Access is decided by the key, not the server. An `admin` key can build and publish sequences. An `enroll` key, the right default for an agent that runs alone, can upsert contacts, enroll, complete tasks and report events, but cannot edit sequences, senders or settings. The API refuses anything outside the key's scope.

The engine does the exact parts. It sends each email from the rep's own mailbox over SMTP, inside a send window in the contact's time zone, under a daily cap per sender. It threads follow-ups, reads replies over IMAP, and exits the enrollment on a reply, a bounce or an opt-out whether or not an agent is connected. Every step has an idempotency key, so a retried tool call or a crash does not send twice. Texts and AI phone calls go through Allo, and call and LinkedIn steps become tasks for the rep.

Connecting Claude Code takes one command:

```bash
claude mcp add opensequence \
  -e OPENSEQUENCE_URL=https://sequences.example.com \
  -e OPENSEQUENCE_API_KEY=sk_live_… \
  -- npx -y @opensequence/mcp --stdio
```

The [Claude Code guide](/blog/claude-code-outbound-sequences) walks through building, publishing and enrolling a full sequence that way.

## Which to pick

**Stay with your vendor's MCP server** if the team already lives in that tool, wants its inbox, warm-up and lead database, and the seat price is fine. The MCP server adds an agent to a product you already pay for.

**Run your own engine** if the agent is going to do the work the seats paid for, if you want the contacts and send history in your own database, or if you are building sequencing into your own product. You pay for a container and a Postgres, whether 5 people send or 500.

OpenSequence has limits to check first: no contact database and no warm-up, no user interface of its own, and no Microsoft 365 mailboxes yet, because Microsoft has turned off password sign-in for SMTP and IMAP. It is pre-1.0. The [quickstart](https://docs.opensequence.dev/docs/get-started/quickstart) runs it locally on mock providers in a few minutes.
