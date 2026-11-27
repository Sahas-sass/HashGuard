// Turns a report into a PDF on the phone and opens the share sheet, so the
// person chooses where it goes (email, a support service, save to files).
// The web preview uses exportReport.web.ts.
//
// The print module returns the PDF as base64 and we write the named file
// ourselves into the app's own cache. (Copying the print module's file
// fails in Expo Go: that folder is outside what the app may read.)
// Our copy is deleted once the share sheet closes.
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { allowLeaving } from './lockGuard';

export async function sharePdf(html: string, fileName: string, dialogTitle: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device');
  const { uri, base64 } = await Print.printToFileAsync({ html, base64: true });
  if (!base64) throw new Error('The PDF could not be created');
  removeQuietly(uri); // the print module's own copy, when we are allowed to

  const named = new File(Paths.cache, fileName.replace(/[^A-Za-z0-9._-]/g, '_'));
  try {
    if (named.exists) named.delete();
    await named.write(base64, { encoding: 'base64' });
    allowLeaving();
    await Sharing.shareAsync(named.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle });
  } finally {
    if (named.exists) named.delete();
  }
}

function removeQuietly(uri: string): void {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // Not ours to delete (Expo Go); the system clears that cache.
  }
}
