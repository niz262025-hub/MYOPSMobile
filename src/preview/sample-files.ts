import { File, Paths } from 'expo-file-system';

// Caller supplies only the fixed synthetic fixture or generated sample report.
export function saveSampleFile(name: 'myops-sample-statement.csv' | 'myops-sample-rental.txt', content: string) {
  const file = new File(Paths.document, name);
  if (!file.exists) file.create();
  file.write(content);
}
