import { File, Paths } from 'expo-file-system';

// Caller supplies only the fixed synthetic fixture or generated sample report.
export function saveSampleFile(name: 'myops-sample-statement.csv' | 'myops-sample-report.csv' | 'myops-sample-rental.txt' | 'myops-sample-rental.png' | 'myops-sample-rental.pdf' | 'myops-sample-rental.jpg', content: string | Uint8Array) {
  const file = new File(Paths.document, name);
  if (!file.exists) file.create();
  file.write(content);
}
