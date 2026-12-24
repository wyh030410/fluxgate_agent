

const workbenchSshPromptText = 'workbench.ssh.prompt';

export function fn_ua(arg) {
  const host = arg.port && arg.port !== 22 ? `${arg.host}:${arg.port}` : arg.host ?? '';
  return arg.kind === 'host_key_new' ? {
    titleKey: `${workbenchSshPromptText}.${arg.role === 'jump' ? 'first_connect_jump' : arg.role === 'target' ? 'first_connect' : 'first_connect_other'}`,
    titleParams: {
      host
    },
    bodyKeys: [`${workbenchSshPromptText}.host_key_explain`, `${workbenchSshPromptText}.host_key_check_independently`, `${workbenchSshPromptText}.host_key_command_hint`],
    facts: [{
      labelKey: `${workbenchSshPromptText}.algorithm`,
      value: arg.keyType ?? '?'
    }, {
      labelKey: `${workbenchSshPromptText}.fingerprint`,
      value: arg.fingerprint ?? '?'
    }],
    input: null,
    remember: false,
    primary: {
      action: 'trust',
      labelKey: `${workbenchSshPromptText}.trust_and_connect`
    },
    secondary: {
      action: 'cancel',
      labelKey: `${workbenchSshPromptText}.cancel`
    },
    warnKey: arg.reusedName ? `${workbenchSshPromptText}.reused_name_warning` : null
  } : arg.kind === 'password' ? {
    titleKey: `${workbenchSshPromptText}.password_title`,
    titleParams: {
      login: arg.user && arg.host ? `${arg.user}@${arg.host}` : host
    },
    bodyKeys: [`${workbenchSshPromptText}.password_explain`],
    facts: [],
    input: {
      type: 'password',
      labelKey: `${workbenchSshPromptText}.password_label`,
      autocomplete: 'current-password'
    },
    remember: arg.canRemember,
    primary: {
      action: 'submit',
      labelKey: `${workbenchSshPromptText}.continue`
    },
    secondary: {
      action: 'cancel',
      labelKey: `${workbenchSshPromptText}.cancel`
    },
    warnKey: null
  } : arg.kind === 'passphrase' ? {
    titleKey: `${workbenchSshPromptText}.passphrase_title`,
    titleParams: {
      key: arg.keyPath ?? ''
    },
    bodyKeys: [`${workbenchSshPromptText}.passphrase_explain`],
    facts: [],
    input: {
      type: 'password',
      labelKey: `${workbenchSshPromptText}.passphrase_label`,
      autocomplete: 'off'
    },
    remember: false,
    primary: {
      action: 'submit',
      labelKey: `${workbenchSshPromptText}.continue`
    },
    secondary: {
      action: 'cancel',
      labelKey: `${workbenchSshPromptText}.cancel`
    },
    warnKey: null
  } : arg.kind === 'otp' ? {
    titleKey: `${workbenchSshPromptText}.otp_title`,
    titleParams: {
      login: arg.user && arg.host ? `${arg.user}@${arg.host}` : host
    },
    bodyKeys: [`${workbenchSshPromptText}.otp_explain`],
    facts: [],
    input: {
      type: 'text',
      labelKey: `${workbenchSshPromptText}.otp_label`,
      autocomplete: 'one-time-code'
    },
    remember: false,
    primary: {
      action: 'submit',
      labelKey: `${workbenchSshPromptText}.continue`
    },
    secondary: {
      action: 'cancel',
      labelKey: `${workbenchSshPromptText}.cancel`
    },
    warnKey: null
  } : {
    titleKey: `${workbenchSshPromptText}.generic_title`,
    titleParams: {
      host
    },
    bodyKeys: [`${workbenchSshPromptText}.generic_explain`],
    facts: [{
      labelKey: `${workbenchSshPromptText}.question`,
      value: arg.text
    }],
    input: {
      type: 'text',
      labelKey: `${workbenchSshPromptText}.answer_label`,
      autocomplete: 'off'
    },
    remember: false,
    primary: {
      action: 'submit',
      labelKey: `${workbenchSshPromptText}.continue`
    },
    secondary: {
      action: 'cancel',
      labelKey: `${workbenchSshPromptText}.cancel`
    },
    warnKey: null
  };
}
