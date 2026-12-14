// Only switch trusted, pre-rendered content. No user HTML or remote data is evaluated.
for (const preview of document.querySelectorAll('[data-preview]')) {
  const tabs = Array.from(preview.querySelectorAll('[data-preview-tab]'));
  const panels = Array.from(preview.querySelectorAll('[data-preview-panel]'));
  const count = preview.querySelector('[data-preview-count]');
  const progress = preview.querySelector('[data-preview-progress]');

  function select(index, focus = false) {
    if (!Number.isInteger(index) || index < 0 || index >= tabs.length || tabs.length !== panels.length) return;
    for (const [position, tab] of tabs.entries()) {
      tab.setAttribute('aria-selected', String(position === index));
      tab.tabIndex = position === index ? 0 : -1;
      panels[position].hidden = position !== index;
    }
    if (count) count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(tabs.length).padStart(2, '0')}`;
    if (progress instanceof HTMLProgressElement) progress.value = index + 1;
    if (focus) tabs[index].focus();
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      const destinations = {
        ArrowDown: (index + 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        ArrowUp: (index - 1 + tabs.length) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      select(destinations[event.key], true);
    });
  }
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const container = button.closest('[data-command]');
    const text = container?.querySelector('code')?.textContent;
    const status = container?.querySelector('[data-copy-status]');
    if (!text || !status || text.length > 10000) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      status.textContent = '命令已复制';
    } catch {
      status.textContent = '请选中下方命令手动复制';
    }
  });
}
