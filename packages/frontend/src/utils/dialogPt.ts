export const dialogPt = {
  mask: {
    class:
      "fixed inset-0 bg-black/60 z-floating flex items-center justify-center p-6",
  },
  root: {
    class:
      "bg-surface-raised border border-line-subtle rounded flex flex-col overflow-hidden max-h-full",
  },
  header: {
    class:
      "px-6 py-4 border-b border-line-subtle flex items-center justify-between shrink-0",
  },
  title: {
    class: "text-caption font-bold text-fg-strong",
  },
  headerActions: {
    class: "flex items-center",
  },
  closeButton: {
    class:
      "ml-2 text-fg-muted hover:text-fg-strong rounded p-1.5 hover:bg-surface-hover transition-colors cursor-pointer flex items-center justify-center w-7 h-7",
  },
  closeIcon: {
    class: "text-caption",
  },
  content: {
    class: "px-6 py-5 flex flex-col gap-4 overflow-y-auto flex-1",
  },
  footer: {
    class:
      "px-6 py-4 border-t border-line-subtle flex items-center justify-end gap-2 shrink-0",
  },
};
