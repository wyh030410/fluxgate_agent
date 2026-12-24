import { const_Le, const_Ut } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { fn_co } from "@/quick/asset-picker/lib/stage3dDocument.js";
import { fn_mo, fn_po } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { Class_Ae, Class_Al, Class_Bm2, Class_Bs, Class_Cl, Class_Dd, Class_Dl, Class_Fn, Class_Gd, Class_Ht, Class_Jr, Class_Kn, Class_Ks, Class_Kt, Class_Mt, Class_Nd, Class_Pd, Class_Pt, Class_Rm2, Class_So, Class_St, Class_Ti, Class_Tl, Class_Ud, Class_Ul, Class_Um2, Class_Vm, Class_Zn, Class_Zs, Class_bl, Class_ct, Class_dm, Class_ds, Class_ea, Class_ia, Class_lm, Class_ps, Class_qs, Class_rm, Class_st2, Class_ui, Class_um, Class_un, Class_vn, Class_xn, Class_zm, DefaultInterpolation, LINEAR, const_Br, const_Ls, const_Se, const_Up2, const_Xo2, const_Yr, const_ap, const_hd, const_ss, const_vd, drawingBufferColorSpace, magFilter, minFilter, minFilter2, side, side3, workingColorSpace, wrapR } from "@/vendor/three.js";
import { fn_Jv, fn_Qv, fn_Zv, fn_eM, fn_jv2, fn_nM, fn_tM2 } from "@/stage3d/lib/stageLayout.js";

export function fn_th(arg, arg2) {
  const {
      size,
      stage,
      guides
    } = arg2,
    camera = arg2.camera ?? fn_po(stage);
  arg.save();
  arg.clearRect(0, 0, size, size);
  fn_Qv(arg, size, camera, stage);
  const {
      focal,
      project
    } = fn_co(size, camera),
    value = Math.max(280, Math.min(2048, Math.round(size / 2.4))),
    value2 = size / value;
  if (arg2.grid !== false && fn_jv2(arg, size, project, stage), arg2.pano !== null && arg2.pano !== undefined) {
    const value4 = size,
      value5 = stage.scene.panoYaw % 360 / 360 * value4;
    arg.save();
    arg.globalAlpha = 0.85;
    try {
      const value6 = value4 / arg2.pano.width || 1;
      arg.drawImage(arg2.pano, -value5, 0, value4, arg2.pano.height * value6);
    } catch {}
    arg.restore();
  }
  const value3 = fn_Zv(stage, project);
  for (const item of value3) {
    const value4 = fn_mo(stage, item.actor),
      list = [value4.offset[0], value4.offset[1] + const_Ut, value4.offset[2]];
    fn_nM(arg, project, list, 0.52 * value4.scale);
  }
  for (const item of value3) {
    const value4 = fn_Jv(item.spheres, size, value, value2, project, focal);
    if (value4 === null) continue;
    const value5 = Number(value4.dataset.originX ?? '0'),
      value6 = Number(value4.dataset.originY ?? '0');
    arg.save();
    arg.shadowColor = 'rgba(0,0,0,0.35)';
    arg.shadowBlur = size * 0.018;
    arg.drawImage(value4, value5, value6, value4.width * value2, value4.height * value2);
    arg.restore();
  }
  if (guides) {
    arg.save();
    arg.strokeStyle = 'rgba(92,206,224,0.85)';
    arg.lineWidth = Math.max(1, size / 520);
    arg.lineCap = 'round';
    for (const item of value3) for (const [item2, item3] of const_Le) {
      const value5 = project(item.joints[item2]),
        value6 = project(item.joints[item3]);
      value5 === null || value6 === null || (arg.beginPath(), arg.moveTo(value5[0], value5[1]), arg.lineTo(value6[0], value6[1]), arg.stroke());
    }
    arg.fillStyle = '#f7a325';
    arg.strokeStyle = 'rgba(255,255,255,0.85)';
    arg.lineWidth = Math.max(0.7, size / 1000);
    const value4 = value3.flatMap(item => Object.keys(item.joints).map(item2 => project(item.joints[item2])).filter(item2 => item2 !== null).map(point => ({
      point,
      depth: point[2]
    }))).sort((value5, value6) => value6.depth - value5.depth);
    for (const item of value4) {
      const value5 = Math.max(1.6, size / 190);
      arg.beginPath();
      arg.arc(item.point[0], item.point[1], value5, 0, Math.PI * 2);
      arg.fill();
      arg.stroke();
    }
    arg.restore();
  }
  if (stage.scene.labels) for (const item of value3) {
    fn_tM2(arg, size, item.actor.name, project, item.headTop);
  }
  if (arg2.frustum === true) {
    fn_eM(arg, size, stage, project);
  }
  arg.restore();
}

function fn_Lu2(arg, arg2) {
  if (arg2 === const_ap) return console.warn('THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.'), arg;
  if (arg2 === const_Xo2 || arg2 === const_vd) {
    let index = arg.getIndex();
    if (index === null) {
      const list2 = [],
        attribute = arg.getAttribute('position');
      if (attribute !== undefined) {
        for (let count = 0; count < attribute.count; count++) {
          list2.push(count);
        }
        arg.setIndex(list2);
        index = arg.getIndex();
      } else return console.error('THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.'), arg;
    }
    const value = index.count - 2,
      list = [];
    if (arg2 === const_Xo2) for (let count = 1; count <= value; count++) {
      list.push(index.getX(0));
      list.push(index.getX(count));
      list.push(index.getX(count + 1));
    } else for (let count = 0; count < value; count++) {
      if (count % 2 === 0) {
        list.push(index.getX(count));
        list.push(index.getX(count + 1));
        list.push(index.getX(count + 2));
      } else {
        list.push(index.getX(count + 2));
        list.push(index.getX(count + 1));
        list.push(index.getX(count));
      }
    }
    return list.length / 3 !== value && console.error('THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.'), arg.setIndex(list), arg.clearGroups(), arg;
  } else return console.error('THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:', arg2), arg;
}

function fn_iM2(arg) {
  const map2 = new Map(),
    map3 = new Map(),
    value = arg.clone();
  return fn_nh(arg, value, function (arg2, arg3) {
    map2.set(arg3, arg2);
    map3.set(arg2, arg3);
  }), value.traverse(function (arg2) {
    if (!arg2.isSkinnedMesh) return;
    const value2 = arg2,
      value3 = map2.get(arg2),
      bones = value3.skeleton.bones;
    value2.skeleton = value3.skeleton.clone();
    value2.bindMatrix.copy(value3.bindMatrix);
    value2.skeleton.bones = bones.map(function (bone) {
      return map3.get(bone);
    });
    value2.bind(value2.skeleton, value2.bindMatrix);
  }), value;
}

function fn_nh(arg, arg2, arg3) {
  arg3(arg, arg2);
  for (let count = 0; count < arg.children.length; count++) {
    fn_nh(arg.children[count], arg2.children[count], arg3);
  }
}

export class Class_sM2 extends Class_ps {
  constructor(arg) {
    super(arg);
    this.dracoLoader = null;
    this.ktx2Loader = null;
    this.meshoptDecoder = null;
    this.pluginCallbacks = [];
    this.register(function (arg2) {
      return new Class_cM(arg2);
    });
    this.register(function (arg2) {
      return new Class_uM3(arg2);
    });
    this.register(function (arg2) {
      return new Class_dM3(arg2);
    });
    this.register(function (arg2) {
      return new Class_MM2(arg2);
    });
    this.register(function (arg2) {
      return new Class_SM3(arg2);
    });
    this.register(function (arg2) {
      return new Class_yM2(arg2);
    });
    this.register(function (arg2) {
      return new Class_fM2(arg2);
    });
    this.register(function (arg2) {
      return new Class_pM(arg2);
    });
    this.register(function (arg2) {
      return new Class_mM(arg2);
    });
    this.register(function (arg2) {
      return new Class_gM3(arg2);
    });
    this.register(function (arg2) {
      return new Class_lM3(arg2);
    });
    this.register(function (arg2) {
      return new Class__M2(arg2);
    });
    this.register(function (arg2) {
      return new Class_hM2(arg2);
    });
    this.register(function (arg2) {
      return new Class_vM2(arg2);
    });
    this.register(function (arg2) {
      return new Class_xM2(arg2);
    });
    this.register(function (arg2) {
      return new Class_aM(arg2);
    });
    this.register(function (arg2) {
      return new Class_Iu(arg2, const_Ye.EXT_MESHOPT_COMPRESSION);
    });
    this.register(function (arg2) {
      return new Class_Iu(arg2, const_Ye.KHR_MESHOPT_COMPRESSION);
    });
    this.register(function (arg2) {
      return new Class_bM3(arg2);
    });
  }
  load(arg, arg2, arg3, arg4) {
    const value = this;
    let resourcePath;
    if (this.resourcePath !== '') {
      resourcePath = this.resourcePath;
    } else if (this.path !== '') {
      const value3 = Class_Bs.extractUrlBase(arg);
      resourcePath = Class_Bs.resolveURL(value3, this.path);
    } else {
      resourcePath = Class_Bs.extractUrlBase(arg);
    }
    this.manager.itemStart(arg);
    const fn = function (arg5) {
        if (arg4) {
          arg4(arg5);
        } else {
          console.error(arg5);
        }
        value.manager.itemError(arg);
        value.manager.itemEnd(arg);
      },
      value2 = new Class_Gd(this.manager);
    value2.setPriority(this.priority);
    value2.setCache(this.cache);
    value2.setPath(this.path);
    value2.setResponseType('arraybuffer');
    value2.setRequestHeader(this.requestHeader);
    value2.setWithCredentials(this.withCredentials);
    value2.load(arg, function (arg5) {
      try {
        value.parse(arg5, resourcePath, function (arg6) {
          arg2(arg6);
          value.manager.itemEnd(arg);
        }, fn);
      } catch (error) {
        fn(error);
      }
    }, arg3, fn);
  }
  setDRACOLoader(dracoLoader) {
    return this.dracoLoader = dracoLoader, this;
  }
  setKTX2Loader(ktx2Loader) {
    return this.ktx2Loader = ktx2Loader, this;
  }
  setMeshoptDecoder(meshoptDecoder) {
    return this.meshoptDecoder = meshoptDecoder, this;
  }
  register(arg) {
    return this.pluginCallbacks.indexOf(arg) === -1 && this.pluginCallbacks.push(arg), this;
  }
  unregister(arg) {
    return this.pluginCallbacks.indexOf(arg) !== -1 && this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(arg), 1), this;
  }
  parse(arg, arg2, arg3, arg4) {
    let value;
    const value2 = {},
      value3 = {},
      textDecoder = new TextDecoder();
    if (typeof arg == 'string') {
      value = JSON.parse(arg);
    } else if (arg instanceof ArrayBuffer) {
      if (textDecoder.decode(new Uint8Array(arg, 0, 4)) === glTFText) {
        try {
          value2[const_Ye.KHR_BINARY_GLTF] = new Class_EM2(arg);
        } catch (error) {
          if (arg4) {
            arg4(error);
          }
          return;
        }
        value = JSON.parse(value2[const_Ye.KHR_BINARY_GLTF].content);
      } else {
        value = JSON.parse(textDecoder.decode(arg));
      }
    } else {
      value = arg;
    }
    if (value.asset === undefined || value.asset.version[0] < 2) {
      if (arg4) {
        arg4(new Error('THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.'));
      }
      return;
    }
    const value4 = new Class_OM3(value, {
      path: arg2 || this.resourcePath || '',
      crossOrigin: this.crossOrigin,
      priority: this.priority,
      cache: this.cache,
      withCredentials: this.withCredentials,
      requestHeader: this.requestHeader,
      manager: this.manager,
      ktx2Loader: this.ktx2Loader,
      meshoptDecoder: this.meshoptDecoder
    });
    value4.fileLoader.setRequestHeader(this.requestHeader);
    for (let count = 0; count < this.pluginCallbacks.length; count++) {
      const value5 = this.pluginCallbacks[count](value4);
      if (!value5.name) {
        console.error('THREE.GLTFLoader: Invalid plugin found: missing name');
      }
      value3[value5.name] = value5;
      value2[value5.name] = true;
    }
    if (value.extensionsUsed) for (let count = 0; count < value.extensionsUsed.length; ++count) {
      const value5 = value.extensionsUsed[count],
        extensionsRequired = value.extensionsRequired || [];
      switch (value5) {
        case const_Ye.KHR_MATERIALS_UNLIT:
          value2[value5] = new Class_oM2();
          break;
        case const_Ye.KHR_DRACO_MESH_COMPRESSION:
          value2[value5] = new Class_TM(value, this.dracoLoader);
          break;
        case const_Ye.KHR_TEXTURE_TRANSFORM:
          value2[value5] = new Class_AM2();
          break;
        case const_Ye.KHR_MESH_QUANTIZATION:
          value2[value5] = new Class_wM3();
          break;
        default:
          if (extensionsRequired.indexOf(value5) >= 0 && value3[value5] === undefined) {
            console.warn('THREE.GLTFLoader: Unknown extension "' + value5 + '".');
          }
      }
    }
    value4.setExtensions(value2);
    value4.setPlugins(value3);
    value4.parse(arg3, arg4);
  }
  parseAsync(arg, arg2) {
    const value = this;
    return new Promise(function (resolve, reject) {
      value.parse(arg, arg2, resolve, reject);
    });
  }
}

function fn_rM() {
  let value = {};
  return {
    get: function (arg) {
      return value[arg];
    },
    add: function (arg, arg2) {
      value[arg] = arg2;
    },
    remove: function (arg) {
      delete value[arg];
    },
    removeAll: function () {
      value = {};
    }
  };
}

function fn_pt(arg, arg2, arg3) {
  const value = arg.json.materials[arg2];
  return value.extensions && value.extensions[arg3] ? value.extensions[arg3] : null;
}

const const_Ye = {
  KHR_BINARY_GLTF: 'KHR_binary_glTF',
  KHR_DRACO_MESH_COMPRESSION: 'KHR_draco_mesh_compression',
  KHR_LIGHTS_PUNCTUAL: 'KHR_lights_punctual',
  KHR_MATERIALS_CLEARCOAT: 'KHR_materials_clearcoat',
  KHR_MATERIALS_DIFFUSE_ROUGHNESS: 'KHR_materials_diffuse_roughness',
  KHR_MATERIALS_DISPERSION: 'KHR_materials_dispersion',
  KHR_MATERIALS_IOR: 'KHR_materials_ior',
  KHR_MATERIALS_SHEEN: 'KHR_materials_sheen',
  KHR_MATERIALS_SPECULAR: 'KHR_materials_specular',
  KHR_MATERIALS_TRANSMISSION: 'KHR_materials_transmission',
  KHR_MATERIALS_IRIDESCENCE: 'KHR_materials_iridescence',
  KHR_MATERIALS_ANISOTROPY: 'KHR_materials_anisotropy',
  KHR_MATERIALS_UNLIT: 'KHR_materials_unlit',
  KHR_MATERIALS_VOLUME: 'KHR_materials_volume',
  KHR_TEXTURE_BASISU: 'KHR_texture_basisu',
  KHR_TEXTURE_TRANSFORM: 'KHR_texture_transform',
  KHR_MESH_QUANTIZATION: 'KHR_mesh_quantization',
  KHR_MATERIALS_EMISSIVE_STRENGTH: 'KHR_materials_emissive_strength',
  EXT_MATERIALS_BUMP: 'EXT_materials_bump',
  EXT_TEXTURE_WEBP: 'EXT_texture_webp',
  EXT_TEXTURE_AVIF: 'EXT_texture_avif',
  EXT_MESHOPT_COMPRESSION: 'EXT_meshopt_compression',
  KHR_MESHOPT_COMPRESSION: 'KHR_meshopt_compression',
  EXT_MESH_GPU_INSTANCING: 'EXT_mesh_gpu_instancing'
};

class Class_aM {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_LIGHTS_PUNCTUAL;
    this.cache = {
      refs: {},
      uses: {}
    };
  }
  _markDefs() {
    const parser = this.parser,
      nodes = this.parser.json.nodes || [];
    for (let count = 0, length = nodes.length; count < length; count++) {
      const value = nodes[count];
      if (value.extensions && value.extensions[this.name] && value.extensions[this.name].light !== undefined) {
        parser._addNodeRef(this.cache, value.extensions[this.name].light);
      }
    }
  }
  _loadLight(arg) {
    const parser = this.parser,
      value = 'light:' + arg;
    let value2 = parser.cache.get(value);
    if (value2) return value2;
    const json = parser.json,
      value3 = ((json.extensions && json.extensions[this.name] || {}).lights || [])[arg];
    let value4;
    const value5 = new Class_Ae(16777215);
    if (value3.color !== undefined) {
      value5.setRGB(value3.color[0], value3.color[1], value3.color[2], workingColorSpace);
    }
    const distance = value3.range !== undefined ? value3.range : 0;
    switch (value3.type) {
      case 'directional':
        value4 = new Class_So(value5);
        value4.target.position.set(0, 0, -1);
        value4.add(value4.target);
        break;
      case 'point':
        value4 = new Class_zm(value5);
        value4.distance = distance;
        break;
      case 'spot':
        value4 = new Class_Bm2(value5);
        value4.distance = distance;
        value3.spot = value3.spot || {};
        value3.spot.innerConeAngle = value3.spot.innerConeAngle !== undefined ? value3.spot.innerConeAngle : 0;
        value3.spot.outerConeAngle = value3.spot.outerConeAngle !== undefined ? value3.spot.outerConeAngle : Math.PI / 4;
        value4.angle = value3.spot.outerConeAngle;
        value4.penumbra = 1 - value3.spot.innerConeAngle / value3.spot.outerConeAngle;
        value4.target.position.set(0, 0, -1);
        value4.add(value4.target);
        break;
      default:
        throw new Error('THREE.GLTFLoader: Unexpected light type: ' + value3.type);
    }
    return value4.position.set(0, 0, 0), fn_An(value4, value3), value3.intensity !== undefined && (value4.intensity = value3.intensity), value4.name = parser.createUniqueName(value3.name || 'light_' + arg), value2 = Promise.resolve(value4), parser.cache.add(value, value2), value2;
  }
  getDependency(arg, arg2) {
    if (arg === 'light') return this._loadLight(arg2);
  }
  createNodeAttachment(arg) {
    const value = this,
      parser = this.parser,
      value2 = parser.json.nodes[arg],
      light = (value2.extensions && value2.extensions[this.name] || {}).light;
    return light === undefined ? null : this._loadLight(light).then(function (result) {
      return parser._getNodeRef(value.cache, light, result);
    });
  }
}

class Class_oM2 {
  constructor() {
    this.name = const_Ye.KHR_MATERIALS_UNLIT;
  }
  getMaterialType() {
    return Class_ui;
  }
  extendParams(arg, arg2, arg3) {
    const list = [];
    arg.color = new Class_Ae(1, 1, 1);
    arg.opacity = 1;
    const pbrMetallicRoughness = arg2.pbrMetallicRoughness;
    if (pbrMetallicRoughness) {
      if (Array.isArray(pbrMetallicRoughness.baseColorFactor)) {
        const baseColorFactor = pbrMetallicRoughness.baseColorFactor;
        arg.color.setRGB(baseColorFactor[0], baseColorFactor[1], baseColorFactor[2], workingColorSpace);
        arg.opacity = baseColorFactor[3];
      }
      if (pbrMetallicRoughness.baseColorTexture !== undefined) {
        list.push(arg3.assignTexture(arg, 'map', pbrMetallicRoughness.baseColorTexture, drawingBufferColorSpace));
      }
    }
    return Promise.all(list);
  }
}

class Class_lM3 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_EMISSIVE_STRENGTH;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    return value === null || value.emissiveStrength !== undefined && (arg2.emissiveIntensity = value.emissiveStrength), Promise.resolve();
  }
}

class Class_cM {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_CLEARCOAT;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    if (value.clearcoatFactor !== undefined && (arg2.clearcoat = value.clearcoatFactor), value.clearcoatTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'clearcoatMap', value.clearcoatTexture)), value.clearcoatRoughnessFactor !== undefined && (arg2.clearcoatRoughness = value.clearcoatRoughnessFactor), value.clearcoatRoughnessTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'clearcoatRoughnessMap', value.clearcoatRoughnessTexture)), value.clearcoatNormalTexture !== undefined && (list.push(this.parser.assignTexture(arg2, 'clearcoatNormalMap', value.clearcoatNormalTexture)), value.clearcoatNormalTexture.scale !== undefined)) {
      const scale = value.clearcoatNormalTexture.scale;
      arg2.clearcoatNormalScale = new Class_Dl(scale, scale);
    }
    return Promise.all(list);
  }
}

class Class_uM3 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_DIFFUSE_ROUGHNESS;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    return arg2.diffuseRoughness = value.diffuseRoughnessFactor !== undefined ? value.diffuseRoughnessFactor : 0, value.diffuseRoughnessTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'diffuseRoughnessMap', value.diffuseRoughnessTexture)), Promise.all(list);
  }
}

class Class_dM3 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_DISPERSION;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    return value === null || (arg2.dispersion = value.dispersion !== undefined ? value.dispersion : 0), Promise.resolve();
  }
}

class Class_hM2 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_IRIDESCENCE;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    return value.iridescenceFactor !== undefined && (arg2.iridescence = value.iridescenceFactor), value.iridescenceTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'iridescenceMap', value.iridescenceTexture)), value.iridescenceIor !== undefined && (arg2.iridescenceIOR = value.iridescenceIor), value.iridescenceThicknessMinimum !== undefined && (arg2.iridescenceThicknessMinimum = value.iridescenceThicknessMinimum), value.iridescenceThicknessMaximum !== undefined && (arg2.iridescenceThicknessMaximum = value.iridescenceThicknessMaximum), value.iridescenceThicknessTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'iridescenceThicknessMap', value.iridescenceThicknessTexture)), Promise.all(list);
  }
}

class Class_fM2 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_SHEEN;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    if (arg2.sheenColor = new Class_Ae(0, 0, 0), arg2.sheenRoughness = 0, arg2.sheen = 1, value.sheenColorFactor !== undefined) {
      const sheenColorFactor = value.sheenColorFactor;
      arg2.sheenColor.setRGB(sheenColorFactor[0], sheenColorFactor[1], sheenColorFactor[2], workingColorSpace);
    }
    return value.sheenRoughnessFactor !== undefined && (arg2.sheenRoughness = value.sheenRoughnessFactor), value.sheenColorTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'sheenColorMap', value.sheenColorTexture, drawingBufferColorSpace)), value.sheenRoughnessTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'sheenRoughnessMap', value.sheenRoughnessTexture)), Promise.all(list);
  }
}

class Class_pM {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_TRANSMISSION;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    return value.transmissionFactor !== undefined && (arg2.transmission = value.transmissionFactor), value.transmissionTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'transmissionMap', value.transmissionTexture)), Promise.all(list);
  }
}

class Class_mM {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_VOLUME;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    arg2.thickness = value.thicknessFactor !== undefined ? value.thicknessFactor : 0;
    if (value.thicknessTexture !== undefined) {
      list.push(this.parser.assignTexture(arg2, 'thicknessMap', value.thicknessTexture));
    }
    arg2.attenuationDistance = value.attenuationDistance || 1 / 0;
    const attenuationColor = value.attenuationColor || [1, 1, 1];
    return arg2.attenuationColor = new Class_Ae().setRGB(attenuationColor[0], attenuationColor[1], attenuationColor[2], workingColorSpace), Promise.all(list);
  }
}

class Class_gM3 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_IOR;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    return value === null || (arg2.ior = value.ior !== undefined ? value.ior : 1.5, arg2.ior === 0 && (arg2.ior = 1000)), Promise.resolve();
  }
}

class Class__M2 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_SPECULAR;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    arg2.specularIntensity = value.specularFactor !== undefined ? value.specularFactor : 1;
    if (value.specularTexture !== undefined) {
      list.push(this.parser.assignTexture(arg2, 'specularIntensityMap', value.specularTexture));
    }
    const specularColorFactor = value.specularColorFactor || [1, 1, 1];
    return arg2.specularColor = new Class_Ae().setRGB(specularColorFactor[0], specularColorFactor[1], specularColorFactor[2], workingColorSpace), value.specularColorTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'specularColorMap', value.specularColorTexture, drawingBufferColorSpace)), Promise.all(list);
  }
}

class Class_xM2 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.EXT_MATERIALS_BUMP;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    return arg2.bumpScale = value.bumpFactor !== undefined ? value.bumpFactor : 1, value.bumpTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'bumpMap', value.bumpTexture)), Promise.all(list);
  }
}

class Class_vM2 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_MATERIALS_ANISOTROPY;
  }
  getMaterialType(arg) {
    return fn_pt(this.parser, arg, this.name) !== null ? Class_vn : null;
  }
  extendMaterialParams(arg, arg2) {
    const value = fn_pt(this.parser, arg, this.name);
    if (value === null) return Promise.resolve();
    const list = [];
    return value.anisotropyStrength !== undefined && (arg2.anisotropy = value.anisotropyStrength), value.anisotropyRotation !== undefined && (arg2.anisotropyRotation = value.anisotropyRotation), value.anisotropyTexture !== undefined && list.push(this.parser.assignTexture(arg2, 'anisotropyMap', value.anisotropyTexture)), Promise.all(list);
  }
}

class Class_MM2 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.KHR_TEXTURE_BASISU;
  }
  loadTexture(arg) {
    const parser = this.parser,
      json = parser.json,
      value = json.textures[arg];
    if (!value.extensions || !value.extensions[this.name]) return null;
    const value2 = value.extensions[this.name],
      ktx2Loader = parser.options.ktx2Loader;
    if (!ktx2Loader) {
      if (json.extensionsRequired && json.extensionsRequired.indexOf(this.name) >= 0) throw new Error('THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures');
      return null;
    }
    return parser.loadTextureImage(arg, value2.source, ktx2Loader);
  }
}

class Class_SM3 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.EXT_TEXTURE_WEBP;
  }
  loadTexture(arg) {
    const name = this.name,
      parser = this.parser,
      json = parser.json,
      value = json.textures[arg];
    if (!value.extensions || !value.extensions[name]) return null;
    const value2 = value.extensions[name],
      value3 = json.images[value2.source];
    let textureLoader = parser.textureLoader;
    if (value3.uri) {
      const handler = parser.options.manager.getHandler(value3.uri);
      if (handler !== null) {
        textureLoader = handler;
      }
    }
    return parser.loadTextureImage(arg, value2.source, textureLoader);
  }
}

class Class_yM2 {
  constructor(parser) {
    this.parser = parser;
    this.name = const_Ye.EXT_TEXTURE_AVIF;
  }
  loadTexture(arg) {
    const name = this.name,
      parser = this.parser,
      json = parser.json,
      value = json.textures[arg];
    if (!value.extensions || !value.extensions[name]) return null;
    const value2 = value.extensions[name],
      value3 = json.images[value2.source];
    let textureLoader = parser.textureLoader;
    if (value3.uri) {
      const handler = parser.options.manager.getHandler(value3.uri);
      if (handler !== null) {
        textureLoader = handler;
      }
    }
    return parser.loadTextureImage(arg, value2.source, textureLoader);
  }
}

class Class_Iu {
  constructor(parser, name) {
    this.name = name;
    this.parser = parser;
  }
  loadBufferView(arg) {
    const json = this.parser.json,
      value = json.bufferViews[arg];
    if (value.extensions && value.extensions[this.name]) {
      const value2 = value.extensions[this.name],
        dependency = this.parser.getDependency('buffer', value2.buffer),
        meshoptDecoder = this.parser.options.meshoptDecoder;
      if (!meshoptDecoder || !meshoptDecoder.supported) {
        if (json.extensionsRequired && json.extensionsRequired.indexOf(this.name) >= 0) throw new Error('THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files');
        return null;
      }
      return dependency.then(function (result) {
        const byteOffset = value2.byteOffset || 0,
          byteLength = value2.byteLength || 0,
          count = value2.count,
          byteStride = value2.byteStride,
          uint8Array = new Uint8Array(result, byteOffset, byteLength);
        return meshoptDecoder.decodeGltfBufferAsync ? meshoptDecoder.decodeGltfBufferAsync(count, byteStride, uint8Array, value2.mode, value2.filter).then(function (result2) {
          return result2.buffer;
        }) : meshoptDecoder.ready.then(function () {
          const arrayBuffer = new ArrayBuffer(count * byteStride);
          return meshoptDecoder.decodeGltfBuffer(new Uint8Array(arrayBuffer), count, byteStride, uint8Array, value2.mode, value2.filter), arrayBuffer;
        });
      });
    } else return null;
  }
}

class Class_bM3 {
  constructor(parser) {
    this.name = const_Ye.EXT_MESH_GPU_INSTANCING;
    this.parser = parser;
  }
  createNodeMesh(arg) {
    const json = this.parser.json,
      value = json.nodes[arg];
    if (!value.extensions || !value.extensions[this.name] || value.mesh === undefined) return null;
    const value2 = json.meshes[value.mesh];
    for (const primitive of value2.primitives) if (primitive.mode !== const_on.TRIANGLES && primitive.mode !== const_on.TRIANGLE_STRIP && primitive.mode !== const_on.TRIANGLE_FAN && primitive.mode !== undefined) return null;
    const attributes = value.extensions[this.name].attributes,
      list = [],
      value3 = {};
    for (const value4 in attributes) {
      list.push(this.parser.getDependency('accessor', attributes[value4]).then(result => (value3[value4] = result, value3[value4])));
    }
    return list.length < 1 ? null : (list.push(this.parser.createNodeMesh(arg)), Promise.all(list).then(result => {
      const value4 = result.pop(),
        value5 = value4.isGroup ? value4.children : [value4],
        count = result[0].count,
        list2 = [];
      for (const item of value5) {
        const value6 = new Class_ia(),
          value7 = new Class_Ul(),
          value8 = new Class_Kn(),
          value9 = new Class_Ul(1, 1, 1),
          value10 = new Class_lm(item.geometry, item.material, count);
        for (let count2 = 0; count2 < count; count2++) {
          if (value3.TRANSLATION) {
            value7.fromBufferAttribute(value3.TRANSLATION, count2);
          }
          if (value3.ROTATION) {
            value8.fromBufferAttribute(value3.ROTATION, count2);
          }
          if (value3.SCALE) {
            value9.fromBufferAttribute(value3.SCALE, count2);
          }
          value10.setMatrixAt(count2, value6.compose(value7, value8, value9));
        }
        let geometry = null;
        for (const value11 in value3) if (value11 === '_COLOR_0') {
          const value12 = value3[value11];
          value10.instanceColor = new Class_Jr(value12.array, value12.itemSize, value12.normalized);
        } else if (value11 !== 'TRANSLATION' && value11 !== 'ROTATION' && value11 !== 'SCALE') {
          if (geometry === null) {
            const geometry2 = value10.geometry;
            geometry = new Class_Ht();
            geometry.name = geometry2.name;
            for (const value13 in geometry2.attributes) {
              geometry.setAttribute(value13, geometry2.attributes[value13]);
            }
            for (const value13 in geometry2.morphAttributes) {
              geometry.morphAttributes[value13] = geometry2.morphAttributes[value13];
            }
            if (geometry2.index !== null) {
              geometry.setIndex(geometry2.index);
            }
            geometry.morphTargetsRelative = geometry2.morphTargetsRelative;
            for (const group of geometry2.groups) {
              geometry.addGroup(group.start, group.count, group.materialIndex);
            }
            if (geometry2.boundingBox !== null) {
              geometry.boundingBox = geometry2.boundingBox.clone();
            }
            if (geometry2.boundingSphere !== null) {
              geometry.boundingSphere = geometry2.boundingSphere.clone();
            }
            geometry.drawRange.start = geometry2.drawRange.start;
            geometry.drawRange.count = geometry2.drawRange.count;
            geometry.userData = Object.assign({}, geometry2.userData);
            value10.geometry = geometry;
          }
          const value12 = value3[value11];
          geometry.setAttribute(value11, new Class_Jr(value12.array, value12.itemSize, value12.normalized));
        }
        Class_ct.prototype.copy.call(value10, item);
        this.parser.assignFinalMaterial(value10);
        list2.push(value10);
      }
      return value4.isGroup ? (value4.clear(), value4.add(...list2), value4) : list2[0];
    }));
  }
}

const glTFText = 'glTF';

const const_Cs = 12;

const const_Nu2 = {
  JSON: 1313821514,
  BIN: 5130562
};

class Class_EM2 {
  constructor(arg) {
    this.name = const_Ye.KHR_BINARY_GLTF;
    this.content = null;
    this.body = null;
    const dataView = new DataView(arg, 0, const_Cs),
      textDecoder = new TextDecoder();
    if (this.header = {
      magic: textDecoder.decode(new Uint8Array(arg.slice(0, 4))),
      version: dataView.getUint32(4, true),
      length: dataView.getUint32(8, true)
    }, this.header.magic !== glTFText) throw new Error('THREE.GLTFLoader: Unsupported glTF-Binary header.');
    if (this.header.version < 2) throw new Error('THREE.GLTFLoader: Legacy binary file detected.');
    const value = this.header.length - const_Cs,
      dataView2 = new DataView(arg, const_Cs);
    let count = 0;
    for (; count < value;) {
      const uint32 = dataView2.getUint32(count, true);
      count += 4;
      const uint2 = dataView2.getUint32(count, true);
      if (count += 4, uint2 === const_Nu2.JSON) {
        const uint8Array = new Uint8Array(arg, const_Cs + count, uint32);
        this.content = textDecoder.decode(uint8Array);
      } else if (uint2 === const_Nu2.BIN) {
        const value2 = const_Cs + count;
        this.body = arg.slice(value2, value2 + uint32);
      }
      count += uint32;
    }
    if (this.content === null) throw new Error('THREE.GLTFLoader: JSON content not found.');
  }
}

class Class_TM {
  constructor(json, dracoLoader) {
    if (!dracoLoader) throw new Error('THREE.GLTFLoader: No DRACOLoader instance provided.');
    this.name = const_Ye.KHR_DRACO_MESH_COMPRESSION;
    this.json = json;
    this.dracoLoader = dracoLoader;
    this.dracoLoader.preload();
  }
  decodePrimitive(arg, arg2) {
    const json = this.json,
      dracoLoader = this.dracoLoader,
      bufferView = arg.extensions[this.name].bufferView,
      attributes = arg.extensions[this.name].attributes,
      value = {},
      value2 = {},
      value3 = {};
    for (const value4 in attributes) {
      const value5 = const_Qo2[value4] || value4.toLowerCase();
      value[value5] = attributes[value4];
    }
    for (const value4 in arg.attributes) {
      const value5 = const_Qo2[value4] || value4.toLowerCase();
      if (attributes[value4] !== undefined) {
        const value6 = json.accessors[arg.attributes[value4]],
          value7 = const_ts2[value6.componentType];
        value3[value5] = value7.name;
        value2[value5] = value6.normalized === true;
      }
    }
    return arg2.getDependency('bufferView', bufferView).then(function (result) {
      return new Promise(function (resolve, reject) {
        dracoLoader.decodeDracoFile(result, function (arg3) {
          for (const value4 in arg3.attributes) {
            const value5 = arg3.attributes[value4],
              normalized = value2[value4];
            if (normalized !== undefined) {
              value5.normalized = normalized;
            }
          }
          resolve(arg3);
        }, value, value3, workingColorSpace, reject);
      });
    });
  }
}

class Class_AM2 {
  constructor() {
    this.name = const_Ye.KHR_TEXTURE_TRANSFORM;
  }
  extendTexture(arg, arg2) {
    if ((arg2.texCoord === undefined || arg2.texCoord === arg.channel) && arg2.offset === undefined && arg2.rotation === undefined && arg2.scale === undefined) return arg;
    if (arg = arg.clone(), arg2.texCoord !== undefined && (arg.channel = arg2.texCoord), arg2.offset !== undefined && arg.offset.fromArray(arg2.offset), arg2.rotation !== undefined && (arg.rotation = arg2.rotation), arg2.scale !== undefined && arg.repeat.fromArray(arg2.scale), arg2.rotation !== undefined) {
      const value = Math.cos(arg.rotation),
        value2 = Math.sin(arg.rotation);
      arg.matrix.set(arg.repeat.x * value, arg.repeat.y * value2, arg.offset.x, -arg.repeat.x * value2, arg.repeat.y * value, arg.offset.y, 0, 0, 1);
      arg.matrixAutoUpdate = false;
    }
    return arg.needsUpdate = true, arg;
  }
}

class Class_wM3 {
  constructor() {
    this.name = const_Ye.KHR_MESH_QUANTIZATION;
  }
}

class Class_sh extends Class_ds {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
  copySampleValue_(arg) {
    const resultBuffer = this.resultBuffer,
      sampleValues = this.sampleValues,
      valueSize = this.valueSize,
      value = arg * valueSize * 3 + valueSize;
    for (let count = 0; count !== valueSize; count++) {
      resultBuffer[count] = sampleValues[value + count];
    }
    return resultBuffer;
  }
  interpolate_(arg, arg2, arg3, arg4) {
    const resultBuffer = this.resultBuffer,
      sampleValues = this.sampleValues,
      valueSize = this.valueSize,
      value = valueSize * 2,
      value2 = valueSize * 3,
      value3 = arg4 - arg2,
      value4 = (arg3 - arg2) / value3,
      value5 = value4 * value4,
      value6 = value5 * value4,
      value7 = arg * value2,
      value8 = value7 - value2,
      value9 = -2 * value6 + 3 * value5,
      value10 = value6 - value5,
      value11 = 1 - value9,
      value12 = value10 - value5 + value4;
    for (let count = 0; count !== valueSize; count++) {
      const value13 = sampleValues[value8 + count + valueSize],
        value14 = sampleValues[value8 + count + value] * value3,
        value15 = sampleValues[value7 + count + valueSize],
        value16 = sampleValues[value7 + count] * value3;
      resultBuffer[count] = value11 * value13 + value12 * value14 + value9 * value15 + value10 * value16;
    }
    return resultBuffer;
  }
}

const const_RM = new Class_Kn();

class Class_CM2 extends Class_sh {
  interpolate_(arg, arg2, arg3, arg4) {
    const value = super.interpolate_(arg, arg2, arg3, arg4);
    return const_RM.fromArray(value).normalize().toArray(value), value;
  }
}

const const_on = {
  POINTS: 0,
  LINES: 1,
  LINE_LOOP: 2,
  LINE_STRIP: 3,
  TRIANGLES: 4,
  TRIANGLE_STRIP: 5,
  TRIANGLE_FAN: 6
};

const const_ts2 = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
};

const const_Du = {
  9728: magFilter,
  9729: minFilter,
  9984: const_hd,
  9985: const_Br,
  9986: const_Ls,
  9987: minFilter2
};

const const_Uu = {
  33071: wrapR,
  33648: const_Yr,
  10497: const_ss
};

const const_Za2 = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16
};

const const_Qo2 = {
  POSITION: 'position',
  NORMAL: 'normal',
  TANGENT: 'tangent',
  TEXCOORD_0: 'uv',
  TEXCOORD_1: 'uv1',
  TEXCOORD_2: 'uv2',
  TEXCOORD_3: 'uv3',
  COLOR_0: 'color',
  WEIGHTS_0: 'skinWeight',
  JOINTS_0: 'skinIndex'
};

const const_ri = {
  scale: 'scale',
  translation: 'position',
  rotation: 'quaternion',
  weights: 'morphTargetInfluences'
};

const const_PM2 = {
  CUBICSPLINE: undefined,
  LINEAR,
  STEP: DefaultInterpolation
};

const const_Ja = {
  OPAQUE: 'OPAQUE',
  MASK: 'MASK',
  BLEND: 'BLEND'
};

function fn_LM(arg) {
  return arg.DefaultMaterial === undefined && (arg.DefaultMaterial = new Class_Ti({
    color: 16777215,
    emissive: 0,
    metalness: 1,
    roughness: 1,
    transparent: false,
    depthTest: true,
    side
  })), arg.DefaultMaterial;
}

function fn_bi(arg, arg2, arg3) {
  for (const value in arg3.extensions) {
    if (arg[value] === undefined) {
      arg2.userData.gltfExtensions = arg2.userData.gltfExtensions || {};
      arg2.userData.gltfExtensions[value] = arg3.extensions[value];
    }
  }
}

function fn_An(arg, arg2) {
  if (arg2.extras !== undefined) {
    if (typeof arg2.extras == 'object') {
      Object.assign(arg.userData, arg2.extras);
    } else {
      console.warn('THREE.GLTFLoader: Ignoring primitive type .extras, ' + arg2.extras);
    }
  }
}

function fn_IM3(arg, arg2, arg3) {
  let value = false,
    value2 = false,
    value3 = false;
  for (let count = 0, length = arg2.length; count < length; count++) {
    const value4 = arg2[count];
    if (value4.POSITION !== undefined && (value = true), value4.NORMAL !== undefined && (value2 = true), value4.COLOR_0 !== undefined && (value3 = true), value && value2 && value3) break;
  }
  if (!value && !value2 && !value3) return Promise.resolve(arg);
  const list = [],
    list2 = [],
    list3 = [];
  for (let count = 0, length = arg2.length; count < length; count++) {
    const value4 = arg2[count];
    if (value) {
      const value5 = value4.POSITION !== undefined ? arg3.getDependency('accessor', value4.POSITION) : arg.attributes.position;
      list.push(value5);
    }
    if (value2) {
      const value5 = value4.NORMAL !== undefined ? arg3.getDependency('accessor', value4.NORMAL) : arg.attributes.normal;
      list2.push(value5);
    }
    if (value3) {
      const value5 = value4.COLOR_0 !== undefined ? arg3.getDependency('accessor', value4.COLOR_0) : arg.attributes.color;
      list3.push(value5);
    }
  }
  return Promise.all([Promise.all(list), Promise.all(list2), Promise.all(list3)]).then(function (result) {
    const position = result[0],
      normal = result[1],
      color = result[2];
    return value && (arg.morphAttributes.position = position), value2 && (arg.morphAttributes.normal = normal), value3 && (arg.morphAttributes.color = color), arg.morphTargetsRelative = true, arg;
  });
}

function fn_NM2(arg, arg2) {
  if (arg.updateMorphTargets(), arg2.weights !== undefined) for (let count = 0, length = arg2.weights.length; count < length; count++) {
    arg.morphTargetInfluences[count] = arg2.weights[count];
  }
  if (arg2.extras && Array.isArray(arg2.extras.targetNames)) {
    const targetNames = arg2.extras.targetNames;
    if (arg.morphTargetInfluences.length === targetNames.length) {
      arg.morphTargetDictionary = {};
      for (let count = 0, length = targetNames.length; count < length; count++) {
        arg.morphTargetDictionary[targetNames[count]] = count;
      }
    } else {
      console.warn('THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.');
    }
  }
}

function fn_DM(arg) {
  let value;
  const extensions = arg.extensions && arg.extensions[const_Ye.KHR_DRACO_MESH_COMPRESSION];
  if (extensions ? value = 'draco:' + extensions.bufferView + ':' + extensions.indices + ':' + fn_Qa(extensions.attributes) : value = arg.indices + ':' + fn_Qa(arg.attributes) + ':' + arg.mode, arg.targets !== undefined) for (let count = 0, length = arg.targets.length; count < length; count++) {
    value += ':' + fn_Qa(arg.targets[count]);
  }
  return value;
}

function fn_Qa(arg) {
  let value = '';
  const value2 = Object.keys(arg).sort();
  for (let count = 0, length = value2.length; count < length; count++) {
    value += value2[count] + ':' + arg[value2[count]] + ';';
  }
  return value;
}

function fn_jo2(arg) {
  switch (arg) {
    case Int8Array:
      return 1 / 127;
    case Uint8Array:
      return 1 / 255;
    case Int16Array:
      return 1 / 32767;
    case Uint16Array:
      return 1 / 65535;
    default:
      throw new Error('THREE.GLTFLoader: Unsupported normalized accessor component type.');
  }
}

function fn_UM(arg) {
  return arg.search(/\.jpe?g($|\?)/i) > 0 || arg.search(/^data\:image\/jpeg/) === 0 ? 'image/jpeg' : arg.search(/\.webp($|\?)/i) > 0 || arg.search(/^data\:image\/webp/) === 0 ? 'image/webp' : arg.search(/\.ktx2($|\?)/i) > 0 || arg.search(/^data\:image\/ktx2/) === 0 ? 'image/ktx2' : 'image/png';
}

const const_FM2 = new Class_ia();

class Class_OM3 {
  constructor(json = {}, options = {}) {
    this.json = json;
    this.extensions = {};
    this.plugins = {};
    this.options = options;
    this.cache = new fn_rM();
    this.associations = new Map();
    this.primitiveCache = {};
    this.nodeCache = {};
    this.meshCache = {
      refs: {},
      uses: {}
    };
    this.cameraCache = {
      refs: {},
      uses: {}
    };
    this.lightCache = {
      refs: {},
      uses: {}
    };
    this.sourceCache = {};
    this.textureCache = {};
    this.nodeNamesUsed = {};
    let value = false,
      value2 = -1,
      value3 = false,
      value4 = -1;
    if (typeof navigator < 'u' && typeof navigator.userAgent < 'u') {
      const userAgent = navigator.userAgent;
      value = /^((?!chrome|android).)*safari/i.test(userAgent) === true;
      const value5 = userAgent.match(/Version\/(\d+)/);
      value2 = value && value5 ? parseInt(value5[1], 10) : -1;
      value3 = userAgent.indexOf('Firefox') > -1;
      value4 = value3 ? userAgent.match(/Firefox\/([0-9]+)\./)[1] : -1;
    }
    if (typeof createImageBitmap > 'u' || value && value2 < 17 || value3 && value4 < 98) {
      this.textureLoader = new Class_Um2(this.options.manager);
      this.textureLoader.setPriority(this.options.priority);
      this.textureLoader.setCache(this.options.cache);
    } else {
      this.textureLoader = new Class_Vm(this.options.manager);
      this.textureLoader.setPriority(this.options.priority);
      this.textureLoader.setCache(this.options.cache);
    }
    this.textureLoader.setCrossOrigin(this.options.crossOrigin);
    this.textureLoader.setWithCredentials(this.options.withCredentials);
    this.textureLoader.setRequestHeader(this.options.requestHeader);
    this.fileLoader = new Class_Gd(this.options.manager);
    this.fileLoader.setPriority(this.options.priority);
    this.fileLoader.setCache(this.options.cache);
    this.fileLoader.setResponseType('arraybuffer');
    if (this.options.withCredentials || this.options.crossOrigin === 'use-credentials') {
      this.fileLoader.setWithCredentials(true);
    }
  }
  setExtensions(extensions) {
    this.extensions = extensions;
  }
  setPlugins(plugins) {
    this.plugins = plugins;
  }
  parse(arg, arg2) {
    const parser = this,
      json = this.json,
      extensions = this.extensions;
    this.cache.removeAll();
    this.nodeCache = {};
    this._invokeAll(function (arg3) {
      return arg3._markDefs && arg3._markDefs();
    });
    Promise.all(this._invokeAll(function (arg3) {
      return arg3.beforeRoot && arg3.beforeRoot();
    })).then(function () {
      return Promise.all([parser.getDependencies('scene'), parser.getDependencies('animation'), parser.getDependencies('camera')]);
    }).then(function (result) {
      const value = {
        scene: result[0][json.scene || 0],
        scenes: result[0],
        animations: result[1],
        cameras: result[2],
        asset: json.asset,
        parser,
        userData: {}
      };
      return fn_bi(extensions, value, json), fn_An(value, json), Promise.all(parser._invokeAll(function (arg3) {
        return arg3.afterRoot && arg3.afterRoot(value);
      })).then(function () {
        for (const scene of value.scenes) {
          scene.updateMatrixWorld();
        }
        arg(value);
      });
    }).catch(arg2);
  }
  _markDefs() {
    const nodes = this.json.nodes || [],
      skins = this.json.skins || [],
      meshes = this.json.meshes || [];
    for (let count = 0, length = skins.length; count < length; count++) {
      const joints = skins[count].joints;
      for (let count2 = 0, length2 = joints.length; count2 < length2; count2++) {
        nodes[joints[count2]].isBone = true;
      }
    }
    for (let count = 0, length = nodes.length; count < length; count++) {
      const value = nodes[count];
      if (value.mesh !== undefined) {
        this._addNodeRef(this.meshCache, value.mesh);
        if (value.skin !== undefined) {
          meshes[value.mesh].isSkinnedMesh = true;
        }
      }
      if (value.camera !== undefined) {
        this._addNodeRef(this.cameraCache, value.camera);
      }
    }
  }
  _addNodeRef(arg, arg2) {
    if (arg2 !== undefined) {
      if (arg.refs[arg2] === undefined) {
        arg.refs[arg2] = arg.uses[arg2] = 0;
      }
      arg.refs[arg2]++;
    }
  }
  _getNodeRef(arg, arg2, arg3) {
    if (arg.refs[arg2] <= 1) return arg3;
    const value = arg3.clone(),
      fn = (arg4, arg5) => {
        const value2 = this.associations.get(arg4);
        if (value2 != null) {
          this.associations.set(arg5, value2);
        }
        for (const [item, item2] of arg4.children.entries()) {
          fn(item2, arg5.children[item]);
        }
      };
    return fn(arg3, value), value.name += '_instance_' + arg.uses[arg2]++, value;
  }
  _invokeOne(arg) {
    const value = Object.values(this.plugins);
    value.push(this);
    for (let count = 0; count < value.length; count++) {
      const value2 = arg(value[count]);
      if (value2) return value2;
    }
    return null;
  }
  _invokeAll(arg) {
    const value = Object.values(this.plugins);
    value.unshift(this);
    const list = [];
    for (let count = 0; count < value.length; count++) {
      const value2 = arg(value[count]);
      if (value2) {
        list.push(value2);
      }
    }
    return list;
  }
  getDependency(arg, arg2) {
    const value = arg + ':' + arg2;
    let accessor = this.cache.get(value);
    if (!accessor) {
      switch (arg) {
        case 'scene':
          accessor = this.loadScene(arg2);
          break;
        case 'node':
          accessor = this._invokeOne(function (arg3) {
            return arg3.loadNode && arg3.loadNode(arg2);
          });
          break;
        case 'mesh':
          accessor = this._invokeOne(function (arg3) {
            return arg3.loadMesh && arg3.loadMesh(arg2);
          });
          break;
        case 'accessor':
          accessor = this.loadAccessor(arg2);
          break;
        case 'bufferView':
          accessor = this._invokeOne(function (arg3) {
            return arg3.loadBufferView && arg3.loadBufferView(arg2);
          });
          break;
        case 'buffer':
          accessor = this.loadBuffer(arg2);
          break;
        case 'material':
          accessor = this._invokeOne(function (arg3) {
            return arg3.loadMaterial && arg3.loadMaterial(arg2);
          });
          break;
        case 'texture':
          accessor = this._invokeOne(function (arg3) {
            return arg3.loadTexture && arg3.loadTexture(arg2);
          });
          break;
        case 'skin':
          accessor = this.loadSkin(arg2);
          break;
        case 'animation':
          accessor = this._invokeOne(function (arg3) {
            return arg3.loadAnimation && arg3.loadAnimation(arg2);
          });
          break;
        case 'camera':
          accessor = this.loadCamera(arg2);
          break;
        default:
          if (accessor = this._invokeOne(function (arg3) {
            return arg3 != this && arg3.getDependency && arg3.getDependency(arg, arg2);
          }), !accessor) throw new Error('Unknown type: ' + arg);
          break;
      }
      this.cache.add(value, accessor);
    }
    return accessor;
  }
  getDependencies(arg) {
    let value = this.cache.get(arg);
    if (!value) {
      const value2 = this,
        value3 = this.json[arg + (arg === 'mesh' ? 'es' : 's')] || [];
      value = Promise.all(value3.map(function (item, index) {
        return value2.getDependency(arg, index);
      }));
      this.cache.add(arg, value);
    }
    return value;
  }
  loadBuffer(arg) {
    const value = this.json.buffers[arg],
      fileLoader = this.fileLoader;
    if (value.type && value.type !== 'arraybuffer') throw new Error('THREE.GLTFLoader: ' + value.type + ' buffer type is not supported.');
    if (value.uri === undefined && arg === 0) return Promise.resolve(this.extensions[const_Ye.KHR_BINARY_GLTF].body);
    const options = this.options;
    return new Promise(function (resolve, reject) {
      fileLoader.load(Class_Bs.resolveURL(value.uri, options.path), resolve, undefined, function () {
        reject(new Error('THREE.GLTFLoader: Failed to load buffer "' + value.uri + '".'));
      });
    });
  }
  loadBufferView(arg) {
    const value = this.json.bufferViews[arg];
    return this.getDependency('buffer', value.buffer).then(function (result) {
      const byteLength = value.byteLength || 0,
        byteOffset = value.byteOffset || 0;
      return result.slice(byteOffset, byteOffset + byteLength);
    });
  }
  loadAccessor(arg) {
    const value = this,
      json = this.json,
      value2 = this.json.accessors[arg];
    if (value2.bufferView === undefined && value2.sparse === undefined) {
      const value3 = const_Za2[value2.type],
        value4 = const_ts2[value2.componentType],
        value5 = value2.normalized === true,
        value6 = new value4(value2.count * value3);
      return Promise.resolve(new Class_un(value6, value3, value5));
    }
    const list = [];
    return value2.bufferView !== undefined ? list.push(this.getDependency('bufferView', value2.bufferView)) : list.push(null), value2.sparse !== undefined && (list.push(this.getDependency('bufferView', value2.sparse.indices.bufferView)), list.push(this.getDependency('bufferView', value2.sparse.values.bufferView))), Promise.all(list).then(function (result) {
      const value3 = result[0],
        value4 = const_Za2[value2.type],
        value5 = const_ts2[value2.componentType],
        BYTES_PER_ELEMENT = value5.BYTES_PER_ELEMENT,
        value6 = BYTES_PER_ELEMENT * value4,
        byteOffset = value2.byteOffset || 0,
        value7 = value2.bufferView !== undefined ? json.bufferViews[value2.bufferView].byteStride : undefined,
        normalized = value2.normalized === true;
      let value8, value9;
      if (value7 && value7 !== value6) {
        const value10 = Math.floor(byteOffset / value7),
          value11 = 'InterleavedBuffer:' + value2.bufferView + ':' + value2.componentType + ':' + value10 + ':' + value2.count;
        let value12 = value.cache.get(value11);
        if (!value12) {
          value8 = new value5(value3, value10 * value7, value2.count * value7 / BYTES_PER_ELEMENT);
          value12 = new Class_Pd(value8, value7 / BYTES_PER_ELEMENT);
          value.cache.add(value11, value12);
        }
        value9 = new Class_qs(value12, value4, byteOffset % value7 / BYTES_PER_ELEMENT, normalized);
      } else {
        if (value3 === null) {
          value8 = new value5(value2.count * value4);
        } else {
          value8 = new value5(value3, byteOffset, value2.count * value4);
        }
        value9 = new Class_un(value8, value4, normalized);
      }
      if (value2.sparse !== undefined) {
        const SCALAR = const_Za2.SCALAR,
          value10 = const_ts2[value2.sparse.indices.componentType],
          byteOffset2 = value2.sparse.indices.byteOffset || 0,
          byteOffset3 = value2.sparse.values.byteOffset || 0,
          value11 = new value10(result[1], byteOffset2, value2.sparse.count * SCALAR),
          value12 = new value5(result[2], byteOffset3, value2.sparse.count * value4);
        if (value3 !== null) {
          value9 = new Class_un(value9.array.slice(), value9.itemSize, value9.normalized);
        }
        value9.normalized = false;
        for (let count = 0, length = value11.length; count < length; count++) {
          const value13 = value11[count];
          if (value9.setX(value13, value12[count * value4]), value4 >= 2 && value9.setY(value13, value12[count * value4 + 1]), value4 >= 3 && value9.setZ(value13, value12[count * value4 + 2]), value4 >= 4 && value9.setW(value13, value12[count * value4 + 3]), value4 >= 5) throw new Error('THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.');
        }
        value9.normalized = normalized;
      }
      return value9;
    });
  }
  loadTexture(arg) {
    const json = this.json,
      options = this.options,
      source = json.textures[arg].source,
      value = json.images[source];
    let textureLoader = this.textureLoader;
    if (value.uri) {
      const handler = options.manager.getHandler(value.uri);
      if (handler !== null) {
        textureLoader = handler;
      }
    }
    return this.loadTextureImage(arg, source, textureLoader);
  }
  loadTextureImage(textures, arg, arg2) {
    const value = this,
      json = this.json,
      value2 = json.textures[textures],
      value3 = json.images[arg],
      value4 = (value3.uri || value3.bufferView) + ':' + value2.sampler;
    if (this.textureCache[value4]) return this.textureCache[value4];
    const value5 = this.loadImageSource(arg, arg2).then(function (result) {
      result.flipY = false;
      result.name = value2.name || value3.name || '';
      if (result.name === '' && typeof value3.uri == 'string' && value3.uri.startsWith('data:image/') === false) {
        result.name = value3.uri;
      }
      const value6 = (json.samplers || {})[value2.sampler] || {};
      return result.magFilter = const_Du[value6.magFilter] || minFilter, result.minFilter = const_Du[value6.minFilter] || minFilter2, result.wrapS = const_Uu[value6.wrapS] || const_ss, result.wrapT = const_Uu[value6.wrapT] || const_ss, result.generateMipmaps = !result.isCompressedTexture && result.minFilter !== magFilter && result.minFilter !== minFilter, value.associations.set(result, {
        textures
      }), result;
    }).catch(function () {
      return null;
    });
    return this.textureCache[value4] = value5, value5;
  }
  loadImageSource(arg, arg2) {
    const value = this,
      json = this.json,
      options = this.options;
    if (this.sourceCache[arg] !== undefined) return this.sourceCache[arg].then(result => result.clone());
    const value2 = json.images[arg],
      URL2 = self.URL || self.webkitURL;
    let uri = value2.uri || '',
      value3 = false,
      value4;
    if (arg2.isKTX2Loader === true && value2.bufferView !== undefined) {
      value4 = value.getDependency('bufferView', value2.bufferView).then(function (result) {
        return new Promise(function (resolve, reject) {
          arg2.parse(result, resolve, reject);
        });
      });
    } else {
      if (value2.bufferView !== undefined) {
        uri = value.getDependency('bufferView', value2.bufferView).then(function (result) {
          value3 = true;
          const blob = new Blob([result], {
            type: value2.mimeType
          });
          return uri = URL2.createObjectURL(blob), uri;
        });
      } else if (value2.uri === undefined) throw new Error('THREE.GLTFLoader: Image ' + arg + ' is missing URI and bufferView');
      value4 = Promise.resolve(uri).then(function (result) {
        return new Promise(function (resolve, reject) {
          let value6 = resolve;
          if (arg2.isImageBitmapLoader === true) {
            value6 = function (arg3) {
              const value7 = new Class_Mt(arg3);
              value7.needsUpdate = true;
              resolve(value7);
            };
          }
          arg2.load(Class_Bs.resolveURL(result, options.path), value6, undefined, reject);
        });
      });
    }
    const value5 = value4.then(function (result) {
      return value3 === true && URL2.revokeObjectURL(uri), fn_An(result, value2), result.userData.mimeType = value2.mimeType || fn_UM(value2.uri), result;
    }).catch(function (error) {
      throw console.error('THREE.GLTFLoader: Couldn\'t load texture', uri), error;
    });
    return this.sourceCache[arg] = value5, value5;
  }
  assignTexture(arg, arg2, arg3, colorSpace) {
    const value = this;
    return this.getDependency('texture', arg3.index).then(function (result) {
      if (!result) return null;
      if (arg3.texCoord !== undefined && arg3.texCoord > 0 && (result = result.clone(), result.channel = arg3.texCoord), value.extensions[const_Ye.KHR_TEXTURE_TRANSFORM]) {
        const value2 = arg3.extensions !== undefined ? arg3.extensions[const_Ye.KHR_TEXTURE_TRANSFORM] : undefined;
        if (value2) {
          const value3 = value.associations.get(result);
          result = value.extensions[const_Ye.KHR_TEXTURE_TRANSFORM].extendTexture(result, value2);
          value.associations.set(result, value3);
        }
      }
      return colorSpace !== undefined && (result.colorSpace = colorSpace), arg[arg2] = result, result;
    });
  }
  assignFinalMaterial(arg) {
    const geometry = arg.geometry;
    let material = arg.material;
    const value = geometry.attributes.tangent === undefined,
      value2 = geometry.attributes.color !== undefined,
      value3 = geometry.attributes.normal === undefined;
    if (arg.isPoints) {
      const value4 = 'PointsMaterial:' + material.uuid;
      let value5 = this.cache.get(value4);
      if (!value5) {
        value5 = new Class_Ud();
        Class_xn.prototype.copy.call(value5, material);
        value5.color.copy(material.color);
        value5.map = material.map;
        value5.sizeAttenuation = false;
        this.cache.add(value4, value5);
      }
      material = value5;
    } else if (arg.isLine) {
      const value4 = 'LineBasicMaterial:' + material.uuid;
      let value5 = this.cache.get(value4);
      if (!value5) {
        value5 = new Class_Tl();
        Class_xn.prototype.copy.call(value5, material);
        value5.color.copy(material.color);
        value5.map = material.map;
        this.cache.add(value4, value5);
      }
      material = value5;
    }
    if (value || value2 || value3) {
      let value4 = 'ClonedMaterial:' + material.uuid + ':';
      if (value) {
        value4 += 'derivative-tangents:';
      }
      if (value2) {
        value4 += 'vertex-colors:';
      }
      if (value3) {
        value4 += 'flat-shading:';
      }
      let value5 = this.cache.get(value4);
      if (!value5) {
        value5 = material.clone();
        if (value2) {
          value5.vertexColors = true;
        }
        if (value3) {
          value5.flatShading = true;
        }
        if (value) {
          if (value5.normalScale) {
            value5.normalScale.y *= -1;
          }
          if (value5.clearcoatNormalScale) {
            value5.clearcoatNormalScale.y *= -1;
          }
        }
        this.cache.add(value4, value5);
        this.associations.set(value5, this.associations.get(material));
      }
      material = value5;
    }
    arg.material = material;
  }
  getMaterialType() {
    return Class_Ti;
  }
  loadMaterial(materials) {
    const value = this,
      json = this.json,
      extensions = this.extensions,
      value2 = json.materials[materials];
    let materialType;
    const value3 = {},
      extensions2 = value2.extensions || {},
      list = [];
    if (extensions2[const_Ye.KHR_MATERIALS_UNLIT]) {
      const value4 = extensions[const_Ye.KHR_MATERIALS_UNLIT];
      materialType = value4.getMaterialType();
      list.push(value4.extendParams(value3, value2, value));
    } else {
      const pbrMetallicRoughness = value2.pbrMetallicRoughness || {};
      if (value3.color = new Class_Ae(1, 1, 1), value3.opacity = 1, Array.isArray(pbrMetallicRoughness.baseColorFactor)) {
        const baseColorFactor = pbrMetallicRoughness.baseColorFactor;
        value3.color.setRGB(baseColorFactor[0], baseColorFactor[1], baseColorFactor[2], workingColorSpace);
        value3.opacity = baseColorFactor[3];
      }
      if (pbrMetallicRoughness.baseColorTexture !== undefined) {
        list.push(value.assignTexture(value3, 'map', pbrMetallicRoughness.baseColorTexture, drawingBufferColorSpace));
      }
      value3.metalness = pbrMetallicRoughness.metallicFactor !== undefined ? pbrMetallicRoughness.metallicFactor : 1;
      value3.roughness = pbrMetallicRoughness.roughnessFactor !== undefined ? pbrMetallicRoughness.roughnessFactor : 1;
      if (pbrMetallicRoughness.metallicRoughnessTexture !== undefined) {
        list.push(value.assignTexture(value3, 'metalnessMap', pbrMetallicRoughness.metallicRoughnessTexture));
        list.push(value.assignTexture(value3, 'roughnessMap', pbrMetallicRoughness.metallicRoughnessTexture));
      }
      materialType = this._invokeOne(function (arg) {
        return arg.getMaterialType && arg.getMaterialType(materials);
      });
      list.push(Promise.all(this._invokeAll(function (arg) {
        return arg.extendMaterialParams && arg.extendMaterialParams(materials, value3);
      })));
    }
    if (value2.doubleSided === true) {
      value3.side = side3;
    }
    const alphaMode = value2.alphaMode || const_Ja.OPAQUE;
    if (alphaMode === const_Ja.BLEND ? (value3.transparent = true, value3.depthWrite = false) : (value3.transparent = false, alphaMode === const_Ja.MASK && (value3.alphaTest = value2.alphaCutoff !== undefined ? value2.alphaCutoff : 0.5)), value2.normalTexture !== undefined && materialType !== Class_ui && (list.push(value.assignTexture(value3, 'normalMap', value2.normalTexture)), value3.normalScale = new Class_Dl(1, 1), value2.normalTexture.scale !== undefined)) {
      const scale = value2.normalTexture.scale;
      value3.normalScale.set(scale, scale);
    }
    if (value2.occlusionTexture !== undefined && materialType !== Class_ui && (list.push(value.assignTexture(value3, 'aoMap', value2.occlusionTexture)), value2.occlusionTexture.strength !== undefined && (value3.aoMapIntensity = value2.occlusionTexture.strength)), value2.emissiveFactor !== undefined && materialType !== Class_ui) {
      const emissiveFactor = value2.emissiveFactor;
      value3.emissive = new Class_Ae().setRGB(emissiveFactor[0], emissiveFactor[1], emissiveFactor[2], workingColorSpace);
    }
    return value2.emissiveTexture !== undefined && materialType !== Class_ui && list.push(value.assignTexture(value3, 'emissiveMap', value2.emissiveTexture, drawingBufferColorSpace)), Promise.all(list).then(function () {
      const value4 = new materialType(value3);
      return value2.name && (value4.name = value2.name), fn_An(value4, value2), value.associations.set(value4, {
        materials
      }), value2.extensions && fn_bi(extensions, value4, value2), value4;
    });
  }
  createUniqueName(arg) {
    const value = Class_st2.sanitizeNodeName(arg || '');
    return value in this.nodeNamesUsed ? value + '_' + ++this.nodeNamesUsed[value] : (this.nodeNamesUsed[value] = 0, value);
  }
  loadGeometries(arg) {
    const value = this,
      extensions = this.extensions,
      primitiveCache = this.primitiveCache;
    function fn(arg2) {
      return extensions[const_Ye.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(arg2, value).then(function (result) {
        return fn_Fu(result, arg2, value);
      });
    }
    const list = [];
    for (let count = 0, length = arg.length; count < length; count++) {
      const primitive = arg[count],
        value2 = fn_DM(primitive),
        value3 = primitiveCache[value2];
      if (value3) {
        list.push(value3.promise);
      } else {
        let promise;
        if (primitive.extensions && primitive.extensions[const_Ye.KHR_DRACO_MESH_COMPRESSION]) {
          promise = fn(primitive);
        } else {
          promise = fn_Fu(new Class_Ht(), primitive, value);
        }
        if (primitive.mode === const_on.TRIANGLE_STRIP) {
          promise = promise.then(result => fn_Lu2(result, const_vd));
        } else {
          if (primitive.mode === const_on.TRIANGLE_FAN) {
            promise = promise.then(result => fn_Lu2(result, const_Xo2));
          }
        }
        primitiveCache[value2] = {
          primitive,
          promise
        };
        list.push(promise);
      }
    }
    return Promise.all(list);
  }
  loadMesh(meshes) {
    const value = this,
      json = this.json,
      extensions = this.extensions,
      value2 = json.meshes[meshes],
      primitives = value2.primitives,
      list = [];
    for (let count = 0, length = primitives.length; count < length; count++) {
      const value3 = primitives[count].material === undefined ? fn_LM(this.cache) : this.getDependency('material', primitives[count].material);
      list.push(value3);
    }
    return list.push(value.loadGeometries(primitives)), Promise.all(list).then(async function (result) {
      const value3 = result.slice(0, result.length - 1),
        value4 = result[result.length - 1],
        list2 = [];
      for (let count = 0, length = value4.length; count < length; count++) {
        const value6 = value4[count],
          value7 = primitives[count];
        let value8;
        const value9 = value3[count];
        if (value7.mode === const_on.TRIANGLES || value7.mode === const_on.TRIANGLE_STRIP || value7.mode === const_on.TRIANGLE_FAN || value7.mode === undefined) {
          const value10 = value2.isSkinnedMesh === true,
            value11 = value6.hasAttribute('skinIndex') && value6.hasAttribute('skinWeight');
          if (value10 && value11 === false) {
            console.warn('THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.');
          }
          value8 = value10 && value11 ? new Class_rm(value6, value9) : new Class_Pt(value6, value9);
          if (value8.isSkinnedMesh === true) {
            value8.normalizeSkinWeights();
          }
        } else if (value7.mode === const_on.LINES) {
          value8 = new Class_Dd(value6, value9);
        } else if (value7.mode === const_on.LINE_STRIP) {
          value8 = new Class_Al(value6, value9);
        } else if (value7.mode === const_on.LINE_LOOP) {
          value8 = new Class_um(value6, value9);
        } else if (value7.mode === const_on.POINTS) {
          value8 = new Class_dm(value6, value9);
        } else throw new Error('THREE.GLTFLoader: Primitive mode unsupported: ' + value7.mode);
        if (Object.keys(value8.geometry.morphAttributes).length > 0) {
          fn_NM2(value8, value2);
        }
        value8.name = value.createUniqueName(value2.name || 'mesh_' + meshes);
        fn_An(value8, value2);
        if (value7.extensions) {
          fn_bi(extensions, value8, value7);
        }
        value.assignFinalMaterial(value8);
        list2.push(value8);
      }
      for (let primitives2 = 0, length = list2.length; primitives2 < length; primitives2++) {
        value.associations.set(list2[primitives2], {
          meshes,
          primitives: primitives2
        });
      }
      if (list2.length === 1) return value2.extensions && fn_bi(extensions, list2[0], value2), list2[0];
      const value5 = new Class_St();
      if (value2.extensions) {
        fn_bi(extensions, value5, value2);
      }
      value.associations.set(value5, {
        meshes
      });
      for (let count = 0, length = list2.length; count < length; count++) {
        value5.add(list2[count]);
      }
      return value5;
    });
  }
  loadCamera(arg) {
    let value;
    const value2 = this.json.cameras[arg],
      value3 = value2[value2.type];
    if (!value3) {
      console.warn('THREE.GLTFLoader: Missing camera parameters.');
      return;
    }
    return value2.type === 'perspective' ? value = new Class_Kt(const_Up2.radToDeg(value3.yfov), value3.aspectRatio || 1, value3.znear || 1, value3.zfar || 2000000) : value2.type === 'orthographic' && (value = new Class_Cl(-value3.xmag, value3.xmag, value3.ymag, -value3.ymag, value3.znear, value3.zfar)), value2.name && (value.name = this.createUniqueName(value2.name)), fn_An(value, value2), Promise.resolve(value);
  }
  loadSkin(arg) {
    const value = this.json.skins[arg],
      list = [];
    for (let count = 0, length = value.joints.length; count < length; count++) {
      list.push(this._loadNodeShallow(value.joints[count]));
    }
    return value.inverseBindMatrices !== undefined ? list.push(this.getDependency('accessor', value.inverseBindMatrices)) : list.push(null), Promise.all(list).then(function (result) {
      const value2 = result.pop(),
        value3 = result,
        list2 = [],
        list3 = [];
      for (let count = 0, length = value3.length; count < length; count++) {
        const value4 = value3[count];
        if (value4) {
          list2.push(value4);
          const value5 = new Class_ia();
          if (value2 !== null) {
            value5.fromArray(value2.array, count * 16);
          }
          list3.push(value5);
        } else {
          console.warn('THREE.GLTFLoader: Joint "%s" could not be found.', value.joints[count]);
        }
      }
      return new Class_bl(list2, list3);
    });
  }
  loadAnimation(arg) {
    const json = this.json,
      value = this,
      value2 = json.animations[arg],
      value3 = value2.name ? value2.name : 'animation_' + arg,
      list = [],
      list2 = [],
      list3 = [],
      list4 = [],
      list5 = [];
    for (let count = 0, length = value2.channels.length; count < length; count++) {
      const value4 = value2.channels[count],
        value5 = value2.samplers[value4.sampler],
        target = value4.target,
        node = target.node,
        value6 = value2.parameters !== undefined ? value2.parameters[value5.input] : value5.input,
        value7 = value2.parameters !== undefined ? value2.parameters[value5.output] : value5.output;
      if (target.node !== undefined) {
        list.push(this.getDependency('node', node));
        list2.push(this.getDependency('accessor', value6));
        list3.push(this.getDependency('accessor', value7));
        list4.push(value5);
        list5.push(target);
      }
    }
    return Promise.all([Promise.all(list), Promise.all(list2), Promise.all(list3), Promise.all(list4), Promise.all(list5)]).then(function (result) {
      const value4 = result[0],
        value5 = result[1],
        value6 = result[2],
        value7 = result[3],
        value8 = result[4],
        list6 = [];
      for (let count = 0, length = value4.length; count < length; count++) {
        const value10 = value4[count],
          value11 = value5[count],
          value12 = value6[count],
          value13 = value7[count],
          value14 = value8[count];
        if (value10 === undefined) continue;
        if (value10.updateMatrix) {
          value10.updateMatrix();
        }
        const value15 = value._createAnimationTracks(value10, value11, value12, value13, value14);
        if (value15) for (let count2 = 0; count2 < value15.length; count2++) {
          list6.push(value15[count2]);
        }
      }
      const value9 = new Class_Rm2(value3, undefined, list6);
      return fn_An(value9, value2), value9;
    });
  }
  createNodeMesh(arg) {
    const json = this.json,
      value = this,
      value2 = json.nodes[arg];
    return value2.mesh === undefined ? null : value.getDependency('mesh', value2.mesh).then(function (result) {
      const value3 = value._getNodeRef(value.meshCache, value2.mesh, result);
      return value2.weights !== undefined && value3.traverse(function (arg2) {
        if (arg2.isMesh) for (let count = 0, length = value2.weights.length; count < length; count++) {
          arg2.morphTargetInfluences[count] = value2.weights[count];
        }
      }), value3;
    });
  }
  loadNode(arg) {
    const json = this.json,
      value = this,
      value2 = json.nodes[arg],
      value3 = value._loadNodeShallow(arg),
      list = [],
      children = value2.children || [];
    for (let count = 0, length = children.length; count < length; count++) {
      list.push(value.getDependency('node', children[count]));
    }
    const value4 = value2.skin === undefined ? Promise.resolve(null) : value.getDependency('skin', value2.skin);
    return Promise.all([value3, Promise.all(list), value4]).then(function (result) {
      const value5 = result[0],
        value6 = result[1],
        value7 = result[2];
      if (value7 !== null) {
        value5.traverse(function (arg2) {
          if (arg2.isSkinnedMesh) {
            arg2.bind(value7, const_FM2);
          }
        });
      }
      for (let count = 0, length = value6.length; count < length; count++) {
        value5.add(value6[count]);
      }
      if (value5.userData.pivot !== undefined && value6.length > 0) {
        const pivot = value5.userData.pivot,
          value8 = value6[0];
        value5.pivot = new Class_Ul().fromArray(pivot);
        value5.position.x -= pivot[0];
        value5.position.y -= pivot[1];
        value5.position.z -= pivot[2];
        value8.position.set(0, 0, 0);
        delete value5.userData.pivot;
      }
      return value5;
    });
  }
  _loadNodeShallow(nodes) {
    const json = this.json,
      extensions = this.extensions,
      value = this;
    if (this.nodeCache[nodes] !== undefined) return this.nodeCache[nodes];
    const value2 = json.nodes[nodes],
      name = value2.name ? value.createUniqueName(value2.name) : '',
      list = [],
      value3 = value._invokeOne(function (arg) {
        return arg.createNodeMesh && arg.createNodeMesh(nodes);
      });
    return value3 && list.push(value3), value2.camera !== undefined && list.push(value.getDependency('camera', value2.camera).then(function (result) {
      return value._getNodeRef(value.cameraCache, value2.camera, result);
    })), value._invokeAll(function (arg) {
      return arg.createNodeAttachment && arg.createNodeAttachment(nodes);
    }).forEach(function (item) {
      list.push(item);
    }), this.nodeCache[nodes] = Promise.all(list).then(function (result) {
      let value4;
      if (value2.isBone === true ? value4 = new Class_Nd() : result.length > 1 ? value4 = new Class_St() : result.length === 1 ? value4 = result[0] : value4 = new Class_ct(), value4 !== result[0]) for (let count = 0, length = result.length; count < length; count++) {
        value4.add(result[count]);
      }
      if (value2.name && (value4.userData.name = value2.name, value4.name = name), fn_An(value4, value2), value2.extensions && fn_bi(extensions, value4, value2), value2.matrix !== undefined) {
        const value5 = new Class_ia();
        value5.fromArray(value2.matrix);
        value4.applyMatrix4(value5);
      } else {
        if (value2.translation !== undefined) {
          value4.position.fromArray(value2.translation);
        }
        if (value2.rotation !== undefined) {
          value4.quaternion.fromArray(value2.rotation);
        }
        if (value2.scale !== undefined) {
          value4.scale.fromArray(value2.scale);
        }
      }
      if (!value.associations.has(value4)) {
        value.associations.set(value4, {});
      } else if (value2.mesh !== undefined && value.meshCache.refs[value2.mesh] > 1) {
        const value5 = value.associations.get(value4);
        value.associations.set(value4, {
          ...value5
        });
      }
      return value.associations.get(value4).nodes = nodes, value4;
    }), this.nodeCache[nodes];
  }
  loadScene(arg) {
    const extensions = this.extensions,
      value = this.json.scenes[arg],
      value2 = this,
      value3 = new Class_St();
    if (value.name) {
      value3.name = value2.createUniqueName(value.name);
    }
    fn_An(value3, value);
    if (value.extensions) {
      fn_bi(extensions, value3, value);
    }
    const nodes = value.nodes || [],
      list = [];
    for (let count = 0, length = nodes.length; count < length; count++) {
      list.push(value2.getDependency('node', nodes[count]));
    }
    return Promise.all(list).then(function (result) {
      for (let count = 0, length = result.length; count < length; count++) {
        const value4 = result[count];
        if (value4.parent !== null) {
          value3.add(fn_iM2(value4));
        } else {
          value3.add(value4);
        }
      }
      const fn = arg2 => {
        const map2 = new Map();
        for (const [association, association2] of value2.associations) {
          if (association instanceof Class_xn || association instanceof Class_Mt) {
            map2.set(association, association2);
          }
        }
        return arg2.traverse(arg3 => {
          const value4 = value2.associations.get(arg3);
          if (value4 != null) {
            map2.set(arg3, value4);
          }
        }), map2;
      };
      return value2.associations = fn(value3), value3;
    });
  }
  _createAnimationTracks(arg, arg2, arg3, arg4, arg5) {
    const list = [],
      value = arg.name ? arg.name : arg.uuid,
      list2 = [];
    function fn(arg6) {
      if (arg6.morphTargetInfluences) {
        list2.push(arg6.name ? arg6.name : arg6.uuid);
      }
    }
    if (const_ri[arg5.path] === const_ri.weights) {
      fn(arg);
      if (arg.isGroup) {
        arg.children.forEach(fn);
      }
    } else {
      list2.push(value);
    }
    let value2;
    switch (const_ri[arg5.path]) {
      case const_ri.weights:
        value2 = Class_Ks;
        break;
      case const_ri.rotation:
        value2 = Class_Zs;
        break;
      case const_ri.translation:
      case const_ri.scale:
        value2 = Class_ea;
        break;
      default:
        if (arg3.itemSize === 1) {
          value2 = Class_Ks;
        } else {
          value2 = Class_ea;
        }
        break;
    }
    const value3 = arg4.interpolation !== undefined ? const_PM2[arg4.interpolation] : LINEAR,
      value4 = this._getArrayFromAccessor(arg3);
    for (let count = 0, length = list2.length; count < length; count++) {
      const value5 = new value2(list2[count] + '.' + const_ri[arg5.path], arg2.array, value4, value3);
      if (arg4.interpolation === 'CUBICSPLINE') {
        this._createCubicSplineTrackInterpolant(value5);
      }
      list.push(value5);
    }
    return list;
  }
  _getArrayFromAccessor(arg) {
    let array = arg.array;
    if (arg.normalized) {
      const value = fn_jo2(array.constructor),
        float32Array4 = new Float32Array(array.length);
      for (let count = 0, length = array.length; count < length; count++) {
        float32Array4[count] = array[count] * value;
      }
      array = float32Array4;
    }
    return array;
  }
  _createCubicSplineTrackInterpolant(arg) {
    arg.createInterpolant = function (arg2) {
      const value = this instanceof Class_Zs ? Class_CM2 : Class_sh;
      return new value(this.times, this.values, this.getValueSize() / 3, arg2);
    };
    arg.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = true;
  }
}

function fn_BM(arg, arg2, arg3) {
  const attributes = arg2.attributes,
    boundingBox = new Class_Zn();
  if (attributes.POSITION !== undefined) {
    const value = arg3.json.accessors[attributes.POSITION],
      min = value.min,
      max = value.max;
    if (min !== undefined && max !== undefined) {
      if (boundingBox.set(new Class_Ul(min[0], min[1], min[2]), new Class_Ul(max[0], max[1], max[2])), value.normalized) {
        const value2 = fn_jo2(const_ts2[value.componentType]);
        boundingBox.min.multiplyScalar(value2);
        boundingBox.max.multiplyScalar(value2);
      }
    } else {
      console.warn('THREE.GLTFLoader: Missing min/max properties for accessor POSITION.');
      return;
    }
  } else return;
  const targets = arg2.targets;
  if (targets !== undefined) {
    const value = new Class_Ul(),
      value2 = new Class_Ul();
    for (let count = 0, length = targets.length; count < length; count++) {
      const value3 = targets[count];
      if (value3.POSITION !== undefined) {
        const value4 = arg3.json.accessors[value3.POSITION],
          min = value4.min,
          max = value4.max;
        if (min !== undefined && max !== undefined) {
          if (value2.setX(Math.max(Math.abs(min[0]), Math.abs(max[0]))), value2.setY(Math.max(Math.abs(min[1]), Math.abs(max[1]))), value2.setZ(Math.max(Math.abs(min[2]), Math.abs(max[2]))), value4.normalized) {
            const value5 = fn_jo2(const_ts2[value4.componentType]);
            value2.multiplyScalar(value5);
          }
          value.max(value2);
        } else {
          console.warn('THREE.GLTFLoader: Missing min/max properties for accessor POSITION.');
        }
      }
    }
    boundingBox.expandByVector(value);
  }
  arg.boundingBox = boundingBox;
  const boundingSphere = new Class_Fn();
  boundingBox.getCenter(boundingSphere.center);
  boundingSphere.radius = boundingBox.min.distanceTo(boundingBox.max) / 2;
  arg.boundingSphere = boundingSphere;
}

function fn_Fu(arg, arg2, arg3) {
  const attributes = arg2.attributes,
    list = [];
  function fn(arg4, arg5) {
    return arg3.getDependency('accessor', arg4).then(function (result) {
      arg.setAttribute(arg5, result);
    });
  }
  for (const value in attributes) {
    const value2 = const_Qo2[value] || value.toLowerCase();
    if (!(value2 in arg.attributes)) {
      list.push(fn(attributes[value], value2));
    }
  }
  if (arg2.indices !== undefined && !arg.index) {
    const value = arg3.getDependency('accessor', arg2.indices).then(function (result) {
      arg.setIndex(result);
    });
    list.push(value);
  }
  return const_Se.workingColorSpace !== workingColorSpace && 'COLOR_0' in attributes && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${const_Se.workingColorSpace}" not supported.`), fn_An(arg, arg2), fn_BM(arg, arg2, arg3), Promise.all(list).then(function () {
    return arg2.targets !== undefined ? fn_IM3(arg, arg2.targets, arg3) : arg;
  });
}
