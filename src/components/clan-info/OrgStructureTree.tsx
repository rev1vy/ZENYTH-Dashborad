import { useState } from 'react';
import { ArrowUpRight, GraduationCap, Shield, ShieldCheck, Swords, Users } from 'lucide-react';
import { ORG_STRUCTURE_NODES, type OrgStructureNode } from '../../lib/community-logic';
import type { RouteId } from '../../types/zenyth';

interface OrgStructureTreeProps {
  onNavigate: (route: RouteId) => void;
}

function getNodeIcon(id: string) {
  switch (id) {
    case 'command-leadership':
      return Shield;
    case 'competitive-circuit':
      return Swords;
    case 'zenyth-academy':
      return GraduationCap;
    case 'provost-directorate':
      return ShieldCheck;
    default:
      return Users;
  }
}

export function OrgStructureTree({ onNavigate }: OrgStructureTreeProps) {
  const [selectedId, setSelectedId] = useState<string>('command-leadership');

  const apexNode = ORG_STRUCTURE_NODES.find((n) => n.tier === 'apex')!;
  const pillarNodes = ORG_STRUCTURE_NODES.filter((n) => n.tier === 'pillar');
  const foundationNode = ORG_STRUCTURE_NODES.find((n) => n.tier === 'foundation')!;

  const selectedNode: OrgStructureNode =
    ORG_STRUCTURE_NODES.find((n) => n.id === selectedId) ?? apexNode;

  const renderNodeButton = (node: OrgStructureNode, centered = false) => {
    const Icon = getNodeIcon(node.id);
    const active = selectedNode.id === node.id;

    return (
      <button
        key={node.id}
        type="button"
        data-testid={`org-node-${node.id}`}
        aria-pressed={active}
        onClick={() => setSelectedId(node.id)}
        className={`rounded-[24px] px-5 py-3.5 text-left transition-all duration-200 cursor-pointer flex items-center gap-3.5 active:scale-[0.985] ${
          centered ? 'w-full sm:w-auto sm:min-w-[300px]' : 'w-full'
        } ${active ? '' : 'z-capsule z-capsule-interactive'}`}
        style={
          active
            ? {
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
                boxShadow: '0 14px 32px -16px rgba(0, 0, 0, 0.5)',
              }
            : undefined
        }
      >
        <span
          className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0"
          style={
            active
              ? { backgroundColor: 'rgba(128,128,128,0.18)' }
              : { backgroundColor: 'var(--z-capsule-well)' }
          }
        >
          <Icon className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <p className="text-[14.5px] font-semibold tracking-[-0.02em] leading-snug truncate">
            {node.title}
          </p>
          <p
            className={`text-[12px] truncate mt-0.5 ${
              active ? 'opacity-75' : 'text-[var(--z-text-muted)]'
            }`}
          >
            {node.subtitle}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div data-testid="clan-org-structure" className="space-y-6">
      {/* Interactive Visual Hierarchy */}
      <div className="z-overview-surface rounded-[34px] p-6 sm:p-8">
        <div className="flex flex-col items-center">
          {/* Tier 1: Command Leadership */}
          <div className="w-full flex justify-center">
            {renderNodeButton(apexNode, true)}
          </div>

          {/* Subtle Connecting Stem + Horizontal Branch Rail (Desktop) */}
          <div aria-hidden="true" className="w-full max-w-[780px] flex flex-col items-center">
            <div className="w-px h-6 bg-[var(--z-border-strong)] opacity-70" />
            <div className="hidden md:block w-[68%] h-px bg-[var(--z-border-strong)] opacity-70" />
            <div className="hidden md:grid grid-cols-3 w-full">
              <div className="flex justify-center">
                <div className="w-px h-5 bg-[var(--z-border-strong)] opacity-70" />
              </div>
              <div className="flex justify-center">
                <div className="w-px h-5 bg-[var(--z-border-strong)] opacity-70" />
              </div>
              <div className="flex justify-center">
                <div className="w-px h-5 bg-[var(--z-border-strong)] opacity-70" />
              </div>
            </div>
          </div>

          {/* Tier 2: Three Core Pillars */}
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {pillarNodes.map((node) => renderNodeButton(node))}
          </div>

          {/* Subtle Converging Connector to Roster */}
          <div aria-hidden="true" className="w-full max-w-[780px] flex flex-col items-center">
            <div className="hidden md:grid grid-cols-3 w-full">
              <div className="flex justify-center">
                <div className="w-px h-5 bg-[var(--z-border-strong)] opacity-70" />
              </div>
              <div className="flex justify-center">
                <div className="w-px h-5 bg-[var(--z-border-strong)] opacity-70" />
              </div>
              <div className="flex justify-center">
                <div className="w-px h-5 bg-[var(--z-border-strong)] opacity-70" />
              </div>
            </div>
            <div className="hidden md:block w-[68%] h-px bg-[var(--z-border-strong)] opacity-70" />
            <div className="w-px h-6 bg-[var(--z-border-strong)] opacity-70" />
          </div>

          {/* Tier 3: Verified Member Roster */}
          <div className="w-full flex justify-center">
            {renderNodeButton(foundationNode, true)}
          </div>
        </div>
      </div>

      {/* Smoothly Expanding Selected Node Detail Surface */}
      <div
        key={selectedNode.id}
        data-testid="org-node-detail"
        className="z-capsule rounded-[30px] p-6 sm:p-7 space-y-5 zenyth-page-enter"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[12px] text-[var(--z-text-muted)]">
              {selectedNode.subtitle}
            </p>
            <h2 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.03em] text-[var(--z-text)] leading-tight">
              {selectedNode.title}
            </h2>
            <p className="text-[14.5px] text-[var(--z-text-secondary)] leading-[1.6] pt-1">
              {selectedNode.summary}
            </p>
          </div>

          {selectedNode.route && selectedNode.routeLabel && (
            <button
              type="button"
              onClick={() => onNavigate(selectedNode.route!)}
              className="z-capsule z-capsule-interactive self-start h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--z-text)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{selectedNode.routeLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" aria-hidden="true" />
            </button>
          )}
        </div>

        <ul className="space-y-2.5 pt-3 border-t border-[var(--z-border)]">
          {selectedNode.responsibilities.map((line) => (
            <li
              key={line}
              className="flex items-start gap-3 text-[13.5px] text-[var(--z-text-secondary)] leading-relaxed"
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[var(--z-text-muted)] mt-2 shrink-0"
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        {selectedNode.publicNote && (
          <p className="text-[12.5px] text-[var(--z-text-muted)] pt-3 border-t border-[var(--z-border)] leading-relaxed">
            {selectedNode.publicNote}
          </p>
        )}
      </div>
    </div>
  );
}
