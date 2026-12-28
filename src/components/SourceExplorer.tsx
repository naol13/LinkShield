import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { KOTLIN_PROJECT_FILES, ProjectFile } from '../export/kotlinProject.ts';

interface SourceExplorerProps {
  onDownloadZip: () => void;
  isExporting: boolean;
}

type GroupFilter = 'All' | ProjectFile['group'];

const GROUPS: GroupFilter[] = [
  'All',
  'Theme & UI',
  'Scanner Engine',
  'Database',
  'Configuration',
  'Unit Tests',
];

export function SourceExplorer({ onDownloadZip, isExporting }: SourceExplorerProps) {
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('All');
  const [selectedPath, setSelectedPath] = useState<string>(KOTLIN_PROJECT_FILES[0].path);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const visibleFiles = useMemo(() => {
    if (groupFilter === 'All') {
      return KOTLIN_PROJECT_FILES;
    }
    return KOTLIN_PROJECT_FILES.filter((file) => file.group === groupFilter);
  }, [groupFilter]);

  const activeFile = useMemo(() => {
    return (
      visibleFiles.find((file) => file.path === selectedPath) ??
      KOTLIN_PROJECT_FILES.find((file) => file.path === selectedPath) ??
      KOTLIN_PROJECT_FILES[0]
    );
  }, [selectedPath, visibleFiles]);

  const handleGroupChange = (group: GroupFilter) => {
    setGroupFilter(group);
    const nextList =
      group === 'All'
        ? KOTLIN_PROJECT_FILES
        : KOTLIN_PROJECT_FILES.filter((file) => file.group === group);
    if (nextList.length > 0 && !nextList.some((f) => f.path === selectedPath)) {
      setSelectedPath(nextList[0].path);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const lines = activeFile.content.split('\n');

  return (
    <section id="kotlin-source" className="scroll-mt-20 border-t border-white/8 py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#56D4CC]">Android Studio Export</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              Complete Kotlin &amp; Jetpack Compose Source
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#9AB5C6]">
              Browse every file in the generated Android project—Compose Material 3 screens, Canvas radial gauge, offline heuristic engine, SQLiteOpenHelper database, zero-permission manifest, and JUnit tests.
            </p>
          </div>

          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#149E95] to-[#22C1B8] px-5 text-sm font-semibold text-[#031319] transition-transform hover:brightness-105 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>{isExporting ? 'Preparing ZIP...' : 'Download Android Project (.zip)'}</span>
          </button>
        </div>

        {/* Filter segmented control */}
        <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#071524] p-1">
          {GROUPS.map((group) => {
            const active = groupFilter === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => handleGroupChange(group)}
                className={`h-9 rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#123247] text-white'
                    : 'text-[#8BA8BA] hover:bg-white/5 hover:text-[#D5EAF1]'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        {/* IDE Viewer */}
        <div className="mt-4 grid overflow-hidden rounded-2xl border border-[#8AB8C9]/15 bg-[#061220] lg:grid-cols-[290px_1fr]">
          {/* File list */}
          <div className="custom-scroll max-h-[300px] overflow-y-auto border-b border-white/8 bg-[#050F1C] p-2.5 lg:max-h-[540px] lg:border-b-0 lg:border-r">
            {visibleFiles.map((file) => {
              const selected = file.path === activeFile.path;
              const shortName = file.path.split('/').pop() || file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? 'bg-[#102B40] text-white'
                      : 'text-[#92AFC0] hover:bg-white/5 hover:text-[#E1F1F7]'
                  }`}
                >
                  <FileCode2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      selected ? 'text-[#22C1B8]' : 'text-[#5A7B8F]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs font-medium">{shortName}</div>
                    <div className="mt-0.5 truncate text-[11px] text-[#668598]">{file.group}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Code Pane */}
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-[#08192A] px-4 py-3">
              <div className="min-w-0">
                <div className="truncate font-mono text-xs font-medium text-white">
                  {activeFile.path}
                </div>
                <p className="mt-0.5 text-[11px] text-[#84A2B5]">{activeFile.description}</p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#8AB8C9]/20 bg-[#0F263B] px-3 text-xs font-medium text-[#D6ECF2] transition-colors hover:bg-[#16344F] whitespace-nowrap"
              >
                {copiedPath === activeFile.path ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
            </div>

            <div className="custom-scroll max-h-[470px] overflow-auto bg-[#040D18] p-4">
              <pre className="font-mono text-[12px] leading-[1.65] text-[#D7E9F2]">
                {lines.map((line, idx) => (
                  <div key={idx} className="flex">
                    <span className="mr-4 inline-block w-8 shrink-0 select-none text-right text-[#486577] tabular-nums">
                      {idx + 1}
                    </span>
                    <code className="whitespace-pre">{line || ' '}</code>
                  </div>
                ))}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
