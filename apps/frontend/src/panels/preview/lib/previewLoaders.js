import { fn_S4, fn_W2, fn_apiV1 } from "@/workbench/lib/contextUsage.js";

const const_rt = ['NOT_FOUND', 'PERMISSION_DENIED', 'FORBIDDEN', 'WORKSPACE_PATH_OUTSIDE', 'UNSUPPORTED_TYPE', 'NOT_A_FILE', 'CORRUPT_FILE', 'BRIDGE_UNAVAILABLE', 'LOAD_FAILED'];

const const_ye = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

const const__e = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

// Padding of the stage and the sheet's border.
const const_it = 34;

function fn_ce(arg = 0, firstPageWidth = null) {
  const totalPages = Math.max(0, Math.floor(arg));
  return {
    currentPage: totalPages > 0 ? 1 : 0,
    totalPages,
    scale: 1,
    fitToWidth: true,
    firstPageWidth,
    pageWidth: firstPageWidth,
    pageHeight: null,
    rendering: false
  };
}

function fn_ue(arg, arg2) {
  if (arg.totalPages <= 0 || !Number.isFinite(arg2)) return arg;
  const currentPage = Math.max(1, Math.min(arg.totalPages, Math.floor(arg2)));
  return currentPage === arg.currentPage ? arg : {
    ...arg,
    currentPage
  };
}

function fn_at(arg) {
  return arg.totalPages <= 0 ? arg : fn_ue(arg, arg.currentPage + 1);
}

function fn_ot(arg) {
  return arg.totalPages <= 0 ? arg : fn_ue(arg, arg.currentPage - 1);
}

function fn_nt(arg, arg2, arg3 = const_it) {
  if (!arg2 || arg2 <= 0 || !Number.isFinite(arg) || arg <= arg3) return 1;
  const value = (arg - arg3) / arg2;
  return Math.max(0.25, Math.min(3, Number(value.toFixed(3))));
}

function fn_st(arg) {
  const scale = const_ye.find(item => item > arg.scale + 0.001);
  return scale ? {
    ...arg,
    scale,
    fitToWidth: false
  } : {
    ...arg,
    fitToWidth: false
  };
}

function fn_dt(arg) {
  const scale = [...const_ye].reverse().find(item => item < arg.scale - 0.001);
  return scale ? {
    ...arg,
    scale,
    fitToWidth: false
  } : {
    ...arg,
    fitToWidth: false
  };
}

function fn_lt(arg) {
  return {
    ...arg,
    scale: 1,
    fitToWidth: false
  };
}

function fn_ct(arg, arg2) {
  if (arg.fitToWidth) return {
    ...arg,
    fitToWidth: false
  };
  const scale = arg2 && arg.firstPageWidth ? fn_nt(arg2, arg.firstPageWidth) : arg.scale;
  return {
    ...arg,
    fitToWidth: true,
    scale
  };
}

function fn_Ie() {
  return {
    scale: 1,
    fitMode: 'contain',
    naturalWidth: null,
    naturalHeight: null
  };
}

function fn_ut(arg) {
  const scale = const__e.find(item => item > arg.scale + 0.001);
  return scale ? {
    ...arg,
    scale,
    fitMode: 'actual'
  } : {
    ...arg,
    fitMode: 'actual'
  };
}

function fn_pt(arg) {
  const scale = [...const__e].reverse().find(item => item < arg.scale - 0.001);
  return scale ? {
    ...arg,
    scale,
    fitMode: 'actual'
  } : {
    ...arg,
    fitMode: 'actual'
  };
}

function fn_ft(arg) {
  return {
    ...arg,
    scale: 1,
    fitMode: 'actual'
  };
}

function fn_wt(arg) {
  const fitMode = arg.fitMode === 'contain' ? 'actual' : 'contain';
  return {
    ...arg,
    fitMode,
    scale: 1
  };
}

function fn_Ee() {
  return {
    duration: null,
    currentTime: 0,
    paused: true,
    muted: false,
    ready: false,
    error: null
  };
}

function fn_vt(arg, arg2) {
  const duration = Number.isFinite(arg2.duration) && arg2.duration >= 0 ? arg2.duration : null;
  return {
    ...arg,
    duration,
    ready: duration !== null,
    error: null
  };
}

function fn_mt(arg, arg2) {
  if (!Number.isFinite(arg2) || arg2 < 0) return arg;
  const currentTime = arg.duration !== null ? Math.min(arg.duration, arg2) : arg2;
  return {
    ...arg,
    currentTime
  };
}

const set = new Set(['NOT_FOUND', 'PERMISSION_DENIED', 'CORRUPT_FILE', 'BRIDGE_UNAVAILABLE', 'LOAD_FAILED']);

function fn_D(arg, arg2 = null) {
  const code = const_rt.includes(arg ?? '') ? arg : 'LOAD_FAILED';
  return {
    code,
    titleKey: `workbench.preview.error.${code}.title`,
    reasonKey: `workbench.preview.error.${code}.reason`,
    actionKey: `workbench.preview.error.${code}.action`,
    detail: arg2 ? String(arg2).slice(0, 300) : null,
    retryable: set.has(code)
  };
}

let const_de = null;

async function fn_bt() {
  if (const_de) return const_de;
  const value = await import('@/vendor/pdfjs.entry.js');
  // public/pdfjs: the other half of pdf.js, same version as vendor/pdfjs.js (its legacy build: Electron 37 lacks
  // Uint8Array.toHex); the shipped app came without it.
  value.GlobalWorkerOptions.workerSrc = new URL('/pdfjs/pdf.worker.min.js', location.href).href;
  return const_de = value, value;
}

async function fn_kt(arg) {
  const value = await fn_bt(),
    value2 = {
      isEvalSupported: false,
      useSystemFonts: false,
      disableFontFace: true,
      // For files that name a font without containing it.
      cMapUrl: new URL('/pdfjs/cmaps/', location.href).href,
      cMapPacked: true,
      standardFontDataUrl: new URL('/pdfjs/standard_fonts/', location.href).href,
      verbosity: 0
    };
  if (arg.data) {
    const data = arg.data instanceof Uint8Array ? new Uint8Array(arg.data) : new Uint8Array(arg.data);
    value2.data = data;
  } else if (arg.url) {
    value2.url = arg.url;
  } else throw new Error('PDF source requires either data or url');
  const promise = await value.getDocument(value2).promise,
    numPages = promise.numPages;
  if (!Number.isInteger(numPages) || numPages < 1) throw await promise.destroy?.(), new Error('PDF has no pages');
  const viewport = (await promise.getPage(1)).getViewport({
    scale: 1
  });
  async function getPage(pageNumber) {
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > numPages) throw new RangeError(`Page number ${pageNumber} is out of range (1..${numPages})`);
    const page = await promise.getPage(pageNumber),
      viewport2 = page.getViewport({
        scale: 1
      });
    return {
      pageNumber,
      width: viewport2.width,
      height: viewport2.height,
      async getTextItems() {
        return ((await page.getTextContent())?.items ?? []).map(item => typeof item?.str == 'string' ? item.str : '').filter(Boolean);
      },
      // Every draw has a canvas of its own and is copied to the shown one when it is done: two draws on one canvas
      // mix their pages. A draw that is no longer wanted (`isCurrent`) is dropped. Returns null then.
      async renderToCanvas(arg2, scale = 1, isCurrent = () => true) {
        const size = page.getViewport({
            scale
          }),
          width = Math.max(1, Math.round(size.width)),
          height = Math.max(1, Math.round(size.height)),
          // As sharp as the screen, within 16 million pixels.
          density = Math.min(globalThis.devicePixelRatio || 1, Math.sqrt(16e6 / (width * height))),
          sheet = document.createElement('canvas');
        sheet.width = Math.max(1, Math.round(width * density));
        sheet.height = Math.max(1, Math.round(height * density));
        const context = sheet.getContext('2d');
        if (!context) throw new Error('2D canvas context unavailable');
        await page.render({
          canvas: null,
          canvasContext: context,
          viewport: page.getViewport({
            scale: scale * density
          })
        }).promise;
        if (!isCurrent()) return null;
        arg2.width = sheet.width;
        arg2.height = sheet.height;
        arg2.style.width = `${width}px`;
        arg2.style.height = `${height}px`;
        arg2.getContext('2d').drawImage(sheet, 0, 0);
        return {
          width,
          height
        };
      }
    };
  }
  return {
    numPages,
    firstPageWidth: viewport.width,
    firstPageHeight: viewport.height,
    getPage,
    async destroy() {
      await promise.destroy?.();
    }
  };
}

function fn_he() {
  return {
    status: 'empty',
    target: null,
    descriptor: null,
    htmlContent: null,
    pdf: fn_ce(0, null),
    image: fn_Ie(),
    video: fn_Ee(),
    error: null
  };
}

function previewBridge() {
  if (typeof window > 'u') return null;
  const value = window,
    workbench = value.studioDesktop?.workbench;
  return workbench && typeof workbench.openPreview == 'function' ? {
    openPreview: workbench.openPreview.bind(workbench),
    readPreview: workbench.readPreview ? workbench.readPreview.bind(workbench) : undefined,
    revokePreview: workbench.revokePreview ? workbench.revokePreview.bind(workbench) : undefined
  } : value.studioDesktop && typeof value.studioDesktop.openPreview == 'function' ? {
    openPreview: value.studioDesktop.openPreview.bind(value.studioDesktop),
    readPreview: value.studioDesktop.readPreview ? value.studioDesktop.readPreview.bind(value.studioDesktop) : undefined,
    revokePreview: value.studioDesktop.revokePreview ? value.studioDesktop.revokePreview.bind(value.studioDesktop) : undefined
  } : null;
}

export function fn_Pt2(arg = {}) {
  let value = fn_he(),
    value2 = null,
    count = 0;
  const set2 = new Set(),
    pdfLoader = arg.pdfLoader ?? fn_kt;
  function fn() {
    for (const item of set2) {
      item(value);
    }
  }
  function fn2(arg2) {
    value = {
      ...value,
      ...arg2
    };
    fn();
  }
  async function fn3() {
    const handleId = value.descriptor?.handleId;
    if (value2) {
      const value3 = value2;
      value2 = null;
      try {
        await value3.destroy();
      } catch {}
    }
    if (handleId) {
      const value3 = (arg.getBridge?.() ?? previewBridge());
      if (value3?.revokePreview) try {
        await value3.revokePreview(handleId);
      } catch {}
    }
  }
  async function fn4(currentPage) {
    if (value2) try {
      const page = await value2.getPage(currentPage);
      fn2({
        pdf: {
          ...value.pdf,
          currentPage,
          pageWidth: page.width,
          pageHeight: page.height
        }
      });
    } catch (error) {
      fn2({
        status: 'error',
        error: fn_D('CORRUPT_FILE', error instanceof Error ? error.message : String(error))
      });
    }
  }
  async function open(arg2) {
    const value3 = ++count;
    await fn3();
    const workspaceRoot = arg2.workspaceRoot ?? arg.getDefaultWorkspaceRoot?.() ?? '',
      target = {
        ...arg2,
        workspaceRoot
      };
    if (fn2({
      status: 'loading',
      target,
      descriptor: null,
      htmlContent: null,
      pdf: fn_ce(0, null),
      image: fn_Ie(),
      video: fn_Ee(),
      error: null
    }), !workspaceRoot || !arg2?.path) return fn2({
      status: 'error',
      error: fn_D(arg2?.path ? 'FORBIDDEN' : 'NOT_FOUND')
    }), value;
    const value4 = fn_S4(workspaceRoot, arg2.path);
    if (!value4.ok) return fn2({
      status: 'error',
      error: fn_D(value4.error)
    }), value;
    if (!fn_W2(value4.relativePath)) return fn2({
      status: 'error',
      error: fn_D('UNSUPPORTED_TYPE')
    }), value;
    const value5 = (arg.getBridge?.() ?? previewBridge());
    if (!value5) return fn2({
      status: 'error',
      error: fn_D('BRIDGE_UNAVAILABLE')
    }), value;
    let value6;
    try {
      value6 = await value5.openPreview({
        workspaceRoot,
        targetPath: arg2.path,
        sessionId: arg2.sessionId ?? null,
        projectId: arg2.projectId ?? null,
        remoteRestricted: !!arg2.remoteRestricted,
        disableScripts: !!arg2.disableScripts
      });
    } catch (error) {
      return value3 !== count || fn2({
        status: 'error',
        error: fn_D('LOAD_FAILED', error instanceof Error ? error.message : String(error))
      }), value;
    }
    if (value3 !== count) return value6.ok && value5.revokePreview && (await value5.revokePreview(value6.handleId).catch(() => {})), value;
    if (!value6.ok) return fn2({
      status: 'error',
      error: fn_D(value6.error)
    }), value;
    if (!fn_apiV1(value6.url, arg.getForbiddenToken?.())) return value5.revokePreview && (await value5.revokePreview(value6.handleId).catch(() => {})), fn2({
      status: 'error',
      error: fn_D('FORBIDDEN', 'Unsafe preview URL rejected')
    }), value;
    const descriptor = {
      handleId: value6.handleId,
      url: value6.url,
      kind: value6.kind,
      mimeType: value6.mimeType,
      fileName: value6.fileName,
      relativePath: value6.relativePath,
      size: value6.size,
      mtimeMs: value6.mtimeMs,
      remoteRestricted: !!arg2.remoteRestricted,
      disableScripts: !!arg2.disableScripts
    };
    if (descriptor.kind === 'pdf') try {
      let data;
      if (value5.readPreview) {
        const preview = await value5.readPreview({
          handleId: descriptor.handleId
        });
        if (value3 !== count) return value;
        if (!preview.ok) return fn2({
          status: 'error',
          error: fn_D(preview.error)
        }), value;
        data = preview.data;
      }
      const value7 = await pdfLoader(data ? {
        data
      } : {
        url: descriptor.url
      });
      if (value3 !== count) return await value7.destroy(), value;
      value2 = value7;
      const value8 = fn_ce(value7.numPages, value7.firstPageWidth);
      return fn2({
        status: 'ready',
        descriptor,
        pdf: {
          ...value8,
          pageWidth: value7.firstPageWidth,
          pageHeight: value7.firstPageHeight
        },
        error: null
      }), value;
    } catch (error) {
      return value3 !== count || fn2({
        status: 'error',
        descriptor: null,
        error: fn_D('CORRUPT_FILE', error instanceof Error ? error.message : String(error))
      }), value;
    }
    return fn2({
      status: 'ready',
      descriptor,
      error: null
    }), value;
  }
  async function retry() {
    return value.target ? open(value.target) : value;
  }
  async function close() {
    count++;
    await fn3();
    value = fn_he();
    fn();
  }
  async function nextPage() {
    if (value.status !== 'ready' || value.descriptor?.kind !== 'pdf') return value;
    const pdf = fn_at(value.pdf);
    return pdf.currentPage === value.pdf.currentPage || (fn2({
      pdf
    }), await fn4(pdf.currentPage)), value;
  }
  async function prevPage() {
    if (value.status !== 'ready' || value.descriptor?.kind !== 'pdf') return value;
    const pdf = fn_ot(value.pdf);
    return pdf.currentPage === value.pdf.currentPage || (fn2({
      pdf
    }), await fn4(pdf.currentPage)), value;
  }
  async function goToPage(arg2) {
    if (value.status !== 'ready' || value.descriptor?.kind !== 'pdf') return value;
    const pdf = fn_ue(value.pdf, arg2);
    return pdf.currentPage === value.pdf.currentPage || (fn2({
      pdf
    }), await fn4(pdf.currentPage)), value;
  }
  let drawCount = 0;
  async function renderCurrentPdfPage(arg2) {
    if (!value2 || value.status !== 'ready' || value.descriptor?.kind !== 'pdf' || value.pdf.currentPage < 1) return null;
    const draw = ++drawCount,
      file = value2,
      isCurrent = () => draw === drawCount && file === value2;
    fn2({
      pdf: {
        ...value.pdf,
        rendering: true
      }
    });
    try {
      const value3 = await (await file.getPage(value.pdf.currentPage)).renderToCanvas(arg2, value.pdf.scale, isCurrent);
      if (!value3) return null;
      return fn2({
        pdf: {
          ...value.pdf,
          pageWidth: value3.width,
          pageHeight: value3.height,
          rendering: false
        }
      }), value3;
    } catch (error) {
      if (!isCurrent()) return null;
      return fn2({
        status: 'error',
        pdf: {
          ...value.pdf,
          rendering: false
        },
        error: fn_D('CORRUPT_FILE', error instanceof Error ? error.message : String(error))
      }), null;
    }
  }
  async function getCurrentPdfPageText() {
    return !value2 || value.status !== 'ready' || value.descriptor?.kind !== 'pdf' || value.pdf.currentPage < 1 ? [] : (await value2.getPage(value.pdf.currentPage)).getTextItems();
  }
  function zoomInPdf() {
    if (value.descriptor?.kind === 'pdf') {
      fn2({
        pdf: fn_st(value.pdf)
      });
    }
  }
  function zoomOutPdf() {
    if (value.descriptor?.kind === 'pdf') {
      fn2({
        pdf: fn_dt(value.pdf)
      });
    }
  }
  function resetPdfZoom() {
    if (value.descriptor?.kind === 'pdf') {
      fn2({
        pdf: fn_lt(value.pdf)
      });
    }
  }
  // Keeps the page as wide as its pane, until the user picks a size.
  function fitPdfWidth(arg2) {
    if (value.descriptor?.kind !== 'pdf' || !value.pdf.fitToWidth || !value.pdf.firstPageWidth || !(arg2 > 0)) return;
    const scale = fn_nt(arg2, value.pdf.firstPageWidth);
    if (scale !== value.pdf.scale) fn2({
      pdf: {
        ...value.pdf,
        scale
      }
    });
  }
  function togglePdfFitWidth(arg2) {
    if (value.descriptor?.kind === 'pdf') {
      fn2({
        pdf: fn_ct(value.pdf, arg2)
      });
    }
  }
  function zoomInImage() {
    if (value.descriptor?.kind === 'image') {
      fn2({
        image: fn_ut(value.image)
      });
    }
  }
  function zoomOutImage() {
    if (value.descriptor?.kind === 'image') {
      fn2({
        image: fn_pt(value.image)
      });
    }
  }
  function resetImageZoom() {
    if (value.descriptor?.kind === 'image') {
      fn2({
        image: fn_ft(value.image)
      });
    }
  }
  function toggleImageFitMode() {
    if (value.descriptor?.kind === 'image') {
      fn2({
        image: fn_wt(value.image)
      });
    }
  }
  function setImageDimensions(naturalWidth, naturalHeight) {
    if (value.descriptor?.kind === 'image') {
      fn2({
        image: {
          ...value.image,
          naturalWidth,
          naturalHeight
        }
      });
    }
  }
  function setImageError(arg2) {
    fn2({
      status: 'error',
      error: fn_D('CORRUPT_FILE', arg2 ?? 'Image decode error')
    });
  }
  function setVideoMetadata(duration) {
    if (value.descriptor?.kind === 'video') {
      fn2({
        video: fn_vt(value.video, {
          duration
        })
      });
    }
  }
  function setVideoTime(arg2) {
    if (value.descriptor?.kind === 'video') {
      fn2({
        video: fn_mt(value.video, arg2)
      });
    }
  }
  function setVideoPlaying(arg2) {
    if (value.descriptor?.kind === 'video') {
      fn2({
        video: {
          ...value.video,
          paused: !arg2
        }
      });
    }
  }
  function setVideoError(arg2) {
    fn2({
      status: 'error',
      error: fn_D('CORRUPT_FILE', arg2 ?? 'Video decode error')
    });
  }
  return {
    getState: () => value,
    subscribe: arg2 => (set2.add(arg2), () => set2.delete(arg2)),
    open,
    retry,
    close,
    nextPage,
    prevPage,
    goToPage,
    renderCurrentPdfPage,
    getCurrentPdfPageText,
    zoomInPdf,
    zoomOutPdf,
    resetPdfZoom,
    togglePdfFitWidth,
    fitPdfWidth,
    zoomInImage,
    zoomOutImage,
    resetImageZoom,
    toggleImageFitMode,
    setImageDimensions,
    setImageError,
    setVideoMetadata,
    setVideoTime,
    setVideoPlaying,
    setVideoError
  };
}
