import JSZip from 'jszip';
import { CONFIG_AND_TEST_FILES, ProjectFile } from './projectConfigFiles.ts';
import { COMPOSE_AURORA_FILES } from './projectComposeAurora.ts';
import { COMPOSE_UI_FILES } from './projectComposeUi.ts';
import { CORE_KOTLIN_FILES } from './projectCoreKotlin.ts';

export type { ProjectFile };

export const KOTLIN_PROJECT_FILES: ProjectFile[] = [
  ...COMPOSE_AURORA_FILES,
  ...COMPOSE_UI_FILES,
  ...CORE_KOTLIN_FILES,
  ...CONFIG_AND_TEST_FILES,
];

export async function downloadKotlinProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('LinkShield-Android');
  if (!root) {
    throw new Error('Could not initialize ZIP archive.');
  }

  for (const file of KOTLIN_PROJECT_FILES) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'LinkShield-Kotlin-Compose.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
