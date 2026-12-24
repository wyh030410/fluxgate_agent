

const const_Ls = ['signed_out', 'dialog_open', 'ssh_disabled', 'invalid_link', 'unavailable'];

const const_Us = ['not_a_url', 'wrong_scheme', 'wrong_target', 'url_has_credentials', 'sensitive_parameter', 'unknown_parameter', 'duplicate_parameter', 'sensitive_content', 'host_missing', 'host_leading_dash', 'host_invalid', 'port_invalid', 'folder_invalid', 'prompt_invalid'];

const const_Ms = ['timeout', 'cancelled', 'command_failed', 'invalid_output', 'output_too_large', 'duplicate_host', 'policy_disallowed', 'replaced_machine', 'entry_removed'];

export const workbenchSshProvisionText = 'workbench.ssh_provision';

export function fn_Qi(arg) {
  const value = arg.sshHost ?? arg.proposed?.sshHost ?? arg.matchedConnection?.sshHost ?? '',
    value2 = arg.sshPort ?? arg.proposed?.sshPort ?? arg.matchedConnection?.port ?? null,
    folderDisplay = arg.sshFolder ?? arg.proposed?.sshFolder ?? null,
    hostDisplay = value2 && value2 !== 22 ? `${value}:${value2}` : value;
  if (arg.status === 'blocked') {
    const value3 = const_Ls.includes(arg.blockedReason ?? '') ? arg.blockedReason : 'invalid_link',
      value4 = const_Us.includes(arg.errorCode ?? '') ? arg.errorCode : null;
    return {
      mode: 'blocked',
      titleKey: `${workbenchSshProvisionText}.deeplink.blocked.${value3}.title`,
      bodyKey: `${workbenchSshProvisionText}.deeplink.blocked.${value3}.body`,
      detailKey: value4 ? `${workbenchSshProvisionText}.deeplink.error.${value4}` : null,
      params: {
        param: arg.errorParam ?? '',
        host: hostDisplay
      },
      hostDisplay,
      folderDisplay: null,
      promptDraft: null,
      plainTextNoticeKey: null,
      primaryKey: null,
      secondaryKey: `${workbenchSshProvisionText}.deeplink.action.close`
    };
  }
  if (arg.status === 'confirm_existing') {
    const name = arg.matchedConnection?.name ?? hostDisplay;
    return {
      mode: 'confirm_existing',
      titleKey: `${workbenchSshProvisionText}.deeplink.confirm_existing.title`,
      bodyKey: `${workbenchSshProvisionText}.deeplink.confirm_existing.body`,
      detailKey: `${workbenchSshProvisionText}.deeplink.before_confirm_hint`,
      params: {
        name,
        host: hostDisplay,
        folder: folderDisplay ?? ''
      },
      hostDisplay,
      folderDisplay,
      promptDraft: arg.promptDraft ?? null,
      plainTextNoticeKey: arg.promptDraft ? `${workbenchSshProvisionText}.deeplink.plain_text_notice` : null,
      primaryKey: `${workbenchSshProvisionText}.deeplink.action.use_connection`,
      secondaryKey: `${workbenchSshProvisionText}.deeplink.action.cancel`
    };
  }
  return {
    mode: 'confirm_new',
    titleKey: `${workbenchSshProvisionText}.deeplink.confirm_new.title`,
    bodyKey: `${workbenchSshProvisionText}.deeplink.confirm_new.body`,
    detailKey: `${workbenchSshProvisionText}.deeplink.before_confirm_hint`,
    params: {
      host: hostDisplay,
      folder: folderDisplay ?? ''
    },
    hostDisplay,
    folderDisplay,
    promptDraft: arg.promptDraft ?? null,
    plainTextNoticeKey: arg.promptDraft ? `${workbenchSshProvisionText}.deeplink.plain_text_notice` : null,
    primaryKey: `${workbenchSshProvisionText}.deeplink.action.add_and_connect`,
    secondaryKey: `${workbenchSshProvisionText}.deeplink.action.cancel`
  };
}

export function fn_Lt(arg) {
  const value = const_Ms.includes(arg.reason) ? arg.reason : 'command_failed';
  return {
    titleKey: `${workbenchSshProvisionText}.cost_warning.title`,
    reasonKey: `${workbenchSshProvisionText}.cost_warning.reason.${value}`,
    cleanupKey: `${workbenchSshProvisionText}.cost_warning.cleanup_guidance`,
    cloudReservationKey: `${workbenchSshProvisionText}.cost_warning.cloud_reservation_gray`,
    params: {
      name: arg.entryName,
      command: arg.command,
      host: arg.printedHost ?? ''
    }
  };
}

export const const_Be = /[\u0000-\u001f\u007f]/;

export function fn_Ut(arg) {
  const value = arg.trim();
  return !value || const_Be.test(value) ? false : value === '~' || value.startsWith('~/') || value.startsWith('/');
}
