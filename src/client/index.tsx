import React from 'react';
import { injectTougujiStyles } from './styles';
import { TougujiPanel } from './TougujiPanel';

export const name = 'dsh-touguji';
export const inject = ['slots'];

const PANEL_ID = 'dsh-touguji';
const TAB_ID = 'touguji-tab';
const TAB_KIND = 'touguji-panel';

interface SidebarRightTabsService {
  register?: (def: {
    id: string;
    kind: string;
    title: () => string;
  }) => unknown;
}

interface LayoutService {
  selectPanel?: (id: string | null) => void;
}

interface SidebarRightService {
  openTab?: (kind: string) => void;
}

interface SlotDescriptor {
  name: string;
  id?: string;
  key?: string;
  order?: number;
  label?: string | (() => string);
}

type SlotComponent = (props?: Record<string, unknown>) => React.ReactElement | null;

interface SlotsService {
  inject?: (slotName: string, factory: () => unknown) => unknown;
  register?: (descriptor: SlotDescriptor, component: SlotComponent) => unknown;
}

interface DshClientContext {
  slots?: SlotsService;
  get?: <T = unknown>(serviceName: string) => T | undefined;
  inject?: (deps: string[], callback: (scoped: DshClientContext) => void) => unknown;
  layout?: LayoutService;
  sidebarRight?: SidebarRightService;
  sidebarRightTabs?: SidebarRightTabsService;
}

function TougujiIcon({ size = 16 }: { size?: number }): React.ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 4 3 5-6" />
    </svg>
  );
}

function TougujiHeaderButton({ onOpen }: { onOpen: () => void }): React.ReactElement {
  return (
    <button
      type="button"
      className="tgj-header-btn"
      onClick={onOpen}
      title="打开投股基投资账本面板"
    >
      <TougujiIcon size={13} />
      <span>投股基</span>
    </button>
  );
}

function registerSlot(
  slots: SlotsService | undefined,
  descriptor: SlotDescriptor,
  component: SlotComponent,
): void {
  if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
    return;
  }
  try {
    slots.inject(descriptor.name, () => slots.register!(descriptor, component));
  } catch {
    // Ignore optional slot mismatches across DSH versions
  }
}

export function apply(ctx: DshClientContext): void {
  injectTougujiStyles();

  let layoutRef: LayoutService | undefined = (() => {
    try {
      return ctx.get?.<LayoutService>('layout') ?? ctx.layout;
    } catch {
      return ctx.layout;
    }
  })();

  let sidebarRightRef: SidebarRightService | undefined = (() => {
    try {
      return ctx.get?.<SidebarRightService>('sidebarRight') ?? ctx.sidebarRight;
    } catch {
      return ctx.sidebarRight;
    }
  })();

  if (typeof ctx.inject === 'function') {
    try {
      ctx.inject(['layout'], (scoped) => {
        layoutRef = scoped.layout ?? scoped.get?.<LayoutService>('layout') ?? layoutRef;
      });
    } catch {
      // Optional layout service
    }
  }

  const returnToChat = () => {
    try {
      const layout = layoutRef ?? ctx.get?.<LayoutService>('layout') ?? ctx.layout;
      layout?.selectPanel?.(null);
    } catch {
      // Ignore if layout unavailable
    }
    try {
      const sidebar = sidebarRightRef ?? ctx.get?.<SidebarRightService>('sidebarRight') ?? ctx.sidebarRight;
      sidebar?.openTab?.(TAB_KIND);
    } catch {
      // Ignore if sidebar unavailable
    }
  };

  // 1. Primary left sidebar navigation item + full-width main panel view
  registerSlot(
    ctx.slots,
    {
      name: 'sidebar.panellist',
      id: PANEL_ID,
      order: 5,
      label: () => '投股基',
    },
    (ownerProps = {}) => {
      const size = typeof ownerProps.size === 'number' ? ownerProps.size : 16;
      return <TougujiIcon size={size} />;
    },
  );

  registerSlot(
    ctx.slots,
    {
      name: 'main',
      key: PANEL_ID,
    },
    (ownerProps = {}) => {
      const sessionId =
        typeof ownerProps.sessionId === 'string' && ownerProps.sessionId.trim()
          ? ownerProps.sessionId
          : undefined;
      return (
        <div className="tgj-main-host">
          <TougujiPanel sessionId={sessionId} onReturnToChat={returnToChat} />
        </div>
      );
    },
  );

  // 2. Secondary in-session entry: right sidebar tab + header button (lazy, non-blocking)
  const attachSidebarRight = (scoped: DshClientContext) => {
    sidebarRightRef = scoped.sidebarRight ?? sidebarRightRef;
    try {
      scoped.sidebarRightTabs?.register?.({
        id: TAB_ID,
        kind: TAB_KIND,
        title: () => '投股基',
      });
    } catch {
      // ignore if tab registry differs
    }

    const slots = scoped.slots ?? ctx.slots;

    registerSlot(
      slots,
      {
        name: 'conversation.session.header.actions',
        id: 'touguji-entry',
        order: 55,
      },
      () => (
        <TougujiHeaderButton
          onOpen={() => {
            try {
              scoped.sidebarRight?.openTab?.(TAB_KIND);
            } catch {
              // ignore if sidebar unavailable
            }
          }}
        />
      ),
    );

    registerSlot(
      slots,
      {
        name: 'sidebar.right.pane.tab',
        key: TAB_ID,
      },
      (ownerProps = {}) => {
        const sessionId =
          typeof ownerProps.sessionId === 'string' && ownerProps.sessionId.trim()
            ? ownerProps.sessionId
            : undefined;
        return <TougujiPanel sessionId={sessionId} />;
      },
    );
  };

  if (typeof ctx.inject === 'function') {
    try {
      ctx.inject(['sidebarRight', 'sidebarRightTabs'], attachSidebarRight);
    } catch {
      // Keep primary left-sidebar panel working even if right-sidebar services are absent
    }
  } else if (ctx.sidebarRight || ctx.sidebarRightTabs) {
    attachSidebarRight(ctx);
  }
}
