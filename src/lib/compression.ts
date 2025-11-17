/**
 * Sistema de compresión de datos
 * Reduce transferencia de datos en Firebase Hosting
 */

/**
 * Comprimir string usando LZ-based compression
 */
export function compressString(str: string): string {
  try {
    // Convertir a base64 después de comprimir con algoritmo simple
    const compressed = simpleCompress(str);
    return btoa(compressed);
  } catch (error) {
    console.error('Error compressing string:', error);
    return str;
  }
}

/**
 * Descomprimir string
 */
export function decompressString(compressed: string): string {
  try {
    const decoded = atob(compressed);
    return simpleDecompress(decoded);
  } catch (error) {
    console.error('Error decompressing string:', error);
    return compressed;
  }
}

/**
 * Algoritmo de compresión simple (RLE + Dictionary)
 */
function simpleCompress(str: string): string {
  // Paso 1: Run-Length Encoding para caracteres repetidos
  let rle = str.replace(/(.)\1{2,}/g, (match, char) => {
    return `~${char}${match.length}~`;
  });

  // Paso 2: Reemplazar strings comunes
  const commonPatterns: [RegExp, string][] = [
    [/"([^"]+)":/g, '①$1②'], // Keys JSON
    [/,"([^"]+)"/g, '③$1④'], // Values JSON
    [/\s+/g, '⑤'], // Espacios múltiples
    [/true/g, '⑥'],
    [/false/g, '⑦'],
    [/null/g, '⑧'],
  ];

  for (const [pattern, replacement] of commonPatterns) {
    rle = rle.replace(pattern, replacement);
  }

  return rle;
}

/**
 * Descomprimir
 */
function simpleDecompress(compressed: string): string {
  // Paso 1: Restaurar patterns comunes
  const commonPatterns: [RegExp, string][] = [
    [/①([^②]+)②/g, '"$1":'],
    [/③([^④]+)④/g, ',"$1"'],
    [/⑤/g, ' '],
    [/⑥/g, 'true'],
    [/⑦/g, 'false'],
    [/⑧/g, 'null'],
  ];

  let result = compressed;
  for (const [pattern, replacement] of commonPatterns) {
    result = result.replace(pattern, replacement);
  }

  // Paso 2: Descomprimir RLE
  result = result.replace(/~(.)(\d+)~/g, (_, char, count) => {
    return char.repeat(parseInt(count));
  });

  return result;
}

/**
 * Comprimir objeto JSON
 */
export function compressJSON<T>(obj: T): string {
  const json = JSON.stringify(obj);
  return compressString(json);
}

/**
 * Descomprimir objeto JSON
 */
export function decompressJSON<T>(compressed: string): T {
  const json = decompressString(compressed);
  return JSON.parse(json);
}

/**
 * Calcular tamaño de string en bytes
 */
export function getStringSize(str: string): number {
  return new Blob([str]).size;
}

/**
 * Calcular tamaño de objeto en bytes
 */
export function getObjectSize(obj: any): number {
  return getStringSize(JSON.stringify(obj));
}

/**
 * Comparar tamaños antes/después de compresión
 */
export function getCompressionStats(original: string, compressed: string) {
  const originalSize = getStringSize(original);
  const compressedSize = getStringSize(compressed);
  const savedBytes = originalSize - compressedSize;
  const savedPercent = ((savedBytes / originalSize) * 100).toFixed(2);

  return {
    originalSize,
    compressedSize,
    savedBytes,
    savedPercent: parseFloat(savedPercent),
  };
}

/**
 * Middleware para comprimir automáticamente datos grandes
 */
export function autoCompress<T>(data: T, threshold: number = 1024): { data: string | T; compressed: boolean } {
  const dataString = JSON.stringify(data);
  const size = getStringSize(dataString);

  if (size > threshold) {
    console.log(`📦 [Compression] Data size ${size} bytes > threshold ${threshold} bytes, compressing...`);
    const compressed = compressString(dataString);
    const stats = getCompressionStats(dataString, compressed);
    console.log(`📦 [Compression] Saved ${stats.savedPercent}% (${stats.savedBytes} bytes)`);
    return { data: compressed, compressed: true };
  }

  return { data, compressed: false };
}

/**
 * Middleware para descomprimir automáticamente
 */
export function autoDecompress<T>(data: string | T, wasCompressed: boolean): T {
  if (wasCompressed && typeof data === 'string') {
    const decompressed = decompressString(data);
    return JSON.parse(decompressed);
  }

  return data as T;
}

/**
 * Chunking para datos muy grandes
 * Divide en múltiples documentos pequeños si excede límite
 */
export function chunkData<T>(
  data: T[],
  maxChunkSize: number = 500 * 1024 // 500KB por chunk
): string[] {
  const chunks: string[] = [];
  let currentChunk: T[] = [];
  let currentSize = 0;

  for (const item of data) {
    const itemSize = getObjectSize(item);

    if (currentSize + itemSize > maxChunkSize && currentChunk.length > 0) {
      // Guardar chunk actual
      chunks.push(JSON.stringify(currentChunk));
      currentChunk = [item];
      currentSize = itemSize;
    } else {
      currentChunk.push(item);
      currentSize += itemSize;
    }
  }

  // Guardar último chunk
  if (currentChunk.length > 0) {
    chunks.push(JSON.stringify(currentChunk));
  }

  console.log(`📦 [Chunking] Split into ${chunks.length} chunks (max ${maxChunkSize} bytes each)`);

  return chunks;
}

/**
 * Reconstruir datos desde chunks
 */
export function unchunkData<T>(chunks: string[]): T[] {
  const result: T[] = [];

  for (const chunk of chunks) {
    const parsed = JSON.parse(chunk) as T[];
    result.push(...parsed);
  }

  console.log(`📦 [Unchunking] Reconstructed ${result.length} items from ${chunks.length} chunks`);

  return result;
}

/**
 * Comprimir y chunkear para almacenamiento óptimo
 */
export function prepareForStorage<T>(
  data: T[],
  options: {
    compress?: boolean;
    maxChunkSize?: number;
  } = {}
): { chunks: string[]; metadata: { compressed: boolean; chunkCount: number; originalSize: number } } {
  const { compress = true, maxChunkSize = 500 * 1024 } = options;

  let processedData = JSON.stringify(data);
  let compressed = false;

  if (compress) {
    const originalSize = getStringSize(processedData);
    processedData = compressString(processedData);
    compressed = true;

    const stats = getCompressionStats(JSON.stringify(data), processedData);
    console.log(`📦 [Storage Prep] Compressed: ${stats.savedPercent}% saved`);
  }

  const chunks = chunkData([processedData], maxChunkSize);

  return {
    chunks,
    metadata: {
      compressed,
      chunkCount: chunks.length,
      originalSize: getObjectSize(data),
    },
  };
}

/**
 * Reconstruir desde storage
 */
export function retrieveFromStorage<T>(
  chunks: string[],
  metadata: { compressed: boolean }
): T[] {
  const reconstructed = unchunkData<string>(chunks);
  const joined = reconstructed.join('');

  let data: T[];
  if (metadata.compressed) {
    const decompressed = decompressString(joined);
    data = JSON.parse(decompressed);
  } else {
    data = JSON.parse(joined);
  }

  return data;
}
