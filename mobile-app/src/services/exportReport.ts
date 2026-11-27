// Turns a report into a PDF on the phone and opens the share sheet, so the
// person chooses where it goes (email, a support service, save to files).
// The PDF is written to the app's cache and deleted after sharing.
// The web preview uses exportReport.web.ts.
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export async function sharePdf(html: string, fileName: string, dialogTitle: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html });
  const printed = new File(uri);
  const named = new File(Paths.cache, fileName.replace(/[^A-Za-z0-9._-]/g, '_'));
  try {
    if (named.exists) named.delete();
    printed.copySync(named);
    printed.delete();
    if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device');
    await Sharing.shareAsync(named.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle });
  } finally {
    // Leave no copy behind once the share sheet has closed.
    if (printed.exists) printed.delete();
    if (named.exists) named.delete();
  }
}
