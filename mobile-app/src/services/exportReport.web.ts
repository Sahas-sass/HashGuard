// Web preview: print the report itself from a hidden frame, so the browser's
// print dialog can "Save as PDF". (expo-print on web would print the app page.)
export async function sharePdf(html: string, _fileName: string, _dialogTitle: string): Promise<void> {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.setAttribute('data-hashguard-report', 'true');
  Object.assign(frame.style, { position: 'fixed', width: '0', height: '0', border: '0', right: '0', bottom: '0' });
  frame.srcdoc = html;
  document.body.appendChild(frame);
  await new Promise<void>((resolve) => frame.addEventListener('load', () => resolve(), { once: true }));
  frame.contentWindow?.focus();
  frame.contentWindow?.print();
  // Remove after the dialog closes (print() blocks in most browsers).
  setTimeout(() => frame.remove(), 60_000);
}
