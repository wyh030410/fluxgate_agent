<script lang="ts">
import { computed, createVNode, defineComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { api } from "@/shared/lib/api.js";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { fn_SS2, useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { fn_bo2, fn_ml } from "@/shared/lib/providerIcons.js";
import UsageMeter from "@/shared/UsageMeter.vue";

function fn_Vte(arg, arg2 = true) {
  const value = Number(arg) || 0;
  return arg2 ? value >= 100000000 ? `${(value / 100000000).toFixed(2)}\u4EBF` : value >= 10000 ? `${(value / 10000).toFixed(1)}\u4E07` : value.toLocaleString('en-US') : value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : value >= 1000 ? `${(value / 1000).toFixed(1)}K` : value.toLocaleString('en-US');
}
function fn_zte(arg) {
  if (!arg) return '—';
  const value = Date.parse(arg);
  if (!Number.isFinite(value)) return String(arg).slice(0, 10);
  const date = new Date(value + 8 * 3600000),
    fn = arg2 => String(arg2).padStart(2, '0');
  return `${date.getUTCFullYear()}-${fn(date.getUTCMonth() + 1)}-${fn(date.getUTCDate())}`;
}
const const_integrationSubscription = {
  subscriptions: () => api.get('/integration/subscription'),
  usage: (arg, arg2) => api.get('/integration/usage/' + arg + '?range=' + arg2)
};

export default defineComponent({
  __name: 'SettingsUsageSection',
  setup() {
    const {
        t,
        locale
      } = useI18n(),
      desktopStatus = useDesktopStatus(),
      {
        loggedIn,
        overview,
        activePlanName: activePlanName2,
        loggingIn,
        statusLoaded
      } = desktopStatus,
      fn = (arg, arg2) => t('account.page.' + arg, arg2 ?? {}),
      fn2 = arg => fn_Vte(arg, locale.value === 'zh'),
      fn3 = arg => arg == null ? '—' : fn_bo2(arg),
      list = ['today', '7d', '30d'],
      state4 = ref('today'),
      state5 = ref([]),
      state6 = ref({}),
      state7 = ref({}),
      state8 = ref({}),
      state9 = ref(false),
      nowMs = ref(Date.now()),
      computedValue = computed(() => fn_SS2(state5.value, {
        '5h': fn('subWin5h'),
        daily: fn('subWinDay'),
        weekly: fn('subWinWeek'),
        monthly: fn('subWinMonth'),
        quota: fn('subWinQuota'),
        '1d': fn('subWin1d'),
        '7d': fn('subWin7d')
      }));
    let value = null,
      count = 0;
    async function fn4() {
      if (!loggedIn.value) return;
      const value2 = ++count,
        fn15 = (arg, arg2) => const_integrationSubscription.usage(arg, arg2).catch(() => null);
      state9.value = true;
      desktopStatus.refreshOverview();
      const [value3, value4, value5, value6] = await Promise.all([const_integrationSubscription.subscriptions().catch(() => []), Promise.all(list.map(item => fn15('summary', item))), Promise.all(['7d', '30d'].map(item => fn15('trend', item))), Promise.all(list.map(item => fn15('models', item)))]);
      if (value2 === count) {
        state5.value = value3;
        state6.value = {
          today: value4[0],
          '7d': value4[1],
          '30d': value4[2]
        };
        state7.value = {
          '7d': value5[0],
          '30d': value5[1]
        };
        state8.value = {
          today: value6[0],
          '7d': value6[1],
          '30d': value6[2]
        };
        state9.value = false;
      }
    }
    onMounted(() => {
      value = setInterval2(() => {
        nowMs.value = Date.now();
      }, 60000);
      fn4();
    });
    onBeforeUnmount(() => {
      count++;
      clearInterval(value);
    });
    watch(loggedIn, arg => {
      if (arg) {
        fn4();
      }
    });
    const fn5 = (Arg, arg, arg2) => createVNode(Arg, arg, arg2),
      fn6 = arg => fn5('div', {
        class: 'usage-empty-line'
      }, fn(arg)),
      fn7 = () => fn5('div', {
        class: 'usage-skeleton'
      }),
      fn8 = () => [fn5('div', {
        class: 'usage-title-row'
      }, [fn5('h2', {
        class: 'settings-title',
        'data-testid': 'usage-section-title'
      }, fn('yourUsageTitle'))]), fn5('section', {
        class: 'card usage-login-card',
        'data-testid': 'account-login-guide'
      }, [fn5('h3', {
        class: 'usage-card-title serif'
      }, fn('loginGuideTitle')), fn5('p', {
        class: 'usage-login-desc'
      }, fn('loginGuideDesc')), fn5('div', null, [fn5('button', {
        type: 'button',
        class: 'sh-btn sh-btn-primary',
        disabled: loggingIn.value,
        'data-testid': 'account-login-btn',
        onClick: () => desktopStatus.startLogin()
      }, t('account.login'))])])],
      fn9 = () => fn5('section', {
        class: ['card usage-card', {
          'is-quiet': !computedValue.value.length
        }],
        'data-testid': 'account-card-subscription'
      }, [fn5('div', {
        class: 'usage-card-head'
      }, [fn5('h3', {
        class: 'usage-card-title serif'
      }, fn('subTitle'))]), computedValue.value.length ? fn5('div', {
        class: 'usage-sub-groups',
        'data-testid': 'account-sub-list'
      }, computedValue.value.map((item, index) => fn5('div', {
        key: index,
        class: 'usage-sub-group'
      }, [fn5('div', {
        class: 'usage-sub-group-head'
      }, [fn5('span', {
        class: 'usage-sub-plan-name'
      }, item.plan_name || ''), item.expires_at ? fn5('span', {
        class: 'usage-sub-exp'
      }, fn('subExpires', {
        date: fn_zte(item.expires_at)
      })) : null]), fn5('div', {
        class: 'usage-meter-stack'
      }, item.meters.map(meter => fn5(UsageMeter, {
        key: meter.key,
        mode: 'quota',
        label: meter.label,
        used: meter.used,
        limit: meter.limit,
        'resets-at': meter.resets_at,
        'now-ms': nowMs.value
      })))]))) : state9.value ? fn7() : fn5('p', {
        class: 'usage-sub-empty',
        'data-testid': 'account-sub-empty'
      }, fn('subStudioEmpty'))]),
      handleClick = () => window.__fluxgateContactDeveloper?.(),
      fn10 = () => fn5('section', {
        class: 'card usage-balance-card',
        'data-testid': 'account-card-balance'
      }, [fn5('div', {
        class: 'usage-balance-top'
      }, [fn5('div', {
        class: 'usage-balance-copy'
      }, [fn5('h3', {
        class: 'usage-card-title serif'
      }, t('account.balance')), fn5('p', {
        class: 'usage-billing-note',
        'data-testid': 'account-billing-note'
      }, fn('billingNote'))]), fn5('div', {
        class: 'usage-balance-amount',
        'data-testid': 'account-balance-value'
      }, fn3(overview.value?.balance?.available))]), fn5('div', {
        class: 'usage-balance-foot'
      }, [fn5('div', {
        class: 'usage-balance-actions'
      }, [fn5('button', {
        type: 'button',
        class: 'sh-btn sh-btn-primary',
        'data-testid': 'account-recharge-btn',
        onClick: handleClick
      }, t('account.recharge')), fn5('button', {
        type: 'button',
        class: 'sh-btn sh-btn-secondary',
        'data-testid': 'account-view-plans-btn',
        onClick: handleClick
      }, t('account.viewPlans'))])])]),
      fn11 = () => fn5('div', {
        class: 'usage-range-cards',
        role: 'tablist',
        'data-testid': 'account-usage-range'
      }, list.map((value2, index) => fn5('button', {
        key: value2,
        type: 'button',
        role: 'tab',
        class: ['usage-range-card', {
          'is-active': state4.value === value2
        }],
        'aria-selected': state4.value === value2,
        'data-testid': 'account-range-' + value2,
        onClick: () => {
          state4.value = value2;
        }
      }, [fn5('span', {
        class: 'usage-range-label'
      }, fn(['rangeToday', 'range7d', 'range30d'][index])), fn5('span', {
        class: 'usage-range-amount'
      }, fn3(state6.value[value2]?.cost_usd))]))),
      fn12 = () => {
        const value2 = state4.value === '30d' ? '30d' : '7d',
          value3 = state7.value[value2],
          value4 = Math.max(0.01, ...(value3 ?? []).map(item => item.cost_usd));
        return fn5('div', {
          class: 'usage-block'
        }, [fn5('div', {
          class: 'usage-sub-heading-row'
        }, [fn5('span', {
          class: 'usage-sub-heading'
        }, fn('trendTitle')), fn5('span', {
          class: 'usage-card-sub'
        }, fn(value2 === '30d' ? 'trendSub30d' : 'trendSub7d'))]), value3?.length ? fn5('div', {
          class: 'usage-chart',
          'data-testid': 'account-trend-chart'
        }, [fn5('div', {
          class: 'usage-chart-bars'
        }, value3.map(item => fn5('div', {
          key: item.date,
          class: 'usage-bar-col',
          title: item.date + ' · ' + fn_ml(item.cost_usd) + ' · ' + item.requests + ' req'
        }, [fn5('div', {
          class: 'usage-bar-track'
        }, [fn5('div', {
          class: 'usage-bar-fill sh-no-lite-anim',
          style: {
            height: (item.cost_usd > 0 ? Math.max(8, Math.round(item.cost_usd / value4 * 100)) : 4) + '%'
          }
        })])]))), fn5('div', {
          class: 'usage-chart-axis'
        }, [...new Set([0, value3.length >> 1, value3.length - 1])].map(item => fn5('span', {
          key: item
        }, value3[item].date.slice(5))))]) : state9.value ? fn7() : fn6(value3 ? 'trendEmpty' : 'unavailable')]);
      },
      fn13 = () => {
        const value2 = state8.value[state4.value];
        return fn5('div', {
          class: 'usage-block'
        }, [fn5('div', {
          class: 'usage-sub-heading'
        }, fn('modelsTitle')), value2?.length ? fn5('div', {
          class: 'usage-table-wrap'
        }, [fn5('table', {
          class: 'usage-table',
          'data-testid': 'account-models-table'
        }, [fn5('thead', null, [fn5('tr', null, [fn5('th', null, fn('colModel')), fn5('th', {
          class: 'is-right'
        }, fn('colRequests')), fn5('th', {
          class: 'is-right'
        }, fn('colTokens')), fn5('th', {
          class: 'is-right'
        }, fn('colCost'))])]), fn5('tbody', null, value2.map(item => fn5('tr', {
          key: item.model
        }, [fn5('td', {
          class: 'usage-mono'
        }, item.model), fn5('td', {
          class: 'is-right usage-tabular'
        }, item.requests.toLocaleString('en-US')), fn5('td', {
          class: 'is-right usage-tabular usage-muted'
        }, fn2(item.input_tokens) + ' / ' + fn2(item.output_tokens)), fn5('td', {
          class: 'is-right usage-tabular usage-strong'
        }, fn_ml(item.cost_usd))])))])]) : state9.value ? fn7() : fn6(value2 ? 'modelsEmpty' : 'unavailable')]);
      },
      fn14 = () => fn5('div', {
        class: 'usage-block'
      }, [fn5('div', {
        class: 'usage-sub-heading'
      }, fn('logsTitle')), fn5('p', {
        class: 'usage-login-desc'
      }, fn('logsDesc')), fn5('button', {
        type: 'button',
        class: 'sh-btn sh-btn-secondary',
        'data-testid': 'account-open-usage-page',
        onClick: () => window.__fluxgateOpenOfficialSite(() => desktopStatus.openUrl(fluxgate + '/usage'), fluxgate + '/usage')
      }, fn('logsOpen'))]);
    return () => fn5('div', {
      class: 'settings-pane usage-pane',
      'data-testid': 'settings-pane-usage'
    }, statusLoaded.value ? loggedIn.value ? [fn5('div', {
      class: 'usage-title-row'
    }, [fn5('h2', {
      class: 'settings-title',
      'data-testid': 'usage-section-title'
    }, fn('yourUsageTitle')), fn5('span', {
      class: 'usage-plan-pill',
      'data-testid': 'usage-plan-badge'
    }, activePlanName2.value || t('shell.sidebar.payAsYouGo'))]), fn9(), fn10(), fn5('section', {
      class: 'card usage-card',
      'data-testid': 'account-card-usage'
    }, [fn5('div', {
      class: 'usage-card-head'
    }, [fn5('h3', {
      class: 'usage-card-title serif'
    }, fn('spendTitle'))]), fn11(), fn12(), fn13(), fn14()])] : fn8() : []);
  }
});
</script>

<style scoped>
.settings-pane {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.settings-head {
  margin-bottom: 4px;
}

.settings-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 23px;
  font-weight: 500;
  letter-spacing: -.01em;
  margin: 0;
}

.settings-desc {
  color: var(--text-2);
  font-size: 14px;
  line-height: 1.5;
  margin-top: 4px;
}

.card {
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md,12px);
  box-shadow: none;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.svc-group {
  overflow: hidden;
}

.svc-group-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  padding: 14px 20px;
}

.svc-group-heading {
  min-width: 0;
}

.svc-group-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.svc-group-sub {
  color: var(--text-3);
  font-size: 13px;
  margin-top: 2px;
}

.config-row {
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  transition: background .12s var(--ease-out);
}

.config-row+.config-row {
  border-top: 1px solid var(--border);
}

.provider-badge {
  align-items: center;
  background: var(--accent);
  border-radius: 8px;
  box-shadow: none;
  color: var(--on-accent);
  display: flex;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
  height: 34px;
  justify-content: center;
  width: 34px;
}

.provider-badge.style-badge {
  background: var(--bg-1);
  border: 1px solid var(--border);
  color: var(--text-1);
}

.provider-badge[data-provider=openai] {
  background: #10a37f;
}

.provider-badge[data-provider=gemini] {
  background: #4285f4;
}

.provider-badge[data-provider=volcengine] {
  background: #ff5c39;
}

.provider-badge.has-icon {
  background: var(--bg-2);
}

.provider-badge-icon {
  height: 20px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 20px;
}

.config-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.config-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.config-name {
  color: var(--text-0);
  font-size: 14.5px;
  font-weight: 600;
}

.config-sub {
  color: var(--text-3);
  font-size: 12.5px;
}

.config-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: 14px 20px;
}

.config-switch {
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
}

.config-switch input:focus-visible+.switch {
  box-shadow: 0 0 0 3.5px var(--button-focus);
}

.btn-icon.btn-sm {
  height: 30px;
  min-height: 30px;
  min-width: 30px;
  width: 30px;
}

.config-tip {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
  margin-left: 4px;
  vertical-align: middle;
}

.lang-picker {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  display: inline-flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 2px;
}

.lang-option {
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  line-height: 1;
  min-height: 26px;
  padding: 0 12px;
  transition: background .12s var(--ease-out),color .12s var(--ease-out);
  white-space: nowrap;
}

.lang-option.on,
.lang-option:hover {
  color: var(--text-0);
}

.lang-option.on {
  background: var(--bg-base);
  box-shadow: 0 0 0 1px var(--border);
  font-weight: 600;
}

.lang-option:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 550;
}

.field-hint {
  color: var(--text-3);
  font-size: 12px;
  margin-top: 2px;
}

.required {
  color: var(--error);
}

.config-dialog {
  width: min(720px,calc(100vw - 40px));
}

.config-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dialog-sub {
  color: var(--text-2);
  font-size: 13px;
  margin-top: 4px;
}

.usage-title-row {
  align-items: center;
  display: flex;
  gap: 10px;
  margin-bottom: 2px;
}

.usage-plan-pill {
  align-items: center;
  background: var(--brand-bg);
  border: 1px solid var(--brand);
  border-radius: var(--sh-radius-pill);
  color: var(--brand);
  display: inline-flex;
  font: 500 12.5px/1.35 var(--font-body);
  padding: 2px 8px;
}

.usage-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 22px;
}

.usage-card.is-quiet {
  gap: 8px;
  padding: 16px 22px;
}

.usage-card-head {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.usage-card-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 17px;
  font-weight: 500;
  margin: 0;
}

.usage-card-sub {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
}

.usage-login-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 24px 22px;
}

.usage-login-desc {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  margin: 0 0 6px;
}

.usage-sub-empty {
  color: var(--text-3);
  font-size: var(--sh-font-sub);
  margin: 0;
}

.usage-sub-groups {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.usage-sub-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.usage-sub-group+.usage-sub-group {
  border-top: 1px solid var(--border);
  padding-top: 14px;
}

.usage-sub-group-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.usage-sub-plan-name {
  color: var(--text-1);
  font-size: var(--sh-font-sub);
  font-weight: 600;
}

.usage-sub-exp {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
}

.usage-meter-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.usage-meter-box {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  padding: 14px 16px;
}

.usage-balance-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px 22px 16px;
}

.usage-balance-top {
  align-items: flex-start;
  display: flex;
  gap: 16px;
  justify-content: space-between;
}

.usage-balance-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.usage-billing-note {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  margin: 0;
}

.usage-balance-amount {
  color: var(--text-0);
  font-size: 28px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.15;
  white-space: nowrap;
}

.usage-balance-foot {
  border-top: 1px solid var(--border);
  gap: 12px;
  justify-content: space-between;
  padding-top: 12px;
}

.usage-balance-buckets,
.usage-balance-foot {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.usage-balance-buckets {
  color: var(--text-2);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
  gap: 6px;
}

.usage-dot-sep {
  color: var(--text-3);
}

.usage-balance-actions {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 8px;
  margin-left: auto;
}

.usage-range-cards {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(3,minmax(0,1fr));
}

.usage-range-card {
  align-items: flex-start;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  text-align: left;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
}

.usage-range-card:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.usage-range-card.is-active {
  background: var(--sh-bg-panel);
  border-color: var(--border-focus);
  box-shadow: inset 0 0 0 1px var(--border-focus);
}

.usage-range-label {
  color: var(--text-2);
  font-size: var(--sh-font-xs);
  font-weight: 500;
}

.usage-range-card.is-active .usage-range-label {
  color: var(--text-0);
}

.usage-range-amount {
  color: var(--text-0);
  font-size: 20px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.25;
}

.usage-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 2px;
}

.usage-sub-heading-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.usage-sub-heading {
  color: var(--text-1);
  font-size: var(--sh-font-sub);
  font-weight: 600;
}

.usage-seg {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  display: inline-flex;
  gap: 2px;
  padding: 2px;
}

.usage-seg-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  height: 24px;
  padding: 0 10px;
}

.usage-seg-btn:hover {
  color: var(--text-0);
}

.usage-seg-btn.is-on {
  background: var(--sh-bg-page);
  box-shadow: 0 0 0 1px var(--border);
  color: var(--text-0);
}

.usage-chart {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  padding: 14px 14px 10px;
}

.usage-chart-bars {
  align-items: flex-end;
  display: flex;
  gap: 6px;
  height: 96px;
}

.usage-bar-col {
  flex: 1;
  min-width: 0;
}

.usage-bar-col,
.usage-bar-track {
  align-items: flex-end;
  display: flex;
  height: 100%;
}

.usage-bar-track {
  overflow: hidden;
}

.usage-bar-fill,
.usage-bar-track {
  border-radius: 4px 4px 2px 2px;
  width: 100%;
}

.usage-bar-fill {
  background: var(--info);
  opacity: .78;
  transition: height .18s var(--sh-ease),opacity var(--sh-dur-hover) var(--sh-ease);
}

.usage-bar-col:hover .usage-bar-fill {
  opacity: 1;
}

.usage-chart-axis {
  border-top: 1px solid var(--border);
  color: var(--text-3);
  display: flex;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 6px;
}

.usage-table-wrap {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  overflow-x: auto;
}

.usage-table {
  border-collapse: collapse;
  font-size: var(--sh-font-sub);
  width: 100%;
}

.usage-table th {
  background: var(--bg-0);
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-weight: 500;
  text-align: left;
}

.usage-table td,
.usage-table th {
  border-bottom: 1px solid var(--border);
  padding: 9px 12px;
  white-space: nowrap;
}

.usage-table td {
  color: var(--text-1);
}

.usage-table tbody tr:last-child td {
  border-bottom: none;
}

.usage-table td.is-right,
.usage-table th.is-right {
  text-align: right;
}

.usage-mono {
  font-family: var(--font-mono);
  font-size: 13.5px;
}

.usage-tabular {
  font-variant-numeric: tabular-nums;
}

.usage-muted {
  color: var(--text-3);
}

.usage-strong {
  color: var(--text-0);
  font-weight: 600;
}

.usage-tag {
  align-items: center;
  background: var(--bg-2);
  border-radius: var(--sh-radius-pill);
  color: var(--text-2);
  display: inline-flex;
  font-size: 12px;
  font-weight: 500;
  height: 18px;
  margin-right: 6px;
  padding: 0 6px;
}

.usage-empty-line {
  color: var(--text-3);
  font-size: var(--sh-font-sub);
  padding: 12px 0;
}

.usage-skeleton {
  background: var(--bg-2);
  border-radius: var(--sh-radius-sm);
  height: 44px;
}

@media (max-width:640px) {
  .usage-range-cards {
    grid-template-columns: 1fr;
  }
}
</style>
