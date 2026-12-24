import { reactive } from "vue";
import { i18n } from "@/shared/lib/i18n.js";

const state2 = reactive({
  active: false,
  phase: '',
  percent: 0,
  message: ''
});

function fn_migratePhasesValidating(arg) {
  const t = i18n.global.t,
    value = {
      validating: 'migrate.phases.validating',
      stopping: 'migrate.phases.stopping',
      moving: 'migrate.phases.moving',
      config: 'migrate.phases.config',
      restarting: 'migrate.phases.restarting',
      done: 'migrate.phases.done',
      error: 'migrate.phases.error'
    };
  return value[arg] ? t(value[arg]) : arg;
}

export function fn_migratePhasesMovingProgress() {
  function begin() {
    state2.active = true;
    state2.phase = 'validating';
    state2.percent = 0;
    state2.message = fn_migratePhasesValidating('validating');
  }
  function update(arg) {
    state2.phase = arg.phase;
    if (arg.phase === 'moving' && arg.totalBytes) {
      state2.percent = Math.min(99, Math.round((arg.copiedBytes ?? 0) / arg.totalBytes * 100));
      state2.message = i18n.global.t('migrate.phases.movingProgress', {
        copied: fn_ly(arg.copiedBytes ?? 0),
        total: fn_ly(arg.totalBytes)
      });
    } else {
      state2.message = arg.message || fn_migratePhasesValidating(arg.phase);
      if (arg.phase === 'done') {
        state2.percent = 100;
      }
    }
  }
  function end() {
    state2.active = false;
  }
  return {
    state: state2,
    begin,
    update,
    end
  };
}

function fn_ly(arg) {
  return arg >= 1024 ** 3 ? `${(arg / 1024 ** 3).toFixed(1)} GB` : arg >= 1024 ** 2 ? `${(arg / 1024 ** 2).toFixed(0)} MB` : arg >= 1024 ? `${(arg / 1024).toFixed(0)} KB` : `${arg} B`;
}
