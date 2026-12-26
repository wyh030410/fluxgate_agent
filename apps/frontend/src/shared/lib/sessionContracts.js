import { schema } from "@/shared/lib/routes.js";
import { EFFORT_LEVELS, PERMISSION_MODES, const_FN, const_Fk } from "@/shared/lib/deepReviewContracts.js";

const const_jN = ['view', 'click', 'full'];

const const_BN = ['self', 'protected', 'password_manager', 'browser', 'terminal', 'ide', 'trading', 'file_manager', 'system_settings', 'other'];

const const_UN = ['button', 'hotkey', 'indicator', 'turn', 'disabled', 'shutdown'];

const projectId = schema.uuid();

const prUrl = schema.string();

const const_HN = schema.optional(schema.string({
  min: 1,
  max: 200
}));

const const_zb = schema.object({
  model: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  effort: schema.optional(schema.nullable(schema.oneOf(EFFORT_LEVELS)))
});

const defaults = schema.object({
  lead: schema.optional(const_zb),
  side: schema.optional(const_zb),
  permissionMode: schema.optional(schema.nullable(schema.literal('default', 'acceptEdits', 'plan'))),
  reportToLead: schema.optional(schema.boolean())
});

const options = schema.optional(schema.object({
  model: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  effort: schema.optional(schema.nullable(schema.oneOf(EFFORT_LEVELS))),
  permissionMode: schema.optional(schema.oneOf(PERMISSION_MODES)),
  worktree: schema.optional(schema.literal('auto', 'project_dir'))
}));

const const_Qb = {
  name: schema.string({
    min: 1,
    max: 200
  }),
  task: schema.string({
    min: 1,
    max: 32000
  }),
  kind: schema.oneOf(const_Fk),
  scheduleSpec: schema.string({
    min: 1,
    max: 200
  }),
  timezone: schema.string({
    min: 1,
    max: 100
  }),
  permissionMode: schema.optional(schema.oneOf(PERMISSION_MODES)),
  model: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 128
  }))),
  effort: schema.optional(schema.nullable(schema.oneOf(EFFORT_LEVELS))),
  projectId: schema.optional(schema.nullable(projectId)),
  additionalDirectories: schema.optional(schema.array(schema.string({
    min: 1,
    max: 2000
  }), {
    max: 16
  })),
  catchUp: schema.optional(schema.nullable(schema.boolean())),
  description: schema.optional(schema.string({
    max: 500
  })),
  worktree: schema.optional(schema.boolean())
};

const const_Ku = {
  projectId,
  name: schema.string({
    min: 1,
    max: 200
  })
};

export const const_sessionDelete = {
  'session.delete': schema.object({
    sessionId: projectId,
    confirmDeleteFiles: schema.optional(schema.boolean())
  }),
  'task.start': schema.object({
    proposalId: projectId,
    options
  }),
  'task.start_all': schema.object({
    groupId: projectId,
    options
  }),
  'task.do_here': schema.object({
    proposalId: projectId
  }),
  'task.dismiss': schema.object({
    proposalId: projectId
  }),
  'crossSession.release': schema.object({
    messageId: projectId
  }),
  'crossSession.discard': schema.object({
    messageId: projectId
  }),
  'session.set_inbound': schema.object({
    sessionId: projectId,
    policy: schema.nullable(schema.literal('parity', 'hold', 'refuse'))
  }),
  'session.set_role': schema.object({
    sessionId: projectId,
    role: schema.literal('lead', 'normal')
  }),
  'session.mark_resolved': schema.object({
    sessionId: projectId,
    summary: schema.optional(schema.string({
      max: 2000
    }))
  }),
  'session.reopen': schema.object({
    sessionId: projectId
  }),
  'project.update_defaults': schema.object({
    projectId,
    defaults
  }),
  'project.initialize': schema.object({
    projectId,
    goal: schema.string({
      max: 8000
    }),
    defaults
  }),
  'project.update': schema.object({
    projectId,
    patch: schema.object({
      title: const_HN,
      icon: schema.optional(schema.literal('folder', 'book', 'code', 'layers', 'star')),
      goal: schema.optional(schema.string({
        max: 8000
      })),
      instructions: schema.optional(schema.string({
        max: 16000
      })),
      lifecycleDays: schema.optional(schema.literal(0, 3, 7, 14)),
      autoContinue: schema.optional(schema.boolean()),
      environmentId: schema.optional(schema.nullable(projectId)),
      useWorktree: schema.optional(schema.nullable(schema.boolean())),
      pluginIds: schema.optional(schema.array(schema.string({
        min: 1,
        max: 200
      }), {
        max: 64
      }))
    })
  }),
  'project.pause': schema.object({
    projectId
  }),
  'project.resume': schema.object({
    projectId
  }),
  'project.archive': schema.object({
    projectId
  }),
  'project.unarchive': schema.object({
    projectId
  }),
  'project.delete': schema.object({
    projectId,
    confirm: schema.literal(true)
  }),
  'session.lead.restart': schema.object({
    projectId
  }),
  'project.folder.add': schema.object({
    projectId,
    folderHandle: schema.string({
      min: 1,
      max: 8192
    })
  }),
  'project.folder.remove': schema.object({
    projectId,
    path: schema.string({
      min: 1,
      max: 2000
    })
  }),
  'project.folder.reveal': schema.object({
    projectId
  }),
  'project.memory.write': schema.object({
    ...const_Ku,
    text: schema.string({
      max: 1048576
    })
  }),
  'project.memory.delete': schema.object(const_Ku),
  'project.library.upload': schema.object({
    ...const_Ku,
    base64: schema.string({
      max: 22369624
    })
  }),
  'schedule.create': schema.object({
    input: schema.object(const_Qb)
  }),
  'schedule.update': schema.object({
    scheduleId: projectId,
    patch: schema.object(Object.fromEntries(Object.entries(const_Qb).map(([arg, arg2]) => [arg, schema.optional(arg2)])))
  }),
  'schedule.pause': schema.object({
    scheduleId: projectId
  }),
  'schedule.resume': schema.object({
    scheduleId: projectId
  }),
  'schedule.delete': schema.object({
    scheduleId: projectId
  }),
  'schedule.run_now': schema.object({
    scheduleId: projectId
  }),
  'schedule.revoke_rule': schema.object({
    scheduleId: projectId,
    ruleId: projectId
  })
};

const fn_Yt = arg => schema.object(arg);

const const_qN = schema.object({
  name: prUrl,
  runId: prUrl,
  status: schema.literal('pending', 'failed', 'success', 'cancelled', 'skipped'),
  conclusion: schema.nullable(prUrl),
  detailsUrl: schema.nullable(prUrl)
});

const role = schema.object({
  sessionId: projectId,
  accountId: schema.account(),
  projectId,
  role: schema.literal('lead', 'side', 'normal'),
  leadSessionId: schema.nullable(projectId),
  resolved: schema.nullable(schema.object({
    at: schema.iso(),
    by: schema.literal('lead', 'user', 'host'),
    summary: prUrl
  })),
  updatedAt: schema.iso()
});

const entry = schema.object({
  id: projectId,
  accountId: schema.account(),
  sessionId: projectId,
  kind: schema.literal('role_changed', 'resolved', 'reopened'),
  by: schema.literal('lead', 'user', 'host'),
  detail: schema.record(schema.json()),
  createdAt: schema.iso()
});

export const const_crossSessionMessage = {
  'crossSession.message': fn_Yt({
    message: schema.object({
      id: projectId,
      accountId: schema.account(),
      fromSessionId: projectId,
      toSessionId: projectId,
      kind: schema.literal('message', 'reply', 'report'),
      body: prUrl,
      status: schema.literal('held', 'queued', 'delivered', 'refused', 'failed', 'discarded'),
      hop: schema.number({
        int: true,
        min: 0
      }),
      releasedByUser: schema.boolean()
    })
  }),
  'task.proposal': fn_Yt({
    proposal: schema.object({
      id: projectId,
      accountId: schema.account(),
      originSessionId: projectId,
      groupId: projectId,
      title: prUrl,
      prompt: prUrl,
      status: schema.literal('proposed', 'queued', 'starting', 'started', 'done_here', 'dismissed', 'failed')
    })
  }),
  'session.link': fn_Yt({
    link: schema.object({
      childSessionId: projectId,
      parentSessionId: projectId,
      proposalId: schema.nullable(projectId),
      createdAt: schema.iso()
    })
  }),
  'session.role_changed': fn_Yt({
    role
  }),
  'session.resolved': fn_Yt({
    entry
  }),
  'session.reopened': fn_Yt({
    entry
  }),
  'session.deleted': fn_Yt({
    sessionId: projectId
  }),
  'project.changed': fn_Yt({
    projectId,
    action: prUrl,
    sessionIds: schema.array(projectId)
  }),
  'schedule.created': fn_Yt({
    schedule: schema.object({
      id: projectId,
      accountId: schema.account(),
      name: prUrl,
      task: prUrl,
      kind: schema.oneOf(const_Fk),
      status: schema.literal('active', 'paused', 'deleted')
    })
  }),
  'schedule.updated': fn_Yt({
    scheduleId: projectId,
    patch: schema.record(schema.json())
  }),
  'schedule.deleted': fn_Yt({
    scheduleId: projectId
  }),
  'schedule.run.triggered': fn_Yt({
    runId: projectId,
    scheduleId: projectId,
    triggerKey: prUrl,
    triggeredAt: schema.iso(),
    kind: schema.literal('manual', 'auto', 'catchup')
  }),
  'schedule.run.started': fn_Yt({
    runId: projectId,
    sessionId: projectId,
    catchUp: schema.optional(schema.boolean())
  }),
  'schedule.run.completed': fn_Yt({
    runId: projectId,
    status: schema.oneOf(const_FN),
    endedAt: schema.iso(),
    note: schema.nullable(prUrl)
  }),
  'schedule.run.skipped': fn_Yt({
    runId: projectId,
    reason: prUrl
  }),
  'pr.created': fn_Yt({
    kind: schema.literal('pr.created'),
    sessionId: projectId,
    prUrl,
    prNumber: schema.number({
      int: true,
      min: 1
    }),
    title: prUrl,
    headBranch: prUrl,
    baseBranch: prUrl
  }),
  'pr.ci_status': fn_Yt({
    kind: schema.literal('pr.ci_status'),
    sessionId: projectId,
    prUrl,
    overallStatus: schema.literal('pending', 'failed', 'success', 'unknown'),
    checks: schema.array(const_qN),
    lastCheckedAt: schema.iso(),
    isOffline: schema.boolean()
  }),
  'pr.review_comment': fn_Yt({
    kind: schema.literal('pr.review_comment'),
    sessionId: projectId,
    prUrl,
    commentId: prUrl,
    body: prUrl,
    author: prUrl,
    authorAssociation: prUrl,
    isBot: schema.boolean()
  }),
  'pr.closed': fn_Yt({
    kind: schema.literal('pr.closed'),
    sessionId: projectId,
    prUrl,
    state: schema.literal('merged', 'closed')
  }),
  'computer_use.access': fn_Yt({
    request: schema.object({
      requestId: projectId,
      accountId: schema.account(),
      sessionId: projectId,
      appId: prUrl,
      appName: prUrl,
      exePath: schema.nullable(prUrl),
      signer: schema.nullable(prUrl),
      category: schema.oneOf(const_BN),
      level: schema.oneOf(const_jN),
      broadReach: schema.boolean(),
      createdAt: schema.iso(),
      expiresAt: schema.iso()
    }),
    phase: schema.literal('requested', 'allowed', 'denied', 'expired', 'cancelled'),
    resolvedBy: schema.nullable(prUrl)
  }),
  'computer_use.activity': fn_Yt({
    activity: schema.nullable(schema.object({
      key: prUrl,
      accountId: schema.account(),
      sessionId: projectId,
      appId: prUrl,
      appName: prUrl,
      exePath: schema.nullable(prUrl),
      windowTitle: prUrl,
      action: prUrl,
      since: schema.iso()
    })),
    phase: schema.literal('acting', 'idle', 'stopped'),
    stopSource: schema.nullable(schema.oneOf(const_UN))
  })
};
