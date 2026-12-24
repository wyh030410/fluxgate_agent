import { computed, ref, watch } from "vue";
import { isAbortError } from "@/shared/lib/assistantStream.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import { createStreamingText } from "@/ui/streaming-text/lib/staticThumb.js";
import { fn_Oo } from "@/pages/director/lib/taskProgress.js";
import { fn_directorErrorGenerateFailed } from "@/pages/director/lib/flowEditing.js";

export function fn_directorShotPromptRequired(arg) {
  const {
      projectId,
      selectedShot,
      editParams,
      editAudio,
      editConfigId,
      editModel,
      editUseParentLastFrame,
      refImageList,
      promptSaved,
      shots,
      buildNodes,
      t,
      promptStyle,
      resolveModelForGenerate,
      generateCount,
      exports
    } = arg,
    editPrompt = ref(''),
    editMode = ref('t2v'),
    polishing = ref(false),
    polishingStreamText = ref(''),
    polishingStep = ref('');
  let polishAbortCtrl = null;
  const streamingText = createStreamingText(arg2 => {
    polishingStreamText.value = arg2.streamingText;
    polishingStep.value = arg2.step;
  });
  function cancelPolish() {
    if (polishAbortCtrl) {
      polishAbortCtrl.abort();
      polishAbortCtrl = null;
    }
    streamingText.abort();
    polishing.value = false;
  }
  const submittingForShot = ref(null),
    {
      progressActiveCount,
      progressActiveTakes,
      previewingTake,
      previewVideo,
      startProgressPoll,
      stopProgressPoll,
      markGenerationStarted
    } = fn_directorErrorGenerateFailed(projectId, reloadProject);
  arg.paramsDebounceTimer = null;
  function saveParamsDebounced() {
    if (arg.paramsDebounceTimer) {
      clearTimeout(arg.paramsDebounceTimer);
    }
    arg.paramsDebounceTimer = setTimeout(() => {
      arg.paramsDebounceTimer = null;
      if (selectedShot.value) {
        directorAPI.updateShot(selectedShot.value.id, {
          params: editParams.value
        }).catch(() => {});
      }
    }, 800);
  }
  watch(selectedShot, (arg2, arg3) => {
    if (polishing.value && arg3 && arg2?.id !== arg3.id && cancelPolish(), !arg2) return;
    editPrompt.value = arg2.prompt ?? '';
    editMode.value = arg2.mode ?? 't2v';
    editParams.value = {
      ...(arg2.params || {})
    };
    editAudio.value = !!arg2.generate_audio;
    editConfigId.value = arg2.config_id ?? null;
    editModel.value = arg2.model ?? null;
    editUseParentLastFrame.value = !!arg2.use_parent_last_frame;
    const reference_images = arg2.reference_images;
    if (Array.isArray(reference_images)) {
      refImageList.value = reference_images;
    } else if (typeof reference_images == 'string') try {
      refImageList.value = JSON.parse(reference_images);
    } catch {
      refImageList.value = [];
    } else {
      refImageList.value = [];
    }
    promptSaved.value = false;
  }, {
    immediate: true
  });
  async function savePrompt() {
    if (!selectedShot.value) return;
    const id = selectedShot.value.id,
      prompt = editPrompt.value;
    if (prompt !== selectedShot.value.prompt) try {
      await directorAPI.updateShot(id, {
        prompt
      });
      const index = shots.value.findIndex(shot => shot.id === id);
      if (index >= 0) {
        shots.value[index] = {
          ...shots.value[index],
          prompt
        };
      }
      promptSaved.value = true;
      if (arg.promptSavedTimer) {
        clearTimeout(arg.promptSavedTimer);
      }
      arg.promptSavedTimer = setTimeout(() => {
        promptSaved.value = false;
      }, 2000);
    } catch (error) {
      showError(error);
    }
  }
  async function saveShotField(arg2, arg3) {
    if (!selectedShot.value) return;
    const id = selectedShot.value.id;
    try {
      await directorAPI.updateShot(id, {
        [arg2]: arg3
      });
      const index = shots.value.findIndex(shot => shot.id === id);
      if (index >= 0) {
        shots.value[index] = {
          ...shots.value[index],
          [arg2]: arg3
        };
      }
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  async function saveShotFields(arg2) {
    if (!selectedShot.value) return;
    const id = selectedShot.value.id;
    try {
      await directorAPI.updateShot(id, arg2);
      const index = shots.value.findIndex(shot => shot.id === id);
      if (index >= 0) {
        shots.value[index] = {
          ...shots.value[index],
          ...arg2
        };
      }
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  async function handleParentChange(arg2) {
    const target = arg2.target.value,
      value = target ? Number(target) : null;
    await saveShotField('parent_shot_id', value);
    if (value) {
      saveShotField('mode', 'i2v');
    } else {
      saveShotField('mode', 't2v');
    }
  }
  const otherShots = computed(() => selectedShot.value ? shots.value.filter(shot => shot.id !== selectedShot.value.id) : []);
  async function polishPrompt() {
    if (!selectedShot.value || polishing.value) return;
    if (!editPrompt.value.trim()) {
      toast2.error(t('director.shot.promptRequired'));
      return;
    }
    if (arg.promptSavedTimer) {
      clearTimeout(arg.promptSavedTimer);
      arg.promptSavedTimer = null;
    }
    const id = selectedShot.value.id,
      value = editPrompt.value,
      abortController = new AbortController();
    polishAbortCtrl = abortController;
    polishing.value = true;
    streamingText.begin('starting');
    try {
      const value2 = await directorAPI.streamPolishPrompt(id, value, editParams.value, promptStyle.value, {
        onStep: arg2 => streamingText.setStep(arg2),
        onTextDelta: arg2 => {
          streamingText.pushDelta(arg2);
        },
        onTextReset: () => streamingText.resetText()
      }, abortController.signal);
      if (abortController.signal.aborted || selectedShot.value?.id !== id) {
        streamingText.abort();
        return;
      }
      await streamingText.commit(value2?.polished, {
        applyDraft: value3 => {
          editPrompt.value = value3;
        },
        markSaved: async () => {
          await savePrompt();
        }
      });
      if (value2?.model) {
        toast2.success(t('director.shot.polishedWith', {
          model: value2.model
        }));
      }
    } catch (error) {
      if (isAbortError(error) || abortController.signal.aborted) {
        streamingText.abort();
        return;
      }
      streamingText.fail();
      showError(error);
    } finally {
      if (polishAbortCtrl === abortController) {
        polishAbortCtrl = null;
        polishing.value = false;
      }
    }
  }
  async function generateShot(arg2, arg3 = true) {
    const value = arg2 ?? selectedShot.value;
    if (value && submittingForShot.value !== value.id) {
      submittingForShot.value = value.id;
      await savePrompt();
      try {
        const value2 = value.media === 'image',
          value3 = value2 ? {
            config_id: value.config_id ?? null,
            model: value.model ?? null
          } : resolveModelForGenerate(editConfigId.value, editModel.value),
          value4 = await directorAPI.generateShot(value.id, {
            count: value2 ? Math.min(generateCount.value, arg.imageShotMaxCount.value) : generateCount.value,
            config_id: value3.config_id ?? undefined,
            model: value3.config_id != null ? value3.model ?? undefined : undefined,
            fanout: value2 ? false : arg3
          });
        arg.reportDroppedInputs(value4?.inputs_dropped);
        await reloadProject();
        markGenerationStarted();
        startProgressPoll();
      } catch (error) {
        showError(error);
      } finally {
        submittingForShot.value = null;
      }
    }
  }
  async function reloadProject() {
    try {
      const seq = arg.flowMutations.seq,
        project = await directorAPI.getProject(projectId);
      shots.value = project.shots;
      exports.value = project.exports;
      if (arg.flowMutations.seq === seq) {
        arg.flowEdges.value = project.edges ?? [];
      }
      buildNodes();
    } catch {}
  }
  return {
    editPrompt,
    editMode,
    polishing,
    polishingStreamText,
    polishingStep,
    polishAbortCtrl,
    polishDraftGuard: streamingText,
    cancelPolish,
    submittingForShot,
    progressActiveCount,
    progressActiveTakes,
    previewingTake,
    previewVideo,
    startProgressPoll,
    stopProgressPoll,
    saveParamsDebounced,
    savePrompt,
    saveShotField,
    saveShotFields,
    onParentChange: handleParentChange,
    otherShots,
    polishPrompt,
    generateShot,
    reloadProject
  };
}

export function fn_directorCutNoVideoHint(arg) {
  const {
      shots,
      scenes,
      t,
      activeSceneId,
      nodes: nodes3,
      selectedShotId,
      previewVideo,
      addContinuationShot,
      buildNodes,
      generateShot,
      reloadProject,
      confirmDeleteShot,
      confirmDialog
    } = arg,
    ctxMenu = ref(null),
    showCutPreview = ref(false),
    cutPreviewThroughShotId = ref(undefined),
    cutPreviewStartShotId = ref(undefined),
    previewingShotId = ref(null),
    canPlayCut = computed(() => fn_Oo(arg.videoShots.value, scenes.value).playableCount > 0);
  function canPlayCutForShot(through) {
    return fn_Oo(arg.videoShots.value, scenes.value, {
      through
    }).playableCount > 0;
  }
  function openCutPreview(arg2) {
    if (fn_Oo(arg.videoShots.value, scenes.value, arg2?.throughShotId ? {
      through: arg2.throughShotId
    } : {}).playableCount === 0) {
      toast2.info(t('director.cut.noVideoHint'));
      return;
    }
    cutPreviewThroughShotId.value = arg2?.throughShotId;
    cutPreviewStartShotId.value = arg2?.startShotId;
    showCutPreview.value = true;
  }
  function closeCutPreview() {
    showCutPreview.value = false;
    previewingShotId.value = null;
  }
  function handlePreviewPlayingShotChange(value) {
    if (previewingShotId.value = value, value != null) {
      const value2 = shots.value.find(shot => shot.id === value);
      if (value2 && activeSceneId.value !== value2.scene_id) {
        activeSceneId.value = value2.scene_id;
      }
    }
  }
  watch(previewingShotId, arg2 => {
    nodes3.value = nodes3.value.map(item => ({
      ...item,
      data: {
        ...item.data,
        isPlayingInPreview: arg2 != null && Number(item.id) === arg2
      }
    }));
  });
  function handleShotContextMenu(shot, arg2) {
    arg2.preventDefault();
    ctxMenu.value = {
      shot,
      x: arg2.clientX,
      y: arg2.clientY
    };
  }
  function descendantCount(arg2) {
    let count = 0;
    const list = [arg2],
      set = new Set([arg2]);
    for (; list.length;) {
      const value = list.pop();
      for (const shot of shots.value) {
        if (shot.parent_shot_id === value && !set.has(shot.id)) {
          set.add(shot.id);
          list.push(shot.id);
          count++;
        }
      }
    }
    return count;
  }
  function handleCtxPlay(arg2) {
    ctxMenu.value = null;
    selectedShotId.value = arg2.id;
    if (arg2.selected_take) {
      previewVideo(arg2.selected_take);
    }
  }
  async function handleCtxContinue(arg2) {
    ctxMenu.value = null;
    await addContinuationShot(arg2);
  }
  async function handleCtxDetach(arg2) {
    ctxMenu.value = null;
    try {
      await directorAPI.updateShot(arg2.id, {
        parent_shot_id: null,
        mode: 't2v'
      });
      const index = shots.value.findIndex(shot => shot.id === arg2.id);
      if (index >= 0) {
        shots.value[index] = {
          ...shots.value[index],
          parent_shot_id: null,
          mode: 't2v'
        };
      }
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  function handleCtxDownload(arg2) {
    ctxMenu.value = null;
    const video_url = arg2.selected_take?.video_url;
    if (!video_url) return;
    const element = document.createElement('a');
    element.href = video_url.startsWith('/') || /^https?:/i.test(video_url) ? video_url : `/${video_url}`;
    element.download = `${arg2.code || `shot-${arg2.id}`}.mp4`;
    document.body.appendChild(element);
    element.click();
    element.remove();
  }
  async function handleCtxGenerate(arg2) {
    ctxMenu.value = null;
    selectedShotId.value = arg2.id;
    await generateShot(arg2, true);
  }
  async function handleCtxGenerateFanout(arg2) {
    ctxMenu.value = null;
    selectedShotId.value = arg2.id;
    await generateShot(arg2, true);
  }
  async function handleCtxActivate(arg2) {
    ctxMenu.value = null;
    try {
      await directorAPI.activateShot(arg2.id);
      await reloadProject();
    } catch (error) {
      showError(error);
    }
  }
  async function handleCtxDuplicate(arg2) {
    ctxMenu.value = null;
    try {
      await directorAPI.duplicateShot(arg2.id);
      await reloadProject();
    } catch (error) {
      showError(error);
    }
  }
  function handleCtxDelete(arg2) {
    ctxMenu.value = null;
    confirmDeleteShot(arg2);
  }
  function handleCtxDeleteCascade(arg2) {
    ctxMenu.value = null;
    confirmDialog.value = {
      title: t('director.shot.deleteShot'),
      message: t('director.shot.deleteConfirm', {
        code: arg2.code || `#${arg2.id}`
      }),
      onConfirm: async () => {
        try {
          await directorAPI.deleteShot(arg2.id, true);
          await reloadProject();
          if (selectedShotId.value === arg2.id) {
            selectedShotId.value = null;
          }
        } catch (error) {
          showError(error);
        }
      }
    };
  }
  function handleCtxViewCutFrom(arg2) {
    ctxMenu.value = null;
    openCutPreview({
      throughShotId: arg2.id,
      startShotId: arg2.id
    });
  }
  function handleCutPreviewAdopt(arg2) {
    directorAPI.activateShot(arg2).then(() => reloadProject()).catch(error => showError(error));
    closeCutPreview();
  }
  return {
    ctxMenu,
    showCutPreview,
    cutPreviewThroughShotId,
    cutPreviewStartShotId,
    previewingShotId,
    canPlayCut,
    canPlayCutForShot,
    openCutPreview,
    closeCutPreview,
    onPreviewPlayingShotChange: handlePreviewPlayingShotChange,
    onShotContextMenu: handleShotContextMenu,
    descendantCount,
    onCtxPlay: handleCtxPlay,
    onCtxContinue: handleCtxContinue,
    onCtxDetach: handleCtxDetach,
    onCtxDownload: handleCtxDownload,
    onCtxGenerate: handleCtxGenerate,
    onCtxGenerateFanout: handleCtxGenerateFanout,
    onCtxActivate: handleCtxActivate,
    onCtxDuplicate: handleCtxDuplicate,
    onCtxDelete: handleCtxDelete,
    onCtxDeleteCascade: handleCtxDeleteCascade,
    onCtxViewCutFrom: handleCtxViewCutFrom,
    onCutPreviewAdopt: handleCutPreviewAdopt
  };
}
