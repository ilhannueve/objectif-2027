import { inline } from './Rich';

/** Markdown simple : # titres, - listes, 1. listes numérotées, paragraphes, **gras**, *italique*, liens nus. */
export function Markdown({ text, className }: { text: string; className?: string }) {
  const lines = text.replace(/\r/g, '').split('\n');
  const out: JSX.Element[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];
  const flushPara = () => {
    if (para.length) out.push(<p key={out.length} className="leading-relaxed">{linkify(para.join(' '))}</p>);
    para = [];
  };
  const flushList = () => {
    if (list) {
      const L = list;
      out.push(L.ordered ? <ol key={out.length} className="list-decimal space-y-1 pl-6">{L.items.map((it, i) => <li key={i}>{linkify(it)}</li>)}</ol> : <ul key={out.length} className="list-disc space-y-1 pl-6">{L.items.map((it, i) => <li key={i}>{linkify(it)}</li>)}</ul>);
    }
    list = null;
  };
  for (const raw of lines) {
    const l = raw.trimEnd();
    const h = l.match(/^(#{1,3})\s+(.*)$/);
    const li = l.match(/^\s*[-*•]\s+(.*)$/);
    const oli = l.match(/^\s*\d+[.)]\s+(.*)$/);
    if (h) {
      flushPara();
      flushList();
      const lvl = h[1].length;
      out.push(<div key={out.length} className={lvl === 1 ? 'pt-2 text-xl font-bold' : lvl === 2 ? 'pt-2 text-lg font-bold' : 'pt-1 font-bold'}>{inline(h[2])}</div>);
    } else if (li || oli) {
      flushPara();
      const ordered = !!oli;
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push((li || oli)![1]);
    } else if (!l.trim()) {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(l.trim());
    }
  }
  flushPara();
  flushList();
  return <div className={className ?? 'space-y-3'}>{out}</div>;
}

function linkify(s: string) {
  const parts = s.split(/(https?:\/\/[^\s)]+)/g);
  return parts.map((p, i) => (/^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noreferrer" className="break-all text-[#3d6fb5] underline dark:text-[#8db5ec]">{p}</a> : <span key={i}>{inline(p)}</span>));
}
