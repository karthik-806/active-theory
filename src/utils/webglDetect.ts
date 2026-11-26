export interface WebGLCapability {
  supported: boolean;
  isSoftwareGl: boolean;
}

let cachedCapability: WebGLCapability | null = null;

export function detectWebGLCapability(): WebGLCapability {
  if (cachedCapability) return cachedCapability;
  if (typeof document === 'undefined') {
    cachedCapability = { supported: false, isSoftwareGl: true };
    return cachedCapability;
  }

  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl');

    if (!gl) {
      cachedCapability = { supported: false, isSoftwareGl: true };
      return cachedCapability;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    if (isSoftwareGl && typeof document !== 'undefined') {
      document.documentElement.classList.add('software-gl');
    }

    cachedCapability = { supported: true, isSoftwareGl };
    return cachedCapability;
  } catch {
    cachedCapability = { supported: false, isSoftwareGl: true };
    return cachedCapability;
  }
}
