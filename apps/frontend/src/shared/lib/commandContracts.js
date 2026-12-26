import { schema } from "@/shared/lib/routes.js";
import { EFFORT_LEVELS, PERMISSION_MODES, const_Lk, const_MN, const_NN, const_Nk, const_deepReviewPrepare } from "@/shared/lib/deepReviewContracts.js";
import { const_sessionDelete } from "@/shared/lib/sessionContracts.js";
import { thinking } from "@/shared/lib/engineContracts.js";
import { config } from "@/shared/lib/collabCalls.js";
import { const_Gk, const_Xh, const_setCollabConfig, max3 } from "@/shared/lib/collabConfig.js";
import { const_Zk, const_p8, max5 } from "@/shared/lib/eventContracts.js";
import { const_P82, const_promptAdditionsEnabled } from "@/shared/lib/environmentContracts.js";

const const_K82 = Object.keys(const_promptAdditionsEnabled);

export function fn_Af(arg) {
  return const_promptAdditionsEnabled[arg].scope;
}

const const_Q8 = ['rule', 'browser_site'];

const const_Y82 = ['acceptEdits', 'default', 'auto', 'bypassPermissions'];

const const_X8 = ['user', 'project', 'machine'];

const const_J8 = ['user', 'project'];

const const_projectCreate = [...const_Gk, ...const_Lk, ...Object.keys(const_sessionDelete), 'project.create', 'project.rename', 'session.create', 'message.send', 'message.steer', 'queue.add', 'queue.update', 'queue.remove', 'queue.send_now', 'queue.reorder', 'turn.interrupt', 'session.set_permission_mode', 'session.set_model', 'session.set_effort', 'session.set_ultracode', 'permission.respond', 'tool.allow_once', 'session.resume', 'session.fork', 'session.rewind_preview', 'session.rewind', 'session.summarize', 'loop.start', 'loop.stop', 'conversation.restore', 'session.export', 'session.rename', 'session.archive', 'session.restore', 'session.relocate', 'settings.set', 'background.stop', 'task.background', 'diff.comments.submit', 'worktree.init_repo', 'worktree.remove', 'worktree.recreate', 'worktree.trust_repo', 'approval.revoke', 'approval.add', 'side.ask', 'side.close', 'context.request', 'session.add_directory', 'session.restart_engine', 'session.set_thinking', 'session.import_cli', 'session.resume_cli', 'shell.run', 'mcp.add', 'mcp.update', 'mcp.remove', 'mcp.set_enabled', 'mcp.test', 'mcp.install', 'mcp.import_desktop', 'mcp.project_decide', 'mcp.oauth_start', 'mcp.oauth_cancel', 'mcp.oauth_sign_out', 'session.mcp_reconnect', 'session.mcp_toggle', 'skill.import', 'skill.remove', 'skill.hook_toggle', 'plugin.install', 'plugin.set_enabled', 'plugin.uninstall', 'plugin.set_hook_enabled', 'plugin.adopt_mcp', 'plugin.update', 'plugin.set_lsp_enabled', 'plugin.set_options', 'plugin.marketplace_set_auto', 'plugin.marketplace_add', 'plugin.marketplace_refresh', 'plugin.marketplace_remove', 'review.run', 'review.finding.dismiss', 'review.finding.reopen', 'review.finding.fix', 'review.apply_fixes', 'folders.pin', 'folders.remove', 'auto_archive.run', 'task.start_offered', 'task.dismiss_offered'];

export const const_taskStartOffered = [...const_Gk, ...const_Lk, 'approval.add', 'tool.allow_once', 'task.start_offered', 'task.dismiss_offered', ...Object.keys(const_sessionDelete)];

export function fn_tF(arg) {
  return typeof arg == 'string' && const_projectCreate.includes(arg);
}

const max11 = 200000;

const const_nF = ['auto', 'project_dir'];

const const_oF = ['keep', 'discard'];

const fingerprint = schema.optional(schema.nullable(schema.string({
  max: 128
})));

const max12 = 16;

function fn_sF2(arg) {
  return typeof arg != 'string' || arg.length === 0 || arg.length > 1000 || arg.includes('\0') ? false : /^[A-Za-z]:[\\/]/.test(arg) ? true : arg.startsWith('/') && !arg.startsWith('//');
}

const const_di = schema.string({
  min: 1,
  max: 200
});

const sessionId2 = schema.uuid();

const mentions = schema.optional(schema.array(schema.object({
  path: schema.string({
    min: 1,
    max: 1000
  })
}), {
  max: 200
}));

const attachmentIds = schema.optional(schema.array(schema.uuid(), {
  max: max3
}));

const path2 = (arg, arg2) => fn_sF2(arg) ? null : `${arg2}: expected an absolute local folder path`;

const const_aF2 = 49152;

const fn_o1 = (arg, arg2) => typeof arg == 'string' && arg.length <= const_aF2 && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(arg) ? null : `${arg2}: expected a folder authorization handle`;

const folderHandle = schema.optional(fn_o1);

const ruleList = schema.optional(schema.array(schema.string({
  min: 1,
  max: 500
}), {
  max: 500
}));
const folderHandle2 = (arg, arg2) => arg === undefined ? `${arg2}: required` : folderHandle(arg, arg2);

const serverId = (arg, arg2) => typeof arg == 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(arg) ? null : `${arg2}: expected an id`;

const fn_pv = (arg, arg2) => (arg3, arg4) => typeof arg3 == 'string' && arg.test(arg3) ? null : `${arg4}: expected ${arg2}`;

const fn_iF = (arg, arg2) => typeof arg != 'string' || !arg.length || arg.length > 255 ? `${arg2}: expected folder name` : arg === '.' || arg === '..' || /[\\/\0:\x00-\x1f]/.test(arg) ? `${arg2}: invalid folder name` : null;

export const const_projectCreate2 = {
  ...const_sessionDelete,
  ...const_deepReviewPrepare,
  ...const_setCollabConfig,
  'project.create': schema.object({
    sshEnvironmentId: schema.optional(schema.uuid()),
    folderHandle,
    rootPath: schema.optional(schema.string({
      min: 1,
      max: 1000
    })),
    parentProjectId: schema.optional(schema.uuid()),
    childDir: schema.optional(fn_iF),
    title: schema.optional(const_di)
  }),
  'project.rename': schema.object({
    projectId: sessionId2,
    title: const_di
  }),
  'session.create': schema.object({
    runnerKind: schema.optional(schema.literal('local-claude', 'fake', 'wsl', 'ssh')),
    sshEnvironmentId: schema.optional(schema.uuid()),
    startedBySessionId: schema.optional(schema.uuid()),
    agent: schema.optional(schema.nullable(schema.string({
      min: 1,
      max: 200
    }))),
    projectId: schema.optional(sessionId2),
    noFolder: schema.optional(schema.boolean()),
    title: schema.optional(const_di),
    model: schema.optional(schema.nullable(schema.string({
      min: 1,
      max: 200
    }))),
    effort: schema.optional(schema.nullable(schema.oneOf(EFFORT_LEVELS))),
    permissionMode: schema.optional(schema.oneOf(PERMISSION_MODES)),
    authMode: schema.optional(schema.oneOf(const_Xh)),
    promptAdditions: schema.optional(schema.boolean()),
    additionalDirectories: schema.optional(schema.array(path2, {
      max: max12
    })),
    additionalFolderHandles: schema.optional(schema.array(fn_o1, {
      max: max12
    })),
    worktree: schema.optional(schema.object({
      mode: schema.oneOf(const_nF)
    })),
    environmentId: schema.optional(schema.uuid()),
    thinking: schema.optional(schema.nullable(thinking)),
    rememberMode: schema.optional(schema.boolean()),
    collabConfig: schema.optional(schema.nullable(config))
  }),
  'message.send': schema.object({
    onBusy: schema.optional(schema.literal('steer', 'reject')),
    sessionId: sessionId2,
    text: schema.string({
      max: max11
    }),
    attachmentIds,
    mentions
  }),
  'message.steer': schema.object({
    sessionId: sessionId2,
    text: schema.string({
      max: max11
    }),
    priority: schema.oneOf(const_Nk),
    attachmentIds,
    mentions
  }),
  'queue.add': schema.object({
    sessionId: sessionId2,
    text: schema.string({
      max: max11
    }),
    attachmentIds,
    mentions
  }),
  'queue.update': schema.object({
    sessionId: sessionId2,
    itemId: schema.uuid(),
    text: schema.string({
      min: 1,
      max: max11
    })
  }),
  'queue.remove': schema.object({
    sessionId: sessionId2,
    itemId: schema.uuid()
  }),
  'queue.send_now': schema.object({
    sessionId: sessionId2,
    itemId: schema.uuid()
  }),
  'queue.reorder': schema.object({
    sessionId: sessionId2,
    itemIds: schema.array(schema.uuid(), {
      max: 100
    })
  }),
  'turn.interrupt': schema.object({
    sessionId: sessionId2
  }),
  'session.set_permission_mode': schema.object({
    sessionId: sessionId2,
    mode: schema.oneOf(PERMISSION_MODES)
  }),
  'session.set_model': schema.object({
    sessionId: sessionId2,
    model: schema.nullable(schema.string({
      min: 1,
      max: 200
    })),
    effort: schema.optional(schema.nullable(schema.oneOf(EFFORT_LEVELS)))
  }),
  'session.set_effort': schema.object({
    sessionId: sessionId2,
    effort: schema.nullable(schema.oneOf(EFFORT_LEVELS))
  }),
  'permission.respond': schema.object({
    sessionId: sessionId2,
    requestId: schema.uuid(),
    decision: schema.oneOf(const_MN),
    scope: schema.optional(schema.oneOf(const_NN)),
    message: schema.optional(schema.string({
      max: 2000
    })),
    answers: schema.optional(schema.record(schema.string({
      max: 10000
    }))),
    response: schema.optional(schema.string({
      min: 1,
      max: 10000
    })),
    mode: schema.optional(schema.oneOf(const_Y82)),
    bypassConfirmed: schema.optional(schema.boolean()),
    alwaysScope: schema.optional(schema.oneOf(['mcp_tool', 'mcp_server']))
  }),
  'tool.allow_once': schema.object({
    sessionId: sessionId2,
    toolUseId: schema.string({
      min: 1,
      max: 200
    }),
    text: schema.string({
      min: 1,
      max: 4000
    })
  }),
  'session.resume': schema.object({
    sessionId: sessionId2
  }),
  'session.fork': schema.object({
    sessionId: sessionId2,
    fromMessageId: schema.uuid(),
    title: schema.optional(const_di)
  }),
  'session.rewind_preview': schema.object({
    sessionId: sessionId2,
    messageId: schema.uuid()
  }),
  'session.rewind': schema.object({
    sessionId: sessionId2,
    messageId: schema.uuid(),
    scope: schema.literal('both', 'conversation', 'code')
  }),
  'loop.start': schema.object({
    sessionId: sessionId2,
    prompt: schema.string({
      min: 1,
      max: 32000
    }),
    everyMinutes: schema.nullable(schema.number({
      int: true,
      min: 1,
      max: 1440
    }))
  }),
  'loop.stop': schema.object({
    sessionId: sessionId2
  }),
  'session.summarize': schema.object({
    sessionId: sessionId2,
    messageId: schema.uuid(),
    direction: schema.literal('from', 'up_to'),
    focus: schema.optional(schema.string({
      max: 2000
    }))
  }),
  'conversation.restore': schema.object({
    sessionId: sessionId2,
    resetId: schema.uuid()
  }),
  'session.export': schema.object({
    sessionId: sessionId2,
    fileName: schema.optional(schema.string({
      min: 1,
      max: 1000
    }))
  }),
  'session.rename': schema.object({
    sessionId: sessionId2,
    title: const_di
  }),
  'session.archive': schema.object({
    sessionId: sessionId2,
    worktree: schema.optional(schema.object({
      decision: schema.oneOf(const_oF),
      fingerprint
    })),
    confirmDeleteFiles: schema.optional(schema.boolean())
  }),
  'session.restore': schema.object({
    sessionId: sessionId2
  }),
  'session.relocate': schema.object({
    sessionId: sessionId2,
    folderHandle,
    rootPath: schema.optional(schema.string({
      min: 1,
      max: 1000
    }))
  }),
  'settings.set': schema.object({
    scope: schema.oneOf(const_P82),
    key: schema.oneOf(const_K82),
    value: schema.json(),
    projectId: schema.optional(schema.uuid())
  }),
  'task.background': schema.object({
    sessionId: sessionId2,
    toolUseId: schema.string({
      min: 1,
      max: 200
    })
  }),
  'session.set_ultracode': schema.object({
    sessionId: sessionId2,
    on: schema.boolean()
  }),
  'background.stop': schema.object({
    sessionId: sessionId2,
    taskId: schema.string({
      min: 1,
      max: 200
    })
  }),
  'diff.comments.submit': schema.object({
    sessionId: sessionId2,
    comments: schema.optional(schema.array(const_Zk, {
      max: max5
    })),
    commentIds: schema.optional(schema.array(schema.uuid(), {
      max: max5
    })),
    text: schema.optional(schema.string({
      max: max11
    }))
  }),
  'worktree.init_repo': schema.object({
    projectId: sessionId2,
    confirm: schema.boolean()
  }),
  'worktree.remove': schema.object({
    sessionId: sessionId2,
    fingerprint
  }),
  'worktree.recreate': schema.object({
    sessionId: sessionId2
  }),
  'worktree.trust_repo': schema.object({
    projectId: sessionId2,
    confirm: schema.boolean(),
    fingerprint: schema.optional(schema.string({
      min: 1,
      max: 128
    }))
  }),
  'approval.add': schema.object({
    rule: schema.string({
      min: 1,
      max: 500
    }),
    behavior: schema.oneOf(['allow', 'ask', 'deny']),
    projectId: schema.nullable(schema.uuid())
  }),
  'approval.revoke': schema.object({
    kind: schema.optional(schema.oneOf(const_Q8)),
    ruleId: schema.optional(schema.uuid()),
    projectId: schema.optional(schema.uuid()),
    site: schema.optional(schema.string({
      min: 1,
      max: 255
    }))
  }),
  'side.ask': schema.object({
    sessionId: sessionId2,
    text: schema.string({
      min: 1,
      max: max11
    }),
    atMessageId: schema.optional(schema.uuid()),
    sideId: schema.optional(schema.uuid()),
    title: schema.optional(const_di)
  }),
  'side.close': schema.object({
    sessionId: sessionId2,
    sideId: schema.uuid()
  }),
  'context.request': schema.object({
    sessionId: sessionId2,
    start: schema.optional(schema.boolean())
  }),
  'session.add_directory': schema.object({
    sessionId: sessionId2,
    folderHandle: folderHandle2
  }),
  'session.restart_engine': schema.object({
    sessionId: sessionId2
  }),
  'session.set_thinking': schema.object({
    sessionId: sessionId2,
    thinking
  }),
  'session.import_cli': schema.object({
    sessionId: sessionId2,
    cliSessionId: fn_pv(/^[A-Za-z0-9_-]{8,200}$/, 'a CLI session id'),
    projectHash: (arg, arg2) => typeof arg == 'string' && /^[A-Za-z0-9_.-]{1,200}$/.test(arg) && !/^\.+$/.test(arg) ? null : `${arg2}: expected a CLI project folder name`
  }),
  'session.resume_cli': schema.object({
    cliSessionId: fn_pv(/^[A-Za-z0-9_-]{8,200}$/, 'a CLI session id'),
    projectHash: (arg, arg2) => typeof arg == 'string' && /^[A-Za-z0-9_.-]{1,200}$/.test(arg) && !/^\.+$/.test(arg) ? null : `${arg2}: expected a CLI project folder name`
  }),
  'shell.run': schema.object({
    sessionId: sessionId2,
    command: (arg, arg2) => typeof arg == 'string' && arg.trim().length > 0 && arg.length <= 8000 && !arg.includes('\0') ? null : `${arg2}: expected a command (1-8000 characters)`
  }),
  'mcp.add': schema.object({
    server: schema.object({
      name: schema.string({
        min: 1,
        max: 200
      }),
      transport: schema.string({
        min: 1,
        max: 20
      })
    })
  }),
  'mcp.update': schema.object({
    serverId,
    server: schema.object({
      name: schema.string({
        min: 1,
        max: 200
      }),
      transport: schema.string({
        min: 1,
        max: 20
      })
    })
  }),
  'mcp.remove': schema.object({
    serverId
  }),
  'mcp.set_enabled': schema.object({
    serverId,
    enabled: schema.boolean()
  }),
  'mcp.test': schema.object({
    serverId
  }),
  'mcp.install': schema.object({
    serverId,
    registry: schema.optional(schema.string({
      min: 1,
      max: 50
    })),
    allowScripts: schema.optional(schema.boolean())
  }),
  'mcp.import_desktop': schema.object({
    source: schema.oneOf(['text', 'default']),
    text: schema.optional(schema.string({
      max: 1000000
    })),
    servers: schema.array(schema.object({
      name: schema.string({
        min: 1,
        max: 200
      }),
      as: schema.optional(schema.string({
        min: 1,
        max: 200
      })),
      enabled: schema.optional(schema.boolean())
    }), {
      max: 200
    })
  }),
  'mcp.oauth_start': schema.object({
    serverId,
    oauthClientId: schema.optional(schema.nullable(schema.string({
      min: 1,
      max: 1000
    }))),
    oauthClientSecret: schema.optional(schema.nullable(schema.string({
      min: 1,
      max: 4000
    }))),
    callbackPort: schema.optional(schema.nullable(schema.number({
      int: true,
      min: 1024,
      max: 65535
    }))),
    lang: schema.optional(schema.oneOf(['zh', 'en']))
  }),
  'mcp.oauth_cancel': schema.object({
    serverId
  }),
  'mcp.oauth_sign_out': schema.object({
    serverId
  }),
  'session.mcp_reconnect': schema.object({
    sessionId: sessionId2,
    name: schema.string({
      min: 1,
      max: 200
    })
  }),
  'session.mcp_toggle': schema.object({
    sessionId: sessionId2,
    name: schema.string({
      min: 1,
      max: 200
    }),
    enabled: schema.boolean()
  }),
  'mcp.project_decide': schema.object({
    projectId: sessionId2,
    name: schema.string({
      min: 1,
      max: 200
    }),
    fingerprint: schema.string({
      min: 1,
      max: 200
    }),
    decision: schema.oneOf(['approve', 'reject']),
    allowVariables: schema.optional(schema.array(schema.string({
      min: 1,
      max: 200
    }), {
      max: 100
    }))
  }),
  'skill.import': schema.object({
    request: schema.object({
      folderHandle: schema.optional(folderHandle2),
      recordId: schema.optional(serverId),
      home: schema.optional(schema.boolean()),
      replaceRecordId: schema.optional(serverId),
      scope: schema.oneOf(const_J8),
      projectId: schema.optional(schema.nullable(schema.uuid())),
      skills: schema.optional(schema.array(schema.string({
        min: 1,
        max: 200
      }), {
        max: 500
      })),
      agents: schema.optional(schema.array(schema.string({
        min: 1,
        max: 200
      }), {
        max: 500
      })),
      includeMemory: schema.optional(schema.boolean()),
      commands: schema.optional(schema.array(schema.string({
        min: 1,
        max: 400
      }), {
        max: 500
      })),
      outputStyles: schema.optional(schema.array(schema.string({
        min: 1,
        max: 200
      }), {
        max: 500
      })),
      rules: schema.optional(schema.array(schema.string({
        min: 1,
        max: 400
      }), {
        max: 500
      })),
      permissions: schema.optional(schema.object({
        allow: ruleList,
        deny: ruleList,
        ask: ruleList
      })),
      confirmedHookIds: schema.optional(schema.array(schema.string({
        min: 1,
        max: 200
      }), {
        max: 500
      }))
    })
  }),
  'skill.remove': schema.object({
    recordId: serverId
  }),
  'skill.hook_toggle': schema.object({
    recordId: serverId,
    hookId: schema.string({
      min: 1,
      max: 200
    }),
    enabled: schema.boolean()
  }),
  'plugin.install': schema.object({
    source: schema.optional(fn_pv(/^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/, 'an npm package name')),
    folderHandle,
    marketplaceId: schema.optional(schema.uuid()),
    pluginName: schema.optional(fn_pv(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/, 'a plugin name')),
    along: schema.optional(schema.array(schema.object({
      key: schema.string({
        min: 1,
        max: 300
      }),
      expectedContentHash: schema.string({
        min: 64,
        max: 64
      })
    }), {
      max: 20
    })),
    version: schema.optional(schema.string({
      min: 1,
      max: 100
    })),
    scope: schema.oneOf(const_X8),
    projectId: schema.optional(schema.nullable(schema.uuid())),
    expectedContentHash: schema.string({
      min: 8,
      max: 128
    })
  }),
  'plugin.set_enabled': schema.object({
    pluginId: serverId,
    enabled: schema.boolean()
  }),
  'plugin.uninstall': schema.object({
    pluginId: serverId
  }),
  'plugin.set_hook_enabled': schema.object({
    pluginId: serverId,
    hookId: schema.string({
      min: 1,
      max: 200
    }),
    enabled: schema.boolean()
  }),
  'plugin.update': schema.object({
    pluginId: serverId,
    expectedContentHash: schema.string({
      min: 64,
      max: 64
    })
  }),
  'plugin.set_lsp_enabled': schema.object({
    pluginId: serverId,
    lspId: schema.string({
      min: 64,
      max: 64
    }),
    enabled: schema.boolean()
  }),
  'plugin.set_options': schema.object({
    pluginId: serverId,
    values: schema.json()
  }),
  'plugin.marketplace_set_auto': schema.object({
    marketplaceId: schema.uuid(),
    enabled: schema.boolean()
  }),
  'plugin.marketplace_add': schema.object({
    source: schema.optional(schema.string({
      min: 1,
      max: 1000
    })),
    folderHandle
  }),
  'plugin.marketplace_refresh': schema.object({
    marketplaceId: schema.uuid()
  }),
  'plugin.marketplace_remove': schema.object({
    marketplaceId: schema.uuid()
  }),
  'plugin.adopt_mcp': schema.object({
    pluginId: serverId,
    serverName: schema.string({
      min: 1,
      max: 200
    }),
    name: schema.optional(schema.string({
      min: 1,
      max: 64
    }))
  }),
  'review.run': schema.object({
    sessionId: sessionId2,
    args: schema.optional(schema.string({
      max: 2000
    })),
    findings: schema.optional(schema.array(const_p8, {
      max: 200
    })),
    assistantText: schema.optional(schema.string({
      max: 200000
    }))
  }),
  'review.finding.dismiss': schema.object({
    sessionId: sessionId2,
    reviewId: schema.uuid(),
    findingId: schema.uuid()
  }),
  'review.finding.reopen': schema.object({
    sessionId: sessionId2,
    reviewId: schema.uuid(),
    findingId: schema.uuid()
  }),
  'review.finding.fix': schema.object({
    sessionId: sessionId2,
    reviewId: schema.uuid(),
    findingId: schema.uuid()
  }),
  'review.apply_fixes': schema.object({
    sessionId: sessionId2,
    reviewId: schema.uuid()
  }),
  'folders.pin': schema.object({
    path: path2,
    pinned: schema.boolean()
  }),
  'folders.remove': schema.object({
    path: path2
  }),
  'auto_archive.run': schema.object({}),
  'task.start_offered': schema.object({
    sessionId: sessionId2,
    taskId: schema.uuid()
  }),
  'task.dismiss_offered': schema.object({
    sessionId: sessionId2,
    taskId: schema.uuid()
  })
};
