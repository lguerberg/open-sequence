import {
  ClaudeCodeMark,
  ClaudeMark,
  CodexMark,
  CursorMark,
  VsCodeMark,
} from '@/components/ds/agents';
import { CheckGlyph, CopyGlyph } from '@/components/ds/glyphs';
import { Tabs } from '@/components/ds/tabs';
import { MCP_KEY, MCP_URL } from '@/lib/links';

/**
 * How each agent is connected to the MCP server over HTTP: a command for Claude Code, an entry in a
 * config file for the others. The forms are the ones in `packages/mcp/README.md` and in each
 * client's own documentation. `where` is the terminal or the file the text goes in.
 */
const clients: Array<{
  id: string;
  name: string;
  Mark: (p: { className?: string }) => React.JSX.Element;
  where: string;
  code: string;
  note?: string;
}> = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    Mark: ClaudeCodeMark,
    where: 'terminal',
    code: `claude mcp add --transport http opensequence ${MCP_URL} \\
  --header "Authorization: Bearer ${MCP_KEY}"`,
  },
  {
    id: 'codex',
    name: 'Codex',
    Mark: CodexMark,
    where: '~/.codex/config.toml',
    code: `[mcp_servers.opensequence]
url = "${MCP_URL}"
bearer_token_env_var = "OPENSEQUENCE_API_KEY"`,
    note: 'Codex reads the key from the OPENSEQUENCE_API_KEY environment variable.',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    Mark: CursorMark,
    where: '.cursor/mcp.json',
    code: `{
  "mcpServers": {
    "opensequence": {
      "url": "${MCP_URL}",
      "headers": { "Authorization": "Bearer ${MCP_KEY}" }
    }
  }
}`,
  },
  {
    id: 'vscode',
    name: 'VS Code',
    Mark: VsCodeMark,
    where: '.mcp.json',
    code: `{
  "mcpServers": {
    "opensequence": {
      "type": "http",
      "url": "${MCP_URL}",
      "headers": { "Authorization": "Bearer \${OPENSEQUENCE_API_KEY}" }
    }
  }
}`,
    note: 'VS Code reads the key from the OPENSEQUENCE_API_KEY environment variable.',
  },
  {
    id: 'claude-desktop',
    name: 'Claude Desktop',
    Mark: ClaudeMark,
    where: 'claude_desktop_config.json',
    code: `{
  "mcpServers": {
    "opensequence": {
      "command": "npx",
      "args": [
        "-y", "mcp-remote", "${MCP_URL}",
        "--header", "Authorization:\${OPENSEQUENCE_AUTH}"
      ],
      "env": { "OPENSEQUENCE_AUTH": "Bearer ${MCP_KEY}" }
    }
  }
}`,
  },
];

/** The two things a reader replaces, picked out in blue wherever they appear in the code. */
const blanks = [MCP_URL, MCP_KEY];
const split = new RegExp(`(${blanks.join('|')})`);

function Code({ text }: { text: string }) {
  return (
    <pre className="t-code m-0 overflow-x-auto px-5 py-5 break-words whitespace-pre-wrap text-foreground sm:px-6 sm:whitespace-pre">
      <code>
        {text.split(split).map((part, i) =>
          blanks.includes(part) ? (
            <span key={i} className="text-brand">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </code>
    </pre>
  );
}

function Panel({
  id,
  where,
  code,
  note,
}: {
  id: string;
  where: string;
  code: string;
  note?: string;
}) {
  return (
    <div className="overflow-hidden rounded-panel border border-border bg-background">
      <div className="flex items-center justify-between gap-4 border-b border-border bg-surface py-2.5 pr-2.5 pl-5 sm:pl-6">
        <span className="min-w-0 truncate font-mono text-[13px] text-muted-foreground">
          {where}
        </span>
        <button
          type="button"
          data-copy={code}
          data-copy-kind={where === 'terminal' ? 'shell' : 'config'}
          data-agent={id}
          data-location="Connect"
          aria-label={`Copy the ${where === 'terminal' ? 'command' : `entry for ${where}`}`}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-control border border-border bg-background px-3.5 text-[14px] font-medium transition-colors hover:bg-surface-2"
        >
          <CopyGlyph className="copy-idle size-3.5" />
          <CheckGlyph className="copy-done size-3.5 text-brand" strokeWidth={2} />
          Copy
          <span role="status" className="sr-only" />
        </button>
      </div>
      <div>
        <Code text={code} />
        {note ? (
          <p className="px-5 pb-5 text-[14px] text-muted-foreground sm:px-6">{note}</p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Connecting an agent: a tab for each client, and under it the one thing to paste. The tabs are
 * radios, so they work without JavaScript and with the arrow keys.
 */
export function Connect() {
  return (
    <section id="connect" aria-label="Connect your agent">
      <div className="wrap pb-20 text-center sm:pb-28">
        <div
          className="mx-auto mt-10 max-w-[860px] min-w-0 text-left"
          data-reveal
          data-delay={0.12}
        >
          <Tabs
            name="client"
            variant="clients"
            legend="Choose your agent"
            listClassName="justify-start sm:justify-center"
            items={clients.map(({ id, name, Mark, where, code, note }) => ({
              id,
              label: (
                <>
                  <Mark className="size-[18px] shrink-0 text-foreground" />
                  {name}
                </>
              ),
              panel: <Panel id={id} where={where} code={code} note={note} />,
            }))}
          />
          <p className="mt-4 text-center text-[14px] text-muted-foreground">
            The address and the key come with your workspace. On your own server, the address is
            wherever you run the MCP server.
          </p>
        </div>
      </div>
    </section>
  );
}
