import React from 'react';
import { Category, Project, ProjectDisplaySize } from '../types';
import { CompositionMode, ProjectCard } from './ProjectCard';
import { RevealBlock } from './MotionPrimitives';

interface EditorialProjectGridProps {
  projects: Project[];
  categoryMap: Map<string, Category>;
  onQuickPreview?: (project: Project) => void;
  defaultRhythm?: ProjectDisplaySize[];
}

type BuiltRow =
  | {
      type: 'spread';
      key: string;
      project: Project;
      index: number;
      layoutSize: ProjectDisplaySize;
      mode: CompositionMode;
    }
  | {
      type: 'pair';
      key: string;
      ratioClass: 'ratio-a' | 'ratio-b';
      items: Array<{ project: Project; index: number; layoutSize: ProjectDisplaySize }>;
    };

export const EditorialProjectGrid: React.FC<EditorialProjectGridProps> = ({
  projects,
  categoryMap,
  onQuickPreview,
  defaultRhythm = ['featured-large', 'vertical-tall', 'compact', 'horizontal-wide', 'vertical-tall', 'compact']
}) => {
  const rows = React.useMemo<BuiltRow[]>(() => {
    const resolved = projects.map((project, index) => {
      const size: ProjectDisplaySize =
        project.displaySize && project.displaySize !== 'auto'
          ? project.displaySize
          : defaultRhythm[index % defaultRhythm.length];
      return { project, index, size };
    });

    const out: BuiltRow[] = [];
    let pendingPair: Array<{ project: Project; index: number; layoutSize: ProjectDisplaySize }> = [];
    let spreadCount = 0;
    let pairCount = 0;

    const flushPendingAsSpread = () => {
      if (pendingPair.length === 1) {
        const solo = pendingPair[0];
        out.push({
          type: 'spread',
          key: `spread-${solo.project.id}`,
          project: solo.project,
          index: solo.index,
          layoutSize: solo.layoutSize,
          mode: spreadCount % 2 === 1 ? 'spread-reversed' : 'spread-editorial'
        });
        spreadCount += 1;
        pendingPair = [];
      }
    };

    for (const item of resolved) {
      const isWide = item.size === 'featured-large' || item.size === 'horizontal-wide';
      if (isWide) {
        flushPendingAsSpread();
        out.push({
          type: 'spread',
          key: `spread-${item.project.id}`,
          project: item.project,
          index: item.index,
          layoutSize: item.size,
          mode:
            item.size === 'horizontal-wide' || spreadCount % 2 === 1
              ? 'spread-reversed'
              : 'spread-editorial'
        });
        spreadCount += 1;
      } else {
        pendingPair.push({
          project: item.project,
          index: item.index,
          layoutSize: item.size
        });
        if (pendingPair.length === 2) {
          out.push({
            type: 'pair',
            key: `pair-${pendingPair[0].project.id}-${pendingPair[1].project.id}`,
            ratioClass: pairCount % 2 === 0 ? 'ratio-a' : 'ratio-b',
            items: pendingPair
          });
          pairCount += 1;
          pendingPair = [];
        }
      }
    }

    flushPendingAsSpread();
    return out;
  }, [projects, defaultRhythm]);

  return (
    <div className="ed-editorial-stack">
      {rows.map((row) =>
        row.type === 'spread' ? (
          <RevealBlock key={row.key}>
            <ProjectCard
              project={row.project}
              category={categoryMap.get(row.project.categoryId)}
              layoutSize={row.layoutSize}
              compositionMode={row.mode}
              indexNumber={row.index}
              onQuickPreview={onQuickPreview}
              showExcerpt
            />
          </RevealBlock>
        ) : (
          <div key={row.key} className={`ed-editorial-pair ${row.ratioClass}`}>
            {row.items.map((entry, idx) => (
              <RevealBlock key={entry.project.id} delay={idx * 0.08}>
                <ProjectCard
                  project={entry.project}
                  category={categoryMap.get(entry.project.categoryId)}
                  layoutSize={entry.layoutSize}
                  compositionMode="card"
                  indexNumber={entry.index}
                  onQuickPreview={onQuickPreview}
                  showExcerpt
                />
              </RevealBlock>
            ))}
          </div>
        )
      )}
    </div>
  );
};
