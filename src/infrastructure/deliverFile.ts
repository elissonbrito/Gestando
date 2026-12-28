/** iPadOS se apresenta como Mac; a tela de toque é o que o diferencia. */
const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export const canShareFile = (file: File) => typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

export async function shareFile(file: File): Promise<void> {
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if ((error as Error).name !== 'AbortError') throw error; // fechar a folha não é erro
  }
}

export function downloadFile(file: File, url: string) {
  const link = Object.assign(document.createElement('a'), { href: url, download: file.name });
  document.body.append(link);
  link.click();
  link.remove();
}

/**
 * No iPhone/iPad (sobretudo com o app instalado) o download direto não é confiável:
 * lá abrimos a folha do sistema, que tem "Salvar em Arquivos". Nos demais, baixa.
 */
export async function deliverFile(file: File, url: string): Promise<void> {
  if (isIos() && canShareFile(file)) {
    try {
      return await shareFile(file);
    } catch {
      /* compartilhamento recusado: tenta o download */
    }
  }
  downloadFile(file, url);
}
