import { MonitorCheck } from 'lucide-react';
import Link from 'next/link';
import { relatedTools, toolHref } from '@/lib/tools/registry';
import { TOOL_CATEGORIES, type Tool } from '@/lib/tools/types';
import { ToolCard } from './ToolCard';
import { ToolFrame } from './ToolFrame';
import { ToolRunner } from './ToolRunner';
import { ToolTracker } from './ToolTracker';

/** The layout every tool page shares. */
export function ToolShell({ tool }: { tool: Tool }) {
  return (
    <>
      <div className="wrap tool-page">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link href="/tools">Free tools</Link><span aria-hidden="true">/</span><Link href={`/tools/${tool.category}`}>{TOOL_CATEGORIES[tool.category].name}</Link>
        </nav>
        <div className="tool-title">
          <h1>{tool.name}</h1>
          <ToolTracker id={tool.id} />
          <span className="badge"><MonitorCheck size={18} aria-hidden="true" />Runs in your browser</span>
        </div>
        <p>{tool.description}</p>
        <div className="tool"><ToolFrame><ToolRunner id={tool.id} /></ToolFrame></div>
      </div>
      {/* Ad slot: "tool-below-result". Reserved and empty. Add nothing here without the owner's approval. */}
      <div className="wrap tool-notes">
        <section aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ol>{tool.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
        <section aria-labelledby="faq">
          <h2 id="faq">Questions</h2>
          {tool.faq.map(([question, answer]) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </section>
        <section aria-labelledby="limits">
          <h2 id="limits">Limits and formats</h2>
          <p>{tool.limits}</p>
        </section>
        <section aria-labelledby="related">
          <h2 id="related">Related tools</h2>
          <ul className="tool-cards">{relatedTools(tool).map((other) => <li key={other.id}><ToolCard tool={other} href={toolHref(other)} /></li>)}</ul>
        </section>
      </div>
    </>
  );
}
